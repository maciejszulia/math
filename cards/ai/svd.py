"""SVD: a picture is a sum of simple layers, and the first few layers already show it."""
import functools

import numpy as np
from matplotlib.colors import LinearSegmentedColormap

from engine import BLUE, GRAY, GREEN, INK, LINE, ORANGE, PINK, ease, num, tint

TEX = r"A\approx{\sum}_{i=1}^{k}\,\sigma_i\,\mathbf{u}_i\mathbf{v}_i^{T}"
COLORS = {r"A": BLUE, r"\sigma_i": ORANGE, r"\mathbf{u}_i": PINK, r"\mathbf{v}_i^{T}": GREEN}
SYMBOLS = [
    (r"A", BLUE, {"pl": "obraz zapisany jako tabela liczb", "en": "the picture as a table of numbers"}),
    (r"k", INK, {"pl": "ile warstw dodajemy", "en": "how many layers we add"}),
    (r"\sigma_i", ORANGE, {"pl": "waga warstwy (słupek)", "en": "weight of a layer (bar)"}),
    (r"\mathbf{u}_i", PINK, {"pl": "kolumna warstwy", "en": "column of a layer"}),
    (r"\mathbf{v}_i^{T}", GREEN, {"pl": "wiersz warstwy", "en": "row of a layer"}),
]
TEXT = {
    "pl": {
        "title": "Rozkład SVD",
        "claim": "Obraz to suma prostych warstw.",
        "hook": "Ten fraktal rozpoznasz z zapisu 20 razy krótszego",
        "see": "Każda warstwa to jedna kolumna razy jeden wiersz. Zapala się słupek, dochodzi warstwa i obraz się "
               "wyostrza. Najważniejsze warstwy idą pierwsze.",
        "uses": ["kompresja danych", "usuwanie szumu ze zdjęć", "tańsze douczanie modeli AI"],
        "more": r"Malarz zaczyna od dużych plam, a szczegóły dodaje na końcu. Rozkład SVD robi to samo z tabelą "
                r"liczb $A$. Jedna warstwa to kolumna $\mathbf{u}_i$ pomnożona przez wiersz $\mathbf{v}_i^{T}$: "
                r"każda liczba kolumny razy każda liczba wiersza. Waga $\sigma_i$ mówi, jak mocna jest warstwa, "
                r"a wagi są ustawione od największej. Paski przy obrazie pokazują najnowszą warstwę: ciemniej znaczy większa liczba, znak jest pominięty. Znak $\sum_{i=1}^{k}$ każe dodać warstwy od pierwszej do "
                r"$k$-tej. Obraz na rysunku ma $320$ wierszy i $640$ kolumn, czyli $204\,800$ liczb. Jedna warstwa "
                r"potrzebuje tylko $320+640+1=961$ liczb, więc dziesięć warstw to około $5\,\%$ całości. "
                r"Obraz jest fraktalem policzonym ze wzoru $z\to z^2+c$. Zdjęcia w telefonie zwykle zapisuje inna "
                r"metoda, ale pomysł jest podobny: zostaw to, co najważniejsze.",
        "task": r"Obraz ma $100$ wierszy i $100$ kolumn. Ile liczb potrzebuje pięć warstw SVD i jaka to część "
                r"pełnego obrazu?",
        "answer": r"Jedna warstwa to $100$ liczb kolumny, $100$ liczb wiersza i jedna waga: $100+100+1=201$. Pięć "
                  r"warstw to $5\cdot201=1005$ liczb. Pełny obraz ma $100\cdot100=10\,000$ liczb, więc wystarcza "
                  r"około $10\,\%$.",
    },
    "en": {
        "title": "SVD",
        "claim": "A picture is a sum of simple layers.",
        "hook": "A record 20 times shorter still shows this fractal",
        "see": "Every layer is one column times one row. A bar lights up, a layer is added and the picture gets "
               "sharper. The most important layers come first.",
        "uses": ["data compression", "removing noise from photos", "cheaper fine-tuning of AI models"],
        "more": r"A painter starts with large patches and adds the details at the end. SVD does the same with a "
                r"table of numbers $A$. One layer is a column $\mathbf{u}_i$ times a row $\mathbf{v}_i^{T}$: every "
                r"number of the column times every number of the row. The weight $\sigma_i$ says how strong a layer "
                r"is, and the weights are sorted from the largest. The strips beside the picture show the newest layer: darker means a larger number, the sign is left out. The sign $\sum_{i=1}^{k}$ tells us to add the "
                r"layers from the first to the $k$-th. The picture here has $320$ rows and $640$ columns, which is "
                r"$204\,800$ numbers. One layer needs only $320+640+1=961$ numbers, so ten layers are about "
                r"$5\,\%$ of the whole. The picture is a fractal computed from the rule $z\to z^2+c$. Photos on a "
                r"phone are usually stored with another method, but the idea is similar: keep what matters most.",
        "task": r"A picture has $100$ rows and $100$ columns. How many numbers do five SVD layers need, and what "
                r"share of the full picture is that?",
        "answer": r"One layer is $100$ numbers of the column, $100$ of the row and one weight: $100+100+1=201$. Five "
                  r"layers are $5\cdot201=1005$ numbers. The full picture has $100\cdot100=10\,000$ numbers, so about "
                  r"$10\,\%$ is enough.",
    },
}
PERIODIC = True
STILL_KID = 0.3485  # 8 layers

