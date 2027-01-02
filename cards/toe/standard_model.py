"""Standard Model: 17 kinds of bricks, and three of them build a proton, a neutron and an atom.

Charges and masses: Particle Data Group 2026 summary tables,
https://pdg.lbl.gov/2026/tables/rpp2026-sum-quarks.pdf
https://pdg.lbl.gov/2026/tables/rpp2026-sum-leptons.pdf
https://pdg.lbl.gov/2026/tables/rpp2026-sum-gauge-higgs-bosons.pdf
Count of particles and the missing gravity: https://home.cern/science/physics/standard-model
"""
from fractions import Fraction

import numpy as np

from cards.toe.constants import M_E_MEV, M_P_MEV
from engine import GRAY, GREEN, INK, ORANGE, PINK, WHITE, ease, span, tint

TEX = (r"\mathcal{L}=-\frac{1}{4}F_{\mu\nu}F^{\mu\nu}+i\bar{\psi}\gamma^{\mu}D_{\mu}\psi"
       r"-y\,\bar{\psi}\phi\psi+|D_{\mu}\phi|^2-V(\phi)")
COLORS = {r"F_{\mu\nu}F^{\mu\nu}": PINK, r"\psi": GREEN, r"\phi": ORANGE}
SYMBOLS = [
    (r"\psi", GREEN, {"pl": "cząstki materii: kwarki i leptony", "en": "matter particles: quarks and leptons"}),
    (r"F_{\mu\nu}", PINK, {"pl": "pola sił i ich nośniki", "en": "force fields and their carriers"}),
    (r"D_{\mu}", INK, {"pl": "jak siły działają na cząstki", "en": "how the forces act on particles"}),
    (r"\phi", ORANGE, {"pl": "pole Higgsa; daje masę", "en": "the Higgs field; it gives mass"}),
]
TEXT = {
    "pl": {
        "title": "Model Standardowy",
        "claim": "17 rodzajów klocków. Atom bierze trzy.",
        "hook": "Ile rodzajów klocków zna dziś fizyka?",
        "see": "Na stole pojawia się 17 kafli. Z trzech rodzajów powstają proton, neutron i atom. Rozmiary są "
               "umowne. Grawitacji i ciemnej materii tu brak.",
        "uses": ["planowanie doświadczeń w CERN", "badanie PET w szpitalu", "terapia protonowa"],
        "more": "Z klocków jednego zestawu zbudujesz wiele różnych rzeczy i przyroda robi to samo z cząstkami. "
                "Model Standardowy zna sześć kwarków, sześć leptonów, cztery nośniki sił (foton, gluon, W i Z) oraz "
                r"bozon Higgsa. We wzorze $\psi$ to cząstki materii, $F_{\mu\nu}$ to pola sił, a $D_{\mu}$ mówi, jak "
                r"te siły działają na cząstki. Litera $\phi$ to pole Higgsa z energią $V(\phi)$, a liczba $y$ mówi, "
                "jak mocno cząstka czuje to pole: im mocniej, tym większa masa. W atomach główne role grają trzy "
                r"klocki: kwark $u$ ($2{,}16$ MeV, ładunek $+\frac{2}{3}$), kwark $d$ ($4{,}70$ MeV, "
                r"$-\frac{1}{3}$) i elektron ($0{,}511$ MeV, $-1$). Trzy kwarki protonu ważą razem tylko ok. $9$ MeV "
                "z $938$ MeV; resztę daje energia siły silnej. Model Standardowy potwierdziło wiele doświadczeń, ale "
                "nie obejmuje on grawitacji ani nie tłumaczy ciemnej materii. Rysunek pomija antycząstki i kolory "
                "kwarków, a wzór to skrót dużo dłuższego zapisu.",
        "task": r"Proton to kwarki $uud$, a neutron to $udd$. Ładunek $u$ to $+\frac{2}{3}$, a $d$ to "
                r"$-\frac{1}{3}$. Policz oba ładunki. Ile elektronów potrzebuje atom z $8$ protonami, żeby był "
                "obojętny?",
        "answer": r"Proton: $\frac{2}{3}+\frac{2}{3}-\frac{1}{3}=1$. Neutron: "
                  r"$\frac{2}{3}-\frac{1}{3}-\frac{1}{3}=0$. Neutrony nie mają ładunku, więc liczą się protony: "
                  r"$8\cdot(+1)=8$. Potrzeba $8$ elektronów po $-1$. To atom tlenu.",
    },
    "en": {
        "title": "Standard Model",
        "claim": "17 kinds of bricks. An atom takes three.",
        "hook": "How many kinds of bricks does physics know?",
        "see": "17 tiles appear on the table. Three kinds of them build a proton, a neutron and an atom. Sizes are "
               "not to scale. Gravity and dark matter are missing.",
        "uses": ["planning experiments at CERN", "PET scans in hospitals", "proton therapy"],
        "more": "With one box of bricks you can build many different things, and nature does the same with "
                "particles. The Standard Model knows six quarks, six leptons, four force carriers (photon, gluon, W "
                r"and Z) and the Higgs boson. In the formula $\psi$ are the matter particles, $F_{\mu\nu}$ are the "
                r"force fields and $D_{\mu}$ says how these forces act on particles. The letter $\phi$ is the Higgs "
                r"field with its energy $V(\phi)$, and the number $y$ says how strongly a particle feels the field: "
                r"the stronger, the larger its mass. In atoms the main parts are three bricks: the quark $u$ "
                r"($2.16$ MeV, charge $+\frac{2}{3}$), the quark $d$ ($4.70$ MeV, $-\frac{1}{3}$) and the electron "
                r"($0.511$ MeV, $-1$). The three quarks of a proton weigh only about $9$ MeV out of $938$ MeV; the "
                "rest comes from the energy of the strong force. Many experiments have confirmed the Standard Model, "
                "but it does not include gravity and does not explain dark matter. The picture leaves out "
                "antiparticles and the colours of quarks, and the formula is short for a much longer one.",
        "task": r"A proton is the quarks $uud$ and a neutron is $udd$. The charge of $u$ is $+\frac{2}{3}$ and of "
                r"$d$ is $-\frac{1}{3}$. Find both charges. How many electrons does an atom with $8$ protons need to "
                "be neutral?",
        "answer": r"Proton: $\frac{2}{3}+\frac{2}{3}-\frac{1}{3}=1$. Neutron: "
                  r"$\frac{2}{3}-\frac{1}{3}-\frac{1}{3}=0$. Neutrons carry no charge, so only protons count: "
                  r"$8\cdot(+1)=8$. It needs $8$ electrons of $-1$ each. This is an oxygen atom.",
    },
}
KID = {
    "pl": ("Z ilu klocków jest świat?",
           "Fizycy liczą dziś 17 rodzajów najmniejszych klocków. Twoje atomy budują głównie trzy z nich. To dwa "
           "rodzaje kwarków i elektron. Kwarki łączą się w protony i neutrony. Elektron trzyma się daleko dookoła.",
           "Weź klocki w dwóch kolorach. Ułóż dwie różne trójki. Tak różnią się proton i neutron."),
    "en": ("How many bricks is the world made of?",
           "Physicists count 17 kinds of the smallest bricks today. Your atoms are built mainly from three of them. "
           "These are two kinds of quarks and the electron. Quarks join into protons and neutrons. The electron "
           "stays far out around them.",
           "Take bricks in two colours. Make two different sets of three. A proton and a neutron differ like that."),
}
PERIODIC = False
STILL = 0.92

