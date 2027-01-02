"""Antimatter: a flash becomes an electron and a positron, a magnet bends them apart, the positron meets an electron.

Dirac 1928 and Anderson 1932: https://home.cern/science/physics/antimatter
Two 511 keV photons at 180 degrees in PET: https://www-pub.iaea.org/MTCD/Publications/PDF/Pub1642web-16821314.pdf
The tracks come from the Lorentz force on a relativistic particle. The photon energy, the field, the start angle
and the energy lost per millimetre are chosen so that the example fits on the canvas.
"""
import functools

import numpy as np

from cards.toe.constants import C, E, M_E_MEV, M_P_MEV
from engine import BLUE, GRAY, GREEN, INK, ORANGE, PINK, WHITE, ease, num, span, tint

TEX = r"(i\gamma^{\mu}\partial_{\mu}-m)\,\psi=0"
COLORS = {"m": GREEN, r"\psi": BLUE}
SYMBOLS = [
    (r"\psi", BLUE, {"pl": "fala elektronu i jego bliźniaka", "en": "the wave of the electron and its twin"}),
    ("m", GREEN, {"pl": "masa; obaj mają taką samą", "en": "mass; both have the same"}),
    (r"\gamma^{\mu}", INK, {"pl": "cztery tabele liczb 4×4", "en": "four 4×4 tables of numbers"}),
    (r"\partial_{\mu}", INK, {"pl": "jak szybko fala się zmienia", "en": "how fast the wave changes"}),
]
TEXT = {
    "pl": {
        "title": "Antymateria",
        "claim": "Bliźniak elektronu ma ładunek plus.",
        "hook": "Elektron ma bliźniaka. Razem znikają w błysku",
        "see": "Błysk energii zamienia się w elektron i pozyton. Pole magnetyczne skręca je w przeciwne strony. "
               "Pozyton spotyka potem elektron i lecą dwa błyski.",
        "uses": ["badanie PET w szpitalu", "badanie materiałów pozytonami", "doświadczenia w CERN"],
        "more": "Badanie PET w szpitalu zaczyna się od zastrzyku z substancji, która wysyła pozytony. Pozyton to "
                "bliźniak elektronu: ma tę samą masę $m$, ale ładunek dodatni. Równanie Diraca z 1928 roku "
                "przewidziało taką cząstkę, a Carl Anderson zobaczył ją w 1932 roku. We wzorze $\\psi$ to fala "
                "cząstki, $\\gamma^{\\mu}$ to cztery tabele liczb, $\\partial_{\\mu}$ pyta, jak szybko fala się "
                "zmienia, a $i$ to liczba urojona. Magnes popycha ładunek w ruchu w bok, więc dwa przeciwne ładunki "
                "skręcają w przeciwne strony po łuku o promieniu $r=\\frac{p}{eB}$. Gdy pozyton zwolni i spotka "
                "elektron, ich masy zwykle zamieniają się w dwa błyski po $511$ keV, które lecą w przeciwne strony. "
                "Rysunek to przykład: energię, pole i kąt startu dobrano tak, żeby tory było widać, a maleńki "
                "odrzut jądra pominięto.",
        "task": r"Elektron i pozyton prawie stoją. Masa każdego to $511$ keV energii. Ile energii mają razem dwa "
                r"błyski? Dlaczego nie może powstać tylko jeden błysk?",
        "answer": r"Dwie masy dają $2\cdot511=1022$ keV, czyli po $511$ keV na błysk. Przed spotkaniem pęd był "
                  r"zerem. Jeden błysk leciałby w jedną stronę i miałby pęd. Dwa równe błyski w przeciwne strony "
                  r"mają razem pęd zero.",
    },
    "en": {
        "title": "Antimatter",
        "claim": "The electron has a twin with plus charge.",
        "hook": "The electron has a twin. Together they flash",
        "see": "A flash of energy turns into an electron and a positron. A magnetic field bends them opposite ways. "
               "Then the positron meets an electron and two flashes fly off.",
        "uses": ["PET scans in hospitals", "probing materials with positrons", "experiments at CERN"],
        "more": "A PET scan in a hospital begins with an injection of a substance that sends out positrons. The "
                "positron is the twin of the electron: it has the same mass $m$ but a positive charge. Dirac's "
                "equation of 1928 predicted such a particle and Carl Anderson saw it in 1932. In the formula $\\psi$ "
                "is the wave of the particle, $\\gamma^{\\mu}$ are four tables of numbers, $\\partial_{\\mu}$ asks "
                "how fast the wave changes and $i$ is the imaginary unit. A magnet pushes a moving charge sideways, "
                "so two opposite charges turn opposite ways on an arc of radius $r=\\frac{p}{eB}$. When the positron "
                "has slowed down and meets an electron, their masses usually turn into two flashes of $511$ keV "
                "that fly in opposite directions. The picture is an example: the energy, the field and the start "
                "angle are chosen so that the tracks can be seen, and the tiny recoil of the nucleus is left out.",
        "task": r"An electron and a positron are almost at rest. The mass of each is $511$ keV of energy. How much "
                r"energy do the two flashes carry together? Why can there not be just one flash?",
        "answer": r"The two masses give $2\cdot511=1022$ keV, that is $511$ keV per flash. Before they met the "
                  r"momentum was zero. One flash would fly one way and carry momentum. Two equal flashes in opposite "
                  r"directions add up to zero.",
    },
}
KID = {
    "pl": ("Czy elektron ma bliźniaka?",
           "Prąd w kablu to płynące elektrony. Elektron ma bliźniaka, który nazywa się pozyton. Bliźniak waży tyle "
           "samo, ale ma przeciwny ładunek. Magnes skręca je w przeciwne strony. Gdy się spotkają, zwykle zostają "
           "dwa błyski niewidzialnego światła.",
           "W szpitalu jest badanie o nazwie PET. Skaner łapie właśnie takie dwa błyski."),
    "en": ("Does the electron have a twin?",
           "The current in a wire is moving electrons. The electron has a twin called the positron. The twin weighs "
           "the same but has the opposite charge. A magnet bends them opposite ways. When they meet, two flashes of "
           "invisible light usually remain.",
           "A hospital has a scan called PET. The scanner catches exactly such two flashes."),
}
PERIODIC = False
STILL = 0.93

