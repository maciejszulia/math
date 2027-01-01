"""Build the web page of Kaganek: every card as a question for a child, with its moving picture.

    python tools/make_site.py OUT [--header FILE]

OUT gets index.html (Polish), en/index.html (English) and the pictures that they show. FILE is a piece of HTML
that stands above the page, for a site that shows Kaganek under its own name.
"""
import argparse
import html
import shutil
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from engine import PLATES, ROOT, WORDS, kid, plate_cards, slug  # noqa: E402

REPO = "https://github.com/maciejszulia/kaganek"
PLATE = "ai"
PAGE = {
    "pl": {"path": "index.html", "base": "", "other": '<a href="en/" hreflang="en" lang="en">English</a>',
           "lead": "Dwanaście ruchomych obrazów pokazuje matematykę, na której stoi AI. Komputer policzył każdy obraz "
           "ze wzoru. Teksty są napisane dla siedmiolatka. Wszystko jest darmowe.",
           "links": ("Plakat dla dzieci", "Plakat ze wzorami", "Książka i kod"),
           "foot": "Autor: Maciej Szulia. Licencja MIT: każdy może kopiować, drukować i zmieniać te materiały."},
    "en": {"path": "en/index.html", "base": "../", "other": '<a href="../" hreflang="pl" lang="pl">Polski</a>',
           "lead": "Twelve moving pictures show the mathematics AI stands on. The computer calculated each picture from "
           "its formula. The texts are written for a seven-year-old. Everything is free.",
           "links": ("Poster for children", "Poster with formulas", "Book and code"),
           "foot": "Author: Maciej Szulia. MIT licence: everybody may copy, print and change these materials."},
}
STYLE = """
:root{--ink:#14213d;--gray:#5f6b7a;--line:#c3c9d2;--paper:#e8eaee;--blue:#1f5fd0;--orange:#e06c00;--green:#00805a}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.5 "Noto Sans",system-ui,sans-serif}
a{color:var(--blue)}a:focus-visible{outline:3px solid var(--orange);outline-offset:2px}
.host{display:flex;flex-wrap:wrap;align-items:center;gap:4px 16px;padding:8px 16px;background:#fff;border-bottom:1px solid var(--line)}
.host img{width:40px;height:40px}.host span{color:var(--gray)}.host a:first-of-type{margin-left:auto}
.top,main,footer{max-width:1760px;margin:0 auto;padding:16px}
h1{margin:0;font-size:clamp(28px,4vw,44px);line-height:1.15}
.top p{margin:8px 0;max-width:70ch}.top nav{display:flex;flex-wrap:wrap;gap:8px}
.top nav a{padding:8px 14px;background:#fff;border:1px solid var(--line);font-weight:600;text-decoration:none}
.top nav a:first-child{background:var(--ink);border-color:var(--ink);color:#fff}
main{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));padding-top:0}
article{display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);padding:12px}
article img{display:block;width:100%;height:auto}
h2{margin:8px 0 4px;font-size:22px;line-height:1.25}article p{margin:4px 0}
.real{border:2px solid var(--green);padding:6px 10px}.real b{color:var(--green)}
.adults{margin-top:auto!important;padding-top:6px;color:var(--gray);font-size:15px}
footer{color:var(--gray);font-size:15px}
"""


def picture(card, child, index, lang, out):
    """The loop of a card, and a still picture for people who switched motion off in their system."""
    name = f"media/{PLATE}/{slug(PLATE, index)}{'.kid' if hasattr(card, 'draw_kid') else ''}.{lang}"
    shutil.copyfile(ROOT / f"{name}.webp", out / f"{name}.webp")
    with Image.open(ROOT / f"{name}.webp") as loop:
        width, height = loop.size
        loop.seek(int(child.STILL * loop.n_frames) % loop.n_frames)
        loop.convert("RGB").save(out / f"{name}.still.webp", quality=80)
    base = PAGE[lang]["base"]
    return (f'<picture><source media="(prefers-reduced-motion: reduce)" srcset="{base}{name}.still.webp">'
            f'<img src="{base}{name}.webp" width="{width}" height="{height}" loading="lazy" '
            f'alt="{html.escape(card.TEXT[lang]["see"])}"></picture>')


def article(card, index, lang, out):
    child, words = kid(card), WORDS[lang]
    text = {k: html.escape(v, quote=False) for k, v in child.TEXT[lang].items() if isinstance(v, str)}
    return f"""<article>
{picture(card, child, index, lang, out)}
<h2>{text['hook']}</h2>
<p>{text['kid']}</p>
<p class="real"><b>{words['real']}</b> {text['real']}</p>
<p class="adults">{words['adults']} <a href="{REPO}/blob/main/book/{lang}/{PLATE}/{slug(PLATE, index)}.md">{text['title']}</a>. {text['claim']}</p>
</article>"""


def page(lang, out, header):
    p, words = PAGE[lang], WORDS[lang]
    posters = [f"media/{PLATE}/{kind}.{lang}.png" for kind in ("kids", "poster")]
    (out / "media" / PLATE).mkdir(parents=True, exist_ok=True)
    for poster in posters:
        shutil.copyfile(ROOT / poster, out / poster)
    links = [*(p["base"] + poster for poster in posters), REPO + ("/blob/main/README.pl.md" if lang == "pl" else "")]
    nav = " ".join(f'<a href="{link}">{label}</a>' for link, label in zip(links, p["links"]))
    cards = "\n".join(article(card, i, lang, out) for i, card in enumerate(plate_cards(PLATE)))
    target = out / p["path"]
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>{words['name']}</title>
<meta name="description" content="{html.escape(p['lead'])}">
<meta property="og:title" content="{words['name']}">
<meta property="og:type" content="website">
<link rel="icon" href="{p['base']}favicon.svg" type="image/svg+xml">
<style>{STYLE}</style>
</head>
<body>
{header}<div class="top">
<h1>{words['name']}</h1>
<p>{p['lead']}</p>
<nav>{nav} {p['other']}</nav>
</div>
<main>
{cards}
</main>
<footer>{p['foot']}</footer>
</body>
</html>
""", "utf-8")
    return target


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("out", type=Path)
    parser.add_argument("--header", type=Path)
    args = parser.parse_args()
    for lang in PAGE:
        target = page(lang, args.out, args.header.read_text("utf-8") if args.header else "")
        assert target.read_text("utf-8").count("<article>") == len(PLATES[PLATE]["cards"])
        print(target)


if __name__ == "__main__":
    main()
