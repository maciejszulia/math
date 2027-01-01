"""Chain rule: four shafts joined by three bicycle chains; the gear ratios multiply."""
import functools

import numpy as np

from engine import BLUE, GRAY, GREEN, INK, ORANGE, PINK, WHITE, num, span, tint

TEX = r"\frac{dL}{dw}=\frac{dL}{dy}\cdot\frac{dy}{du}\cdot\frac{du}{dw}"
COLORS = {r"\frac{dL}{dw}": PINK, r"\frac{dL}{dy}": GREEN, r"\frac{dy}{du}": ORANGE, r"\frac{du}{dw}": BLUE}
SYMBOLS = [
    (r"\frac{du}{dw}", BLUE, {"pl": "ile razy szybciej zmienia się u niż w", "en": "how many times faster u changes than w"}),
    (r"\frac{dy}{du}", ORANGE, {"pl": "ile razy szybciej zmienia się y niż u", "en": "how many times faster y changes than u"}),
    (r"\frac{dL}{dy}", GREEN, {"pl": "ile razy szybciej zmienia się L niż y", "en": "how many times faster L changes than y"}),
    (r"\frac{dL}{dw}", PINK, {"pl": "wynik: ile razy szybciej zmienia się L niż w", "en": "the result: how many times faster L changes than w"}),
]
TEXT = {
    "pl": {
        "title": "Reguła łańcuchowa",
        "claim": "Przełożenia w łańcuchu się mnożą.",
        "hook": "Rower zna regułę, na której uczy się AI",
        "see": "Wał w robi jeden obrót. Łańcuchy niosą ruch dalej: u robi dwa obroty, y sześć, a L trzy.",
        "uses": ["uczenie sieci neuronowych", "przerzutki i skrzynie biegów", "przeliczanie jednostek"],
        "more": "W rowerze duża zębatka kręci małą, więc koło obraca się zwykle szybciej niż pedały. Zębatki o 16 i 8 "
                "zębach dają przełożenie $2$. Gdy połączysz kilka łańcuchów, ich przełożenia się mnożą. Pochodna to "
                r"właśnie przełożenie: $\frac{du}{dw}$ mówi, ile razy szybciej zmienia się $u$ niż $w$. Tak samo "
                r"$\frac{dy}{du}$ łączy $y$ z $u$, a $\frac{dL}{dy}$ łączy $L$ z $y$. Iloczyn tych trzech liczb daje "
                r"$\frac{dL}{dw}$, czyli wpływ pierwszego wału na ostatni. Sieć neuronowa liczy tak wpływ każdej wagi "
                "$w$ na błąd $L$: idzie od błędu wstecz, warstwa po warstwie, mnoży, a wpływy różnych dróg dodaje. "
                "Nazywa się to propagacją wsteczną. Na rysunku przełożenia są stałe; w sieci zmieniają się razem z "
                "danymi i mogą być ujemne.",
        "task": r"Niech $u=2w$ i $y=u^2$. Pochodna $u^2$ to $2u$. Policz $\frac{dy}{dw}$ dla $w=3$.",
        "answer": r"Najpierw $u=2\cdot3=6$. Potem dwa przełożenia: $\frac{du}{dw}=2$ i $\frac{dy}{du}=2\cdot6=12$. "
                  r"Mnożymy: $\frac{dy}{dw}=12\cdot2=24$.",
    },
    "en": {
        "title": "Chain rule",
        "claim": "Gear ratios along a chain multiply.",
        "hook": "A bicycle knows the rule that AI learns with",
        "see": "Shaft w makes one turn. The chains carry the motion on: u makes two turns, y makes six and L makes "
               "three.",
        "uses": ["training neural networks", "bicycle gears and gearboxes", "converting units"],
        "more": "On a bicycle a large sprocket drives a small one, so the wheel usually turns faster than the pedals. "
                "Sprockets with 16 and 8 teeth give the ratio $2$. When you join several chains, their ratios multiply. "
                r"A derivative is such a ratio: $\frac{du}{dw}$ tells how many times faster $u$ changes than $w$. In the "
                r"same way $\frac{dy}{du}$ links $y$ with $u$, and $\frac{dL}{dy}$ links $L$ with $y$. The product of "
                r"the three numbers gives $\frac{dL}{dw}$, the effect of the first shaft on the last. A neural network "
                "finds the effect of every weight $w$ on the error $L$ this way: it goes back from the error, layer by "
                "layer, multiplies, and adds up the different paths. This is called backpropagation. The ratios in the "
                "picture are constant; in a network they change with the data and can be negative.",
        "task": r"Let $u=2w$ and $y=u^2$. The derivative of $u^2$ is $2u$. Find $\frac{dy}{dw}$ for $w=3$.",
        "answer": r"First $u=2\cdot3=6$. Then the two ratios: $\frac{du}{dw}=2$ and $\frac{dy}{du}=2\cdot6=12$. "
                  r"Multiply: $\frac{dy}{dw}=12\cdot2=24$.",
    },
}
PERIODIC = False  # the wheels return to the start, the turn counters do not
STILL = 0.9  # one full turn: 1, 2, 6, 3