E_GAMMA = 5.0  # MeV, the incoming photon of the example
FIELD = 0.1  # tesla, out of the page
ANGLE = np.radians(35)  # of each particle from the photon's direction
STOP = 0.34  # metres of track after which a particle has lost its kinetic energy
SCALE = 1560.0  # canvas units per metre
BORN = np.array([200.0, 148.0])
PHOTON_DIRECTION = np.array([np.cos(np.radians(152)), np.sin(np.radians(152))])

E_EACH = E_GAMMA / 2
KINETIC = E_EACH - M_E_MEV
MOMENTUM = np.sqrt(E_EACH ** 2 - M_E_MEV ** 2)  # MeV/c
FIRST_RADIUS = MOMENTUM * 1e6 / (C * FIELD)  # metres: p / (e B) with p in MeV/c
GAMMA, FLIGHT, MEET, GONE = 0.13, (0.13, 0.57), 0.60, 0.80


@functools.cache
def track(charge, steps=4000):
    """Path of a particle of charge +-1 that starts upwards: points in canvas units and the time of every point."""
    ds = STOP / steps
    middle = (np.arange(steps) + 0.5) * ds
    kinetic = KINETIC * (1 - middle / STOP)
    p = np.sqrt(kinetic * (kinetic + 2 * M_E_MEV))
    # the force q v x B with B out of the page turns a positive charge clockwise
    turn = -charge * C * FIELD / (p * 1e6) * ds
    heading = np.pi / 2 - charge * ANGLE + np.concatenate([[0], np.cumsum(turn)[:-1]]) + turn / 2
    steps_xy = np.column_stack([np.cos(heading), np.sin(heading)]) * ds
    points = BORN + SCALE * np.vstack([[0, 0], np.cumsum(steps_xy, 0)])
    time = np.concatenate([[0], np.cumsum(ds * (kinetic + M_E_MEV) / p)]) / C
    return points, time


def where(charge, t):
    """The part of the track done at time t of the loop."""
    points, time = track(charge)
    now = np.clip((t - FLIGHT[0]) / (FLIGHT[1] - FLIGHT[0]), 0, 1) * time[-1]
    n = int(np.searchsorted(time, now))
    head = np.array([np.interp(now, time, points[:, 0]), np.interp(now, time, points[:, 1])])
    return np.vstack([points[:n:8], head]), head


def wave(p, start, direction, length, colour, phase, z=5):
    """A photon: a wavy line of the given length that ends in an arrow head."""
    if length < 14:
        return
    s = np.linspace(0, length - 10, max(int(length), 20))
    side = np.array([-direction[1], direction[0]])
    ripple = 5.5 * np.sin(2 * np.pi * (s / 22 - phase)) * np.clip((length - 10 - s) / 14, 0, 1)
    xy = start + s[:, None] * direction + ripple[:, None] * side
    p.line(*xy.T, colour, 3.2, z=z)
    p.arrow(*(start + (length - 14) * direction), *(start + length * direction), colour, 3.2, 14, z=z + 0.1)


