// "Living things": cards about people, animals, the Earth and the sea, each with one moving picture and one slider.
//   CARDS        texts in two languages; `source` is the page that confirms the sentences, `more` the other pages
//   NEURONS      counted neurons, from the smallest number to the largest
//   drawCard(pen, t, id, v)   v is the value of the card's slider
//   drawNeurons(pen, t, list, lang)
// The same t and v give the same picture.
import { W, H, WHITE, INK, GRAY, LINE, BLUE, ORANGE, GREEN, PINK, YELLOW, CLAY, tint, shade, clamp, lerp, ease } from "../kit.js";

const WIKI = "https://en.wikipedia.org/wiki/", PLWIKI = "https://pl.wikipedia.org/wiki/";
const GLIRES = "https://pmc.ncbi.nlm.nih.gov/articles/PMC3237106/"; // Herculano-Houzel et al. 2011, mouse, hamster, rabbit
const CARNIVORES = "https://pmc.ncbi.nlm.nih.gov/articles/PMC5733047/"; // Jardim-Messeder et al. 2017, cat and dog

// ---------------------------------------------------------------- texts

const slider = (min, max, step, value, pl, en) => ({ min, max, step, value, pl, en });
const words = (name, ask, parts, funny, think) => ({ name, ask, parts, funny, think });
const card = (group, id, source, more, control, pl, en) => ({ id, group, source, more, slider: control, pl: words(...pl), en: words(...en) });