PITCH = 16.0  # chain pitch; a sprocket of N teeth has the pitch radius N * PITCH / 2 pi
DRIVES = [  # teeth of the driving and the driven sprocket, links of the chain, colour, layer
    (16, 8, 26, BLUE, 4.5),
    (24, 8, 30, ORANGE, 3),
    (6, 12, 20, GREEN, 4.5),
]
NAMES = "wuyL"
LEVEL = 126  # height of the shafts


def radius(teeth):
    return teeth * PITCH / (2 * np.pi)


def chain_length(d, r1, r2):
    phi = np.arccos((r1 - r2) / d)
    return 2 * np.sqrt(d * d - (r1 - r2) ** 2) + r1 * (2 * np.pi - 2 * phi) + r2 * 2 * phi


@functools.cache
def distance(teeth1, teeth2, links):
    """Distance of the shafts at which the chain has exactly this many links."""
    r1, r2 = radius(teeth1), radius(teeth2)
    low, high = abs(r1 - r2) + 1e-9, 400.0
    for _ in range(80):
        middle = (low + high) / 2
        low, high = (middle, high) if chain_length(middle, r1, r2) < links * PITCH else (low, middle)
    return low


@functools.cache
def shafts():
    gaps = [distance(a, b, links) for a, b, links, *_ in DRIVES]
    x = np.concatenate([[0], np.cumsum(gaps)])
    left, right = radius(DRIVES[0][0]), radius(DRIVES[-1][1])
    return x + (400 - x[-1] + left - right) / 2


RATIOS = [a / b for a, b, *_ in DRIVES]
SPEEDS = np.cumprod([1, *RATIOS])  # turns of every shaft per turn of w


def on_chain(s, n):
    """Points of chain n at the arc length s, clockwise from the upper contact with the driving sprocket."""
    teeth1, teeth2, links, *_ = DRIVES[n]
    r1, r2, d, x1 = radius(teeth1), radius(teeth2), distance(teeth1, teeth2, links), shafts()[n]
    phi, run = np.arccos((r1 - r2) / d), np.sqrt(d * d - (r1 - r2) ** 2)
    s = np.asarray(s, float) % (links * PITCH)
    bend = run + 2 * phi * r2
    normal, along = np.array([np.cos(phi), np.sin(phi)]), np.array([np.sin(phi), -np.cos(phi)])
    top = (x1, LEVEL) + r1 * normal + s[:, None] * along
    a2 = phi - (s - run) / r2
    far = (x1 + d, LEVEL) + r2 * np.stack([np.cos(a2), np.sin(a2)], -1)
    low = (x1 + d, LEVEL) + r2 * normal * (1, -1) - (s - bend)[:, None] * along * (1, -1)
    a1 = -phi - (s - bend - run) / r1
    near = (x1, LEVEL) + r1 * np.stack([np.cos(a1), np.sin(a1)], -1)
    return np.where((s < run)[:, None], top, np.where((s < bend)[:, None], far,
                    np.where((s < bend + run)[:, None], low, near)))


def sprocket(p, x, teeth, phase, colour, z):
    """Toothed wheel whose gaps hold the chain rollers; `phase` is the angle of one gap."""
    r = radius(teeth)
    step = 2 * np.pi / teeth
    k = np.arange(teeth)[:, None] * step + phase
    angles = (k + step * np.array([-0.2, 0.2, 0.42, 0.58])).ravel()
    radii = np.tile([r - 4.5, r - 4.5, r + 4.5, r + 4.5], teeth)
    p.poly(np.stack([x + radii * np.cos(angles), LEVEL + radii * np.sin(angles)], -1), tint(colour, 0.3), 1, z,
           tint(colour, 0.65), 1.2)


