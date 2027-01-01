"""Build the web page of Kaganek: every card as a mathematical statement, with its formula and its film.

    python tools/make_site.py OUT [--header FILE]

OUT gets index.html (Polish), en/index.html (English) and the pictures that they show. FILE is a piece of HTML
that stands above the page, for a site that shows Kaganek under its own name.
"""
import argparse
import base64
import hashlib
import html
import re
import shutil
import sys
from pathlib import Path

from matplotlib.font_manager import FontProperties
from matplotlib.textpath import text_to_path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from cards.theory import LABELS, PARTS, THEORY, check  # noqa: E402
from engine import H, PLATES, ROOT, W, WORDS, occurs, paint, picture, plate_cards, slug  # noqa: E402

REPO = "https://github.com/maciejszulia/math"
PLATE = "ai"
PAGE = {
    "pl": {"path": "index.html", "base": "", "other": '<a href="en/" hreflang="en" lang="en">English</a>',
           "lead": "Dwanaście pojęć, na których stoi AI. Każda karta podaje wzór, film policzony z tego wzoru i powód, dla "
           "którego wzór działa. Karty tworzą jeden ciąg: wektor zapisuje słowo, iloczyn skalarny porównuje słowa, macierz "
           "je przekształca, pochodna mówi, jak poprawić macierz, a entropia mierzy błąd.",
           "links": ("Plakat ze wzorami", "Książka i kod", "Plakat dla dzieci"),
           "more": ("Symbole, wyjaśnienie i zadanie z odpowiedzią", "wz%C3%B3r"),
           "foot": "Autor: Maciej Szulia. Licencja MIT: każdy może kopiować, drukować i zmieniać te materiały."},
    "en": {"path": "en/index.html", "base": "../", "other": '<a href="../" hreflang="pl" lang="pl">Polski</a>',
           "lead": "Twelve concepts AI stands on. Each card gives a formula, a film calculated from this formula and the "
           "reason why the formula works. The cards form one chain: a vector stores a word, the dot product compares "
           "words, a matrix transforms them, the derivative tells how to correct the matrix, and entropy measures the "
           "error.",
           "links": ("Poster with formulas", "Book and code", "Poster for children"),
           "more": ("Symbols, explanation and an exercise with the answer", "formula"),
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
article video{display:block;width:100%;height:auto;aspect-ratio:4/3}
h2{margin:10px 0 2px;font-size:22px;line-height:1.25}article p{margin:5px 0}article{scroll-margin-top:12px}
article:target{outline:3px solid var(--blue)}
.claim{font-weight:600}.formula{text-align:center;font-size:27px;line-height:1.3;padding:4px 0}
.tex{display:inline-block;max-width:100%;fill:currentColor}.nb{white-space:nowrap}.nb .tex{font-size:1.18em}
.why{border-left:4px solid var(--green);padding:2px 0 2px 10px}.why b{color:var(--green)}
.more{margin-top:auto!important;padding-top:6px;font-size:15px}
footer{color:var(--gray);font-size:15px}
"""
# A film loads and plays only while it is on the screen. Without this script, or with motion switched off in the
# system, the page shows still pictures with the controls of the browser.
SCRIPT = """
if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
const seen=new IntersectionObserver(entries=>{for(const{target:v,isIntersecting}of entries)
if(isIntersecting)v.play().catch(()=>{v.controls=true});else v.pause()},{threshold:.25});
for(const v of document.querySelectorAll("video")){v.controls=false;seen.observe(v)}}
"""
SCRIPT_HASH = base64.b64encode(hashlib.sha256(SCRIPT.encode()).digest()).decode()


SIGNS = {"cdot": "·", "theta": "θ", "cos": "cos ", "sigma": "σ", "eta": "η", "nabla": "∇", "sum": "∑", "log": "log", "lim": "lim ",
         "approx": "≈", "to": "→", "leftarrow": "←", "dots": "…", "circ": "°", "left": "", "right": ""}
SPOKEN = [  # from TeX to the text that a screen reader reads
    *((rf"\\{name}(?![a-z])", sign) for name, sign in SIGNS.items()),
    (r"\\(?:mathbf|mathrm)\{(\w+)\}", r"\1"), (r"\{,\}", ","), (r"\\[,!]", " "), (r"\\%", "%"), (r"\^°", "°"),
    (r"([_^])\{([^{}]*[=/→][^{}]*)\}", r"\1(\2)"),
    (r"\\sqrt\{(\w+)\}", r"√\1"), (r"\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{((?:[^{}]|\{[^{}]*\})*)\}", r"(\1)/(\2)"),
    (r"\{([^{}]+)\}", r"\1"), (r"[{}]", "")]


class Maths:
    """Formulas of one page as SVG: every glyph is stored once, so a page needs no script and no font for mathematics."""

    def __init__(self):
        self.names, self.shapes = {}, []

    def outline(self, vertices, codes):
        """The data of an SVG path; the codes are those of matplotlib."""
        out, n, letter = [], 0, {1: "M", 2: "L", 3: "Q", 4: "C", 79: "Z"}
        while n < len(codes):
            size = {3: 2, 4: 3}.get(int(codes[n]), 1)
            points = "" if codes[n] == 79 else " ".join(f"{v:.1f}".removesuffix(".0") for point in vertices[n:n + size] for v in point)
            out.append(letter[int(codes[n])] + points)
            n += size
        return "".join(out)

    def svg(self, tex, colours):
        """One formula. A symbol has the same colour as in the film."""
        prop, source = FontProperties(size=text_to_path.FONT_SCALE), f"${tex}$"
        placed, outlines, rules = text_to_path.get_glyphs_mathtext(prop, source)
        width, height, depth = text_to_path.get_text_width_height_descent(source, prop, ismath=True)
        found = tuple((fragment, colour) for fragment, colour in colours.items() if occurs(fragment, tex))
        body = []
        for (gid, x, y, scale), colour in zip(placed, paint(tex, found)):
            vertices, codes = outlines[gid]
            if not len(vertices):
                continue
            if gid not in self.names:
                self.names[gid] = f"g{len(self.names)}"
                self.shapes.append(f'<path id="{self.names[gid]}" d="{self.outline(vertices, codes)}"/>')
            fill = f' fill="{colour}"' if colour else ""
            size = "" if scale == 1 else f" scale({scale:.3g})"
            body.append(f'<use href="#{self.names[gid]}" transform="translate({x:.1f} {y:.1f}){size}"{fill}/>')
        body += [f'<path d="{self.outline(vertices, codes)}"/>' for vertices, codes in rules]
        said, pad = tex, 4  # a slanted letter may reach over its box
        for pattern, sign in SPOKEN:
            said = re.sub(pattern, sign, said)
        assert "\\" not in said, f"no spoken form: {said}"
        return (f'<svg class="tex" role="img" aria-label="{html.escape(" ".join(said.split()))}" '
                f'viewBox="{-pad} {-(height - depth) - pad:.0f} {width + 2 * pad:.0f} {height + 2 * pad:.0f}" '
                f'style="width:{(width + 2 * pad) / 100:.2f}em;vertical-align:{-(depth + pad) / 100:.2f}em">'
                f'<g transform="scale(1 -1)">{"".join(body)}</g></svg>')

    def text(self, text, colours):
        """A text with $formulas$ and [links](card) as HTML; a formula stays on one line with the mark that follows it."""
        out = []
        text = re.sub(r"(?<=\b\w) | (?=%)", "\u00a0", text)  # a one-letter word never ends a line, % never starts one
        for n, part in enumerate(re.split(r"(\$[^$]+\$[.,:;?!]?)", text)):
            if n % 2:
                tex, mark = part[1:].rsplit("$", 1)
                out.append(f'<span class="nb">{self.svg(tex, colours)}{mark}</span>')
            else:
                out.append(re.sub(r"\[([^\]]+)\]\((\w+)\)", r'<a href="#\2">\1</a>', html.escape(part, quote=False)))
        return "".join(out)

    def store(self):
        return f'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>{"".join(self.shapes)}</defs></svg>'


def film(card, index, lang, out):
    """The film of a card. Its poster is the best moment of the card."""
    name = f"media/{PLATE}/{slug(PLATE, index)}.{lang}"
    shutil.copyfile(ROOT / f"{name}.mp4", out / f"{name}.mp4")
    width, height = 720, 720 * H // W
    still = Image.fromarray(picture(card, getattr(card, "STILL", 0.6), width, lang))
    still.save(out / f"{name}.still.webp", quality=80, method=6)
    base = PAGE[lang]["base"]
    return (f'<video src="{base}{name}.mp4" poster="{base}{name}.still.webp" width="{width}" height="{height}" '
            f'preload="none" muted loop playsinline controls aria-label="{html.escape(card.TEXT[lang]["see"])}"></video>')


def article(card, index, lang, out, maths):
    name = PLATES[PLATE]["cards"][index]
    text = {part: maths.text(s, card.COLORS) for part, s in zip(PARTS, THEORY[PLATE][name][lang])}
    label, heading = PAGE[lang]["more"]
    notes = "\n".join(f'<p class="{part}"><b>{LABELS[lang][part]}</b> {text[part]}</p>' for part in PARTS[1:])
    return f"""<article id="{name}">
{film(card, index, lang, out)}
<h2>{index + 1}. {html.escape(card.TEXT[lang]['title'])}</h2>
<p class="claim">{text['claim']}</p>
<p class="formula">{maths.svg(card.TEX, card.COLORS)}</p>
{notes}
<p class="more"><a href="{REPO}/blob/main/book/{lang}/{PLATE}/{slug(PLATE, index)}.md#{heading}">{label}</a></p>
</article>"""


def page(lang, out, header):
    p, words = PAGE[lang], WORDS[lang]
    posters = [f"media/{PLATE}/{kind}.{lang}.png" for kind in ("poster", "kids")]
    (out / "media" / PLATE).mkdir(parents=True, exist_ok=True)
    for poster in posters:
        shutil.copyfile(ROOT / poster, out / poster)
    links = [p["base"] + posters[0], REPO + ("/blob/main/README.pl.md" if lang == "pl" else ""), p["base"] + posters[1]]
    nav = " ".join(f'<a href="{link}">{label}</a>' for link, label in zip(links, p["links"]))
    maths = Maths()
    cards = "\n".join(article(card, i, lang, out, maths) for i, card in enumerate(plate_cards(PLATE)))
    target = out / p["path"]
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; media-src 'self'; script-src 'sha256-{SCRIPT_HASH}'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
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
{maths.store()}
<main>
{cards}
</main>
<footer>{p['foot']}</footer>
<script>{SCRIPT}</script>
</body>
</html>
""", "utf-8")
    return target


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("out", type=Path)
    parser.add_argument("--header", type=Path)
    args = parser.parse_args()
    check(PLATE)
    for lang in PAGE:
        target = page(lang, args.out, args.header.read_text("utf-8") if args.header else "")
        assert target.read_text("utf-8").count("<article ") == len(PLATES[PLATE]["cards"])
        print(target)


if __name__ == "__main__":
    main()
