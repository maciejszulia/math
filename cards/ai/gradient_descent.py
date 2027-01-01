"""Gradient descent: three balls walk down the same error valley with three step sizes."""
import functools

import numpy as np

from engine import BLUE, GRAY, GREEN, INK, ORANGE, PINK, WHITE, ease, num, span, tint

TEX = r"w\leftarrow w-\eta\,\nabla L(w)"
COLORS = {r"\nabla L": BLUE}
SYMBOLS = [
    ("w", INK, {"pl": "wagi, czyli miejsce kulki", "en": "weights: where the ball is"}),
    (r"\eta", INK, {"pl": "wielkość kroku", "en": "step size"}),
    (r"\nabla L", BLUE, {"pl": "gradient: kierunek najszybszego wzrostu błędu", "en": "gradient: the steepest way up"}),
]
TEXT = {
    "pl": {
        "title": "Spadek gradientu",
        "claim": "Tak uczy się AI: schodzi po zboczu błędu.",
        "hook": "Tak uczy się AI: kulka szuka doliny",
        "see": "Wysokość to błąd. Trzy kulki ruszają z jednego miejsca. Mały krok zostaje w drodze, dobry trafia "
               "na dno, a za duży skacze od ściany do ściany.",
        "uses": ["uczenie sieci neuronowych", "dopasowanie krzywej do pomiarów", "ustawianie ramion robota"],
        "more": "Stoisz w górach we mgle i chcesz zejść na dno doliny. Nie widzisz dna, ale czujesz pod stopami, gdzie "
                "jest stromo. Robisz więc krok w dół i sprawdzasz znowu. AI robi to samo. Litera $w$ to jej wagi, czyli "
                r"liczby, które może zmieniać, a $L(w)$ to błąd przy tych wagach. Gradient $\nabla L(w)$ pokazuje, w "
                r"którą stronę błąd rośnie najszybciej, dlatego przed nim stoi minus. Liczba $\eta$ (czytaj: eta) ustala "
                r"wielkość kroku, a strzałka $\leftarrow$ znaczy: wstaw nową wartość w miejsce starej. Rysunek ma dwie "
                "wagi i gładką dolinę na przykładzie; duże modele językowe mają miliardy wag i dużo bardziej "
                "pofałdowany krajobraz.",
        "task": r"Błąd to $L(w)=w^2$, a jego gradient to $2w$. Zacznij od $w=4$ i zrób trzy kroki z $\eta=0{,}25$. "
                r"Potem sprawdź, co się dzieje przy $\eta=1$.",
        "answer": r"Przy $\eta=0{,}25$: $4-0{,}25\cdot8=2$, potem $2-0{,}25\cdot4=1$, potem $1-0{,}25\cdot2=0{,}5$. "
                  r"Kulka zbliża się do dna w $w=0$. Przy $\eta=1$: $4-1\cdot8=-4$, potem $-4-1\cdot(-8)=4$. "
                  r"Kulka skacze między $4$ i $-4$ i nigdy nie trafia na dno.",
    },
    "en": {
        "title": "Gradient descent",
        "claim": "AI learns by walking down a slope of error.",
        "hook": "This is how AI learns: a ball looks for the valley",
        "see": "Height is the error. Three balls start at one place. The small step is still on its way, the good one "
               "reaches the bottom, the big one jumps from wall to wall.",
        "uses": ["training neural networks", "fitting a curve to measurements", "positioning robot arms"],
        "more": "You stand in foggy mountains and want to reach the bottom of the valley. You cannot see it, but your "
                "feet feel where the ground is steep. So you take a step down and check again. AI does the same. The "
                "letter $w$ stands for its weights, the numbers it may change, and $L(w)$ is the error at those "
                r"weights. The gradient $\nabla L(w)$ shows where the error grows fastest, and that is why a minus "
                r"stands before it. The number $\eta$ (read: eta) sets the step size, and the arrow $\leftarrow$ means: "
                "put the new value in place of the old one. The picture is an example with two weights and a smooth "
                "valley; large language models have billions of weights and a far more rugged landscape.",
        "task": r"The error is $L(w)=w^2$ and its gradient is $2w$. Start at $w=4$ and take three steps with "
                r"$\eta=0.25$. Then see what happens with $\eta=1$.",
        "answer": r"With $\eta=0.25$: $4-0.25\cdot8=2$, then $2-0.25\cdot4=1$, then $1-0.25\cdot2=0.5$. The ball "
                  r"gets closer to the bottom at $w=0$. With $\eta=1$: $4-1\cdot8=-4$, then $-4-1\cdot(-8)=4$. The "
                  r"ball jumps between $4$ and $-4$ and never lands at the bottom.",
    },
}
PERIODIC = False

