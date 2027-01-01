#!/usr/bin/env python3
"""Kaganek engine: one card in; poster panel, feed tile, reel and book page out.

A card is a module cards/<plate>/<name>.py that defines:

  TEX        the formula (mathtext, also valid on GitHub)
  COLORS     {tex fragment: colour}; the same colour marks the same thing in the picture
  SYMBOLS    [(tex, colour, {"pl": meaning, "en": meaning}), ...]
  TEXT       {"pl": {...}, "en": {...}} with the keys listed in TEXT_KEYS
  PERIODIC   True when draw(p, 0) equals draw(p, 1); otherwise the engine fades the end into the start
  draw(p, t, lang)   draws the picture for t in [0, 1) with the Pen `p`
  live(t, lang)      two live numbers for the reel: [(label, value, colour), (label, value, colour)]
  check()            asserts that recompute the card's numbers in a second, independent way
  STILL              optional: the moment shown on a printed poster, 0.6 when absent
  draw_kid, live_kid, STILL_KID   optional: the picture for a child, when it differs from the main one

cards/kids.py holds the texts for a child; --layout kids and --kid use them.

Usage:
  engine.py check ai                          every check, layout and label lint of a plate
  engine.py sheet ai/dot_product out.png      contact sheet: eight moments and one large frame
  engine.py still ai --layout poster --lang pl --scale 2 --out poster.png
  engine.py film ai --layout feed --lang en --out feed.mp4
  engine.py film ai/dot_product --layout reel --lang pl --out reel.mp4
  engine.py film ai --layout kids --lang pl --out kids.mp4
  engine.py media ai                          every file in media/ai
"""
import argparse
import functools
import importlib
import multiprocessing
import re
import subprocess
import sys
from pathlib import Path
from types import SimpleNamespace

import matplotlib

matplotlib.use("agg")

import numpy as np
from matplotlib import rcParams
from matplotlib.backends.backend_agg import FigureCanvasAgg
from matplotlib.collections import LineCollection, PolyCollection
from matplotlib.colors import to_rgb
from matplotlib.figure import Figure
from matplotlib.font_manager import FontProperties, fontManager
from matplotlib.patches import Circle, PathPatch, Polygon
from matplotlib.path import Path as Outline
from matplotlib.patheffects import withStroke
from matplotlib.textpath import text_to_path
from matplotlib.transforms import Affine2D

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
sys.modules.setdefault("engine", sys.modules[__name__])

W, H = 400, 300  # logical canvas of every picture
FPS, SECONDS = 30, 16  # one loop of a card
FADE = 0.04  # share of the loop that fades into the start of a card that is not periodic
MIN_TEXT = 18  # smallest label in a picture, in canvas units
KID_WORDS = 12  # longest sentence in a text for a child

INK, GRAY, LINE, PAPER, WHITE = "#14213d", "#5f6b7a", "#c3c9d2", "#e8eaee", "#ffffff"
# Every pair passes the colour-blindness check of the dataviz validator (--pairs all).
BLUE, ORANGE, GREEN, PINK = "#1f5fd0", "#e06c00", "#00805a", "#b5179e"

FONT = ["Noto Sans"]
for _file in sorted((ROOT / "fonts").glob("*.ttf")):  # the same letters, and the same line breaks, on every machine
    fontManager.addfont(_file)
rcParams.update({"font.family": FONT, "mathtext.fontset": "cm", "text.hinting": "none", "path.simplify": False})

TEXT_KEYS = ("title", "claim", "hook", "see", "uses", "more", "task", "answer")
PLATES = {
    "ai": {
        "pl": "Matematyka, na której stoi AI",
        "en": "The mathematics AI stands on",
        "kids": {"pl": "Jak myśli komputer? Dwanaście pytań dla małych graczy",
                 "en": "How does a computer think? Twelve questions for young players"},
        "cards": "vector dot_product matrix svd derivative chain_rule gradient_descent neural_network "
        "attention softmax bayes entropy".split(),
    },
    "toe": {
        "pl": "Teoria wszystkiego: z czego się składa",
        "en": "The theory of everything: what it is made of",
        "kids": {"pl": "Z czego jest świat? Dwanaście pytań dla małych odkrywców",
                 "en": "What is the world made of? Twelve questions for young explorers"},
        "cards": "spacetime black_hole magnetic_field weak_force strong_force schrodinger antimatter higgs "
        "standard_model grand_unification planck_scale theory_of_everything".split(),
    },
    "transformer": {
        "pl": "Transformer: jak komputer czyta całe zdanie naraz",
        "en": "The transformer: how a computer reads a whole sentence at once",
        "kids": {"pl": "Jak komputer czyta zdanie? Trzy pytania dla małych odkrywców",
                 "en": "How does a computer read a sentence? Three questions for young explorers"},
        "cards": "multi_head positional_encoding transformer".split(),
    },
}
WORDS = {
    "pl": {"symbols": "Symbole", "see": "Co widać", "uses": "Do czego", "task": "Zadanie", "answer": "Odpowiedź",
           "symbol": "Symbol", "meaning": "Znaczenie",
           "key": "Symbol ma ten sam kolor we wzorze, na rysunku i w objaśnieniu.",
           "name": "Kaganek: matematyka, którą widać", "adults": "Dorośli mówią na to:", "real": "Zobacz to naprawdę:"},
    "en": {"symbols": "Symbols", "see": "What you see", "uses": "Used for", "task": "Exercise", "answer": "Answer",
           "symbol": "Symbol", "meaning": "Meaning",
           "key": "A symbol keeps one colour: in the formula, in the picture and in the legend.",
           "name": "Kaganek: mathematics you can see", "adults": "Grown-ups call it:", "real": "See it for real:"},
}


