"""Theory of everything: forces join into one cable from the bottom up; gravity bounces off and stays apart."""
from types import SimpleNamespace

import numpy as np

from cards.toe import constants as K
from engine import BLUE, GRAY, INK, PINK, W, WHITE, Pen, lint, span, tint

# Sources (read 2027-01-01):
#  Maxwell, "A dynamical theory of the electromagnetic field", 1865: https://doi.org/10.1098/rstl.1865.0008
#  and https://home.cern/science/physics/unified-forces
#  W and Z first observed at CERN in 1983 (UA1, UA2): https://home.cern/science/physics/z-boson
#  grand unification not observed: https://pdg.lbl.gov/2026/reviews/rpp2026-rev-guts.pdf
#  "no experiments supporting loops, nor any other quantum theory of gravity": https://arxiv.org/abs/1108.0868
#  LHC, 13.6 TeV: https://home.cern/science/accelerators/large-hadron-collider
#  Planck mass and length: https://pdg.lbl.gov/2026/reviews/rpp2026-rev-astrophysical-constants.pdf
PLANCK_GEV, PLANCK_M = 1.220890e19, 1.616255e-35
LHC_GEV = 13.6e3

TEX = r"G_{\mu\nu}=\frac{8\pi G}{c^4}\,\langle\hat{T}_{\mu\nu}\rangle"
COLORS = {r"G_{\mu\nu}": PINK, r"\langle\hat{T}_{\mu\nu}\rangle": BLUE}
SYMBOLS = [
    (r"G_{\mu\nu}", PINK, {"pl": "zakrzywienie przestrzeni i czasu: grawitacja",
                           "en": "how space and time curve: gravity"}),
    (r"\hat{T}_{\mu\nu}", BLUE, {"pl": "energia i pęd kwantowej materii",
                                 "en": "energy and momentum of quantum matter"}),
    (r"\langle\,\rangle", BLUE, {"pl": "średnia z możliwych wyników", "en": "average of the possible results"}),
    (r"G,\,c", INK, {"pl": "stała grawitacji i prędkość światła", "en": "gravity constant, speed of light"}),
]
TEXT = {
    "pl": {
        "title": "Teoria wszystkiego",
        "claim": "Grawitacja wciąż stoi osobno.",
        "hook": "Prąd i magnes to jedno. A grawitacja?",
        "see": "Od dołu siły łączą się w coraz grubszą wiązkę. Linia ciągła to rzecz sprawdzona, przerywana z „?” to "
               "hipoteza. Na górze grawitacja odbija się od reszty.",
        "uses": ["silniki, prądnice i radio", "badanie PET w szpitalu", "szukanie nowych cząstek w CERN"],
        "more": "Błyskawica, magnes na lodówce i światło lampy wyglądają różnie, a opisuje je jedna teoria: Maxwell "
                "w XIX wieku połączył w niej prąd i magnes. W 1983 roku w CERN zobaczono cząstki W i Z i tak "
                "potwierdzono, że siła elektromagnetyczna i słaba mają wspólny opis. Wielka unifikacja dołącza siłę "
                "silną, ale to hipoteza, a grawitacji nikt z resztą nie połączył. We wzorze $G_{\\mu\\nu}$ mówi, jak "
                r"zakrzywiona jest przestrzeń i czas, a $\hat{T}_{\mu\nu}$ opisuje energię i pęd kwantowej materii; "
                "$G$ to stała grawitacji, a $c$ to prędkość światła. Kwanty dają tylko szanse różnych wyników, a lewa "
                r"strona potrzebuje jednej wartości, więc wzór bierze średnią $\langle\,\rangle$: to łata, a nie "
                "teoria wszystkiego. Fizycy próbują połączyć grawitację z kwantami, na przykład w teorii strun i w "
                "pętlowej grawitacji kwantowej; żadnej z tych prób nie potwierdziło doświadczenie. Rysunek pokazuje "
                "kolejność łączenia, a nie skalę energii.",
        "task": r"Przy energii Plancka, około $1{,}22\cdot10^{19}$ GeV, grawitacja i kwanty są równie ważne. "
                r"Zderzacz LHC daje zderzenia protonów o energii $13{,}6$ TeV, czyli $1{,}36\cdot10^{4}$ GeV. "
                "Ile razy trzeba więcej?",
        "answer": r"Dzielimy: $\frac{1{,}22\cdot10^{19}}{1{,}36\cdot10^{4}}=\frac{1{,}22}{1{,}36}\cdot10^{15}"
                  r"\approx0{,}9\cdot10^{15}$. To około $9\cdot10^{14}$, czyli $900$ bilionów razy więcej.",
    },
    "en": {
        "title": "Theory of everything",
        "claim": "Gravity still stands apart.",
        "hook": "Electricity and magnets are one. And gravity?",
        "see": "From the bottom, forces join into a thicker bundle. A solid line is tested, a dashed one with “?” is a "
               "hypothesis. At the top, gravity bounces off the rest.",
        "uses": ["motors, generators and radio", "PET scans in hospitals", "searching for new particles at CERN"],
        "more": "Lightning, a fridge magnet and the light of a lamp look different, yet one theory describes them: in "
                "the nineteenth century Maxwell joined electricity and magnetism in it. In 1983 the W and Z particles "
                "were seen at CERN, which confirmed that the electromagnetic and the weak force share one description. "
                "Grand unification adds the strong force, but it is a hypothesis, and nobody has joined gravity to the "
                r"rest. In the formula $G_{\mu\nu}$ says how space and time curve, and $\hat{T}_{\mu\nu}$ describes the "
                "energy and momentum of quantum matter; $G$ is the gravity constant and $c$ the speed of light. Quantum "
                "physics only gives chances of different results, while the left side needs one value, so the formula "
                r"takes the average $\langle\,\rangle$: it is a patch, not a theory of everything. Physicists try to "
                "join gravity with quantum physics, for example in string theory and loop quantum gravity; no "
                "experiment has confirmed any of these attempts. The picture shows the order of joining, not the scale "
                "of energy.",
        "task": r"At the Planck energy, about $1.22\cdot10^{19}$ GeV, gravity and quantum effects matter equally. The "
                r"LHC collides protons at $13.6$ TeV, which is $1.36\cdot10^{4}$ GeV. How many times more is needed?",
        "answer": r"Divide: $\frac{1.22\cdot10^{19}}{1.36\cdot10^{4}}=\frac{1.22}{1.36}\cdot10^{15}"
                  r"\approx0.9\cdot10^{15}$. That is about $9\cdot10^{14}$, or $900$ trillion times more.",
    },
}
KID = {
    "pl": ("Czy wszystkie siły to jedna siła?",
           "Magnes i prąd w lampce wyglądają zupełnie inaczej. Fizycy odkryli, że rządzi nimi jedna siła. Potem "
           "dołączyli do niej jeszcze siłę słabą. Ciążenia nikt jeszcze nie umiał z nimi połączyć.",
           "Magnes trzyma się lodówki, a puszczona piłka spada. To dwie różne siły."),
    "en": ("Are all forces just one force?",
           "A magnet and the current in a lamp look very different. Physicists found that one force rules them both. "
           "Then they added the weak force to it. Nobody has managed to join gravity with them yet.",
           "A magnet sticks to the fridge, a dropped ball falls. Those are two different forces."),
}
PERIODIC = False  # the cable lights up from the bottom; the engine fades the end into the start
STILL = 0.93

