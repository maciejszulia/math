"""Dot product: the shadow of one arrow on another, and the cosine between real word vectors."""
import numpy as np

from cards.ai.words import cosine, name, vector
from engine import BLUE, GRAY, GREEN, INK, LINE, ORANGE, PINK, WHITE, num, tint

TEX = r"\mathbf{a}\cdot\mathbf{b}=|\mathbf{a}|\,|\mathbf{b}|\,\cos\theta"
COLORS = {r"\mathbf{a}": BLUE, r"\mathbf{b}": ORANGE, r"\cos": GREEN, r"\theta": PINK}
SYMBOLS = [
    (r"\mathbf{a}", BLUE, {"pl": "pierwszy wektor", "en": "first vector"}),
    (r"\mathbf{b}", ORANGE, {"pl": "drugi wektor", "en": "second vector"}),
    (r"\theta", PINK, {"pl": "kąt między nimi", "en": "angle between them"}),
    (r"\cos\theta", GREEN, {"pl": "zgodność kierunków, od −1 do 1", "en": "agreement of directions, −1 to 1"}),
]
TEXT = {
    "pl": {
        "title": "Iloczyn skalarny",
        "claim": "Łączy długości i zgodność dwóch strzałek.",
        "hook": "Jedna liczba mówi, jak blisko siebie są dwa słowa",
        "see": "Strzałka b się obraca, a jej cień na prostej a rośnie i maleje. Po prawej stoją pary słów z prawdziwego "
               "modelu mowy. Słowa o podobnym znaczeniu są zwykle wyżej.",
        "uses": ["szukanie podobnych tekstów i zdjęć", "polecanie filmów i muzyki", "praca siły w fizyce"],
        "more": "Iloczyn skalarny mnoży dwa wektory i daje jedną liczbę. Można go policzyć na dwa sposoby. Z liczb: "
                r"$\mathbf{a}\cdot\mathbf{b}=a_1b_1+a_2b_2+\dots$ Z rysunku: długość $\mathbf{a}$ razy długość cienia, "
                r"który $\mathbf{b}$ rzuca na prostą $\mathbf{a}$, ze znakiem minus, gdy cień pada w przeciwną stronę "
                r"niż $\mathbf{a}$. Oba sposoby dają to samo. Strzałki zgodne mają $\cos\theta=1$, prostopadłe $0$, a "
                "przeciwne $-1$. Model językowy trzyma każde słowo jako wektor, więc ten sam rachunek mówi mu, które "
                "słowa są sobie bliskie. Liczby przy parach należą do angielskich słów (dog, cat), a polskie podpisy to "
                "tłumaczenia.",
        "task": r"Policz $\mathbf{a}\cdot\mathbf{b}$ i $\cos\theta$ dla $\mathbf{a}=(3,4)$ i $\mathbf{b}=(4,3)$.",
        "answer": r"$\mathbf{a}\cdot\mathbf{b}=3\cdot4+4\cdot3=24$. Obie długości to $5$, więc "
                  r"$\cos\theta=\frac{24}{5\cdot5}=0{,}96$. Strzałki patrzą prawie w tę samą stronę.",
    },
    "en": {
        "title": "Dot product",
        "claim": "It joins the lengths and agreement of two arrows.",
        "hook": "One number says how close two words are",
        "see": "Arrow b turns and its shadow on the line of a grows and shrinks. On the right, word pairs from a real "
               "speech model. Words with similar meaning are usually higher.",
        "uses": ["finding similar texts and photos", "recommending films and music", "work done by a force"],
        "more": "The dot product multiplies two vectors and gives one number. There are two ways to get it. From the "
                r"numbers: $\mathbf{a}\cdot\mathbf{b}=a_1b_1+a_2b_2+\dots$ From the picture: the length of $\mathbf{a}$ "
                r"times the shadow that $\mathbf{b}$ casts on the line of $\mathbf{a}$, with a minus when the shadow "
                r"falls opposite to $\mathbf{a}$. Both ways agree. Arrows that point the same way have $\cos\theta=1$, "
                "perpendicular ones $0$, opposite ones $-1$. A language model keeps every word as a vector, so the same "
                "sum tells it which words are close to each other.",
        "task": r"Find $\mathbf{a}\cdot\mathbf{b}$ and $\cos\theta$ for $\mathbf{a}=(3,4)$ and $\mathbf{b}=(4,3)$.",
        "answer": r"$\mathbf{a}\cdot\mathbf{b}=3\cdot4+4\cdot3=24$. Both lengths are $5$, so "
                  r"$\cos\theta=\frac{24}{5\cdot5}=0.96$. The arrows point almost the same way.",
    },
}
PERIODIC = True
STILL = 0.13  # a clearly positive product