export const CARDS = [
  card("human", "human", WIKI + "Human", ["https://www.nhm.ac.uk/discover/are-we-really-made-of-stardust.html"],
    slider(0, 3, 1, 0, "Co robi człowiek?", "What does a human do?"),
    ["Człowiek", "Kim jest człowiek?",
      ["Człowiek to zwierzę, które opowiada, liczy i pyta.", "Ludzie żyją w grupach i opiekują się dziećmi.", "Większość pierwiastków w twoim ciele powstała w gwiazdach."],
      "Nosisz w sobie kawałki dawnych gwiazd. A wyglądasz całkiem zwyczajnie!", "O co chcesz zapytać cały wszechświat?"],
    ["Human", "What is a human?",
      ["A human is an animal that tells stories, counts and asks.", "People live in groups and take care of children.", "Most elements in your body were made inside stars."],
      "You carry bits of old stars. And you look quite ordinary!", "What would you like to ask the whole universe?"]),
  card("human", "heart", "https://www.nhlbi.nih.gov/health/heart", ["https://www.nhlbi.nih.gov/health/heart/heart-beats", WIKI + "Muscle"],
    slider(0, 1, 0.05, 0.2, "Jak szybko biegniesz?", "How fast do you run?"),
    ["Serce", "Co robi serce?",
      ["Serce to mięsień, który pompuje krew przez całe ciało.", "Ma własny elektryczny układ, który pilnuje rytmu.", "Gdy biegniesz, bije szybciej.", "Wtedy mięśnie dostają więcej tlenu."],
      "Serce jest mniej więcej wielkości twojej pięści.", "Dlaczego biegnące mięśnie chcą więcej tlenu?"],
    ["Heart", "What does the heart do?",
      ["The heart is a muscle that pumps blood around your body.", "Its own electric system keeps the rhythm.", "When you run, it beats faster.", "Then your muscles get more oxygen."],
      "Your heart is about the size of your fist.", "Why do running muscles want more oxygen?"]),
  card("human", "lungs", "https://www.nhlbi.nih.gov/health/lungs", [WIKI + "Lung", WIKI + "Breathing"],
    slider(0, 1, 0.05, 0.2, "Jak mocno się ruszasz?", "How much do you move?"),
    ["Płuca", "Po co oddychamy?",
      ["Płuca biorą z powietrza tlen.", "Tlen przechodzi do krwi i płynie po ciele.", "Z powrotem wraca dwutlenek węgla, który wydychasz.", "Gdy dużo się ruszasz, oddychasz szybciej i głębiej."],
      "Lewe płuco jest mniejsze, bo robi miejsce sercu.", "Skąd powietrze bierze nowy tlen?"],
    ["Lungs", "Why do we breathe?",
      ["Your lungs take oxygen from the air.", "Oxygen goes into your blood and travels around.", "Carbon dioxide comes back, and you breathe it out.", "When you move a lot, you breathe faster and deeper."],
      "Your left lung is smaller to make room for your heart.", "Where does the air get new oxygen?"]),
  card("human", "brain", "https://medlineplus.gov/braindiseases.html", [WIKI + "Human_brain"],
    slider(0, 2, 1, 0, "Dokąd mózg wysyła sygnał?", "Where does the brain send a signal?"),
    ["Mózg", "Co robi mózg?",
      ["Mózg to centrum dowodzenia twojego ciała.", "Zajmuje się myślami, pamięcią, mową i ruchem.", "Wysyła sygnały przez nerwy, jak wiadomości przez kable."],
      "Mózg jest mały, a zużywa nawet jedną piątą energii ciała.", "Czy mózg może myśleć o samym sobie?"],
    ["Brain", "What does the brain do?",
      ["The brain is the control centre of your body.", "It handles thoughts, memory, speech and movement.", "It sends signals along nerves, like messages along wires."],
      "A small brain uses up to a fifth of your energy.", "Can a brain think about itself?"]),
  card("human", "muscles", WIKI + "Antagonist_(muscle)", [WIKI + "Muscle"],
    slider(0, 1, 0.05, 0.3, "Zegnij rękę", "Bend the arm"),
    ["Mięśnie", "Jak się ruszamy?",
      ["Mięsień potrafi się skurczyć i znów rozluźnić.", "Skurczony mięsień ciągnie kość.", "Mięśnie często pracują parami.", "Jeden zgina rękę, a drugi ją prostuje."],
      "Twoje serce i jelita też mają mięśnie. Pracują bez pytania!", "Który mięsień pracuje, gdy machasz na powitanie?"],
    ["Muscles", "How do we move?",
      ["A muscle can tighten and then relax again.", "A tight muscle pulls on a bone.", "Muscles often work in pairs.", "One bends the arm, the other straightens it."],
      "Your heart and gut have muscles too. They work without asking!", "Which muscle works when you wave hello?"]),
  card("human", "belly", "https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works", [WIKI + "Stomach_rumble"],
    slider(0, 1, 0.02, 0.4, "Droga kanapki", "The trip of a sandwich"),
    ["Brzuch", "Gdzie znika kanapka?",
      ["Jedzenie płynie przełykiem do żołądka.", "Mięśnie żołądka mieszają je z sokami trawiennymi.", "W jelitach rozpada się na maleńkie kawałki.", "Ciało bierze z nich energię i materiał do wzrostu."],
      "Burczenie to jedzenie, płyn i gaz w podróży przez jelita.", "Z czego ciało buduje nowe kawałki siebie?"],
    ["Belly", "Where does a sandwich go?",
      ["Food slides down a tube into your stomach.", "Stomach muscles mix it with digestive juices.", "In the gut it breaks into tiny pieces.", "Your body takes energy and building material from them."],
      "A rumble is food, liquid and gas travelling through your gut.", "What does your body use to build itself?"]),
  card("human", "skin_bones", WIKI + "Human_skeleton", [WIKI + "Human_skin", WIKI + "Skull", WIKI + "Rib_cage"],
    slider(0, 1, 0.05, 0.5, "Zajrzyj pod skórę", "Look under the skin"),
    ["Skóra i kości", "Co trzyma nas w całości?",
      ["Szkielet podtrzymuje ciało i pomaga mu się ruszać.", "Czaszka chroni mózg, a żebra chronią serce i płuca.", "Skóra otula wszystko z zewnątrz.", "Czujesz nią dotyk i ciepło."],
      "Niemowlę ma około 270 kości, a dorosły około 206. Kości się zrastają!", "Jak wyglądałby człowiek bez szkieletu?"],
    ["Skin and bones", "What holds us together?",
      ["Your skeleton holds you up and helps you move.", "The skull guards your brain, ribs guard heart and lungs.", "Skin wraps everything from the outside.", "With it you feel touch and warmth."],
      "A baby has about 270 bones, an adult about 206. Bones join!", "What would a person look like without a skeleton?"]),
  card("human", "sleep", "https://medlineplus.gov/healthysleep.html", [],
    slider(0, 1, 1, 1, "Dzień albo noc", "Day or night"),
    ["Sen", "Po co śpimy?",
      ["Gdy śpisz, twój mózg nadal pracuje.", "Sen pomaga ciału odzyskać energię.", "Pomaga też uczyć się i zapamiętywać."],
      "W nocy mózg przechodzi przez różne rodzaje snu, jak przez pokoje.", "Czego mózg uczył się, zanim zasnął?"],
    ["Sleep", "Why do we sleep?",
      ["While you sleep, your brain is still working.", "Sleep helps your body get its energy back.", "It also helps you learn and remember."],
      "At night your brain visits different kinds of sleep, like rooms.", "What did the brain learn before falling asleep?"]),

  card("animals", "cat", WIKI + "Cat_righting_reflex", [WIKI + "Cat", CARNIVORES],
    slider(0, 1, 0.02, 0.35, "Obróć kota w locie", "Turn the cat in the air"),
    ["Kot", "Jak kot ląduje na łapach?",
      ["Kot ma giętki grzbiet i w locie się obraca.", "Wąsami czuje nawet delikatny dotyk.", "W mózgu ma ponad miliard neuronów.", "Nie sprawdzaj tego: kot sam wybiera swoje skoki."],
      "Kot nie ma porządnego obojczyka. Dzięki temu jest bardzo giętki.", "Po co kotu wąsy w ciemnym kącie?"],
    ["Cat", "How does a cat land on its feet?",
      ["A cat has a bendy back and turns in the air.", "Its whiskers feel even a gentle touch.", "Its brain has more than a billion neurons.", "Do not test it: a cat picks its own jumps."],
      "A cat has no proper collarbone. That makes it very bendy.", "Why does a cat need whiskers in a dark corner?"]),
  card("animals", "dog", WIKI + "Dog_sense_of_smell", [WIKI + "Dog", CARNIVORES],
    slider(1, 5, 1, 2, "Ile zapachów jest na trawie?", "How many smells are in the grass?"),
    ["Pies", "Co pies czuje nosem?",
      ["Węch to najmocniejszy zmysł psa.", "Nos mówi mu, kto i co jest w pobliżu.", "Pies ma około czterdzieści razy więcej czujników zapachu niż ty.", "W mózgu ma ponad dwa miliardy neuronów."],
      "Pies niucha seriami: od trzech do siedmiu niuchnięć naraz.", "Jak wyglądałby świat opisany samymi zapachami?"],
    ["Dog", "What does a dog smell?",
      ["Smell is a dog's strongest sense.", "Its nose tells it who and what is near.", "A dog has about forty times more smell sensors than you.", "Its brain has more than two billion neurons."],
      "A dog sniffs in bursts: three to seven sniffs in a row.", "What would a world made only of smells be like?"]),
  card("animals", "mouse", WIKI + "House_mouse", [GLIRES],
    slider(0, 1, 0.05, 0.6, "Jak blisko jest ściana?", "How close is the wall?"),
    ["Mysz", "Jak mysz sprawdza świat?",
      ["Mysz wyczuwa wąsami ściany i ruch powietrza.", "Świat poznaje też nosem.", "W mózgu ma około 70 milionów neuronów."],
      "Pan mysz śpiewa pani myszy piosenki. Tak wysokie, że ich nie słyszysz!", "Jak trafić do domu z zamkniętymi oczami?"],
    ["Mouse", "How does a mouse check the world?",
      ["A mouse feels walls and moving air with its whiskers.", "It also learns about the world with its nose.", "Its brain has about 70 million neurons."],
      "A mister mouse sings to a lady mouse. Too high for you to hear!", "How would you find home with your eyes closed?"]),
  card("animals", "hamster", WIKI + "Hamster", [GLIRES],
    slider(0, 10, 1, 4, "Ile ziaren chomik bierze?", "How many seeds does the hamster take?"),
    ["Chomik", "Po co chomikowi takie policzki?",
      ["Chomik ma w policzkach kieszenie na jedzenie.", "Zanosi w nich zapasy do swojej nory.", "Najchętniej wychodzi o zmierzchu i w nocy.", "W mózgu ma ponad 80 milionów neuronów."],
      "Kieszenie chomika sięgają aż do ramion. To prawie plecak!", "Co schowasz, gdy masz tylko dwie małe kieszenie?"],
    ["Hamster", "Why does a hamster have such cheeks?",
      ["A hamster has food pockets in its cheeks.", "It carries its stores home in them.", "It likes to go out at dusk and at night.", "Its brain has more than 80 million neurons."],
      "The cheek pockets reach the shoulders. Almost a backpack!", "What would you pack into two small pockets?"]),
  card("animals", "rabbit", "https://kb.rspca.org.au/categories/companion-animals/rabbits/what-does-my-rabbits-body-language-mean", [WIKI + "Domestic_rabbit", WIKI + "Rabbit", GLIRES],
    slider(0, 1, 0.05, 0.6, "Jak bardzo królik się cieszy?", "How happy is the rabbit?"),
    ["Królik", "Dlaczego królik tak podskakuje?",
      ["Szczęśliwy królik potrafi wyskoczyć w górę i się obrócić.", "Ten skok radości ma po angielsku nazwę binky.", "Duże uszy pomagają mu słyszeć i się chłodzić.", "W mózgu ma około pół miliarda neuronów."],
      "Zęby królika rosną przez całe życie. Wszystkie!", "Jak ty pokazujesz radość bez słów?"],
    ["Rabbit", "Why does a rabbit jump like that?",
      ["A happy rabbit can leap into the air and twist.", "This jump of joy is called a binky.", "Big ears help it hear and cool down.", "Its brain has about half a billion neurons."],
      "A rabbit's teeth grow all its life. All of them!", "How do you show joy without words?"]),
  card("animals", "mouse_mind", WIKI + "Place_cell", ["https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:8036517&resultType=core&format=json"],
    slider(0, 1, 0.02, 0.3, "Poprowadź mysz", "Lead the mouse"),
    ["Co myśli mysz?", "Co sobie myśli mysz?",
      ["Nikt nie wie na pewno, co myśli mysz.", "Wiemy, że ma w mózgu mapę miejsc.", "Różne komórki odzywają się w różnych miejscach.", "U śpiących szczurów mózg powtarzał ślady przebytej drogi."],
      "Szczur, kuzyn myszy, może we śnie jeszcze raz \u201Ebiec\u201D tę samą trasę.", "Jak sprawdzić, o czym myśli ktoś, kto nie mówi?"],
    ["What does a mouse think?", "What is a mouse thinking?",
      ["Nobody knows for sure what a mouse thinks.", "We know its brain holds a map of places.", "Different cells speak up in different places.", "In sleeping rats the brain replayed traces of their route."],
      "A rat, the mouse's cousin, may \u201Crun\u201D the same route asleep.", "How can we learn what someone thinks without words?"]),

  card("earth", "grass", WIKI + "Poaceae", [WIKI + "Photosynthesis", WIKI + "Bamboo"],
    slider(0, 10, 0.5, 3, "Czas po koszeniu", "Time since mowing"),
    ["Trawa", "Jak rośnie trawa?",
      ["Trawa rośnie od dołu, tuż przy ziemi.", "Dlatego po koszeniu szybko odrasta.", "Materiał do budowy bierze głównie z powietrza.", "Pomaga jej w tym światło i woda."],
      "Bambus to też trawa. Tylko bardzo ambitna!", "Skąd bierze się to, z czego rośnie drzewo?"],
    ["Grass", "How does grass grow?",
      ["Grass grows from the bottom, close to the ground.", "That is why it comes back after mowing.", "Its building material comes mostly from the air.", "Light and water help it do that."],
      "Bamboo is a grass too. Just a very ambitious one!", "Where does the stuff of a tree come from?"]),
  card("earth", "earth", WIKI + "Earth", [WIKI + "Earth%27s_inner_core"],
    slider(0, 1, 0.05, 0.6, "Zajrzyj do środka", "Look inside"),
    ["Ziemia", "Czym jest Ziemia?",
      ["Ziemia to wielka kula ze skały, prawie okrągła.", "Większość jej powierzchni przykrywa woda, a dookoła jest powietrze.", "W samym środku jest głównie żelazo.", "Ziemia kręci się, więc mamy dzień i noc."],
      "Ziemia ma brzuszek: na równiku jest odrobinę szersza.", "Skąd wiemy, co jest w środku, skoro tam nie byliśmy?"],
    ["Earth", "What is the Earth?",
      ["Earth is a huge ball of rock, nearly round.", "Water covers most of it, and air surrounds it.", "Its very middle is mostly iron.", "Earth spins, so we get day and night."],
      "Earth has a tummy: it is a bit wider at the equator.", "How do we know what is inside without going there?"]),
  card("earth", "well", "https://www.usgs.gov/water-science-school/science/aquifers-and-groundwater", ["https://www.usgs.gov/water-science-school/science/groundwater-wells", WIKI + "Well"],
    slider(0, 1, 0.05, 0.5, "Ile pada deszczu?", "How much does it rain?"),
    ["Studnia", "Jak działa studnia?",
      ["Deszcz wsiąka w ziemię i wypełnia szparki między ziarnami.", "Studnia sięga poniżej poziomu tej wody.", "Wiadro albo pompa wyciąga wodę na górę.", "Do studni zaglądaj tylko razem z dorosłym."],
      "Pod nogami zwykle nie ma jeziora. Woda siedzi w szparkach!", "Co stanie się w studni po długiej suszy?"],
    ["Well", "How does a well work?",
      ["Rain soaks in and fills gaps between grains.", "A well reaches below the level of that water.", "A bucket or a pump lifts the water up.", "Only look into a well together with an adult."],
      "Usually there is no lake underfoot. The water sits in gaps!", "What happens to a well after a long dry time?"]),
  card("earth", "tap", WIKI + "Water_supply", [WIKI + "Rain"],
    slider(0, 1, 0.05, 0.6, "Odkręć kran", "Open the tap"),
    ["Woda w kranie", "Skąd jest woda w kranie?",
      ["Para wodna w górze zamienia się w krople deszczu.", "Deszcz zasila rzeki, jeziora i wodę pod ziemią.", "Stamtąd się ją pobiera i oczyszcza.", "Potem płynie rurami aż do twojego kranu."],
      "Krople deszczu nie wyglądają jak łzy. Małe są prawie kulkami!", "Gdzie była ta woda, zanim trafiła do szklanki?"],
    ["Tap water", "Where does tap water come from?",
      ["Water vapour high up turns into raindrops.", "Rain feeds rivers, lakes and water underground.", "People take it from there and clean it.", "Then it runs through pipes to your tap."],
      "Raindrops are not shaped like tears. Small ones are almost balls!", "Where was this water before it reached your glass?"]),

  card("sea", "sperm_whale", WIKI + "Sperm_whale", ["https://oceanservice.noaa.gov/facts/light_travel.html", WIKI + "Speed_of_sound"],
    slider(30, 600, 30, 150, "Jak daleko jest kałamarnica?", "How far is the squid?"),
    ["Jak widzi kaszalot?", "Jak kaszalot widzi w ciemności?",
      ["Głęboko w morzu prawie nie ma światła.", "Kaszalot klika i słucha, jak wraca echo.", "Dźwięk w morzu biegnie około 1500 metrów na sekundę.", "Im później wraca echo, tym dalej jest kałamarnica."],
      "Kaszalot klika... nosem. I to najgłośniej ze wszystkich zwierząt!", "Jak zmierzyć odległość, mając tylko głos i uszy?"],
    ["How does a sperm whale see?", "How does a sperm whale see in the dark?",
      ["Deep in the sea there is almost no light.", "A sperm whale clicks and listens for the echo.", "Sound in the sea goes about 1500 metres a second.", "The later the echo, the farther the squid."],
      "A sperm whale clicks... with its nose. Louder than any animal!", "How could you measure distance with only voice and ears?"]),
  card("sea", "whale_talk", "https://www.nature.com/articles/s41467-024-47221-8", [WIKI + "Signature_whistle", WIKI + "Whale_vocalization"],
    slider(1, 3, 1, 2, "Wybierz rytm kaszalota", "Pick a sperm whale rhythm"),
    ["Rozmowy waleni", "Jak rozmawiają walenie?",
      ["Kaszaloty wymieniają krótkie rytmy z kliknięć.", "Humbaki śpiewają długie pieśni.", "Delfin ma własny gwizd, trochę jak imię.", "Nikt jeszcze nie umie tego przetłumaczyć."],
      "Kaszaloty potrafią lekko zwalniać i przyspieszać rytm, jak muzycy.", "Jak zacząć rozumieć język, którego nikt nie zna?"],
    ["Whale talk", "How do whales talk?",
      ["Sperm whales trade short rhythms made of clicks.", "Humpback whales sing long songs.", "A dolphin has its own whistle, a bit like a name.", "Nobody can translate any of it yet."],
      "Sperm whales can gently slow or speed a rhythm, like musicians.", "How do you start to learn an unknown language?"]),
  card("sea", "sharks", WIKI + "Shark", [WIKI + "Whale_shark", WIKI + "Hammerhead_shark", WIKI + "Velvet_belly_lanternshark", WIKI + "Shark_attack"],
    slider(0, 3, 1, 0, "Wybierz rekina", "Pick a shark"),
    ["Rekiny", "Jakie są rekiny?",
      ["Rekin to ryba i oddycha skrzelami.", "Ma dobry węch i czuje słabe pola elektryczne.", "Są rekiny olbrzymie, młotogłowe, cętkowane i świecące.", "Z setek gatunków tylko nieliczne bywają groźne dla ludzi."],
      "Największa ryba świata to rekin wielorybi. Je głównie drobiazg!", "Po co rekinowi młotowi taka szeroka głowa?"],
    ["Sharks", "What kinds of sharks are there?",
      ["A shark is a fish and breathes with gills.", "It smells well and senses weak electric fields.", "Some are giant, hammer-headed, spotted or glowing.", "Of hundreds of kinds, only a few can harm people."],
      "The biggest fish in the world is the whale shark. It eats tiny things!", "Why does a hammerhead have such a wide head?"]),
  card("sea", "leopards", PLWIKI + "Rekin_brodaty", [PLWIKI + "Lampart_morski", WIKI + "Leopard_shark", WIKI + "Leopard_seal", WIKI + "Leopard", WIKI + "Carnivora"],
    slider(0, 1, 0.05, 0, "Wyhoduj drzewo rodzinne", "Grow the family tree"),
    ["Trzy \u201Elamparty\u201D", "Dlaczego rekin i foka są lamparcie?",
      ["Rekin lamparci, lampart morski i lampart mają cętki.", "Nazwa od cętek nie mówi o rodzinie.", "Rekin to ryba, a foka i lampart to ssaki drapieżne.", "Foka jest więc bliżej lamparta niż rekina."],
      "Po angielsku \u201Eleopard shark\u201D to inny rekin niż po polsku!", "Co lepiej mówi o rodzinie: futro czy budowa ciała?"],
    ["Three \u201Cleopards\u201D", "Why are a shark and a seal leopards?",
      ["The leopard shark, leopard seal and leopard have spots.", "A name from spots tells nothing about family.", "A shark is a fish; seal and leopard are carnivorous mammals.", "So the seal is closer to the leopard than the shark."],
      "In Polish the \u201Cleopard shark\u201D is a different shark!", "What tells more about family: the coat or the body?"]),
  card("sea", "who_is_fish", WIKI + "Cetacea", [WIKI + "Fish_locomotion", WIKI + "Seahorse", WIKI + "Shark", WIKI + "Leopard_seal"],
    slider(0, 4, 1, 0, "Które zwierzę?", "Which animal?"),
    ["Kto tu jest rybą?", "Kto w morzu jest rybą?",
      ["Wieloryb, delfin i foka to ssaki z płucami.", "Rekin i konik morski to ryby ze skrzelami.", "Wieloryb macha ogonem w górę i w dół, rekin na boki.", "Konik morski pływa płetwą na grzbiecie."],
      "Konik morski potrafi złapać się ogonem, żeby nie odpłynąć.", "Zgadnij: kto musi wynurzyć się po powietrze?"],
    ["Who is a fish?", "Who in the sea is a fish?",
      ["Whales, dolphins and seals are mammals with lungs.", "Sharks and seahorses are fish with gills.", "A whale's tail goes up and down, a shark's sideways.", "A seahorse swims with the fin on its back."],
      "A seahorse can hold on with its tail to stay put.", "Guess: who has to come up for air?"]),
];