CONFIRMED = 2  # the first two joins are tested, the last two are not
X = np.array([216.0, 226.0, 236.0, 246.0])  # the four quantum strands in the cable
TOP, MEET = 243.0, (231.0, 264.0)  # where the cable ends and where gravity tries to land
NODE = [75.0, 135.0, 195.0, 255.0]  # heights of the four joins
JOIN = [0, 0, 1, 2]  # which join brings each strand into the cable
LEAF = [(176, 18), (294, 18), (393, 99), (393, 159), (393, 224)]  # where each strand starts
STAGES = [(0.05, 0.17), (0.23, 0.35), (0.41, 0.53), (0.59, 0.69)]  # the front climbs to each join
BOUNCE = (0.69, 0.87)  # gravity and the bundle meet twice and fly apart


def bezier(k):
    """The free end of strand k, from its label to the cable."""
    a = np.array(LEAF[k], float)
    if k == 4:  # gravity arcs over and comes down on the cable from above
        b, c, d = np.array([318, a[1]]), np.array([MEET[0] + 6, 306]), np.array(MEET)
    else:
        d = np.array([X[k], NODE[JOIN[k]]])
        if k < 2:
            b, c = np.array([a[0], 46]), np.array([d[0], 46])
        else:
            b, c = np.array([292, a[1]]), np.array([d[0], a[1] + 4])
    u = np.linspace(0, 1, 200)[:, None]
    return (1 - u) ** 3 * a + 3 * u * (1 - u) ** 2 * b + 3 * u * u * (1 - u) * c + u ** 3 * d


def upto(path, share):
    """The first `share` of the length of a polyline; returns the points and the tip."""
    run = np.r_[0, np.cumsum(np.hypot(*np.diff(path, axis=0).T))]
    want = np.clip(share, 0, 1) * run[-1]
    tip = np.array([np.interp(want, run, path[:, 0]), np.interp(want, run, path[:, 1])])
    return np.vstack([path[run < want], tip]), tip


def progress(t):
    return [float(span(t, *stage)) for stage in STAGES]