O, A, B = np.array([125.0, 88.0]), 108.0, 100.0  # origin and the two lengths
AXIS, ZERO, UNIT = 277.0, 150.0, 116.0  # the cosine scale on the right
PAIRS = [("two", "three"), ("dog", "cat"), ("dog", "Paris")]


def theta(t):
    """Swings between 20 and 160 degrees and comes back."""
    return np.radians(90 - 70 * np.cos(2 * np.pi * t))


def draw(p, t, lang):
    angle = theta(t)
    c, s = np.cos(angle), np.sin(angle)
    tip, shadow = O + B * np.array([c, s]), O[1] - 15

    p.grid(15, 28, 245, 218, 20)
    p.line([15, 235], [O[1], O[1]], GRAY, 1.2, 0.7)
    p.poly([O, tip, (tip[0], O[1])], GREEN, 0.1)
    p.line([tip[0], tip[0]], [tip[1], shadow], GRAY, 1.6, dash=(4, 3))
    p.line([O[0], tip[0]], [shadow, shadow], GREEN, 8, cap="butt")
    p.arc(*O, 32, 0, angle, PINK, 3)
    p.arrow(*O, O[0] + A, O[1], BLUE, 5.5, 18)
    p.arrow(*O, *tip, ORANGE, 5.5, 18)
    p.dot(*O, 4.5, INK, w=0)
    far = max(47, 12 / np.sin(angle / 2))  # a narrow angle pushes its name outwards
    p.tex(O[0] + far * np.cos(angle / 2), O[1] + far * np.sin(angle / 2), r"\theta", 24, PINK)
    p.tex(O[0] + A + 13, O[1] + 1, r"\mathbf{a}", 28, BLUE)
    p.tex(O[0] + (B + 15) * c, O[1] + (B + 15) * s, r"\mathbf{b}", 28, ORANGE)
    p.tex(O[0] + np.clip(B * c / 2, -55, 55), shadow - 21, r"|\mathbf{b}|\cos\theta", 21, INK,
          {r"\mathbf{b}": ORANGE, r"\cos": GREEN, r"\theta": PINK})
    p.tex(15, 262, rf"\cos\theta={num(c, 2, lang, tex=True)}", 34, INK, {r"\cos": GREEN, r"\theta": PINK}, ha="left")

    p.line([AXIS, AXIS], [ZERO - UNIT, ZERO + UNIT], GRAY, 1.5)
    for v in (-1, 0, 1):
        p.line([AXIS - 6, AXIS + 6], [ZERO + v * UNIT] * 2, GRAY, 1.5)
        p.text(AXIS - 12, ZERO + v * UNIT, num(v, 0), 18, GRAY, ha="right")
    p.rect(AXIS - 4.5, min(ZERO, ZERO + c * UNIT), 9, abs(c) * UNIT, GREEN)
    p.dot(AXIS, ZERO + c * UNIT, 8, GREEN)
    for left, right in PAIRS:
        value = cosine(left, right)
        near = abs(c - value) < 0.09  # lights up as the marker passes
        y = ZERO + value * UNIT
        p.line([AXIS + 10, AXIS + 18], [y, y], INK, 3 if near else 1.5)
        p.text(AXIS + 23, y, f"{name(left, lang)}, {name(right, lang)}", 18, INK if near else GRAY, ha="left", bold=near)


def live(t, lang):
    angle = theta(t)
    share = num(100 * np.cos(angle), 0, lang)
    return [({"pl": "kąt między strzałkami", "en": "angle between the arrows"}[lang], f"{np.degrees(angle):.0f}°", PINK),
            ({"pl": "cień strzałki b", "en": "shadow of arrow b"}[lang], share + {"pl": " %", "en": "%"}[lang], GREEN)]


# The child's version: a monster looks to the right and you walk around it.
MONSTER, WALK = np.array([104.0, 146.0]), 76.0
SEES = 0.5  # m_flFieldOfView of the headcrab in the published Half-Life code, "as a dotproduct result"
STILL_KID = 0.11
GAME = {
    "pl": {"yes": "Potwór cię widzi!", "no": "Potwór cię nie widzi", "looks": "tam patrzy", "you": "ty", "agree": "zgodność",
           "above": "widzi", "below": "nie widzi", "label": "zgodność strzałek", "monster": "potwór"},
    "en": {"yes": "The monster sees you!", "no": "It does not see you", "looks": "it looks here", "you": "you",
           "agree": "agreement", "above": "sees", "below": "does not", "label": "how well the arrows agree",
           "monster": "the monster"},
}


