import sqlite3
import threading
import weakref
from contextlib import contextmanager
from datetime import date
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS members (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    name  TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS chores (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    title     TEXT NOT NULL,
    member_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
    due       TEXT,                      -- YYYY-MM-DD or NULL
    repeat    TEXT NOT NULL DEFAULT 'none',
    done      INTEGER NOT NULL DEFAULT 0,   -- legacy: completion now lives in chore_done
    done_at   TEXT,                         -- legacy
    start_time TEXT,                        -- HH:MM; NULL = all-day
    end_time   TEXT
);

-- One row per ticked-off occurrence. day is '' for a chore with no date.
CREATE TABLE IF NOT EXISTS chore_done (
    chore_id INTEGER NOT NULL REFERENCES chores(id) ON DELETE CASCADE,
    day      TEXT NOT NULL,
    done_at  TEXT NOT NULL,
    PRIMARY KEY (chore_id, day)
);

-- Shopping lists: 'grocery' (the store) and 'order' (things to order online). Checked items stay until cleared.
CREATE TABLE IF NOT EXISTS shopping_items (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    name     TEXT NOT NULL,
    note     TEXT NOT NULL DEFAULT '',
    list     TEXT NOT NULL DEFAULT 'grocery',
    done     INTEGER NOT NULL DEFAULT 0,
    done_at  TEXT,
    added_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- What has been put on the lists before, for one-tap suggestions. Survives "Clear"; forgotten when an item is deleted.
CREATE TABLE IF NOT EXISTS shopping_history (
    list      TEXT NOT NULL,
    key       TEXT NOT NULL,             -- the name, case-folded
    name      TEXT NOT NULL,             -- as last typed
    uses      INTEGER NOT NULL DEFAULT 1,
    last_used TEXT NOT NULL,
    PRIMARY KEY (list, key)
);

-- Items the family made for the Add picker, each with an icon (a name from ui/js/icons.js). The ready-made ones live in
-- ui/js/groceries.js; these sit next to them under "My items" and stay until deleted there.
CREATE TABLE IF NOT EXISTS shopping_custom (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    list     TEXT NOT NULL DEFAULT 'grocery',
    key      TEXT NOT NULL,             -- the name, case-folded
    name     TEXT NOT NULL,
    icon     TEXT NOT NULL,
    added_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    UNIQUE (list, key)
);

CREATE TABLE IF NOT EXISTS events (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT NOT NULL,
    start       TEXT NOT NULL,          -- ISO 8601 (date for all-day)
    end         TEXT NOT NULL,
    all_day     INTEGER NOT NULL DEFAULT 0,
    description TEXT NOT NULL DEFAULT '',
    location    TEXT NOT NULL DEFAULT '',
    calendar_id TEXT NOT NULL DEFAULT 'local',   -- 'local' or a Google calendar id
    member_id   INTEGER REFERENCES members(id) ON DELETE SET NULL,
    repeat      TEXT NOT NULL DEFAULT 'none',  -- none|daily|weekly|monthly|yearly|custom
    rrule       TEXT NOT NULL DEFAULT '',      -- Google recurrence lines when repeat='custom'
    google_id   TEXT,                   -- set once synced with Google (unique per calendar)
    etag        TEXT,
    series_gid     TEXT,                -- one changed/cancelled occurrence of this Google series
    original_start TEXT,                -- ...replacing the occurrence that started here
    cancelled   INTEGER NOT NULL DEFAULT 0,
    pending     TEXT,                   -- 'upsert' | 'delete': local change not yet pushed to Google
    rev         INTEGER NOT NULL DEFAULT 0,  -- goes up with every local edit, so a push can tell it was overtaken
    updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS google_calendars (
    id          TEXT PRIMARY KEY,
    summary     TEXT NOT NULL,
    color       TEXT NOT NULL DEFAULT '#4f9cf9',
    access_role TEXT NOT NULL DEFAULT 'reader',
    is_primary  INTEGER NOT NULL DEFAULT 0,
    enabled     INTEGER NOT NULL DEFAULT 0,
    sync_token  TEXT
);
"""

INDEXES = """
CREATE INDEX IF NOT EXISTS idx_events_start ON events(start);
CREATE UNIQUE INDEX IF NOT EXISTS idx_events_google ON events(calendar_id, google_id);
CREATE INDEX IF NOT EXISTS idx_events_series ON events(calendar_id, series_gid);
"""

NEW_COLUMNS = (
    ("member_id", "INTEGER REFERENCES members(id) ON DELETE SET NULL"),
    ("repeat", "TEXT NOT NULL DEFAULT 'none'"),
    ("rrule", "TEXT NOT NULL DEFAULT ''"),
    ("series_gid", "TEXT"),
    ("original_start", "TEXT"),
    ("cancelled", "INTEGER NOT NULL DEFAULT 0"),
    ("pending", "TEXT"),
    ("rev", "INTEGER NOT NULL DEFAULT 0"),
)


def _migrate_events(conn: sqlite3.Connection) -> None:
    cols = {r["name"] for r in conn.execute("PRAGMA table_info(events)")}
    for col, ddl in NEW_COLUMNS:
        if col not in cols:  # DB created before this column existed
            conn.execute(f"ALTER TABLE events ADD COLUMN {col} {ddl}")
    # Older DBs had google_id UNIQUE; the same Google event can be in two calendars, so rebuild.
    if any(r["origin"] == "u" for r in conn.execute("PRAGMA index_list(events)")):
        names = ",".join(r["name"] for r in conn.execute("PRAGMA table_info(events)"))
        conn.execute("ALTER TABLE events RENAME TO events_old")
        conn.executescript(SCHEMA)
        conn.execute(f"INSERT INTO events ({names}) SELECT {names} FROM events_old")
        conn.execute("DROP TABLE events_old")
        conn.commit()


def _migrate_chores(conn: sqlite3.Connection) -> None:
    cols = {r["name"] for r in conn.execute("PRAGMA table_info(chores)")}
    if "start_time" in cols:
        return  # already on the per-day model
    conn.execute("ALTER TABLE chores ADD COLUMN start_time TEXT")
    conn.execute("ALTER TABLE chores ADD COLUMN end_time TEXT")
    # Old model: ticking a repeating chore created its next occurrence as a new row. Keep each finished one
    # as a one-off record, and let the still-open row carry on as the series.
    conn.execute("UPDATE chores SET repeat='none' WHERE done=1")
    conn.execute("UPDATE chores SET due=? WHERE repeat!='none' AND due IS NULL", (date.today().isoformat(),))
    conn.execute("INSERT OR IGNORE INTO chore_done (chore_id, day, done_at) "
                 "SELECT id, COALESCE(due, ''), COALESCE(done_at, '') FROM chores WHERE done=1")
    conn.commit()


class _Connection(sqlite3.Connection):
    """A plain connection that can be weakly referenced."""


def _open(path: Path) -> sqlite3.Connection:
    conn = sqlite3.connect(path, check_same_thread=False, factory=_Connection)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def connect(path: Path) -> sqlite3.Connection:
    """Open the database, creating or migrating the tables if needed."""
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = _open(path)
    conn.executescript(SCHEMA)
    _migrate_events(conn)
    _migrate_chores(conn)
    conn.executescript(INDEXES)
    return conn


class Database:
    """The app's database, with one connection per thread. Requests run in parallel threads, and threads that share a
    connection get errors or even each other's rows. A thread's connection goes away with the thread."""

    def __init__(self, path: Path):
        self.path = path
        connect(path).close()  # create or migrate once, before any request
        self._local = threading.local()
        self._open: weakref.WeakSet[sqlite3.Connection] = weakref.WeakSet()
        self._lock = threading.Lock()

    @property
    def conn(self) -> sqlite3.Connection:
        c = getattr(self._local, "conn", None)
        if c is None:
            c = self._local.conn = _open(self.path)
            with self._lock:
                self._open.add(c)
        return c

    def execute(self, sql: str, args=()) -> sqlite3.Cursor:
        return self.conn.execute(sql, args)

    def close(self) -> None:
        with self._lock:
            for c in list(self._open):
                c.close()


_write_lock = threading.Lock()  # SQLite takes one writer at a time: queue here instead of polling its lock


@contextmanager
def write(db: Database):
    """One write transaction on this thread's connection: commits at the end, rolls back on any error. Without the
    rollback a failed insert would keep the database locked for the Google sync. Reads made inside can't go stale."""
    conn = db.conn
    with _write_lock:
        conn.execute("BEGIN IMMEDIATE")
        try:
            yield conn
            conn.commit()
        except BaseException:
            conn.rollback()
            raise