def ball(p, xy, charge, r=10, z=8, a=1):
    """Electron: solid green with a minus. Positron, the twin: white with a green rim and a plus."""
    solid = charge < 0
    p.dot(*xy, r, GREEN if solid else WHITE, z=z, edge=GREEN, w=3, a=a)
    mark, arm = (WHITE if solid else GREEN), r * 0.55
    p.line([xy[0] - arm, xy[0] + arm], [xy[1]] * 2, mark, 2.8, a, z + 0.05)
    if not solid:
        p.line([xy[0]] * 2, [xy[1] - arm, xy[1] + arm], mark, 2.8, a, z + 0.05)


def flash(p, xy, t, begin, length=0.06):
    u = (t - begin) / length
    if 0 <= u <= 1:
        p.dot(*xy, 8 + 30 * u, tint(ORANGE, 0.7), a=1 - u, z=10, edge=ORANGE, w=2.5)


def scene(p, t, lang, words):
    mesh = [(x, y) for x in range(20, 400, 40) for y in range(20, 300, 40)]  # the field comes out of the page
    p.dots(*zip(*mesh), 5.5, WHITE, z=0, edge=[tint(PINK, 0.28)], w=1.2)
    p.dots(*zip(*mesh), 1.6, [tint(PINK, 0.35)], z=0.1, w=0)
    p.text(8, 15, words["field"], 19, PINK, ha="left", bold=True)

    end = track(1)[0][-1]  # where the positron stops, an electron of the matter waits for it
    if t < MEET:
        ball(p, end + (0, -17), -1, z=7)
        p.text(end[0], end[1] - 40, words["waiting"], 18, GRAY)

    # the photon that comes in, and the nucleus that takes up the spare momentum
    p.dot(BORN[0] + 11, BORN[1] - 3, 7, tint(GRAY, 0.7), z=4)
    if t < GAMMA:
        head = BORN[1] * float(t / GAMMA)
        wave(p, np.array([BORN[0], 0.0]), np.array([0.0, 1.0]), head, ORANGE, 14 * t)
    a = 1 - float(span(t, 0.30, 0.34))
    if a > 0:
        p.text(BORN[0] - 14, 48, words["in"], 21, ORANGE, ha="right", bold=True, a=a)
    flash(p, BORN, t, GAMMA)

    if t >= FLIGHT[0]:
        for charge in (-1, 1):
            path, head = where(charge, t)
            p.line(*path.T, BLUE, 3.2, z=3)
            if charge < 0 or t < MEET:
                ball(p, head if charge < 0 else head + (0, -17) * np.array(span(t, FLIGHT[1], MEET)), charge, z=9)
        a = float(span(t, 0.20, 0.25))
        p.text(52, 228, words["electron"], 20, GREEN, bold=True, a=a)
        p.text(52, 201, words["minus"], 18, GREEN, a=a)
        p.text(348, 228, words["positron"], 20, GREEN, bold=True, a=a)
        p.text(348, 201, words["plus"], 18, GREEN, a=a)

    meet = end + (0, -17)
    flash(p, meet, t, MEET, 0.08)
    if t >= MEET:
        share = float(np.clip((t - MEET) / (GONE - MEET), 0, 1))
        for side, far, at in ((1, 150, (150, 279)), (-1, 72, (392, 38))):
            direction = side * PHOTON_DIRECTION
            reach = min(far, 300 * share)
            wave(p, meet, direction, reach, ORANGE, 16 * t)
        a = float(span(t, MEET + 0.08, MEET + 0.12))
        if a > 0:
            p.text(122, 274, words["out"], 21, ORANGE, bold=True, a=a)
            p.text(394, 40, words["out"], 21, ORANGE, ha="right", bold=True, a=a)


WORDS = {
    "pl": {"field": "pole magnetyczne", "waiting": "elektron", "in": "błysk 5 MeV", "electron": "elektron",
           "positron": "pozyton", "minus": "ładunek −", "plus": "ładunek +", "out": "511 keV"},
    "en": {"field": "magnetic field", "waiting": "electron", "in": "flash 5 MeV", "electron": "electron",
           "positron": "positron", "minus": "charge −", "plus": "charge +", "out": "511 keV"},
}
WORDS_KID = {
    "pl": {"field": "pole magnesu", "waiting": "elektron", "in": "mocny błysk", "electron": "elektron",
           "positron": "bliźniak", "minus": "ma minus", "plus": "ma plus", "out": "błysk"},
    "en": {"field": "magnet's field", "waiting": "electron", "in": "strong flash", "electron": "electron",
           "positron": "twin", "minus": "has minus", "plus": "has plus", "out": "flash"},
}


