"""Vector: a word is a list of 1024 numbers, and a list of numbers is a place on a map."""
import functools

import numpy as np

from cards.ai.words import EN, GROUP, VECTORS, name
from engine import BLUE, GRAY, INK, LINE, ORANGE, ease, num, plane, tint

TEX = r"\mathbf{v}=(v_1,\,v_2,\,\dots,\,v_{1024})"
COLORS = {r"\mathbf{v}": BLUE, r"v_1": ORANGE, r"v_2": ORANGE, r"v_{1024}": ORANGE}
SYMBOLS = [
    (r"\mathbf{v}", BLUE, {"pl": "wektor: jedno słowo, jeden punkt na mapie", "en": "vector: one word, one point on the map"}),
    (r"v_1", ORANGE, {"pl": "pierwsza liczba z listy", "en": "first number of the list"}),
    (r"v_{1024}", ORANGE, {"pl": "ostatnia liczba z listy", "en": "last number of the list"}),
]
TEXT = {
    "pl": {
        "title": "Wektor",
        "claim": "Lista liczb to miejsce na mapie.",
        "hook": "Dla tego modelu słowo „pies” to 1024 liczby",
        "see": "Słupki to liczby jednego słowa. Gdy się zmieniają, niebieski punkt tego słowa wędruje po mapie. Podobne słowa leżą "
               "zwykle blisko siebie. Mapa to cień 1024 liczb na dwóch osiach, więc część informacji ginie.",
        "uses": ["słowa w modelach językowych", "wyszukiwanie po znaczeniu", "położenie i prędkość w fizyce"],
        "more": r"Miejsce na mapie to dwie liczby: ile na wschód i ile na północ. Wektor $\mathbf{v}$ to taki sam zapis, "
                "tylko dłuższy. Liczba $v_1$ jest pierwsza na liście, $v_2$ druga, a $v_{1024}$ ostatnia. Te wektory "
                "pochodzą z prawdziwego modelu mowy Whisper, który sam ustawił liczby w czasie nauki; na rysunku każdy "
                "wektor ma długość $1$. Pojedyncza liczba zwykle nic nie znaczy, ale całe listy słów o podobnym "
                "znaczeniu są zwykle do siebie podobne. Są wyjątki: ryba leży tu bliżej liczby dwa niż kota. Mapy w "
                "$1024$ wymiarach nie da się narysować, więc rysunek pokazuje jej cień na dwóch osiach, wzdłuż których "
                r"te $24$ słowa różnią się najbardziej. Dwie osie niosą tylko około $25\,\%$ różnic między słowami, "
                "reszta ginie. Wektory policzono dla słów angielskich (dog, cat, two), a polskie podpisy to "
                "tłumaczenia.",
        "task": r"Trzy słowa mają na przykładzie tylko po dwie liczby: $\mathbf{a}=(1,2)$, $\mathbf{b}=(2,2)$, "
                r"$\mathbf{c}=(5,5)$. Które słowo leży najbliżej $\mathbf{a}$?",
        "answer": r"Odległość liczysz z twierdzenia Pitagorasa. Od $\mathbf{a}$ do $\mathbf{b}$: "
                  r"$\sqrt{(2-1)^2+(2-2)^2}=1$. Od $\mathbf{a}$ do $\mathbf{c}$: $\sqrt{(5-1)^2+(5-2)^2}=\sqrt{25}=5$. "
                  r"Najbliżej leży $\mathbf{b}$.",
    },
    "en": {
        "title": "Vector",
        "claim": "A list of numbers is a place on a map.",
        "hook": "To this model the word “dog” is 1024 numbers",
        "see": "The bars are the numbers of one word. As they change, the blue point of the word travels over the map. Similar words "
               "usually lie close together. The map is a shadow of 1024 numbers on two axes, so some information is lost.",
        "uses": ["words in language models", "search by meaning", "position and velocity in physics"],
        "more": r"A place on a map is two numbers: how far east and how far north. A vector $\mathbf{v}$ is the same "
                "kind of record, only longer. The number $v_1$ is first on the list, $v_2$ is second and $v_{1024}$ is "
                "last. These vectors come from a real speech model, Whisper, which set the numbers itself while "
                "learning; in the picture every vector has length $1$. A single number usually means nothing, but whole "
                "lists of words with similar meaning are usually alike. There are exceptions: here fish lies closer to "
                "two than to cat. Nobody can draw a map in $1024$ dimensions, so the picture shows its shadow on the "
                r"two axes along which these $24$ words differ most. The two axes carry only about $25\,\%$ of the "
                "differences between the words; the rest is lost. The vectors belong to English words; the Polish "
                "version of this card shows translations.",
        "task": r"In this example three words have only two numbers each: $\mathbf{a}=(1,2)$, $\mathbf{b}=(2,2)$, "
                r"$\mathbf{c}=(5,5)$. Which word lies closest to $\mathbf{a}$?",
        "answer": r"The distance comes from the Pythagorean theorem. From $\mathbf{a}$ to $\mathbf{b}$: "
                  r"$\sqrt{(2-1)^2+(2-2)^2}=1$. From $\mathbf{a}$ to $\mathbf{c}$: $\sqrt{(5-1)^2+(5-2)^2}=\sqrt{25}=5$. "
                  r"The closest one is $\mathbf{b}$.",
    },
}
PERIODIC = True
STILL = 0.04  # the word "dog"

