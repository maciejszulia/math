"""Matrix: its two columns are the new axis arrows, and the whole plane follows them."""
import numpy as np
from matplotlib.transforms import Bbox, TransformedBbox

from engine import BLUE, GRAY, GREEN, INK, LINE, ORANGE, num, span, tint

TEX = r"A\,\mathbf{x}=x_1\,\mathbf{a}_1+x_2\,\mathbf{a}_2"
COLORS = {r"\mathbf{a}_1": BLUE, r"\mathbf{a}_2": ORANGE, r"\mathbf{x}": GREEN, r"x_1": GREEN, r"x_2": GREEN}
SYMBOLS = [
    (r"A", INK, {"pl": "macierz: tabelka liczb", "en": "matrix: a table of numbers"}),
    (r"\mathbf{a}_1", BLUE, {"pl": "pierwsza kolumna: nowa strzałka pozioma", "en": "first column: the new horizontal arrow"}),
    (r"\mathbf{a}_2", ORANGE, {"pl": "druga kolumna: nowa strzałka pionowa", "en": "second column: the new vertical arrow"}),
    (r"\mathbf{x}", GREEN, {"pl": "dowolny punkt, tu: punkt litery F", "en": "any point, here: a point of the letter F"}),
]
TEXT = {
    "pl": {
        "title": "Macierz",
        "claim": "Dwie strzałki ruszają całą płaszczyzną.",
        "hook": "Cztery liczby potrafią obrócić cały obraz",
        "see": "Zmieniają się tylko dwie strzałki. Siatka i litera F idą za nimi. Wyznacznik bez znaku mówi, ile razy "
               "zmienia się zielone pole, a minus oznacza odbicie. Gdy litera spłaszcza się do kreski, wyznacznik to 0.",
        "uses": ["obrót i skala w grafice", "warstwy sieci neuronowych", "sterowanie ramieniem robota"],
        "more": "Pomyśl o kratce narysowanej na gumie. Gdy ciągniesz gumę, rysunek zmienia się razem z kratką. Macierz "
                r"$A$ to przepis na taki ruch. Pierwsza kolumna $\mathbf{a}_1$ mówi, gdzie trafia strzałka pozioma "
                r"$(1,0)$. Druga kolumna $\mathbf{a}_2$ mówi, gdzie trafia strzałka pionowa $(0,1)$. Punkt "
                r"$\mathbf{x}=(x_1,x_2)$ leży $x_1$ kroków wzdłuż pierwszej strzałki i $x_2$ kroków wzdłuż drugiej. Po "
                "ruchu liczba kroków zostaje taka sama, zmieniają się tylko strzałki, więc "
                r"$A\,\mathbf{x}=x_1\,\mathbf{a}_1+x_2\,\mathbf{a}_2$. Wyznacznik bez znaku mówi, ile razy zmienia się "
                "pole figury. Gdy wynosi $0$, płaszczyzna spłaszcza się do kreski albo do punktu, a gdy jest ujemny, "
                "litera jest odbita jak w lustrze. Sieci neuronowe robią to samo, ale w tysiącach wymiarów.",
        "task": r"Macierz $A$ ma kolumny $\mathbf{a}_1=(2,0)$ i $\mathbf{a}_2=(1,1)$. Dokąd trafia punkt "
                r"$\mathbf{x}=(3,2)$?",
        "answer": r"Idź trzy kroki wzdłuż pierwszej strzałki: $3\cdot(2,0)=(6,0)$. Idź dwa kroki wzdłuż drugiej: "
                  r"$2\cdot(1,1)=(2,2)$. Dodaj: $A\,\mathbf{x}=(6,0)+(2,2)=(8,2)$.",
    },
    "en": {
        "title": "Matrix",
        "claim": "Two arrows move the whole plane.",
        "hook": "Four numbers can turn a whole picture",
        "see": "Only two arrows change. The grid and the letter F follow them. The determinant without its sign tells "
               "how many times the green area changes; a minus means a mirror image. When the letter goes flat, it is "
               "0.",
        "uses": ["rotation and scale in graphics", "layers of neural networks", "steering a robot arm"],
        "more": "Think of a grid drawn on a sheet of rubber. When you pull the rubber, the drawing changes with the "
                r"squares. A matrix $A$ is a recipe for such a move. The first column $\mathbf{a}_1$ says where the "
                r"horizontal arrow $(1,0)$ lands. The second column $\mathbf{a}_2$ says where the vertical arrow $(0,1)$ "
                r"lands. The point $\mathbf{x}=(x_1,x_2)$ lies $x_1$ steps along the first arrow and $x_2$ steps along "
                "the second. After the move the number of steps is the same and only the arrows are new, so "
                r"$A\,\mathbf{x}=x_1\,\mathbf{a}_1+x_2\,\mathbf{a}_2$. The determinant without its sign says how many "
                "times the area of a shape changes. When it is $0$, the plane is squashed to a line or a point, and "
                "when it is negative, the letter is mirrored. Neural networks do the same in thousands of dimensions.",
        "task": r"The columns of $A$ are $\mathbf{a}_1=(2,0)$ and $\mathbf{a}_2=(1,1)$. Where does the point "
                r"$\mathbf{x}=(3,2)$ land?",
        "answer": r"Take three steps along the first arrow: $3\cdot(2,0)=(6,0)$. Take two steps along the second: "
                  r"$2\cdot(1,1)=(2,2)$. Add them: $A\,\mathbf{x}=(6,0)+(2,2)=(8,2)$.",
    },
}
PERIODIC = True
STILL_KID = 0.045  # in the middle of the rotation

