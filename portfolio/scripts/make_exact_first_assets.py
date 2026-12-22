"""Make the drawings and the font of the Flash-ABIDES page at /exact-first/.

The people are cut out of the character sheets by the scripts in docs/exact-first (see the README there).
This gathers the drawings the page uses into one file, and packs the page's pixel font for the web.
The font is Pixelify Sans with a few letters and Silkscreen's digits redrawn; both are under the SIL Open
Font License, which is in scripts/fonts.

Usage, from portfolio/ (uv installs what it needs):
  uv run --no-project --with "fonttools[woff]" python scripts/make_exact_first_assets.py
"""

import json
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

PORTFOLIO = Path(__file__).resolve().parent.parent
ART = PORTFOLIO.parent / "docs" / "exact-first"
PAGE = PORTFOLIO / "exact-first"


def load(name):
    return json.loads((ART / name).read_text())


def drawings():
    """Every drawing as rows of letters, and the color each letter stands for."""
    cut, art = load("film-src/cut.json"), load("camera-src/art.json")
    people = dict(art["art"])
    people |= {f"run{i}": rows for i, rows in enumerate(cut["runM"])}
    # The large figure of the glass break: five poses, and the parts that come through the glass.
    people |= {f"punch{i}": rows for i, rows in enumerate(cut["punch"])}
    people |= {f"punch-fist{i}": rows for i, rows in enumerate(cut["fist"])}
    people["punch-head"] = cut["head"][1]
    people |= load("camera-src/hair.json")
    # The opponent in the fight.
    abides = load("camera-src/abides.json")
    people |= abides["art"]
    palette = load("sprites.json")["pal"] | {"b": "#8f573c"} | art["pal"] | abides["pal"]
    used = {letter for rows in people.values() for row in rows for letter in row} - {"."}
    return {"palette": {k: v for k, v in palette.items() if k in used}, "drawings": people}


def pack_font():
    font = TTFont(ART / "camera-src" / "AbidesPixel.ttf")
    options = subset.Options(flavor="woff2", layout_features=[], name_IDs=["*"], notdef_outline=True)
    subsetter = subset.Subsetter(options)
    # Latin with the Turkish letters, and the few signs the page uses.
    subsetter.populate(unicodes=[*range(0x20, 0x180), 0xD7, 0x2013, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026])
    subsetter.subset(font)
    font.flavor = "woff2"
    font.save(PAGE / "AbidesPixel.woff2")


if __name__ == "__main__":
    data = json.dumps(drawings(), ensure_ascii=False, separators=(",", ":"))
    (PAGE / "sprites.json").write_text(data + "\n")
    pack_font()
    for name in ("sprites.json", "AbidesPixel.woff2"):
        print(f"wrote exact-first/{name}, {(PAGE / name).stat().st_size:,} bytes")