TOUR = ["dog", "cat", "Tokyo", "Moscow", "Tuesday", "Thursday", "two", "three"]  # pairs of near words, then a long jump
GROUPS = {  # label, its place on the map
    "animals": ({"pl": "zwierzęta", "en": "animals"}, (-0.20, 0.235)),
    "cities": ({"pl": "miasta", "en": "cities"}, (0.24, 0.44)),
    "days": ({"pl": "dni", "en": "days"}, (0.03, -0.36)),
    "numbers": ({"pl": "liczby", "en": "numbers"}, (-0.33, -0.16)),
}
SHOWN = [*range(14), 1023]  # the numbers drawn as bars
NAMED = {0: r"v_1", 1: r"v_2", 2: r"v_3", 14: r"v_{1024}"}  # bars that also show their number
ROWS = np.array([244.0, 220.0, 196.0, *(177.0 - 11.5 * np.arange(11)), 22.0])
MAP = (160, 8, 232, 284)
at = plane(*MAP, (-0.56, 0.535), (-0.72, 0.62))  # equal scale on both axes


@functools.cache
def atlas():
    """Unit vectors of the words, their mean, the two main axes and the share of variance on them."""
    keep = [i for i, g in enumerate(GROUP) if g in GROUPS]
    x = VECTORS[keep] / np.linalg.norm(VECTORS[keep], axis=1, keepdims=True)
    mean = x.mean(0)
    _, s, axes = np.linalg.svd(x - mean, full_matrices=False)
    axes = axes[:2]
    city = x[[GROUP[i] == "cities" for i in keep]].mean(0) - mean
    axes = axes * np.sign(axes @ city)[:, None]  # the sign of an axis is free: cities go to the upper right
    return [EN[i] for i in keep], x, mean, axes, float((s[:2] ** 2).sum() / (s ** 2).sum())


def project(v):
    _, _, mean, axes, _ = atlas()
    return (v - mean) @ axes.T


def state(t):
    """Words before and after the running move, its progress and the 1024 numbers on display."""
    words, x, *_ = atlas()
    step = (t % 1) * len(TOUR)
    i = int(step)
    u = float(ease((step - i - 0.68) / 0.32))
    one, two = TOUR[i], TOUR[(i + 1) % len(TOUR)]
    return one, two, u, (1 - u) * x[words.index(one)] + u * x[words.index(two)]


@functools.cache
def outline(group):
    """Convex hull of a group on the map."""
    words, x, *_ = atlas()
    points = project(x[[GROUP[EN.index(w)] == group for w in words]])
    angles = np.linspace(0, 2 * np.pi, 90)
    far = points[np.argmax(points @ np.array([np.cos(angles), np.sin(angles)]), axis=0)]
    return far[np.r_[True, np.abs(np.diff(far, axis=0)).sum(1) > 0]]


