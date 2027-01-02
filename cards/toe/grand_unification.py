"""Grand unification: three lines of inverse strength miss each other, then new particles bend them almost together."""
from types import SimpleNamespace

import numpy as np

from cards.toe import constants as K
from engine import BLUE, GRAY, GREEN, INK, ORANGE, PINK, W, WHITE, Pen, lint, num, span, tint

# Sources (read 2027-01-01):
#  alpha-hat^-1(M_Z) = 127.930 +- 0.008: https://pdg.lbl.gov/2024/reviews/rpp2024-rev-standard-model.pdf
#  sin^2 theta_W = 0.23122(6), alpha_s = 0.1180(9): https://pdg.lbl.gov/2026/reviews/rpp2026-rev-phys-constants.pdf
#  b_i of the SM and the MSSM (eq. 92.4), proton lifetime > 2.4e34 years, no unification in the SM alone:
#  https://pdg.lbl.gov/2026/reviews/rpp2026-rev-guts.pdf
#  LHC, 13.6 TeV: https://home.cern/science/accelerators/large-hadron-collider
ALPHA_INV, SIN2, ALPHA_S = 127.930, 0.23122, 0.1180
START = np.array([0.6 * ALPHA_INV * (1 - SIN2), ALPHA_INV * SIN2, 1 / ALPHA_S])  # alpha_i^-1 at M_Z, i = 1, 2, 3
B_SM = np.array([41 / 10, -19 / 6, -7])
B_NEW = np.array([33 / 5, 1, -3])  # with the superpartners of the MSSM
X0 = float(np.log10(K.M_Z))  # log10 of the energy in GeV
PER_DECADE = np.log(10) / (2 * np.pi)
LHC = float(np.log10(13.6e3))
NEW = 3.0  # the assumed mass of the new particles: 1 TeV

