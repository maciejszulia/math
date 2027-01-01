"""Neural network: a small net bends its border until it separates two spirals."""
import functools

import numpy as np

from engine import BLUE, GRAY, GREEN, INK, ORANGE, PINK, WHITE, num, span, tint

TEX = r"\mathbf{y}=\sigma(W\mathbf{x}+\mathbf{b})"
COLORS = {"W": PINK, r"\mathbf{b}": GREEN}
SYMBOLS = [
    (r"\mathbf{x}", INK, {"pl": "to, co wchodzi do warstwy", "en": "what enters a layer"}),
    ("W", PINK, {"pl": "wagi, czyli siła połączeń", "en": "weights: strength of the links"}),
    (r"\mathbf{b}", GREEN, {"pl": "przesunięcia, po jednym na neuron", "en": "shifts, one for each neuron"}),
    (r"\sigma", INK, {"pl": "funkcja, która wygina", "en": "the function that bends"}),
    (r"\mathbf{y}", INK, {"pl": "wynik warstwy", "en": "result of the layer"}),
]
TEXT = {
    "pl": {
        "title": "Sieć neuronowa",
        "claim": "Uczy się wyginać granicę między grupami.",
        "hook": "Ta mała sieć uczy się rozdzielić dwie spirale",
        "see": "Tło to odpowiedź sieci dla każdego miejsca. W czasie nauki granica układa się między spiralami. Grubsza "
               "linia to silniejsze połączenie.",
        "uses": ["rozpoznawanie zdjęć i mowy", "tłumaczenie tekstów", "wykrywanie awarii maszyn"],
        "more": r"Wyobraź sobie radę, w której każdy słucha wszystkich głosów, ale jednym ufa bardziej niż innym. "
                r"Neuron robi to samo z liczbami. Bierze wejście $\mathbf{x}$, mnoży je przez wagi $W$ i dodaje "
                r"przesunięcie $\mathbf{b}$. Potem funkcja $\sigma$ wygina wynik; bez niej każda liczba warstw dałaby "
                r"tylko prostą granicę. Wynik $\mathbf{y}$ jest wejściem następnej warstwy. Nauka to zmienianie $W$ "
                r"i $\mathbf{b}$ małymi krokami tak, żeby błąd malał. Na rysunku uczy się prawdziwa sieć o dwóch "
                r"warstwach po osiem neuronów i z jednym neuronem na końcu, na przykładzie dwóch spiral. Trafienia liczymy na tych samych punktach, "
                r"na których się uczyła; w praktyce sprawdza się sieć na nowych danych.",
        "task": r"Policz $\mathbf{y}$ dla $\mathbf{x}=(1,2)$. Pierwszy neuron ma wagi $(2,-1)$ i przesunięcie $1$, "
                r"drugi wagi $(-1,1)$ i przesunięcie $-3$. Funkcja $\sigma$ zostawia liczby dodatnie, a ujemne "
                r"zamienia na $0$.",
        "answer": r"Pierwszy neuron: $2\cdot1+(-1)\cdot2+1=1$, a $\sigma(1)=1$. Drugi: $(-1)\cdot1+1\cdot2-3=-2$, "
                  r"a $\sigma(-2)=0$. Zatem $\mathbf{y}=(1,0)$.",
    },
    "en": {
        "title": "Neural network",
        "claim": "It learns to bend a border between groups.",
        "hook": "This small network learns to separate two spirals",
        "see": "The background is the answer of the network for every place. During learning the border settles between "
               "the spirals. A thicker line is a stronger link.",
        "uses": ["recognising photos and speech", "translating texts", "detecting machine faults"],
        "more": r"Imagine a council where everyone hears all the voices but trusts some more than others. A neuron does "
                r"the same with numbers. It takes the input $\mathbf{x}$, multiplies it by the weights $W$ and adds the "
                r"shift $\mathbf{b}$. Then the function $\sigma$ bends the result; without it, any number of layers "
                r"would give only a straight border. The result $\mathbf{y}$ is the input of the next layer. Learning "
                r"means changing $W$ and $\mathbf{b}$ in small steps so that the error falls. The picture shows a real "
                r"network with two layers of eight neurons and one neuron at the end, learning on an example of two spirals. We count the right "
                r"answers on the same points it learned from; in practice a network is tested on new data.",
        "task": r"Find $\mathbf{y}$ for $\mathbf{x}=(1,2)$. The first neuron has the weights $(2,-1)$ and the shift "
                r"$1$, the second the weights $(-1,1)$ and the shift $-3$. The function $\sigma$ keeps positive numbers "
                r"and turns negative ones into $0$.",
        "answer": r"First neuron: $2\cdot1+(-1)\cdot2+1=1$ and $\sigma(1)=1$. Second: $(-1)\cdot1+1\cdot2-3=-2$ and "
                  r"$\sigma(-2)=0$. So $\mathbf{y}=(1,0)$.",
    },
}
PERIODIC = False
STILL = 0.85  # step 400, the end of learning

