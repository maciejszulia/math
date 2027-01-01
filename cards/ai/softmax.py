"""Softmax: real similarities become chances that sum to one, and the temperature decides how bold they are."""
from decimal import Decimal

import numpy as np

from cards.ai.words import cosine, name
from engine import BLUE, GRAY, GREEN, INK, LINE, ORANGE, PINK, num, span, tint

TEX = r"p_i=\frac{e^{z_i/T}}{{\sum}_{j}\,e^{z_j/T}}"
COLORS = {"p_i": ORANGE, "z_i": BLUE, "z_j": BLUE, "T": PINK, r"\sum": GREEN}
SYMBOLS = [
    ("z_i", BLUE, {"pl": "liczba na wejściu, tu podobieństwo słowa", "en": "number that goes in, here a similarity"}),
    ("T", PINK, {"pl": "temperatura", "en": "temperature"}),
    (r"\sum", GREEN, {"pl": "suma po wszystkich słowach", "en": "sum over all the words"}),
    ("p_i", ORANGE, {"pl": "szansa słowa", "en": "chance of the word"}),
    ("e", INK, {"pl": "stała liczba, ok. 2,718", "en": "a fixed number, about 2.718"}),
]
TEXT = {
    "pl": {
        "title": "Softmax",
        "claim": "Zamienia liczby na szanse.",
        "hook": "Jedno pokrętło decyduje, jak pewna siebie jest AI",
        "see": "Liczby z stoją w miejscu: mówią, jak blisko słowa „pies” leży każde słowo w prawdziwym modelu mowy. "
               "Zmienia się tylko temperatura T, a z nią szanse. Pasek na dole ma zawsze 100 %.",
        "uses": ["wybór następnego słowa w czacie", "rozpoznawanie, co jest na zdjęciu", "uwaga w modelach językowych"],
        "more": r"Sędziowie dają punkty, a Ty chcesz wiedzieć, jaką szansę dać każdemu zawodnikowi. Softmax robi to w "
                r"dwóch krokach. Najpierw liczy $e^{z_i/T}$: $z_i$ to punkty, $e\approx2{,}718$ to stała liczba, a "
                r"wynik jest zawsze większy od zera i rośnie razem z punktami. Potem dzieli każdy wynik przez "
                r"sumę wszystkich, którą oznacza $\sum_j$. Dlatego szanse $p_i$ dają razem $1$, czyli 100 %. $T$ to "
                r"temperatura: mała powiększa różnice i prawie całą szansę dostaje faworyt, a duża je ściera. Na rysunku "
                r"$z_i$ to prawdziwe podobieństwa słów z modelu mowy, ale sam podział szans jest na przykładzie: ten "
                r"model nie wybiera tu następnego słowa w zdaniu. Podobieństwa policzono dla słów angielskich (dog, cat, "
                r"horse i dalej), a polskie podpisy to tłumaczenia.",
        "task": r"Dwa słowa mają $z_1=1$ i $z_2=0$, a $T=1$. Policz obie szanse. Przyjmij $e\approx2{,}7$ i pamiętaj, "
                r"że $e^0=1$.",
        "answer": r"Liczniki to $e^{1}\approx2{,}7$ i $e^{0}=1$. Ich suma to $3{,}7$. Zatem "
                  r"$p_1\approx\frac{2{,}7}{3{,}7}\approx0{,}73$ i $p_2\approx\frac{1}{3{,}7}\approx0{,}27$. Razem "
                  r"$0{,}73+0{,}27=1$.",
    },
    "en": {
        "title": "Softmax",
        "claim": "It turns any numbers into chances.",
        "hook": "One dial decides how sure of itself an AI is",
        "see": "The numbers z stand still: they tell how close each word is to “dog” in a real speech model. Only the "
               "temperature T changes, and the chances follow. The strip at the bottom is always 100%.",
        "uses": ["choosing the next word in a chat", "telling what a photo shows", "attention in language models"],
        "more": r"Judges give points and you want to know what chance to give each player. Softmax does it in two steps. "
                r"First it computes $e^{z_i/T}$: $z_i$ are the points, $e\approx2.718$ is a fixed number, and "
                r"the result is always above zero and grows with the points. Then it divides each result by the sum of "
                r"all of them, written $\sum_j$. That is why the chances $p_i$ add up to $1$, or 100%. $T$ is the "
                r"temperature: a small one magnifies the differences and the favourite takes almost everything, a large "
                r"one wipes them out. In the picture $z_i$ are real word similarities from a speech model, but sharing "
                r"out chances among these words is only an example: the model is not choosing the next word here. The "
                r"similarities were computed for English words (dog, cat, horse and so on); the labels in the Polish version "
                r"are translations.",
        "task": r"Two words have $z_1=1$ and $z_2=0$, and $T=1$. Find both chances. Take $e\approx2.7$ and remember "
                r"that $e^0=1$.",
        "answer": r"The tops are $e^{1}\approx2.7$ and $e^{0}=1$. Their sum is $3.7$. So "
                  r"$p_1\approx\frac{2.7}{3.7}\approx0.73$ and $p_2\approx\frac{1}{3.7}\approx0.27$. Together "
                  r"$0.73+0.27=1$.",
    },
}
PERIODIC = True
STILL = 0.228  # T = 0.1, the shares differ clearly

