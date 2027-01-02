"""Multi-head attention: one word asks three questions at once; the three answers are glued and mixed."""
import functools
from types import SimpleNamespace

import numpy as np

from engine import BLUE, GRAY, GREEN, INK, LINE, ORANGE, W, WHITE, Pen, _measure, ease, lint, num, span, tint

# The formula, h = 8 heads of 64 numbers, d_model = 512: https://arxiv.org/abs/1706.03762, section 3.2.2
TEX = r"\mathrm{MultiHead}(Q,K,V)=\mathrm{Concat}(\mathrm{head}_1,\ldots,\mathrm{head}_h)\,W^O"
COLORS = {r"\mathrm{head}_1": BLUE, r"\mathrm{head}_h": GREEN}
SYMBOLS = [
    (r"Q", INK, {"pl": "pytanie słowa", "en": "what the word asks"}),
    (r"K,\,V", INK, {"pl": "etykiety i treść słów", "en": "labels and content of the words"}),
    (r"h", INK, {"pl": "liczba głów: tu 3, w pracy 8", "en": "number of heads: 3 here, 8 in the paper"}),
    (r"W^O", INK, {"pl": "tabelka, która miesza wyniki", "en": "a table that mixes the results"}),
]
TEXT = {
    "pl": {
        "title": "Wiele głów uwagi",
        "claim": "Kilka głów czyta zdanie naraz.",
        "hook": "Jedno słowo zadaje trzy pytania naraz",
        "see": "Słowo pyta trzy razy, a każda głowa ma swój kolor. Im grubszy łuk, tym więcej uwagi. Wyniki głów "
               "sklejają się w pasek. To przykład: wagi ustawia reguła.",
        "uses": ["modele językowe i czaty", "tłumaczenie tekstów", "opisywanie obrazów"],
        "more": r"Czytasz zdanie „mały pies goni czarnego kota dzisiaj” i od razu wiesz, kto goni, kogo i kiedy. "
                r"Transformer ma na to kilka głów uwagi. Każda głowa ma własne tabelki, którymi robi z liczb słowa "
                r"pytanie $Q$, etykietę $K$ i treść $V$, i liczy własne wagi. $h$ to liczba głów, "
                r"$\mathrm{Concat}$ skleja ich wyniki jeden za drugim, a $W^O$ miesza sklejony pasek w jeden wynik. "
                r"W pracy o transformerze głów jest $8$, a każda daje $64$ liczby, razem $512$. Na rysunku wagi są "
                r"przykładem ustawionym regułą: prawdziwy model uczy się ich sam i jego głowy zwykle nie mają tak "
                r"czystych zadań.",
        "task": r"Głów jest $8$, a każda daje $64$ liczby. Ile liczb ma sklejony pasek? Ile liczb ma tabelka $W^O$, "
                r"która z paska robi znów tyle samo liczb?",
        "answer": r"Pasek ma $8\cdot64=512$ liczb. Tabelka $W^O$ ma $512$ wierszy i $512$ kolumn, czyli "
                  r"$512\cdot512=262\,144$ liczby.",
    },
    "en": {
        "title": "Multi-head attention",
        "claim": "Several heads read a sentence at once.",
        "hook": "One word asks three questions at once",
        "see": "The word asks three times and every head has its colour. The thicker the arc, the more attention. "
               "The answers are glued into a strip. An example: a rule sets the weights.",
        "uses": ["language models and chats", "translating texts", "describing images"],
        "more": r"You read “the small dog chases the black cat today” and you know at once who chases, whom and when. "
                r"The transformer has several attention heads for this. Every head has its own tables that turn the "
                r"numbers of a word into a question $Q$, a label $K$ and a content $V$, and it finds its own weights. "
                r"$h$ is the number of heads, $\mathrm{Concat}$ glues their results one after another, and $W^O$ mixes "
                r"the glued strip into one result. The transformer paper uses $8$ heads of $64$ numbers each, $512$ "
                r"together. The weights in the picture are an example set by a rule: a real model learns them and its "
                r"heads usually do not have such clean jobs.",
        "task": r"There are $8$ heads and each gives $64$ numbers. How long is the glued strip? How many numbers are "
                r"in the table $W^O$ that turns the strip into just as many numbers?",
        "answer": r"The strip has $8\cdot64=512$ numbers. The table $W^O$ has $512$ rows and $512$ columns, that is "
                  r"$512\cdot512=262\,144$ numbers.",
    },
}
KID = {
    "pl": ("Kto goni, kogo i kiedy?",
           "Tutaj słowo „goni” pyta o trzy rzeczy. Kto goni? Kogo goni i kiedy? Każde pytanie ma swoją głowę. Głowy "
           "czytają całe zdanie jednocześnie.",
           "Obejrzyj z kimś jeden obrazek. Ty szukaj zwierząt, a ktoś inny kolorów."),
    "en": ("Who chases, whom and when?",
           "Here the word “chases” asks about three things. Who chases? Whom, and when? Every question has its own "
           "head. The heads read the whole sentence at the same time.",
           "Look at one picture with someone. You search for animals, they search for colours."),
}
PERIODIC = True
STILL = 0.37  # "chases" has asked, the strips are glued and mixed

