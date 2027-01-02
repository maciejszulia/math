"""Higgs field: a ball on a hat-shaped potential leaves the top and settles somewhere in the groove.

The Higgs boson and its discovery in 2012: https://home.cern/science/physics/higgs-boson
Top quark mass 172.60 GeV: https://pdg.lbl.gov/2026/tables/rpp2026-sum-quarks.pdf
PDG 2026 lists 125.13 +- 0.11 GeV for the Higgs mass (constants.py has the 2024 value 125.20), so the card
rounds it to 125 GeV: https://pdg.lbl.gov/2026/tables/rpp2026-sum-gauge-higgs-bosons.pdf
"""
import functools

import numpy as np

from cards.toe.constants import G_FERMI, M_E_MEV, M_H
from engine import GRAY, INK, LINE, ORANGE, PINK, WHITE, ease, num, span, tint

TEX = r"V(\phi)=-\mu^{2}|\phi|^{2}+\lambda|\phi|^{4}"
COLORS = {"V": ORANGE, r"\phi": PINK}
SYMBOLS = [
    (r"\phi", PINK, {"pl": "wartość pola Higgsa", "en": "the value of the Higgs field"}),
    ("V", ORANGE, {"pl": "energia pola: wysokość", "en": "energy of the field: the height"}),
    (r"\mu", INK, {"pl": "ustala, gdzie jest rowek", "en": "sets where the groove is"}),
    (r"\lambda", INK, {"pl": "ustala stromość brzegu", "en": "sets how steep the brim is"}),
]
TEXT = {
    "pl": {
        "title": "Pole Higgsa",
        "claim": "W pustce pole Higgsa nie jest zerem.",
        "hook": "Nawet pusta przestrzeń coś w sobie ma",
        "see": "Wysokość to energia. Kulka spada ze szczytu, gdzie pole jest zerem, i zostaje w rowku. Za drugim "
               "razem trafia w inne miejsce rowka.",
        "uses": ["wyjaśnienie mas cząstek", "doświadczenia w LHC w CERN", "badanie początków Wszechświata"],
        "more": "Ołówek postawiony na czubku upadnie, ale nikt nie wie z góry, w którą stronę. Pole Higgsa wygląda "
                r"podobnie: jego energia $V(\phi)$ ma kształt kapelusza. Litera $\phi$ to wartość pola, a $\mu$ i "
                r"$\lambda$ to liczby, które ustalają, gdzie leży rowek i jak strome są brzegi. Najmniej energii pole "
                r"ma w rowku, gdzie $\sqrt{2}\,|\phi|=246$ GeV, a nie na szczycie, gdzie $\phi=0$. Elektron i kwarki "
                "mają masę dzięki tej wartości: im mocniej cząstka czuje pole, tym więcej waży. Drgania pola w górę "
                "ścianki rowka to bozon Higgsa o masie ok. $125$ GeV, odkryty w CERN w 2012 roku. Większość masy "
                "twojego ciała bierze się jednak z energii siły silnej, która trzyma kwarki w protonach i "
                "neutronach. Kulka z tarciem to przykład: prawdziwe pole ma cztery składowe, a tu widać dwie.",
        "task": r"Trzy kwarki w protonie mają razem masę ok. $9$ MeV, a proton $938$ MeV. Jaki to ułamek masy "
                "protonu? Skąd bierze się reszta?",
        "answer": r"$\frac{9}{938}\approx\frac{1}{100}$, czyli około $1\,\%$. Reszta to energia siły silnej: "
                  "ruchu kwarków i pola, które je skleja.",
    },
    "en": {
        "title": "Higgs field",
        "claim": "In empty space the Higgs field is not zero.",
        "hook": "Even empty space has something in it",
        "see": "Height is energy. The ball falls from the top, where the field is zero, and stays in the groove. "
               "The second time it ends at another place of the groove.",
        "uses": ["explaining particle masses", "experiments at the LHC at CERN", "studying the early Universe"],
        "more": "A pencil balanced on its tip will fall, but nobody knows beforehand which way. The Higgs field looks "
                r"similar: its energy $V(\phi)$ has the shape of a hat. The letter $\phi$ is the value of the field, "
                r"and $\mu$ and $\lambda$ are numbers that set where the groove lies and how steep the brim is. The "
                r"field has the least energy in the groove, where $\sqrt{2}\,|\phi|=246$ GeV, and not at the top, "
                r"where $\phi=0$. The electron and the quarks have mass thanks to this value: the more strongly a "
                "particle feels the field, the more it weighs. Ripples of the field up the side of the groove are the "
                r"Higgs boson of about $125$ GeV, found at CERN in 2012. Still, most of the mass of your body comes "
                "from the energy of the strong force that holds quarks in protons and neutrons. The ball with friction "
                "is an example: the real field has four components and only two are shown.",
        "task": r"The three quarks in a proton have a mass of about $9$ MeV together, the proton $938$ MeV. What "
                "fraction of the proton mass is that? Where does the rest come from?",
        "answer": r"$\frac{9}{938}\approx\frac{1}{100}$, about $1\,\%$. The rest is energy of the strong force: of "
                  "the moving quarks and of the field that glues them.",
    },
}
KID = {
    "pl": ("Czy pusta przestrzeń jest całkiem pusta?",
           "Wszędzie jest coś, co nazywa się polem Higgsa. Nawet w pustym miejscu to pole nie jest zerem. Dzięki "
           "niemu elektron i kwarki mają masę. Kulka na kapeluszu pokazuje, jaką wartość pole przyjęło. Większość "
           "twojej masy bierze się jednak z innej siły.",
           "Postaw kredkę na czubku i puść. Upadnie, ale nie wiesz z góry, w którą stronę."),
    "en": ("Is empty space completely empty?",
           "Everywhere there is something called the Higgs field. Even in an empty place this field is not zero. "
           "Thanks to it the electron and quarks have mass. The ball on the hat shows what value the field took. "
           "Most of your mass still comes from another force.",
           "Balance a crayon on its tip and let go. It falls, but you cannot tell which way."),
}
PERIODIC = False
STILL = 0.93

