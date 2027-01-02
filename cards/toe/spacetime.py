"""Curved spacetime: parallel rays of starlight pass the Sun and turn more the closer they pass.

The drawn rays solve the weak-field light path of general relativity, a medium with n = 1 + r_s / r, with a Sun whose
r_s is far larger than the real one; the label says how many times. The photons move with the coordinate speed c / n,
so the row of photons that left together bends too. The grid is a picture of the curvature, not a computed geometry.
"""
import functools

import numpy as np

from cards.toe.constants import C, G, M_EARTH, M_SUN, R_EARTH, R_SUN
from engine import BLUE, GRAY, GREEN, INK, LINE, PINK, WHITE, ease, num, span, tint

# Semi-major axis of a GPS orbit and the relativistic clock offset, IS-GPS-200 (change notice RFC-544, 2026),
# https://www.gps.gov/sites/default/files/2026-05/PCN_IS-200N-RFC544_20260507.pdf
GPS_AXIS = 26_559_710.0  # m
GPS_OFFSET = 4.4647e-10  # fraction by which the satellite clock rate is lowered before launch

ARCSEC = 180 * 3600 / np.pi
LIMB = 4 * G * M_SUN / (C ** 2 * R_SUN)  # the real deflection at the edge of the Sun, radians
ORBIT_SPEED2 = G * M_EARTH / GPS_AXIS  # circular orbit
GROUND_SPEED = 2 * np.pi * R_EARTH / 86164.1  # the equator turns once in a sidereal day
GRAVITY_US = G * M_EARTH / C ** 2 * (1 / R_EARTH - 1 / GPS_AXIS) * 86400e6  # satellite clock gains, microseconds
MOTION_US = (ORBIT_SPEED2 - GROUND_SPEED ** 2) / (2 * C ** 2) * 86400e6  # and loses because it moves
GPS_US = GRAVITY_US - MOTION_US

