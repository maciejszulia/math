"""Positional encoding: every place in a sentence sets the hands of three clocks; swap two words and they change."""
from types import SimpleNamespace

import numpy as np

from engine import BLUE, GRAY, GREEN, INK, LINE, ORANGE, PINK, W, WHITE, Pen, ease, lint, num, span, tint

# The formulas, d_model = 512 and the "linear function" property: https://arxiv.org/abs/1706.03762, section 3.5
TEX = r"PE(pos,2i)=\sin\left(\frac{pos}{10000^{2i/d}}\right)"
COLORS = {r"pos": PINK, r"\sin": BLUE}
SYMBOLS = [
    (r"pos", PINK, {"pl": "które to miejsce w zdaniu", "en": "which place in the sentence"}),
    (r"i", INK, {"pl": "numer zegara, od 0 do 255", "en": "number of the clock, 0 to 255"}),
    (r"d", INK, {"pl": "ile liczb ma wektor słowa (512)", "en": "numbers in a word vector (512)"}),
    (r"\sin", BLUE, {"pl": "wysokość końca wskazówki", "en": "height of the tip of the hand"}),
]
TEXT = {
    "pl": {
        "title": "Kodowanie pozycji",
        "claim": "Miejsce w zdaniu ustawia zegary.",
        "hook": "Pies goni kota czy kot goni psa?",
        "see": "Każde miejsce ustawia trzy wskazówki inaczej. Pies przechodzi z miejsca 1 na 3 i wskazówki się "
               "obracają. Szara wskazówka pamięta miejsce 1.",
        "uses": ["modele językowe i tłumacze", "rozpoznawanie mowy", "modele czytające obrazy"],
        "more": r"W zdaniu kolejność zmienia sens: „pies goni kota” to coś innego niż „kot goni psa”. Sama uwaga "
                r"porównuje każde słowo z każdym i kolejności nie widzi. Dlatego do liczb słowa dodaje się liczby "
                r"jego miejsca. $pos$ to numer miejsca, $d$ to liczba liczb w wektorze (w pracy o transformerze "
                r"$512$), a $i$ to numer zegara. Zegar numer $i$ obraca się o $1/10000^{2i/d}$ radiana na każde "
                r"miejsce: $\sin$ tego kąta daje jedną liczbę, a cosinus drugą. Przesunięcie o $k$ miejsc obraca "
                r"każdą wskazówkę o stały kąt, więc z dwóch ustawień da się odczytać odległość słów. Rysunek pokazuje "
                r"trzy zegary z $256$; są też modele, które kodowania pozycji uczą się same albo robią to inaczej.",
        "task": r"Niech $d=512$ i $i=64$. O ile radianów na jedno miejsce obraca się ten zegar? O ile obróci się od "
                r"miejsca $1$ do miejsca $6$?",
        "answer": r"Wykładnik to $\frac{2i}{d}=\frac{128}{512}=\frac{1}{4}$, a $10000^{1/4}=10$. Zegar obraca się "
                  r"więc o $\frac{1}{10}$ radiana na miejsce. Od miejsca $1$ do $6$ mija pięć miejsc, czyli "
                  r"$0{,}5$ radiana, około $29^\circ$.",
    },
    "en": {
        "title": "Positional encoding",
        "claim": "The place in a sentence sets the clocks.",
        "hook": "Dog chases cat, or cat chases dog?",
        "see": "Every place sets the three hands in its own way. The dog moves from place 1 to place 3 and the hands "
               "turn. The grey hand remembers place 1.",
        "uses": ["language models and translators", "speech recognition", "models that read images"],
        "more": r"In a sentence the order changes the meaning: “dog chases cat” is not “cat chases dog”. Attention "
                r"alone compares every word with every word and does not see the order. So numbers of the place are "
                r"added to the numbers of the word. $pos$ is the number of the place, $d$ is how many numbers a "
                r"vector has ($512$ in the transformer paper), and $i$ is the number of the clock. Clock number $i$ "
                r"turns by $1/10000^{2i/d}$ radians for every place: the $\sin$ of that angle gives one number and "
                r"the cosine another. Moving by $k$ places turns every hand by a fixed angle, so two settings tell how "
                r"far apart two words are. The picture shows three clocks out of $256$; some models learn the "
                r"position code themselves or do it in another way.",
        "task": r"Let $d=512$ and $i=64$. By how many radians per place does this clock turn? By how much does it "
                r"turn from place $1$ to place $6$?",
        "answer": r"The exponent is $\frac{2i}{d}=\frac{128}{512}=\frac{1}{4}$, and $10000^{1/4}=10$. So the clock "
                  r"turns $\frac{1}{10}$ radian per place. From place $1$ to place $6$ there are five places, that is "
                  r"$0.5$ radian, about $29^\circ$.",
    },
}
KID = {
    "pl": ("Skąd program wie, kto kogo goni?",
           "„Pies goni kota” to nie to samo, co „kot goni psa”. Każde miejsce w zdaniu ma swoje ustawienie zegarów. "
           "Słowo dostaje zegary z miejsca, na którym stoi. Dzięki temu program może poznać kolejność słów.",
           "Ustaw zabawki w rzędzie i zamień dwie miejscami. Zabawki te same, rząd inny."),
    "en": ("How does a program know who chases whom?",
           "“Dog chases cat” is not the same as “cat chases dog”. Every place in a sentence sets the clocks its own "
           "way. A word gets the clocks of the place where it stands. This lets the program tell the order of words.",
           "Line up some toys and swap two of them. Same toys, different row."),
}
PERIODIC = False
STILL = 0.46  # the dog stands at place 3, the grey hand still shows place 1

