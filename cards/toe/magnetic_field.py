"""Magnetic field: filings turn along a bar magnet, field lines close on themselves, a broken magnet is two magnets.

The magnet is a sum of small dipoles. Each dipole is softened (vector potential A = m x r / (r^2 + a^2)^(3/2)),
so B = curl A is exactly divergence-free everywhere, inside the magnet too. Filings are soft iron needles that turn
under the torque of the in-plane field: d(delta)/dt = -rate sin(delta) cos(delta), delta = angle between needle
and field. That equation has the exact step tan(delta') = tan(delta) exp(-rate dt) used below.
"""
import functools

import numpy as np

from engine import GRAY, GREEN, INK, PINK, WHITE, num, span, tint

TEX = r"\nabla\cdot\mathbf{B}=0"
COLORS = {r"\mathbf{B}": PINK}
SYMBOLS = [
    (r"\mathbf{B}", PINK, {"pl": "pole magnetyczne: ma w każdym miejscu kierunek i siłę",
                           "en": "magnetic field: a direction and a strength at every point"}),
    (r"\nabla\cdot", INK, {"pl": "dywergencja: ile pola więcej wypływa z punktu, niż wpływa",
                           "en": "divergence: how much more field leaves a point than enters"}),
    ("0", INK, {"pl": "zero wszędzie: pole nigdzie się nie zaczyna ani nie kończy",
                "en": "zero everywhere: the field starts and ends nowhere"}),
]
TEXT = {
    "pl": {
        "title": "Pole magnetyczne",
        "claim": "Przełamany magnes to dwa magnesy.",
        "hook": "Czy da się odłamać sam biegun magnesu?",
        "see": "Opiłki obracają się i pokazują pole. Różowe pętle nie mają początku ani końca. Po przełamaniu każda "
               "połówka ma znowu N i S.",
        "uses": ["silniki i prądnice", "kompas", "rezonans magnetyczny w szpitalu"],
        "more": "Magnes na lodówce trzyma kartkę, choć między nim a blachą jest papier. Wokół niego jest pole "
                r"magnetyczne $\mathbf{B}$, które w każdym miejscu ma kierunek i siłę. Znak $\nabla\cdot$ czytamy: "
                "dywergencja; mówi, ile pola więcej wypływa z małego kawałka przestrzeni, niż do niego wpływa. Równanie "
                r"$\nabla\cdot\mathbf{B}=0$ znaczy, że to zawsze zero. Dlatego linie pola nie mają początku ani końca: "
                "wychodzą z bieguna N, wracają do S i biegną dalej wewnątrz magnesu. Po przełamaniu na nowych końcach "
                "powstają N i S, więc są dwa magnesy. Samego bieguna nikt jeszcze nie zaobserwował. Rysunek liczy pole "
                "jako sumę małych dipoli, skraca czas obrotu opiłków w słabym polu i pomija to, że prawdziwe opiłki "
                "także zbijają się przy biegunach.",
        "task": r"Łamiesz magnes na pół, a potem każdą połówkę znowu na pół. Ile masz magnesów i ile biegunów?",
        "answer": r"Po pierwszym łamaniu są $2$ magnesy, po drugim $2\cdot2=4$. Każdy ma biegun N i biegun S, więc "
                  r"biegunów jest $4\cdot2=8$.",
    },
    "en": {
        "title": "Magnetic field",
        "claim": "A broken magnet is two magnets.",
        "hook": "Can you break off one single pole of a magnet?",
        "see": "Iron filings turn and show the field. The pink loops have no start and no end. After the break each "
               "half has an N and an S again.",
        "uses": ["motors and generators", "the compass", "MRI scanners in hospitals"],
        "more": "A fridge magnet holds a sheet of paper although the paper lies between it and the steel. Around the "
                r"magnet there is a magnetic field $\mathbf{B}$ with a direction and a strength at every point. The "
                r"sign $\nabla\cdot$ is read: divergence; it tells how much more field leaves a small piece of space "
                r"than enters it. The equation $\nabla\cdot\mathbf{B}=0$ says this is always zero. That is why field "
                "lines have no start and no end: they leave the N pole, return to the S pole and go on inside the "
                "magnet. At a break two new poles appear, so there are two magnets. Nobody has observed a single pole "
                "so far. The picture computes the field as a sum of small dipoles, shortens the turning time of filings "
                "in weak field and leaves out that real filings also crowd towards the poles.",
        "task": r"You break a magnet in two, then each half in two again. How many magnets and how many poles?",
        "answer": r"After the first break there are $2$ magnets, after the second $2\cdot2=4$. Each has an N pole and "
                  r"an S pole, so there are $4\cdot2=8$ poles.",
    },
}
KID = {
    "pl": ("Czy magnes może mieć tylko jeden koniec?",
           "Magnes ma dwa końce: N i S. Wokół niego jest pole, którego nie widać. Kawałki żelaza układają się "
           "wzdłuż tego pola. Gdy magnes pęknie, każdy kawałek znów ma N i S.",
           "Włóż magnes z lodówki pod kartkę. Przesuwaj nim spinacz po wierzchu."),
    "en": ("Can a magnet have just one end?",
           "A magnet has two ends: N and S. Around it is a field you cannot see. Bits of iron line up along "
           "that field. When a magnet breaks, each piece has N and S.",
           "Put a fridge magnet under a sheet of paper. Use it to move a paper clip on top."),
}
PERIODIC = False
STILL = 0.86  # two magnets, filings rearranged, loops drawn