TEX = r"G_{\mu\nu}=\frac{8\pi G}{c^4}\,T_{\mu\nu}"
COLORS = {r"G_{\mu\nu}": PINK, r"T_{\mu\nu}": GREEN}
SYMBOLS = [
    (r"G_{\mu\nu}", PINK, {"pl": "jak zakrzywione są przestrzeń i czas", "en": "how space and time are curved"}),
    (r"T_{\mu\nu}", GREEN, {"pl": "co tam jest: masa, energia i ciśnienie", "en": "what is there: mass, energy and pressure"}),
    (r"G", INK, {"pl": "stała grawitacji: jak mocno masa zakrzywia", "en": "the gravity constant: how strongly mass curves"}),
    (r"c", INK, {"pl": "prędkość światła", "en": "the speed of light"}),
]
TEXT = {
    "pl": {
        "title": "Zakrzywiona czasoprzestrzeń",
        "claim": "Masa zakrzywia drogę światła.",
        "hook": "Światło leci prosto, a przy Słońcu skręca",
        "see": "Niebieskie kropki to światło gwiazd. Pojawia się Słońce i promienie skręcają. Im bliżej Słońca, tym "
               "mocniej. Rysunek powiększa skręt dziesiątki tysięcy razy.",
        "uses": ["nawigacja satelitarna", "ważenie galaktyk po ugięciu światła", "łapanie fal grawitacyjnych"],
        "more": "Telefon z nawigacją słucha zegarów na satelitach. Te zegary spieszą się względem zegarów na Ziemi o "
                f"około ${num(GPS_US, 0, 'pl', True)}$ mikrosekund na dobę: słabsza grawitacja przyspiesza je o "
                f"${num(GRAVITY_US, 0, 'pl', True)}$, a ruch opóźnia o ${num(MOTION_US, 0, 'pl', True)}$. "
                r"Równanie $G_{\mu\nu}=\frac{8\pi G}{c^4}T_{\mu\nu}$ mówi, że to, co jest w przestrzeni, $T_{\mu\nu}$, "
                r"ustala jej zakrzywienie, $G_{\mu\nu}$. Litery $\mu$ i $\nu$ numerują cztery kierunki: trzy "
                "przestrzenne i czas. Światło leci najprostszą drogą, jaka jest w zakrzywionej przestrzeni i czasie, "
                f"więc przy brzegu Słońca skręca o ${num(LIMB * ARCSEC, 2, 'pl', True)}$ sekundy łuku. Połowa tego "
                "skrętu bierze się z zakrzywienia przestrzeni, a połowa z tego, że czas przy Słońcu biegnie wolniej. "
                "Siatka na rysunku to obraz pomocniczy.",
        "task": r"Przy brzegu Słońca światło skręca o $1{,}75$ sekundy łuku. Kąt maleje tyle razy, ile razy dalej "
                "od środka Słońca leci promień. Ile wynosi skręt dwa razy dalej?",
        "answer": r"Dwa razy dalej od środka to dwa razy mniejszy kąt: $1{,}75:2\approx0{,}88$ sekundy łuku.",
    },
    "en": {
        "title": "Curved spacetime",
        "claim": "Mass bends the path of light.",
        "hook": "Light goes straight, yet it turns near the Sun",
        "see": "The blue dots are starlight. The Sun appears and the rays turn. The closer to the Sun, the more. The "
               "picture enlarges the turn tens of thousands of times.",
        "uses": ["satellite navigation", "weighing galaxies by the bent light", "catching gravitational waves"],
        "more": "A phone with navigation listens to clocks on satellites. These clocks run ahead of clocks on the "
                f"ground by about ${num(GPS_US, 0, 'en', True)}$ microseconds a day: weaker gravity speeds them up by "
                f"${num(GRAVITY_US, 0, 'en', True)}$ and their motion slows them by ${num(MOTION_US, 0, 'en', True)}$. "
                r"The equation $G_{\mu\nu}=\frac{8\pi G}{c^4}T_{\mu\nu}$ says that what is in space, $T_{\mu\nu}$, "
                r"sets how it is curved, $G_{\mu\nu}$. The letters $\mu$ and $\nu$ number four directions: three of "
                "space and one of time. Light takes the straightest path there is in curved space and time, so at the "
                f"edge of the Sun it turns by ${num(LIMB * ARCSEC, 2, 'en', True)}$ arc seconds. Half of the turn "
                "comes from the curved space and half from time running slower near the Sun. The grid in the picture "
                "is only a visual aid.",
        "task": r"At the edge of the Sun light turns by $1.75$ arc seconds. The angle shrinks as many times as the ray "
                "passes farther from the centre of the Sun. How much does it turn twice as far away?",
        "answer": r"Twice as far from the centre means half the angle: $1.75\div2\approx0.88$ arc seconds.",
    },
}
KID = {
    "pl": ("Czy światło zawsze leci prosto?",
           "Słońce jest bardzo, bardzo ciężkie. Zmienia przestrzeń i czas wokół siebie. Dlatego światło gwiazd "
           "trochę przy nim skręca. Im bliżej Słońca, tym mocniej.",
           "Nawigacja w telefonie słucha zegarów na satelitach. Tam czas biegnie trochę inaczej niż tutaj."),
    "en": ("Does light always go straight?",
           "The Sun is very, very heavy. It changes space and time around it. So starlight turns a little near "
           "it. The closer to the Sun, the more.",
           "Phone navigation listens to clocks on satellites. Up there time runs a little differently."),
}
PERIODIC = True
STILL = 0.62

CX, CY = 188.0, 134.0  # the Sun on the canvas
R_DRAW = 30.0  # drawn radius of the Sun
BEND = 0.36  # drawn turn of a ray that grazes the Sun, radians
RS = BEND * R_DRAW / 2  # so that 2 r_s / R = BEND
ENLARGED = BEND / LIMB  # how many times the drawing enlarges the turn
B = [s * k * R_DRAW for k in (1.3, 2.4, 3.6) for s in (1, -1)]  # closest distance of the rays, canvas units
X0, X1 = -212.0, 215.0  # the rays start and end outside the canvas
STEP = 2.0
PERIODS, SPACING = 8, 62.0  # whole trains of photons in a loop; light travels SPACING between two of them