# Name, matrix at progress u, and the moments (share of the loop): start, arrived, leaves, back.
MOVES = [
    ({"pl": "obrót", "en": "rotation"},
     lambda u: [[np.cos(u * np.pi / 2), -np.sin(u * np.pi / 2)], [np.sin(u * np.pi / 2), np.cos(u * np.pi / 2)]],
     (0.01, 0.09, 0.14, 0.21)),
    ({"pl": "rozciągnięcie", "en": "stretch"}, lambda u: [[1 + 0.6 * u, 0], [0, 1]], (0.24, 0.31, 0.37, 0.43)),
    ({"pl": "pochylenie", "en": "shear"}, lambda u: [[1, 0.6 * u], [0, 1]], (0.46, 0.53, 0.59, 0.65)),
    ({"pl": "odbicie", "en": "reflection"}, lambda u: [[1 - 2 * u, 0], [0, 1]], (0.68, 0.78, 0.89, 0.98)),
]
LETTER = np.array([(0.14, 0.1), (0.36, 0.1), (0.36, 0.42), (0.7, 0.42), (0.7, 0.6), (0.36, 0.6), (0.36, 0.74),
                   (0.86, 0.74), (0.86, 0.92), (0.14, 0.92)])
SQUARE = np.array([(0, 0), (1, 0), (1, 1), (0, 1)])
VIEW = (8, 8, 278, 256)  # the plane: x0, y0, x1, y1
O, UNIT = np.array([131.0, 82.0]), 88.0


def state(t):
    """Name of the running move and the matrix at time t."""
    label, move, (start, there, leave, back) = next(m for m in MOVES if t % 1 < m[2][3] + 0.015 or m is MOVES[-1])
    return label, np.array(move(span(t % 1, start, there) - span(t % 1, leave, back)), float)


def moved(a, points):
    """x1 steps along the first column plus x2 steps along the second, in canvas units."""
    points = np.asarray(points, float)
    return O + UNIT * (points[..., :1] * a[:, 0] + points[..., 1:] * a[:, 1])