TEX = r"\alpha_i^{-1}(\mu)=\alpha_i^{-1}(M_Z)-\frac{b_i}{2\pi}\,\ln\frac{\mu}{M_Z}"
COLORS = {r"\mu": PINK}
SYMBOLS = [
    (r"\alpha_1", BLUE, {"pl": "siła hiperładunku, część elektrosłabej", "en": "hypercharge, part of electroweak"}),
    (r"\alpha_2", ORANGE, {"pl": "siła słaba", "en": "the weak force"}),
    (r"\alpha_3", GREEN, {"pl": "siła silna", "en": "the strong force"}),
    (r"\mu", PINK, {"pl": "energia, przy której patrzymy", "en": "the energy at which we look"}),
    (r"b_i", INK, {"pl": "jak szybko zmienia się linia", "en": "how fast the line changes"}),
]
TEXT = {
    "pl": {
        "title": "Wielka unifikacja",
        "claim": "Trzy siły prawie się spotykają.",
        "hook": "Czy trzy siły to tak naprawdę jedna?",
        "see": "Im wyżej linia, tym słabsza siła. W Modelu Standardowym linie się mijają. Z nowymi cząstkami prawie "
               "się schodzą, ale to hipoteza.",
        "uses": ["przewidywania dla zderzaczy", "szukanie rozpadu protonu", "sprawdzanie nowych teorii"],
        "more": r"Na zdjęciu z bliska widać co innego niż z daleka, a w fizyce „bliżej” znaczy „z większą energią”. "
                r"Liczba $\alpha_i$ mówi, jak mocne jest oddziaływanie numer $i$, a $\alpha_i^{-1}$ to jej odwrotność, "
                r"więc większa liczba to słabsza siła. Litera $\mu$ to energia, a $M_Z\approx91$ GeV to start: tam "
                r"trzy wartości znamy z pomiarów. Liczba $b_i$ ustala nachylenie linii i zależy od tego, jakie cząstki "
                r"istnieją. W Modelu Standardowym trzy linie przecinają się w trzech różnych miejscach. Jeśli od około "
                r"$1$ TeV istnieją cząstki supersymetryczne, to linie prawie spotykają się przy $2\cdot10^{16}$ GeV. "
                r"To hipoteza: takich cząstek nie znaleziono i nie zaobserwowano rozpadu protonu, a dla rozpadu na pion "
                r"i pozyton jego czas życia przekracza $2{,}4\cdot10^{34}$ lat. Rysunek używa przybliżenia "
                r"jednopętlowego i jednego progu, a grawitacji ta teoria nie obejmuje.",
        "task": r"Dla siły silnej $\alpha_3^{-1}(M_Z)=8{,}5$ i $b_3=-7$. Weź energię, dla której "
                r"$\ln\frac{\mu}{M_Z}=2\pi$. Ile wynosi $\alpha_3^{-1}(\mu)$? Czy siła osłabła?",
        "answer": r"$\alpha_3^{-1}(\mu)=8{,}5-\frac{-7}{2\pi}\cdot2\pi=8{,}5+7=15{,}5$. Liczba $\alpha_3^{-1}$ "
                  r"urosła, więc siła silna osłabła. Ta energia to około $49$ TeV.",
    },
    "en": {
        "title": "Grand unification",
        "claim": "Three forces almost meet.",
        "hook": "Are three forces really just one?",
        "see": "The higher a line, the weaker the force. In the Standard Model the lines miss. With new particles they "
               "almost meet, but that is a hypothesis.",
        "uses": ["predictions for colliders", "searching for proton decay", "testing new theories"],
        "more": r"A close-up photo shows other things than a distant one, and in physics “closer” means “with more "
                r"energy”. The number $\alpha_i$ says how strong force number $i$ is, and $\alpha_i^{-1}$ is one over "
                r"it, so a larger number means a weaker force. The letter $\mu$ is the energy, and $M_Z\approx91$ GeV "
                r"is the start, where the three values are known from measurements. The number $b_i$ sets the slope of "
                r"a line and depends on which particles exist. In the Standard Model the three lines cross at three "
                r"different places. If supersymmetric particles exist from about $1$ TeV, the lines almost meet at "
                r"$2\cdot10^{16}$ GeV. This is a hypothesis: such particles have not been found and proton decay has "
                r"not been seen; for the decay into a pion and a positron the lifetime exceeds $2.4\cdot10^{34}$ years. "
                r"The picture uses the one-loop approximation with one threshold, and this theory leaves gravity out.",
        "task": r"For the strong force $\alpha_3^{-1}(M_Z)=8.5$ and $b_3=-7$. Take the energy with "
                r"$\ln\frac{\mu}{M_Z}=2\pi$. What is $\alpha_3^{-1}(\mu)$? Did the force get weaker?",
        "answer": r"$\alpha_3^{-1}(\mu)=8.5-\frac{-7}{2\pi}\cdot2\pi=8.5+7=15.5$. The number $\alpha_3^{-1}$ grew, "
                  r"so the strong force got weaker. That energy is about $49$ TeV.",
    },
}
KID = {
    "pl": ("Czy trzy siły to tak naprawdę jedna?",
           "Gdy cząstki zderzają się mocniej, siły się zmieniają. Fizycy narysowali to jako trzy linie. Linie prawie "
           "się spotykają, jeśli istnieją nowe cząstki. Tych cząstek nikt jeszcze nie znalazł.",
           "Rzuć na podłogę trzy patyki. Trudno, żeby przecięły się w jednym miejscu."),
    "en": ("Are three forces really just one?",
           "When particles collide harder, the forces change. Physicists drew this as three lines. The lines almost "
           "meet if new particles exist. Nobody has found those particles yet.",
           "Drop three sticks on the floor. They hardly ever cross at one point."),
}
PERIODIC = False  # the threshold does not slide back; the engine fades the end into the start
STILL = 0.88

