"""Planck length: zoom from a person down a ruler of powers of ten, then two lines that cross at the bottom.

Sizes used for the ruler:
cell 10 to 20 micrometres, https://www.ncbi.nlm.nih.gov/books/NBK26880/
atom twice the Bohr radius, https://pdg.lbl.gov/2026/reviews/rpp2026-rev-phys-constants.pdf
proton twice the charge radius 0.8407 fm, https://pdg.lbl.gov/2026/tables/rpp2026-sum-baryons.pdf
LHC proton collisions at 13.6 TeV, https://home.cern/science/accelerators/large-hadron-collider
Planck length and mass, https://pdg.lbl.gov/2026/reviews/rpp2026-rev-astrophysical-constants.pdf
"""
import numpy as np

from cards.toe.constants import C, E, G, HBAR
from engine import BLUE, GRAY, GREEN, INK, PINK, WHITE, ease, span, tint

TEX = r"\ell_P=\sqrt{\frac{\hbar\,G}{c^{3}}}"
COLORS = {r"\hbar": BLUE, "G": PINK}
SYMBOLS = [
    (r"\ell_P", INK, {"pl": "długość Plancka", "en": "the Planck length"}),
    (r"\hbar", BLUE, {"pl": "świat kwantów: rozmywa", "en": "the quantum world: it blurs"}),
    ("G", PINK, {"pl": "grawitacja: ściska", "en": "gravity: it squeezes"}),
    ("c", INK, {"pl": "prędkość światła", "en": "the speed of light"}),
]
TEXT = {
    "pl": {
        "title": "Długość Plancka",
        "claim": "Tu grawitacja i kwanty są równie ważne.",
        "hook": "Jak daleko można powiększać świat?",
        "see": "Lupa zjeżdża od człowieka coraz głębiej. Potem dwie linie: rozmycie kwantowe maleje z masą, a czarna "
               "dziura rośnie. Spotykają się na samym dole.",
        "uses": ["skala dla teorii kwantowej grawitacji", "naturalne jednostki fizyki", "badania początku Wszechświata"],
        "more": "Dom składa się z cegieł, cegła z ziaren, ziarno z atomów i każdy taki krok prowadzi w mniejszą "
                r"skalę. Wzór łączy trzy liczby: $\hbar$ ze świata kwantów, $G$ z grawitacji i prędkość światła $c$, a "
                r"wychodzi $\ell_P=1{,}6\cdot10^{-35}$ m. Cząstki o masie $m$ nie da się zamknąć w miejscu dużo "
                r"mniejszym niż $\frac{\hbar}{mc}$, bo zaczynają powstawać nowe cząstki. Czarna dziura o masie $m$ "
                r"ma za to rozmiar $\frac{2Gm}{c^{2}}$, więc im cięższa, tym większa. Obie linie przecinają się przy "
                r"długości $\sqrt{2}\,\ell_P$: tam potrzeba naraz obu teorii, a one do siebie nie pasują. Proton jest "
                r"od długości Plancka większy $10^{20}$ razy. Nikt tak małych odległości nie zmierzył, więc "
                "przecięcie to oszacowanie, nie zbadana granica.",
        "task": r"Długość Plancka to około $10^{-35}$ m, proton około $10^{-15}$ m, a człowiek około $1$ m. Co jest "
                r"dalej od protonu w tej skali: człowiek czy długość Plancka?",
        "answer": r"Od protonu do człowieka: $1/10^{-15}=10^{15}$, czyli $15$ kroków po $10$ razy. Od protonu do "
                  r"długości Plancka: $10^{-15}/10^{-35}=10^{20}$, czyli $20$ kroków. Długość Plancka jest dalej.",
    },
    "en": {
        "title": "Planck length",
        "claim": "Here gravity and quanta matter equally.",
        "hook": "How far can you keep zooming into the world?",
        "see": "The lens travels from a person ever deeper. Then two lines: the quantum blur shrinks with mass and the "
               "black hole grows. They meet at the very bottom.",
        "uses": ["the scale for quantum gravity theories", "natural units of physics", "studying the early Universe"],
        "more": "A house is made of bricks, a brick of grains, a grain of atoms, and every such step leads to a smaller "
                r"scale. The formula joins three numbers: $\hbar$ from the quantum world, $G$ from gravity and the "
                r"speed of light $c$, and gives $\ell_P=1.6\cdot10^{-35}$ m. A particle of mass $m$ cannot be shut "
                r"into a place much smaller than $\frac{\hbar}{mc}$, because new particles start to appear. A black "
                r"hole of mass $m$ has the size $\frac{2Gm}{c^{2}}$ instead, so the heavier, the larger. The two lines "
                r"cross at the length $\sqrt{2}\,\ell_P$: there both theories are needed at once, and they do not fit. "
                r"A proton is $10^{20}$ times larger than the Planck length. Nobody has measured distances that "
                "small, so the crossing is an estimate, not an explored border.",
        "task": r"The Planck length is about $10^{-35}$ m, a proton about $10^{-15}$ m and a person about $1$ m. Which "
                r"is farther from the proton on this scale: the person or the Planck length?",
        "answer": r"From proton to person: $1/10^{-15}=10^{15}$, that is $15$ steps of ten. From proton to the Planck "
                  r"length: $10^{-15}/10^{-35}=10^{20}$, that is $20$ steps. The Planck length is farther.",
    },
}
KID = {
    "pl": ("Czy da się powiększać bez końca?",
           "Atom jest dużo mniejszy od komórki. Proton jest jeszcze mniejszy od atomu. Najgłębiej czeka długość "
           "Plancka. Co tam się dzieje, nikt jeszcze nie wie.",
           "Złóż kartkę na pół, a potem jeszcze raz. Po każdym złożeniu jest dwa razy mniejsza."),
    "en": ("Can you keep zooming in for ever?",
           "An atom is much smaller than a cell. A proton is smaller still than an atom. Deepest of all lies the Planck "
           "length. Nobody knows yet what happens there.",
           "Fold a sheet of paper in half, then once more. After every fold it is half the size."),
}
PERIODIC = False
STILL = 0.93