def draw(p, t, lang):
    label, a = state(t)
    x0, y0, x1, y1 = VIEW
    window = TransformedBbox(Bbox([(x0, y0), (x1, y1)]), p.ax.transData)
    steps = np.arange(-8, 8.1, 0.5)
    mesh = [[(s, -8), (s, 8)] for s in steps] + [[(-8, s), (8, s)] for s in steps]
    whole = [float(s).is_integer() for s in steps] * 2
    for matrix, colour, width in ((np.eye(2), LINE, 0.7), (a, tint(BLUE, 0.4), 1.3)):
        p.lines(moved(matrix, mesh), colour, [width * (1.5 if w else 0.8) for w in whole], 0.55 if colour == LINE else 1,
                z=0 if colour == LINE else 1)
        p.made[-1].set_clip_box(window)
    p.rect(x0, y0, x1 - x0, y1 - y0, "none", edge=LINE, lw=1.2)

    p.line(*moved(np.eye(2), np.vstack([LETTER, LETTER[:1]])).T, GRAY, 1.5, 0.8, z=2, dash=(4, 3))
    p.poly(moved(a, SQUARE), GREEN, 0.13, z=2)
    p.poly(moved(a, LETTER), GREEN, 1, z=5.5, edge=GREEN, w=2.5)  # above the arrows: the flat letter stays visible
    for column, colour in ((0, BLUE), (1, ORANGE)):
        p.arrow(*O, *(O + UNIT * a[:, column]), colour, 6, 20)
    p.dot(*O, 5, INK, w=0)
    p.tex(*O + UNIT * a[:, 0] * 0.5 - 20 * a[:, 1] / np.linalg.norm(a[:, 1]), r"\mathbf{a}_1", 26, BLUE)
    p.tex(*O + UNIT * a[:, 1] + 17 * a[:, 1] / np.linalg.norm(a[:, 1]), r"\mathbf{a}_2", 26, ORANGE)
    p.text((x0 + x1) / 2, 275, label[lang], 25, bold=True)

    left, right, top, bottom = 288, 394, 226, 134
    for x, d in ((left, 7), (right, -7)):
        p.line([x + d, x, x, x + d], [top, top, bottom, bottom], INK, 2.5)
    for column, colour, x in ((0, BLUE, 338), (1, ORANGE, 387)):
        p.tex(x - 16, 246, rf"\mathbf{{a}}_{column + 1}", 26, colour)
        for row in (0, 1):
            p.text(x, 203 - 46 * row, num(a[row, column], 1, lang), 21, colour, ha="right", bold=True)
    p.text(341, 98, {"pl": "wyznacznik", "en": "determinant"}[lang], 18, GRAY)
    p.text(341, 60, num(np.linalg.det(a), 1, lang), 30, GREEN, bold=True)


def live(t, lang):
    _, a = state(t)
    sep = {"pl": "; ", "en": ", "}[lang]
    return [({"pl": "koniec strzałki a₁", "en": "tip of arrow a₁"}[lang],
             f"({num(a[0, 0], 1, lang)}{sep}{num(a[1, 0], 1, lang)})", BLUE),
            ({"pl": "wyznacznik (zmiana pola)", "en": "determinant (change of area)"}[lang],
             num(np.linalg.det(a), 1, lang), GREEN)]


def check():
    def area(q):  # signed shoelace area
        x, y = q.T
        return (x @ np.roll(y, -1) - y @ np.roll(x, -1)) / 2

    signs = []
    for t in np.linspace(0, 1, 200):  # the area of the drawn letter against the determinant
        name, a = state(t)
        drawn = (moved(a, LETTER) - O) / UNIT
        assert np.allclose(drawn, LETTER @ a.T)
        assert abs(area(drawn) / area(LETTER) - np.linalg.det(a)) < 1e-9
        if name["en"] == "rotation":  # a rotation keeps every distance
            assert np.allclose(np.linalg.norm(drawn - drawn[0], axis=1), np.linalg.norm(LETTER - LETTER[0], axis=1))
        signs.append(np.linalg.det(a))
    assert min(signs) < -0.99 and max(signs) > 1.59
    assert np.allclose(state(0)[1], np.eye(2)) and np.allclose(state(0.999)[1], np.eye(2))
    assert np.allclose(np.array([[2, 1], [0, 1]]) @ [3, 2], [8, 2])