WORDS = {"pl": ["mały", "pies", "goni", "czarnego", "kota", "dzisiaj"],
         "en": ["small", "dog", "chases", "black", "cat", "today"]}
ASKERS = (2, 4)  # "chases" asks first, then "cat"
# The rule of the example: in every head a word looks for these words, and for itself when it has nothing to look for.
LOOKS = [  # head: {asking word: wanted word}
    {2: 1, 4: 3, 0: 1, 3: 4},  # who / what is it like
    {2: 4, 4: 2, 1: 2},  # whom
    {2: 5, 4: 5, 1: 5},  # when
]
HEAD = (BLUE, ORANGE, GREEN)
NAMES = {"pl": (("kto?", "jaki?"), ("kogo?", "co mu robią?"), ("kiedy?", "kiedy?")),
         "en": (("who?", "what kind?"), ("whom?", "who does it?"), ("when?", "when?"))}
STRENGTH = 6.0
LANES = (232.0, 166.0, 100.0)  # baselines of the arcs of the three heads
WORD_Y, STRIP_Y = 78.0, 24.0


def queries(head):
    """Q of one head for all six words: it points at the word that is wanted (K is one-hot)."""
    q = np.zeros((6, 6))
    for i in range(6):
        q[i, LOOKS[head].get(i, i)] = STRENGTH
    return q


KEYS = np.eye(6)
_rng = np.random.default_rng(5)
VALUES = _rng.uniform(-1, 1, (3, 6, 2))  # V of each head: two numbers per word
MIX = _rng.uniform(-1, 1, (6, 6))  # W^O


@functools.cache
def attention():
    """weights (head, word, word), glued results (word, 6) and mixed results (word, 6)."""
    score = np.stack([queries(h) @ KEYS.T for h in range(3)]) / np.sqrt(6)
    weights = np.exp(score)
    weights /= weights.sum(2, keepdims=True)
    glued = np.concatenate([weights[h] @ VALUES[h] for h in range(3)], 1)
    return weights, glued, glued @ MIX


def centres(lang):
    """Centres of the six words, spread over the canvas with equal gaps."""
    wide = np.array([_measure(w, 20, True) for w in WORDS[lang]])
    gap = (384 - wide.sum()) / 5
    return 8 + np.cumsum(wide + gap) - gap - wide / 2


def moment(t):
    """Which asker, and the progress inside its half of the loop."""
    u = (t % 1) * 2
    return ASKERS[int(u)], u - int(u)