# ---------------------------------------------------------------- small helpers for cards


def ease(u):
    """Smooth 0..1 ramp."""
    u = np.clip(u, 0, 1)
    return u * u * (3 - 2 * u)


def span(t, start, end):
    """Eased progress of t through [start, end]: 0 before, 1 after."""
    return ease((t - start) / (end - start))


def tint(colour, share):
    """Mix a colour with white; share 1 keeps the colour, 0 gives white."""
    return tuple(1 - share * (1 - c) for c in to_rgb(colour))


def num(x, digits=2, lang="pl", tex=False):
    """A number with the decimal mark of the language and a real minus sign; tex=True is for formulas."""
    s = f"{x:.{digits}f}"
    if float(s) == 0:
        s = s.lstrip("-")
    if tex:
        return s.replace(".", "{,}") if lang == "pl" else s
    return s.replace("-", "\u2212").replace(".", "," if lang == "pl" else ".")


def plane(x, y, w, h, xlim, ylim):
    """Map from data to canvas units: f = plane(...); f(u, v) gives the canvas point of the data point (u, v)."""
    sx, sy = w / (xlim[1] - xlim[0]), h / (ylim[1] - ylim[0])
    return lambda u, v: (x + (np.asarray(u) - xlim[0]) * sx, y + (np.asarray(v) - ylim[0]) * sy)


# ---------------------------------------------------------------- formulas with coloured symbols


@functools.cache
def _glyphs(tex):
    """Outlines of a formula at 100 units: ids, paths, rules and the (width, ascent, depth) box."""
    prop = FontProperties(size=text_to_path.FONT_SCALE)
    source = f"${tex}$"
    placed, outlines, rules = text_to_path.get_glyphs_mathtext(prop, source)
    width, height, depth = text_to_path.get_text_width_height_descent(source, prop, ismath=True)
    ids, paths = [], []
    for gid, x, y, scale in placed:
        vertices, codes = outlines[gid]
        ids.append(gid)
        paths.append(Outline(np.asarray(vertices) * scale + (x, y), codes) if len(vertices) else None)
    return ids, paths, [Outline(v, c) for v, c in rules], (width, height - depth, depth)


def occurs(fragment, tex):
    """The places of a fragment in a formula, as indexes of glyphs."""
    ids, part = _glyphs(tex)[0], _glyphs(fragment)[0]
    return [i for i in range(len(ids) - len(part) + 1) if ids[i:i + len(part)] == part]


def paint(tex, colours):
    """The colour of every glyph of a formula, None for the default. Longer fragments win over shorter ones."""
    out = [None] * len(_glyphs(tex)[0])
    for fragment, colour in sorted(colours, key=lambda kv: len(_glyphs(kv[0])[0])):
        size, hits = len(_glyphs(fragment)[0]), occurs(fragment, tex)
        if not hits:
            raise ValueError(f"{fragment!r} does not occur in {tex!r}")
        for i in hits:
            out[i:i + size] = [colour] * size
    return out


@functools.cache
def _coloured(tex, colours):
    """One compound outline per colour."""
    _, paths, rules, box = _glyphs(tex)
    groups = {}
    for colour, path in [*zip(paint(tex, colours), paths), *((None, r) for r in rules)]:
        if path is not None:
            groups.setdefault(colour, []).append(path)
    return {c: Outline.make_compound_path(*ps) for c, ps in groups.items()}, box


def tex_width(tex, size):
    return _glyphs(tex)[3][0] * size / 100


def formula(ax, x, y, tex, size, colours=None, c=INK, ha="center", va="center", a=1, z=8, halo=0, down=False):
    """Draw a formula in data units; `down` is for axes whose y grows downwards. Returns the artists."""
    groups, (width, ascent, depth) = _coloured(tex, tuple((colours or {}).items()))
    s = size / 100
    dx = {"left": 0, "center": -width / 2, "right": -width}[ha] * s
    dy = {"baseline": 0, "center": -(ascent - depth) / 2, "top": -ascent, "bottom": depth}[va] * s
    flip = -1 if down else 1
    place = Affine2D().scale(s, s * flip).translate(x + dx, y + dy * flip) + ax.transData
    made = []
    for colour, outline in groups.items():
        patch = PathPatch(outline, transform=place, fc=colour or c, lw=0, alpha=a, zorder=z)
        if halo:
            patch.set_path_effects([withStroke(linewidth=halo, foreground="white")])
        made.append(ax.add_artist(patch))
    return made


