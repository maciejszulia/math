"""The same cards for a seven-year-old who has played a few computer games: a question, a few short
sentences, and something to try at home.

Every sentence is meant to be true as it stands. The claims about games come from the code of Half-Life that Valve published,
https://github.com/ValveSoftware/halflife: FInViewCone in dlls/combat.cpp takes a dot product, dlls/headcrab.cpp asks
for more than 0.5, and pm_shared/pm_shared.c lets go of a floor whose normal has an upward part below 0.7.
"""
KIDS = {
    "ai": {
        "vector": {
            "pl": ("Gdzie mieszka słowo „pies”?",
                   "W grze miejsce to trzy liczby: w prawo, w przód, w górę. Komputer daje liczby także słowom. Podobne "
                   "słowa mają zwykle podobne liczby. Dlatego zwierzęta stoją na mapie razem.",
                   "Policz kroki od drzwi do łóżka: w przód i w prawo. Te dwie liczby to wektor."),
            "en": ("Where does the word “dog” live?",
                   "In a game a place is three numbers: right, forward, up. A computer gives numbers to words too. "
                   "Similar words usually have similar numbers. So the animals stand together on the map.",
                   "Count the steps from your door to your bed, forward and right. Those two numbers are a vector."),
        },
        "dot_product": {
            "pl": ("Skąd potwór wie, że cię widzi?",
                   "Niebieska strzałka: tam patrzy potwór. Pomarańczowa: tam jesteś ty. Gra sprawdza, jak bardzo "
                   "strzałki się zgadzają. Więcej niż pół i nic cię nie zasłania? Potwór cię widzi. "
                   "Tak liczy to potwór w grze.",
                   "Patrz przed siebie i trzymaj palec obok ucha. Przesuwaj go do przodu, aż go zobaczysz. To brzeg "
                   "twojego widzenia."),
            "en": ("How does the monster know it sees you?",
                   "Blue arrow: the monster looks there. Orange arrow: you are there. The game checks how well the "
                   "arrows agree. More than a half and nothing hides you? The monster sees you. "
                   "A monster in a game does it too.",
                   "Look straight ahead and hold a finger by your ear. Move it forward until you see it. That is the "
                   "edge of your view."),
        },
        "matrix": {
            "pl": ("Co obraca świat, gdy ruszasz myszką?",
                   "Ruszasz myszką i cały widok się obraca. Robi to mała tabelka z liczbami. Jedna tabelka obraca, inna "
                   "rozciąga, a inna przechyla. Patrz na zieloną literę F: tak działa tabelka.",
                   "Powiększ zdjęcie w telefonie dwoma palcami. Telefon liczy to właśnie taką tabelką."),
            "en": ("What turns the world with your mouse?",
                   "You move the mouse and the whole view turns. A small table of numbers does it. One table turns, "
                   "another stretches, another tilts. Watch the green letter F: that is the table at work.",
                   "Zoom a photo on a phone with two fingers. The phone uses just such a table."),
        },
        "svd": {
            "pl": ("Po ilu warstwach poznasz smoka?",
                   "Obraz to stos warstw, jak naklejki jedna na drugiej. Pierwsza warstwa to tylko wielka plama. Każda "
                   "następna poprawia mniej. Litera k liczy warstwy. Przy ośmiu poznajesz smoka.",
                   "Zmruż oczy i popatrz na ten obrazek. Zostają wielkie plamy, jak w pierwszych warstwach."),
            "en": ("How many layers show the dragon?",
                   "The picture is a pile of layers, like stickers. The first layer is just a big blur. Every next one "
                   "fixes less. The letter k counts the layers. At eight you can tell it is a dragon.",
                   "Squint at this picture. Only the big blurs stay, like in the first layers."),
        },
        "derivative": {
            "pl": ("Jak stromo jest pod twoimi stopami?",
                   "Zielona liczba mówi, jak stromo jest tutaj. Pod górę: więcej niż zero. Na szczycie: zero, bo jest "
                   "płasko. W dół: mniej niż zero. Są gry, w których ze zbyt stromej górki się zsuwasz.",
                   "W aucie popatrz na prędkościomierz. Mówi, jak szybko przybywa kilometrów. To pochodna."),
            "en": ("How steep is it under your feet?",
                   "The green number says how steep it is right here. Uphill: more than zero. At the top: zero, because "
                   "it is flat. Downhill: less than zero. In some games you slide off when it is too steep.",
                   "In a car, look at the speedometer. It says how fast the miles add up. That is a derivative."),
        },
        "chain_rule": {
            "pl": ("Ile razy obróci się czwarte koło?",
                   "Kręcisz pierwszym kołem raz. Drugie kręci się dwa razy szybciej. Trzecie jeszcze trzy razy "
                   "szybciej. Czwarte o połowę wolniej. Dwa razy trzy to sześć, a połowa to trzy.",
                   "Postaw rower do góry kołami i obróć korbę raz. Ile razy obróciło się tylne koło? Uważaj na palce."),
            "en": ("How many times does the fourth wheel turn?",
                   "You turn the first wheel once. The second one spins two times faster. The third one three times "
                   "faster again. The fourth one half as fast. Two times three is six, and half is three.",
                   "Put a bicycle upside down and turn the pedals once. How many times did the back wheel turn? Mind "
                   "your fingers."),
        },
        "gradient_descent": {
            "pl": ("Jak zejść w dolinę bez latarki?",
                   "Jest ciemno, a latarka nie działa. Stopy czują, gdzie jest w dół. Małe kroki: idziesz bardzo długo. "
                   "Za duże: skaczesz z boku na bok. Komputer tak szuka miejsca, gdzie ma najmniej błędów.",
                   "Zamknij oczy i znajdź palcem dno miski. Idź zawsze tam, gdzie czujesz w dół."),
            "en": ("How do you get down without a flashlight?",
                   "It is dark and the flashlight is dead. Your feet feel which way is down. Small steps: it takes very "
                   "long. Too big: you jump from side to side. A computer looks this way for its fewest mistakes.",
                   "Close your eyes and find the bottom of a bowl by touch. Always go where it feels downhill."),
        },
        "neural_network": {
            "pl": ("Jak komputer uczy się na błędach?",
                   "Komputer rysuje granicę między kropkami niebieskimi i pomarańczowymi. Na początku mu nie wychodzi. "
                   "Różowe linie to jego pokrętła. Po każdej próbie trochę je przekręca. Po 400 próbach trafia każdą "
                   "kropkę.",
                   "Rzucaj kulką papieru do kosza. Po każdym pudle popraw rzut tylko trochę. Tak samo uczy się "
                   "komputer."),
            "en": ("How does a computer learn from mistakes?",
                   "The computer draws a border between blue and orange dots. At first it goes wrong. The pink lines "
                   "are its knobs. After every try it turns them a little. After 400 tries it gets every dot right.",
                   "Throw paper balls into a bin. After every miss change your throw just a little. A computer learns "
                   "the same way."),
        },
        "attention": {
            "pl": ("Na które słowo patrzy komputer?",
                   "Słowo u góry pyta: kto do mnie pasuje? Gruba wstążka: patrzę na to słowo mocno. Cienka: prawie nie "
                   "patrzę. Matka patrzy na siebie i na ojca. Tak komputer zbiera podpowiedzi.",
                   "Przeczytaj: kot wypił mleko, bo było smaczne. Co było smaczne? Żeby odpowiedzieć, trzeba spojrzeć "
                   "na inne słowo."),
            "en": ("Which word is the computer looking at?",
                   "The word at the top asks: who fits me? A thick ribbon: I look hard at this word. A thin one: I "
                   "hardly look. Mother looks at herself and at father. This way the computer collects hints.",
                   "Read this: the cat drank the milk because it was tasty. What was tasty? To answer, you look at "
                   "another word."),
        },
        "softmax": {
            "pl": ("Kto dostanie najwięcej tortu?",
                   "Pomarańczowy pasek na dole to tort. Dzieli się nim sześć słów. Kto ma więcej punktów, dostaje "
                   "większy kawałek. Zimno: zwycięzca bierze prawie wszystko. Gorąco: każdy dostaje prawie tyle samo.",
                   "Zacznij pisać wiadomość na telefonie. Klawiatura podpowiada słowa, które mają największą szansę."),
            "en": ("Who gets the biggest piece of cake?",
                   "The orange strip at the bottom is a cake. Six words share it. More points means a bigger piece. "
                   "Cold: the winner takes almost everything. Hot: everybody gets almost the same.",
                   "Start typing a message on a phone. The keyboard suggests the words with the best chance."),
        },
        "bayes": {
            "pl": ("Wykrywacz pika. Czy to potwór?",
                   "W magazynie stoi 1000 skrzynek, a w 20 siedzi potwór. Wykrywacz czasem się myli. Pika przy 67 "
                   "skrzynkach, a potwór jest tylko w 18. Większość piknięć to pomyłka.",
                   "Czujnik dymu piszczy, gdy przypalisz tosta. Zwykle to nie pożar, ale zawsze zawołaj dorosłego."),
            "en": ("The detector beeps. Is it a monster?",
                   "There are 1000 crates, and a monster hides in 20 of them. The detector is sometimes wrong. It beeps "
                   "at 67 crates, but only 18 hide a monster. Most beeps are a mistake.",
                   "A smoke alarm beeps when you burn toast. Usually it is not a fire, but always call a grown-up."),
        },
        "entropy": {
            "pl": ("Po ilu pytaniach znajdziesz potwora?",
                   "Potwór stoi na jednym z ośmiu pól. Słyszysz tylko „tak” albo „nie”. Pytaj: czy jest w lewej "
                   "połowie? Każda odpowiedź odcina połowę pól. Po trzech pytaniach zostaje jedno.",
                   "Niech ktoś pomyśli liczbę od 1 do 8. Pytaj: czy jest większa niż 4? Trzy takie pytania zawsze "
                   "wystarczą."),
            "en": ("How many questions find the monster?",
                   "A monster stands on one of eight fields. You only hear “yes” or “no”. Ask: is it in the left half? "
                   "Every answer cuts away half of the fields. After three questions one field is left.",
                   "Somebody thinks of a number from 1 to 8. Ask: is it more than 4? Three such questions are always "
                   "enough."),
        },
    },
}