PLANCK = np.sqrt(HBAR * G / C ** 3)  # m
PLANCK_MASS = np.sqrt(HBAR * C / G)  # kg
STAR_MASS, STAR_LENGTH = PLANCK_MASS / np.sqrt(2), np.sqrt(2) * PLANCK  # where the two lines cross
BOHR, PROTON_RADIUS = 5.29177210544e-11, 0.8407e-15  # m, PDG 2026
LHC = HBAR * C / (1e12 * E)  # m: the length probed with 1 TeV, about what LHC collisions reach inside protons
SIZES = [1.7, 15e-6, 2 * BOHR, 2 * PROTON_RADIUS, LHC, PLANCK]  # person, cell, atom, proton, LHC, Planck
LOGS = np.log10(SIZES)
# the zoom: (moment, which size); between two entries with the same size it rests
PATH = [(0.0, 0), (0.05, 0), (0.11, 1), (0.14, 1), (0.20, 2), (0.23, 2), (0.29, 3), (0.32, 3), (0.36, 4), (0.40, 4),
        (0.55, 5), (1.0, 5)]
LENS_OUT, LINES, MEET = (0.59, 0.63), (0.63, 0.78), 0.78
RULER, TOP, LOW = 66.0, 268.0, 46.0  # x of the ruler, y of the person and of the Planck length
LENS, RADIUS = np.array([300.0, 204.0]), 68.0
PLOT, DECADE = 300.0, 3.3  # x of the crossing and canvas units per decade of mass


def up(log_length):
    """Height on the canvas of a length given as its power of ten."""
    return LOW + (np.asarray(log_length) - LOGS[-1]) * (TOP - LOW) / (LOGS[0] - LOGS[-1])


def zoom(t):
    """The power of ten in the middle of the lens at time t."""
    for (a, i), (b, k) in zip(PATH, PATH[1:]):
        if t <= b:
            return LOGS[i] + float(ease((t - a) / (b - a))) * (LOGS[k] - LOGS[i])
    return LOGS[-1]


def blur(mass):
    return HBAR / (mass * C)


def hole(mass):
    return 2 * G * mass / C ** 2