# ---------------------------------------------------------------- the pen


class Pen:
    """Draws on the 400 x 300 canvas: origin bottom left, y up. Sizes and line widths are canvas units."""

    def __init__(self, width):
        self.k = width / W
        self.fig = Figure(figsize=(width / 72, width * H / W / 72), dpi=72)
        self.canvas = FigureCanvasAgg(self.fig)
        self.ax = self.fig.add_axes((0, 0, 1, 1))
        self.ax.set(xlim=(0, W), ylim=(0, H), autoscale_on=False)
        self.ax.axis("off")
        self.made, self.labels = [], []

    def clear(self):
        for artist in self.made:
            artist.remove()
        self.made, self.labels = [], []

    def add(self, artist):
        """Register any matplotlib artist, so the next frame starts clean."""
        if artist.axes is None:
            self.ax.add_artist(artist)
        self.made.append(artist)
        return artist

    def line(self, xs, ys, c=INK, w=2.5, a=1, z=3, dash=None, cap="round"):
        style = (0, [d * 1.0 for d in dash]) if dash else "-"
        self.add(self.ax.plot(xs, ys, color=c, lw=w * self.k, alpha=a, zorder=z, ls=style, scalex=False, scaley=False,
                              solid_capstyle=cap, solid_joinstyle="round", dash_capstyle="butt")[0])

    def lines(self, segments, c=INK, w=1.5, a=1, z=2):
        """Many separate segments [((x0, y0), (x1, y1), ...), ...]; c and w take one value or one per segment."""
        self.add(LineCollection(segments, colors=c, linewidths=np.asarray(w) * self.k, alpha=a, zorder=z,
                                capstyle="round"))

    def poly(self, points, c=BLUE, a=1, z=2, edge="none", w=0):
        self.add(Polygon(points, closed=True, fc=c, ec=edge, lw=w * self.k, alpha=a, zorder=z, joinstyle="round"))

    def polys(self, many, c, a=1, z=2, edge="none", w=0):
        """Many polygons at once; c takes one colour or one per polygon."""
        self.add(PolyCollection(many, facecolors=c, edgecolors=edge, linewidths=w * self.k, alpha=a, zorder=z))

    def rect(self, x, y, w, h, c=BLUE, a=1, z=2, edge="none", lw=0):
        self.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], c, a, z, edge, lw)

    def dot(self, x, y, r=6, c=BLUE, a=1, z=6, edge=WHITE, w=1.5):
        self.add(Circle((x, y), r, fc=c, ec=edge, lw=w * self.k, alpha=a, zorder=z))

    def dots(self, xs, ys, r=4, c=BLUE, a=1, z=4, edge=WHITE, w=0.8):
        """Many round points; c and r take one value or one per point."""
        self.add(self.ax.scatter(xs, ys, s=(2 * np.asarray(r) * self.k) ** 2, c=c, alpha=a, zorder=z,
                                 linewidths=w * self.k, edgecolors=edge))

    def arrow(self, x0, y0, x1, y1, c=INK, w=3.5, head=14, a=1, z=5):
        length = np.hypot(x1 - x0, y1 - y0)
        if length < 1e-6:
            return
        u = np.array([x1 - x0, y1 - y0]) / length
        side = np.array([-u[1], u[0]])
        head = min(head, length)
        tip, base = np.array([x1, y1]), np.array([x1, y1]) - u * head
        neck = base + u * head * 0.25
        shaft = [(x0, y0) + side * w / 2, neck + side * w / 2, base + side * head * 0.45, tip,
                 base - side * head * 0.45, neck - side * w / 2, (x0, y0) - side * w / 2]
        self.poly(shaft, c, a, z)

    def grid(self, x0, y0, x1, y1, step, c=LINE, w=0.8, a=0.6, z=0):
        """Faint square grid from (x0, y0) to (x1, y1)."""
        xs, ys = np.arange(x0, x1 + 0.1, step), np.arange(y0, y1 + 0.1, step)
        self.lines([((x, ys[0]), (x, ys[-1])) for x in xs] + [((xs[0], y), (xs[-1], y)) for y in ys], c, w, a, z)

    def arc(self, x, y, r, start, end, c=INK, w=2.5, a=1, z=4):
        """Arc around (x, y) from angle start to angle end, in radians."""
        angles = np.linspace(start, end, 60)
        self.line(x + r * np.cos(angles), y + r * np.sin(angles), c, w, a, z)

    def image(self, pixels, x, y, w, h, cmap=None, vmin=None, vmax=None, smooth=True, a=1, z=1):
        """Array image with its lower left corner at (x, y); row 0 is the top row."""
        self.add(self.ax.imshow(pixels, extent=(x, x + w, y, y + h), cmap=cmap, vmin=vmin, vmax=vmax, alpha=a,
                                aspect="auto", interpolation="bilinear" if smooth else "nearest", zorder=z))

    def text(self, x, y, s, size=20, c=INK, ha="center", va="center", bold=False, a=1, z=9, halo=3):
        if size < MIN_TEXT:
            raise ValueError(f"label {s!r} has size {size}; the minimum is {MIN_TEXT}")
        if va == "center":  # the middle of a capital letter sits on y
            y, va = y - 0.36 * size, "baseline"
        art = self.ax.text(x, y, s, size=size * self.k, color=c, ha=ha, va=va, alpha=a, zorder=z,
                           weight="bold" if bold else "normal")
        if halo:
            art.set_path_effects([withStroke(linewidth=halo * self.k, foreground="white")])
        self.made.append(art)
        self.labels.append((s, a, [art]))

    def tex(self, x, y, tex, size=24, c=INK, colours=None, ha="center", va="center", a=1, z=9, halo=3):
        if size < MIN_TEXT:
            raise ValueError(f"formula {tex!r} has size {size}; the minimum is {MIN_TEXT}")
        arts = formula(self.ax, x, y, tex, size, colours, c, ha, va, a, z, halo * self.k)
        self.made += arts
        self.labels.append((tex, a, arts))

    def pixels(self):
        self.canvas.draw()
        return np.asarray(self.canvas.buffer_rgba())[..., :3].copy()

    def label_boxes(self):
        """(label, alpha, (x0, y0, x1, y1)) in canvas units, after pixels()."""
        out = []
        for s, alpha, arts in self.labels:
            boxes = []
            for art in arts:
                if isinstance(art, PathPatch):
                    box = art.get_path().get_extents(art.get_transform())
                else:
                    effects = art.get_path_effects()
                    art.set_path_effects([])
                    box = art.get_window_extent(self.canvas.get_renderer())
                    art.set_path_effects(effects)
                boxes.append((box.x0, box.y0, box.x1, box.y1))
            b = np.array(boxes) / self.k
            out.append((s, alpha, (b[:, 0].min(), b[:, 1].min(), b[:, 2].max(), b[:, 3].max())))
        return out