// ---------------------------------------------------------------- neurons

// Mammals: counted in samples of brain turned into a soup of cell nuclei, without the smell bulbs (pilot whale: counted in thin slices).
const neuron = (id, pl, en, all, cortex, source) => ({ id, pl, en, all, cortex, source });
export const NEURONS = [
  neuron("worm", "nicień", "worm", 302, null, WIKI + "List_of_animals_by_number_of_neurons"),
  neuron("bee", "pszczoła", "bee", 613_000, null, "https://pmc.ncbi.nlm.nih.gov/articles/PMC8059961/"),
  neuron("mouse", "mysz", "mouse", 68_000_000, 14_000_000, GLIRES),
  neuron("hamster", "chomik", "hamster", 84_000_000, 17_000_000, GLIRES),
  neuron("rabbit", "królik", "rabbit", 494_000_000, 71_000_000, GLIRES),
  neuron("cat", "kot", "cat", 1_200_000_000, 250_000_000, CARNIVORES),
  neuron("dog", "pies", "dog", 2_250_000_000, 530_000_000, CARNIVORES),
  neuron("pilot_whale", "grindwal", "pilot whale", null, 37_000_000_000, "https://pmc.ncbi.nlm.nih.gov/articles/PMC4244864/"),
  neuron("human", "człowiek", "human", 86_000_000_000, 16_000_000_000, "https://pmc.ncbi.nlm.nih.gov/articles/PMC3386878/"),
];

const DOT = 10_000_000, PITCH = 2.5;
const amount = (n, lang) => {
  const [size, unit] = n >= 1e9 ? [1e9, lang === "pl" ? "mld" : "bn"] : n >= 1e6 ? [1e6, lang === "pl" ? "mln" : "m"] : n >= 1e3 ? [1e3, lang === "pl" ? "tys." : "k"] : [1, ""];
  const s = String(Math.round(n / size * (size > 1 && n / size < 10 ? 10 : 1)) / (size > 1 && n / size < 10 ? 10 : 1));
  return `${lang === "pl" ? s.replace(".", ",") : s}${unit && " " + unit}`;
};

// One dot is ten million neurons, so the child sees 7 dots for a mouse and 8600 for a human.
export function drawNeurons(p, t, list, lang) {
  const pl = lang === "pl", left = 248, across = 136;
  p.clear("#0f1a38");
  p.text(pl ? "Jedna kropka to 10 milionów neuronów" : "One dot is 10 million neurons", 300, 22, 24, { color: YELLOW, bold: true });
  let y = 48, cortexOnly = false;
  list.forEach((a, i) => {
    const n = a.all ?? a.cortex, dots = n / DOT, lines = Math.ceil(dots / across), high = Math.max(26, lines * PITCH + 8);
    const colour = [PINK, YELLOW, "#8fd0ff", ORANGE, "#7ee0b8"][i % 5];
    cortexOnly ||= a.all === null;
    p.text(`${a[lang]}${a.all === null ? "*" : ""}: ${amount(n, lang)}`, left - 12, y + 12, 22, { color: WHITE, align: "right" });
    if (dots < 1) {
      p.rect(left, y + 11, Math.max(0.5, 2.4 * dots), 2.4, { fill: colour });
      p.text(pl ? "mniej niż kropka" : "less than a dot", left + 14, y + 12, 22, { color: "#9fb0dd", align: "left" });
    } else {
      const whole = Math.round(dots), glow = Math.floor(t * 40) % whole;
      // ponytail: about 12 600 fillRects a frame; draw them once to an offscreen canvas if a phone stutters
      p.c.fillStyle = colour;
      for (let k = 0; k < whole; k++) p.c.fillRect(left + (k % across) * PITCH, y + 7 + Math.floor(k / across) * PITCH, 1.9, 1.9);
      if (whole > across) p.circle(left + (glow % across) * PITCH + 1, y + 8 + Math.floor(glow / across) * PITCH, 3.5, { fill: WHITE }); // a spark walks over the dots
    }
    y += high;
  });
  if (cortexOnly) p.text(pl ? "* policzono tylko korę mózgu" : "* only the brain's cortex was counted", 300, 503, 22, { color: "#9fb0dd" });
}

// ---------------------------------------------------------------- small helpers of the pictures

const TAU = 2 * Math.PI, SKIN = "#ffd9b3", SEA = "#0b2a4a", FUR = "#e8a35c", GREYFUR = "#b8bfcc";
const edge = c => ({ fill: c, color: shade(c, 0.35), width: 3 });
const label = (p, s, x, y, o = {}) => p.text(s, x, y, o.size ?? 24, { bold: true, halo: WHITE, ...o });
const dark = { halo: null, color: WHITE };
const oval = (p, x, y, rx, ry, c, angle = 0) => p.ellipse(x, y, rx, ry, { ...edge(c), angle });
const tube = (p, points, c, width) => { p.path(points, { color: shade(c, 0.35), width: width + 5 }); p.path(points, { color: c, width }); };
const curve = (p, points, o) => { // a smooth line through three points
  const [[a, b], [c, d], [e, f]] = points;
  p.path(Array.from({ length: 17 }, (_, i) => { const u = i / 16, v = 1 - u; return [v * v * a + 2 * u * v * c + u * u * e, v * v * b + 2 * u * v * d + u * u * f]; }), o);
};
const star = (p, x, y, r, fill = YELLOW) => p.path(Array.from({ length: 10 }, (_, i) => {
  const a = i / 10 * TAU - Math.PI / 2, k = i % 2 ? r * 0.45 : r;
  return [x + k * Math.cos(a), y + k * Math.sin(a)];
}), { fill });
const spots = (p, list, r, c) => list.forEach(([x, y]) => p.circle(x, y, r, { fill: c }));
const heart = (p, x, y, r, c = "#e0334c") => {
  for (const s of [-1, 1]) p.circle(x + s * r * 0.48, y - r * 0.25, r * 0.56, { fill: c });
  p.path([[x - r * 0.99, y - r * 0.05], [x, y + r], [x + r * 0.99, y - r * 0.05], [x, y - r * 0.4]], { fill: c });
};
const ground = (p, y, c = "#bfe6a8") => { p.rect(0, y, W, H - y, { fill: c }); p.line(0, y, W, y, { color: shade(c, 0.3), width: 4 }); };