V_EV = (np.sqrt(2) * G_FERMI) ** -0.5  # GeV: 246, the value of sqrt(2)|phi| in empty space
MU = M_H / np.sqrt(2)
LAMBDA = M_H ** 2 / (2 * V_EV ** 2)
REACH = 1.35  # the hat is drawn up to |phi| = 1.35 times the groove
FRICTION, LENGTH = 0.8, 12.0  # of the ball, in its own time unit
ROLLS = [(0.06, 0.46, np.radians(-22)), (0.53, 0.92, np.radians(158))]  # start, end, direction: an example
CENTRE, SIZE, TILT, RISE = np.array([160.0, 98.0]), 112.0, np.radians(36), 0.86


def height(rho):
    """V - V_min in units of the height of the crown, with rho = sqrt(2)|phi| / v."""
    return (rho ** 2 - 1) ** 2


def project(x, y, h):
    return (CENTRE[0] + SIZE * np.asarray(x),
            CENTRE[1] + SIZE * (np.asarray(y) * np.sin(TILT) + RISE * np.asarray(h) * np.cos(TILT)))


@functools.cache
def roll(angle, steps=2400):
    """Positions of the ball, RK4 for r'' = -grad h - FRICTION r', from rest just beside the top."""
    dt = LENGTH / steps
    state = np.array([0.02 * np.cos(angle), 0.02 * np.sin(angle), 0.0, 0.0])

    def slope(s):
        pull = -4 * s[:2] * (s[0] ** 2 + s[1] ** 2 - 1)
        return np.concatenate([s[2:], pull - FRICTION * s[2:]])

    path = [state]
    for _ in range(steps):
        k1 = slope(state)
        k2 = slope(state + dt / 2 * k1)
        k3 = slope(state + dt / 2 * k2)
        state = state + dt / 6 * (k1 + 2 * k2 + 2 * k3 + slope(state + dt * k3))
        path.append(state)
    return np.array(path)


def now(t):
    """Which roll is on, and the path walked so far."""
    n = int(t >= ROLLS[1][0] - 0.03)
    start, end, angle = ROLLS[n]
    path = roll(angle)
    i = int(round(float(np.clip((t - start) / (end - start), 0, 1)) * (len(path) - 1)))
    return n, path[:i + 1]


