"""Entropy: the average number of yes-or-no questions needed to find the hidden field."""
import heapq

import numpy as np

from cards.ai.bayes import faces
from engine import BLUE, GRAY, GREEN, INK, LINE, ORANGE, PINK, num, span, tint

TEX = r"H=-{\sum}_{i}\,p_i\,\log_2 p_i"
COLORS = {"H": BLUE, "p_i": ORANGE, r"\log_2": GREEN}
SYMBOLS = [
    ("H", BLUE, {"pl": "entropia w bitach: średnia liczba pytań", "en": "entropy in bits: the average number of questions"}),
    ("p_i", ORANGE, {"pl": "szansa pola", "en": "chance of a field"}),
    (r"\log_2", GREEN, {"pl": "ile razy trzeba dzielić na pół", "en": "how many halvings it takes"}),
    (r"\sum", INK, {"pl": "suma po wszystkich polach", "en": "sum over all the fields"}),
]
TEXT = {
    "pl": {
        "title": "Entropia",
        "claim": "Liczy pytania „tak albo nie”.",
        "hook": "Ile pytań „tak albo nie” trzeba, żeby zgadnąć?",
        "see": "W jednym z ośmiu pól jest ukryty przedmiot. Słupki to szanse pól. Zielone paski pokazują, które pola "
               "zostają po każdym pytaniu. Im równiejsze szanse, tym więcej pytań i tym wyższe H.",
        "uses": ["uczenie modeli językowych", "pakowanie plików, na przykład ZIP", "siła losowych haseł"],
        "more": r"Ktoś schował klucz w jednym z ośmiu pudełek, a Ty pytasz tylko „tak albo nie”. Gdy wiesz, gdzie jest "
                r"klucz, nie potrzebujesz pytań. Gdy każde pudełko ma tę samą szansę, pytasz: „czy jest w lewej "
                r"połowie?”. Zostają 4 pudełka, potem 2, potem 1, czyli zawsze trzy pytania. W zapisie $p_i$ to szansa "
                r"pola numer $i$, a $-\log_2 p_i$ to liczba pytań dla tego pola: szansa $\frac{1}{2}$ daje 1, "
                r"$\frac{1}{4}$ daje 2, $\frac{1}{8}$ daje 3. Znak $\sum$ każe dodać te liczby, a każda waży tyle, ile "
                r"jej szansa. Wynik $H$ to średnia liczba pytań, a jej jednostka to bit. Na rysunku szanse są dobrane "
                r"tak, że pytania dzielą je dokładnie na pół; przy innych szansach najlepszy plan pytań potrzebuje "
                r"średnio od $H$ do $H+1$ pytań.",
        "task": r"Trzy pola mają szanse $\frac{1}{2}$, $\frac{1}{4}$ i $\frac{1}{4}$. Ile pytań trzeba średnio zadać?",
        "answer": r"Pole z szansą $\frac{1}{2}$ wymaga jednego pytania, a pola z szansą $\frac{1}{4}$ wymagają dwóch. "
                  r"Średnia to $H=\frac{1}{2}\cdot1+\frac{1}{4}\cdot2+\frac{1}{4}\cdot2=1{,}5$. Najpierw pytaj o pole "
                  r"z największą szansą.",
    },
    "en": {
        "title": "Entropy",
        "claim": "It counts yes-or-no questions.",
        "hook": "How many yes-or-no questions does a guess take?",
        "see": "One of eight fields hides an object. The bars are the chances of the fields. Green strips show which "
               "fields are left after each question. The more even the chances, the more questions and the higher H.",
        "uses": ["training language models", "packing files, for example ZIP", "strength of random passwords"],
        "more": r"Somebody hid a key in one of eight boxes and you may only ask yes-or-no questions. When you know "
                r"where the key is, you need no questions. When every box has the same chance, you ask: “is it in the "
                r"left half?”. That leaves 4 boxes, then 2, then 1, so it is always three questions. In the formula "
                r"$p_i$ is the chance of field number $i$, and $-\log_2 p_i$ is the number of questions for that field: "
                r"a chance of $\frac{1}{2}$ gives 1, $\frac{1}{4}$ gives 2, $\frac{1}{8}$ gives 3. The sign $\sum$ "
                r"tells you to add these numbers, each weighted by its chance. The result $H$ is the average number of "
                r"questions and its unit is the bit. The chances in the picture are chosen so that the questions split "
                r"them exactly in half; with other chances the best plan of questions needs between $H$ and $H+1$ "
                r"questions on average.",
        "task": r"Three fields have the chances $\frac{1}{2}$, $\frac{1}{4}$ and $\frac{1}{4}$. How many questions do "
                r"you need on average?",
        "answer": r"The field with chance $\frac{1}{2}$ takes one question, and the fields with chance $\frac{1}{4}$ "
                  r"take two. The average is $H=\frac{1}{2}\cdot1+\frac{1}{4}\cdot2+\frac{1}{4}\cdot2=1.5$. Ask about "
                  r"the field with the largest chance first.",
    },
}
PERIODIC = True

