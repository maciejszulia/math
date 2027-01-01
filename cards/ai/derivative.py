"""Derivative: two points slide together, the line through them becomes a tangent, its slope draws f'."""
import numpy as np

from engine import BLUE, GRAY, GREEN, INK, LINE, PINK, ease, num, plane, span, tint

TEX = r"f'(x)=\lim_{h\to 0}\frac{f(x+h)-f(x)}{h}"
COLORS = {"f'(x)": GREEN, "f": BLUE, "h": PINK}
SYMBOLS = [
    ("f", BLUE, {"pl": "krzywa, po której jedziemy", "en": "the curve we ride on"}),
    ("h", PINK, {"pl": "odstęp dwóch punktów", "en": "gap between the two points"}),
    (r"\lim", INK, {"pl": "wartość, do której zmierzamy", "en": "the value we approach"}),
    ("f'(x)", GREEN, {"pl": "pochodna: stromość w punkcie x", "en": "derivative: steepness at point x"}),
]
TEXT = {
    "pl": {
        "title": "Pochodna",
        "claim": "Mówi, jak stromo jest w jednym punkcie.",
        "hook": "Na samym szczycie jest płasko i to da się policzyć",
        "see": "Dwa punkty zsuwają się, aż prosta ledwie dotyka krzywej. Potem ta prosta jedzie, a jej stromość "
               "rysuje dolny wykres. Na szczycie wynosi zero.",
        "uses": ["prędkość jako zmiana drogi w czasie", "szukanie największego zysku", "uczenie sieci neuronowych"],
        "more": r"Na znaku drogowym nachylenie $8\,\%$ znaczy: na każde $100$ metrów w poziomie droga wznosi się o $8$ "
                "metrów. Stromość to więc wzrost podzielony przez odstęp. Na krzywej bierzemy dwa punkty: $x$ i $x+h$. "
                "Wzrost to $f(x+h)-f(x)$, a odstęp to $h$. Taki ułamek mówi o średniej stromości między punktami. Znak "
                r"$\lim_{h\to 0}$ każe zmniejszać $h$ coraz bardziej i zapisać liczbę, do której ułamek się zbliża. Ta "
                "liczba to pochodna $f'(x)$. Jest dodatnia pod górę, ujemna w dół, a na gładkim szczycie i na gładkim "
                "dnie równa się zero. Krzywa na rysunku to przykład: wykres sinusa.",
        "task": r"Niech $f(x)=x^2$ i $x=3$. Policz $\frac{f(3+h)-f(3)}{h}$ dla $h=1$ i dla $h=0{,}1$. Do jakiej liczby "
                r"zmierza wynik?",
        "answer": r"Dla $h=1$: $\frac{16-9}{1}=7$. Dla $h=0{,}1$: $\frac{9{,}61-9}{0{,}1}=6{,}1$. Ogólnie "
                  r"$\frac{(3+h)^2-9}{h}=\frac{6h+h^2}{h}=6+h$, więc wynik zmierza do $6$. Zatem $f'(3)=6$.",
    },
    "en": {
        "title": "Derivative",
        "claim": "It tells how steep a curve is at one point.",
        "hook": "At the very top it is flat, and you can calculate it",
        "see": "Two points slide together until the line only touches the curve. Then the line rides along and its "
               "steepness draws the lower graph. At the top it is zero.",
        "uses": ["speed as change of distance in time", "finding the largest profit", "training neural networks"],
        "more": r"A road sign that says $8\,\%$ means: for every $100$ metres across, the road climbs $8$ metres. So "
                r"steepness is the rise divided by the gap. On a curve we take two points, $x$ and $x+h$. The rise is "
                r"$f(x+h)-f(x)$ and the gap is $h$. This fraction gives the average steepness between the points. The "
                r"sign $\lim_{h\to 0}$ tells us to make $h$ smaller and smaller and to write down the number that the "
                r"fraction approaches. That number is the derivative $f'(x)$. It is positive uphill, negative downhill, "
                r"and zero at a smooth top or bottom. The curve in the picture is an example: the graph of the sine.",
        "task": r"Let $f(x)=x^2$ and $x=3$. Find $\frac{f(3+h)-f(3)}{h}$ for $h=1$ and for $h=0.1$. Which number does "
                r"the result approach?",
        "answer": r"For $h=1$: $\frac{16-9}{1}=7$. For $h=0.1$: $\frac{9.61-9}{0.1}=6.1$. In general "
                  r"$\frac{(3+h)^2-9}{h}=\frac{6h+h^2}{h}=6+h$, so the result approaches $6$. So $f'(3)=6$.",
    },
}
PERIODIC = False

LEFT, RIGHT, FIRST, GAP = 0.0, 5.9, 0.4, 1.9  # drawn range, the first point, the first h
TOP = np.pi / 2
UNIT = 352 / (RIGHT - LEFT)
upper = plane(40, 217 - 1.0 * UNIT, 352, 2 * UNIT, (LEFT, RIGHT), (-1, 1))  # equal units: slope 1 looks like 45 degrees
lower = plane(40, 22, 352, 92, (LEFT, RIGHT), (-1, 1))


