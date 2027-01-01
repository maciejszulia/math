"""Attention: every word asks all words "how well do you fit me?" and takes from each as much as the answer says."""
import functools

import numpy as np

from cards.ai.words import name, vector
from engine import BLUE, GRAY, GREEN, INK, ORANGE, WHITE, ease, num, tint

TEX = r"\mathrm{softmax}\!\left(\frac{QK^{T}}{\sqrt{d}}\right)V"
COLORS = {r"Q": BLUE, r"K^{T}": ORANGE, r"V": GREEN}
SYMBOLS = [
    (r"Q", BLUE, {"pl": "słowo, które pyta", "en": "the word that asks"}),
    (r"K", ORANGE, {"pl": "słowa, które odpowiadają", "en": "the words that answer"}),
    (r"V", GREEN, {"pl": "treść, którą pytający zbiera", "en": "the content the asker collects"}),
    (r"d", INK, {"pl": "ile liczb ma wektor (1024)", "en": "numbers in a vector (1024)"}),
]
TEXT = {
    "pl": {
        "title": "Uwaga (attention)",
        "claim": "Każde słowo pyta: kto do mnie pasuje?",
        "hook": "Tak model językowy wybiera, których słów słuchać",
        "see": "Słowo u góry pyta wszystkie sześć, także siebie. Im szersze pasmo, tym więcej treści płynie. "
               "Cały wiersz daje 100 %, a procenty są zaokrąglone. To uproszczenie: bez uczonych macierzy.",
        "uses": ["modele językowe i czaty", "tłumaczenie tekstów", "opisywanie obrazów"],
        "more": r"Na zebraniu pytasz wszystkich o radę, ale najwięcej bierzesz od osoby, która zna się na Twojej "
                r"sprawie. Uwaga działa tak samo. Pytające słowo $Q$ liczy iloczyn skalarny z każdym słowem $K$, "
                r"czyli mierzy, jak bardzo do siebie pasują. Dzielenie przez $\sqrt{d}$ trzyma te wyniki w "
                r"rozsądnych granicach. Softmax zamienia je na wagi, które razem dają $100\,\%$. Na końcu słowo "
                r"zbiera treści $V$: od każdego tyle, ile wynosi waga. Rysunek upraszcza rzecz: wektory są "
                r"prawdziwe, ale każde słowo pyta własnym wektorem, a w modelu $Q$, $K$ i $V$ powstają przez trzy "
                r"uczone macierze. Skalę wybraliśmy sami: każdy wektor ma tu długość $12$, a $\sqrt{1024}=32$. "
                r"Przy długości $1$ wszystkie wagi wyszłyby prawie równe. Wektory policzono dla słów angielskich "
                r"(mother, dog, six), a polskie podpisy to tłumaczenia.",
        "task": r"Słowo pyta dwa słowa. Po funkcji wykładniczej wyniki to $3$ i $1$, a treści to $V_1=10$ i $V_2=2$. "
                r"Policz wagi i to, co słowo zbierze.",
        "answer": r"Suma wyników to $3+1=4$, więc wagi to $\frac{3}{4}$ i $\frac{1}{4}$. Słowo zbiera "
                  r"$\frac{3}{4}\cdot10+\frac{1}{4}\cdot2=7{,}5+0{,}5=8$.",
    },
    "en": {
        "title": "Attention",
        "claim": "Every word asks: who fits me?",
        "hook": "This is how a language model picks the words it listens to",
        "see": "The word at the top asks all six, itself included. The wider the band, the more content flows. "
               "A whole row gives 100%; the percentages are rounded. This is simplified: no learned matrices.",
        "uses": ["language models and chats", "translating texts", "describing images"],
        "more": r"In a meeting you ask everybody for advice, but you take most from the person who knows your "
                r"problem. Attention works the same way. The asking word $Q$ takes the dot product with every word "
                r"$K$, so it measures how well they fit. Dividing by $\sqrt{d}$ keeps the results in a reasonable "
                r"range. Softmax turns them into weights that add up to $100\,\%$. At the end the word collects the "
                r"contents $V$: from each word as much as its weight says. The picture is simplified: the vectors "
                r"are real, but every word asks with its own vector, while in a model $Q$, $K$ and $V$ come from "
                r"three learned matrices. We chose the scale ourselves: every vector here has length $12$, and "
                r"$\sqrt{1024}=32$. With length $1$ all the weights would be almost equal. The vectors belong to "
                r"English words; the Polish version of this card shows translations.",
        "task": r"A word asks two words. After the exponential function the results are $3$ and $1$, and the "
                r"contents are $V_1=10$ and $V_2=2$. Find the weights and what the word collects.",
        "answer": r"The results add up to $3+1=4$, so the weights are $\frac{3}{4}$ and $\frac{1}{4}$. The word "
                  r"collects $\frac{3}{4}\cdot10+\frac{1}{4}\cdot2=7.5+0.5=8$.",
    },
}
PERIODIC = True
STILL = 0.06  # "mother" asks