def ray(b, mass):
    """Path and travel time of a ray that comes in along y = b; `mass` from 0 to 1 scales the Sun."""
    rs = RS * mass

    def slope(state):
        pos, direction = state[:2], state[2:]
        r = max(np.hypot(*pos), R_DRAW)
        n = 1 + rs / r
        grad = -rs * pos / r ** 3 if r > R_DRAW else np.zeros(2)
        return np.concatenate([direction, (grad - (grad @ direction) * direction) / n])

    state = np.array([X0, b, 1.0, 0.0])
    path, times = [state[:2]], [0.0]
    while state[0] < X1 and len(path) < 400:
        k1 = slope(state)
        k2 = slope(state + STEP / 2 * k1)
        k3 = slope(state + STEP / 2 * k2)
        state = state + STEP / 6 * (k1 + 2 * k2 + 2 * k3 + slope(state + STEP * k3))
        path.append(state[:2])
        times.append(times[-1] + STEP * (1 + rs / max(np.hypot(*state[:2]), R_DRAW)))
    return np.array(path), np.array(times)


@functools.cache
def rays(level):
    """All rays for the Sun at mass level / 40."""
    return [ray(b, level / 40) for b in B]


def mass(t):
    return float(span(t, 0.16, 0.36) - span(t, 0.88, 0.99))


def warp(points, m):
    """The picture of curvature: grid points are pulled toward the Sun."""
    r = np.hypot(points[..., 0], points[..., 1])[..., None]
    x = r / (1.3 * R_DRAW)
    return points * (1 - m * 30 * (2 * x / (1 + x * x)) / np.maximum(r, 1e-9) * np.minimum(x, 1))


def grid(p, m):
    step = 27.0
    along = np.linspace(-240, 240, 161)
    lines = [np.column_stack([np.full_like(along, v), along]) for v in np.arange(-216, 217, step)]
    lines += [np.column_stack([along, np.full_like(along, v)]) for v in np.arange(-162, 163, step)]
    for path in lines:
        xy = warp(path, m) + (CX, CY)
        p.line(*xy.T, tint(PINK, 0.24 + 0.2 * m), 1.2, z=1)


def caption(t, lang):
    pl = lang == "pl"
    if t < 0.16 or t >= 0.96:  # the end of the loop reads like its start
        return "bez Słońca: prosto" if pl else "no Sun: straight"
    if t < 0.38:
        return "Słońce ugina przestrzeń" if pl else "the Sun curves space"
    if t < 0.68:
        return "bliżej skręca mocniej" if pl else "closer: more turn"
    if t < 0.88:
        return f"naprawdę: {num(LIMB * ARCSEC, 2, lang)}″ przy brzegu" if pl else f"really: {num(LIMB * ARCSEC, 2, lang)}″ at the edge"
    return "bez Słońca: znów prosto" if pl else "no Sun: straight again"


def draw(p, t, lang):
    m = mass(t)
    level = round(m * 40)
    for k in range(4, 0, -1):  # a soft pit around the Sun
        p.dot(CX, CY, R_DRAW * (0.9 + 0.75 * k), PINK, a=0.055 * m, z=0.5, edge="none", w=0)
    grid(p, m)
    current = rays(level)
    phase = (t * PERIODS) % 1
    wave = {}  # photons that left at the same moment, ray by ray
    for i, (b, (path, times)) in enumerate(zip(B, current)):
        x, y = (path + (CX, CY)).T
        p.line(x, y, tint(BLUE, 0.42), 2.4, z=3)
        born = np.arange(phase, times[-1] / SPACING, 1) * SPACING  # how far each photon has travelled
        for front in born:
            at = np.interp([front, front - 6, front - 12, front - 18], times, x)
            ay = np.interp([front, front - 6, front - 12, front - 18], times, y)
            if front > 18:
                p.line(at, ay, BLUE, 5.0, z=4)
            p.dots([at[0]], [ay[0]], 4.6, BLUE, z=5, w=1)
            wave.setdefault(int(round(front / SPACING - phase)), {})[i] = (at[0], ay[0])
    order = [4, 2, 0, 1, 3, 5]  # from the top ray to the bottom ray
    for front in wave.values():  # the row of photons that left together
        row = np.array([front[i] for i in order if i in front])
        if len(row) == 6:
            p.line(*row.T, tint(BLUE, 0.5), 1.6, z=2.5, dash=(4, 4))

    # the Sun
    if m > 0.02:
        p.dot(CX, CY, R_DRAW * ease(m * 1.6), tint(GREEN, 0.75), z=6, edge=GREEN, w=2.5)
        p.text(CX, CY, {"pl": "Słońce", "en": "Sun"}[lang], 18, WHITE, halo=0, a=float(span(m, 0.6, 0.9)), bold=True,
               z=7)

    # the nearest ray, its straight road without the Sun, and the angle between the two
    near, times = current[0]
    turned = float(span(t, 0.38, 0.46)) * (1 - float(span(t, 0.88, 0.9)))
    if turned > 0:
        x, y = (near + (CX, CY)).T
        p.line(x, y, BLUE, 3.6, turned, z=4.4)
        p.line([CX + 35, 394], [CY + B[0], CY + B[0]], GRAY, 2.2, turned, z=3.4, dash=(7, 5))
        slope = np.arctan2(near[-1, 1] - near[-2, 1], near[-1, 0] - near[-2, 0])
        corner = near[-1, 0] - (near[-1, 1] - B[0]) / np.tan(slope)  # where the outgoing line crosses y = b
        p.arc(CX + corner, CY + B[0], 70, slope, 0, INK, 2.8, turned, z=7)
        p.text(386, CY + B[0] + 20, {"pl": "prosto", "en": "straight"}[lang], 19, GRAY, ha="right", a=turned)
        p.text(CX + corner + 92, CY + B[0] - 16, {"pl": "skręt", "en": "turn"}[lang], 21, INK, bold=True,
               a=turned, halo=5)

    p.rect(0, 270, 400, 30, WHITE, 1, z=8)
    p.text(200, 282, caption(t, lang), 21, INK, bold=True)
    if m > 0.02:
        scale = round(ENLARGED / 1000) * 1000
        p.text(200, 16, {"pl": f"skręt powiększony {scale:,} razy".replace(",", " "),
                         "en": f"turn enlarged {scale:,} times"}[lang], 18, GRAY, a=float(span(m, 0.5, 1)), halo=6)