ROWS, COLUMNS, MOST = 320, 640, 40
C = -0.8 + 0.156j  # the constant of the Julia set
SHADES = LinearSegmentedColormap.from_list("shades", ["#ffffff", tint(BLUE, 0.4), BLUE, INK])
STRIPS = [LinearSegmentedColormap.from_list("strip", ["#ffffff", colour]) for colour in (PINK, GREEN)]
X0, X1, Y0, Y1 = 25, 392, 102, 278  # the picture


@functools.cache
def fractal():
    """Smooth escape time of z -> z^2 + c, as darkness from 0 to 1."""
    x = np.linspace(-1.74, 1.74, COLUMNS)
    z = x + 1j * np.linspace(0.87, -0.87, ROWS)[:, None]
    time, alive = np.full(z.shape, 150.0), np.ones(z.shape, bool)
    for step in range(150):
        z[alive] = z[alive] ** 2 + C
        out = alive & (np.abs(z) > 20)
        time[out] = step + 1 - np.log2(np.log(np.abs(z[out])) / np.log(20))
        alive &= ~out
    dark = np.log1p(time)
    return np.clip((dark - dark.min()) / (np.quantile(dark, 0.98) - dark.min()), 0, 1) ** 1.3


@functools.cache
def layers():
    return np.linalg.svd(fractal(), full_matrices=False)


def count(t):
    """Number of layers, a smooth value: 1, up to MOST, a pause, and back to 1."""
    t = t % 1
    return MOST ** float(ease((t - 0.05) / 0.55) - ease((t - 0.80) / 0.17))


def rebuilt(k):
    """The sum of the first k layers; the fraction of k is the strength of the newest layer."""
    u, s, v = layers()
    share = np.clip(k - np.arange(MOST), 0, 1)
    return (u[:, :MOST] * s[:MOST] * share) @ v[:MOST]


def cost(k):
    """Per cent of the numbers of the full picture that k layers need."""
    return 100 * k * (ROWS + COLUMNS + 1) / (ROWS * COLUMNS)


def newest(t):
    """Column and row of the newest layer, blended while one layer follows another."""
    u, _, v = layers()
    i = min(int(count(t)), MOST - 1)
    part = count(t) - i if i < MOST - 1 or count(t) < MOST else 1.0
    column, row = ((1 - part) * a + part * b for a, b in ((u[:, i - 1], u[:, i]), (v[i - 1], v[i])))
    return column / np.abs(column).max(), row / np.abs(row).max()


def blend(on):
    """Colour of a bar: grey when off, orange when on."""
    return tuple(on * a + (1 - on) * b for a, b in zip(tint(ORANGE, 1), tint(GRAY, 0.3)))


def draw(p, t, lang):
    _, s, _ = layers()
    k = count(t)
    p.image(rebuilt(k), X0, Y0, X1 - X0, Y1 - Y0, SHADES, 0, 1)
    p.rect(X0, Y0, X1 - X0, Y1 - Y0, "none", edge=LINE, lw=1)
    column, row = newest(t)
    for strip, colour, shades, place in ((column[:, None], PINK, STRIPS[0], (9, Y0, 12, Y1 - Y0)),
                                         (row[None], GREEN, STRIPS[1], (X0, Y1 + 4, X1 - X0, 12))):
        p.image(np.abs(strip), *place, shades, 0, 1)
        p.rect(*place, "none", edge=colour, lw=1)
    p.tex(X0 + 7, Y0 + 14, r"\mathbf{u}_i", 24, PINK, ha="left")
    p.tex(X1 - 7, Y1 - 20, r"\mathbf{v}_i^{T}", 24, GREEN, ha="right")

    wide, base, tall = (X1 - X0) / MOST, 10, 78
    bars = [[(x, base), (x + wide - 2, base), (x + wide - 2, y), (x, y)]
            for x, y in zip(X0 + wide * np.arange(MOST), base + tall * s / s[0])]
    p.polys(bars, [blend(on) for on in np.clip(k - np.arange(MOST), 0, 1)])
    p.tex(X0 + wide + 4, base + tall - 12, r"\sigma_i", 24, ORANGE, ha="left")
    n = round(k)
    p.tex(112, 66, f"k={n}", 36, INK, ha="left")
    p.text(X1, 66, f"{num(cost(n), 1, lang)}{ {'pl': ' % liczb', 'en': '% of data'}[lang]}", 24, BLUE, ha="right")


def live(t, lang):
    n = round(count(t))
    return [({"pl": "warstwy k", "en": "layers k"}[lang], str(n), INK),
            ({"pl": "część liczb obrazu", "en": "share of the numbers"}[lang],
             f"{num(cost(n), 1, lang)}{ {'pl': ' %', 'en': '%'}[lang]}", BLUE)]


def check():
    a, (_, s, _) = fractal(), layers()
    squares = np.linalg.eigvalsh(a @ a.T)[::-1]  # the weights again, from the eigenvalues of A A^T
    assert np.allclose(np.sqrt(squares[:MOST]), s[:MOST])
    for k in (1, 10, MOST):  # the pixels that k layers miss hold exactly the energy of the other weights
        assert np.isclose(((a - rebuilt(k)) ** 2).sum(), (a ** 2).sum() - squares[:k].sum())
    one = rebuilt(1)
    assert np.allclose(one * one[7, 11], np.outer(one[:, 11], one[7]))  # a layer is a column times a row
    assert cost(10) < 5 and (ROWS, COLUMNS) == a.shape
    assert count(0) == 1 and count(0.7) == MOST and count(0.99) == 1
    assert 5 * (100 + 100 + 1) == 1005