WORDS = ["cat", "fish", "horse", "cow", "Paris", "Rome"]
Z = np.array([cosine("dog", w) for w in WORDS])
COLD, HOT = 0.01, 3.0
SHADE = [tint(ORANGE, s) for s in np.linspace(1, 0.34, len(WORDS))]  # one shade per word, in both places
TOP, ROW, LEFT, FULL = 224, 27, 142, 126  # rows of the table; left edge and length of a 100 % bar
TUBE, LOW, HIGH = 342, 72, 246  # the thermometer
# Headlines and the moments they start; the last one runs on through the start of the loop.
HEADLINES = [(-0.12, "Małe T: prawie pewny wybór", "Low T: an almost sure pick"),
             (0.13, "T rośnie: faworyt traci", "T rises: the favourite loses"),
             (0.37, "Duże T: prawie po równo", "High T: almost equal shares"),
             (0.61, "T spada: faworyt zyskuje", "T falls: the favourite gains"),
             (0.88, "Małe T: prawie pewny wybór", "Low T: an almost sure pick")]


def softmax(z, temperature):
    top = np.exp(np.asarray(z) / temperature)
    return top / top.sum()


def heat(t):
    """Position on the thermometer, 0 cold to 1 hot; the scale is logarithmic."""
    return float(span(t, 0.08, 0.42) - span(t, 0.56, 0.92))


def temperature(t):
    return COLD * (HOT / COLD) ** heat(t)


def percent(x, lang):
    value = "<1" if 0 < x < 0.005 else num(100 * x, 0, lang)  # a chance from softmax is never zero
    return value + (" %" if lang == "pl" else "%")


def box(x, y, w, h):
    return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]