CX, CY = 200.0, 132.0  # centre of the magnet on the canvas
LONG, HALF_W, HALF_T = 150.0, 20.0, 12.0  # the whole bar: length, half width (in the picture), half thickness
GAP = 66.0  # gap between the halves after the break
PAPER_Z = 18.0  # the filings lie on paper this far above the middle of the magnet
SOFT = 3.0  # softening length of a small dipole
TAP, BREAK, LOOPS1, LOOPS2, JOIN = 0.07, (0.46, 0.55), (0.23, 0.34), (0.66, 0.75), (0.915, 0.975)
STEPS = 500  # time steps of one loop


def dipoles(nx=12, ny=5, nz=2):
    """Small dipoles that fill one half of the bar, relative to its centre."""
    axis = lambda half, n: half * ((2 * np.arange(n) + 1) / n - 1)
    return np.stack(np.meshgrid(axis(LONG / 4, nx), axis(HALF_W, ny), axis(HALF_T, nz), indexing="ij"), -1).reshape(-1, 3)


def centres(sep):
    """Centres of the two halves when they are `sep` apart."""
    return [np.array([s * (LONG / 4 + sep / 2), 0.0, 0.0]) for s in (-1, 1)]


def field(points, sep):
    """B of both halves at points (n, 3), measured from the middle of the magnet; magnetisation along +x."""
    sources = np.concatenate([dipoles() + c for c in centres(sep)])
    out = np.zeros_like(points, float)
    for start in range(0, len(points), 400):  # keeps the arrays small
        r = points[start:start + 400, None, :] - sources[None]
        r2 = (r * r).sum(-1)
        u = (r2 + SOFT ** 2) ** -2.5
        b = 3 * r * (r[..., 0] * u)[..., None]
        b[..., 0] += (2 * SOFT ** 2 - r2) * u
        out[start:start + 400] = b.sum(1)
    return out


def separation(t):
    return GAP * float(span(t, *BREAK) - span(t, *JOIN))


# ---------------------------------------------------------------- filings


def _grid():
    rng = np.random.default_rng(7)
    x, y = np.meshgrid(np.arange(12.0, 390, 13.4), np.arange(12.0, 258, 13.2))
    xy = np.stack([x.ravel(), y.ravel()], 1)
    return xy + rng.uniform(-3, 3, xy.shape), rng.uniform(0, np.pi, len(xy))


FILINGS, START_ANGLE = _grid()


@functools.cache
def needles():
    """Angle of every filing at every time step."""
    points = np.column_stack([FILINGS - (CX, CY), np.full(len(FILINGS), PAPER_Z)])
    angle, out, known = START_ANGLE.copy(), [START_ANGLE.copy()], {}
    scale = None
    for k in range(1, STEPS + 1):
        t = k / STEPS
        sep = 3 * round(separation(t) / 3)  # the field is computed for gaps 3 units apart
        if sep not in known:
            known[sep] = field(points, sep)[:, :2]
        bx, by = known[sep].T
        strength = np.hypot(bx, by)
        scale = scale or np.median(strength)
        if t > TAP:  # before the tap on the paper friction holds the filings
            rate = np.sqrt(strength / scale) / 0.022
            delta = (angle - np.arctan2(by, bx) + np.pi / 2) % np.pi - np.pi / 2
            angle = angle - delta + np.arctan(np.tan(delta) * np.exp(-rate / STEPS))
        out.append(angle.copy())
    return np.array(out)


