import re
from pathlib import Path

CSS = Path(__file__).resolve().parents[2] / "ui" / "style.css"


def test_a_class_is_styled_in_one_section_only():
    """Two features styling the same bare class clash: the shopping page's `.chip` once turned the month
    view's event chips into tall outlined pills. Give each feature's classes their own names."""
    section, seen, clashes = "top", {}, []
    for line in CSS.read_text().splitlines():
        if line.startswith("/*"):
            section = line
            continue
        line = re.sub(r"/\*.*?\*/", "", line)
        for rule in re.findall(r"([^{}]+)\{", line):
            for sel in rule.split(","):
                sel = sel.strip()
                if re.fullmatch(r"\.[\w-]+", sel):
                    if seen.setdefault(sel, section) != section:
                        clashes.append(f"{sel}: {seen[sel]!r} and {section!r}")
    assert not clashes