@functools.cache
def hat():
    """Quads of the surface from far to near and their colours."""
    radius, turn = np.meshgrid(np.linspace(0, REACH, 19), np.linspace(0, 2 * np.pi, 49), indexing="ij")
    x, y = radius * np.cos(turn), radius * np.sin(turn)
    h = height(radius)
    grid = np.stack(project(x, y, h), -1)
    quads = np.stack([grid[:-1, :-1], grid[1:, :-1], grid[1:, 1:], grid[:-1, 1:]], 2).reshape(-1, 4, 2)
    mid = lambda a: ((a[:-1, :-1] + a[1:, 1:]) / 2).ravel()
    away = mid(y) * np.cos(TILT) - mid(h) * RISE * np.sin(TILT)
    order = np.argsort(-away)
    light = 0.16 + 0.42 * mid(h) - 0.05 * np.sin(mid(turn) + 0.9)
    return quads[order], [tint(ORANGE, float(np.clip(v, 0.08, 0.75))) for v in light[order]]


def spot(xy, lift=0.0):
    x, y = xy[..., 0], xy[..., 1]
    return project(x, y, height(np.hypot(x, y)) + lift)


def scene(p, t, lang, words):
    quads, colours = hat()
    p.polys(quads, colours, z=2, edge=WHITE, w=0.4)
    ring = np.linspace(0, 2 * np.pi, 200)
    front = (ring > np.pi * 0.93) & (ring < np.pi * 2.07)
    p.line(*project(np.cos(ring), np.sin(ring), 0 * ring), WHITE, 2, 0.9, z=2.5, dash=(4, 3))
    p.line(*project(REACH * np.cos(ring), REACH * np.sin(ring), height(REACH) + 0 * ring), tint(ORANGE, 0.9), 2, z=2.6)

    n, path = now(t)
    seen = 1.0 if t < ROLLS[0][1] + 0.02 else 1 - float(span(t, ROLLS[1][0] - 0.07, ROLLS[1][0] - 0.035))
    if n == 1:
        seen = float(span(t, ROLLS[1][0] - 0.03, ROLLS[1][0]))
        rest = roll(ROLLS[0][2])[-1, :2]
        gx, gy = spot(rest, 0.05)
        p.dot(gx, gy, 10, tint(PINK, 0.15), z=5, edge=PINK, w=2, a=0.9)
    px, py = spot(path[:, :2], 0.03)
    p.line(px, py, PINK, 3.5, seen, z=6)
    bx, by = spot(path[-1, :2], 0.08)
    p.dot(bx, by, 12, PINK, z=8, w=2.5, a=seen)

    # how big the field is: a gauge from zero up
    rho = float(np.hypot(*path[-1, :2]))
    low, unit = 44.0, 160.0  # canvas units for rho = 1
    p.rect(352, low, 15, unit * 1.4, tint(PINK, 0.08), z=2, edge=tint(PINK, 0.45), lw=1.2)
    p.rect(352, low, 15, unit * rho, PINK, z=3, a=max(seen, 0.25))
    p.line([346, 373], [low + unit] * 2, INK, 2.5, z=4)
    p.text(343, low + unit, words["groove"], 20, INK, ha="right")
    p.text(343, low, "0", 20, INK, ha="right")
    p.text(388, 283, words["gauge"], 21, PINK, ha="right", bold=True)

    p.arrow(17, 160, 17, 226, ORANGE, 3, 13)
    p.text(8, 245, words["energy"], 20, ORANGE, ha="left", bold=True)

    # what the ball stands for, never two captions at once
    top = max(1 - float(span(t, 0.12, 0.15)),
              float(span(t, ROLLS[1][0] - 0.03, ROLLS[1][0])) * (1 - float(span(t, 0.59, 0.62))))
    bottom = max(float(span(t, 0.26, 0.30)) * (1 - float(span(t, ROLLS[1][0] - 0.09, ROLLS[1][0] - 0.05))),
                 float(span(t, 0.73, 0.77)))
    if top > 0:
        p.text(8, 283, words["top"], 22, INK, ha="left", bold=True, a=top)
    if bottom > 0:
        p.text(8, 283, words["rest"], 22, PINK, ha="left", bold=True, a=bottom)
    a = float(span(t, ROLLS[0][1] - 0.08, ROLLS[0][1] - 0.04))
    if a > 0:
        p.text(160, 17, words["random" if t > 0.75 else "empty"], 20, INK, a=a)


