"""Transformer: sixteen numbers of a word climb six identical blocks and the guess of the next word changes until the top."""
import functools
from pathlib import Path

import numpy as np

from engine import BLUE, GRAY, GREEN, INK, LINE, ORANGE, PINK, WHITE, ease, num, span, tint

# x <- LayerNorm(x + Sublayer(x)), 6 layers, 8 heads, 512 numbers per word: https://arxiv.org/abs/1706.03762
TEX = r"x\leftarrow\mathrm{LayerNorm}(x+\mathrm{Sublayer}(x))"
COLORS = {"x": BLUE}
SYMBOLS = [
    (r"x", BLUE, {"pl": "liczby jednego słowa", "en": "the numbers of one word"}),
    (r"\mathrm{Sublayer}", INK, {"pl": "uwaga albo mała sieć", "en": "attention or a small network"}),
    (r"+", INK, {"pl": "nowe dodaje się do starego", "en": "the new is added to the old"}),
    (r"\mathrm{LayerNorm}", INK, {"pl": "wyrównuje skalę liczb", "en": "evens out the scale"}),
]
TEXT = {
    "pl": {
        "title": "Transformer",
        "claim": "Ten sam klocek, ułożony sześć razy.",
        "hook": "Tak czat zgaduje następne słowo",
        "see": "Pasek to 16 liczb ostatniego słowa. Wjeżdża przez sześć takich samych klocków i zmienia kolory. "
               "Po prawej zmieniają się szanse następnego słowa.",
        "uses": ["czaty i asystenci", "tłumaczenie tekstów", "podpowiadanie kodu"],
        "more": r"W wieży z takich samych klocków każdy poprawia to, co dostał od niższego. Na początku każde słowo "
                r"dostaje liczby $x$ i znacznik miejsca. W każdym klocku są dwa podkroki $\mathrm{Sublayer}$: uwaga, "
                r"w której słowo zagląda do słów przed sobą (tak jest w modelach, które piszą tekst), oraz mała sieć "
                r"neuronowa. Po każdym podkroku wynik "
                r"dodaje się do starego $x$, a $\mathrm{LayerNorm}$ wyrównuje skalę liczb. Strzałka $\leftarrow$ "
                r"znaczy: wstaw nowe w miejsce starego. W pracy o transformerze klocków jest $6$, a każde słowo ma "
                r"$512$ liczb. Nasz model ma $16$ liczb na słowo, zna $17$ słów i uczył się na zdaniach z małej "
                r"gramatyki, więc to przykład, a nie czat. Słupki w trakcie drogi pokazują, co model powiedziałby, "
                r"gdyby skończył w tym miejscu; po drodze bywa, że się myli.",
        "task": r"Słowo ma dwie liczby: $x=(1,\,3)$, a podkrok daje $(2,\,-2)$. Dodaj je. Potem od obu liczb odejmij "
                r"ich średnią i podziel przez ich typową odległość od średniej. Co wyjdzie?",
        "answer": r"Suma to $(1+2,\;3-2)=(3,\,1)$. Średnia wynosi $2$, więc po odjęciu mamy $(1,\,-1)$. Obie liczby "
                  r"są o $1$ od średniej, więc dzielimy przez $1$ i zostaje $(1,\,-1)$.",
    },
    "en": {
        "title": "Transformer",
        "claim": "One block, stacked six times.",
        "hook": "This is how a chat guesses the next word",
        "see": "The strip is 16 numbers of the last word. It rides through six identical blocks and changes colours. "
               "On the right the chances of the next word change.",
        "uses": ["chats and assistants", "translating texts", "suggesting code"],
        "more": r"In a tower of identical blocks each one improves what it got from the block below. At the start every "
                r"word gets numbers $x$ and a mark of its place. Every block has two sublayers $\mathrm{Sublayer}$: "
                r"attention, where a word looks at the words before it (so it is in models that write text), and a small "
                r"neural network. After each one the "
                r"result is added to the old $x$, and $\mathrm{LayerNorm}$ evens out the scale of the numbers. The "
                r"arrow $\leftarrow$ means: put the new in place of the old. The transformer paper has $6$ blocks and "
                r"$512$ numbers per word. Our model has $16$ numbers per word, knows $17$ words and learned from the "
                r"sentences of a small grammar, so it is an example and not a chat. The bars on the way show what the "
                r"model would say if it stopped there; on the way it can be wrong.",
        "task": r"A word has two numbers, $x=(1,\,3)$, and a sublayer gives $(2,\,-2)$. Add them. Then subtract their "
                r"mean from both and divide by their typical distance from the mean. What comes out?",
        "answer": r"The sum is $(1+2,\;3-2)=(3,\,1)$. The mean is $2$, so after subtracting we have $(1,\,-1)$. Both "
                  r"numbers are $1$ away from the mean, so we divide by $1$ and $(1,\,-1)$ stays.",
    },
}
KID = {
    "pl": ("Jak komputer zgaduje następne słowo?",
           "Słowa wchodzą na dół wieży z sześciu klocków. W każdym klocku komputer patrzy na słowa i liczy. Na górze "
           "podaje, jakie słowo pasuje dalej. Po słowach „kot goni” ten komputer najczęściej wybiera „mysz”.",
           "Dokończ zdanie: „kot goni…”. Jakie słowo przyszło ci do głowy?"),
    "en": ("How does a computer guess the next word?",
           "Words enter at the bottom of a tower of six blocks. In every block the computer looks at the words and "
           "counts. At the top it says which word comes next. After “the cat chases” it mostly picks “mouse”.",
           "Finish the sentence: “the cat chases…”. Which word came to your mind?"),
}
PERIODIC = True
STILL = 0.43  # "cat chases": the top of the tower, the bar of the mouse is full

