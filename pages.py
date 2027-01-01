#!/usr/bin/env python3
"""Write the book pages and the card tables of both README files from the cards.

Usage: pages.py           rewrite book/ and the tables between the card markers
       pages.py --check   exit 1 when a file differs from what the cards say
"""
import re
import sys
from pathlib import Path

from engine import PLATES, plates, ROOT, WORDS, kid, plate_cards, slug

HEADINGS = {
    "pl": {"formula": "Wzór", "explain": "Wyjaśnienie", "show": "Pokaż odpowiedź", "index": "Spis treści",
           "next": "Następna karta", "previous": "Poprzednia karta"},
    "en": {"formula": "Formula", "explain": "Explanation", "show": "Show the answer", "index": "Contents",
           "next": "Next card", "previous": "Previous card"},
}


def github_math(text):
    """$x$ becomes $`x`$: GitHub then leaves every backslash of the formula alone."""
    return re.sub(r"\$([^$`]+)\$", r"$`\1`$", text)


def in_table(tex):
    return f"$`{tex.replace('|', chr(92) + 'vert ')}`$"


def page(plate, index, lang):
    """One card, from easy to hard: the question of a child, the picture, the formula, the explanation, an exercise."""
    cards, h, w = plate_cards(plate), HEADINGS[lang], WORDS[lang]
    card, text, child = cards[index], cards[index].TEXT[lang], kid(cards[index]).TEXT[lang]
    loop = f"../../../media/{plate}/{slug(plate, index)}"
    main = f"![{text['title']}: {text['see']}]({loop}.{lang}.webp)\n\n"
    first = f"![{child['hook']} {child['kid']}]({loop}.kid.{lang}.webp)\n\n" if hasattr(card, "draw_kid") else main
    symbols = "\n".join(f"| {in_table(tex)} | {meaning[lang]} |" for tex, _, meaning in card.SYMBOLS)
    uses = "\n".join(f"- {use}" for use in text["uses"])
    links = [f"[{h['index']}](README.md)"]
    if index:
        links.insert(0, f"{h['previous']}: [{cards[index - 1].TEXT[lang]['title']}]({slug(plate, index - 1)}.md)")
    if index + 1 < len(cards):
        links.append(f"{h['next']}: [{cards[index + 1].TEXT[lang]['title']}]({slug(plate, index + 1)}.md)")
    return f"""# {index + 1}. {text['title']}

## {child['hook']}

{first}{child['kid']}

**{w['real']}** {child['real']}

## {text['claim'].rstrip('.')}

{'' if first is main else main}{text['see']}

## {h['formula']}

```math
{card.TEX}
```

| {w['symbol']} | {w['meaning']} |
|---|---|
{symbols}

## {h['explain']}

{github_math(text['more'])}

## {w['uses']}

{uses}

## {w['task']}

{github_math(text['task'])}

<details>
<summary>{h['show']}</summary>

{github_math(text['answer'])}

</details>

{" | ".join(links)}
"""


def contents(plate, lang):
    """Index page of one plate."""
    rows = "\n".join(f"{i + 1}. [{card.TEXT[lang]['title']}]({slug(plate, i)}.md): {card.TEXT[lang]['claim']} "
                     f"*{kid(card).TEXT[lang]['hook']}*" for i, card in enumerate(plate_cards(plate)))
    posters = "\n\n".join(f"![{title}](../../../media/{plate}/{name}.{lang}.png)" for title, name in
                          ((PLATES[plate][lang], "poster"), (PLATES[plate]["kids"][lang], "kids")))
    return f"# {PLATES[plate][lang]}\n\n{rows}\n\n{posters}\n"


def table(plate, lang):
    """Three cards in a row: picture with a link, title, claim, the question of a child."""
    cells = [f"[<img src=\"media/{plate}/{slug(plate, i)}.{lang}.webp\" alt=\"{card.TEXT[lang]['title']}\" width=\"280\">]"
             f"(book/{lang}/{plate}/{slug(plate, i)}.md)<br>**{i + 1}. {card.TEXT[lang]['title']}**<br>"
             f"{card.TEXT[lang]['claim']}<br>*{kid(card).TEXT[lang]['hook']}*" for i, card in enumerate(plate_cards(plate))]
    rows = ["| " + " | ".join(cells[i:i + 3]) + " |" for i in range(0, len(cells), 3)]
    return "\n".join(["| | | |", "|---|---|---|", *rows])


def files():
    """{path: text} of everything this program owns."""
    out = {}
    for plate in plates():
        for lang in ("pl", "en"):
            folder = ROOT / "book" / lang / plate
            out[folder / "README.md"] = contents(plate, lang)
            for i in range(len(PLATES[plate]["cards"])):
                out[folder / f"{slug(plate, i)}.md"] = page(plate, i, lang)
    for path, lang in ((ROOT / "README.md", "en"), (ROOT / "README.pl.md", "pl")):
        text = path.read_text("utf-8")
        for plate in plates():
            begin, end = f"<!-- cards:{plate} -->", f"<!-- /cards:{plate} -->"
            if begin in text:
                head, _, rest = text.partition(begin)
                text = f"{head}{begin}\n{table(plate, lang)}\n{end}{rest.partition(end)[2]}"
        out[path] = text
    return out


def main():
    stale = [path for path, text in files().items() if not path.exists() or path.read_text("utf-8") != text]
    if "--check" in sys.argv:
        for path in stale:
            print("stale:", path.relative_to(ROOT))
        sys.exit(bool(stale))
    for path, text in files().items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, "utf-8")
    print(f"{len(stale)} files changed")


if __name__ == "__main__":
    main()