D = 512
PICKED = (0, 32, 64)  # three of the 256 clocks: 1, about 0.32 and 0.1 radians per place
SPEED = np.array([10000.0 ** (-2 * i / D) for i in PICKED])  # radians per place
CENTRES, CLOCK_Y, R = (66.0, 200.0, 334.0), 220.0, 44.0
SWAP, RUN = (0.16, 0.34), (0.52, 0.82)
TILE_Y = 93.0


def place_x(pos):
    return 44.0 + 62.4 * (np.asarray(pos) - 1)


def followed(t):
    """Place of the dog: 1, then 3 after the swap, then on to 6."""
    return 1 + 2 * float(span(t, *SWAP)) + 3 * float(span(t, *RUN))


def hand(cx, pos, k, radius=R):
    angle = pos * SPEED[k]
    return cx + radius * np.cos(angle), CLOCK_Y + radius * np.sin(angle)


def tile(p, x, y, word, colour, strong=False, a=1):
    p.rect(x - 28, y - 18, 56, 36, tint(colour, 0.22 if not strong else 0.34), z=7 if strong else 6, edge=colour,
           lw=2.5 if strong else 1.5)
    p.text(x, y, word, 20, INK, bold=strong, z=9 if strong else 8, a=a, halo=0)


def scene(p, t, say, numbers):
    pos = followed(t)
    moved = float(span(t, SWAP[0], SWAP[0] + 0.05))
    for k, cx in enumerate(CENTRES):
        p.dot(cx, CLOCK_Y, R, WHITE, z=1, edge=LINE, w=2.5)
        p.line([cx - R, cx + R], [CLOCK_Y, CLOCK_Y], LINE, 1.2, z=1.5)
        spots = [hand(cx, n, k) for n in range(1, 7)]
        p.dots(*np.array(spots).T, 3.4, [tint(GRAY, 0.6)], z=2, w=0)
        if moved > 0:  # the setting of place 1 stays behind
            p.line(*zip((cx, CLOCK_Y), hand(cx, 1, k, R - 5)), tint(GRAY, 0.55), 5, moved, z=2.5)
        tip = hand(cx, pos, k, R - 5)
        p.line([tip[0], tip[0]], [CLOCK_Y, tip[1]], BLUE, 7, z=3, cap="butt")  # the sine
        p.line([cx, tip[0]], [CLOCK_Y, tip[1]], INK, 4.5, z=4)
        p.dot(cx, CLOCK_Y, 5, INK, z=5, w=0)
        p.dot(*hand(cx, pos, k), 7, PINK, z=5, w=1.5)
        p.text(cx, 282, say["clocks"][k], 20, INK, bold=True)
        if numbers:
            p.text(cx, 160, num(np.sin(pos * SPEED[k]), 2, say["lang"]), 23, BLUE, bold=True)

    # the places of the sentence and the words standing on them
    p.line([14, 390], [62, 62], GRAY, 1.6)
    for n in range(1, 7):
        here = abs(pos - n) < 0.4
        p.line([place_x(n), place_x(n)], [58, 70], PINK if here else GRAY, 4 if here else 1.6)
        p.text(place_x(n), 43, str(n), 21 if here else 19, PINK if here else GRAY, bold=here, halo=0)
    p.text(390, 16, say["place"], 19, PINK, ha="right", bold=True)

    u = float(span(t, *SWAP))
    lift = np.sin(np.pi * u)
    aside = 1 - float(span(t, SWAP[0], SWAP[0] + 0.02) * (1 - span(t, SWAP[1] - 0.02, SWAP[1])))
    if aside > 0:  # the verb steps back while the two others pass it
        tile(p, place_x(2), TILE_Y, say["words"][1], GRAY, a=aside)
    tile(p, place_x(3 - 2 * u), TILE_Y, say["words"][2], GREEN)
    tile(p, place_x(pos), TILE_Y + (34 * lift if t < RUN[0] else 0), say["words"][0], ORANGE, True)

    first = 1 - float(span(t, SWAP[0] - 0.02, SWAP[0] + 0.01))
    then = float(span(t, SWAP[1] - 0.02, SWAP[1] + 0.01)) * (1 - float(span(t, RUN[0] - 0.01, RUN[0] + 0.02)))
    last = float(span(t, RUN[0], RUN[0] + 0.03))
    for a, words in ((first, say["one"]), (then, say["two"]), (last, say["on"])):
        if a > 0:
            p.text(14, 16, words, 20, INK, ha="left", bold=True, a=a)