def draw(p, t, lang):
    turns = span(t, 0.04, 0.82)
    xs = shafts()
    for n, (teeth1, teeth2, links, colour, z) in enumerate(DRIVES):
        r1, r2, d = radius(teeth1), radius(teeth2), xs[n + 1] - xs[n]
        phi, run = np.arccos((r1 - r2) / d), np.sqrt(d * d - (r1 - r2) ** 2)
        shift = 2 * np.pi * turns * SPEEDS[n] * r1
        sprocket(p, xs[n], teeth1, phi - shift / r1, colour, z)
        sprocket(p, xs[n + 1], teeth2, phi + (run - shift) / r2, colour, z)
        outline = on_chain(np.linspace(0, links * PITCH, 200), n)
        p.line(*outline.T, colour, 6, z=z + 0.2)
        rollers = on_chain(np.arange(links) * PITCH + shift, n)
        p.dots(*rollers.T, 2.3, WHITE, z=z + 0.3, w=0)

    p.text(12, 246, {"pl": "liczba obrotów:", "en": "number of turns:"}[lang], 19, GRAY, ha="left")
    for n, (x, speed) in enumerate(zip(xs, SPEEDS)):  # equal hands make the speeds easy to compare
        angle = np.pi / 2 - 2 * np.pi * turns * speed
        tip = x + 29 * np.cos(angle), LEVEL + 29 * np.sin(angle)
        p.line([x, tip[0]], [LEVEL, tip[1]], WHITE, 7.5, z=6)
        p.line([x, tip[0]], [LEVEL, tip[1]], INK, 4.5, z=6.1)
        p.dot(*tip, 6, INK, z=6.2)
        p.dot(x, LEVEL, 7, INK, z=6.2)
        p.tex(x, 272, NAMES[n], 31, INK, va="baseline")
        p.text(x, 217, num(turns * speed, 1, lang), 24, INK, bold=True)
    for n, ratio in enumerate(RATIOS):
        p.text((xs[n] + xs[n + 1]) / 2, 280, "×" + num(ratio, 0 if ratio == int(ratio) else 1, lang), 21, DRIVES[n][3],
               bold=True)

    parts = [num(r, 0 if r == int(r) else 1, lang, tex=True) for r in RATIOS]
    total = num(SPEEDS[-1], 0, lang, tex=True)
    p.tex(200, 29, rf"{parts[0]}\times{parts[1]}\times{parts[2]}={total}", 38, INK,
          {parts[0]: BLUE, parts[2]: GREEN, rf"\times{parts[1]}\times": ORANGE, "=" + total: PINK})


def live(t, lang):
    turns = span(t, 0.04, 0.82)
    label = {"pl": "obroty wału {}", "en": "turns of shaft {}"}[lang]
    return [(label.format("w"), num(turns, 2, lang), INK), (label.format("L"), num(turns * SPEEDS[-1], 2, lang), PINK)]


def check():
    for n, (teeth1, teeth2, links, *_) in enumerate(DRIVES):
        loop = on_chain(np.linspace(0, links * PITCH, 200001), n)  # measured along the drawn curve
        assert abs(np.hypot(*np.diff(loop, axis=0).T).sum() - links * PITCH) < 1e-3 and links % 2 == 0
        # follow one roller over each sprocket and compare the angles it sweeps
        swept = []
        for x, r, side in ((shafts()[n], radius(teeth1), -1), (shafts()[n + 1], radius(teeth2), 1)):
            points = on_chain(np.linspace(0, links * PITCH, 4001), n)
            on = np.flatnonzero(points[:, 0] * side > (x + 0.6 * r * side) * side)
            angles = np.unwrap(np.arctan2(points[on, 1] - LEVEL, points[on, 0] - x))
            keep = np.abs(np.diff(angles)) < 0.1
            swept.append(np.abs(np.diff(angles))[keep].mean())
        assert abs(swept[1] / swept[0] - RATIOS[n]) < 1e-3
    assert np.allclose(SPEEDS, [1, 2, 6, 3])
    w, h = 3.0, 1e-6  # the exercise, by a difference quotient
    assert abs(((2 * (w + h)) ** 2 - (2 * (w - h)) ** 2) / (2 * h) - 24) < 1e-6