// A friendly person, feet at y + 150 * s. hand and foot: where the right hand and the right foot are (in body units).
function person(p, x, y, { s = 1, t = 0, mood = "happy", hand = [78, 40], foot = [34, 148], shirt = BLUE } = {}) {
  p.at(x, y, { scale: s }, q => {
    tube(q, [[-22, 70], [-34, 148]], shade(BLUE, 0.3), 20);
    tube(q, [[22, 70], foot], shade(BLUE, 0.3), 20);
    tube(q, [[-44, -14], [-78, 40]], SKIN, 16);
    tube(q, [[44, -14], hand], SKIN, 16);
    q.rect(-52, -30, 104, 112, { r: 40, ...edge(shirt) });
    q.circle(0, -78, 50, edge(SKIN));
    q.arc(0, -82, 50, Math.PI * 1.05, Math.PI * 1.95, { color: "#6b4226", width: 14 });
    q.face(0, -74, 38, { t, mood });
  });
}
const porthole = (p, x, y, r, draw) => { p.circle(x, y, r, { fill: "#fff3e4", color: INK, width: 5 }); draw(); };

function mouse(p, x, y, s, { t = 0, mood = "happy", bend = 0, c = GREYFUR } = {}) { // looks to the right
  p.at(x, y, { scale: s }, q => {
    curve(q, [[-70, 14], [-132, 30], [-122, -30 + 6 * Math.sin(3 * t)]], { color: PINK, width: 6 });
    oval(q, -20, 8, 58, 40, c);
    for (const [ex, ey] of [[12, -46], [54, -40]]) { q.circle(ex, ey, 22, edge(c)); q.circle(ex, ey, 12, { fill: tint(PINK, 0.6) }); }
    oval(q, 38, -4, 38, 31, c);
    q.face(36, -8, 24, { t, mood });
    q.circle(76, 0, 7, { fill: PINK });
    for (const d of [-16, -2, 14]) curve(q, [[68, 4], [92, 4 + d * 0.5], [118 - 30 * bend, d * 1.4 - 10 * bend]], { color: INK, width: 2 });
    for (const fx of [-48, 0, 34]) oval(q, fx, 46, 13, 7, tint(PINK, 0.4));
  });
}
function cat(p, x, y, s, angle, t, mood = "happy") {
  p.at(x, y, { scale: s, angle }, q => {
    curve(q, [[-70, 0], [-140, -6], [-122, -70 + 8 * Math.sin(4 * t)]], { color: shade(FUR, 0.1), width: 16 });
    for (const lx of [-52, -22, 22, 52]) tube(q, [[lx, 14], [lx + 4, 62]], FUR, 15);
    oval(q, 0, 0, 80, 38, FUR);
    for (const ex of [40, 96]) q.path([[ex - 16, -50], [ex + (ex < 60 ? -8 : 8), -92], [ex + 16, -50]], { ...edge(FUR), close: true });
    q.circle(68, -32, 38, edge(FUR));
    q.face(68, -34, 30, { t, mood });
    for (const side of [-1, 1]) for (const d of [-8, 2, 12]) q.line(68 + side * 20, -18, 68 + side * 62, -22 + d, { width: 2 });
  });
}
function squid(p, x, y, s, { fill = "#ff8f8f", outline = false } = {}) {
  p.at(x, y, { scale: s }, q => {
    const o = outline ? { color: "#7ee0ff", width: 3, dash: [2, 7] } : edge(fill);
    for (let i = -2; i <= 2; i++) curve(q, [[-18, i * 7], [-46, i * 14], [-66, i * 10 + 4]], { color: outline ? "#7ee0ff" : fill, width: 5, dash: outline ? [2, 7] : [] });
    q.path([[-22, -22], [26, -20], [52, 0], [26, 20], [-22, 22]], { ...o, close: true });
    if (!outline) q.face(8, -2, 17, { mood: "wow" });
  });
}
// A fish-shaped body looking to the right: sharks, whales, dolphins. tail: how far the tail is bent.
function swimmer(p, x, y, s, c, { tail = 0, fin = true, flat = false, belly = tint(c, 0.6), t = 0, mood = "happy" } = {}) {
  p.at(x, y, { scale: s }, q => {
    const ty = tail * 26;
    q.path(flat ? [[-105, ty], [-160, ty - 14], [-142, ty], [-160, ty + 14]] : [[-105, ty], [-162, ty - 52], [-138, ty], [-152, ty + 32]], { ...edge(c), close: true });
    if (fin) q.path([[-26, -38], [8, -88], [30, -40]], { ...edge(c), close: true });
    q.path([[-118, ty - 8], [-60, -30], [0, -46], [70, -34], [112, -2], [70, 30], [0, 42], [-60, 28], [-118, ty + 8]], { ...edge(c), close: true });
    q.path([[-70, 24], [0, 38], [68, 27], [102, 6], [30, 16]], { fill: belly });
    q.path([[14, 20], [-6, 70], [48, 24]], { ...edge(c), close: true });
    q.face(68, -8, 22, { t, mood });
  });
}
function spermWhale(p, x, y, s, t = 0) { // a square head, looking to the right
  p.at(x, y, { scale: s }, q => {
    const tail = 14 * Math.sin(2 * t);
    q.path([[-104, tail], [-150, tail - 38], [-134, tail], [-150, tail + 38]], { ...edge("#6d7f99"), close: true });
    q.path([[-112, tail], [-40, -36], [20, -54], [104, -50], [112, -8], [104, 14], [30, 20], [-20, 38], [-112, tail + 8]], { ...edge("#6d7f99"), close: true });
    q.line(34, 22, 100, 20, { color: WHITE, width: 7 });
    q.face(40, -12, 22, { t });
  });
}
function seal(p, x, y, s, t = 0) {
  p.at(x, y, { scale: s }, q => {
    const d = 8 * Math.sin(3 * t);
    q.path([[-92, 6], [-140, -22 + d], [-126, 6], [-140, 30 + d]], { ...edge("#8c93a5"), close: true });
    oval(q, -12, 6, 92, 38, "#a8afc0");
    q.circle(70, -16, 38, edge("#a8afc0"));
    q.path([[-6, 30], [-26, 70], [30, 38]], { ...edge("#8c93a5"), close: true });
    spots(q, [[-62, -6], [-36, 14], [-14, -12], [12, 10], [34, -2], [-48, 24], [56, -42]], 7, "#454b5c");
    q.face(74, -18, 28, { t });
  });
}
function leopard(p, x, y, s, t = 0) {
  cat(p, x, y, s, 0, t);
  p.at(x, y, { scale: s }, q => {
    for (const [sx, sy] of [[-50, -8], [-26, 14], [-8, -16], [20, 6], [-56, 18], [6, 24], [40, 14]]) { q.circle(sx, sy, 9, { color: "#5a3410", width: 4, dash: [9, 5] }); }
    spots(q, [[46, -56], [90, -54]], 4, "#5a3410");
  });
}
const leopardShark = (p, x, y, s, t) => {
  swimmer(p, x, y, s, "#d9c58f", { t, tail: Math.sin(3 * t) * 0.4 });
  p.at(x, y, { scale: s }, q => spots(q, [[-92, -2], [-66, -16], [-58, 10], [-34, -24], [-22, 6], [2, -30], [16, -4], [34, -26], [-4, 24]], 7, "#5b4a2a"));
};
function dolphin(p, x, y, s, t = 0) {
  swimmer(p, x, y, s, "#7fb2d9", { flat: true, t, tail: Math.sin(3 * t) });
  p.at(x, y, { scale: s }, q => q.path([[104, -6], [146, 8], [104, 16]], { ...edge("#7fb2d9"), close: true }));
}
function seahorse(p, x, y, s, t = 0) {
  p.at(x, y, { scale: s }, q => {
    const flap = 6 * Math.sin(18 * t), c = YELLOW, o = { ...edge(c), close: true };
    q.path([[-26, -12], [-64 - flap, -6], [-58 - flap, 24], [-22, 36]], { ...edge(ORANGE), close: true }); // the fin on the back
    tube(q, [[-2, 30], [0, 62], [-14, 84], [-36, 84], [-46, 68], [-36, 56], [-26, 64]], c, 16); // the tail that holds
    q.path([[-6, -66], [-30, -30], [-28, 20], [-6, 46], [16, 40], [34, 8], [26, -26], [14, -50]], o);
    for (const [dy, w] of [[-14, 22], [4, 27], [22, 22]]) curve(q, [[-4, dy], [12, dy + 6], [w + 2, dy - 2]], { color: shade(c, 0.35), width: 3 });
    for (const [cx, cy] of [[-22, -94], [-6, -102], [10, -96]]) q.path([[cx - 8, cy + 16], [cx, cy - 8], [cx + 8, cy + 14]], o);
    tube(q, [[14, -60], [68, -44]], c, 14); // the snout
    oval(q, 70, -43, 7, 11, c, -0.3);
    q.circle(0, -70, 30, edge(c));
    q.face(4, -72, 22, { t });
  });
}

// ---------------------------------------------------------------- the pictures

const SEAS = (p, t, top = "#1b5c8f") => {
  p.clear(SEA);
  p.rect(0, 0, W, 120, { fill: top });
  for (let i = 0; i < 24; i++) p.circle((i * 137 + 11 * Math.sin(t + i)) % W, H - ((i * 71 + t * 14) % H), 2 + i % 3, { color: "#5f92c4", width: 1.5 });
};
const word = (lang, pl, en) => lang === "pl" ? pl : en;