def draw(p, t, lang):
    words, x, _, _, share = atlas()
    one, two, u, v = state(t)
    for word, a in ((one, 1 - ease(8 * u - 3)), (two, ease(8 * u - 4))):  # one name is always on display
        if a > 0.02:
            p.text(8, 275, name(word, lang), 28, BLUE, ha="left", bold=True, a=a)
    middle, size = 119.0, 34 / np.abs(x[[words.index(w) for w in TOUR]][:, SHOWN]).max()
    p.line([middle, middle], [ROWS[0] + 9, ROWS[-2] - 7], GRAY, 1.2, 0.8)
    p.line([middle, middle], [ROWS[-1] - 9, ROWS[-1] + 9], GRAY, 1.2, 0.8)
    for n, (y, value) in enumerate(zip(ROWS, v[SHOWN])):
        tall = 14 if n in NAMED else 8
        p.rect(min(middle, middle + size * value), y - tall / 2, abs(size * value), tall, ORANGE, z=4)
        if n in NAMED and n != 14:
            p.tex(8, y, NAMED[n], 20, ORANGE, ha="left")
            p.text(84, y, num(value, 2, lang), 18, INK, ha="right")
    p.tex(8, ROWS[-1], NAMED[14], 20, ORANGE, ha="left")
    p.dots([middle] * 3, (ROWS[-2] + ROWS[-1]) / 2 + np.array([-6, 0, 6]), 1.5, GRAY, w=0)

    p.rect(*MAP, "none", edge=LINE, lw=1.2)
    for group, (label, place) in GROUPS.items():
        hull = np.column_stack(at(*outline(group).T))
        p.poly(hull, tint(GRAY, 0.2), z=1, edge=tint(GRAY, 0.2), w=14)
        p.text(*at(*place), label[lang], 20, INK)
    p.dots(*at(*project(x).T), 4.5, GRAY, z=4)
    spot = np.array(at(*project(v)))
    p.dot(*spot, 16, BLUE, 0.2, w=0)
    p.dot(*spot, 9, BLUE)
    p.text(MAP[0] + MAP[2] / 2, 24, {"pl": f"mapa: {100 * share:.0f} % różnic", "en": f"map: {100 * share:.0f}% of differences"}[lang],
           18, GRAY)


def live(t, lang):
    one, two, u, v = state(t)
    return [({"pl": "słowo", "en": "word"}[lang], name(one if u < 0.5 else two, lang), BLUE),
            ({"pl": "pierwsza liczba v₁", "en": "first number v₁"}[lang], num(v[0], 3, lang), ORANGE)]


def check():
    words, x, mean, _, share = atlas()
    d2 = ((x[:, None] - x[None]) ** 2).sum(2)  # classical scaling: the same map from the distances alone
    j = np.eye(len(x)) - 1 / len(x)
    values, vectors = np.linalg.eigh(-j @ d2 @ j / 2)
    assert abs(values[-2:].sum() / values.sum() - share) < 1e-9 and 0.24 < share < 0.26
    other, here = vectors[:, -2:] * np.sqrt(values[-2:]), project(x)
    pairs = lambda q: np.linalg.norm(q[:, None] - q[None], axis=2)
    assert np.allclose(pairs(other), pairs(here))
    for one, two in zip(TOUR[::2], TOUR[1::2]):  # "similar words lie close", measured in all 1024 numbers
        mine = d2[words.index(one)]
        strangers = [mine[n] for n, w in enumerate(words) if GROUP[EN.index(w)] != GROUP[EN.index(one)]]
        assert mine[words.index(two)] < min(strangers)
    fish = d2[words.index("fish")]
    assert fish[words.index("two")] < fish[words.index("cat")]  # the exception named in the text
    assert x.shape == (24, 1024)
    assert np.hypot(1, 0) == 1 and np.hypot(4, 3) == 5