def draw_kid(p, t, lang):
    words, angle = GAME[lang], 2 * np.pi * t
    way = np.array([np.cos(angle), np.sin(angle)])
    seen, you = way[0] > SEES, MONSTER + WALK * way
    p.text(200, 279, words["yes" if seen else "no"], 27, PINK if seen else GRAY, bold=True)

    edge, rim = np.arccos(SEES), np.linspace(0, 2 * np.pi, 90)
    cone = np.linspace(-edge, edge, 40)
    p.poly([MONSTER, *(MONSTER + 102 * np.column_stack([np.cos(cone), np.sin(cone)]))], PINK if seen else GRAY, 0.15)
    p.line(MONSTER[0] + WALK * np.cos(rim), MONSTER[1] + WALK * np.sin(rim), LINE, 1.5, dash=(4, 4), z=2)
    p.arrow(*MONSTER, 214, MONSTER[1], BLUE, 5.5, 18)
    p.text(221, MONSTER[1], words["looks"], 18, BLUE, ha="left")
    p.arrow(*MONSTER, *(MONSTER + (WALK - 15) * way), ORANGE, 5.5, 18)
    for leg in np.radians([55, 90, 125, -55, -90, -125]):  # the monster, from above
        foot = np.array([np.cos(leg), np.sin(leg)])
        p.line(*zip(MONSTER + 16 * foot, MONSTER + 34 * foot + (4, 0)), INK, 5, z=5)
    p.dot(*MONSTER, 22, INK, z=6, w=0)
    for side in (-9, 9):
        p.dot(MONSTER[0] + 12, MONSTER[1] + side, 6, WHITE, z=7, w=0)
        p.dot(MONSTER[0] + 14.5, MONSTER[1] + side, 2.8, INK, z=8, w=0)
    p.dot(*you, 13, ORANGE, z=8, w=2)
    above = 1 if way[1] > -0.2 else -1  # the name stays on the outer side of the walk
    p.text(you[0], you[1] + 25 * above, words["you"], 20, ORANGE, bold=True)

    bar = lambda value: 142 + 104 * value  # the scale on the right, from -1 to 1
    p.rect(348, bar(-1), 12, bar(SEES) - bar(-1), GRAY, 0.25)
    p.rect(348, bar(SEES), 12, bar(1) - bar(SEES), PINK, 0.4)
    for value, name in ((1, "1"), (SEES, "½"), (0, "0"), (-1, "−1")):
        p.text(366, bar(value), name, 18, GRAY, ha="left")
    p.text(340, bar(0.75), words["above"], 18, PINK, ha="right")
    p.text(340, bar(-0.75), words["below"], 18, GRAY, ha="right")
    p.dot(354, bar(way[0]), 10, GREEN, z=8)
    p.text(282, 104, num(way[0], 2, lang), 34, GREEN, bold=True)


def live_kid(t, lang):
    words, value = GAME[lang], np.cos(2 * np.pi * t)
    return [(words["label"], num(value, 2, lang), GREEN),
            (words["monster"], words["above" if value > SEES else "below"], PINK if value > SEES else GRAY)]


def check():
    for t in np.linspace(0, 1, 361)[:-1] + 1e-4:  # more than a half means less than 60 degrees to either side
        assert (live_kid(t, "en")[1][1] == "sees") == (abs((360 * t + 180) % 360 - 180) < 60)
    for left, right in PAIRS:  # law of cosines instead of the dot product
        a, b = vector(left), vector(right)
        la, lb, far = (float(np.sqrt((x ** 2).sum())) for x in (a, b, a - b))
        assert abs((la ** 2 + lb ** 2 - far ** 2) / (2 * la * lb) - cosine(left, right)) < 1e-9
    assert cosine("two", "three") > cosine("dog", "cat") > cosine("dog", "Paris")
    for t in np.linspace(0, 1, 50):  # the drawn shadow equals a.b / |a|
        angle = theta(t)
        a, b = np.array([A, 0]), B * np.array([np.cos(angle), np.sin(angle)])
        assert abs(a @ b / A - B * np.cos(angle)) < 1e-9
    assert np.isclose(np.dot([3, 4], [4, 3]) / 25, 0.96)