const PICTURES = {
  human(p, t, v, lang) {
    p.clear("#1c2450");
    for (let i = 0; i < 34; i++) star(p, (i * 167) % 590 + 5, (i * 89) % 330 + 8, 3 + (i % 3) + Math.sin(2 * t + i));
    ground(p, 440);
    person(p, 190, 288, { t, hand: [96, -40 + 8 * Math.sin(3 * t)] });
    const k = Math.round(v);
    p.circle(420, 190, 128, { fill: WHITE, color: YELLOW, width: 6 });
    for (const [x, y, r] of [[300, 250, 12], [278, 270, 7]]) p.circle(x, y, r, { fill: WHITE });
    if (k === 0) { // tells a story
      for (const s of [-1, 1]) p.path([[420, 150], [420 + s * 80, 132], [420 + s * 80, 226], [420, 244]], { ...edge(tint(ORANGE, 0.6)), close: true });
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) p.line(420 + s * 14, 166 + 18 * i, 420 + s * 66, 154 + 18 * i, { color: INK, width: 4 });
    } else if (k === 1) { // counts
      for (let i = 0; i < 6; i++) p.circle(352 + 68 * (i % 3), 164 + 62 * Math.floor(i / 3), i <= (t * 2) % 6 ? 24 : 16, edge(i <= (t * 2) % 6 ? ORANGE : LINE));
    } else if (k === 2) p.text("?", 420, 192 + 8 * Math.sin(3 * t), 150, { color: BLUE, bold: true });
    else { heart(p, 420, 156, 34 + 3 * Math.sin(4 * t)); p.blob(392, 246, 30, { fill: GREEN, t }); p.blob(456, 250, 24, { fill: ORANGE, t }); }
    label(p, [word(lang, "opowiada", "tells stories"), word(lang, "liczy", "counts"), word(lang, "pyta", "asks"), word(lang, "dba o innych", "cares for others")][k], 420, 358);
  },
  heart(p, t, v) {
    p.clear("#dff1ff");
    ground(p, 440);
    const beat = t * lerp(1.1, 2.6, v), pulse = Math.max(0, Math.sin(TAU * beat)) * 0.18, run = t * (2 + 9 * v), swing = v * Math.sin(run);
    for (let i = 0; i < 5; i++) p.line((600 - (i * 140 + t * 320 * v) % 700), 120 + 55 * i, (660 - (i * 140 + t * 320 * v) % 700), 120 + 55 * i, { color: v > 0.05 ? LINE : "#dff1ff", width: 5 });
    person(p, 190, 288, { t, mood: v > 0.7 ? "silly" : "happy", hand: [78 + 20 * swing, 30 - 40 * v], foot: [34 + 50 * swing, 148 - 30 * Math.abs(swing)] });
    porthole(p, 420, 200, 130, () => {
      for (let i = 0; i < 16; i++) { const a = (i / 16 + beat / 8) * TAU; p.circle(420 + 103 * Math.cos(a), 200 + 103 * Math.sin(a), 9, { fill: "#e0334c" }); }
      heart(p, 420, 204, 60 * (1 + pulse));
      p.face(420, 190, 38, { t, mood: v > 0.7 ? "wow" : "happy" });
    });
    p.line(243, 276, 300, 245, { color: INK, width: 4, dash: [4, 10] });
  },
  lungs(p, t, v, lang) {
    p.clear("#e6f4ff");
    const u = t * lerp(0.25, 0.8, v), fill = 0.5 - 0.5 * Math.cos(TAU * u), out = (u % 1) > 0.5, big = 1 + lerp(0.14, 0.3, v) * fill;
    person(p, 130, 288, { t, mood: out ? "wow" : "happy", hand: [78 + 22 * v * Math.sin(8 * t), 40 - 60 * v] });
    porthole(p, 390, 245, 170, () => {
      tube(p, [[390, 100], [390, 185], [352, 220]], "#f2a6b3", 18);
      tube(p, [[390, 185], [428, 220]], "#f2a6b3", 18);
      oval(p, 318, 268, 56 * big, 90 * big, "#f58ea0");
      oval(p, 458, 268, 44 * big, 82 * big, "#f58ea0");
      p.face(318, 268, 32, { t });
      p.face(458, 268, 28, { t });
    });
    for (let i = 0; i < 4; i++) { const k = (u * 2 + i / 4) % 1; p.circle(390 + 14 * Math.sin(i * 3), out ? lerp(150, 40, k) : lerp(40, 150, k), 9, { fill: out ? ORANGE : BLUE }); }
    p.circle(40, 40, 10, { fill: BLUE });
    label(p, word(lang, "tlen", "oxygen"), 58, 40, { align: "left" });
    p.circle(40, 78, 10, { fill: ORANGE });
    label(p, word(lang, "dwutlenek węgla", "carbon dioxide"), 58, 78, { align: "left" });
  },
  brain(p, t, v, lang) {
    p.clear("#fdf0f6");
    ground(p, 452);
    const k = Math.round(v), w = Math.sin(7 * t);
    person(p, 450, 300, { t, mood: k === 1 ? "wow" : "happy", hand: k === 0 ? [92, -60 + 20 * w] : [78, 40], foot: k === 2 ? [78 + 14 * w, 110 - 20 * Math.abs(w)] : [34, 148] });
    if (k === 1) for (let i = 0; i < 3; i++) p.arc(470, 240, 22 + 16 * ((i + t * 2) % 3), -0.6, 0.6, { color: PINK, width: 4 });
    for (const [x, y] of [[100, 170], [150, 130], [215, 140], [250, 190], [200, 230], [130, 228]]) p.circle(x, y, 58, { fill: "#f29ac0", color: shade("#f29ac0", 0.25), width: 4 });
    p.ellipse(175, 182, 100, 62, { fill: "#f29ac0" });
    for (const y of [122, 250]) curve(p, [[110, y], [160, y - 30 * Math.sign(y - 180)], [215, y + 4]], { color: shade("#f29ac0", 0.3), width: 5 });
    p.face(176, 184, 48, { t });
    const end = [[536, 240], [452, 236], [528, 410]][k], mid = [[420, 100], [330, 300], [300, 420]][k];
    curve(p, [[262, 220], mid, end], { color: GRAY, width: 5, dash: [2, 12] });
    for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1, a = 1 - u; star(p, a * a * 262 + 2 * u * a * mid[0] + u * u * end[0], a * a * 220 + 2 * u * a * mid[1] + u * u * end[1], 14, ORANGE); }
    label(p, [word(lang, "Ręka, pomachaj!", "Hand, wave!"), word(lang, "Buzia, mów!", "Mouth, speak!"), word(lang, "Noga, kopnij!", "Leg, kick!")][k], 190, 62);
  },
  muscles(p, t, v, lang) {
    p.clear("#eef7e8");
    const u = clamp(v + 0.02 * Math.sin(3 * t)), a = lerp(-0.25, 1.75, u), sx = 150, sy = 300, ex = 355, ey = 330, hx = ex + 180 * Math.cos(a), hy = ey - 180 * Math.sin(a);
    tube(p, [[100, 280], [100, 470]], BLUE, 110);
    p.circle(100, 160, 66, edge(SKIN));
    p.face(100, 162, 50, { t, mood: v > 0.8 ? "silly" : "happy" });
    tube(p, [[sx, sy], [ex, ey]], SKIN, 62);
    tube(p, [[ex, ey], [hx, hy]], SKIN, 46);
    p.circle(hx, hy, 34, edge(SKIN));
    p.circle(ex, ey, 24, edge(WHITE));
    const angle = Math.atan2(ey - sy, ex - sx);
    p.ellipse(252, 315 - 40 - 16 * u, 88 - 30 * u, 16 + 26 * u, { ...edge("#e4606d"), angle });
    p.ellipse(248, 315 + 40 + 12 * (1 - u), 60 + 22 * u, 34 - 20 * u, { ...edge("#b9727a"), angle });
    p.line(250, 190, 252, 236, { color: INK, width: 3 });
    p.line(250, 440, 248, 392, { color: INK, width: 3 });
    label(p, word(lang, "ten zgina", "this one bends"), 250, 172);
    label(p, word(lang, "ten prostuje", "this one straightens"), 270, 462);
  },
  belly(p, t, v, lang) {
    p.clear("#fff6e0");
    p.circle(300, 62, 56, edge(SKIN));
    p.face(300, 58, 42, { t, mood: v < 0.08 ? "wow" : "happy" });
    p.rect(150, 122, 300, 385, { r: 110, ...edge(tint(BLUE, 0.7)) });
    const gut = Array.from({ length: 5 }, (_, i) => [[i % 2 ? 380 : 220, 338 + 30 * i], [i % 2 ? 220 : 380, 338 + 30 * i]]).flat();
    const way = [[300, 92], [300, 225], [332, 240], [352, 272], [316, 296], ...gut];
    tube(p, way.slice(0, 3), "#f2a6b3", 22);
    tube(p, way.slice(4), "#f2a6b3", 22);
    p.ellipse(325, 260, 66, 48, { ...edge("#f58ea0"), angle: -0.5 + 0.04 * Math.sin(5 * t) });
    const long = way.slice(1).map((q, i) => Math.hypot(q[0] - way[i][0], q[1] - way[i][1]));
    let d = clamp(v) * long.reduce((a, b) => a + b, 0), i = 0;
    while (i < long.length - 1 && d > long[i]) d -= long[i++];
    const x = lerp(way[i][0], way[i + 1][0], d / long[i]), y = lerp(way[i][1], way[i + 1][1], d / long[i]), small = 1 - 0.65 * clamp((v - 0.2) * 2);
    p.at(x, y, { scale: small, angle: 0.2 * Math.sin(4 * t) }, q => {
      q.rect(-28, -18, 56, 36, { r: 8, ...edge("#e2a552") });
      q.line(-28, 0, 28, 0, { color: GREEN, width: 9 });
    });
    if (v > 0.55) for (let k = 0; k < 6; k++) { const u = (t * 0.5 + k / 6) % 1; star(p, x + (k % 2 ? 1 : -1) * 90 * u, y - 40 * u, 8, GREEN); }
    label(p, word(lang, "żołądek", "stomach"), 462, 262);
    label(p, word(lang, "jelita", "gut"), 92, 400);
  },
  skin_bones(p, t, v) {
    p.clear("#26345c");
    const a = clamp(v), bone = { color: WHITE, width: 15 }, wave = 10 * Math.sin(3 * t);
    const limbs = [[[300, 175], [300, 320]], [[300, 190], [235, 255], [210, 320]], [[300, 190], [365, 235], [410, 180 + wave]], [[300, 320], [255, 395], [245, 470]], [[300, 320], [345, 395], [355, 470]]];
    for (const l of limbs) { p.path(l, bone); for (const [x, y] of l) p.circle(x, y, 11, { fill: WHITE }); }
    for (let i = 0; i < 4; i++) p.ellipse(300, 196 + 26 * i, 56 - 6 * i, 13, { color: WHITE, width: 8 });
    p.circle(300, 106, 58, { fill: WHITE });
    p.circle(300, 92, 33, { fill: "#f29ac0" });
    p.face(300, 112, 44, { t, mood: a > 0.5 ? "silly" : "happy" });
    if (a < 1) p.at(0, 0, { alpha: 1 - a }, q => {
      for (const l of limbs) q.path(l, { color: SKIN, width: 44 });
      q.rect(232, 165, 136, 170, { r: 55, fill: SKIN });
      q.circle(300, 106, 66, { fill: SKIN });
      q.face(300, 108, 48, { t });
    });
    for (let i = 0; i < 3; i++) star(p, 415 + 30 * Math.cos(t * 2 + i * 2.1), 185 + wave + 30 * Math.sin(t * 2 + i * 2.1), 7);
  },
  sleep(p, t, v, lang) {
    const night = v >= 0.5;
    p.clear(night ? "#1c2450" : "#cfe8ff");
    if (night) { p.circle(80, 80, 40, { fill: "#fff3b0" }); p.circle(98, 66, 36, { fill: "#1c2450" }); for (let i = 0; i < 20; i++) star(p, (i * 131) % 560 + 20, (i * 53) % 170 + 20, 4 + Math.sin(2 * t + i)); }
    else p.circle(80, 80, 44 + 2 * Math.sin(3 * t), edge(YELLOW));
    p.rect(60, 320, 480, 120, { r: 20, ...edge(CLAY) });
    p.rect(80, 300, 130, 60, { r: 28, ...edge(WHITE) });
    p.circle(170, 282, 52, edge(SKIN));
    p.face(170, 286, 40, { t, mood: night ? "sleepy" : "happy" });
    p.rect(215, 300 - (night ? 6 * Math.sin(1.5 * t) : 0), 330, 78, { r: 30, ...edge(night ? "#6d7fd1" : ORANGE) });
    p.circle(390, 150, 105, { fill: WHITE, color: PINK, width: 5 });
    p.circle(260, 238, 12, { fill: WHITE });
    for (const [x, y] of [[352, 140], [390, 115], [428, 140], [405, 172], [368, 172]]) p.circle(x, y, 36, { fill: "#f29ac0" });
    p.face(390, 148, 38, { t, mood: "happy" });
    for (let i = 0; i < 5; i++) { // while you sleep, little memories go to their place
      const a = i * TAU / 5 + t * (night ? 0.5 : 1.6);
      star(p, 390 + 82 * Math.cos(a), 150 + 82 * Math.sin(a), 11, night ? BLUE : ORANGE);
    }
    label(p, night ? word(lang, "mózg porządkuje wspomnienia", "the brain sorts memories") : word(lang, "mózg zbiera wrażenia", "the brain collects the day"), 300, 478, night ? { ...dark } : {});
  },

  cat(p, t, v) {
    p.clear("#eaf4ff");
    ground(p, 455, "#d9b98c");
    p.rect(50, 190, 150, 24, { r: 8, ...edge(CLAY) });
    for (const x of [70, 180]) p.line(x, 214, x, 455, { color: shade(CLAY, 0.2), width: 16 });
    const u = clamp(v), x = lerp(128, 440, u), y = lerp(132, 398, u * u) - 70 * Math.sin(Math.PI * u), turn = 2 * Math.PI * ease((u - 0.1) / 0.75);
    curve(p, [[128, 132], [370, 20], [440, 398]], { color: LINE, width: 4, dash: [2, 14] });
    p.ellipse(440, 462, 100, 14, { fill: tint(PINK, 0.6) });
    cat(p, x, y, 0.9, turn, t, u > 0.1 && u < 0.85 ? "wow" : "happy");
  },
  dog(p, t, v, lang) {
    p.clear("#dff1ff");
    ground(p, 360);
    p.rect(500, 250, 26, 130, { r: 6, ...edge(CLAY) });
    const kinds = [CLAY, "#8a5adf", "#e06c00", "#00805a", "#b5179e"];
    for (let i = 0; i < Math.round(v); i++) {
      const y = 70 + 52 * i;
      curve(p, [[505, 300], [420, y + 40 * Math.sin(t * 2 + i)], [250, 245]], { color: kinds[i], width: 5, dash: [14, 14] });
      p.circle(558, y, 24, edge(kinds[i]));
      p.face(558, y, 20, { t, mood: ["happy", "silly", "wow", "sleepy", "happy"][i] });
    }
    for (const lx of [90, 125, 175, 205]) tube(p, [[lx, 330], [lx, 405]], "#c9955c", 18);
    curve(p, [[90, 300], [50, 270], [55 + 20 * Math.sin(9 * t), 225]], { color: "#c9955c", width: 18 });
    oval(p, 145, 310, 80, 48, "#c9955c");
    p.circle(190, 238, 52, edge("#c9955c"));
    oval(p, 236, 256, 42, 30, "#dcae7a");
    oval(p, 148, 240, 19, 48, "#8a5a2b", 0.25);
    p.face(194, 232, 34, { t, mood: "happy" });
    p.circle(268, 244 + 2 * Math.sin(12 * t), 15, { fill: INK });
    label(p, word(lang, "wąch, wąch!", "sniff, sniff!"), 150, 452);
  },
  mouse(p, t, v, lang) {
    p.clear("#fff6e0");
    ground(p, 380, "#d9b98c");
    const near = clamp(v), wall = lerp(550, 366, near), bend = clamp((near - 0.4) / 0.6);
    p.rect(wall, 120, 50, 260, { r: 6, ...edge("#e3795c") });
    for (let y = 120; y < 380; y += 52) p.line(wall, y, wall + 50, y, { color: WHITE, width: 4 });
    mouse(p, 240, 322, 1.35, { t, bend, mood: bend > 0.5 ? "wow" : "happy" });
    if (bend > 0) for (let i = 0; i < 3; i++) p.arc(wall - 6, 310, 16 + 18 * ((i + t) % 3), Math.PI * 0.7, Math.PI * 1.3, { color: ORANGE, width: 4 });
    label(p, bend > 0 ? word(lang, "wąsy: tu jest ściana!", "whiskers: a wall!") : word(lang, "wąsy: droga wolna", "whiskers: all clear"), 240, 140);
    for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i / 4) % 1; p.circle(lerp(120, 320, u), 430 + 16 * Math.sin(u * 9), 8, { fill: tint(GREEN, u) }); }
    label(p, word(lang, "nos: ktoś tu był", "nose: someone was here"), 300, 490);
  },
  hamster(p, t, v) {
    p.clear("#fdf0e0");
    ground(p, 420, "#e8cf9a");
    const n = Math.round(v), puff = 34 + 5.5 * n, x = 260;
    p.ellipse(x, 320, 105, 100, edge(FUR));
    for (const s of [-1, 1]) { p.circle(x + s * 70, 150, 32, edge(FUR)); p.circle(x + s * 70, 150, 17, { fill: tint(PINK, 0.6) }); }
    p.circle(x, 220, 92, edge(FUR));
    for (const s of [-1, 1]) oval(p, x + s * 66, 258, puff, puff * 0.82, "#fbe3c3");
    p.ellipse(x, 345, 60, 62, { fill: "#fbe3c3" });
    p.face(x, 204, 60, { t, mood: n > 7 ? "silly" : "happy" });
    p.circle(x, 226, 10, { fill: PINK });
    for (const s of [-1, 1]) { oval(p, x + s * 34, 318, 20, 13, tint(PINK, 0.4)); oval(p, x + s * 55, 418, 34, 13, tint(PINK, 0.4)); }
    for (let i = 0; i < n; i++) p.ellipse(x + (i % 2 ? 1 : -1) * (58 + 12 * (Math.floor(i / 2) % 3)), 250 + 11 * Math.floor(i / 2), 10, 6, { ...edge("#8a5a2b"), angle: i });
    for (let i = 0; i < 10 - n; i++) p.ellipse(450 + 42 * (i % 3), 405 - 22 * Math.floor(i / 3), 16, 10, { ...edge("#a9742f"), angle: 0.3 * i });
    p.text(String(n), 500, 110, 80, { color: CLAY, bold: true });
  },
  rabbit(p, t, v, lang) {
    p.clear("#dff1ff");
    ground(p, 430);
    const joy = clamp(v), u = (t * lerp(0.4, 1.1, joy) + 0.5) % 1, up = 4 * u * (1 - u) * 190 * joy, x = 300, y = 340 - up, twist = joy * 0.5 * Math.sin(TAU * u);
    p.ellipse(x, 432, 90 - up * 0.25, 12, { fill: shade("#bfe6a8", 0.25) });
    p.at(x, y, { angle: twist }, q => {
      for (const s of [-1, 1]) { oval(q, s * 30, -125, 20, 62, "#e9e4da", s * 0.2 * (1 + joy)); q.ellipse(s * 30, -125, 9, 46, { fill: tint(PINK, 0.5), angle: s * 0.2 * (1 + joy) }); }
      q.circle(-74, 40, 24, edge(WHITE));
      q.ellipse(0, 32, 72, 58, edge("#e9e4da"));
      q.circle(0, -45, 55, edge("#e9e4da"));
      q.face(0, -48, 42, { t, mood: joy > 0.4 ? "silly" : "happy" });
      q.rect(-9, -12, 18, 14, { r: 3, fill: WHITE, color: INK, width: 2 });
      for (const s of [-1, 1]) oval(q, s * 45, 82 - 22 * Math.min(1, up / 60), 30, 13, "#e9e4da", -s * 0.4 * Math.min(1, up / 60));
    });
    if (joy > 0.4) label(p, "binky!", 130, 120, { size: 40, color: PINK });
    else label(p, word(lang, "spokojnie kica", "calm little hops"), 140, 120);
  },
  mouse_mind(p, t, v, lang) {
    p.clear("#eef3fa");
    const way = [[60, 80], [260, 80], [260, 210], [90, 210], [90, 340], [280, 340]], u = clamp(v) * (way.length - 1), i = Math.min(Math.floor(u), way.length - 2), f = u - i;
    const x = lerp(way[i][0], way[i + 1][0], f), y = lerp(way[i][1], way[i + 1][1], f), here = Math.round(u), colours = [PINK, ORANGE, YELLOW, GREEN, BLUE, CLAY];
    p.path(way, { color: "#d9b98c", width: 58 });
    way.forEach(([a, b], k) => p.circle(a, b, 12, { fill: colours[k] }));
    star(p, 310, 340, 22);
    mouse(p, x, y - 4, 0.42, { t });
    for (const [a, b] of [[420, 150], [500, 140], [530, 220], [455, 250], [390, 210]]) p.circle(a, b, 62, { fill: tint(PINK, 0.65) });
    const cells = [[400, 140], [470, 120], [540, 185], [510, 265], [430, 270], [385, 205]];
    cells.forEach(([a, b], k) => {
      if (k === here) p.circle(a, b, 30 + 3 * Math.sin(8 * t), { fill: tint(colours[k], 0.6) });
      p.circle(a, b, 20, edge(k === here ? colours[k] : WHITE));
    });
    p.face(465, 195, 30, { t });
    label(p, word(lang, "mapa w mózgu", "a map in the brain"), 455, 48);
    p.rect(20, 390, 560, 115, { r: 20, fill: "#1c2450" });
    mouse(p, 105, 455, 0.55, { t: 0, mood: "sleepy" });
    const r = (t * 1.6) % 6; // in sleep the cells speak again, in order and fast
    colours.forEach((c, k) => p.circle(250 + 55 * k, 470, Math.floor(r) === k ? 18 : 10, { fill: c }));
    label(p, word(lang, "we śnie droga wraca", "asleep, the route returns"), 385, 422, { ...dark });
  },

  grass(p, t, v, lang) {
    p.clear("#cfe8ff");
    p.circle(520, 80, 46 + 2 * Math.sin(2 * t), edge(YELLOW));
    p.rect(0, 360, W, 160, { fill: "#a9713f" });
    const grow = clamp(v, 0, 10);
    for (let i = 0; i < 9; i++) {
      const x = 60 + 60 * i, cut = 60, fresh = 17 * grow * (0.85 + 0.15 * Math.sin(i * 2.3)), sway = 5 * Math.sin(1.5 * t + i);
      curve(p, [[x, 360], [x - 12, 395], [x - 22 + i % 3 * 8, 430]], { color: "#e9d3ae", width: 4 });
      curve(p, [[x, 360], [x + 10, 392], [x + 20, 415]], { color: "#e9d3ae", width: 4 });
      p.line(x + sway * grow / 10, 360 - fresh, x + sway * (grow + 3) / 10, 360 - fresh - cut, { color: shade(GREEN, 0.2), width: 14 }); // the old, cut blade
      p.line(x + sway * grow / 10 - 7, 360 - fresh - cut, x + sway * grow / 10 + 7, 360 - fresh - cut, { color: "#8a5a2b", width: 4 });
      if (fresh > 0) p.line(x, 360, x + sway * grow / 10, 360 - fresh, { color: "#5fd06a", width: 14 }); // the new part, pushed from below
      p.circle(x, 362, 10, edge(YELLOW));
    }
    for (let i = 0; i < 4; i++) { const u = (t * 0.25 + i / 4) % 1; p.circle(80 + 130 * i + 30 * Math.sin(u * 6), lerp(90, 250, u), 9, { fill: GRAY }); }
    label(p, word(lang, "węgiel z powietrza", "carbon from the air"), 190, 52);
    p.arrow(300, 438, 300, 378, { color: WHITE, width: 7 });
    label(p, word(lang, "tu rośnie", "it grows here"), 300, 465);
  },
  earth(p, t, v, lang) {
    p.clear("#111833");
    for (let i = 0; i < 40; i++) p.circle((i * i * 37 + i * 149) % 596, (i * i * 13 + i * 97) % 516, 1.5 + (i % 3) * 0.7, { fill: "#dfe8ff" });
    const x = 300, y = 262, R = 185, open = clamp(v);
    p.circle(x, y, R + 22, { color: "#7fc4ff", width: 12 });
    p.circle(x, y, R, { fill: "#2f7fd6" });
    p.c.save(); p.c.beginPath(); p.c.arc(x, y, R, 0, TAU); p.c.clip();
    for (const [lx, ly, rx, ry] of [[0, -70, 80, 48], [120, 40, 60, 80], [280, 90, 95, 55], [360, -40, 55, 70], [50, 120, 45, 30]]) {
      const a = (lx + t * 30) % 520;
      p.ellipse(x - 260 + a, y + ly, rx, ry, { fill: "#5cb85c" });
    }
    p.c.restore();
    if (open > 0) {
      const from = -open * Math.PI / 2.2 - 0.35, to = open * Math.PI / 2.2 - 0.35;
      for (const [r, c] of [[R, "#8a6a4a"], [R * 0.88, "#e06c00"], [R * 0.55, "#ffa62b"], [R * 0.24, "#ffe27a"]]) p.wedge(x, y, r, from, to, { fill: c });
    }
    p.face(x - 82, y - 8, 50, { t });
    if (open > 0.4) { p.line(x + 20, y - 4, 470, 470, { color: WHITE, width: 3 }); label(p, word(lang, "żelazo", "iron"), 500, 490, { ...dark }); }
    if (open > 0.4) { p.line(x + 130, y - 120, 490, 70, { color: WHITE, width: 3 }); label(p, word(lang, "skała", "rock"), 520, 50, { ...dark }); }
    label(p, word(lang, "powietrze", "air"), 85, 50, { ...dark });
    label(p, word(lang, "woda", "water"), 70, 485, { ...dark });
    p.line(75, 466, 175, 385, { color: WHITE, width: 3 });
  },
  well(p, t, v, lang) {
    const rain = clamp(v), level = lerp(440, 335, rain);
    p.clear("#cfe8ff");
    p.rect(0, 220, W, 300, { fill: "#d9a862" });
    p.rect(0, level, W, H - level, { fill: "#7fb2e6" });
    for (let i = 0; i < 150; i++) p.circle((i * 47) % 600 + 4, 232 + (i * 31) % 284, 6 + i % 4, { fill: "#b98746" });
    p.line(0, 220, W, 220, { color: GREEN, width: 12 });
    const clouds = [[90, 60], [150, 45], [205, 65]];
    for (const [x, y] of clouds) p.circle(x, y, 38, { fill: rain > 0.6 ? "#9aa7bd" : WHITE });
    for (let i = 0; i < Math.round(rain * 14); i++) { const y = 100 + (t * 160 + i * 53) % 118; p.line(60 + (i * 41) % 180, y, 56 + (i * 41) % 180, y + 14, { color: BLUE, width: 4 }); }
    p.rect(370, 220, 100, 260, { fill: "#3d2a1a" });
    p.rect(370, level, 100, 480 - level, { fill: BLUE });
    for (const x of [352, 470]) p.rect(x, 190, 18, 300, { fill: "#9aa0ab", color: INK, width: 3 });
    p.rect(352, 480, 136, 16, { fill: "#9aa0ab", color: INK, width: 3 });
    for (const x of [362, 478]) p.line(x, 190, x, 90, { color: CLAY, width: 12 });
    p.path([[330, 100], [420, 50], [510, 100]], { ...edge("#c8553d"), close: true });
    const lift = 0.5 - 0.5 * Math.cos(t * 0.9), by = lerp(level - 10, 170, lift);
    p.line(362, 110, 478, 110, { color: "#8a5a2b", width: 14 });
    p.line(420, 110, 420, by - 20, { width: 3 });
    p.path([[394, by - 22], [446, by - 22], [438, by + 22], [402, by + 22]], { ...edge(CLAY), close: true });
    p.face(420, by - 2, 20, { t, mood: lift < 0.15 ? "wow" : "happy" });
    label(p, word(lang, "poziom wody", "water level"), 150, level - 20);
  },
  tap(p, t, v, lang) {
    const open = clamp(v);
    p.clear("#cfe8ff");
    p.circle(545, 55, 34, edge(YELLOW));
    ground(p, 360, "#a9d18e");
    for (const [x, y] of [[70, 70], [130, 55], [180, 78]]) p.circle(x, y, 38, { fill: WHITE, color: LINE, width: 3 });
    for (let i = 0; i < 9; i++) { const y = 110 + (t * 130 + i * 47) % 200; p.circle(50 + (i * 37) % 160, y, 5, { fill: BLUE }); }
    p.ellipse(110, 372, 100, 34, { fill: "#4f9be0" });
    tube(p, [[190, 385], [260, 450], [350, 450], [350, 290]], "#9aa0ab", 18);
    p.rect(310, 232, 82, 70, { r: 10, ...edge(tint(GREEN, 0.3)) });
    p.face(351, 265, 28, { t });
    tube(p, [[392, 248], [470, 248], [470, 282], [488, 282]], "#9aa0ab", 18);
    p.line(470, 248, 470, 220, { color: CLAY, width: 8 });
    p.at(470, 216, { angle: open * Math.PI / 2 }, q => q.line(-24, 0, 24, 0, { color: ORANGE, width: 12 }));
    if (open > 0) { p.line(492, 292, 492, 395, { color: "#4f9be0", width: 4 + 16 * open }); for (let i = 0; i < 4; i++) p.circle(492 + 18 * Math.sin(i * 2), 300 + (t * 220 * (0.5 + open) + i * 24) % 95, 6, { fill: WHITE }); }
    p.path([[462, 340], [522, 340], [514, 420], [470, 420]], { color: INK, width: 5 });
    const level = lerp(414, 352, open);
    p.path([[470, level], [514, level], [510, 416], [474, 416]], { fill: tint(BLUE, 0.35) });
    for (let i = 0; i < 12; i++) { // drops travel along the pipe only when the tap is open
      const u = (t * 0.4 * open + i / 12) % 1, way = u < 0.25 ? [lerp(190, 260, u * 4), lerp(385, 450, u * 4)] : u < 0.5 ? [lerp(260, 350, (u - 0.25) * 4), 450] : [350, lerp(450, 300, (u - 0.5) * 2)];
      p.circle(way[0], way[1], 5, { fill: BLUE });
    }
    label(p, word(lang, "deszcz", "rain"), 125, 150);
    label(p, word(lang, "jezioro", "lake"), 105, 438);
    label(p, word(lang, "czyszczenie", "cleaning"), 345, 205);
    label(p, word(lang, "twój kran", "your tap"), 480, 150);
  },

  sperm_whale(p, t, v, lang) {
    SEAS(p, t, "#123f66");
    const d = clamp(v, 30, 600), echo = 2 * d / 1500, period = echo * 10, u = (t / period + 0.3) % 1, mouth = 262, sx = lerp(345, 540, (d - 30) / 570);
    spermWhale(p, 150, 140, 0.95, t);
    squid(p, sx + 20, 140, 0.75);
    const going = u < 0.5, at = going ? lerp(mouth, sx - 30, u * 2) : lerp(sx - 30, mouth, u * 2 - 1);
    for (let i = 0; i < 3; i++) p.arc(going ? at - 14 * i : at + 14 * i, 140, 34 - 7 * i, going ? -0.9 : Math.PI - 0.9, going ? 0.9 : Math.PI + 0.9, { color: going ? YELLOW : "#7ee0ff", width: 5 });
    label(p, going ? word(lang, "klik!", "click!") : word(lang, "echo wraca", "the echo returns"), 300, 40, { ...dark });
    const sec = String(Math.round(echo * 100) / 100), far = `${Math.round(d)} m: ${word(lang, "echo po", "echo after")} ${word(lang, sec.replace(".", ","), sec)} s`;
    label(p, far, 300, 230, { ...dark, color: YELLOW });
    for (const x of [160, 440]) p.circle(x, 365, 105, { fill: "#02050c", color: x < 300 ? GRAY : "#7ee0ff", width: 5 });
    for (const s of [-1, 1]) { p.circle(160 + s * 24, 360, 17, { fill: WHITE }); p.circle(160 + s * 24, 362, 11, { fill: INK }); } // eyes in the dark
    const fresh = going ? 0.35 : 1, ring = (t * 60) % 90;
    p.circle(440, 365, 12 + ring, { color: "#1f6f8f", width: 2 });
    p.at(440, 365, { alpha: fresh }, q => squid(q, 10, 0, 1.25 - 0.5 * (d - 30) / 570, { outline: true }));
    label(p, word(lang, "oko: ciemno", "eye: dark"), 160, 496, { ...dark });
    label(p, word(lang, "echo: kształt!", "echo: a shape!"), 440, 496, { ...dark });
  },
  whale_talk(p, t, v, lang) {
    SEAS(p, t, "#0b2a4a");
    const rhythm = [[0, 1, 2, 3, 4], [0, 1.6, 3.2, 3.6, 4], [0, 0.5, 1, 3, 4]][clamp(Math.round(v), 1, 3) - 1], head = (t * 1.6 + 2) % 5;
    spermWhale(p, 110, 78, 0.6, t);
    p.line(210, 90, 570, 90, { color: "#5f92c4", width: 4 });
    rhythm.forEach(at => {
      const x = 230 + 78 * at, now = Math.abs(head - at) < 0.22;
      p.line(x, 90, x, now ? 35 : 55, { color: now ? YELLOW : WHITE, width: 8 });
      p.circle(x, now ? 35 : 55, now ? 13 : 7, { fill: now ? YELLOW : WHITE });
    });
    p.circle(230 + 78 * head, 90, 8, { fill: ORANGE });
    label(p, word(lang, "kaszalot: klik, klik", "sperm whale: clicks"), 300, 144, { ...dark });
    swimmer(p, 110, 245, 0.55, "#5d7fa6", { flat: true, fin: false, t, tail: Math.sin(2 * t) });
    p.path(Array.from({ length: 73 }, (_, i) => [210 + 5 * i, 245 + 32 * Math.sin(i * 0.09 + 1) * Math.sin(i * 0.37 - 2 * t)]), { color: PINK, width: 5 });
    label(p, word(lang, "humbak: długa pieśń", "humpback: a long song"), 300, 307, { ...dark });
    dolphin(p, 110, 390, 0.55, t);
    p.path(Array.from({ length: 73 }, (_, i) => [210 + 5 * i, 390 - 30 * Math.sin(i * 0.17 - 3 * t) ** 3]), { color: YELLOW, width: 5 });
    label(p, word(lang, "delfin: własny gwizd", "dolphin: its own whistle"), 300, 445, { ...dark });
    label(p, word(lang, "tłumaczenie: jeszcze nikt nie wie", "translation: nobody knows yet"), 300, 492, { ...dark, color: "#7ee0ff" });
  },
  sharks(p, t, v, lang) {
    SEAS(p, t);
    const k = clamp(Math.round(v), 0, 3), x = 310 + 14 * Math.sin(0.7 * t), y = 250 + 10 * Math.sin(t), tail = 0.5 * Math.sin(3 * t);
    if (k === 0) {
      swimmer(p, x, y, 1.6, "#4a6f96", { t, tail });
      p.at(x, y, { scale: 1.6 }, q => spots(q, [[-80, -8], [-60, 8], [-40, -18], [-20, 4], [0, -26], [22, -6], [34, -28], [-2, 16], [-46, 16]], 4, WHITE));
      for (let i = 0; i < 20; i++) p.circle(595 - (t * 30 + i * 29) % 110, 190 + (i * 53) % 130, 3, { fill: "#ffb3a0" });
    } else if (k === 1) {
      swimmer(p, x - 10, y, 1.35, "#8796a8", { t, tail });
      p.rect(x + 112, y - 92, 34, 162, { r: 16, ...edge("#8796a8") });
      for (const s of [-1, 1]) { p.circle(x + 129, y - 11 + s * 62, 17, { fill: WHITE, color: INK, width: 3 }); p.circle(x + 132, y - 11 + s * 62, 8, { fill: INK }); }
    } else if (k === 2) leopardShark(p, x, y, 1.35, t);
    else {
      for (const [k, a] of [[1, 0.18], [0.75, 0.22], [0.5, 0.3]]) p.at(x, y + 22, { alpha: a }, q => q.ellipse(0, 0, k * (170 + 6 * Math.sin(3 * t)), k * 80, { fill: "#5fffe0" }));
      swimmer(p, x, y, 0.8, "#39404f", { t, tail, belly: "#7ee0c8" });
      spots(p, [[x - 60, y + 22], [x - 35, y + 28], [x - 8, y + 30], [x + 20, y + 28], [x + 46, y + 22]], 4, "#b8fff0");
    }
    for (let i = 0; i < 2; i++) p.arc(x + 130, y, 40 + 22 * ((t + i) % 2), -0.8, 0.8, { color: "#ffe27a", width: 3, dash: [6, 10] });
    label(p, [word(lang, "rekin wielorybi", "whale shark"), word(lang, "rekin młot", "hammerhead"), word(lang, "rekin lamparci", "leopard shark"), word(lang, "mały świecący rekin", "small glowing shark")][k], 300, 70, { ...dark, size: 34 });
    label(p, word(lang, "czuje węchem i prądem", "feels by smell and electricity"), 300, 470, { ...dark });
  },
  leopards(p, t, v, lang) {
    p.clear("#eef7ff");
    p.rect(0, 0, 200, 150, { fill: tint(BLUE, 0.7) });
    p.rect(200, 0, 200, 150, { fill: tint(BLUE, 0.85) });
    p.rect(400, 0, 200, 150, { fill: "#fdeeca" });
    leopardShark(p, 105, 80, 0.55, t);
    seal(p, 305, 80, 0.7, t);
    leopard(p, 492, 86, 0.65, t);
    label(p, word(lang, "rekin lamparci", "leopard shark"), 100, 175, { size: 22 });
    label(p, word(lang, "lampart morski", "leopard seal"), 300, 175, { size: 22 });
    label(p, word(lang, "lampart", "leopard"), 500, 175, { size: 22 });
    const g = clamp(v), grow = (from, to, a, b) => { const u = clamp((g - from) / (to - from)); if (u > 0) p.line(a[0], a[1], lerp(a[0], b[0], u), lerp(a[1], b[1], u), { color: "#8a5a2b", width: 10 }); };
    const root = [250, 450], mammals = [400, 315];
    grow(0, 0.3, [250, 500], root);
    grow(0.15, 0.6, root, [100, 195]);
    grow(0.15, 0.5, root, mammals);
    grow(0.55, 0.9, mammals, [300, 195]);
    grow(0.55, 0.9, mammals, [500, 195]);
    if (g >= 0.5) { p.circle(...mammals, 13, { fill: GREEN }); label(p, word(lang, "ssaki drapieżne", "carnivorans"), 490, 350); }
    if (g >= 0.6) label(p, word(lang, "ryby", "fish"), 105, 330);
    if (g >= 0.3) p.circle(...root, 13, { fill: GREEN });
    if (g >= 0.9) label(p, word(lang, "ma kręgosłup", "has a backbone"), 420, 470);
    if (g === 0) label(p, word(lang, "Kto z kim jest w rodzinie?", "Who is family with whom?"), 300, 300);
  },
  who_is_fish(p, t, v, lang) {
    SEAS(p, t, "#2a76b0");
    const k = clamp(Math.round(v), 0, 4), s = Math.sin(3 * t), x = 300, y = 230;
    if (k === 0) swimmer(p, x, y, 1.3, "#5d7fa6", { flat: true, fin: false, t, tail: s });
    else if (k === 1) dolphin(p, x, y, 1.2, t);
    else if (k === 2) seal(p, x + 20, y, 1.5, t);
    else if (k === 3) { // seen from above, so that the side-to-side tail shows
      const bend = 40 * s;
      p.path([[140, y + bend], [80, y + bend * 1.5 - 30], [112, y + bend * 1.2], [80, y + bend * 1.5 + 30]], { ...edge("#8796a8"), close: true });
      for (const side of [-1, 1]) p.path([[330, y + side * 40], [270, y + side * 115], [380, y + side * 38]], { ...edge("#8796a8"), close: true });
      p.path([[135, y + bend - 9], [250, y - 36], [370, y - 50], [450, y - 30], [480, y], [450, y + 30], [370, y + 50], [250, y + 36], [135, y + bend + 9]], { ...edge("#8796a8"), close: true });
      p.face(420, y, 34, { t });
    } else seahorse(p, x, y - 4, 1.35, t);
    const names = [["wieloryb", "whale"], ["delfin", "dolphin"], ["foka", "seal"], ["rekin", "shark"], ["konik morski", "seahorse"]], fish = k > 2;
    label(p, word(lang, ...names[k]), 300, 60, { ...dark, size: 36 });
    if (k < 2 || k === 3) for (const dir of [-1, 1]) p.arrow(70, y + dir * 20, 70, y + dir * 100, { color: YELLOW, width: 8 });
    if (fish) for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i / 4) % 1; p.circle(k === 3 ? 390 - 60 * u : 310 - 90 * u, y - 45 - 40 * u, 5 + 4 * u, { color: WHITE, width: 3 }); }
    else if (k < 3) for (let i = 0; i < 5; i++) { const u = (t * 0.8 + i / 5) % 1; p.circle([385, 390, 420][k] + (i - 2) * 12 * u, [y - 60, y - 55, y - 65][k] - 60 * u, 6, { fill: WHITE }); }
    const clue = k < 2 ? word(lang, "ogon: w górę i w dół", "tail: up and down") : k === 2 ? word(lang, "ssak jak ty", "a mammal like you") : k === 3 ? word(lang, "ogon: na boki (widok z góry)", "tail: sideways (seen from above)") : word(lang, "płetwa na grzbiecie", "a fin on its back");
    label(p, clue, 300, 385, { ...dark });
    label(p, fish ? word(lang, "oddycha skrzelami", "breathes with gills") : word(lang, "oddycha płucami", "breathes with lungs"), 300, 430, { ...dark });
    label(p, fish ? word(lang, "RYBA", "FISH") : word(lang, "SSAK", "MAMMAL"), 300, 485, { ...dark, size: 40, color: fish ? "#7ee0ff" : YELLOW });
  },
};

// The picture of one card. lang chooses the few words inside the picture; without it the language of the page decides.
export function drawCard(p, t, id, v, lang = globalThis.document?.documentElement.lang === "en" ? "en" : "pl") {
  if (!Object.hasOwn(PICTURES, id)) throw new Error(`no picture for the card "${id}"`);
  const control = CARDS.find(c => c.id === id).slider;
  PICTURES[id](p, t, clamp(Number.isFinite(v) ? v : control.value, control.min, control.max), lang);
}