DATA = Path(__file__).resolve().parents[2] / "data" / "transformer.npz"
HEADS, BLOCKS = 2, 6
SENTENCES = (["<s>", "mały", "kot", "goni"], ["<s>", "mały", "pies", "goni"])
CANDIDATES = ("mysz", "ptaka", "kota", "piłkę")
ENGLISH = {"mały": "small", "kot": "cat", "pies": "dog", "goni": "chases", "mysz": "mouse", "ptaka": "bird",
           "kota": "cat", "piłkę": "ball"}


@functools.cache
def model():
    with np.load(DATA) as data:
        weights = {n: data[n].astype(float) for n in data.files if n != "vocab"}
        vocab = [str(w) for w in data["vocab"]]
    return weights, vocab


def softmax(x):
    e = np.exp(x - x.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


def norm(x, gain, bias):
    x = x - x.mean(-1, keepdims=True)
    return x / np.sqrt((x * x).mean(-1, keepdims=True) + 1e-5) * gain + bias


@functools.cache
def forward(sentence):
    """The vectors of all words before the first block and after each of the twelve sublayers."""
    p, vocab = model()
    n, d = len(sentence), p["embed"].shape[1]
    angle = np.arange(n)[:, None] / 10000.0 ** (np.arange(0, d, 2) / d)
    x = p["embed"][[vocab.index(w) for w in sentence]] + np.stack([np.sin(angle), np.cos(angle)], 2).reshape(n, d)
    states = [x]
    for b in range(BLOCKS):
        q, k, v = (np.swapaxes((x @ p[f"{m}{b}"]).reshape(n, HEADS, -1), 0, 1) for m in "qkv")
        score = q @ np.swapaxes(k, 1, 2) / np.sqrt(d // HEADS) + np.triu(np.full((n, n), -1e9), 1)
        seen = np.swapaxes(softmax(score) @ v, 0, 1).reshape(n, d)
        x = norm(x + seen @ p[f"o{b}"], p[f"gain1{b}"], p[f"bias1{b}"])
        states.append(x)
        inside = np.maximum(x @ p[f"up{b}"] + p[f"b_up{b}"], 0)
        x = norm(x + inside @ p[f"down{b}"] + p[f"b_down{b}"], p[f"gain2{b}"], p[f"bias2{b}"])
        states.append(x)
    return np.array(states)


@functools.cache
def climb(which):
    """For the last word of a sentence: 13 vectors and the chances of the four candidate words after each."""
    p, vocab = model()
    vectors = forward(tuple(SENTENCES[which]))[:, -1]
    chances = softmax(vectors @ p["out"])[:, [vocab.index(w) for w in CANDIDATES]]
    return vectors, chances


TOWER = (10.0, 188.0)  # left and right side of the blocks
FLOOR, STEP, TALL = 48.0, 37.0, 33.0


def height(level):
    """Middle of the strip after `level` sublayers: 0 is above the words, 12 the top of the last block."""
    if level == 0:
        return 46.0
    b, half = divmod(level - 1, 2)
    return FLOOR + STEP * b + (9.0 if half == 0 else 24.0)


def moment(t):
    """Which sentence, the level of the strip (0 to 12) and the opacity of what is about to leave."""
    u = (t % 1) * 2
    which = int(u)
    u -= which
    steps = np.clip((u - 0.06) / 0.66, 0, 1) * 12
    k = min(int(steps), 11)
    level = k + float(ease((steps - k) * 1.5))  # a short rest after every sublayer
    return which, level, float(span(u, 0.0, 0.04) * (1 - span(u, 0.94, 0.995)))


def between(table, level):
    k = min(int(level), len(table) - 2)
    return table[k] + (level - k) * (table[k + 1] - table[k])


SAY = {
    "pl": {"top": "sześć klocków", "next": "następne słowo?", "inside": "w każdym klocku:",
           "steps": ("uwaga: patrzy", "dodaj i wyrównaj", "mała sieć: liczy"), "percent": " %", "words": {}},
    "en": {"top": "six equal blocks", "next": "next word?", "inside": "in every block:",
           "steps": ("attention: looks", "add and even out", "small net: counts"), "percent": "%", "words": ENGLISH},
}


def draw(p, t, lang):
    say = SAY[lang]
    word = lambda w: say["words"].get(w, w)
    which, level, here = moment(t)
    vectors, chances = climb(which)
    now = between(vectors, level)
    left, right = TOWER
    for b in range(BLOCKS):  # the same block six times: attention below, the small network above
        y = FLOOR + STEP * b
        p.rect(left, y, right - left, 17, tint(PINK, 0.2), z=1)
        p.rect(left, y + 17, right - left, TALL - 17, tint(GREEN, 0.2), z=1)
        active = level > 0 and int(np.ceil(level - 1e-9)) in (2 * b + 1, 2 * b + 2)
        p.line([left, right, right, left, left], [y, y, y + TALL, y + TALL, y], INK if active else LINE,
               2.5 if active else 1.2, z=1.5)
    p.text((left + right) / 2, 278, say["top"], 19, INK, bold=True)

    # sixteen numbers of the last word: blue above zero, orange below, darker for larger
    y = float(between(np.array([height(k) for k in range(13)]), level))
    cell = 10.0
    for i, value in enumerate(now):
        x = (left + right) / 2 - 8 * cell + cell * i
        shade = tint(BLUE if value >= 0 else ORANGE, min(1.0, 0.12 + abs(value) / 2.2))
        p.rect(x, y - 7.5, cell, 15, shade, here, z=6, edge=WHITE, lw=0.8)
    p.line([19, 179, 179, 19, 19], [y - 8.5, y - 8.5, y + 8.5, y + 8.5, y - 8.5], INK, 2, here, z=6.5)

    # the sentence at the bottom; the word that differs between the two turns orange
    for i, w in enumerate(SENTENCES[which][1:]):
        x = (36, 101, 166)[i]
        p.rect(x - 31, 6, 62, 28, tint(ORANGE, 0.22) if i == 1 else tint(GRAY, 0.14), z=2,
               edge=ORANGE if i == 1 else GRAY, lw=2 if i == 1 else 1.2)
        p.text(x, 20, word(w), 19, INK, bold=i == 1, halo=0)

    # chances of the next word, as the model would say them at this floor
    p.text(202, 281, say["next"], 20, INK, ha="left", bold=True)
    row = between(chances, level)
    best = int(row.argmax())
    for i, (w, chance) in enumerate(zip(CANDIDATES, row)):
        y = 253 - 31 * i
        shown = chance * here
        p.text(202, y, word(w), 20, INK, ha="left", bold=i == best and level > 11, halo=0)
        p.rect(262, y - 9, 70, 18, tint(GRAY, 0.12), z=1)
        if shown > 0.005:
            p.rect(262, y - 9, 70 * shown, 18, BLUE if i == best else tint(BLUE, 0.4), z=2)
        p.text(392, y, num(100 * chance, 0, lang) + say["percent"], 19, INK if i == best else GRAY, ha="right", a=here,
               halo=0)

    # what happens inside a block; the step under way lights up
    p.text(202, 112, say["inside"], 19, GRAY, ha="left")
    part = 0 if level <= 0 else int(np.ceil(level - 1e-9))
    share = level - np.floor(level)
    doing = -1 if part == 0 or level >= 12 else (1 if share > 0.6 else (0 if part % 2 else 2))
    for i, (text, colour) in enumerate(zip(say["steps"], (PINK, INK, GREEN))):
        y = 84 - 31 * i
        lit = i == doing
        p.rect(202, y - 11, 11, 22, colour if lit else tint(colour, 0.35), z=2)
        p.text(220, y, text, 19, colour if lit else GRAY, ha="left", bold=lit, halo=0)


def live(t, lang):
    which, level, _ = moment(t)
    row = between(climb(which)[1], level)
    best = int(row.argmax())
    words = {"pl": ("po klockach", "najbardziej pasuje"), "en": ("blocks passed", "fits best")}[lang]
    name = SAY[lang]["words"].get(CANDIDATES[best], CANDIDATES[best])
    return [(words[0], f"{int(level) // 2} / {BLOCKS}", INK), (words[1], name, BLUE)]


def check():
    p, vocab = model()
    for which, sentence in enumerate(SENTENCES):
        # a second forward pass: one word, one head and one number at a time
        x = []
        for pos, w in enumerate(sentence):
            row = list(p["embed"][vocab.index(w)])
            for i in range(len(row)):
                angle = pos / 10000.0 ** ((i - i % 2) / len(row))
                row[i] += np.cos(angle) if i % 2 else np.sin(angle)
            x.append(np.array(row))
        d, small = len(x[0]), len(x[0]) // HEADS
        for b in range(BLOCKS):
            def even(v, n):
                mean = sum(v) / len(v)
                size = (sum((a - mean) ** 2 for a in v) / len(v) + 1e-5) ** 0.5
                return (v - mean) / size * p[f"gain{n}{b}"] + p[f"bias{n}{b}"]

            q, k, v = ([word @ p[f"{m}{b}"] for word in x] for m in "qkv")
            new = []
            for i in range(len(x)):
                joined = []
                for h in range(HEADS):
                    part = slice(h * small, (h + 1) * small)
                    score = [float(q[i][part] @ k[j][part]) / small ** 0.5 for j in range(i + 1)]  # only earlier words
                    total = sum(np.exp(s) for s in score)
                    joined += list(sum(np.exp(s) / total * v[j][part] for j, s in enumerate(score)))
                new.append(even(x[i] + np.array(joined) @ p[f"o{b}"], 1))
            x = [even(w + np.maximum(w @ p[f"up{b}"] + p[f"b_up{b}"], 0) @ p[f"down{b}"] + p[f"b_down{b}"], 2)
                 for w in new]
        assert np.allclose(x[-1], climb(which)[0][-1], atol=1e-8)
    # the model learned the chances of the toy grammar it was trained on
    for which, expected in enumerate(({"mysz": 0.8, "ptaka": 0.2}, {"kota": 0.7, "piłkę": 0.3})):
        final = climb(which)[1][-1]
        for w, chance in zip(CANDIDATES, final):
            assert abs(chance - expected.get(w, 0.0)) < 0.03, (w, chance)
    assert len(vocab) - 1 == 17
    x = np.array([1.0, 3.0]) + np.array([2.0, -2.0])  # the exercise
    assert np.allclose(norm(x, 1, 0), [1, -1], atol=1e-4)
    assert moment(0.0)[1:] == (0.0, 0.0) and moment(0.45)[1] == 12
