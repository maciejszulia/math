"""Black hole: a beam of light passes by; some rays turn, one goes round, the closest ones never come back.

The rays are exact light paths around a non-rotating (Schwarzschild) black hole: in the plane of the ray they obey
x'' = -1.5 r_s h^2 x / r^5, where h is the impact parameter, which is the same as u'' + u = 1.5 r_s u^2.
The dots move at a steady speed along the path, so that the path is easy to follow.

The first image of a black hole and its shadow, from the Event Horizon Telescope, was released on 10 April 2019:
https://www.eso.org/public/news/eso1907/
"""
import functools

import numpy as np

from cards.toe.constants import C, G, M_EARTH, M_SUN
from engine import BLUE, GRAY, GREEN, INK, ORANGE, PINK, WHITE, ease, num, span, tint

RS_SUN = 2 * G * M_SUN / C ** 2  # m
RS_EARTH = 2 * G * M_EARTH / C ** 2
CRITICAL = 3 * 3 ** 0.5 / 2  # closest aim that still escapes, in units of r_s

TEX = r"r_s=\frac{2\,G\,M}{c^2}"
COLORS = {r"r_s": PINK, "M": GREEN}
SYMBOLS = [
    (r"r_s", PINK, {"pl": "promień, spod którego nie wraca nawet światło", "en": "the radius from inside which not even light returns"}),
    ("M", GREEN, {"pl": "masa ściśnięta w środku", "en": "the mass squeezed inside"}),
    ("G", INK, {"pl": "stała grawitacji", "en": "the gravity constant"}),
    ("c", INK, {"pl": "prędkość światła", "en": "the speed of light"}),
]
TEXT = {
    "pl": {
        "title": "Czarna dziura",
        "claim": "Za blisko nie wraca nawet światło.",
        "hook": "Słońce wielkości miasta złapałoby światło",
        "see": "Wiązka światła leci obok czarnej dziury. Dalsze promienie skręcają, jeden okrąża ją, a najbliższe "
               "wpadają i nie wracają.",
        "uses": ["zdjęcia cieni czarnych dziur", "ważenie dziur po ruchu gwiazd", "odczytywanie fal grawitacyjnych"],
        "more": "Rzucona w górę piłka wraca, a rakieta, która leci dość szybko, już nie. Im większa masa i im ciaśniej "
                r"ściśnięta, tym szybciej trzeba lecieć. Przy promieniu $r_s=\frac{2GM}{c^2}$ nie wystarcza nawet "
                "prędkość światła. Litera $M$ to masa, $G$ to stała grawitacji, a $c$ to prędkość światła. Słońce "
                f"musiałoby mieć promień około ${num(RS_SUN / 1000, 0, 'pl', True)}$ km, a Ziemia około "
                f"${num(RS_EARTH * 1000, 0, 'pl', True)}$ mm. Światło celowane bliżej niż około $2{{,}}6\\,r_s$ od "
                "środka wpada, dlatego cień czarnej dziury jest większy niż ona sama. Rysunek pokazuje czarną dziurę, "
                "która się nie obraca.",
        "task": r"Słońce ściśnięte w czarną dziurę miałoby promień około $3$ km. Promień $r_s$ rośnie tyle razy, ile "
                "razy rośnie masa. Jaki promień ma czarna dziura o masie dziesięciu Słońc?",
        "answer": r"Masa jest dziesięć razy większa, więc promień też: $10\cdot3=30$ km.",
    },
    "en": {
        "title": "Black hole",
        "claim": "Too close, and not even light returns.",
        "hook": "A Sun the size of a city would trap light",
        "see": "A beam of light passes a black hole. The far rays turn, one goes round it, and the closest ones fall "
               "in and never come back.",
        "uses": ["imaging black hole shadows", "weighing black holes by star orbits", "reading gravitational waves"],
        "more": "A ball thrown up comes back, but a rocket that is fast enough does not. The larger the mass and the "
                r"tighter it is squeezed, the faster you must fly. At the radius $r_s=\frac{2GM}{c^2}$ even the speed "
                "of light is not enough. The letter $M$ is the mass, $G$ the gravity constant and $c$ the speed of "
                f"light. The Sun would need a radius of about ${num(RS_SUN / 1000, 0, 'en', True)}$ km, the Earth "
                f"about ${num(RS_EARTH * 1000, 0, 'en', True)}$ mm. Light aimed closer than about $2.6\\,r_s$ from "
                "the centre falls in, so the shadow of a black hole is larger than the hole itself. The picture shows "
                "a black hole that does not rotate.",
        "task": r"The Sun squeezed into a black hole would have a radius of about $3$ km. The radius $r_s$ grows as "
                "many times as the mass does. What is the radius of a black hole with the mass of ten Suns?",
        "answer": r"The mass is ten times larger, and so is the radius: $10\cdot3=30$ km.",
    },
}
KID = {
    "pl": ("Czy coś może złapać światło?",
           "Czarna dziura bardzo mocno przyciąga. Światło lecące daleko tylko trochę skręca. Bliższe potrafi ją "
           "okrążyć. Zbyt bliskie wpada i już nie wraca.",
           "Podrzuć miękką piłkę. Ona wraca, bo Ziemia ją przyciąga."),
    "en": ("Can anything catch light?",
           "A black hole pulls very hard. Light that passes far away only turns a little. Closer light can go "
           "round it. Light too close falls in and never returns.",
           "Toss a soft ball up. It comes back because the Earth pulls it."),
}
PERIODIC = False
STILL = 0.85