LINES = (BLUE, ORANGE, GREEN)
SWEEP, SLIDE = (0.03, 0.34), (0.48, 0.70)  # energy runs up; then the mass of the new particles comes down
LEFT, RIGHT, LOW, HIGH = 40.0, 390.0, 50.0, 250.0


def X(x):
    return LEFT + (np.asarray(x) - 2) / 16 * (RIGHT - LEFT)


def Y(y):
    return LOW + (np.asarray(y) - 3) / 60 * (HIGH - LOW)


def inverse(x, threshold=99.0):
    """alpha_i^-1 at log10(mu/GeV) = x, shape (..., 3); new particles appear above the threshold."""
    x = np.asarray(x, float)[..., None]
    low, high = np.minimum(x, threshold), np.maximum(x - threshold, 0)
    return START - PER_DECADE * (B_SM * (low - X0) + B_NEW * high)


def crossings(threshold=99.0):
    """Where lines (1,2), (1,3), (2,3) cross: log10 energy and height."""
    grid = np.linspace(2, 19, 17001)
    values = inverse(grid, threshold)
    out = []
    for i, j in ((0, 1), (0, 2), (1, 2)):
        gap = values[:, i] - values[:, j]
        k = int(np.flatnonzero(np.diff(np.sign(gap)))[0])
        share = gap[k] / (gap[k] - gap[k + 1])
        x = grid[k] + share * (grid[k + 1] - grid[k])
        out.append((float(x), float(inverse(x, threshold)[i])))
    return np.array(out)


def spread(x, threshold):
    values = inverse(x, threshold)
    return float(values.max() - values.min())


MEET = float(np.log10(2e16))


def phase(t):
    """Energy reached by the sweep and the threshold of the new particles."""
    x = 2 + 16 * float(span(t, *SWEEP))
    threshold = 18 - (18 - NEW) * float(span(t, *SLIDE))
    return x, threshold


