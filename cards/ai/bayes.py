"""Bayes' rule: a thousand dots take a test, the positive ones step out, and most of them are healthy."""
from fractions import Fraction
from types import SimpleNamespace

import numpy as np

from engine import BLUE, GRAY, INK, PINK, W, WHITE, Pen, ease, lint, num, span, tint

TEX = r"P(A|B)=\frac{P(B|A)\,P(A)}{P(B)}"
COLORS = {"A": PINK, "B": BLUE}
SYMBOLS = [
    ("A", PINK, {"pl": "osoba jest chora", "en": "the person is ill"}),
    ("B", BLUE, {"pl": "wynik testu jest dodatni", "en": "the test is positive"}),
    ("P(A)", INK, {"pl": "szansa choroby przed testem", "en": "chance of illness before the test"}),
    ("P(A|B)", INK, {"pl": "szansa choroby, gdy wynik jest dodatni", "en": "chance of illness given a positive test"}),
]
TEXT = {
    "pl": {
        "title": "Twierdzenie Bayesa",
        "claim": "Dodatni wynik testu to jeszcze nie choroba.",
        "hook": "Test wyszedł dodatni. Czy to choroba?",
        "see": "Każda kropka to jedna osoba. Test zaznacza wyniki dodatnie, a te osoby wychodzą z tłumu. "
               "Zdrowych jest wśród nich więcej niż chorych. To przykład: choruje 2 % osób, test wykrywa 90 % "
               "chorych i myli się u 5 % zdrowych.",
        "uses": ["ocena wyniku testu", "filtr spamu w poczcie", "poprawianie prognozy po nowej informacji"],
        "more": r"Czujnik dymu piszczy częściej od tostera niż od pożaru, bo tosty robisz co dzień, a pożar jest "
                r"rzadki. Z testem na rzadką chorobę jest tak samo. Na przykładzie choruje 2 % osób, test wykrywa "
                r"90 % chorych i myli się u 5 % zdrowych. $A$ znaczy „osoba jest chora”, a $B$ znaczy „wynik jest "
                r"dodatni”. $P$ to szansa, a kreska w $P(A|B)$ znaczy „gdy już wiemy, że”. Licznik "
                r"$P(B|A)\,P(A)$ to chorzy z wynikiem dodatnim: 18 osób z tysiąca. Mianownik $P(B)$ to wszystkie "
                r"wyniki dodatnie: 18 chorych i 49 zdrowych, razem 67 osób. To uproszczony przykład, a nie opis "
                r"prawdziwego testu: o zdrowiu rozmawia się z lekarzem, a wynik dodatni zwykle prowadzi do "
                r"drugiego badania.",
        "task": r"Inna choroba dotyka 10 % osób. Test wykrywa 90 % chorych i myli się u 10 % zdrowych. Wynik jest "
                r"dodatni. Jaka jest szansa choroby? Policz na 100 osobach.",
        "answer": r"Na 100 osób choruje $10$, a zdrowych jest $90$. Test wykrywa $0{,}9\cdot10=9$ chorych i myli "
                  r"się u $0{,}1\cdot90=9$ zdrowych. Wyników dodatnich jest $9+9=18$, więc "
                  r"$P(A|B)=\frac{9}{18}=\frac{1}{2}$. To tyle, co rzut monetą.",
    },
    "en": {
        "title": "Bayes' rule",
        "claim": "A positive test is not yet an illness.",
        "hook": "The test came back positive. Is it the illness?",
        "see": "Every dot is one person. The test marks the positive results and those people step out of the "
               "crowd. More of them are healthy than ill. An example: 2% of people are ill, the test finds 90% of "
               "the ill and is wrong for 5% of the healthy.",
        "uses": ["reading a test result", "spam filters in e-mail", "updating a forecast after new information"],
        "more": r"A smoke alarm beeps at the toaster more often than at a fire, because you make toast every day "
                r"and fires are rare. A test for a rare illness works the same way. In this example 2% of people "
                r"are ill, the test finds 90% of them and is wrong for 5% of the healthy. $A$ means “the person "
                r"is ill” and $B$ means “the test is positive”. $P$ is a chance, and the bar in $P(A|B)$ means "
                r"“when we already know that”. The top, $P(B|A)\,P(A)$, is the ill people with a positive test: "
                r"18 in a thousand. The bottom, $P(B)$, is every positive test: 18 ill and 49 healthy, 67 people "
                r"together. This is a simplified example and not a description of a real test: health is a matter "
                r"for a doctor, and a positive result usually leads to a second examination.",
        "task": r"Another illness affects 10% of people. The test finds 90% of the ill and is wrong for 10% of the "
                r"healthy. The result is positive. What is the chance of illness? Count it on 100 people.",
        "answer": r"Out of 100 people $10$ are ill and $90$ are healthy. The test finds $0.9\cdot10=9$ of the ill "
                  r"and is wrong for $0.1\cdot90=9$ of the healthy. There are $9+9=18$ positive results, so "
                  r"$P(A|B)=\frac{9}{18}=\frac{1}{2}$. The same as tossing a coin.",
    },
}
PERIODIC = False