def recoil(t):
    """0 when gravity touches the bundle, up to 1 when they have flown apart."""
    if not BOUNCE[0] < t < BOUNCE[1]:
        return float(t >= BOUNCE[1]) * 0.6
    u = (t - BOUNCE[0]) / (BOUNCE[1] - BOUNCE[0])
    return float(abs(np.sin(2 * np.pi * u))) + float(span(u, 0.75, 1)) * (0.6 - abs(np.sin(2 * np.pi * u)))


def front(t):
    """Height reached inside the cable; 0 before the first join."""
    g = progress(t)
    if g[0] < 1:
        return 0.0
    return NODE[0] + (NODE[1] - NODE[0]) * g[1] + (NODE[2] - NODE[1]) * g[2] + (TOP - NODE[2]) * g[3] - 9 * recoil(t)


def joined(t):
    """(tested joins made, untested joins reached)."""
    g = progress(t)
    return sum(x >= 0.999 for x in g[:CONFIRMED]), sum(x >= 0.999 for x in g[CONFIRMED:])


def pull(t):
    """Share of the gravity strand that is lit; it always stops short of the cable."""
    return progress(t)[3] - 0.13 * recoil(t)


def colour(k):
    return PINK if k == 4 else BLUE


def cable(p, k, low, high, strong, z):
    """Strand k inside the cable between two heights; dashed above the last tested join."""
    if high <= low:
        return
    knee = NODE[CONFIRMED]
    solid = min(high, knee)
    c = colour(k) if strong else tint(colour(k), 0.22)
    if solid > low:
        p.line([X[k], X[k]], [low, solid], c, 7, z=z, cap="butt")
    if high > knee:
        p.line([X[k], X[k]], [max(low, knee), high], c, 7, z=z, dash=(0.9, 0.55), cap="butt")


def scene(p, t, say):
    g, top = progress(t), front(t)
    bounce = recoil(t)
    for k in range(5):
        path = bezier(k)
        share = pull(t) if k == 4 else g[JOIN[k]]
        p.line(*path.T, tint(colour(k), 0.22), 7, z=2, cap="butt")
        if k < 4:  # the faint promise of the cable
            cable(p, k, NODE[JOIN[k]], TOP, False, 1.5)
            cable(p, k, NODE[JOIN[k]], top, True, 3)
        if share > 0.005:
            lit, tip = upto(path, share)
            p.line(*lit.T, colour(k), 7, z=3.5 + k / 10)
            if share < 0.999 or k == 4:
                p.dot(*tip, 10 if k == 4 else 7, colour(k), z=7, w=2)
    p.line([MEET[0], MEET[0]], [TOP, MEET[1]], PINK, 5, 0.5, z=2.5, dash=(0.7, 0.7), cap="butt")  # the missing link
    # beads that climb the cable
    if NODE[0] < top:
        moving = any(0 < x < 0.999 for x in g[1:])
        if moving or g[3] >= 0.999:
            count = 2 + sum(x >= 0.999 for x in g[1:3])
            for k in range(count):
                p.dot(X[k], top, 5, colour(k), z=7, w=1.5)

    for j, y in enumerate(NODE[:3]):  # a tie around the strands that became one
        made = float(span(t, STAGES[j][1] - 0.01, STAGES[j][1] + 0.01))
        left, right = X[0] - 7, X[j + 1] + 7
        if made <= 0:
            continue
        if j < CONFIRMED:
            p.rect(left, y - 5, right - left, 10, INK, made, z=6, edge=WHITE, lw=1.2)
            wave = np.clip((t - STAGES[j][1]) / 0.05, 0, 1)
            if 0 < wave < 1:
                p.arc((left + right) / 2, y, 18 + 26 * wave, 0, 2 * np.pi, BLUE, 3, a=float(np.sin(np.pi * wave)), z=8)
        else:
            p.line([left, right, right, left, left], [y - 6, y - 6, y + 6, y + 6, y - 6], INK, 2.2, a=made, z=6,
                   dash=(2.4, 1.6))
            p.text(right + 13, y + 10, "?", 28, INK, bold=True, a=made)

    # the meeting at the top: gravity knocks, a spark flies, and it never holds
    if g[3] >= 0.999:
        spark = max(0.0, 1 - bounce * 3) if t < BOUNCE[1] else 0.0
        if spark > 0:
            centre = np.array([X.mean(), TOP + 9])
            for angle in np.radians([-20, 20, 160, 200]):
                way = np.array([np.cos(angle), np.sin(angle)])
                p.line(*zip(centre + 19 * way, centre + 27 * way), PINK, 3.5, a=float(spark), z=8)
    a = float(span(t, STAGES[3][0], STAGES[3][1]))
    beat = 1 + 0.12 * np.sin(2 * np.pi * (t - STAGES[3][1]) / 0.09)
    p.text(272, 252, "?", 34 * beat, INK if a > 0.5 else tint(GRAY, 0.45), bold=True)

    # names of the five strands, always there
    p.text(LEAF[0][0] - 9, 18, say["leaf"][0], 20, BLUE, ha="right", bold=True, halo=0)
    p.text(LEAF[1][0] + 9, 18, say["leaf"][1], 20, BLUE, ha="left", bold=True, halo=0)
    for k, y in ((2, 117), (3, 177), (4, 204)):
        p.text(394, y, say["leaf"][k], 19, colour(k), ha="right", bold=True, halo=0)
    # names of the joins: pale before the light gets there, so the plan can be read from the start
    for j, y in enumerate(NODE):
        reached = t >= STAGES[j][1] - 0.005
        name, note = say["node"][j]
        tested = j < CONFIRMED
        pale = tint(GRAY, 0.45)
        p.text(199, y + 11, name, 19, (INK if tested else GRAY) if reached else pale, ha="right", bold=True,
               halo=0)
        p.text(199, y - 13, note, 18, (BLUE if tested else GRAY) if reached else pale, ha="right", halo=0)


