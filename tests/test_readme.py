#!/usr/bin/env python3
"""Compare the numbers in both README files with the code, and check that every local link exists."""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

import numpy as np  # noqa: E402
from matplotlib.image import imread  # noqa: E402

from engine import KID_WORDS, PLATES  # noqa: E402

WORDS = {12: ("twelve", "dwanaście")}
words, size = np.load(ROOT / "data" / "word_vectors.npz")["vectors"].shape
poster = "{1} × {0}".format(*imread(ROOT / "media" / "ai" / "poster.en.png").shape)

for name, lang, counts, child in (
        ("README.md", 0, f"{words} words, {size} numbers each", f"at most {WORDS[KID_WORDS][0]} words"),
        ("README.pl.md", 1, f"{words} słów, {size} liczby na słowo", f"co najwyżej {KID_WORDS} słów")):
    text = (ROOT / name).read_text("utf-8")
    assert WORDS[len(PLATES["ai"]["cards"])][lang] in text, f"{name}: number of cards"
    assert counts in text, f"{name}: size of the word table"
    assert child in text, f"{name}: length of a sentence for a child"
    assert poster in text, f"{name}: size of the poster, which is {poster}"

pages = [ROOT / "README.md", ROOT / "README.pl.md", *(ROOT / "book").rglob("*.md")]
for page in pages:
    text = re.sub(r"```.*?```", "", page.read_text("utf-8"), flags=re.S)
    for link in re.findall(r"\]\(([^)\s]+)\)|src=\"([^\"]+)\"", text):
        target = link[0] or link[1]
        if not target.startswith("http"):
            assert (page.parent / target).exists(), f"{page.relative_to(ROOT)}: missing {target}"
print(f"ok   numbers and local links of {len(pages)} pages")