def scene(p, t, say, numbers):
    x, threshold = phase(t)
    sliding = t >= SLIDE[0]
    # measured region and axes
    p.rect(LEFT, LOW, X(LHC) - LEFT, HIGH - LOW, GRAY, 0.09, z=0)
    p.line([LEFT, RIGHT], [LOW, LOW], GRAY, 1.6)
    p.line([LEFT, LEFT], [LOW, HIGH + 6], GRAY, 1.6)
    p.arrow(LEFT, HIGH, LEFT, HIGH + 16, GRAY, 1.6, 9)
    p.text(8, 284, say["weaker"], 19, GRAY, ha="left")
    for decade in (2, 6, 10, 14, 18):
        p.line([X(decade), X(decade)], [LOW - 5, LOW], GRAY, 1.6)
        if numbers:
            p.tex(min(float(X(decade)), 380), 36, rf"10^{{{decade}}}", 19, GRAY)
    p.text(390, 14, say["energy"], 19, PINK, ha="right", bold=True)
    p.text(X(LHC) + 5, 188, say["lhc"], 18, GRAY, ha="left", bold=True)

    # the lines of the Standard Model stay as pale ghosts once the new particles arrive
    grid = np.linspace(2, x, 120)
    plain = inverse(grid)
    for i, colour in enumerate(LINES):
        if sliding:
            p.line(X(grid), Y(plain[:, i]), tint(colour, 0.3), 3, z=2, dash=(2, 1.4))
    live_line = inverse(grid, threshold if sliding else 99.0)
    for i, colour in enumerate(LINES):
        p.line(X(grid), Y(live_line[:, i]), colour, 4.5, z=3 + i / 10)
        p.dot(X(2), Y(START[i]), 5.5, colour, z=6)

    # the triangle by which the three lines miss each other
    shown = float(span(t, SWEEP[1], SWEEP[1] + 0.03))
    if shown > 0:
        corners = crossings(threshold if sliding else 99.0)
        points = np.c_[X(corners[:, 0]), Y(corners[:, 1])]
        pulse = 0.35 + 0.15 * np.sin(2 * np.pi * t * 14)
        p.poly(points, PINK, shown * pulse, z=2.5)
        for cx, cy in points:
            p.arc(cx, cy, 9, 0, 2 * np.pi, INK, 2.5, a=shown, z=7)
        if t > SLIDE[1]:
            centre = points.mean(0)
            wave = ((t - SLIDE[1]) / 0.08) % 1
            if t < SLIDE[1] + 0.16:
                p.arc(*centre, 14 + 26 * wave, 0, 2 * np.pi, PINK, 3, a=float(1 - wave), z=7)

    # names of the three lines at their start
    for i, (dx, dy) in enumerate(((20, 11), (20, -15), (27, -15))):
        at = (X(2) + dx, Y(START[i]) + dy)
        if say["names"][i].startswith("\\"):
            p.tex(*at, say["names"][i], 24, LINES[i], ha="left")
        else:
            p.text(*at, say["names"][i], 18, LINES[i], ha="left", bold=True)

    if SWEEP[0] < t < SWEEP[1] + 0.005:  # the energy we look at
        p.line([X(x), X(x)], [LOW, HIGH], PINK, 2.5, z=5)
        for i, value in enumerate(inverse(x)):
            p.dot(X(x), Y(value), 6.5, LINES[i], z=8, w=2)
    if SLIDE[0] <= t:  # where the new particles would start
        at = float(X(threshold))
        a = float(span(t, SLIDE[0], SLIDE[0] + 0.02))
        p.line([at, at], [LOW, HIGH + 4], INK, 2.2, a=a, z=5, dash=(2.6, 1.8))
        # the caption stays in one place; a sample of the same dashes ties it to the moving line
        p.text(390, 284, say["new"], 19, INK, ha="right", bold=True, a=a)
        p.line([say["mark"], say["mark"]], [274, 296], INK, 2.6, a=a, dash=(2.6, 1.8))

    for key, start, end in (("sweep", 0.05, SWEEP[1]), ("miss", SWEEP[1], SLIDE[0]), ("slide", SLIDE[0], SLIDE[1]),
                            ("meet", SLIDE[1], 2.0)):
        if start <= t < end:
            first, second, colour = say[key]
            p.text(390, 90, first, 19, INK, ha="right", bold=True)
            p.text(390, 65, second, 19, colour, ha="right", bold=True)


SAY = {
    "pl": {"weaker": "siła słabsza", "energy": "energia μ w GeV", "lhc": "LHC", "new": "nowe cząstki?", "mark": 240,
           "names": [r"\alpha_1^{-1}", r"\alpha_2^{-1}", r"\alpha_3^{-1}"],
           "sweep": ("Model Standardowy:", "w górę z energią", PINK), "miss": ("linie się", "mijają", PINK),
           "slide": ("dodajmy nowe", "cząstki…", INK), "meet": ("prawie razem!", "to hipoteza", PINK)},
    "en": {"weaker": "weaker force", "energy": "energy μ in GeV", "lhc": "LHC", "new": "new particles?", "mark": 234,
           "names": [r"\alpha_1^{-1}", r"\alpha_2^{-1}", r"\alpha_3^{-1}"],
           "sweep": ("Standard Model:", "energy goes up", PINK), "miss": ("the lines", "miss", PINK),
           "slide": ("add new", "particles…", INK), "meet": ("almost one!", "a hypothesis", PINK)},
}
SAY_KID = {
    "pl": {"weaker": "słabsza siła", "energy": "mocniejsze zderzenia", "lhc": "tu mierzymy",
           "new": "nowe cząstki?", "mark": 240, "names": ["siła 1", "siła 2", "siła 3"],
           "sweep": ("trzy siły", "się zmieniają", PINK), "miss": ("nie trafiają", "w jedno miejsce", PINK),
           "slide": ("a gdy są", "nowe cząstki?", INK), "meet": ("prawie razem!", "ale to pomysł", PINK)},
    "en": {"weaker": "weaker force", "energy": "harder collisions", "lhc": "measured",
           "new": "new particles?", "mark": 234, "names": ["force 1", "force 2", "force 3"],
           "sweep": ("three forces", "change", PINK), "miss": ("they miss", "one spot", PINK),
           "slide": ("and with", "new particles?", INK), "meet": ("almost one!", "just an idea", PINK)},
}


