import gc
import threading
from concurrent.futures import ThreadPoolExecutor

import pytest
from fastapi.testclient import TestClient

from skybolt.config import Settings
from skybolt.db import Database, write
from skybolt.main import create_app


def test_parallel_requests_do_not_mix(tmp_path):
    """The wall loads several things at once: every answer must be complete and its own."""
    s = Settings(db_path=tmp_path / "t.db", host="127.0.0.1", port=0, ui_dir=tmp_path / "none", google_sync_seconds=0)
    with TestClient(create_app(s), base_url="http://127.0.0.1") as c:
        for i in range(20):
            assert c.post("/api/members", json={"name": f"m{i}"}).status_code == 201
            assert c.post("/api/chores", json={"title": f"c{i}", "due": "2026-12-01", "repeat": "daily"}).status_code == 201
        urls = {u: c.get(u).json() for u in ("/api/members", "/api/chores?start=2026-12-22&end=2026-12-23", "/api/chores/open")}

        def load(n):
            if n % 8 == 0:
                assert c.post("/api/shopping", json={"name": f"item {n}"}).status_code == 201
            for u, expected in urls.items():
                assert c.get(u).json() == expected
        with ThreadPoolExecutor(8) as pool:
            list(pool.map(load, range(160)))
        assert len(c.get("/api/shopping").json()) == 20


def test_connections_do_not_pile_up(tmp_path):
    db = Database(tmp_path / "t.db")
    for _ in range(5):
        t = threading.Thread(target=lambda: db.execute("SELECT 1").fetchone())
        t.start()
        t.join()
    gc.collect()
    assert len(db._open) == 0
    db.close()


def test_failed_write_leaves_nothing_behind(tmp_path):
    db = Database(tmp_path / "t.db")
    with pytest.raises(RuntimeError):
        with write(db) as conn:
            conn.execute("INSERT INTO members (name,color) VALUES ('Mia','#ffffff')")
            raise RuntimeError
    assert db.execute("SELECT COUNT(*) FROM members").fetchone()[0] == 0
    db.close()