# ---------------------------------------------------------------- cards


@functools.cache
def load(plate, name):
    card = importlib.import_module(f"cards.{plate}.{name}")
    for attribute in ("TEX", "COLORS", "SYMBOLS", "TEXT", "PERIODIC", "draw", "live", "check"):
        if not hasattr(card, attribute):
            raise AttributeError(f"card {plate}/{name} lacks {attribute}")
    for lang in ("pl", "en"):
        missing = [k for k in TEXT_KEYS if not card.TEXT[lang].get(k)]
        if missing:
            raise ValueError(f"card {plate}/{name} lacks {lang} text: {missing}")
    return card


def plates():
    """The posters whose cards are all written."""
    return [p for p in PLATES if all((ROOT / "cards" / p / f"{name}.py").exists() for name in PLATES[p]["cards"])]


def plate_cards(plate):
    return [load(plate, name) for name in PLATES[plate]["cards"]]


def sentences(s):
    """Sentences of a short text without abbreviations."""
    return re.split(r"(?<=[.!?]) ", s)


def kid(card):
    """The card as a child meets it: the question in place of the hook, and its own picture when there is one."""
    from cards.kids import KIDS

    _, plate, name = card.__name__.split(".")
    text = {lang: {**card.TEXT[lang], "hook": question, "kid": story, "real": real}
            for lang, (question, story, real) in (getattr(card, "KID", None) or KIDS[plate][name]).items()}
    return SimpleNamespace(__name__=f"{card.__name__} for a child", TEX=card.TEX, COLORS=card.COLORS, TEXT=text,
                           PERIODIC=card.PERIODIC, STILL=getattr(card, "STILL_KID", getattr(card, "STILL", 0.6)),
                           draw=getattr(card, "draw_kid", card.draw), live=getattr(card, "live_kid", card.live))


_pens = {}


def picture(card, t, width, lang):
    """The picture of a card at time t as an RGB array."""
    pen = _pens.get(width) or _pens.setdefault(width, Pen(width))
    pen.clear()
    card.draw(pen, t, lang)
    return pen.pixels()


def looped(card, t, width, lang):
    """Like picture(), but the end of a card that is not periodic fades into its start."""
    image = picture(card, t, width, lang)
    if not card.PERIODIC and t > 1 - FADE:
        share = float(ease((t - 1 + FADE) / FADE))
        image = np.uint8((1 - share) * image + share * picture(card, 0.0, width, lang) + 0.5)
    return image


# ---------------------------------------------------------------- pages


@functools.cache
def _measure(s, size, bold):
    prop = FontProperties(family=FONT, size=size, weight="bold" if bold else "normal")
    return text_to_path.get_text_width_height_descent(s, prop, ismath=False)[0]


def wrap(s, width, size, bold=False):
    """Break text into lines no wider than width; a one-letter word never ends a line."""
    words = re.sub(r"(?<=\b\w) ", "\u00a0", s).split(" ")
    lines = [words[0]]
    for word in words[1:]:
        if _measure(f"{lines[-1]} {word}", size, bold) <= width:
            lines[-1] += f" {word}"
        else:
            lines.append(word)
    return lines


