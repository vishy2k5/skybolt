import re
from pathlib import Path

UI = Path(__file__).resolve().parents[2] / "ui"
SYMBOLS = re.compile("[\u2190-\u2bff\ufe0f\U0001f000-\U0001faff]")  # arrows, dingbats, emoji


def test_icons_do_not_depend_on_fonts():
    """The Pi may have no font for these: use svg() from ui/js/icons.js."""
    found = [f"{p.name}:{n}: {line.strip()[:80]}" for p in UI.rglob("*") if p.suffix in (".js", ".html", ".css")
             for n, line in enumerate(p.read_text().splitlines(), 1)
             if SYMBOLS.search(line) and not line.lstrip().startswith("//")]
    assert not found