SAY = {
    "pl": {"leaf": ["prąd", "magnes", "siła słaba", "siła silna", "grawitacja"],
           "node": [("elektromagnetyzm", "Maxwell, XIX wiek"), ("elektrosłabe", "CERN, 1983"),
                    ("wielka unifikacja", "hipoteza"), ("teoria wszystkiego", "nikt jej nie ma")]},
    "en": {"leaf": ["electricity", "magnet", "weak force", "strong force", "gravity"],
           "node": [("electromagnetism", "Maxwell, 1800s"), ("electroweak", "CERN, 1983"),
                    ("grand unification", "hypothesis"), ("everything", "nobody has it")]},
}
SAY_KID = {
    "pl": {"leaf": ["prąd", "magnes", "siła słaba", "siła silna", "ciążenie"],
           "node": [("jedna siła!", "sprawdzone"), ("też razem!", "sprawdzone"), ("może razem?", "nikt nie wie"),
                    ("wszystko razem?", "nikt nie umie")]},
    "en": {"leaf": ["electricity", "magnet", "weak force", "strong force", "gravity"],
           "node": [("one force!", "tested"), ("together too!", "tested"), ("together?", "nobody knows"),
                    ("all of them?", "nobody can")]},
}


def draw(p, t, lang):
    scene(p, t, SAY[lang])


def draw_kid(p, t, lang):
    scene(p, t, SAY_KID[lang])


def live(t, lang):
    tested, guessed = joined(t)
    words = {"pl": ("połączenia sprawdzone", "same hipotezy"), "en": ("tested joins", "only hypotheses")}[lang]
    return [(words[0], str(tested), BLUE), (words[1], str(guessed), GRAY)]


def live_kid(t, lang):
    tested, guessed = joined(t)
    words = {"pl": ("już razem", "wciąż zagadka"), "en": ("already together", "still a puzzle")}[lang]
    return [(words[0], str(tested), BLUE), (words[1], str(guessed), GRAY)]


def check():
    # the numbers of the text, from the exact constants against the PDG table of Planck units
    energy = np.sqrt(K.HBAR * K.C ** 5 / K.G) / K.GEV  # GeV
    assert abs(energy / PLANCK_GEV - 1) < 2e-5
    assert 8.5e14 < energy / LHC_GEV < 9.5e14
    factor = 8 * np.pi * K.G / K.C ** 4
    assert abs(8 * np.pi * PLANCK_M ** 2 / (K.HBAR * K.C) / factor - 1) < 5e-5  # G = l_P^2 c^3 / hbar
    # the picture: four strands really reach the cable, gravity never does
    for k in range(4):
        path = bezier(k)
        assert np.allclose(path[0], LEAF[k]) and np.allclose(path[-1], (X[k], NODE[JOIN[k]]))
        assert (np.diff(path[:, 1]) > -1e-9).all()  # every branch only climbs
    gravity = bezier(4)
    for t in np.linspace(0, 1, 401):
        if pull(t) > 0:
            tip = upto(gravity, pull(t))[1]
            assert front(t) <= TOP + 1e-9 and np.hypot(*(tip - (MEET[0], front(t)))) > 12  # two beads, never one
    assert joined(0.0) == (0, 0) and joined(0.2) == (1, 0) and joined(0.45) == (2, 0) and joined(0.95) == (2, 2)
    for lang in ("pl", "en"):
        problems = lint(SimpleNamespace(draw=draw_kid), lang)
        assert not problems, problems
        pen = Pen(W)
        draw_kid(pen, STILL, lang)
        assert any(say == SAY_KID[lang]["leaf"][4] for say, _, _ in pen.labels)