class Sheet:
    """A static page in pixels, origin top left, rendered at `scale`."""

    def __init__(self, width, height, scale=1, paper=PAPER):
        self.fig = Figure(figsize=(width / 72, height / 72), dpi=72 * scale, facecolor=paper)
        self.canvas = FigureCanvasAgg(self.fig)
        self.ax = self.fig.add_axes((0, 0, 1, 1))
        self.ax.set(xlim=(0, width), ylim=(height, 0), autoscale_on=False)
        self.ax.axis("off")

    def box(self, x, y, w, h, c=WHITE, edge=LINE, lw=1.2):
        self.ax.add_patch(Polygon([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], fc=c, ec=edge, lw=lw, zorder=1))

    def text(self, x, y, s, size, c=INK, bold=False, ha="left"):
        """One line; y is the baseline."""
        self.ax.text(x, y, s, size=size, color=c, weight="bold" if bold else "normal", ha=ha, va="baseline", zorder=5)

    def para(self, x, y, s, width, size, c=INK, lead=1.3, ha="left", bold=False):
        """Wrapped text; y is the first baseline. Returns the baseline after the last line."""
        for line in wrap(s, width, size, bold):
            self.text(x, y, line, size, c, bold, ha)
            y += size * lead
        return y

    def tex(self, x, y, tex, size, colours=None, c=INK, ha="left", va="baseline", fit=None, tall=None):
        """A formula, made smaller when it is wider than `fit` or taller than `tall`. Returns its width."""
        width, ascent, depth = _glyphs(tex)[3]
        size = min(size, 100 * (fit or 1e9) / width, 100 * (tall or 1e9) / (ascent + depth))
        formula(self.ax, x, y, tex, size, colours, c, ha, va, down=True)
        return width * size / 100

    def pixels(self):
        self.canvas.draw()
        return np.asarray(self.canvas.buffer_rgba())[..., :3].copy()


PANEL, TILE, VIEW, TILE_VIEW = (626, 449), (344, 309), 368, 304  # sizes at scale 1


def panel(sheet, x, y, number, card, lang):
    """One card of the poster. Returns where its picture goes: (card, x, y, width)."""
    text, name, (pw, _), base = card.TEXT[lang], card.__name__, PANEL, y + 29
    sheet.box(x, y, *PANEL)
    head = x + 14 + _measure(f"{number} ", 21, True) + 4
    sheet.text(x + 14, base, str(number), 21, GRAY, bold=True)
    sheet.text(head, base, text["title"], 21, bold=True)
    fits(_measure(text["title"], 21, True), VIEW + x + 14 - head, name, lang, "title")
    fits(_measure(text["claim"], 15.5, False), VIEW, name, lang, "claim")
    sheet.text(x + 14, y + 51, text["claim"], 15.5, GRAY)
    sheet.tex(x + 14 + VIEW / 2, y + 88, card.TEX, 27, card.COLORS, ha="center", va="center", fit=VIEW - 8, tall=58)
    left, width = x + 14 + VIEW + 18, pw - VIEW - 46
    sheet.text(left, base, WORDS[lang]["symbols"], 14.5, GRAY, bold=True)
    base += 23
    gutter = max(tex_width(s[0], 19) for s in card.SYMBOLS) + 10
    floor = base - 16  # nothing above this line may be touched
    for tex, colour, meaning in card.SYMBOLS:
        ascent, depth = (v * 0.19 for v in _glyphs(tex)[3][1:])
        base = max(base, floor + ascent + 2)
        sheet.tex(left, base, tex, 19, c=colour)
        floor = base + depth
        base = sheet.para(left + gutter, base, meaning[lang], width - gutter, 14.5) + 5
    base += 10
    sheet.text(left, base, WORDS[lang]["see"], 14.5, GRAY, bold=True)
    base = sheet.para(left, base + 20, text["see"], width, 14.5)
    fits(base - 19 - y, 402, name, lang, "symbols and 'see' column")
    label = f"{WORDS[lang]['uses']}: "
    uses = wrap(label + "; ".join(text["uses"]) + ".", pw - 28, 14.5)
    fits(len(uses), 2, name, lang, "lines of 'uses'")
    skip = _measure(label, 14.5, True)
    sheet.text(x + 14, y + 418, label, 14.5, GRAY, bold=True)
    for n, line in enumerate(uses):
        sheet.text(x + 14 + (0 if n else skip), y + 418 + 19 * n, line if n else line[len(label):], 14.5)
    return card, x + 14, y + 122, VIEW


def fits(size, limit, name, lang, what):
    if size > limit:
        raise ValueError(f"{name}: {lang} {what} needs {size:.0f}, the limit is {limit:.0f}")


