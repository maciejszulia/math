"""The same cards for a reader of the web page who knows secondary-school mathematics.

Every card has four parts, in the order in which a reader needs them:

  claim     the mathematical statement, before any example
  film      what each symbol of the formula does in the moving picture
  why       the reason that makes the formula obvious
  link      how the formula leads to another card

Mathematics stands between dollar signs. [words](card) is a link to another card of the plate. check() recomputes the
numbers in these texts.
"""
import re

import numpy as np

MOST_WORDS = 25  # longest sentence
PARTS = ("claim", "film", "why", "link")
LABELS = {
    "pl": {"film": "Na filmie:", "why": "Dlaczego to działa:", "link": "Połączenie:"},
    "en": {"film": "In the film:", "why": "Why it works:", "link": "Connection:"},
}
THEORY = {
    "ai": {
        "vector": {
            "pl": ("Model zapisuje słowo jako punkt w przestrzeni o 1024 wymiarach.",
                   "Słupki to współrzędne $v_i$. Niebieski punkt to rzut wektora $\\mathbf{v}$ na płaszczyznę. Ta "
                   "płaszczyzna zachowuje 25 % wariancji, czyli jedną czwartą różnic między słowami.",
                   "Współrzędne zamieniają znaczenie na geometrię. Pytanie „które słowa są podobne?” staje się pytaniem "
                   "„które punkty leżą blisko siebie?”. Odległość punktów da się policzyć.",
                   "Dla wektorów o długości 1 zachodzi $|\\mathbf{a}-\\mathbf{b}|^2=2-2\\,\\mathbf{a}\\cdot\\mathbf{b}$. "
                   "Mała odległość i duży [iloczyn skalarny](dot_product) to ta sama informacja."),
            "en": ("The model stores a word as a point in a space of 1024 dimensions.",
                   "The bars are the coordinates $v_i$. The blue point is the projection of the vector $\\mathbf{v}$ onto "
                   "a plane. This plane keeps 25% of the variance: a quarter of the differences between the words.",
                   "Coordinates turn meaning into geometry. The question “which words are similar?” becomes the question "
                   "“which points are close?”. The distance between points can be calculated.",
                   "For vectors of length 1, $|\\mathbf{a}-\\mathbf{b}|^2=2-2\\,\\mathbf{a}\\cdot\\mathbf{b}$. "
                   "A small distance and a large [dot product](dot_product) are the same information."),
        },
        "dot_product": {
            "pl": ("Iloczyn skalarny mierzy zgodność kierunków dwóch wektorów.",
                   "Zielony odcinek to rzut wektora $\\mathbf{b}$ na prostą wektora $\\mathbf{a}$. Rzut ma długość "
                   "$|\\mathbf{b}|\\cos\\theta$ i znak. Przy $\\theta=90^\\circ$ rzut znika, a iloczyn wynosi 0.",
                   "Ten sam wynik daje suma $a_1b_1+a_2b_2+\\dots$, która nie używa kąta. Dlatego kąt da się policzyć "
                   "także w 1024 wymiarach. Przykład z gry: warunek $\\cos\\theta>0{,}5$ znaczy $\\theta<60^\\circ$. "
                   "Taki warunek wyznacza pole widzenia postaci.",
                   "Każda współrzędna wektora $A\\mathbf{x}$ to iloczyn skalarny wiersza [macierzy](matrix) i wektora "
                   "$\\mathbf{x}$."),
            "en": ("The dot product measures how well the directions of two vectors agree.",
                   "The green segment is the projection of the vector $\\mathbf{b}$ onto the line of the vector "
                   "$\\mathbf{a}$. It has the length $|\\mathbf{b}|\\cos\\theta$ and a sign. At $\\theta=90^\\circ$ the "
                   "projection vanishes and the product is 0.",
                   "The sum $a_1b_1+a_2b_2+\\dots$ gives the same result and uses no angle. So an angle can be "
                   "calculated in 1024 dimensions too. An example from a game: the condition $\\cos\\theta>0.5$ means "
                   "$\\theta<60^\\circ$. Such a condition sets the field of view of a character.",
                   "Each coordinate of the vector $A\\mathbf{x}$ is the dot product of a row of the [matrix](matrix) and "
                   "the vector $\\mathbf{x}$."),
        },
        "matrix": {
            "pl": ("Macierz to przekształcenie liniowe. Kolumny macierzy to obrazy wektorów bazy.",
                   "Strzałki $\\mathbf{a}_1$ i $\\mathbf{a}_2$ to kolumny macierzy $A$. Siatka i litera F idą za nimi. "
                   "Wyznacznik to pole zielonego równoległoboku ze znakiem. Minus oznacza odbicie.",
                   "Punkt $\\mathbf{x}$ to $x_1$ kroków wzdłuż pierwszej osi i $x_2$ kroków wzdłuż drugiej. Przekształcenie "
                   "liniowe zachowuje liczbę kroków i zmienia tylko kroki. Dlatego dwie strzałki wyznaczają ruch "
                   "całej płaszczyzny.",
                   "Gdy wyznacznik wynosi 0, obie kolumny leżą na jednej prostej. [Rozkład SVD](svd) składa "
                   "każdą macierz z takich płaskich macierzy."),
            "en": ("A matrix is a linear map. The columns of the matrix are the images of the basis vectors.",
                   "The arrows $\\mathbf{a}_1$ and $\\mathbf{a}_2$ are the columns of the matrix $A$. The grid and the "
                   "letter F follow them. The determinant is the area of the green parallelogram with a sign. "
                   "A minus means a reflection.",
                   "The point $\\mathbf{x}$ is $x_1$ steps along the first axis and $x_2$ steps along the second. "
                   "A linear map keeps the number of steps and changes only the steps. So two arrows set the motion of "
                   "the whole plane.",
                   "When the determinant is 0, both columns lie on one line. The [SVD](svd) builds every matrix from "
                   "such flat matrices."),
        },
        "svd": {
            "pl": ("Każda macierz jest sumą macierzy rzędu 1, ułożonych od największej wagi.",
                   "Różowy pasek to kolumna $\\mathbf{u}_i$, a zielony to wiersz $\\mathbf{v}_i^T$. Ich iloczyn to jedna "
                   "warstwa. Słupek $\\sigma_i$ to waga warstwy. Przy $k=20$ obraz zajmuje 9,4 % liczb.",
                   "Warstwy są wzajemnie prostopadłe, więc błędy się nie mieszają. Kwadrat błędu po $k$ warstwach to suma "
                   "pominiętych $\\sigma_i^2$. Słupki szybko maleją, dlatego mało warstw wystarcza.",
                   "Mapa słów na karcie [Wektor](vector) powstaje tą samą metodą. Jej osie to dwa najważniejsze "
                   "kierunki $\\mathbf{v}_i$."),
            "en": ("Every matrix is a sum of matrices of rank 1, ordered from the largest weight.",
                   "The pink strip is the column $\\mathbf{u}_i$ and the green strip is the row $\\mathbf{v}_i^T$. Their "
                   "product is one layer. The bar $\\sigma_i$ is the weight of the layer. At $k=20$ the picture takes "
                   "9.4% of the numbers.",
                   "The layers are perpendicular to each other, so their errors do not mix. The squared error after $k$ "
                   "layers is the sum of the skipped $\\sigma_i^2$. The bars fall fast, so a few layers are enough.",
                   "The map of words on the card [Vector](vector) comes from the same method. Its axes are the two most "
                   "important directions $\\mathbf{v}_i$."),
        },
        "derivative": {
            "pl": ("Pochodna to nachylenie prostej, która najlepiej przybliża funkcję w punkcie.",
                   "Zielona prosta przechodzi przez dwa punkty krzywej $f$ w odstępie $h$. Gdy $h\\to 0$, prosta staje się "
                   "styczną. Dolny wykres zapisuje jej nachylenie $f'(x)$.",
                   "W dużym powiększeniu gładka krzywa wygląda jak prosta: $f(x+h)\\approx f(x)+f'(x)\\,h$. Na szczycie ta "
                   "prosta jest pozioma, więc $f'(x)=0$.",
                   "Mała zmiana wejścia mnoży się przez $f'(x)$. Gdy funkcje stoją jedna za drugą, działa "
                   "[reguła łańcuchowa](chain_rule)."),
            "en": ("The derivative is the slope of the line that best approximates the function at a point.",
                   "The green line passes through two points of the curve $f$ at the distance $h$. When $h\\to 0$, the line "
                   "becomes the tangent. The lower graph records its slope $f'(x)$.",
                   "Under strong magnification a smooth curve looks like a line: $f(x+h)\\approx f(x)+f'(x)\\,h$. At the "
                   "top this line is horizontal, so $f'(x)=0$.",
                   "A small change of the input is multiplied by $f'(x)$. When functions stand one after another, the "
                   "[chain rule](chain_rule) applies."),
        },
        "chain_rule": {
            "pl": ("Pochodna złożenia funkcji to iloczyn pochodnych.",
                   "Trzy przełożenia to trzy pochodne: 2, 3 i 0,5. Jeden obrót wału $w$ daje "
                   "$2\\cdot 3\\cdot 0{,}5=3$ obroty wału $L$.",
                   "Mała zmiana $dw$ przechodzi przez kolejne etapy. Każdy etap mnoży ją przez swoją pochodną: $du=2\\,dw$, "
                   "potem $dy=3\\,du$, potem $dL=0{,}5\\,dy$. Kolejne mnożenia dają iloczyn, a nie sumę.",
                   "[Sieć neuronowa](neural_network) to takie złożenie warstw. Ta reguła podaje wpływ każdej wagi $w$ na "
                   "błąd $L$."),
            "en": ("The derivative of a composition of functions is the product of the derivatives.",
                   "The three gear ratios are three derivatives: 2, 3 and 0.5. One turn of the shaft $w$ gives "
                   "$2\\cdot 3\\cdot 0.5=3$ turns of the shaft $L$.",
                   "A small change $dw$ passes through the stages. Each stage multiplies it by its derivative: "
                   "$du=2\\,dw$, then $dy=3\\,du$, then $dL=0.5\\,dy$. Repeated multiplication gives a product, not a sum.",
                   "A [neural network](neural_network) is such a composition of layers. This rule gives the influence of "
                   "each weight $w$ on the error $L$."),
        },
        "gradient_descent": {
            "pl": ("Błąd maleje najszybciej w kierunku przeciwnym do gradientu.",
                   "Wysokość to błąd $L(w)$. Trzy kulki mają ten sam start i ten sam wzór. Różni je tylko długość kroku "
                   "$\\eta$: 0,1 jest za mała, 1,5 trafia na dno, a 3,2 przeskakuje dolinę.",
                   "Mały krok $\\mathbf{d}$ zmienia błąd w przybliżeniu o $\\nabla L\\cdot\\mathbf{d}$. Przy stałej "
                   "długości kroku ten iloczyn skalarny jest najmniejszy dla $\\cos\\theta=-1$. Dlatego krok idzie dokładnie przeciw gradientowi, a we wzorze "
                   "stoi minus.",
                   "Kierunek wynika z karty [Iloczyn skalarny](dot_product). Składowe gradientu to "
                   "[pochodne](derivative) błędu po kolejnych wagach."),
            "en": ("The error falls fastest in the direction opposite to the gradient.",
                   "The height is the error $L(w)$. Three balls have the same start and the same formula. Only the step "
                   "size $\\eta$ differs: 0.1 is too small, 1.5 reaches the bottom and 3.2 jumps over the valley.",
                   "A small step $\\mathbf{d}$ changes the error by about $\\nabla L\\cdot\\mathbf{d}$. For a fixed "
                   "step length this dot product is smallest at $\\cos\\theta=-1$. So the step goes exactly against the gradient, and the formula has "
                   "a minus.",
                   "The direction follows from the card [Dot product](dot_product). The components of the gradient are the "
                   "[derivatives](derivative) of the error with respect to each weight."),
        },
        "neural_network": {
            "pl": ("Sieć neuronowa na przemian stosuje macierz i funkcję nieliniową.",
                   "Tło to wynik sieci w każdym punkcie płaszczyzny. Czarna linia to punkty, w których sieć daje obu grupom "
                   "szansę 0,5. Różowe połączenia to wagi z macierzy $W$.",
                   "Bez funkcji $\\sigma$ dwie warstwy to nadal jedna macierz: $W_2(W_1\\mathbf{x})=(W_2W_1)\\,\\mathbf{x}$. "
                   "Granica zostałaby prostą. Dopiero $\\sigma$ pozwala wygiąć granicę w spiralę.",
                   "[Reguła łańcuchowa](chain_rule) liczy gradient błędu, a [spadek gradientu](gradient_descent) "
                   "poprawia $W$ i $\\mathbf{b}$."),
            "en": ("A neural network applies a matrix and a nonlinear function in turn.",
                   "The background is the output of the network at each point of the plane. The black line is the points "
                   "where the network gives both groups the chance 0.5. The pink links are the weights of the matrix $W$.",
                   "Without the function $\\sigma$ two layers are still one matrix: "
                   "$W_2(W_1\\mathbf{x})=(W_2W_1)\\,\\mathbf{x}$. The border would stay a straight line. Only $\\sigma$ lets "
                   "the border bend into a spiral.",
                   "The [chain rule](chain_rule) calculates the gradient of the error, and "
                   "[gradient descent](gradient_descent) corrects $W$ and $\\mathbf{b}$."),
        },
        "attention": {
            "pl": ("Uwaga to średnia ważona. Wagi pochodzą z iloczynów skalarnych.",
                   "Ramka zaznacza jeden wiersz wag. Wagi w wierszu dają razem 100 %. Szerokość pasma to waga, z jaką "
                   "słowo pobiera treść $V$. W tym uproszczeniu $Q=K$, a model uczy się osobnych macierzy.",
                   "Liczba w $QK^T$ to iloczyn skalarny pytania i klucza, czyli ich zgodność. Dla losowych współrzędnych "
                   "o wariancji 1 ta liczba ma odchylenie $\\sqrt{d}$. Dzielenie przez $\\sqrt{d}$ utrzymuje ją w skali 1.",
                   "Zgodność mierzy [iloczyn skalarny](dot_product), a na wagi zamienia ją [softmax](softmax). Pierwiastek "
                   "$\\sqrt{d}$ gra tu rolę temperatury $T$."),
            "en": ("Attention is a weighted average. The weights come from dot products.",
                   "The frame marks one row of weights. The weights in a row add up to 100%. The width of a band is the "
                   "weight with which the word takes the content $V$. In this simplification $Q=K$; a model learns "
                   "separate matrices.",
                   "A number in $QK^T$ is the dot product of a query and a key: their agreement. For random coordinates of "
                   "variance 1 this number has the deviation $\\sqrt{d}$. Division by $\\sqrt{d}$ keeps it at the scale 1.",
                   "The [dot product](dot_product) measures the agreement and [softmax](softmax) turns it into weights. "
                   "The root $\\sqrt{d}$ plays the role of the temperature $T$."),
        },
        "softmax": {
            "pl": ("Softmax zamienia dowolne liczby na rozkład prawdopodobieństwa.",
                   "Liczby $z_i$ stoją w miejscu. Zmienia się tylko temperatura $T$. Przy $T=0{,}1$ faworyt ma 55 %, a przy "
                   "$T=3$ każde słowo ma od 15 % do 18 %.",
                   "Funkcja wykładnicza zamienia różnicę na iloraz: $p_i/p_j=e^{(z_i-z_j)/T}$. Liczy się więc tylko "
                   "przewaga $z_i-z_j$ mierzona w jednostkach $T$. Mianownik pilnuje, żeby suma wynosiła 1.",
                   "Wyższa temperatura wyrównuje szanse, czyli zwiększa [entropię](entropy)."),
            "en": ("Softmax turns any numbers into a probability distribution.",
                   "The numbers $z_i$ stand still. Only the temperature $T$ changes. At $T=0.1$ the favourite has 55%, and "
                   "at $T=3$ each word has from 15% to 18%.",
                   "The exponential function turns a difference into a ratio: $p_i/p_j=e^{(z_i-z_j)/T}$. So only the lead "
                   "$z_i-z_j$ counts, measured in units of $T$. The denominator makes the sum equal 1.",
                   "A higher temperature evens out the chances, so it raises the [entropy](entropy)."),
        },
        "bayes": {
            "pl": ("Twierdzenie Bayesa odwraca warunek: z $P(B|A)$ oblicza $P(A|B)$.",
                   "Przykład ma 1000 osób, w tym 20 chorych. Wynik dodatni dostaje 18 chorych i 49 zdrowych. Zatem "
                   "$P(A|B)=18/67\\approx 27\\,\\%$, chociaż $P(B|A)=90\\,\\%$.",
                   "Część wspólną można policzyć na dwa sposoby: $P(A|B)\\,P(B)=P(B|A)\\,P(A)$. Wzór to ta równość "
                   "podzielona przez $P(B)$. Zdrowych jest 49 razy więcej niż chorych, więc rzadkie "
                   "błędy u zdrowych przeważają.",
                   "Mianownik $P(B)$ sumuje wszystkie możliwości, żeby szanse dały razem 1. Tak samo działa mianownik we "
                   "wzorze [softmax](softmax)."),
            "en": ("Bayes' rule reverses the condition: it calculates $P(A|B)$ from $P(B|A)$.",
                   "The example has 1000 people and 20 of them are ill. The result is positive for 18 ill and 49 healthy "
                   "people. So $P(A|B)=18/67\\approx 27\\%$, although $P(B|A)=90\\%$.",
                   "The common part can be counted in two ways: $P(A|B)\\,P(B)=P(B|A)\\,P(A)$. The formula is this equality "
                   "divided by $P(B)$. The healthy are 49 times as many as the ill, so the rare errors "
                   "among the healthy prevail.",
                   "The denominator $P(B)$ adds up all possibilities, so that the chances sum to 1. The denominator of "
                   "[softmax](softmax) works in the same way."),
        },
        "entropy": {
            "pl": ("Entropia to średnia liczba bitów, którą niesie jeden wynik losowania.",
                   "Słupki to szanse $p_i$ ośmiu pól. Równe szanse dają $H=\\log_2 8=3$ bity. Nierówne szanse z filmu dają "
                   "$H=2$ bity.",
                   "Jeden bit to odpowiedź „tak” albo „nie”, która odcina połowę szans. Pole o szansie $p_i=1/8$ wymaga trzech "
                   "połowień, czyli $-\\log_2 p_i=3$. Entropia uśrednia te liczby z wagami $p_i$.",
                   "Model językowy uczy się tą miarą. Jego błąd to $-\\log_2 p$, gdzie $p$ to szansa, którą "
                   "[softmax](softmax) dał prawdziwemu słowu. Ten błąd zmniejsza [spadek gradientu](gradient_descent)."),
            "en": ("Entropy is the average number of bits that one random result carries.",
                   "The bars are the chances $p_i$ of eight fields. Equal chances give $H=\\log_2 8=3$ bits. The unequal "
                   "chances in the film give $H=2$ bits.",
                   "One bit is a “yes” or “no” that cuts off half of the chances. A field with the chance $p_i=1/8$ needs three halvings, "
                   "so $-\\log_2 p_i=3$. Entropy averages these numbers with the weights $p_i$.",
                   "A language model learns with this measure. Its error is $-\\log_2 p$, where $p$ is the chance that "
                   "[softmax](softmax) gave to the true word. [Gradient descent](gradient_descent) reduces this error."),
        },
    },
}