def turn(path):
    """Angle by which the drawn ray has turned when it leaves, radians."""
    d = path[-1] - path[-2]
    return abs(np.arctan2(d[1], d[0]))


def live(t, lang):
    m = mass(t)
    near = turn(rays(round(m * 40))[0][0])
    real = near / ENLARGED * ARCSEC
    return [({"pl": "skręt najbliższego promienia", "en": "turn of the nearest ray"}[lang], num(real, 2, lang) + "″", BLUE),
            ({"pl": "zegary GPS na dobę", "en": "GPS clocks per day"}[lang], f"+{num(GPS_US, 0, lang)} µs", PINK)]


def geodesic_turn(ratio, steps=20000):
    """Deflection in the Schwarzschild metric: v'' + v = 1.5 (r_s / b) v^2, v = b / r, integrated over the angle."""
    def slope(v, w):
        return np.array([w, 1.5 * ratio * v * v - v])

    state, h, phi = np.array([0.0, 1.0]), np.pi / steps, 0.0
    while True:
        k1 = slope(*state)
        k2 = slope(*(state + h / 2 * k1))
        k3 = slope(*(state + h / 2 * k2))
        new = state + h / 6 * (k1 + 2 * k2 + 2 * k3 + slope(*(state + h * k3)))
        phi += h
        if new[0] < 0:  # the ray is infinitely far away again; v = b / r crossed zero
            return phi - h * new[0] / (new[0] - state[0]) - np.pi
        state = new


def check():
    ratio = 2 * G * M_SUN / (C ** 2 * R_SUN)  # r_s / b at the edge of the Sun
    real = geodesic_turn(ratio)
    assert abs(real / LIMB - 1) < 1e-4, "the metric and the formula 4GM/(c^2 b) disagree"
    assert round(real * ARCSEC, 2) == 1.75
    assert abs(GPS_US - GPS_OFFSET * 86400e6) < 0.2  # our two corrections against the offset of the GPS standard
    assert round(GRAVITY_US) == 46 and round(MOTION_US) == 7
    full = rays(40)
    for b, (path, _) in zip(B, full):  # drawn rays follow 2 r_s / b (weak field, here within a fifth)
        assert abs(turn(path) / (2 * RS / abs(b)) - 1) < 0.2
    assert turn(full[0][0]) > turn(full[2][0]) > turn(full[4][0])
    assert turn(rays(0)[0][0]) == 0  # without the Sun the light goes straight
    assert abs(turn(full[0][0]) - turn(full[1][0])) < 1e-9  # the same above and below
    assert np.isclose(LIMB * ARCSEC / 2, 0.875, atol=0.002)  # the exercise