SURE = np.array([1.0] + [0.0] * 7)
UNEVEN = np.array([1 / 2, 1 / 4, 1 / 8, 1 / 16] + [1 / 64] * 4)
EVEN = np.full(8, 1 / 8)
SECRET = 1  # the hidden object is in the second field
LEFT, CELL, BASE, TALL = 100, 28, 46, 168  # first field, its width, foot of the bars, height of a bar with chance 1
ROWS = (227, 197, 167, 137)  # strips of the fields that are still possible
GAUGE, LOW, HIGH = 352, 46, 226

# Each scene: the chances, when it is complete, when it starts to leave, moments of the strips.
SCENES = [(UNEVEN, 0.11, 0.37, (0.12, 0.17, 0.22)), (EVEN, 0.445, 0.89, (0.445, 0.49, 0.53, 0.57))]


def entropy(p):
    p = p[p > 0]
    return float(-(p * np.log2(p)).sum()) + 0.0


def chances(t):
    """Sure, uneven, even, sure again."""
    a, b, c = span(t, 0.04, 0.11), span(t, 0.375, 0.445), span(t, 0.90, 0.97)
    return (SURE * (1 - a) + UNEVEN * a) * (1 - b) + EVEN * b + (SURE - EVEN) * c


def questions(p, field):
    """Fields left after each question that cuts the remaining chance in half: [(first, last + 1), ...]."""
    left, steps = (0, len(p)), [(0, len(p))]
    while left[1] - left[0] > 1:
        total = np.cumsum(p[left[0]:left[1]])
        cut = left[0] + 1 + int(np.argmin(abs(total - total[-1] / 2)))
        left = (left[0], cut) if field < cut else (cut, left[1])
        steps.append(left)
    return steps


def centre(i):
    return LEFT + CELL * (np.asarray(i) + 0.5)


def count(n, lang):
    """A whole number of questions in words that fit the number."""
    if lang == "en":
        return f"{n} question" + ("" if n == 1 else "s")
    return f"{n} " + ("pytanie" if n == 1 else "pytania" if n in (2, 3, 4) else "pytań")


# Headlines and the moments they start; the last one runs on through the start of the loop.
HEADLINES = [(-0.035, "Pewny wynik: " + count(0, "pl"), "Sure result: " + count(0, "en")),
             (0.04, "Szanse się rozkładają, H rośnie", "Chances spread out, H rises"),
             (0.11, "Nierówne szanse: średnio " + count(round(entropy(UNEVEN)), "pl"),
              "Uneven chances: on average " + count(round(entropy(UNEVEN)), "en")),
             (0.375, "Szanse się wyrównują, H rośnie", "Chances even out, H rises"),
             (0.445, "Równe szanse: zawsze " + count(round(entropy(EVEN)), "pl"),
              "Equal chances: always " + count(round(entropy(EVEN)), "en")),
             (0.895, "Jedno pole zyskuje, H spada", "One field gains, H falls"),
             (0.965, "Pewny wynik: " + count(0, "pl"), "Sure result: " + count(0, "en"))]