def plain(text):
    """A text without links; a formula counts as one word."""
    return re.sub(r"\$[^$]+\$", "x", re.sub(r"\[([^\]]+)\]\(\w+\)", r"\1", text))


def check(plate="ai"):
    """Length of every sentence, both languages, every link, and the numbers that the cards do not check themselves."""
    from cards.ai import softmax, svd, vector

    for name, texts in THEORY[plate].items():
        links = {lang: sorted(re.findall(r"\]\((\w+)\)", " ".join(parts))) for lang, parts in texts.items()}
        assert links["pl"] == links["en"] and set(links["pl"]) <= set(THEORY[plate]) - {name}, f"{name}: links"
        for lang, parts in texts.items():
            assert len(parts) == len(PARTS), f"{name}: {lang} parts"
            for s in re.split(r"(?<=[.!?”]) (?=[A-ZŁŚŻ“„x])", plain(" ".join(parts))):
                assert len(s.split()) <= MOST_WORDS, f"{name}: {len(s.split())} words: {s}"

    _, x, _, _, share = vector.atlas()
    assert round(100 * share) == 25 and np.allclose(np.linalg.norm(x, axis=1), 1)
    a, b = x[0], x[1]
    assert np.isclose(((a - b) ** 2).sum(), 2 - 2 * a @ b)
    u, s, v = svd.layers()
    assert round(svd.cost(20), 1) == 9.4
    assert np.isclose(((svd.fractal() - (u[:, :20] * s[:20]) @ v[:20]) ** 2).sum(), (s[20:] ** 2).sum())
    rng = np.random.default_rng(0)
    assert np.isclose((rng.normal(size=(20000, 2, 256)).prod(1).sum(1)).std(), 16, rtol=0.03)  # root of d = 256
    p = np.array([1 / 2, 1 / 4, 1 / 8, 1 / 16, *[1 / 64] * 4])
    assert np.isclose(-(p * np.log2(p)).sum(), 2)
    assert round(100 * softmax.softmax(softmax.Z, 0.1)[0]) == 55
    assert {round(100 * p) for p in softmax.softmax(softmax.Z, 3)} == {15, 16, 17, 18}
    ill, healthy = 1000 * 0.02 * 0.9, 1000 * 0.98 * 0.05
    assert np.isclose(ill, 18) and np.isclose(healthy, 49) and round(100 * ill / (ill + healthy)) == 27 and 980 / 20 == 49