def tile(sheet, x, y, card, lang):
    """One card of the feed picture: title, formula, picture."""
    (tw, _), title = TILE, card.TEXT[lang]["title"]
    sheet.box(x, y, *TILE)
    fits(_measure(title, 22, True), tw - 16, card.__name__, lang, "tile title")
    sheet.text(x + tw / 2, y + 27, title, 22, bold=True, ha="center")
    sheet.tex(x + tw / 2, y + 56, card.TEX, 25, card.COLORS, ha="center", va="center", fit=tw - 24, tall=38)
    return card, x + (tw - TILE_VIEW) / 2, y + 77, TILE_VIEW


def scaled(slots, scale):
    return [(card, *(round(v * scale) for v in place)) for card, *place in slots]


def poster(cards, lang, scale=1, plate=None):
    """2560 x 1440 wall poster of twelve cards, or the panel of a single card."""
    if plate is None:
        sheet = Sheet(PANEL[0] + 16, PANEL[1] + 16, scale)
        slots = [panel(sheet, 8, 8, 1, cards[0], lang)]
    else:
        sheet = Sheet(2560, 1440, scale)
        sheet.text(16, 43, PLATES[plate][lang], 34, bold=True)
        sheet.text(2544, 30, WORDS[lang]["key"], 15.5, ha="right")
        sheet.text(2544, 50, "github.com/maciejszulia/math", 15, GRAY, ha="right")
        slots = [panel(sheet, 12 + i % 4 * 636.6, 62 + i // 4 * 458, i + 1, card, lang) for i, card in enumerate(cards)]
    return sheet.pixels(), scaled(slots, scale)


def feed(cards, lang, scale=1, plate=None):
    """1080 x 1350 feed picture of twelve cards, or the tile of a single card."""
    if plate is None:
        sheet = Sheet(TILE[0] + 16, TILE[1] + 16, scale)
        slots = [tile(sheet, 8, 8, cards[0], lang)]
    else:
        sheet = Sheet(1080, 1350, scale)
        sheet.text(540, 48, PLATES[plate][lang], 40, bold=True, ha="center")
        slots = [tile(sheet, 12 + i % 3 * 356, 68 + i // 3 * 319, card, lang) for i, card in enumerate(cards)]
    return sheet.pixels(), scaled(slots, scale)


REEL_VIEW = 860


def kid_panel(sheet, x, y, number, card, lang):
    """One question for a child: picture, short sentences, the name grown-ups use, and where to see it for real."""
    text, words, name, wide, base = card.TEXT[lang], WORDS[lang], card.__name__, PANEL[0] - 28, y + 66
    sheet.box(x, y, *PANEL)
    head = x + 14 + _measure(f"{number} ", 24, True) + 4
    sheet.text(x + 14, y + 34, str(number), 24, GRAY, bold=True)
    sheet.text(head, y + 34, text["hook"], 24, bold=True)
    fits(_measure(text["hook"], 24, True), x + 14 + wide - head, name, lang, "question")
    for sentence in sentences(text["kid"]):
        base = sheet.para(x + 400, base, sentence, PANEL[0] - 412, 17.5, lead=1.27) + 5
    fits(base - 27 - y, 332, name, lang, "story")
    sheet.text(x + 14, y + 358, words["adults"], 16, GRAY)
    left = x + 14 + _measure(words["adults"], 16, False) + 8
    sheet.text(left, y + 358, text["title"], 17, bold=True)
    left += _measure(text["title"], 17, True) + 18
    sheet.tex(left, y + 353, card.TEX, 22, card.COLORS, va="center", fit=x + 14 + wide - left, tall=42)
    sheet.box(x + 14, y + 382, wide, 54, tint(GREEN, 0.09), "none")
    lines = wrap(f"{words['real']} {text['real']}", wide - 20, 17)
    fits(len(lines), 2, name, lang, "lines of 'real'")
    for n, line in enumerate(lines):
        if not n:
            sheet.text(x + 24, y + 403, words["real"], 17, GREEN, bold=True)
            line = line[len(words["real"]) + 1:]
        sheet.text(x + 24 + (0 if n else _measure(words["real"] + " ", 17, True)), y + 403 + 23 * n, line, 17)
    return card, x + 14, y + 50, VIEW


def kids(cards, lang, scale=1, plate=None):
    """2560 x 1440 poster of twelve questions for children, or a single question."""
    if plate is None:
        sheet = Sheet(PANEL[0] + 16, PANEL[1] + 16, scale)
        slots = [kid_panel(sheet, 8, 8, 1, cards[0], lang)]
    else:
        sheet = Sheet(2560, 1440, scale)
        sheet.text(16, 43, PLATES[plate]["kids"][lang], 34, bold=True)
        sheet.text(2544, 43, "github.com/maciejszulia/math", 15, GRAY, ha="right")
        slots = [kid_panel(sheet, 12 + i % 4 * 636.6, 62 + i // 4 * 458, i + 1, card, lang) for i, card in enumerate(cards)]
    return sheet.pixels(), scaled(slots, scale)


def reel(cards, lang, scale=1, plate=None):
    """1080 x 1920 background of a reel. The top 180, the bottom 420 and the lower right 150 px stay free."""
    sheet, card = Sheet(1080, 1920, 1, WHITE), cards[0]
    hook = wrap(card.TEXT[lang]["hook"], 940, 64, bold=True)
    fits(len(hook), 2, card.__name__, lang, "lines of 'hook'")
    sheet.text(60, 176, WORDS[lang]["name"], 28, GRAY)
    for n, line in enumerate(hook):
        sheet.text(60, 256 + 78 * n, line, 64, bold=True)
    top = 256 + 78 * len(hook)
    sheet.tex(60, top + 34, card.TEX, 68, card.COLORS, va="center", fit=REEL_VIEW, tall=130)
    return sheet.pixels(), [(card, 60, top + 104, REEL_VIEW)]


def _numbers(card, t, lang):
    """Strip with the two live numbers of a reel."""
    sheet = Sheet(REEL_VIEW, 120, 1, WHITE)
    for n, (label, value, colour) in enumerate(card.live(t, lang)):
        sheet.text(REEL_VIEW / 2 * n, 30, label, 30, GRAY)
        sheet.text(REEL_VIEW / 2 * n, 96, value, 62, colour, bold=True)
    return sheet.pixels()


# ---------------------------------------------------------------- stills and films

JOB = {}


def frame(moment=None):
    """The prepared page at a moment of the loop; None shows every card at its own best moment."""
    page, lang = JOB["page"].copy(), JOB["lang"]
    for card, x, y, width in JOB["slots"]:
        t = getattr(card, "STILL", 0.6) if moment is None else moment
        image = looped(card, t, width, lang)
        page[y:y + image.shape[0], x:x + image.shape[1]] = image
        if JOB["layout"] == "reel":
            strip = _numbers(card, t, lang)
            top = y + image.shape[0] + 16
            page[top:top + 120, x:x + REEL_VIEW] = strip
    return page


LAYOUTS = {"poster": poster, "feed": feed, "reel": reel, "kids": kids}


def prepare(target, layout, lang, scale=1, child=False):
    plate, _, name = target.partition("/")
    cards = [load(plate, name)] if name else plate_cards(plate)
    if child or layout == "kids":
        cards = [kid(card) for card in cards]
    if layout == "plain":
        width = round(800 * scale)
        page, slots = np.full((width * H // W, width, 3), 255, np.uint8), [(cards[0], 0, 0, width)]
    else:
        page, slots = LAYOUTS[layout](cards, lang, scale, None if name else plate)
    odd = [(0, side % 2) for side in page.shape[:2]]  # H.264 needs even sides
    JOB.update(page=np.pad(page, (*odd, (0, 0)), mode="edge"), slots=slots, lang=lang, layout=layout)


def save_png(pixels, out):
    from matplotlib.image import imsave

    Path(out).parent.mkdir(parents=True, exist_ok=True)
    imsave(out, pixels)


def film(out, fps=FPS, seconds=SECONDS, loops=1, quality=20):
    """Render the prepared job to MP4 or animated WebP (chosen by the suffix), one process per core."""
    frame(0.0)  # fills the caches of the cards before the workers fork
    total = round(fps * seconds)
    times = [(i / total * loops) % 1 for i in range(total)]
    height, width = JOB["page"].shape[:2]
    codec = (["-c:v", "libwebp_anim", "-q:v", str(quality), "-compression_level", "3", "-loop", "0"]
             if str(out).endswith(".webp") else
             ["-c:v", "libx264", "-preset", "slow", "-crf", str(quality), "-pix_fmt", "yuv420p", "-movflags", "+faststart"])
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    encoder = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s",
                                f"{width}x{height}", "-r", str(fps), "-i", "-", *codec, str(out)], stdin=subprocess.PIPE)
    with multiprocessing.get_context("fork").Pool() as pool:
        for image in pool.imap(frame, times, chunksize=2):
            encoder.stdin.write(image.tobytes())
    encoder.stdin.close()
    if encoder.wait():
        raise RuntimeError(f"ffmpeg failed for {out}")


def slug(plate, index):
    """File name of a card in media/ and book/, for example 02-dot-product."""
    return f"{index + 1:02d}-{PLATES[plate]['cards'][index].replace('_', '-')}"


def media(plate, part=""):
    """Every file that the README and the book show. A part is poster, kids, feed or the name of a card."""
    folder, names = ROOT / "media" / plate, PLATES[plate]["cards"]
    if part not in ("", "poster", "kids", "feed", *names):
        sys.exit(f"no such part: {part}")
    for lang in ("pl", "en"):
        for layout in ("poster", "kids", "feed"):
            if part in ("", layout):
                if layout != "feed":
                    prepare(plate, layout, lang, 1.5)
                    save_png(frame(), folder / f"{layout}.{lang}.png")
                prepare(plate, layout, lang)
                film(folder / f"{layout}.{lang}.mp4")
        for i, name in enumerate(names):
            if part in ("", name):
                for child in (False, True) if hasattr(load(plate, name), "draw_kid") else (False,):
                    prepare(f"{plate}/{name}", "plain", lang, 0.7, child)
                    film(folder / f"{slug(plate, i)}{'.kid' * child}.{lang}.webp", fps=12, quality=60)
                # The web page plays H.264 and not WebP: a browser decodes an animated WebP on the processor.
                prepare(f"{plate}/{name}", "plain", lang, 0.9)
                film(folder / f"{slug(plate, i)}.{lang}.mp4", fps=24, quality=30)



def contact_sheet(target, out, lang="pl", child=False):
    """Eight moments at poster size above one frame at reel size, to judge a card by eye."""
    plate, _, name = target.partition("/")
    card = kid(load(plate, name)) if child else load(plate, name)
    small = [picture(card, i / 8, 368, lang) for i in range(8)]
    pad = lambda im: np.pad(im, ((4, 4), (4, 4), (0, 0)), constant_values=190)
    grid = np.vstack([np.hstack([pad(im) for im in small[r:r + 4]]) for r in (0, 4)])
    large = pad(picture(card, 0.6, 1000, lang))
    side = np.full((large.shape[0], grid.shape[1] - large.shape[1], 3), 190, np.uint8)
    save_png(np.vstack([grid, np.hstack([large, side])]), out)


# ---------------------------------------------------------------- checks


def lint(card, lang, moments=32):
    """Labels that leave the canvas or cover each other, at evenly spaced moments of the loop."""
    problems = set()
    for i in range(moments):
        t = i / moments
        picture(card, t, W, lang)
        boxes = [b for b in _pens[W].label_boxes() if b[1] > 0.35]
        for s, _, (x0, y0, x1, y1) in boxes:
            if x0 < 1 or y0 < 1 or x1 > W - 1 or y1 > H - 1:
                problems.add(f"label {s!r} leaves the canvas at t={t:.2f}")
        for n, (s, _, a) in enumerate(boxes):
            for other, _, b in boxes[n + 1:]:
                across = min(a[2], b[2]) - max(a[0], b[0])
                up = min(a[3], b[3]) - max(a[1], b[1])
                if across > 2 and up > 2:
                    problems.add(f"labels {s!r} and {other!r} overlap at t={t:.2f}")
    return sorted(problems)


def check(plate, names=None):
    failed = 0
    for name in names or PLATES[plate]["cards"]:
        problems = []
        try:
            card = load(plate, name)
            card.check()
            for lang in ("pl", "en"):
                problems += [f"{lang}: {p}" for p in lint(card, lang)]
                for layout in (poster, feed, reel):  # raises when a text does not fit
                    layout([card], lang)
                assert len(card.live(0.3, lang)) == 2, "live() must return two numbers"
            child = kid(card)
            for lang in ("pl", "en"):
                kids([child], lang)
                reel([child], lang)
                long = [s for key in ("kid", "real") for s in sentences(child.TEXT[lang][key]) if len(s.split()) > KID_WORDS]
                problems += [f"{lang}: too long for a child: {s}" for s in long]
                if child.draw is not card.draw:
                    problems += [f"{lang}, child: {p}" for p in lint(child, lang)]
            for version in (card, child) if card.PERIODIC else ():
                gap = np.abs(picture(version, 0.0, W, "pl").astype(int) - picture(version, 1.0, W, "pl")).mean()
                if gap > 0.5:
                    problems.append(f"PERIODIC, but the end differs from the start by {gap:.2f} levels")
        except Exception as error:  # report every card, not only the first broken one
            problems.append(f"{type(error).__name__}: {error}")
        failed += bool(problems)
        print(f"{'FAIL' if problems else 'ok  '} {plate}/{name}")
        for problem in problems[:12]:
            print("      ", problem)
    return failed


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("command", choices=("check", "sheet", "still", "film", "media"))
    parser.add_argument("target", help="plate (ai) or plate/card (ai/dot_product)")
    parser.add_argument("out_path", nargs="?", help="output of the sheet command")
    parser.add_argument("--layout", choices=(*LAYOUTS, "plain"), default="poster")
    parser.add_argument("--lang", choices=("pl", "en"), default="pl")
    parser.add_argument("--kid", action="store_true", help="the question and the picture for a child")
    parser.add_argument("--scale", type=float, default=1)
    parser.add_argument("--time", type=float, help="moment of a still, 0 to 1; default: the best moment of each card")
    parser.add_argument("--fps", type=int, default=FPS)
    parser.add_argument("--seconds", type=float, default=SECONDS)
    parser.add_argument("--loops", type=int, default=1)
    parser.add_argument("--quality", type=int, default=20)
    parser.add_argument("--out")
    args = parser.parse_args()
    plate, _, name = args.target.partition("/")
    if args.command == "check":
        sys.exit(bool(check(plate, [name] if name else None)))
    elif args.command == "sheet":
        contact_sheet(args.target, args.out_path or args.out, args.lang, args.kid)
    elif args.command == "media":
        media(plate, name)
    else:
        prepare(args.target, args.layout, args.lang, args.scale, args.kid)
        if args.command == "still":
            save_png(frame(args.time), args.out)
        else:
            film(args.out, args.fps, args.seconds, args.loops, args.quality)


if __name__ == "__main__":
    main()