RS = 25.0  # drawn radius of the horizon
HX, HY = 222.0, 118.0  # the black hole on the canvas
X_START = -232.0  # the beam starts left of the canvas, measured from the hole
STEP = 1.5
AIMS = [1.7, 2.2, 2.5, CRITICAL * 1.0015, 2.95, 3.55, 4.4]  # impact parameters in units of r_s
SPECIAL = 3  # the ray that goes once round
FLY = (0.06, 0.72)  # the light crosses the picture


def trace(aim, rs=RS, x0=X_START, limit=1200, step=STEP):
    """Path of a ray aimed `aim` r_s above the hole, and whether it falls in."""
    b = aim * rs

    def slope(s):
        x, y, vx, vy = s
        pull = -1.5 * rs * b * b / (x * x + y * y) ** 2.5
        return np.array([vx, vy, pull * x, pull * y])

    r0 = np.hypot(x0, b)
    speed = np.sqrt(1 + rs * b * b / r0 ** 3)  # so that b is the impact parameter, as seen from far away
    vx = speed
    for _ in range(4):  # at the start: x vy - y vx = -b and vx^2 + vy^2 = speed^2
        vy = b * (vx - 1) / x0
        vx = np.sqrt(speed ** 2 - vy ** 2)
    state = np.array([x0, b, vx, vy])
    path = [state[:2]]
    for _ in range(limit):
        h = step * min(1.0, (np.hypot(*state[:2]) / (3 * rs)) ** 2 + 0.1)  # small steps near the hole
        k1 = slope(state)
        k2 = slope(state + h / 2 * k1)
        k3 = slope(state + h / 2 * k2)
        state = state + h / 6 * (k1 + 2 * k2 + 2 * k3 + slope(state + h * k3))
        path.append(state[:2])
        r = np.hypot(*state[:2])
        if r <= rs:
            return np.array(path), True
        if r > max(420, r0):
            break
    return np.array(path), False


@functools.cache
def rays():
    """(path on the canvas, distance along it, falls in) for every ray of the beam."""
    out = []
    for aim in AIMS:
        path, falls = trace(aim)
        length = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(path, axis=0).T))])
        out.append((path + (HX, HY), length, falls))
    return out


def reach(t):
    """How far the light has travelled from the start of the beam, canvas units."""
    u = np.clip((t - FLY[0]) / (FLY[1] - FLY[0]), 0, 1)
    longest = max(length[-1] for _, length, _ in rays())
    # quick across the empty left side, slower around the hole
    return float(np.interp(u, [0, 0.16, 0.8, 1], [0, 210, 520, longest]))


def caption(t, lang):
    steps = [(0.0, "światło i czarna dziura", "light and a black hole"),
             (0.24, "bliżej skręca mocniej", "closer: more turn"),
             (0.48, "za blisko: nie wraca", "too close: no return"),
             (0.75, "granica: r = 2GM/c²", "the border: r = 2GM/c²")]
    return [s for s in steps if s[0] <= t][-1][1 if lang == "pl" else 2]