def draw(p, t, lang):
    scene(p, t, SAY[lang], True)


def draw_kid(p, t, lang):
    scene(p, t, SAY_KID[lang], False)


def power(x):
    return "10" + str(x).translate(str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹"))


def live(t, lang):
    x, threshold = phase(t)
    gap = spread(MEET, threshold if t >= SLIDE[0] else 99.0)
    if t >= SLIDE[0]:
        words, value = {"pl": "nowe cząstki od", "en": "new particles from"}[lang], power(round(threshold)) + " GeV"
    else:
        words, value = {"pl": "energia", "en": "energy"}[lang], power(round(x)) + " GeV"
    return [(words, value, PINK), ({"pl": "rozstęp linii u góry", "en": "gap of the lines up high"}[lang],
                                   num(gap, 1, lang), INK)]


def live_kid(t, lang):
    x, threshold = phase(t)
    now = threshold if t >= SLIDE[0] else 99.0
    words = {"pl": ("nowe cząstki", ("bez nich", "z nimi"), "linie na górze", ("daleko", "prawie razem")),
             "en": ("new particles", ("without", "with them"), "lines up high", ("far apart", "almost one"))}[lang]
    return [(words[0], words[1][t >= SLIDE[0]], PINK), (words[2], words[3][spread(MEET, now) < 2], INK)]


def check():
    assert np.allclose(START, [59.01, 29.58, 8.47], atol=0.006)

    def rk4(x_end, threshold, steps=4000):
        """Integrate d(alpha^-1)/d(ln mu) = -b(mu)/2pi from M_Z, step by step."""
        y, u, h = START.copy(), np.log(K.M_Z), (x_end * np.log(10) - np.log(K.M_Z)) / steps
        slope = lambda v: -(B_NEW if v > threshold * np.log(10) else B_SM) / (2 * np.pi)
        for _ in range(steps):
            k1, k23, k4 = slope(u), slope(u + h / 2), slope(u + h)
            y, u = y + h / 6 * (k1 + 4 * k23 + k4), u + h
        return y

    for x in (4.0, 13.0, 16.3, 18.0):
        for threshold in (99.0, NEW):
            assert np.allclose(rk4(x, threshold), inverse(x, threshold), atol=0.02)
    for (i, j), expected in zip(((0, 1), (0, 2), (1, 2)), (1.0e13, 2.4e14, 9.6e16)):  # crossings, by bisection
        low, high = 5.0, 19.0
        for _ in range(30):
            middle = (low + high) / 2
            gap = rk4(middle, 99.0, 400)
            low, high = (middle, high) if gap[i] > gap[j] else (low, middle)
        assert abs(10 ** low / expected - 1) < 0.05
        k = (0, 1, 2)[((0, 1), (0, 2), (1, 2)).index((i, j))]
        assert abs(crossings()[k, 0] - low) < 0.01
    assert spread(MEET, 99.0) > 8 and spread(MEET, NEW) < 1  # miss against almost meet
    assert np.ptp(crossings(NEW)[:, 0]) < 0.5 < 3.5 < np.ptp(crossings()[:, 0])
    assert abs(8.5 - (-7) / (2 * np.pi) * (2 * np.pi) - 15.5) < 1e-12  # the exercise
    assert 45e3 < K.M_Z * np.exp(2 * np.pi) < 52e3
    for lang in ("pl", "en"):
        problems = lint(SimpleNamespace(draw=draw_kid), lang)
        assert not problems, problems
        pen = Pen(W)
        draw_kid(pen, STILL, lang)
        assert not any("alpha" in label for label, _, _ in pen.labels)