def f(x):
    return np.sin(x)


def slope(x, h):
    """Steepness between x and x + h; the derivative when h is 0."""
    return (f(x + h) - f(x)) / h if h > 1e-6 else np.cos(x)


def state(t):
    """The point x and the gap h: first h shrinks, then x travels and rests on the top."""
    h = GAP * (1 - span(t, 0.04, 0.32))
    x = FIRST + (TOP - FIRST) * span(t, 0.38, 0.53) + (5.3 - TOP) * span(t, 0.62, 0.86)
    return x, h


def draw(p, t, lang):
    x, h = state(t)
    m = slope(x, h)
    xs = np.linspace(LEFT, RIGHT, 200)
    for v in (-1, 0, 1):
        gx, gy = lower([LEFT, RIGHT], [v, v])
        p.line(gx, gy, GRAY if v == 0 else LINE, 1.3 if v == 0 else 1, z=1)
        p.text(31, gy[0], num(v, 0), 18, GRAY, ha="right")
    p.line(*upper(xs, f(xs)), BLUE, 4)
    p.tex(*upper(3.0, 0.6), "f", 28, BLUE)
    p.line(*lower(xs, np.cos(xs)), tint(GREEN, 0.22), 4)  # the goal: the dot climbs onto it as h shrinks
    seen = np.linspace(FIRST, x, 160)
    p.line(*lower(seen, np.cos(seen)), GREEN, 4, a=float(x > FIRST))
    p.tex(72, 133, "f'(x)", 23, GREEN, ha="left")

    (ax, ay), (bx, by) = upper(x, f(x)), upper(x + h, f(x + h))
    gone = span(h, 0.25, 0.7)  # the label leaves before the triangle closes
    if h > 0.02:
        p.poly([(ax, ay), (bx, ay), (bx, by)], PINK, 0.08)
        p.line([ax, bx], [ay, ay], PINK, 4, cap="butt")
        p.line([bx, bx], [ay, by], BLUE, 4, 0.55, cap="butt")
        p.tex((ax + bx) / 2, ay - 15, "h", 26, PINK, a=gone)
    u = np.array([1, m]) / np.hypot(1, m)
    back, ahead = 48, 48 + np.hypot(bx - ax, by - ay)
    p.line([ax - back * u[0], ax + ahead * u[0]], [ay - back * u[1], ay + ahead * u[1]], GREEN, 4, z=5)

    lx, ly = lower(x, m)
    top, at_top = upper(TOP, 1), span(t, 0.51, 0.55)
    if abs(x - TOP) > 0.02:
        p.line([ax, lx], [ay, ly], GRAY, 1.6, dash=(4, 3), z=1)
    if at_top:  # the key moment stays marked until the end
        zx, zy = lower(TOP, 0)
        p.line([top[0], zx], [top[1], zy], INK, 1.8, at_top, dash=(4, 3))
        p.dot(zx, zy, 9 + 7 * (1 - at_top), "none", at_top, edge=INK, w=2.5, z=7)
        p.text(zx + 16, zy + 17, {"pl": "szczyt: stromość 0", "en": "top: steepness 0"}[lang], 18, INK, ha="left",
               bold=True, a=at_top)
    if h > 0.02:
        p.dot(bx, by, 7, INK)
    p.dot(ax, ay, 7.5, INK, z=7)
    p.dot(lx, ly, 7, GREEN, z=8)

    p.text(392, 283, {"pl": "stromość", "en": "steepness"}[lang], 20, GRAY, ha="right")
    p.text(392, 244, num(m, 2, lang), 34, GREEN, ha="right", bold=True)


def live(t, lang):
    x, h = state(t)
    return [({"pl": "odstęp h", "en": "gap h"}[lang], num(h, 2, lang), PINK),
            ({"pl": "stromość", "en": "steepness"}[lang], num(slope(x, h), 2, lang), GREEN)]


def check():
    x = np.linspace(FIRST, RIGHT, 20001)
    steep = np.array([slope(v, 0) for v in x])
    climbed = np.concatenate([[0], np.cumsum((steep[1:] + steep[:-1]) / 2 * np.diff(x))])
    assert np.allclose(f(FIRST) + climbed, f(x), atol=1e-7)  # adding up the steepness gives the curve back
    assert abs(x[np.argmax(f(x))] - TOP) < 1e-3 and abs(slope(TOP, 0)) < 1e-12
    misses = [abs(slope(FIRST, h) - slope(FIRST, 0)) for h in (1, 0.1, 0.01, 0.001)]
    assert all(b < a / 4 for a, b in zip(misses, misses[1:]))  # the gap between secant and tangent closes with h
    for h, expected in ((1, 7), (0.1, 6.1), (1e-7, 6)):  # the exercise
        assert abs(((3 + h) ** 2 - 9) / h - expected) < 1e-5