# ---------------------------------------------------------------- field lines


def trace(starts, sep, step=3.0):
    """Field lines in the middle plane, each followed until it comes back to its start; all traced together."""
    def unit(points):
        b = field(np.column_stack([points, np.zeros(len(points))]), sep)[:, :2]
        return b / np.linalg.norm(b, axis=1, keepdims=True)

    starts = np.array(starts, float)
    paths, open_ = [[q] for q in starts], np.arange(len(starts))
    for n in range(400):
        q = np.array([paths[i][-1] for i in open_])
        k1 = unit(q)
        k2 = unit(q + step / 2 * k1)
        k3 = unit(q + step / 2 * k2)
        q = q + step / 6 * (k1 + 2 * k2 + 2 * k3 + unit(q + step * k3))
        done = (n > 20) & (np.linalg.norm(q - starts[open_], axis=1) < step)
        for i, point, back in zip(open_, q, done):
            paths[i] += [point, starts[i]] if back else [point]
        open_ = open_[~done]
        if not len(open_):
            break
    return [np.array(path) for path in paths]


@functools.cache
def lines(sep):
    """Loops for the whole bar (sep = 0) or for the two separated halves.

    The seeds are chosen so that the loop closes in this cross-section; check() tests that it does."""
    if sep == 0:
        return trace([(0, s * y) for y in (44, 100) for s in (1, -1)], sep)
    mid = LONG / 4 + sep / 2  # two loops above and two below each half: every half is a magnet of its own
    return trace([(c * mid, s * y) for c in (-1, 1) for y in (42, 60) for s in (1, -1)], sep)


def inside(xy, sep):
    """Which canvas points lie over the magnet."""
    over = np.any([np.abs(xy[:, 0] - CX - c[0]) < LONG / 4 + 3 for c in centres(sep)], 0)
    return over & (np.abs(xy[:, 1] - CY) < HALF_W + 3)