def draw(p, t, lang):
    pl, now = lang == "pl", chances(t)
    h = entropy(now)

    # the bars and the two rows of labels
    x = LEFT + CELL * np.arange(8)
    p.polys([[(a + 2, BASE), (a + CELL - 2, BASE), (a + CELL - 2, BASE + TALL * chance), (a + 2, BASE + TALL * chance)]
             for a, chance in zip(x, now)], ORANGE)
    p.lines([((a + 3, BASE), (a + CELL - 3, BASE)) for a in x], GRAY, 2, z=3)
    p.text(6, 22, "pytań" if pl else "questions", 18, GREEN, ha="left")
    p.text(6, 58, "szansa" if pl else "chance", 18, ORANGE, ha="left")

    a = 1 - float(span(t, 0.036, 0.044)) + float(span(t, 0.966, 0.974))
    if a > 0:
        p.text(centre(0), BASE + TALL + 14, "1", 20, ORANGE, a=a)
        p.text(centre(0), 22, "0", 20, GREEN, bold=True, a=a)
        p.text(centre(4), 150, "już wiadomo," if pl else "we already know", 20, GRAY, a=a)
        p.text(centre(4), 124, "gdzie szukać" if pl else "where to look", 20, GRAY, a=a)

    start, polish, english = [line for line in HEADLINES if t >= line[0]][-1]  # exactly one is on at any moment
    p.text(6, 282, polish if pl else english, 20 if pl else 19, INK, ha="left", bold=True,
           a=0.5 + 0.5 * float(span(t, start, start + 0.01)))

    for scene, ready, leave, moments in SCENES:
        a = float(span(t, ready - 0.006, ready + 0.002) * (1 - span(t, leave - 0.002, leave + 0.006)))
        if a == 0:
            continue
        for i, chance in enumerate(scene):
            p.tex(centre(i), BASE + TALL * chance + 17, rf"\frac{{1}}{{{round(1 / chance)}}}", 27, ORANGE, a=a, halo=0)
            p.text(centre(i), 22, str(round(-np.log2(chance))), 20, GREEN, bold=True, a=a, halo=0)
        steps = questions(scene, SECRET)
        for n, ((first, last), y, start) in enumerate(zip(steps, ROWS, moments)):
            b = a * float(span(t, start, start + 0.008))
            if b == 0:
                continue
            before = steps[n - 1] if n else steps[0]
            shut = float(span(t, start, start + 0.025))  # the strip of the last step closes onto what is left
            x0 = LEFT + CELL * (before[0] + (first - before[0]) * shut)
            x1 = LEFT + CELL * (before[1] + (last - before[1]) * shut)
            p.rect(x0 + 1, y - 11, x1 - x0 - 2, 22, GREEN, b)
            size = last - first
            word = ("pola" if size in (2, 3, 4) else "pól") if pl else "fields"
            inside = f"{size} {word}" if size > 2 else str(size)
            if n:  # what was asked and what the answer was
                yes = first == before[0]
                ask = ("w lewej?" if pl else "left half?") if scene is EVEN else (
                    f"pole {before[0] + 1}?" if pl else f"field {before[0] + 1}?")
                ask += (" tak" if yes else " nie") if pl else (" yes" if yes else " no")
                if last < 8:
                    p.text(LEFT + CELL * last + 7, y, ask, 18, GREEN, ha="left",
                           a=a * float(span(t, start + 0.02, start + 0.028)), halo=0)
                else:
                    inside = f"{ask}: {inside}" if pl else f"{ask}: {size} left"
            p.text((x0 + x1) / 2, y, inside, 18, "white", bold=True, a=b, halo=0)
            p.text(6, y, f"pytanie {n}" if pl and n else f"question {n}" if n else "start", 18, INK, ha="left", a=b,
                   halo=0)
        b = a * float(span(t, moments[-1] + 0.01, moments[-1] + 0.03))
        if b > 0:  # from the last strip down to the field that was found
            y = ROWS[len(steps) - 1] - 13
            p.arrow(centre(SECRET), y, centre(SECRET), BASE + TALL * scene[SECRET] + 32, GREEN, 3, 10, b)

    # the gauge of H
    unit = (HIGH - LOW) / 3
    p.rect(GAUGE - 9, LOW, 18, HIGH - LOW, tint(LINE, 0.35), z=1)
    p.rect(GAUGE - 9, LOW, 18, unit * h, BLUE)
    p.line([GAUGE - 14, GAUGE + 9], [LOW + unit * h] * 2, BLUE, 4)
    for v in range(4):
        p.line([GAUGE + 9, GAUGE + 16], [LOW + unit * v] * 2, GRAY, 1.8)
        p.text(GAUGE + 22, LOW + unit * v, str(v), 20, GRAY, ha="left", halo=0)
    p.tex(392, 256, rf"H={num(h, 2, lang, tex=True)}", 24, INK, {"H": BLUE}, ha="right")
    p.text(GAUGE + 6, 22, "bity" if pl else "bits", 18, BLUE)