def draw(p, t, lang):
    pl, h, warm = lang == "pl", heat(t), temperature(t)
    chance = softmax(Z, warm)

    # one sentence about the temperature; exactly one is on at any moment
    start, polish, english = [line for line in HEADLINES if t >= line[0]][-1]
    p.text(12, 282, polish if pl else english, 19, INK, ha="left", bold=True,
           a=0.5 + 0.5 * float(span(t, start, start + 0.01)), halo=0)

    # the table: word, similarity, chance
    p.text(12, 253, "z: bliskość do „pies”" if pl else "z: closeness to “dog”", 18, BLUE, ha="left", halo=0)
    p.text(318, 253, "p: szansa" if pl else "p: chance", 18, ORANGE, ha="right", halo=0)
    p.polys([box(LEFT, y - 10, FULL, 20) for y in TOP - ROW * np.arange(len(WORDS))], tint(LINE, 0.35), z=1)
    p.polys([box(LEFT, y - 10, max(FULL * c, 0.8), 20) for y, c in zip(TOP - ROW * np.arange(len(WORDS)), chance)], SHADE)
    for i, word in enumerate(WORDS):
        y = TOP - ROW * i
        p.text(12, y, name(word, lang), 20, INK, ha="left", halo=0)
        p.text(132, y, num(Z[i], 2, lang), 20, BLUE, ha="right", halo=0)
        p.text(318, y, percent(chance[i], lang), 20, INK, ha="right", halo=0)
    p.line([LEFT, LEFT], [TOP - 5 * ROW - 13, TOP + 13], GRAY, 1.5)

    # all the chances glued together
    x0, length = 12, 306
    edges = x0 + length * np.concatenate([[0], np.cumsum(chance)])
    p.polys([box(a, 38, b - a, 26) for a, b in zip(edges, edges[1:])], SHADE, edge="white", w=1)
    p.line([x0, x0, x0 + length, x0 + length], [37, 31, 31, 37], GREEN, 2.5)
    p.text(x0 + length / 2, 16, f"razem zawsze {percent(chance.sum(), lang)}" if pl else
           f"together always {percent(chance.sum(), lang)}", 20, GREEN, bold=True, halo=0)

    # the thermometer
    level = LOW + (HIGH - LOW) * h
    p.line([TUBE, TUBE], [LOW - 20, HIGH + 6], GRAY, 21)
    p.line([TUBE, TUBE], [LOW - 20, HIGH + 6], "white", 17)
    p.dot(TUBE, LOW - 24, 18, PINK, edge=GRAY, w=2)
    p.line([TUBE, TUBE], [LOW - 20, level], PINK, 10, z=7)
    for mark in (0.01, 0.1, 1):
        y = LOW + (HIGH - LOW) * np.log(mark / COLD) / np.log(HOT / COLD)
        p.line([TUBE + 11, TUBE + 17], [y, y], GRAY, 1.8)
        p.text(TUBE + 20, y, num(mark, {0.01: 2, 0.1: 1, 1: 0}[mark], lang), 18, GRAY, ha="left", halo=0)
    p.tex(391, 282, rf"T={num(warm, 2, lang, tex=True)}", 25, INK, {"T": PINK}, ha="right")


def live(t, lang):
    warm = temperature(t)
    return [({"pl": "temperatura T", "en": "temperature T"}[lang], num(warm, 2, lang), PINK),
            ({"pl": f"szansa słowa „{name('cat', lang)}”", "en": f"chance of “{name('cat', lang)}”"}[lang],
             percent(softmax(Z, warm)[0], lang), ORANGE)]


def check():
    for t in np.linspace(0, 1, 41):
        warm = temperature(t)
        p = softmax(Z, warm)
        assert abs(p.sum() - 1) < 1e-12
        assert list(np.argsort(-p)) == list(np.argsort(-Z)) == list(range(len(Z)))  # the order never changes
        shifted = (Z - Z.max()) / warm  # second way: subtract the maximum and stay in logarithms
        assert np.allclose(np.log(p), shifted - np.logaddexp.reduce(shifted), atol=1e-10)
        exact = [(Decimal(float(z)) / Decimal(warm)).exp() for z in Z]  # third way: 28-digit decimals
        assert np.allclose(p, [float(x / sum(exact)) for x in exact], atol=1e-12)
    assert softmax(Z, COLD)[0] > 0.99 and np.ptp(softmax(Z, HOT)) < 0.04  # the two ends shown to the reader
    assert np.allclose(softmax(Z, 0.001), np.eye(len(Z))[0], atol=1e-12)  # limit T -> 0
    assert np.allclose(softmax(Z, 1e9), 1 / len(Z), atol=1e-9)  # limit T -> infinity
    assert abs(softmax([1, 0], 1)[0] - 0.73) < 0.005 and abs(2.7 / 3.7 - 0.73) < 0.005