def draw(p, t, lang):
    pl = lang == "pl"
    far = reach(t)
    p.dot(HX, HY, 1.5 * RS, tint(PINK, 0.09), edge="none", w=0, z=0.5)
    p.arc(HX, HY, 1.5 * RS, 0, 2 * np.pi, tint(PINK, 0.55), 1.4, z=1)
    for i, (path, length, falls) in enumerate(rays()):
        colour = ORANGE if i == SPECIAL else PINK if falls else BLUE
        x, y = path.T
        p.line(x, y, tint(colour, 0.13), 1.6, z=1.5)  # where the ray is going to fly
        done = length <= far
        if done.sum() > 1:
            p.line(x[done], y[done], colour, 3.4 if i == SPECIAL else 2.6, z=3 + (i == SPECIAL))
        if far < length[-1]:
            hx, hy = np.interp(far, length, x), np.interp(far, length, y)
            if 0 < hx < 400 and 0 < hy < 266:
                p.dot(hx, hy, 5.5, colour, z=6, w=1.5)

    p.dot(HX, HY, RS, INK, edge=PINK, w=3, z=5)
    p.line([HX, HX - RS * 0.72], [HY, HY - RS * 0.69], WHITE, 2, z=6.5)
    p.tex(HX + 5, HY - 2, r"r_s", 22, WHITE, ha="center", halo=0, z=7)

    a = float(span(t, 0.62, 0.70))
    if a > 0:
        tags = [(SPECIAL, {"pl": "okrąża", "en": "goes round"}[lang], ORANGE, (HX + 68, HY - 50)),
                (1, {"pl": "wpada", "en": "falls in"}[lang], PINK, (64, HY + 38)),
                (6, {"pl": "skręca", "en": "turns"}[lang], BLUE, (352, 206))]
        for _, label, colour, at in tags:
            p.text(*at, label, 22, colour, bold=True, a=a, halo=5)
    a = float(span(t, 0.76, 0.82))
    if a > 0:
        km, mm = num(RS_SUN / 1000, 0, lang), num(RS_EARTH * 1000, 0, lang)
        sun, earth = ("Słońce ściśnięte", "Ziemia ściśnięta") if pl else ("Sun squeezed", "Earth squeezed")
        p.text(12, 43, f"{sun}: {km} km", 20, INK, ha="left", a=a, halo=5)
        p.text(12, 15, f"{earth}: {mm} mm", 20, INK, ha="left", a=a, halo=5)

    p.rect(0, 270, 400, 30, WHITE, 1, z=8)
    p.text(200, 282, caption(t, lang), 20, INK, bold=True)


def live(t, lang):
    far = reach(t)
    gone = sum(falls and far >= length[-1] for _, length, falls in rays())
    return [({"pl": "promienie, które nie wrócą", "en": "rays that never return"}[lang], str(gone), PINK),
            ({"pl": "Słońce: granica r", "en": "the Sun: radius r"}[lang], num(RS_SUN / 1000, 2, lang) + " km", GREEN)]


def check():
    low, high = 2.0, 3.2  # second method 1: bisect the closest aim that still escapes
    for _ in range(30):
        mid = (low + high) / 2
        if trace(mid, x0=-1500, step=3.0)[1]:
            low = mid
        else:
            high = mid
    assert abs((low + high) / 2 / CRITICAL - 1) < 2e-3, (low + high) / 2
    for mass, radius in ((M_SUN, RS_SUN), (M_EARTH, RS_EARTH)):  # second method 2: escape speed equal to c
        lo, hi = 1e-4, 1e6
        for _ in range(100):
            mid = (lo * hi) ** 0.5
            lo, hi = (mid, hi) if (2 * G * mass / mid) ** 0.5 > C else (lo, mid)
        assert np.isclose(lo, radius, rtol=1e-9)
    assert 2.9e3 < RS_SUN < 3.0e3 and 8.8e-3 < RS_EARTH < 9.0e-3
    assert [falls for _, _, falls in rays()] == [aim < CRITICAL for aim in AIMS]
    special = rays()[SPECIAL][0] - (HX, HY)
    turned = np.unwrap(np.arctan2(special[:, 1], special[:, 0]))
    assert abs(turned[-1] - turned[0]) > 2.5 * np.pi, "the orange ray does not go round"
    weak, _ = trace(40, rs=1.0, x0=-4000, limit=20000, step=2.0)  # far from the hole the turn is 2 r_s / b
    d = weak[-1] - weak[-2]
    assert abs(-np.arctan2(d[1], d[0]) / (2 / 40) - 1) < 0.1
    assert 10 * 3 == 30  # the exercise