SIZES = (2, 8, 8, 1)
FINAL = 400
SNAPSHOTS = np.unique(np.round(FINAL * np.linspace(0, 1, 120) ** 1.7)).astype(int)  # dense at the start


@functools.cache
def spirals(count=90, seed=3):
    """Two spirals turned by half a circle against each other; label 1 is orange."""
    rng = np.random.default_rng(seed)
    r = np.sqrt(np.linspace(0.02, 1, count))
    points = []
    for start in (0, np.pi):
        angle = start + 1.6 * 2 * np.pi * r
        points.append(np.stack([r * np.cos(angle), r * np.sin(angle)], -1) + rng.normal(0, 0.012, (count, 2)))
    return np.concatenate(points), np.repeat([0.0, 1.0], count)


def forward(weights, x):
    """Outputs of every layer; each layer is sigma(W x + b)."""
    layers = [x]
    for i in range(0, len(weights), 2):
        z = layers[-1] @ weights[i] + weights[i + 1]
        layers.append(np.tanh(z) if i < len(weights) - 2 else 1 / (1 + np.exp(-z)))
    return layers


def error(weights, x, label):
    out = np.clip(forward(weights, x)[-1][:, 0], 1e-12, 1 - 1e-12)
    return -np.mean(label * np.log(out) + (1 - label) * np.log(1 - out))