def draw(p, t, lang):
    scene(p, t, lang, WORDS[lang])


def draw_kid(p, t, lang):
    scene(p, t, lang, WORDS_KID[lang])


def live(t, lang):
    radius = num(100 * FIRST_RADIUS, 1, lang) + " cm"
    out = "511 keV" if t >= MEET else "—"
    return [({"pl": "promień toru na starcie", "en": "track radius at birth"}[lang], radius if t >= GAMMA else "—", BLUE),
            ({"pl": "każdy z dwóch błysków", "en": "each of the two flashes"}[lang], out, ORANGE)]


def live_kid(t, lang):
    both = "2" if t >= FLIGHT[0] else "0"
    return [({"pl": "nowe cząstki", "en": "new particles"}[lang], both if t < MEET else "1", GREEN),
            ({"pl": "błyski na końcu", "en": "flashes at the end"}[lang], "2" if t >= MEET else "0", ORANGE)]


def check():
    # second way to the radius: integrate the Lorentz force d p / d t = q v x B in SI units, no energy loss
    mass = M_E_MEV * 1e6 * E / C ** 2
    momentum = np.array([0.0, MOMENTUM * 1e6 * E / C])
    position = np.zeros(2)

    def slope(state):
        px, py = state[2:]
        gamma = np.sqrt(1 + (px * px + py * py) / (mass * C) ** 2)
        vx, vy = px / (gamma * mass), py / (gamma * mass)
        return np.array([vx, vy, E * vy * FIELD, -E * vx * FIELD])  # positive charge, B along +z

    period = 2 * np.pi * np.sqrt(mass ** 2 + (MOMENTUM * 1e6 * E / C ** 2) ** 2) / (E * FIELD)
    state, dt, xs, ys = np.concatenate([position, momentum]), period / 2000, [], []
    for _ in range(2000):
        k1 = slope(state)
        k2 = slope(state + dt / 2 * k1)
        k3 = slope(state + dt / 2 * k2)
        state = state + dt / 6 * (k1 + 2 * k2 + 2 * k3 + slope(state + dt * k3))
        xs.append(state[0])
        ys.append(state[1])
    radius = (max(xs) - min(xs)) / 2
    assert abs(radius / FIRST_RADIUS - 1) < 1e-4 and np.hypot(state[0], state[1]) < 1e-5
    assert np.mean(xs) > 0  # the positive charge turns to the right of its upward start
    # the drawn tracks start with that radius, turn opposite ways and are mirror images
    plus, minus = track(1)[0], track(-1)[0]
    assert np.allclose(plus[:, 0] - BORN[0], BORN[0] - minus[:, 0]) and np.allclose(plus[:, 1], minus[:, 1])
    a, b, c = plus[0], plus[20], plus[40]
    sides = np.linalg.norm(a - b), np.linalg.norm(b - c), np.linalg.norm(c - a)
    area = abs((b - a)[0] * (c - a)[1] - (b - a)[1] * (c - a)[0]) / 2
    assert abs(np.prod(sides) / (4 * area) / SCALE / FIRST_RADIUS - 1) < 0.01
    assert plus[:, 0].max() < 392 and minus[:, 0].min() > 8 and plus[:, 1].min() > 30 and plus[:, 1].max() < 260
    # energy and momentum at birth: a hydrogen nucleus takes the spare momentum and almost no energy
    spare = E_GAMMA - 2 * MOMENTUM * np.cos(ANGLE)  # MeV/c
    assert 0 < spare and spare ** 2 / (2 * M_P_MEV) < 1e-3 * E_GAMMA
    assert np.isclose(2 * np.hypot(MOMENTUM, M_E_MEV), E_GAMMA)
    # annihilation at rest: two photons of m c^2 in opposite directions
    photons = np.array([[M_E_MEV, *(M_E_MEV * PHOTON_DIRECTION)], [M_E_MEV, *(-M_E_MEV * PHOTON_DIRECTION)]])
    assert np.allclose(photons.sum(0), [2 * M_E_MEV, 0, 0]) and round(1000 * M_E_MEV) == 511
    for lang in ("pl", "en"):
        assert WORDS[lang]["out"] == "511 keV" and str(int(E_GAMMA)) in WORDS[lang]["in"]