def draw_kid(p, t, lang):
    """The same picture with the monster in the field that is left."""
    draw(p, t, lang)
    for _, ready, leave, moments in SCENES:
        a = float(span(t, moments[-1] + 0.01, moments[-1] + 0.03) * (1 - span(t, leave - 0.002, leave + 0.006)))
        if a > 0:
            p.rect(centre(SECRET) - 12.5, BASE, 25, 25, PINK, a, z=6)
            faces(p, np.array([[centre(SECRET), BASE + 13.0]]), np.array([1.55 * a]))


def live(t, lang):
    now = chances(t)
    return [({"pl": "entropia H, w bitach", "en": "entropy H, in bits"}[lang], num(entropy(now), 2, lang), BLUE),
            ({"pl": "największa szansa", "en": "largest chance"}[lang],
             num(100 * now.max(), 0, lang) + {"pl": " %", "en": "%"}[lang], ORANGE)]


def huffman(p):
    """Length of the code word of every field; a code word is a list of yes-or-no answers."""
    length, heap = [0] * len(p), [(float(x), i, [i]) for i, x in enumerate(p)]
    heapq.heapify(heap)
    while len(heap) > 1:
        (a, _, left), (b, tie, right) = heapq.heappop(heap), heapq.heappop(heap)
        for i in left + right:
            length[i] += 1
        heapq.heappush(heap, (a + b, tie, left + right))
    return np.array(length)


def check():
    for p, mean in ((UNEVEN, 2), (EVEN, 3), (np.array([0.5, 0.25, 0.25]), 1.5)):  # best code instead of logarithms
        assert p.sum() == 1 and p @ huffman(p) == mean and abs(entropy(p) - mean) < 1e-12
    assert entropy(SURE) == 0
    for p in (UNEVEN, EVEN):  # the drawn questions are as many as the code says
        assert [len(questions(p, i)) - 1 for i in range(8)] == list(huffman(p)) == [round(-np.log2(x)) for x in p]
    assert [b - a for a, b in questions(EVEN, SECRET)] == [8, 4, 2, 1]
    rng = np.random.default_rng(5)
    for p in rng.dirichlet(np.ones(8), 500):
        assert entropy(p) - 1e-12 <= p @ huffman(p) < entropy(p) + 1
    for t in np.linspace(0, 1, 101):
        assert abs(chances(t).sum() - 1) < 1e-12 and chances(t).min() >= 0 and entropy(chances(t)) <= 3 + 1e-12