SAY = {
    "pl": {"lang": "pl", "clocks": ("szybki", "wolniejszy", "wolny"), "place": "miejsce", "words": ("pies", "goni", "kot"),
           "one": "„pies goni kota”", "two": "„kot goni psa”", "on": "dalej: nowe zegary"},
    "en": {"lang": "en", "clocks": ("fast", "slower", "slow"), "place": "place", "words": ("dog", "chases", "cat"),
           "one": "“dog chases cat”", "two": "“cat chases dog”", "on": "further: new hands"},
}


def draw(p, t, lang):
    scene(p, t, SAY[lang], True)


def draw_kid(p, t, lang):
    scene(p, t, SAY[lang], False)


def live(t, lang):
    pos = followed(t)
    words = {"pl": ("miejsce psa", "szybki zegar daje"), "en": ("place of the dog", "the fast clock gives")}[lang]
    return [(words[0], num(pos, 1 if abs(pos - round(pos)) > 0.02 else 0, lang), PINK),
            (words[1], num(np.sin(pos), 2, lang), BLUE)]


def live_kid(t, lang):
    pos = round(followed(t))
    words = {"pl": ("pies stoi na miejscu", "przed nim słów"), "en": ("the dog stands at place", "words before it")}[lang]
    return [(words[0], str(pos), PINK), (words[1], str(pos - 1), INK)]


def encoding(pos, d=D):
    """The whole vector of one place, both the sine and the cosine of every clock."""
    angle = pos * 10000.0 ** (-np.arange(0, d, 2) / d)
    return np.stack([np.sin(angle), np.cos(angle)], 1)


def check():
    assert np.allclose(SPEED, [1, 10 ** -0.5, 0.1])
    # second way, from the paper: moving by k places is one fixed rotation of every pair, whatever the place
    every = 10000.0 ** (-np.arange(0, D, 2) / D)
    for pos, k in ((1, 2), (3, 3), (40, 7)):
        angle = k * every
        turn = np.stack([np.stack([np.cos(angle), np.sin(angle)], 1), np.stack([-np.sin(angle), np.cos(angle)], 1)], 1)
        assert np.allclose(np.einsum("nij,nj->ni", turn, encoding(pos)), encoding(pos + k))
    # the hands really show the numbers of the formula
    for pos in (1.0, 3.0, 6.0):
        for k, i in enumerate(PICKED):
            tip = hand(CENTRES[k], pos, k)
            assert np.isclose((tip[1] - CLOCK_Y) / R, encoding(pos)[i, 0])
    # no two of the first thousand places look alike
    table = np.array([encoding(n).ravel() for n in range(1, 1001)])
    gram = table @ table.T
    far = np.diag(gram)[:, None] + np.diag(gram)[None] - 2 * gram + np.eye(1000) * 1e9
    assert far.min() > 1
    assert (followed(0), followed(0.46), followed(0.95)) == (1, 3, 6)
    assert np.isclose(5 * 10000.0 ** -0.25, 0.5) and round(np.degrees(0.5)) == 29  # the exercise
    for lang in ("pl", "en"):
        problems = lint(SimpleNamespace(draw=draw_kid), lang)
        assert not problems, problems
        pen = Pen(W)
        draw_kid(pen, STILL, lang)
        assert not any("0," in label or "0." in label for label, _, _ in pen.labels)