THIRD = Fraction(1, 3)
# key, tex, charge, mass in MeV (None: only an upper bound), column, row
PARTICLES = [
    ("u", "u", 2 * THIRD, 2.16, 0, 0), ("d", "d", -THIRD, 4.70, 0, 1),
    ("e", "e", -1, M_E_MEV, 0, 2), ("ve", r"\nu_e", 0, None, 0, 3),
    ("c", "c", 2 * THIRD, 1272.9, 1, 0), ("s", "s", -THIRD, 92.9, 1, 1),
    ("mu", r"\mu", -1, 105.6583755, 1, 2), ("vmu", r"\nu_{\mu}", 0, None, 1, 3),
    ("t", "t", 2 * THIRD, 172600.0, 2, 0), ("b", "b", -THIRD, 4186.0, 2, 1),
    ("tau", r"\tau", -1, 1776.93, 2, 2), ("vtau", r"\nu_{\tau}", 0, None, 2, 3),
    ("gamma", r"\gamma", 0, 0.0, 3, 0), ("g", "g", 0, 0.0, 3, 1),
    ("W", "W", 1, 80362.5, 3, 2), ("Z", "Z", 0, 91187.9, 3, 3),
    ("H", "H", 0, 125130.0, 4, 1.5),
]
CHARGE = {key: charge for key, _, charge, *_ in PARTICLES}
PROTON, NEUTRON = ("u", "u", "d"), ("u", "d", "d")