PEOPLE, ILL, FOUND, WRONG = 1000, Fraction(2, 100), Fraction(90, 100), Fraction(5, 100)  # the example
COLS, STEP = 40, 9.4  # the crowd: 40 columns, 25 rows
SCAN, SPLIT, LEAVE, LAND = (0.17, 0.32), (0.35, 0.40), 0.40, 0.57
# the test sweeps; crowd and positives part; the first positive leaves for its seat; the last one sits down
FLIGHT, BIG, GAP = 0.07, 24.0, 24.0  # time in the air; spacing and gap of the group of positive results

N_ILL = int(PEOPLE * ILL)
_rng = np.random.default_rng(11)
ill = np.zeros(PEOPLE, bool)
positive = np.zeros(PEOPLE, bool)
ill[_rng.choice(PEOPLE, N_ILL, replace=False)] = True
positive[_rng.choice(np.flatnonzero(ill), int(N_ILL * FOUND), replace=False)] = True
positive[_rng.choice(np.flatnonzero(~ill), int((PEOPLE - N_ILL) * WRONG), replace=False)] = True

START = np.column_stack([16.7 + STEP * (np.arange(PEOPLE) % COLS), 11 + STEP * (np.arange(PEOPLE) // COLS)])
# The ill leave first, then the healthy; inside each group the left ones go first.
GROUP = np.array(sorted(np.flatnonzero(positive), key=lambda i: (not ill[i], START[i][0])))
HITS = int(ill[GROUP].sum())
PARTED = START[GROUP] * (1, 0.5) + (0, 9)  # the positives drop into the frame as one body
DEPART = np.linspace(LEAVE, LAND - FLIGHT, len(GROUP))
_seat = np.where(ill[GROUP], np.arange(len(GROUP)), np.arange(len(GROUP)) - HITS)
HEALTHY_X = 26 + BIG * np.ceil(HITS / 5) + GAP
GOAL = np.column_stack([np.where(ill[GROUP], 26, HEALTHY_X) + BIG * (_seat // 5), 120 - BIG * (_seat % 5)])


def arrived(t):
    """How many dots have landed: (ill, healthy)."""
    down = t >= DEPART + FLIGHT - 1e-9
    return int(down[:HITS].sum()), int(down[HITS:].sum())


SHARE = num(100 * HITS / len(GROUP), 0)
# Every word on the picture. The story for children uses crates, a detector and monsters, with the same dots and numbers.
SAY = {
    "pl": {"all": f"Przykład: {PEOPLE} osób", "ill": f"choruje 2 % z nich, czyli {N_ILL}",
           "test": "Test wykrywa 90 % chorych", "wrong": "i myli się u 5 % zdrowych",
           "plus": "wynik dodatni:", "minus": "wynik ujemny:", "hits": "chorzy:", "alarms": "zdrowi, fałszywy alarm:"},
    "en": {"all": f"Example: {PEOPLE} people", "ill": f"2% of them are ill: {N_ILL}",
           "test": "The test finds 90% of the ill", "wrong": "and is wrong for 5% of the healthy",
           "plus": "positive tests:", "minus": "negative:", "hits": "ill:", "alarms": "healthy, false alarm:"},
}
SAY_KID = {
    "pl": {"all": f"{PEOPLE} skrzynek", "ill": f"w {N_ILL} siedzi potwór",
           "test": "Wykrywacz szuka potwora", "wrong": "pika, ale czasem się myli",
           "plus": "wykrywacz pika:", "minus": "cisza:", "hits": "potwór:", "alarms": "pusto, pomyłka:"},
    "en": {"all": f"{PEOPLE} crates", "ill": f"a monster hides in {N_ILL}",
           "test": "A detector looks for monsters", "wrong": "it beeps, but it makes mistakes",
           "plus": "it beeps:", "minus": "silent:", "hits": "monster:", "alarms": "empty, a mistake:"},
}


def circles(p, xy, r, c, z, edge=WHITE, w=0):
    p.dots(*xy.T, r, c, z=z, edge=edge, w=w)


def crates(p, xy, r, c, z, edge="none", w=0):
    corners = np.array([(-1, -1), (1, -1), (1, 1), (-1, 1)]) * 0.92
    p.polys(xy[:, None] + corners * np.broadcast_to(r, len(xy))[:, None, None], c, z=z, edge=edge, w=w)


def faces(p, xy, size):
    """Two eyes and two teeth on every crate with a monster; size grows from 0 to 1."""
    seen = size > 0.3
    if seen.any():
        xy, size = xy[seen], size[seen]
        eyes = np.concatenate([xy + size[:, None] * (side, 2.2) for side in (-3.4, 3.4)])
        p.dots(*eyes.T, 2.7 * np.tile(size, 2), WHITE, z=7, w=0)
        p.dots(*(eyes + (0.5, -0.4)).T, 1.3 * np.tile(size, 2), INK, z=8, w=0)
        tooth = np.array([(-1.5, 0), (1.5, 0), (0, -3)])
        p.polys([at + k * (tooth + (side, -2.6)) for at, k in zip(xy, size) for side in (-2, 2)], WHITE, z=7)


def draw(p, t, lang):
    scene(p, t, SAY[lang], circles)
    a = float(span(t, LAND + 0.005, LAND + 0.035))
    if a > 0:
        pl = lang == "pl"
        p.text(388, 255, f"{HITS} z nich choruje," if pl else f"{HITS} of them are ill,", 20, PINK, ha="right",
               bold=True, a=a)
        p.text(388, 209, f"ok. {SHARE} %" if pl else f"~{SHARE}%", 46, PINK, ha="right", bold=True, a=a)


def draw_kid(p, t, lang):
    """The same thousand marks as crates; a detector beeps and monsters look out of the crates that hold them."""
    scene(p, t, SAY_KID[lang], crates)
    a = float(span(t, LAND + 0.005, LAND + 0.035))
    if a > 0:
        pl = lang == "pl"
        p.text(388, 234, f"{HITS} z {len(GROUP)}" if pl else f"{HITS} of {len(GROUP)}", 44, PINK, ha="right", bold=True,
               a=a)
        p.text(388, 190, "czyli mniej niż co trzecia" if pl else "less than one in three", 18, PINK, ha="right", bold=True,
               a=a)


def scene(p, t, say, marks):
    shrink = float(span(t, *SPLIT))
    lit = float(span(t, 0.05, 0.10))
    beam = 8 + 390 * float((np.clip(t, *SCAN) - SCAN[0]) / (SCAN[1] - SCAN[0]))
    tested = START[:, 0] < beam if t > SCAN[0] else np.zeros(PEOPLE, bool)

    # the crowd; it steps back as one body when the positive ones leave
    size = 1 - 0.68 * shrink
    place = np.array([8, 206]) * shrink + START * size
    stay = ~positive
    marks(p, place[stay & ~ill], 3.3 * size, [tint(GRAY, 0.5 - 0.14 * shrink)], 2)
    marks(p, place[stay & ill], 3.3 * size + 1.3 * lit, [tint(PINK, lit) if lit else tint(GRAY, 0.5)], 3)

    # the people with a positive result: ring = positive, solid = ill, hollow = healthy
    u = ease((t - DEPART) / FLIGHT)[:, None]
    wait = START[GROUP] * (1 - shrink) + PARTED * shrink
    now = wait * (1 - u) + GOAL * u
    now[:, 0] += 14 * np.sin(np.pi * u[:, 0])
    sick, marked = ill[GROUP], tested[GROUP]
    flash = np.exp(-((beam - START[GROUP][:, 0]) / 22) ** 2) * marked * (t < SCAN[1] + 0.02)
    radius = 3.3 + 1.3 * lit * sick + 1.0 * marked + 3 * flash + (8.6 - 4.3 - 1.3 * sick) * u[:, 0]
    fill = np.array([tint(PINK, lit) if s and lit else tint(BLUE, 0.1) if m else tint(GRAY, 0.5)
                     for s, m in zip(sick, marked)])
    for who in (marked, ~marked):
        if who.any():
            marks(p, now[who], radius[who], fill[who], 6, BLUE if who is marked else "none", 2.0 if who is marked else 0)
    if marks is crates:
        faces(p, now[sick], u[sick, 0])
    if SCAN[0] < t < SCAN[1]:
        p.rect(beam - 16, 4, 16, 240, BLUE, 0.13, z=7)
        p.line([beam, beam], [4, 244], BLUE, 3, z=7)

    # captions of the three steps
    a = 1 - float(span(t, 0.145, 0.16))
    if a > 0:
        p.text(12, 282, say["all"], 22, INK, ha="left", bold=True, a=a)
        p.text(12, 255, say["ill"], 20, PINK, ha="left", bold=True, a=a * lit)
    a = float(span(t, 0.16, 0.18)) * (1 - float(span(t, SPLIT[0] - 0.01, SPLIT[0] + 0.01)))
    if a > 0:
        p.text(12, 282, say["test"], 22, BLUE, ha="left", bold=True, a=a)
        p.text(12, 255, say["wrong"], 20, BLUE, ha="left", a=a)

    # the group of positive results and the answer
    a = float(span(t, SPLIT[1] - 0.025, SPLIT[1]))
    if a > 0:
        hits, alarms = arrived(t)
        p.rect(8, 8, 384, 162, tint(BLUE, 0.05), a, z=1, edge=BLUE, lw=2)
        p.text(16, 152, f"{say['hits']} {hits}", 18, PINK, ha="left", bold=True, a=a, halo=0)
        p.text(HEALTHY_X - 10, 152, f"{say['alarms']} {alarms}", 18, INK, ha="left", bold=True, a=a, halo=0)
        p.text(12, 192, f"{say['minus']} {PEOPLE - len(GROUP)}", 18, GRAY, ha="left",
               a=float(span(t, SPLIT[1] - 0.01, SPLIT[1] + 0.01)))
        p.text(355, 282, say["plus"], 22, BLUE, ha="right", bold=True, a=a)
        p.text(361, 282, str(hits + alarms), 22, BLUE, ha="left", bold=True, a=a)


def live(t, lang):
    hits, alarms = arrived(t)
    share = SHARE + {"pl": " %", "en": "%"}[lang]
    return [({"pl": "wyniki dodatnie", "en": "positive tests"}[lang], str(hits + alarms), BLUE),
            ({"pl": "w tym chorzy", "en": "of them ill"}[lang], f"{hits} ({share})" if t > LAND else str(hits), PINK)]


def live_kid(t, lang):
    hits, alarms = arrived(t)
    both = {"pl": f"{hits} z {len(GROUP)}", "en": f"{hits} of {len(GROUP)}"}[lang]
    return [({"pl": "wykrywacz pika", "en": "the detector beeps"}[lang], str(hits + alarms), BLUE),
            ({"pl": "w środku jest potwór", "en": "a monster is inside"}[lang], both if t > LAND else str(hits), PINK)]


def check():
    total = FOUND * ILL + WRONG * (1 - ILL)
    rule = FOUND * ILL / total  # the formula, in exact fractions
    hits, alarms = int((ill & positive).sum()), int((~ill & positive).sum())  # counting the drawn dots
    assert (ill.sum(), (~ill).sum(), hits, alarms) == (20, 980, 18, 49)
    assert rule == Fraction(hits, hits + alarms) == Fraction(18, 67)
    assert total == Fraction(hits + alarms, PEOPLE)
    assert arrived(LEAVE) == (0, 0) and arrived(0.9) == (hits, alarms)
    assert len({tuple(g) for g in GOAL}) == len(GROUP)  # no two dots share a seat
    rng, n = np.random.default_rng(3), 2_000_000  # a simulated town where everybody draws their own luck
    sick = rng.random(n) < 0.02
    plus = rng.random(n) < np.where(sick, 0.90, 0.05)
    error = np.sqrt(float(rule * (1 - rule)) / plus.sum())
    assert abs(sick[plus].mean() - float(rule)) < 5 * error
    assert Fraction(9, 10) * Fraction(1, 10) / (Fraction(9, 100) + Fraction(1, 10) * Fraction(9, 10)) == Fraction(1, 2)
    for lang in ("pl", "en"):  # the story for children shows the same numbers and keeps its labels apart
        pen = Pen(W)
        for t in (0.13, 0.9):
            draw_kid(pen, t, lang)
        shown = " ".join(str(label) for label, _, _ in pen.labels)
        for number in (1000, 20, 67, 18, 49, 933):
            assert str(number) in shown.split(), f"{number} is missing in the {lang} story for children"
        problems = lint(SimpleNamespace(draw=draw_kid), lang)
        assert not problems, problems
    assert 3 * hits < hits + alarms  # "less than one in three"