def icon(p, kind, r, a):
    """The thing of the lens, drawn into a circle of radius r."""
    x, y = LENS
    ring = np.linspace(0, 2 * np.pi, 60)
    w = max(1.2, r / 14)
    if r < 5:
        p.dot(x, y, max(r, 2), INK, a=a, z=6, w=0)
    elif kind == 0:  # a person
        p.dot(x, y + 0.62 * r, 0.22 * r, INK, a=a, w=0)
        for xs, ys in (([0, 0], [0.4, -0.2]), ([-0.45, 0, 0.45], [-0.05, 0.25, -0.05]),
                       ([-0.34, 0, 0.34], [-0.85, -0.2, -0.85])):
            p.line(x + r * np.array(xs), y + r * np.array(ys), INK, w * 1.5, a, z=6)
    elif kind == 1:  # a cell
        wobble = 0.86 * r * (1 + 0.07 * np.sin(3 * ring + 1) + 0.04 * np.sin(5 * ring))
        p.poly(np.column_stack([x + wobble * np.cos(ring), y + wobble * np.sin(ring)]), tint(GREEN, 0.18), a, z=5,
               edge=GREEN, w=2.5)
        p.dot(x - 0.15 * r, y + 0.1 * r, 0.27 * r, tint(GREEN, 0.75), a=a, z=6, w=0)
        for dx, dy in ((0.45, 0.2), (0.25, -0.45), (-0.45, -0.3), (0.05, 0.55)):
            p.dot(x + dx * r, y + dy * r, 0.07 * r, GREEN, a=a, z=6, w=0)
    elif kind == 2:  # an atom
        p.dot(x, y, 0.85 * r, tint(BLUE, 0.16), a=a, z=5, edge=tint(BLUE, 0.4), w=1)
        for turn in (0, np.pi / 3, -np.pi / 3):
            ex, ey = 0.85 * r * np.cos(ring), 0.3 * r * np.sin(ring)
            p.line(x + ex * np.cos(turn) - ey * np.sin(turn), y + ex * np.sin(turn) + ey * np.cos(turn), BLUE, 1.5, a,
                   z=6)
        p.dot(x, y, 0.07 * r, INK, a=a, z=7, w=0)
    else:  # a proton
        p.dot(x, y, 0.85 * r, tint(GREEN, 0.14), a=a, z=5, edge=GREEN, w=2)
        for dx, dy in ((-0.32, 0.22), (0.32, 0.22), (0, -0.34)):
            p.dot(x + dx * r, y + dy * r, 0.2 * r, GREEN, a=a, z=6, w=0)


def lens(p, t, now, words):
    alive = 1 - float(span(t, *LENS_OUT))
    if alive <= 0:
        return
    ring = np.linspace(0, 2 * np.pi, 90)
    p.poly(LENS + (RADIUS + 5) * np.column_stack([np.cos(ring), np.sin(ring)]), WHITE, alive, z=2, edge=INK, w=4)
    p.line(LENS[0] + np.array([0.7, 1.08]) * (RADIUS + 5), LENS[1] - np.array([0.72, 1.1]) * (RADIUS + 5), INK, 9,
           alive, z=3)
    for shift in (0.0, 0.5):  # rings that run outwards while the lens zooms in
        r = RADIUS * 10 ** (((-now + shift) % 1) - 1)
        p.line(*(LENS[:, None] + r * np.array([np.cos(ring), np.sin(ring)])), tint(GRAY, 0.35), 1.2, alive, z=4)
    for kind, size in enumerate(LOGS[:4]):
        s = size - now  # power of ten of the size of the thing compared with the view
        if -1.7 < s < 0.55:
            icon(p, kind, RADIUS * min(10 ** s, 1.15), alive * float(np.clip(1 - s / 0.5, 0, 1)))
    if now < LOGS[-1] + 2.5:
        a = alive * float(np.clip((LOGS[-1] + 2.5 - now) / 2.5, 0, 1))
        p.text(*LENS, "?", 76, INK, bold=True, a=a, halo=0)
    p.text(LENS[0], 112, words["zoom"], 19, GRAY, a=alive)


def ruler(p, t, now, words, numbers):
    p.line([RULER, RULER], [up(LOGS[-1] - 2), up(LOGS[0] + 1)], tint(GRAY, 0.6), 3, z=3)
    for power in range(-36, 1):
        p.line([RULER - (7 if power % 5 == 0 else 3.5), RULER], [up(power)] * 2, tint(GRAY, 0.7), 1.2, z=3)
    p.line([RULER, RULER], [up(LOGS[0]), up(now)], INK, 6, z=3.5)
    for name, size, label in zip(words["names"], LOGS, (r"10^{0}", r"10^{-5}", r"10^{-10}", r"10^{-15}", r"10^{-19}",
                                                         r"10^{-35}")):
        here, reached = abs(now - size) < 0.4, now <= size + 0.4
        colour = INK if reached else GRAY
        p.line([RULER - 8, RULER + 8], [up(size)] * 2, colour, 3, z=4)
        p.text(RULER + 16, up(size), name, 18, colour, ha="left", bold=here)
        if numbers:
            p.tex(RULER - 14, up(size), label, 21, colour, ha="right")
    if numbers:
        p.text(8, 16, words["metres"], 18, GRAY, ha="left")
    p.dot(RULER, up(now), 9, INK, z=7, w=2.5)
    a = float(span(t, 0.44, 0.49))
    if a > 0:
        p.text(RULER + 16, 112, words["gap1"], 20, GRAY, ha="left", a=a)
        p.text(RULER + 16, 84, words["gap2"], 20, GRAY, ha="left", a=a)


def arm(p, side, colour, share):
    """One of the two lines, drawn from the top down to a little below the crossing."""
    star = np.log10(STAR_MASS)
    # side -1: quantum blur, smaller masses on the left; side +1: black hole, larger masses on the right
    high = (236 - up(np.log10(STAR_LENGTH))) / ((TOP - LOW) / (LOGS[0] - LOGS[-1]))
    decades = high - share * (high + 2.6)
    mass = 10 ** (star + side * np.linspace(high, decades, 60))
    length = blur(mass) if side < 0 else hole(mass)
    x = PLOT + DECADE * (np.log10(mass) - star)
    p.line(x, up(np.log10(length)), colour, 4.5, z=5)
    p.dot(x[-1], up(np.log10(length[-1])), 7, colour, z=6)