COLUMN_X, ROW_Y = [66, 108, 150, 202, 244], [274, 238, 202, 166]
TILE_W, TILE_H = 37, 33
PROTON_AT, NEUTRON_AT, ATOM_AT = np.array([56.0, 85.0]), np.array([166.0, 85.0]), np.array([320.0, 88.0])
SLOTS = np.array([(-22, 14), (22, 14), (0, -23)])
ORBIT = 50


def tile_centre(col, row):
    y = ROW_Y[0] - row * (ROW_Y[0] - ROW_Y[1])
    return np.array([COLUMN_X[col], y], float)


HOME = {key: tile_centre(col, row) for key, _, _, _, col, row in PARTICLES}
APPEAR = {key: 0.02 + 0.016 * n for n, (key, *_) in enumerate(PARTICLES)}
USED = ("u", "d", "e")
FLIGHT = 0.07
PROTON_GO, NEUTRON_GO = (0.38, 0.41, 0.44), (0.52, 0.55, 0.58)
ATOM_GO, ATOM_LAND = 0.68, 0.79


def kind_colour(col):
    return GREEN if col < 3 else PINK if col == 3 else ORANGE


def count(t):
    return sum(t >= start for start in APPEAR.values())


def quark(p, xy, kind, r, z, letters, a=1):
    """u is a solid ball, d a pale one with a rim; the adult picture adds the letter."""
    solid = kind == "u"
    p.dot(*xy, r, GREEN if solid else tint(GREEN, 0.25), z=z, edge=GREEN, w=2.2, a=a)
    if letters:
        p.tex(xy[0], xy[1] - (1 if solid else 0), kind, 20, WHITE if solid else INK, z=z + 0.05, halo=0)


def electron(p, xy, r, z):
    p.dot(*xy, r, WHITE, z=z, edge=GREEN, w=3)
    p.line([xy[0] - r * 0.5, xy[0] + r * 0.5], [xy[1], xy[1]], GREEN, 3, z=z + 0.05)


def glue(p, a, b, phase, z):
    """A wiggling pink spring between two quarks: the gluon that holds them."""
    s = np.linspace(0, 1, 60)
    d = b - a
    side = np.array([-d[1], d[0]]) / np.hypot(*d)
    xy = a + s[:, None] * d + side * (3.2 * np.sin(2 * np.pi * (3 * s - phase)) * np.sin(np.pi * s))[:, None]
    p.line(*xy.T, PINK, 2.2, z=z)


def fly(start, goal, t, begin, length=FLIGHT, bulge=26):
    u = float(ease((t - begin) / length))
    return start + (goal - start) * u + np.array([bulge * np.sin(np.pi * u), 0]), u