WORDS = {
    "pl": {"groove": "246 GeV", "gauge": "pole", "energy": "energia", "top": "na szczycie: pole = 0",
           "rest": "w rowku: pole ≠ 0", "empty": "tak jest w pustej przestrzeni",
           "random": "inne miejsce, ta sama wielkość"},
    "en": {"groove": "246 GeV", "gauge": "field", "energy": "energy", "top": "at the top: field = 0",
           "rest": "in the groove: field ≠ 0", "empty": "this is how empty space is",
           "random": "another place, the same size"},
}
WORDS_KID = {
    "pl": {"groove": "tyle", "gauge": "ile pola", "energy": "energia", "top": "na szczycie: pola zero",
           "rest": "w rowku: pole jest!", "empty": "tak jest w pustym miejscu",
           "random": "inne miejsce, tyle samo pola"},
    "en": {"groove": "this", "gauge": "how much", "energy": "energy", "top": "at the top: no field",
           "rest": "in the groove: a field!", "empty": "this is how empty places are",
           "random": "another place, just as much"},
}


def draw(p, t, lang):
    scene(p, t, lang, WORDS[lang])


def draw_kid(p, t, lang):
    scene(p, t, lang, WORDS_KID[lang])


def state(t):
    path = now(t)[1]
    rho = float(np.hypot(*path[-1, :2]))
    return rho, float(height(rho))


def live(t, lang):
    rho, energy = state(t)
    return [({"pl": "pole w tym miejscu", "en": "field here"}[lang], num(V_EV * rho, 0, lang) + " GeV", PINK),
            ({"pl": "energia ponad dnem rowka", "en": "energy above the groove"}[lang],
             num(100 * energy, 0, lang) + {"pl": " %", "en": "%"}[lang], ORANGE)]


def live_kid(t, lang):
    rho, energy = state(t)
    return [({"pl": "ile pola", "en": "how much field"}[lang], num(100 * rho, 0, lang) + " / 100", PINK),
            ({"pl": "ile energii", "en": "how much energy"}[lang], num(100 * energy, 0, lang) + " / 100", ORANGE)]


def check():
    assert round(V_EV, 2) == 246.22
    # second way: find the lowest point of V(|phi|) by golden-section search
    potential = lambda f: -MU ** 2 * f ** 2 + LAMBDA * f ** 4
    low, high, golden = 0.0, 400.0, (np.sqrt(5) - 1) / 2
    for _ in range(90):
        a, b = high - golden * (high - low), low + golden * (high - low)
        low, high = (low, b) if potential(a) < potential(b) else (a, high)
    assert abs(np.sqrt(2) * low - V_EV) < 1e-3 and round(np.sqrt(2) * low) == 246
    # the curvature of V along (v + h) / sqrt(2) is the squared mass of the Higgs boson
    step = 0.05
    radial = lambda h: potential((V_EV + h) / np.sqrt(2))
    curvature = (radial(step) - 2 * radial(0) + radial(-step)) / step ** 2
    assert abs(np.sqrt(curvature) - M_H) < 0.01 and round(M_H) == 125
    for _, _, angle in ROLLS:  # the balls come to rest in the groove on the side they started to
        path = roll(angle)
        end = path[-1]
        assert abs(np.hypot(*end[:2]) - 1) < 0.01 and np.hypot(*end[2:]) < 0.05
        assert abs(np.arctan2(end[1], end[0]) - np.arctan2(np.sin(angle), np.cos(angle))) < 1e-6
        # energy balance: what is missing at the end went into friction
        speed = (path[:, 2:] ** 2).sum(1)
        burnt = FRICTION * (speed[:-1] + speed[1:]).sum() / 2 * LENGTH / (len(path) - 1)
        left = speed[-1] / 2 + height(np.hypot(*end[:2]))
        assert abs(height(0.02) - left - burnt) < 1e-4
        assert np.hypot(path[:, 0], path[:, 1]).max() < REACH  # the ball never leaves the drawn hat
    # couplings quoted for particles: y = sqrt(2) m / v
    assert abs(np.sqrt(2) * M_E_MEV / 1000 / V_EV - 2.94e-6) < 1e-8 and abs(np.sqrt(2) * 172.60 / V_EV - 0.99) < 0.01
    assert 0.009 < 9.02 / 938.272 < 0.011  # the exercise