def backward(weights, x, label):
    """Gradient of the error by backpropagation."""
    layers = forward(weights, x)
    delta = (layers[-1] - label[:, None]) / len(x)
    grads = [None] * len(weights)
    for i in range(len(weights) - 2, -1, -2):
        below = layers[i // 2]
        grads[i], grads[i + 1] = below.T @ delta, delta.sum(0)
        delta = delta @ weights[i].T * (1 - below ** 2)
    return grads


def first_weights(seed):
    rng = np.random.default_rng(seed)
    weights = []
    for a, b in zip(SIZES, SIZES[1:]):
        weights += [rng.normal(0, 1, (a, b)) * (1.5 if a == 2 else 1 / np.sqrt(a)), rng.normal(0, 0.3, b)]
    return weights


@functools.cache
def train(seed=9, rate=0.02):
    """Weights at every snapshot of a full-batch training with Adam (half a second)."""
    x, label = spirals()
    weights = first_weights(seed)
    mean, power = [np.zeros_like(w) for w in weights], [np.zeros_like(w) for w in weights]
    kept = []
    for step in range(FINAL + 1):
        if step in SNAPSHOTS:
            kept.append([w.copy() for w in weights])
        for i, g in enumerate(backward(weights, x, label)):
            mean[i] = 0.9 * mean[i] + 0.1 * g
            power[i] = 0.999 * power[i] + 0.001 * g * g
            weights[i] = weights[i] - rate * mean[i] / (1 - 0.9 ** (step + 1)) / (
                np.sqrt(power[i] / (1 - 0.999 ** (step + 1))) + 1e-8)
    return kept


def right(weights):
    """Share of points on the right side of the border."""
    x, label = spirals()
    return float(np.mean((forward(weights, x)[-1][:, 0] > 0.5) == (label > 0.5)))


LEFT, BOTTOM, SIDE, REACH = 10, 12, 276, 1.08  # the square with the spirals; it shows -REACH..REACH


def moment(t):
    """Learning step (a real number) and weights at time t, blended between two neighbouring snapshots."""
    kept = train()
    s = np.clip((t - 0.05) / 0.75, 0, 1) * (len(kept) - 1)
    k = min(int(s), len(kept) - 2)
    u = s - k
    return (1 - u) * SNAPSHOTS[k] + u * SNAPSHOTS[k + 1], [(1 - u) * a + u * b for a, b in zip(kept[k], kept[k + 1])]


@functools.cache
def places(n=90):
    axis = np.linspace(-REACH, REACH, n)
    gx, gy = np.meshgrid(axis, axis)
    return np.stack([gx.ravel(), gy.ravel()], -1)


def draw(p, t, lang):
    step, weights = moment(t)
    field = forward(weights, places())[-1].reshape(90, 90)
    sure = np.abs(2 * field - 1)[..., None] ** 0.8 * 0.42
    colour = np.where(field[..., None] > 0.5, tint(ORANGE, 1), tint(BLUE, 1))
    p.image((1 - sure * (1 - colour))[::-1], LEFT, BOTTOM, SIDE, SIDE)
    axis = np.linspace(0, SIDE, 90)
    p.add(p.ax.contour(LEFT + axis, BOTTOM + axis, field, [0.5], colors=[INK], linewidths=2.2 * p.k, zorder=3))
    x, label = spirals()
    px, py = (LEFT + (x[:, 0] + REACH) / (2 * REACH) * SIDE, BOTTOM + (x[:, 1] + REACH) / (2 * REACH) * SIDE)
    for group, face, edge in ((label == 0, BLUE, WHITE), (label == 1, WHITE, ORANGE)):  # full and hollow points
        p.dots(px[group], py[group], 3.9, face, edge=edge, w=1 if edge == WHITE else 2.2)

    columns = [(306 + 27 * i, 228 + 15.5 * (np.arange(n) - (n - 1) / 2)) for i, n in enumerate(SIZES)]
    links, width = [], []
    for i in range(3):
        (x0, y0), (x1, y1) = columns[i], columns[i + 1]
        links += [((x0, a), (x1, b)) for a in y0 for b in y1]
        width += list(np.abs(weights[2 * i]).ravel())
    p.lines(links, PINK, 0.3 + 0.75 * np.array(width), 0.55)
    for i, (x0, ys) in enumerate(columns):
        p.dots(np.full(len(ys), x0), ys, 5, GREEN if i else INK, z=5)
    p.text(298, 147, {"pl": "krok", "en": "step"}[lang], 20, GRAY, ha="left")
    p.text(298, 108, f"{step:.0f}", 32, INK, ha="left", bold=True)
    p.text(298, 71, {"pl": "trafione", "en": "correct"}[lang], 20, GRAY, ha="left")
    p.text(298, 32, percent(weights, lang), 32, INK, ha="left", bold=True)


def percent(weights, lang):
    return num(np.floor(100 * right(weights)), 0, lang) + {"pl": " %", "en": "%"}[lang]


def live(t, lang):
    step, weights = moment(t)
    return [({"pl": "krok nauki", "en": "learning step"}[lang], f"{step:.0f}", INK),
            ({"pl": "trafione punkty", "en": "points on the right side"}[lang], percent(weights, lang), INK)]


def check():
    x, label = spirals()
    rng = np.random.default_rng(0)
    for weights in (first_weights(4), train()[40]):  # backpropagation against difference quotients
        grads = backward(weights, x, label)
        for _ in range(40):
            i = rng.integers(len(weights))
            j = tuple(rng.integers(n) for n in weights[i].shape)
            up, down = ([w.copy() for w in weights] for _ in range(2))
            up[i][j] += 1e-5
            down[i][j] -= 1e-5
            assert abs((error(up, x, label) - error(down, x, label)) / 2e-5 - grads[i][j]) < 1e-7
    last, hits = train()[-1], 0
    for point, want in zip(x, label):  # the final score again, neuron by neuron
        signal = list(point)
        for i in (0, 2, 4):
            sums = [sum(s * w for s, w in zip(signal, last[i][:, n])) + last[i + 1][n] for n in range(SIZES[i // 2 + 1])]
            signal = [np.tanh(z) for z in sums] if i < 4 else sums
        hits += (signal[0] > 0) == (want == 1)
    assert hits / len(x) == right(last) == 1.0 and right(train()[0]) < 0.7
    z = np.array([[2, -1], [-1, 1]]) @ [1, 2] + [1, -3]  # the exercise
    assert list(np.maximum(z, 0)) == [1, 0]