def scene(p, t, lang, words, numbers):
    now = float(zoom(t))
    ruler(p, t, now, words, numbers)
    lens(p, t, now, words)
    share = float(np.clip((t - LINES[0]) / (LINES[1] - LINES[0]), 0, 1))
    if t >= LINES[0]:
        arm(p, -1, BLUE, share)
        arm(p, 1, PINK, share)
        a = float(span(t, LINES[0], LINES[0] + 0.03))
        p.text(232, 281, words["blur"], 20, BLUE, bold=True, a=a)
        p.text(357, 255, words["hole"][0], 20, PINK, bold=True, a=a)
        p.text(357, 226, words["hole"][1], 20, PINK, bold=True, a=a)
        if numbers:
            p.tex(232, 256, r"\hbar/mc", 22, BLUE, a=a)
            p.tex(357, 192, r"2Gm/c^{2}", 22, PINK, a=a)
        p.arrow(236, 14, 338, 14, GRAY, 2, 10, a=a)
        p.text(346, 14, words["mass"], 19, GRAY, ha="left", a=a)
    if t >= MEET:
        y = float(up(np.log10(STAR_LENGTH)))
        u = (t - MEET) / 0.08
        if u <= 1:
            p.dot(PLOT, y, 8 + 22 * u, tint(GRAY, 0.4), a=1 - u, z=8, edge=INK, w=2)
        p.dot(PLOT, y, 7, INK, z=9, w=2)
        p.line([228, PLOT - 10], [y, y], INK, 1.8, dash=(4, 3), z=4)
        p.text(392, 47, words["meet"], 20, INK, ha="right", bold=True, a=float(span(t, MEET, MEET + 0.04)))


WORDS = {
    "pl": {"names": ("człowiek", "komórka", "atom", "proton", "tu sięga LHC", "długość Plancka"), "metres": "metry",
           "zoom": "coraz bliżej", "gap1": "tu nikt", "gap2": "nie zajrzał", "blur": "rozmycie",
           "hole": ("czarna", "dziura"), "mass": "masa", "meet": "styk!"},
    "en": {"names": ("person", "cell", "atom", "proton", "LHC ends here", "Planck length"), "metres": "metres",
           "zoom": "ever closer", "gap1": "nobody has", "gap2": "looked here", "blur": "blur",
           "hole": ("black", "hole"), "mass": "mass", "meet": "meet!"},
}


def draw(p, t, lang):
    scene(p, t, lang, WORDS[lang], True)


def draw_kid(p, t, lang):
    scene(p, t, lang, WORDS[lang], False)


def live(t, lang):
    now = float(zoom(t))
    return [({"pl": "kroków po 10 razy w dół", "en": "steps of ten down"}[lang], f"{int(round(-now))}", INK),
            ({"pl": "kroków do dna", "en": "steps left"}[lang], f"{int(round(now - LOGS[-1]))}", GRAY)]


def check():
    # second way to the formula: solve for the powers of hbar, G and c that leave a length
    units = np.array([[1, -1, 0], [2, 3, 1], [-1, -2, -1]])  # rows kg, m, s; columns hbar, G, c
    powers = np.linalg.solve(units, [0, 1, 0])
    assert np.allclose(powers, [0.5, 0.5, -1.5])
    assert np.isclose(np.prod(np.array([HBAR, G, C]) ** powers), PLANCK, rtol=1e-12, atol=0)
    assert abs(PLANCK / 1.616255e-35 - 1) < 2e-5 and abs(PLANCK_MASS / 2.176434e-8 - 1) < 2e-5  # PDG 2026
    # second way to the crossing: bisection on the logarithm of the mass
    low, high = -30.0, 10.0
    for _ in range(100):
        middle = (low + high) / 2
        low, high = (middle, high) if blur(10 ** middle) > hole(10 ** middle) else (low, middle)
    assert abs(10 ** low / STAR_MASS - 1) < 1e-9 and abs(blur(10 ** low) / STAR_LENGTH - 1) < 1e-9
    assert list(LOGS) == sorted(LOGS, reverse=True) and zoom(0) == LOGS[0] and zoom(1) == LOGS[-1]
    assert [int(round(v)) for v in LOGS] == [0, -5, -10, -15, -19, -35]  # the labels of the ruler
    assert 5e19 < SIZES[3] / PLANCK < 2e20 and 5e4 < SIZES[2] / SIZES[3] < 1e5
