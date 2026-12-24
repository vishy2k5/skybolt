import re
from pathlib import Path

UI = Path(__file__).resolve().parents[2] / "ui" / "js"


def icon_names() -> set[str]:
    src = (UI / "icons.js").read_text()
    body = src[src.index("const ICONS = {"):src.index("};", src.index("const ICONS = {"))]
    return set(re.findall(r"^  ([a-zA-Z]+):", body, re.M)) | set(re.findall(r"^  [a-zA-Z]+: .*?, ([a-zA-Z]+):", body, re.M))


def test_every_grocery_icon_exists():
    """The Add picker's presets and the icons offered for your own items must all be drawn in icons.js."""
    src = (UI / "groceries.js").read_text()
    presets = re.findall(r"\['[^']+', '([a-z]+)'\]", src)
    offered = re.findall(r"'([a-z]+)'", src[src.index("CUSTOM_ICONS"):src.index("];", src.index("CUSTOM_ICONS"))])
    assert len(presets) > 30 and len(offered) > 30
    missing = sorted(set(presets + offered) - icon_names())
    assert not missing


def test_offered_icons_fit_what_the_server_accepts():
    """The backend stores a custom item's icon only if it matches this pattern (models.ShoppingCustomIn)."""
    src = (UI / "groceries.js").read_text()
    offered = re.findall(r"'([^']+)'", src[src.index("CUSTOM_ICONS"):src.index("];", src.index("CUSTOM_ICONS"))])
    assert all(re.fullmatch(r"[a-z][a-z0-9-]{0,31}", n) for n in offered)


def test_presets_have_no_duplicate_names():
    src = (UI / "groceries.js").read_text()
    names = [n.lower() for n in re.findall(r"\['([^']+)', '[a-z]+'\]", src)]
    assert len(names) == len(set(names))