FLAT = 0.2  # curvature along the valley; the curvature across its floor is 1
START, STEPS = (-2.35, -1.8), 12
WALKS = [  # eta, colour, radius, name
    (0.1, ORANGE, 8.5, {"pl": "za mały", "en": "too small"}),
    (1.5, GREEN, 8.5, {"pl": "dobry", "en": "good"}),
    (3.2, PINK, 8.5, {"pl": "za duży", "en": "too big"}),
]
BEGIN, END = 0.05, 0.80  # the walk; the rest of the loop is calm


def loss(along, across):
    return FLAT * along ** 2 / 2 + np.sqrt(1 + across ** 2) - 1


def gradient(w):
    return np.array([FLAT * w[0], w[1] / np.sqrt(1 + w[1] ** 2)])


@functools.cache
def walk(eta):
    """Weights after 0..STEPS steps of the algorithm."""
    path = [np.array(START)]
    for _ in range(STEPS):
        path.append(path[-1] - eta * gradient(path[-1]))
    return np.array(path)


ALONG, ACROSS, BASE = (-2.7, 1.0), (-2.1, 2.1), -0.68  # the cut-out block of the landscape
YAW, TILT, RISE = np.radians(17), np.radians(38), 1.15


def camera(along, across, height):
    """Parallel projection from above the near end of the valley."""
    right = across * np.cos(YAW) + along * np.sin(YAW)
    away = across * np.sin(YAW) - along * np.cos(YAW)
    return np.stack([right, away * np.sin(TILT) + RISE * height * np.cos(TILT)], -1)


@functools.cache
def surface():
    """The block fitted to the canvas: offset, scale, quads from far to near, their colours and two cut faces."""
    a, c = np.meshgrid(np.linspace(*ALONG, 16), np.linspace(*ACROSS, 19), indexing="ij")
    grid = camera(a, c, loss(a, c))
    front = np.vstack([grid[-1], camera(ALONG[1], c[-1, ::-1], BASE)])
    side = np.vstack([grid[:, 0], camera(a[::-1, 0], ACROSS[0], BASE)])
    every = np.vstack([grid.reshape(-1, 2), front, side])
    low, high = every.min(0), every.max(0)
    scale = np.array([384, 206]) / (high - low)
    fit = lambda points: (points - low) * scale + (8, 84)
    quads = np.stack([grid[:-1, :-1], grid[1:, :-1], grid[1:, 1:], grid[:-1, 1:]], 2).reshape(-1, 4, 2)
    middle = loss((a[:-1, :-1] + a[1:, 1:]) / 2, (c[:-1, :-1] + c[1:, 1:]) / 2).ravel()
    paint = [tint(BLUE, 0.56 - 0.48 * (m / middle.max()) ** 0.55) for m in middle]
    return fit, fit(quads), paint, fit(front), fit(side)


def project(along, across, height):
    return np.moveaxis(surface()[0](camera(np.asarray(along), np.asarray(across), height)), -1, 0)


def progress(t):
    """Whole steps done and the eased share of the current one."""
    s = np.clip((t - BEGIN) / (END - BEGIN), 0, 1) * STEPS
    k = min(int(s), STEPS - 1)
    return k, float(ease((s - k) * 1.25))  # every step ends with a short rest