ASK = ["mother", "father", "dog", "cat", "five", "six"]
LENGTH = 12.0  # chosen scale: every vector gets this length
NUDGE = {"mother": -6, "father": 3}  # the two widest neighbours
LEFT, CELL_W, TOP, CELL_H = 70.0, 54.0, 168.0, 26.6  # the map of weights
MIDDLE, LOW, HIGH = 232.0, 193.0, 264.0  # the bands run from the answering words (LOW) up to the asking word (HIGH)
BAND = 100.0  # width of all bands together: one unit is one per cent
KEYS_Y = 181.0


@functools.cache
def weights():
    """softmax(Q K^T / sqrt(d)) with Q = K = the word vectors at the chosen length."""
    q = np.array([vector(w) for w in ASK])
    q *= LENGTH / np.linalg.norm(q, axis=1, keepdims=True)
    score = np.exp(q @ q.T / np.sqrt(q.shape[1]))
    return score / score.sum(1, keepdims=True)


def state(t):
    """Index of the asking word, the next one, and the progress of the change."""
    step = (t % 1) * len(ASK)
    i = int(step)
    return i, (i + 1) % len(ASK), float(ease((step - i - 0.75) / 0.25))


def column(j):
    return LEFT + CELL_W * (j + 0.5)


def draw(p, t, lang):
    table = weights()
    one, two, u = state(t)
    now = (1 - u) * table[one] + u * table[two]
    shown = [(one, 1 - ease(2 * u)), (two, ease(2 * u - 1))]

    rise = np.linspace(0, 1, 25)
    height, bend = LOW + (HIGH - LOW) * rise, ease(rise)
    slots = MIDDLE + BAND * (np.cumsum(now) - now / 2 - 0.5)  # the bands stand side by side under the asking word
    flow = (np.arange(3)[:, None] / 3 + t * 12) % 1  # content moves up to the asking word
    bands, spots = [], []
    for j, w in enumerate(now):
        path = column(j) + (slots[j] - column(j)) * bend
        half = BAND * w / 2
        bands.append(np.r_[np.c_[path - half, height], np.c_[path + half, height][::-1]])
        spots += [(column(j) + (slots[j] - column(j)) * ease(s), LOW + (HIGH - LOW) * s, 9 * np.sqrt(w), np.sin(np.pi * s))
                  for s in flow[:, 0]]
        p.text(column(j) + NUDGE.get(ASK[j], 0), KEYS_Y, name(ASK[j], lang), 18, ORANGE)
    p.polys(bands, tint(GREEN, 0.35), edge=WHITE, w=1)
    x, y, size, fade = np.array(spots).T
    p.dots(x, y, size, GREEN, fade, w=0)
    for i, a in shown:
        if a > 0.02:
            p.text(MIDDLE, 280, name(ASK[i], lang), 26, BLUE, bold=True, a=a)
    p.tex(12, 280, r"Q", 26, BLUE, ha="left")
    p.tex(12, 226, r"V", 26, GREEN, ha="left")
    p.tex(12, KEYS_Y, r"K", 26, ORANGE, ha="left")

    for i, row in enumerate(table):
        y = TOP - CELL_H * (i + 1)
        cells = [[(a + 1, y + 1), (a + CELL_W - 1, y + 1), (a + CELL_W - 1, y + CELL_H - 1), (a + 1, y + CELL_H - 1)]
                 for a in LEFT + CELL_W * np.arange(len(ASK))]
        p.polys(cells, [tint(GREEN, min(1, w / 0.6)) for w in row])
        active = dict(shown).get(i, 0)
        p.text(LEFT - 6, y + CELL_H / 2, name(ASK[i], lang), 18, BLUE if active > 0.5 else GRAY, ha="right")
        if active > 0.02:
            for j, w in enumerate(row):
                p.text(column(j), y + CELL_H / 2, num(100 * w, 0, lang) + {"pl": " %", "en": "%"}[lang], 18,
                       WHITE if w > 0.3 else INK, a=active, halo=0)
    y = TOP - CELL_H * ((1 - u) * one + u * two + 1)
    p.rect(LEFT, y, CELL_W * 6, CELL_H, "none", edge=BLUE, lw=3, z=7)


def live(t, lang):
    one, two, u = state(t)
    i = one if u < 0.5 else two
    rest = weights()[i].copy()
    rest[i] = 0
    j = int(rest.argmax())
    return [({"pl": "pyta słowo", "en": "the asking word"}[lang], name(ASK[i], lang), BLUE),
            ({"pl": "z innych najwięcej daje", "en": "takes most from"}[lang],
             f"{name(ASK[j], lang)} {num(100 * rest[j], 0, lang)}{ {'pl': ' %', 'en': '%'}[lang]}", GREEN)]


def check():
    table = weights()
    for i, a in enumerate(ASK):  # the same weights from distances alone: q.k = L^2 - |q - k|^2 / 2
        far = [sum((LENGTH * x / np.linalg.norm(vector(a)) - LENGTH * y / np.linalg.norm(vector(b))) ** 2
                   for x, y in zip(vector(a), vector(b))) for b in ASK]
        score = np.exp(-np.array(far) / 2 / 32)
        assert np.allclose(score / score.sum(), table[i])
        assert list(np.argsort(-table[i])[:2]) == [i, i ^ 1]  # itself first, then its partner in meaning
    flat = np.exp(np.array([[1, 0]]) / 32)  # with length 1 the results differ by less than 1/32
    assert flat.max() / flat.min() < 1.04
    assert 0.75 * 10 + 0.25 * 2 == 8