def nucleon(p, t, at, content, starts, name, letters, z=4):
    """Quarks fly from their tiles into a bag; springs appear when all three have landed."""
    inside = float(span(t, starts[0], starts[0] + FLIGHT))
    if inside > 0:
        p.dot(*at, 47, tint(GREEN, 0.08), z=2, edge=tint(GREEN, 0.45), w=1.5, a=inside)
    spots = []
    for n, (kind, start) in enumerate(zip(content, starts)):
        if t < start:
            continue
        xy, u = fly(HOME[kind], at + SLOTS[n], t, start)
        jiggle = 1.6 * np.array([np.cos(2 * np.pi * (14 * t + n / 3)), np.sin(2 * np.pi * (14 * t + n / 3))])
        xy = xy + jiggle * (u >= 1)
        spots.append(xy)
        quark(p, xy, kind, 13, z + 2 + n / 10, letters and u >= 1)  # no letter in flight
    if t >= starts[-1] + FLIGHT:
        for n in range(3):
            glue(p, spots[n], spots[(n + 1) % 3], 12 * t + n / 3, z + 1)
    if name and t >= starts[-1] + FLIGHT:
        p.text(at[0], 17, name, 20, INK)


def scene(p, t, lang, letters):
    pl = lang == "pl"
    focus = float(span(t, 0.33, 0.37))
    for key, tex, _, _, col, row in PARTICLES:
        grow = float(ease((t - APPEAR[key]) / 0.025))
        if grow <= 0:
            continue
        x, y = HOME[key]
        colour = kind_colour(col)
        used = key in USED
        share = 0.22 if not focus else (0.22 + 0.12 * focus if used else 0.22 - 0.08 * focus)
        w, h = TILE_W * (0.5 + 0.5 * grow), TILE_H * (0.5 + 0.5 * grow)
        ring = used and focus > 0
        p.rect(x - w / 2, y - h / 2, w, h, tint(colour, share), z=1, edge=colour if ring else tint(colour, 0.5),
               lw=3 if ring else 1.2)
        dim = 1 if used or not focus else 1 - 0.28 * focus
        if letters:
            p.tex(x, y, tex, 22, INK, a=dim, halo=0, z=3)
        elif used:
            if key == "e":
                electron(p, (x, y), 9, 3)
            else:
                quark(p, (x, y), key, 10, 3, False)
        else:
            p.dot(x, y, 7 if col < 3 else 8, tint(colour, 0.9), a=dim * 0.8, z=3, w=0)

    if letters:  # charge shared by a whole row of matter
        for row, label in enumerate(("+2/3", "−1/3", "−1", "0")):
            if count(t) > row:
                p.text(44, tile_centre(0, row)[1], label, 18, GRAY, ha="right", halo=0)

    n = count(t)
    p.text(332, 265, str(n), 40, INK, bold=True)
    p.text(332, 220, ("klocków" if n > 4 or n == 0 else "klocki" if n > 1 else "klocek") if pl else
           ("bricks" if n != 1 else "brick"), 19, INK)
    gone = float(span(t, 0.30, 0.34))
    if gone > 0:
        box = [(276, 146), (390, 146), (390, 204), (276, 204), (276, 146)]
        p.line(*zip(*box), GRAY, 1.6, gone, dash=(5, 4))
        for k, line in enumerate(("tu brakuje", "grawitacji") if pl else ("missing:", "gravity")):
            p.text(333, 188 - 26 * k, line, 20, GRAY, bold=bool(k), a=gone)

    nucleon(p, t, PROTON_AT, PROTON, PROTON_GO, "proton +1" if letters else "proton", letters)
    nucleon(p, t, NEUTRON_AT, NEUTRON, NEUTRON_GO, "neutron 0" if letters else "neutron", letters)

    if t >= ATOM_GO:
        seen = float(span(t, ATOM_GO, ATOM_LAND))
        ring = np.linspace(0, 2 * np.pi, 90)
        p.line(ATOM_AT[0] + ORBIT * np.cos(ring), ATOM_AT[1] + ORBIT * np.sin(ring), tint(GRAY, 0.6), 1.4, seen,
               dash=(3, 4), z=2)
        for source, content, side in ((PROTON_AT, PROTON, -1), (NEUTRON_AT, NEUTRON, 1)):
            centre, _ = fly(source, ATOM_AT + (17 * side, 0), t, ATOM_GO, ATOM_LAND - ATOM_GO, 0)
            p.dot(*centre, 18, tint(GREEN, 0.14), z=7.4 + 0.1 * side, edge=GREEN, w=1.2)
            for k, kind in enumerate(content):  # the same three quarks, drawn small
                quark(p, centre + 0.38 * SLOTS[k], kind, 6.4, 8.4, False)
        spin = 2 * np.pi * 2.0 * max(t - ATOM_LAND, 0) / (1 - ATOM_LAND) + np.pi / 2
        seat = ATOM_AT + ORBIT * np.array([np.cos(spin), np.sin(spin)])
        xy, u = fly(HOME["e"], seat, t, ATOM_GO, ATOM_LAND - ATOM_GO, 0)
        if u >= 1:  # the photon that ties the electron to the nucleus
            s = np.linspace(0.2, 0.86, 70)
            d = xy - ATOM_AT
            side = np.array([-d[1], d[0]]) / np.hypot(*d)
            wave = ATOM_AT + s[:, None] * d + side * (3 * np.sin(2 * np.pi * (6 * s - 20 * t)))[:, None]
            p.line(*wave.T, PINK, 1.8, 0.75, z=7)
        electron(p, xy, 9, 9)
        if u >= 1:
            p.text(ATOM_AT[0], 17, "atom 0" if letters else "atom", 20, INK)