def scene(p, t, lang, say):
    weights, glued, mixed = attention()
    asker, u = moment(t)
    xs = centres(lang)
    grow = float(span(u, 0.01, 0.17))
    gone = 1 - float(span(u, 0.90, 0.985))
    for h, (lane, colour) in enumerate(zip(LANES, HEAD)):
        p.line([8, 392], [lane, lane], LINE, 1.2, 0.8, z=1)
        p.dots(xs, np.full(6, lane), 3.5, [tint(colour, 0.45)], z=3, w=0)
        row = weights[h, asker]
        for j, weight in enumerate(row):
            if j == asker or grow <= 0:
                continue
            s = np.linspace(0, grow, 60)
            high = 10 + 0.11 * abs(xs[j] - xs[asker])
            x, y = xs[asker] + (xs[j] - xs[asker]) * s, lane + high * np.sin(np.pi * s)
            strong = weight > 0.3
            p.line(x, y, colour if strong else tint(colour, 0.45), 1 + 14 * weight, gone, z=2.5 if strong else 2)
            if strong and grow >= 1:
                for k in range(3):  # content travels from the word to the asker
                    s = 1 - ((u * 5 + k / 3) % 1)
                    p.dot(xs[asker] + (xs[j] - xs[asker]) * s, lane + high * np.sin(np.pi * s), 4, WHITE, a=gone, z=4,
                          edge=colour, w=2)
                p.text((xs[asker] + xs[j]) / 2, lane + high + 13, num(100 * weight, 0, lang) + say["percent"], 19,
                       colour, bold=True, a=gone)
        p.dot(xs[asker], lane, 8, colour, z=5, w=2)
        p.text(8, lane + 33, say["heads"][h][asker == ASKERS[1]], 20, colour, ha="left", bold=True)

    for j, (x, word) in enumerate(zip(xs, WORDS[lang])):
        if j == asker:
            wide = _measure(word, 20, True) / 2 + 6
            p.rect(x - wide, WORD_Y - 15, 2 * wide, 30, INK, z=5)
        p.text(x, WORD_Y, word, 20, WHITE if j == asker else INK, bold=j == asker, halo=0)

    # the three results drop into one strip, then W^O mixes it
    top = np.abs(glued).max()
    for h, (lane, colour) in enumerate(zip(LANES, HEAD)):
        fall = float(span(u, 0.30 + 0.05 * h, 0.48 + 0.05 * h))
        p.rect(20 + 54 * h, STRIP_Y - 13, 52, 26, "none", edge=tint(colour, 0.55), lw=1.5, z=1.5)
        if fall <= 0 or gone <= 0:
            continue
        x = xs[asker] + (46 + 54 * h - xs[asker]) * fall
        y = lane + (STRIP_Y - lane) * fall
        for k in range(2):
            value = glued[asker, 2 * h + k]
            p.rect(x - 26 + 26 * k, y - 13, 26, 26, tint(colour, 0.25 + 0.75 * abs(value) / top), gone, z=6 + h / 10,
                   edge=WHITE, lw=1.5)
    mix = float(span(u, 0.62, 0.74))
    p.arrow(188, STRIP_Y, 224, STRIP_Y, GRAY, 3, 11)
    if say["mix"].startswith("W"):
        p.tex(205, STRIP_Y + 20, say["mix"], 21, INK)
    else:
        p.text(205, STRIP_Y + 22, say["mix"], 19, INK, bold=True)
    top = np.abs(mixed).max()
    for k in range(6):
        x = 228 + 26 * k
        p.rect(x, STRIP_Y - 13, 26, 26, "none", edge=LINE, lw=1.5, z=1.5)
        if mix > k / 8 and gone > 0:
            shade = 0.15 + 0.85 * abs(mixed[asker, k]) / top
            p.rect(x, STRIP_Y - 13, 26, 26, tint(INK, shade), gone * float(ease((mix - k / 8) * 4)), z=6, edge=WHITE,
                   lw=1.5)


SAY = {"pl": {"percent": " %", "mix": "W^O", "heads": NAMES["pl"]},
       "en": {"percent": "%", "mix": "W^O", "heads": NAMES["en"]}}
SAY_KID = {"pl": {"percent": " %", "mix": "miks", "heads": NAMES["pl"]},
           "en": {"percent": "%", "mix": "mix", "heads": NAMES["en"]}}


def draw(p, t, lang):
    scene(p, t, lang, SAY[lang])


def draw_kid(p, t, lang):
    scene(p, t, lang, SAY_KID[lang])


def live(t, lang):
    asker, _ = moment(t)
    words = {"pl": ("pyta słowo", "głów naraz"), "en": ("the asking word", "heads at once")}[lang]
    return [(words[0], WORDS[lang][asker], INK), (words[1], "3", BLUE)]


def check():
    weights, glued, mixed = attention()
    for i in range(6):  # the same numbers by plain loops: softmax, weighted sum, gluing and the product with W^O
        strip = []
        for h in range(3):
            q = queries(h)[i]
            score = [sum(q[c] * KEYS[j][c] for c in range(6)) / 6 ** 0.5 for j in range(6)]
            total = sum(2.718281828459045 ** s for s in score)
            row = [2.718281828459045 ** s / total for s in score]
            assert np.allclose(row, weights[h, i]) and abs(sum(row) - 1) < 1e-12
            strip += [sum(row[j] * VALUES[h][j][k] for j in range(6)) for k in range(2)]
        assert np.allclose(strip, glued[i])
        assert np.allclose([sum(strip[a] * MIX[a][b] for a in range(6)) for b in range(6)], mixed[i])
    for asker in ASKERS:  # every head looks somewhere else, and clearly so
        targets = [int(weights[h, asker].argmax()) for h in range(3)]
        assert targets == [LOOKS[h][asker] for h in range(3)] and len(set(targets)) == 3
        assert (weights[:, asker].max(1) > 0.65).all()
    assert 8 * 64 == 512 and 512 * 512 == 262144
    for lang in ("pl", "en"):
        problems = lint(SimpleNamespace(draw=draw_kid), lang)
        assert not problems, problems
        pen = Pen(W)
        draw_kid(pen, STILL, lang)
        assert not any("W^O" in label for label, _, _ in pen.labels)