def draw(p, t, lang):
    _, quads, colours, front, side = surface()
    p.polys(quads, colours, edge=WHITE, w=0.5)
    p.polys([front, side], [tint(BLUE, 0.34), tint(BLUE, 0.44)], edge=WHITE, w=0.8)
    k, u = progress(t)
    x, y = project(0, 0, 0)
    p.dots([x], [y], 4, INK, z=3)
    (fx, fy), (_, by) = project(ALONG[1], 0.1, loss(ALONG[1], 0.1)), project(ALONG[1], 0.1, BASE)
    p.text(fx, (fy + by) / 2 - 1, {"pl": "dno", "en": "bottom"}[lang], 20, INK, halo=0)
    x, y = project(*START, loss(*START))
    p.text(x + 2, y + 21, "start", 18, GRAY)
    p.arrow(381, 205, 381, 290, GRAY, 2.5, 13)
    p.text(371, 279, {"pl": "błąd", "en": "error"}[lang], 20, GRAY, ha="right")

    for n, (eta, colour, r, label) in enumerate(WALKS):
        path = walk(eta)
        here = path[k] + u * (path[k + 1] - path[k])
        height = (1 - u) * loss(*path[k]) + u * loss(*path[k + 1])  # a step is a straight jump between two points
        px, py = project(path[:k + 1, 0], path[:k + 1, 1], loss(path[:k + 1, 0], path[:k + 1, 1]))
        bx, by = project(*here, height)
        p.line([*px, bx], [*py, by], WHITE, 4, 0.8, z=4)
        p.line([*px, bx], [*py, by], colour, 2, z=4)
        p.dots(px, py, 3.6, colour, z=5)
        sx, sy = project(*here, loss(*here))
        p.dots([sx], [sy], 4, INK, a=0.3, z=4, w=0)
        p.dot(bx, by, r, colour, z=7 + n / 10, w=2)

        left = 12 + 132 * n
        p.dot(left + 8, 65, 7, colour, w=0)
        p.text(left + 21, 65, label[lang], 21, colour, ha="left", bold=True)
        p.tex(left, 40, rf"\eta={num(eta, 1, lang, tex=True)}", 23, INK, ha="left")
        p.text(left, 15, {"pl": "błąd ", "en": "error "}[lang] + num(height, 2, lang), 20, INK, ha="left")


def live(t, lang):
    k, u = progress(t)
    path = walk(WALKS[1][0])
    error = (1 - u) * loss(*path[k]) + u * loss(*path[k + 1])
    return [({"pl": "krok", "en": "step"}[lang], f"{k + (u >= 1)} / {STEPS}", INK),
            ({"pl": "błąd przy dobrym kroku", "en": "error with the good step"}[lang], num(error, 2, lang), GREEN)]


def check():
    h = 1e-6
    for eta, *_ in WALKS:  # the same walks with a numerical gradient instead of the formula
        w = np.array(START)
        for k in range(STEPS):
            slope = [(loss(w[0] + h, w[1]) - loss(w[0] - h, w[1])) / (2 * h),
                     (loss(w[0], w[1] + h) - loss(w[0], w[1] - h)) / (2 * h)]
            w = w - eta * np.array(slope)
            assert np.allclose(w, walk(eta)[k + 1], atol=1e-5)
        assert np.isclose(walk(eta)[-1, 0], START[0] * (1 - eta * FLAT) ** STEPS)  # closed form along the valley
    small, good, big = (walk(eta) for eta, *_ in WALKS)
    assert loss(*good[-1]) < 0.005 < 0.3 < min(loss(*small[-1]), loss(*big[-1]))
    wall = np.sqrt((WALKS[2][0] / 2) ** 2 - 1)  # where eta * slope = 2w: the ball jumps to the mirror point for ever
    assert np.allclose(np.abs(big[-2:, 1]), wall, atol=0.01) and big[-1, 1] * big[-2, 1] < 0
    a, b, c, d = np.moveaxis(surface()[1], 1, 0)  # no quad is turned over, so no wall hides the valley
    turn = np.cross(np.pad(c - a, ((0, 0), (0, 1))), np.pad(d - b, ((0, 0), (0, 1))))[:, 2]
    assert (turn > 0).all()
    w = 4.0
    for expected in (2, 1, 0.5):  # the exercise
        w -= 0.25 * 2 * w
        assert w == expected