def draw(p, t, lang):
    scene(p, t, lang, True)


def draw_kid(p, t, lang):
    scene(p, t, lang, False)


def live(t, lang):
    used = sum(t >= start + FLIGHT for start in (PROTON_GO[0], PROTON_GO[2]))
    used += t >= ATOM_LAND
    return [({"pl": "rodzaje klocków", "en": "kinds of bricks"}[lang], f"{count(t)} / {len(PARTICLES)}", INK),
            ({"pl": "użyte w atomie", "en": "used in the atom"}[lang], str(int(used)), GREEN)]


def check():
    keys = [k for k, *_ in PARTICLES]
    assert len(set(keys)) == len(PARTICLES) == 17 == count(1.0)
    columns = [col for *_, col, _ in PARTICLES]
    assert [columns.count(c) for c in range(5)] == [4, 4, 4, 4, 1]
    assert len({tuple(v) for v in HOME.values()}) == 17
    # second way to the charges: weak isospin plus half the hypercharge of the left-handed doublets
    half = Fraction(1, 2)
    quarks, leptons = Fraction(1, 3), Fraction(-1)  # hypercharge
    for up, down, charged, neutrino in (("u", "d", "e", "ve"), ("c", "s", "mu", "vmu"), ("t", "b", "tau", "vtau")):
        assert CHARGE[up] == half + quarks / 2 and CHARGE[down] == -half + quarks / 2
        assert CHARGE[neutrino] == half + leptons / 2 and CHARGE[charged] == -half + leptons / 2
        # a whole family adds up to zero when every quark is counted in its three colours
        assert 3 * (CHARGE[up] + CHARGE[down]) + CHARGE[charged] + CHARGE[neutrino] == 0
    proton, neutron = (sum(CHARGE[k] for k in content) for content in (PROTON, NEUTRON))
    assert proton == 1 and neutron == 0 and proton + neutron + CHARGE["e"] == 0
    # masses quoted in the texts
    mass = {k: m for k, _, _, m, *_ in PARTICLES}
    bare = sum(mass[k] for k in PROTON)
    assert abs(bare - 9.02) < 1e-9 and bare < 0.01 * M_P_MEV and round(M_P_MEV) == 938
    for lang, comma in (("pl", "{,}"), ("en", ".")):
        more = TEXT[lang]["more"]
        for value in (f"{mass['u']:.2f}", f"{mass['d']:.2f}", f"{mass['e']:.3f}"):
            assert value.replace(".", comma) in more
    assert 8 * proton + 8 * CHARGE["e"] == 0  # the exercise