def loops(p, sep, grow, t, a):
    for path in lines(sep):
        xy = path + (CX, CY)
        length = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(xy, axis=0).T))])
        # both halves of a loop grow from its start, so the two ends meet: the line closes
        shown = grow * length[-1] / 2
        covered = inside(xy, sep)
        for part in (length <= shown, length >= length[-1] - shown):
            x, y = xy[part].T
            # inside the magnet the line is thinner and fainter, so that the letters N and S stay on top
            for hide, w, alpha, halo in ((covered[part], 2.8, a, 5), (~covered[part], 2.2, 0.85 * a, 0)):
                xs, ys = np.where(hide, np.nan, x), np.where(hide, np.nan, y)
                if halo:
                    p.line(xs, ys, WHITE, halo, 0.85 * a, z=4)
                p.line(xs, ys, PINK, w, alpha, z=4.5)
        if grow >= 1:
            count = max(int(length[-1] // 85), 2)
            at = (t * 900 + np.arange(count) * length[-1] / count) % length[-1]
            x, y = np.interp(at, length, xy[:, 0]), np.interp(at, length, xy[:, 1])
            dx = np.interp((at + 3) % length[-1], length, xy[:, 0]) - x
            dy = np.interp((at + 3) % length[-1], length, xy[:, 1]) - y
            hidden = inside(np.column_stack([x, y]), sep)
            for x0, y0, ux, uy, skip in zip(x, y, dx, dy, hidden):  # arrowheads travel the way the field points
                if skip:
                    continue
                u = np.array([ux, uy]) / max(np.hypot(ux, uy), 1e-9)
                side = np.array([-u[1], u[0]])
                tip = np.array([x0, y0]) + 7 * u
                p.poly([tip, tip - 13 * u + 7 * side, tip - 9 * u, tip - 13 * u - 7 * side], PINK, a, z=5,
                       edge=WHITE, w=1)


# ---------------------------------------------------------------- picture


def magnet(p, sep, broken):
    """The two halves; `broken` (0..1) paints the new poles at the break."""
    south, north = tint(GREEN, 0.22), tint(GREEN, 0.55)
    zig = [(0, HALF_W), (5, 10), (-4, 1), (4, -9), (0, -HALF_W)]  # the jagged crack, the same on both faces
    if sep < 0.5:  # whole bar: no crack is visible
        zig = [(0, HALF_W), (0, -HALF_W)]
    for side, centre in zip((-1, 1), centres(sep)):
        x = CX + centre[0]
        outer, inner = x + side * LONG / 4, x - side * LONG / 4
        face = [(inner + dx, CY + dy) for dx, dy in zig]
        p.poly([(outer, CY + HALF_W), *face, (outer, CY - HALF_W)], south if side < 0 else north, 1, z=1.2)
        if broken > 0:  # the half next to the crack takes the opposite pole
            p.poly([(x, CY + HALF_W), *face, (x, CY - HALF_W)], north if side < 0 else south, broken, z=1.4)
        edge = [(inner, CY + HALF_W), (outer, CY + HALF_W), (outer, CY - HALF_W), (inner, CY - HALF_W)]
        p.line(*np.array(edge).T, GREEN, 2, z=1.6)
        if sep >= 0.5:
            p.line(*np.array(face).T, GREEN, 2, z=1.6)
        p.text(outer - side * 15, CY, "S" if side < 0 else "N", 26, INK, bold=True, halo=6, z=8)
        if broken > 0.35:
            p.text(inner + side * 18, CY, "N" if side < 0 else "S", 26, INK, bold=True, halo=6, a=broken, z=8)


def caption(t, lang):
    steps = [(0.0, "magnes pod kartką", "a magnet under paper"),
             (TAP, "stuk! opiłki się obracają", "tap! the filings turn"),
             (LOOPS1[0], "linie pola nie mają końca", "field lines have no end"),
             (BREAK[0], "łamiemy magnes", "we break the magnet"),
             (BREAK[1] + 0.03, "dwa magnesy: każdy ma N i S", "two magnets, each with N and S"),
             (JOIN[0], "składamy z powrotem", "and back together")]
    return [s for s in steps if s[0] <= t][-1][1 if lang == "pl" else 2]


def draw(p, t, lang):
    sep = separation(t)
    angles = needles()
    k = t * STEPS
    i = min(int(k), STEPS - 1)
    turn = (angles[i + 1] - angles[i] + np.pi / 2) % np.pi - np.pi / 2
    angle = angles[i] + (k - i) * turn
    half = 5.6 * np.stack([np.cos(angle), np.sin(angle)], 1)
    xy = FILINGS.copy()
    knock = np.clip(1 - abs(t - TAP - 0.006) / 0.012, 0, 1)  # the paper jumps when it is tapped
    xy[:, 1] += 4 * knock
    magnet(p, sep, float(span(t, BREAK[0] + 0.02, BREAK[1]) - span(t, *JOIN)))
    over = inside(xy, sep)
    for some, a in ((~over, 0.62), (over, 0.28)):  # fainter over the magnet, so that its letters stay readable
        p.lines(np.stack([xy - half, xy + half], 1)[some], INK, 2.0, a, z=2)

    one = float(span(t, LOOPS1[0], LOOPS1[0] + 0.01)) * (1 - float(span(t, BREAK[0] - 0.02, BREAK[0])))
    if one > 0:
        loops(p, 0, float(span(t, *LOOPS1)), t, one)
    two = float(span(t, LOOPS2[0], LOOPS2[0] + 0.01)) * (1 - float(span(t, JOIN[0] - 0.015, JOIN[0])))
    if two > 0:
        loops(p, round(GAP), float(span(t, *LOOPS2)), t, two)

    p.rect(0, 268, 400, 32, WHITE, 1, z=7)
    p.text(200, 283, caption(t, lang), 22, INK, bold=True)


def pole_flux(sep, centre, radius, n=80):
    """Net flux of B out of a sphere, divided by the flux that crosses it in either direction."""
    nodes, weights = np.polynomial.legendre.leggauss(n)  # nodes in cos(theta)
    phi = np.linspace(0, 2 * np.pi, 2 * n, endpoint=False)
    z, f = np.meshgrid(nodes, phi, indexing="ij")
    s = np.sqrt(1 - z * z)
    normal = np.stack([s * np.cos(f), s * np.sin(f), z], -1).reshape(-1, 3)
    area = np.repeat(weights, len(phi))
    through = (field(np.array(centre) + radius * normal, sep) * normal).sum(1) * area
    return through.sum() / np.abs(through).sum()


@functools.cache
def north_flux():
    return pole_flux(0, (LONG / 2, 0, 0), 45.0)


def live(t, lang):
    two = separation(t) > GAP / 2
    flux = abs(north_flux())
    return [({"pl": "magnesy", "en": "magnets"}[lang], "2" if two else "1", GREEN),
            ({"pl": "z kuli wokół N: wyszło minus weszło", "en": "sphere around N: out minus in"}[lang],
             num(flux, 3, lang), PINK)]


def charge_field(points, sep, n=60):
    """The same bar by another model: magnetic charge +1 on each right end face and -1 on each left one."""
    y = HALF_W * ((2 * np.arange(n) + 1) / n - 1)
    z = HALF_T * ((2 * np.arange(n) + 1) / n - 1)
    yz = np.stack(np.meshgrid(y, z), -1).reshape(-1, 2)
    da = 4 * HALF_W * HALF_T / n ** 2
    volume = len(dipoles()) / (LONG / 2 * 2 * HALF_W * 2 * HALF_T)  # dipoles per unit volume
    total = np.zeros_like(points)
    for c in centres(sep):
        for sign in (1, -1):
            face = np.column_stack([np.full(len(yz), c[0] + sign * LONG / 4), yz])
            r = points[:, None] - face[None]
            total += sign * (r / np.linalg.norm(r, axis=-1, keepdims=True) ** 3).sum(1) * da
    return total * volume


def check():
    rng = np.random.default_rng(1)
    points = rng.uniform((-130, -60, -30), (130, 60, 30), (60, 3))  # inside and outside the magnet
    for sep in (0, round(GAP)):  # second method 1: divergence by central differences is zero everywhere
        h = 0.01
        parts = [(field(points + h * e, sep) - field(points - h * e, sep)) @ e / (2 * h) for e in np.eye(3)]
        assert np.max(np.abs(sum(parts))) < 1e-4 * np.max(np.abs(parts))
    # second method 2: as much flux leaves a sphere around a pole as enters it; a lone pole would give 1
    assert abs(north_flux()) < 1e-4
    assert abs(pole_flux(round(GAP), (GAP / 2, 0, 0), 30.0)) < 1e-4  # the new S pole at the crack
    # second method 3: magnetic charges on the end faces give the same field away from the magnet
    far = points[(np.abs(points[:, 1]) > HALF_W + 25)]
    for sep in (0, round(GAP)):
        a, b = field(far, sep), charge_field(far, sep)
        error = np.linalg.norm(a - b, axis=1) / np.linalg.norm(b, axis=1)
        assert np.median(error) < 0.03 and error.max() < 0.12
    for sep in (0, round(GAP)):  # every drawn line comes back to within one step (3 units) of where it began
        for path in lines(sep):
            assert np.array_equal(path[0], path[-1]), "a line did not close"
    assert field(np.array([[0.0, 0, 0]]), round(GAP))[0, 0] > 0  # across the crack from the new N to the new S
    # the exact step of the filing equation against small Runge-Kutta steps in a fixed field
    delta, rate, dt = 1.3, 40.0, 0.1
    d, n = delta, 4000
    slope = lambda x: -rate * np.sin(x) * np.cos(x)
    for _ in range(n):
        h = dt / n
        k1 = slope(d)
        k2 = slope(d + h / 2 * k1)
        k3 = slope(d + h / 2 * k2)
        d += h / 6 * (k1 + 2 * k2 + 2 * k3 + slope(d + h * k3))
    assert np.isclose(np.arctan(np.tan(delta) * np.exp(-rate * dt)), d, atol=1e-9)
    assert (2 * 2, 2 * 2 * 2) == (4, 8)  # the exercise
