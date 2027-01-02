// The internet and the world: twelve bridges from something a child does online to the same thing in nature or science,
// eight goals that join three bridges each, and a picture for every bridge that turns the one into the other.
//     node tests/test_net.mjs
import { W, H, WHITE, INK, GRAY, BLUE, ORANGE, GREEN, PINK, YELLOW, CLAY, tint, shade, clamp, lerp, ease } from "../kit.js";

// The hero of every picture is a human, the child who plays: p.human stands with the feet at y and is 4 r high.
// `source` is the page that confirms the main fact. Also read on 2027-01-02 for the other half of a bridge:
// links: /wiki/Neuron          search: /wiki/PageRank        password: /wiki/HTTPS (a lock is no promise of honesty)
// wifi: /wiki/Wi-Fi (12 cm)    packets: /wiki/Packet_switching and genome.gov DNA    zip: /wiki/Theory_of_everything
// server: /wiki/Waste_heat     feed: /wiki/Mere-exposure_effect, /wiki/Reward_system
// game: /wiki/Physics_engine, /wiki/Finite_element_method        viral: /wiki/Yogurt
const WIKI = "https://en.wikipedia.org/wiki/";
const bridge = (id, to, source, pl, en) => ({ id, to, source, pl, en });
const words = (name, net, world, science, why) => ({ name, net, world, science, why });

export const BRIDGES = [
  bridge("ping", "world", WIKI + "Speed_of_light",
    words("Sygnał w drodze", "Ping mierzy, ile czasu sygnał leci i wraca. Często pędzi jako światło w szklanej nitce.",
      "Światło ze Słońca leci do nas około ośmiu minut.", "Fizyka", "Pomaga budować szybkie łącza i rozmawiać z sondami w kosmosie."),
    words("A signal on its way", "Ping times a signal going there and back. Often it races as light in glass.",
      "Light from the Sun takes about eight minutes to reach us.", "Physics", "It helps people build fast links and talk with space probes.")),
  bridge("viral", "challenge", WIKI + "Bacterial_growth",
    words("Każdy podaje dwóm", "Filmik trafia do dwóch osób. Potem każda podaje go dwóm następnym.",
      "Gdy powstaje jogurt, bakterie dzielą się na dwie. Potem znowu.", "Biologia", "Pomaga robić dobre jedzenie i dbać o zdrowie."),
    words("Each one tells two", "A video reaches two people. Then each of them tells two more.",
      "While yogurt is made, bacteria split in two. Then again.", "Biology", "It helps people make good food and care for health.")),
  bridge("links", "quanta", WIKI + "Neuron",
    words("Sieć połączeń", "Komputery łączą się w sieć. Wiadomość może iść przez wiele z nich.",
      "W twojej głowie komórki mózgu też tworzą sieć. Przekazują sobie sygnały.", "Nauka o mózgu", "Pomaga lekarzom lepiej rozumieć pamięć, ruch i mowę."),
    words("A web of links", "Computers join into a network. A message can travel through many of them.",
      "In your head, brain cells make a network too. They pass signals.", "Brain science", "It helps doctors understand memory, movement and speech.")),
  bridge("search", "challenge", WIKI + "Ant_colony_optimization_algorithms",
    words("Popularne ścieżki", "Wyszukiwarka sprawdza, ile stron prowadzi do danej strony.",
      "Mrówki zostawiają zapach. Gdzie chodzi ich więcej, ślad jest mocniejszy.", "Matematyka", "Pomaga planować dobre trasy dla samochodów z paczkami."),
    words("Busy paths", "A search engine checks how many pages point to a page.",
      "Ants leave a scent. Where more ants walk, the trail grows stronger.", "Maths", "It helps people plan good routes for delivery vans.")),
  bridge("password", "secret", WIKI + "RSA_cryptosystem",
    words("Kłódka na wiadomość", "Adres z https szyfruje wiadomość w drodze. To nie znaczy, że strona jest uczciwa.",
      "Łatwo pomnożyć 13 przez 17. Trudniej znaleźć te liczby w 221. Dla ogromnych liczb to bardzo trudne.", "Teoria liczb", "Pomaga chronić listy i hasła przed obcymi oczami."),
    words("A lock on a message", "An https address scrambles your message on the way. It does not prove honesty.",
      "It is easy to multiply 13 by 17. Finding them inside 221 is harder. With huge numbers it is very hard.", "Number theory", "It helps keep letters and passwords safe from strangers.")),
  bridge("wifi", "world", WIKI + "Electromagnetic_spectrum",
    words("Niewidzialna fala", "Domowy internet bez kabla niosą niewidzialne fale. Często mają około 12 centymetrów.",
      "Światło to fala tego samego rodzaju, tylko dużo krótsza.", "Fizyka fal", "Pomaga budować radio, lampy i aparaty do prześwietleń."),
    words("A wave you cannot see", "Invisible waves carry home internet without a cable. Often they are 12 centimetres long.",
      "Light is the same kind of wave, only much shorter.", "The physics of waves", "It helps people build radios, lamps and X-ray machines.")),
  bridge("packets", "how/cipher/", WIKI + "Network_packet",
    words("Film w kawałkach", "Film leci w kawałkach zwanych pakietami. Urządzenie układa je po kolei.",
      "Twoje ciało ma przepis zapisany czterema literami. To DNA.", "Genetyka", "Pomaga lekarzom i ludziom, którzy chronią rzadkie zwierzęta."),
    words("A film in pieces", "A film travels in pieces called packets. Your device puts them in order.",
      "Your body has a recipe written in four letters. It is DNA.", "Genetics", "It helps doctors and people who protect rare animals.")),
  bridge("zip", "law", WIKI + "Lossless_compression",
    words("Długi zapis, krótki przepis", "Spakowany plik zapisuje powtórki krócej. Potem wszystko wraca bez zmian.",
      "Wzór to krótki przepis na wiele ruchów. Naukowcy szukają przepisu na cały świat. Nazywają go teorią wszystkiego.", "Filozofia i fizyka", "Pomaga zmieścić więcej zdjęć i lepiej rozumieć przyrodę."),
    words("Long record, short recipe", "A packed file writes repeats in a shorter way. Everything comes back unchanged.",
      "A formula is a short recipe for many motions. Scientists seek one recipe for everything. They call it a theory of everything.", "Philosophy and physics", "It helps fit more photos and understand nature better.")),
  bridge("server", "how/stove/", WIKI + "District_heating",
    words("Ciepły komputer", "Twój filmik wysyła daleki komputer. Pracuje i mocno się grzeje.",
      "Ciepło płynie. W niektórych miastach ciepło z komputerów ogrzewa mieszkania.", "Nauka o cieple", "Pomaga ogrzewać domy i marnować mniej energii."),
    words("A warm computer", "A faraway computer sends your video. It works and gets very warm.",
      "Heat moves. In some cities, heat from computers warms homes.", "The science of heat", "It helps warm homes and waste less energy.")),
  bridge("feed", "mind", WIKI + "Recommender_system",
    words("Podobne i następne", "Program podsuwa filmy podobne do tych, które oglądasz.",
      "Twój mózg lubi nagrody. Często lubi też to, co zna. Możesz wybrać, kiedy skończyć.", "Psychologia", "Pomaga mądrze odpoczywać i samemu wybierać."),
    words("Similar and next", "The app offers videos similar to the ones you watch.",
      "Your brain likes rewards. It often likes what it knows. You can choose when to stop.", "Psychology", "It helps you rest wisely and choose for yourself.")),
  bridge("gps", "world", WIKI + "Error_analysis_for_the_Global_Positioning_System",
    words("Zegary nad głową", "Mapa w telefonie słucha zegarów na satelitach.",
      "Tam wysoko czas biegnie trochę inaczej niż na ziemi.", "Teoria względności", "Pomaga ratownikom, kierowcom i żeglarzom znaleźć drogę."),
    words("Clocks overhead", "The map on a phone listens to clocks on satellites.",
      "Up there, time runs a little differently than on the ground.", "Relativity", "It helps rescuers, drivers and sailors find their way.")),
  bridge("game", "how/pipes/", WIKI + "Computer_simulation",
    words("Świat krok po kroku", "Gra liczy swój świat krok po kroku.",
      "Podobnie komputery liczą pogodę. Mosty też sprawdza się kawałek po kawałku.", "Symulacje", "Pomaga przewidywać pogodę i budować mocne mosty."),
    words("A world in steps", "A game works out its world step by step.",
      "Computers work out weather in a similar way. Bridges are checked piece by piece.", "Simulation", "It helps people forecast weather and build strong bridges.")),
];

const goal = (id, bridges, to, pl, en) => ({ id, bridges, to, pl, en });
const plan = (name, why, ...steps) => ({ name, why, steps });

export const GOALS = [
  goal("heal", ["viral", "links", "packets"], "quanta",
    plan("Leczyć", "Możesz kiedyś pomagać ludziom wracać do zdrowia.", "Przećwicz dokładne mycie rąk.", "Połóż dłoń na sercu i policz uderzenia przez chwilę.", "Narysuj człowieka i podpisz trzy części ciała."),
    plan("Heal", "One day you can help people get well.", "Practise washing your hands carefully.", "Put a hand on your heart and count the beats.", "Draw a person and name three body parts.")),
  goal("nature", ["search", "server", "game"], "world",
    plan("Chronić przyrodę", "Możesz pomagać roślinom, zwierzętom i czystej wodzie.", "Przez okno obserwuj jedno drzewo przez kilka minut.", "Narysuj, co widzisz na nim i obok niego.", "Wrzuć swoje zużyte kartki do kosza na papier."),
    plan("Protect nature", "You can help plants, animals and clean water.", "Watch one tree through a window for a few minutes.", "Draw what you see on it and beside it.", "Put your used paper into a paper bin.")),
  goal("build", ["game", "server", "wifi"], "how/pipes/",
    plan("Budować", "Możesz tworzyć domy, mosty i maszyny dla ludzi.", "Zrób most z kartki i dwóch książek.", "Połóż na nim kredki i policz, ile udźwignie.", "Złóż kartkę w harmonijkę i sprawdź most jeszcze raz."),
    plan("Build", "You can make houses, bridges and machines for people.", "Make a bridge from paper and two books.", "Put pencils on it and count how many it holds.", "Fold the paper like a fan and test again.")),
  goal("space", ["ping", "gps", "wifi"], "law",
    plan("Lecieć w kosmos", "Możesz badać, co jest daleko nad chmurami.", "Popatrz z okna na Księżyc i narysuj jego kształt.", "Za kilka dni narysuj go znowu i porównaj.", "Zrób z kartki rakietę i nadaj jej imię."),
    plan("Go to space", "You can explore what lies far above the clouds.", "Look at the Moon from a window and draw its shape.", "Draw it again a few days later and compare.", "Make a paper rocket and give it a name.")),
  goal("games", ["game", "zip", "feed"], "challenge",
    plan("Robić gry", "Możesz tworzyć zabawy, które cieszą innych.", "Wymyśl grę na kartce w kratkę.", "Zapisz trzy zasady, które każdy zrozumie.", "Zagraj w nią i popraw jedną zasadę."),
    plan("Make games", "You can create play that makes others glad.", "Invent a game on squared paper.", "Write three rules that anyone can follow.", "Play it and improve one rule.")),
  goal("people", ["password", "feed", "links"], "two",
    plan("Pomagać ludziom", "Możesz sprawiać, że komuś będzie łatwiej.", "Napisz na kartce miłe zdanie dla kogoś, kogo znasz.", "Zapytaj kogoś ze swojej klasy, w czym możesz pomóc.", "Ułóż długie hasło z czterech słów i zachowaj je dla siebie."),
    plan("Help people", "You can make things easier for someone.", "Write a kind sentence on paper for someone you know.", "Ask someone in your class how you can help.", "Make a long four-word password and keep it to yourself.")),
  goal("beauty", ["wifi", "zip", "search"], "how/swing/",
    plan("Tworzyć piękno", "Możesz tworzyć obrazy, dźwięki i wzory.", "Narysuj wzór z kół i powtórz go wiele razy.", "Wystukaj rytm na stole i zapisz go kropkami.", "Ułóż z kredek obrazek, który ma dwie takie same strony."),
    plan("Make beauty", "You can make pictures, sounds and patterns.", "Draw a pattern of circles and repeat it many times.", "Tap a rhythm on a table and write it in dots.", "Make a picture from pencils with two matching sides.")),
  goal("understand", ["zip", "ping", "packets"], "secret",
    plan("Rozumieć świat", "Możesz odkrywać, dlaczego coś działa właśnie tak.", "Zapisz jedno pytanie, które zaczyna się od słowa „dlaczego”.", "Zanim poszukasz odpowiedzi, zapisz swój pomysł.", "Sprawdź w książce, co wiedzą o tym inni."),
    plan("Understand the world", "You can find out why things work as they do.", "Write one question that starts with the word why.", "Write your own idea before you look it up.", "Check a book to see what others know.")),
];

// ---------------------------------------------------------------- the pictures

const NIGHT = "#14213d", TAU = 2 * Math.PI;
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, u) => "#" + hex(a).map((v, i) => Math.round(lerp(v, hex(b)[i], u)).toString(16).padStart(2, "0")).join("");
// The one engine: a box [x, y of its middle, width, height, corner, colour] turns into another box.
function morph(p, m, a, b, o = {}) {
  const [x, y, w, h, r] = [0, 1, 2, 3, 4].map(i => lerp(a[i], b[i], m));
  p.rect(x - w / 2, y - h / 2, w, h, { r, fill: mix(a[5], b[5], m), ...o });
  return { x, y, w, h };
}
const fade = (p, alpha, draw) => alpha > 0.01 && p.at(0, 0, { alpha }, draw);
const sky = (p, m, night, day) => p.clear(mix(night, day, m));
const dot = (p, x, y, r, fill, o) => p.circle(x, y, r, { fill, ...o });
// ponytail: the blob stands in only while kit.js has no human(); then keep just p.human(x, y, r, o).
const human = (p, x, y, r, o) => p.human ? p.human(x, y, r, o) : p.blob(x, y - 1.3 * r, 1.2 * r, { fill: ORANGE, ...o });

const DRAW = {
  ping(p, t, m) {
    sky(p, m, NIGHT, "#1b2452");
    fade(p, m, q => { for (let i = 0; i < 40; i++) dot(q, 20 + (i * 137) % 560, 20 + (i * 89) % 480, 2, "#dfe8ff"); });
    p.line(150, 260, 450, 260, { color: mix("#6fb6ff", "#5b6699", m), width: lerp(28, 3, m), dash: m > 0.5 ? [8, 14] : [] });
    const a = morph(p, m, [100, 260, 100, 180, 18, "#8fa2c9"], [120, 260, 170, 170, 85, YELLOW]);
    const b = morph(p, m, [500, 260, 100, 140, 10, "#8fa2c9"], [490, 260, 120, 120, 60, "#5b9bff"]);
    fade(p, m, q => { for (let i = 0; i < 12; i++) { const k = i / 12 * TAU + t * 0.2; q.line(a.x + 95 * Math.cos(k), a.y + 95 * Math.sin(k), a.x + 112 * Math.cos(k), a.y + 112 * Math.sin(k), { color: YELLOW, width: 7 }); } });
    fade(p, m, q => { dot(q, b.x - 20, b.y - 34, 16, GREEN); dot(q, b.x + 28, b.y + 30, 20, GREEN); });
    p.face(a.x, a.y, 36, { t }); p.face(b.x, b.y, 36, { t, mood: "wow" });
    const u = (t * 0.45 + 0.3) % 1, back = m < 0.5, x = lerp(190, 410, back ? 1 - Math.abs(2 * u - 1) : u); // online it returns, sunlight goes one way
    dot(p, x, 260, 17, WHITE, { color: YELLOW, width: 5 });
    human(p, 300, 492, 26, { t, look: { x, y: 260 } });
  },
  viral(p, t, m) {
    sky(p, m, NIGHT, "#fdf3e1");
    fade(p, m, q => q.ellipse(300, 290, 285, 220, { fill: WHITE, color: "#d9b98c", width: 10 }));
    const at = (level, i) => [300 + (i - (2 ** level - 1) / 2) * (520 / 2 ** level), 90 + level * 112];
    const now = Math.floor(t * 1.2 + 3) % 4;
    for (let l = 0; l < 3; l++) for (let i = 0; i < 2 ** l; i++) for (const c of [0, 1]) p.line(...at(l, i), ...at(l + 1, 2 * i + c), { color: mix("#7d8fc0", "#d9b98c", m), width: 5 });
    for (let l = 0; l < 4; l++) for (let i = 0; i < 2 ** l; i++) {
      const [x, y] = at(l, i), k = l === now ? 1.14 : 1, w = lerp(l < 3 ? 52 : 46, l < 3 ? 78 : 58, m) * k, h = lerp(l < 3 ? 70 : 60, l < 3 ? 46 : 38, m) * k;
      morph(p, m, [x, y, w, h, 10, "#8fd0ff"], [x, y, w, h, h / 2, "#7fd39b"], { color: mix(WHITE, GREEN, m), width: 3 });
      p.face(x, y, 19, { t: t + i });
    }
    human(p, 62, 182, 24, { t, look: { x: 300, y: 250 } });
  },
  links(p, t, m) {
    sky(p, m, NIGHT, "#ffe9f0");
    const nodes = [[110, 120], [300, 90], [490, 130], [190, 260], [405, 255], [90, 400], [300, 420], [500, 390]];
    const edges = [[0, 1], [1, 2], [0, 3], [1, 3], [1, 4], [2, 4], [3, 4], [3, 5], [3, 6], [4, 6], [4, 7], [6, 7], [5, 6]];
    const pt = (i, j, u) => { // straight cables become bent nerve fibres
      const [x1, y1] = nodes[i], [x2, y2] = nodes[j], d = Math.hypot(x2 - x1, y2 - y1), bend = 28 * m * Math.sin(Math.PI * u) * ((i + j) % 2 ? 1 : -1);
      return [lerp(x1, x2, u) - (y2 - y1) / d * bend, lerp(y1, y2, u) + (x2 - x1) / d * bend];
    };
    for (const [i, j] of edges) p.path(Array.from({ length: 17 }, (_, k) => pt(i, j, k / 16)), { color: mix("#7d8fc0", "#c76b8f", m), width: lerp(4, 7, m) });
    edges.forEach(([i, j], k) => { const [x, y] = pt(i, j, (t * 0.6 + k * 0.17) % 1); dot(p, x, y, 9, YELLOW, { color: ORANGE, width: 2 }); });
    nodes.forEach(([x, y], i) => {
      fade(p, m, q => { for (let k = 0; k < 7; k++) { const a = k * TAU / 7 + i; q.line(x, y, x + 60 * Math.cos(a), y + 60 * Math.sin(a), { color: "#e58fae", width: 8 }); } });
      morph(p, m, [x, y, 82, 64, 8, "#8fa2c9"], [x, y, 76, 76, 38, "#f4a6c0"], { color: mix(WHITE, "#b94f77", m), width: 4 });
      p.face(x, y + 2, 24, { t: t + i });
    });
    human(p, 52, 306, 22, { t, look: { x: 300, y: 250 } });
  },
  search(p, t, m) {
    sky(p, m, NIGHT, "#dff2d0");
    const hub = [300, 250], out = [[80, 90], [300, 60], [520, 90], [90, 300], [510, 300], [170, 450], [430, 450]];
    const strong = [4, 5, 3, 2, 6, 1, 3]; // how much each path is used
    out.forEach(([x, y], i) => {
      const a = Math.atan2(hub[1] - y, hub[0] - x), from = [x + 45 * Math.cos(a), y + 45 * Math.sin(a)], to = [hub[0] - 88 * Math.cos(a), hub[1] - 88 * Math.sin(a)];
      fade(p, 1 - m, q => q.arrow(...from, ...to, { color: "#9fb4e8", width: 7 }));
      fade(p, m, q => {
        q.line(...from, ...to, { color: "#b98f5e", width: 5 + 3 * strong[i] });
        for (let k = 0; k < strong[i]; k++) {
          const u = (k / strong[i] + t * 0.15) % 1, ax = lerp(from[0], to[0], u), ay = lerp(from[1], to[1], u);
          q.at(ax, ay, { angle: a }, r => { for (const dx of [-8, 0, 9]) r.circle(dx, 0, dx > 0 ? 7 : 6, { fill: "#3b1f14" }); for (const s of [-1, 1]) r.line(-4, 0, 4, 10 * s, { color: "#3b1f14", width: 2 }); });
        }
      });
      fade(p, m, q => q.wedge(x, y + 16, 46, Math.PI, TAU, { fill: CLAY }));
      morph(p, m, [x, y, 70, 84, 6, "#e8eefc"], [x, y + 18, 100, 14, 7, CLAY]);
      fade(p, 1 - m, q => { for (const dy of [-18, 0, 18]) q.line(x - 22, y + dy, x + 22, y + dy, { color: GRAY, width: 5 }); });
      fade(p, m, q => q.wedge(x, y + 12, 16, Math.PI, TAU, { fill: "#3b1f14" }));
    });
    const h = morph(p, m, [...hub, 150, 170, 10, WHITE], [...hub, 160, 160, 80, "#e0434b"], { color: mix(BLUE, "#8a1f29", m), width: 5 });
    fade(p, m, q => { q.line(300, 180, 310, 145, { color: "#6b4422", width: 9 }); q.ellipse(335, 152, 28, 13, { angle: -0.4, fill: GREEN }); });
    p.face(h.x, h.y + 4, 48, { t, mood: "happy" });
    human(p, 300, 506, 27, { t, look: h });
  },
  password(p, t, m) {
    sky(p, m, NIGHT, "#fff8e0");
    const gap = 23, loose = 1 - m;
    fade(p, loose, q => { q.arc(300, 135, 95, Math.PI, TAU, { color: "#c3c9d2", width: 26 }); q.line(205, 135, 205, 190, { color: "#c3c9d2", width: 26 }); q.line(395, 135, 395, 190, { color: "#c3c9d2", width: 26 }); });
    morph(p, m, [300, 320, 350, 330, 60, "#a77a10"], [300, 275, 420, 320, 12, WHITE], { color: mix(YELLOW, ORANGE, m), width: 5 });
    for (let i = 0; i < 221; i++) {
      const a = i * 2.39996, r = 9.6 * Math.sqrt(i + 0.5), wob = 2 * loose * Math.sin(3 * t + i);
      const x = lerp(300 + r * Math.cos(a) + wob, 300 + (i % 17 - 8) * gap, m), y = lerp(318 + r * Math.sin(a), 275 + (Math.floor(i / 17) - 6) * gap, m);
      dot(p, x, y, 8, mix(YELLOW, i % 17 === 0 || i < 17 ? ORANGE : BLUE, m));
    }
    if (m > 0.5) fade(p, 2 * m - 1, q => {
      q.text("17", 300, 88, 40, { bold: true }); q.text("13", 52, 275, 40, { bold: true }); q.text("13 × 17 = 221", 300, 476, 40, { bold: true });
    });
    else fade(p, 1 - 2 * m, q => q.text("221", 300, 502, 32, { bold: true, color: WHITE }));
    human(p, 552, 508, 24, { t, look: { x: 300, y: 280 } });
  },
  wifi(p, t, m) {
    sky(p, m, NIGHT, "#33265c");
    fade(p, 1 - m, q => { for (const x of [62, 128]) q.line(x, 240, x + (x < 100 ? -18 : 18), 150, { color: "#8fa2c9", width: 10 }); });
    morph(p, m, [95, 270, 130, 74, 14, "#8fa2c9"], [95, 270, 120, 120, 60, YELLOW]);
    p.face(95, 272, 30, { t });
    const length = lerp(150, 34, m), tall = lerp(75, 30, m), rainbow = ["#ff5d5d", ORANGE, YELLOW, "#55d68a", "#5b9bff", "#b98cff"];
    const wave = (a, b) => Array.from({ length: 13 }, (_, i) => { const x = lerp(a, b, i / 12); return [x, 270 + tall * Math.sin(TAU * (x - 170) / length - t * 4)]; });
    for (let i = 0; i < 24; i++) p.path(wave(170 + i * 10, 180 + i * 10), { color: mix("#6fd0ff", rainbow[Math.floor(i / 4)], m), width: 9 });
    const e = morph(p, m, [500, 270, 90, 150, 16, "#8fa2c9"], [505, 270, 150, 104, 52, WHITE]);
    fade(p, m, q => { dot(q, e.x - 8, e.y, 38, BLUE); dot(q, e.x - 12, e.y, 18, INK); dot(q, e.x - 22, e.y - 12, 8, WHITE); });
    fade(p, 1 - m, q => q.face(e.x, e.y, 32, { t }));
    human(p, 300, 500, 28, { t, look: e });
  },
  packets(p, t, m) {
    sky(p, m, NIGHT, "#e6f6ef");
    const letters = "ACGTGCAT", pair = { A: "T", T: "A", C: "G", G: "C" }, colour = { A: "#ff8a80", C: "#80b7ff", G: "#ffd25c", T: "#79dba0" };
    const strand = (y, side) => 300 + side * 110 * Math.cos((y - 66) * Math.PI / 224 + Math.PI / 8); // crosses between two rungs
    fade(p, m, q => { for (const side of [-1, 1]) q.path(Array.from({ length: 49 }, (_, i) => { const y = 40 + i * 9.2; return [strand(y, side), y]; }), { color: side < 0 ? BLUE : PINK, width: 12 }); });
    fade(p, 1 - m, q => {
      q.rect(10, 60, 90, 80, { r: 10, fill: "#8fa2c9" });
      q.arrow(120, 100, 480, 100, { color: "#6fb6ff", width: 8 });
      q.path([[38, 80], [38, 120], [76, 100]], { fill: WHITE });
    });
    for (let i = 0; i < 8; i++) {
      const y1 = 66 + i * 56, xa = strand(y1, -1), xb = strand(y1, 1), c = letters[i];
      fade(p, m, q => q.line(xa, y1, xb, y1, { color: "#9aa7b8", width: 5 }));
      const one = (j, ch, end) => {
        const x = lerp(75 + i * 64, end, m), y = lerp(310 + 85 * Math.sin(i * 1.7 + t * 1.5), y1, m);
        morph(p, m, [x, y, 56, 56, 9, "#e8eefc"], [x, y, 44, 44, 22, colour[ch]], { color: INK, width: 3 });
        p.text(m < 0.5 ? j : ch, x, y + 1, 28, { bold: true });
      };
      one(i + 1, c, lerp(xa, xb, 0.18));
      fade(p, m, q => { const x = lerp(xa, xb, 0.82); q.circle(x, y1, 22, { fill: colour[pair[c]], color: INK, width: 3 }); q.text(pair[c], x, y1 + 1, 28, { bold: true }); });
    }
    human(p, lerp(540, 520, m), lerp(168, 500, m), lerp(25, 28, m), { t, look: { x: 300, y: 260 } });
  },
  zip(p, t, m) {
    sky(p, m, NIGHT, "#1b2452");
    fade(p, m, q => {
      q.ellipse(300, 190, 230, 130, { color: "#6d79b5", width: 3 });
      q.circle(190, 190, 46, { fill: YELLOW, color: ORANGE, width: 4 }); q.face(190, 190, 34, { t, ink: "#5a3200" });
    });
    for (let i = 0; i < 24; i++) { // 24 places written one by one: a row of tiles becomes a path of a planet
      const a = i / 24 * TAU;
      morph(p, m, [80 + (i % 8) * 63, 100 + Math.floor(i / 8) * 75, 50, 56, 8, i % 2 ? PINK : BLUE],
        [300 + 230 * Math.cos(a), 190 + 130 * Math.sin(a), 18, 18, 9, "#8fd0ff"]);
    }
    const a = t * 0.8;
    fade(p, m, q => { q.circle(300 + 230 * Math.cos(a), 190 + 130 * Math.sin(a), 24, { fill: GREEN, color: WHITE, width: 3 }); q.face(300 + 230 * Math.cos(a), 190 + 130 * Math.sin(a), 20, { t }); });
    p.arrow(300, 338, 300, 382, { color: YELLOW, width: 12 });
    p.rect(190, 396, 220, 100, { r: 18, fill: WHITE, color: YELLOW, width: 6 });
    if (m < 0.5) { p.text("24 ×", 262, 447, 44, { bold: true }); p.rect(330, 420, 24, 54, { r: 5, fill: BLUE }); p.rect(360, 420, 24, 54, { r: 5, fill: PINK }); }
    else p.text("1 / r²", 300, 447, 48, { bold: true });
    human(p, 92, 508, 27, { t, look: { x: 300, y: 447 } });
  },
  server(p, t, m) {
    sky(p, m, NIGHT, "#dcecff");
    p.rect(0, 440, W, H - 440, { fill: mix("#28355c", "#8fc98a", m) });
    p.rect(60, 180, 150, 260, { r: 12, fill: "#59678f", color: WHITE, width: 4 });
    for (let i = 0; i < 5; i++) {
      p.rect(75, 198 + i * 47, 120, 33, { r: 6, fill: NIGHT });
      for (let k = 0; k < 3; k++) dot(p, 92 + k * 20, 214 + i * 47, 6, Math.sin(6 * t + i * 2 + k * 3) > 0 ? GREEN : "#b7f5d0");
    }
    const heat = (x, y) => p.path(Array.from({ length: 13 }, (_, i) => [x + 11 * Math.sin(i * 0.9 - t * 5), y - i * 8]), { color: ORANGE, width: 8 });
    for (const x of [90, 135, 180]) heat(x, 165);
    fade(p, m, q => {
      q.path([[135, 440], [135, 480], [515, 480], [515, 440]], { color: ORANGE, width: 20 });
      q.line(360, 480, 360, 440, { color: ORANGE, width: 20 });
      for (let i = 0; i < 6; i++) { const u = (t * 0.2 + i / 6) % 1; dot(q, 135 + 380 * u, 480, 7, YELLOW); }
      for (const x of [360, 515]) q.path([[x - 78, 300], [x, 235], [x + 78, 300]], { fill: "#c8553d", color: shade("#c8553d", 0.3), width: 4 });
    });
    morph(p, m, [360, 310, 100, 180, 18, "#8fa2c9"], [360, 368, 125, 144, 6, "#f0dcc0"], { color: mix(WHITE, shade(CLAY, 0.2), m), width: 4 });
    fade(p, m, q => { q.rect(452, 296, 126, 144, { r: 6, fill: "#f0dcc0", color: shade(CLAY, 0.2), width: 4 }); q.face(515, 365, 34, { t }); });
    fade(p, 1 - m, q => { q.line(210, 310, 306, 310, { color: "#6fb6ff", width: 8, dash: [4, 18] }); q.path([[343, 250], [343, 286], [378, 268]], { fill: WHITE }); });
    p.face(360, lerp(340, 370, m), 34, { t });
    human(p, 254, 442, 23, { t, look: { x: 360, y: 300 } });
  },
  feed(p, t, m) {
    sky(p, m, NIGHT, "#fff0dc");
    const cx = 300, cy = 250;
    p.ellipse(cx, cy, 215, 185, { color: mix("#6d79b5", "#e8a25c", m), width: 8, dash: [2, 22] });
    for (let i = 0; i < 6; i++) { // the same card again and again becomes the same treat again and again
      const a = i / 6 * TAU + t * 0.25, x = cx + 215 * Math.cos(a), y = cy + 185 * Math.sin(a);
      morph(p, m, [x, y, 96, 72, 10, "#8fd0ff"], [x, y, 74, 74, 37, "#e0434b"], { color: WHITE, width: 4 });
      fade(p, 1 - m, q => q.path([[x - 13, y - 18], [x - 13, y + 18], [x + 19, y]], { fill: WHITE }));
      fade(p, m, q => { q.path([[x - 20, y - 31], [x, y - 41], [x + 20, y - 31], [x, y - 26]], { fill: GREEN }); for (const [dx, dy] of [[-13, -4], [12, -8], [0, 16]]) dot(q, x + dx, y + dy, 4, YELLOW); });
    }
    fade(p, m, q => { for (const [dx, dy, r] of [[-62, -20, 58], [0, -48, 66], [62, -20, 58], [-40, 35, 60], [40, 35, 60]]) dot(q, cx + dx, cy + dy, r, "#f4a6c0", { color: "#b94f77", width: 4 }); q.ellipse(cx, cy + 6, 82, 70, { fill: "#f4a6c0" });
      for (const [dx, dy, a] of [[-70, -30, 2.6], [-22, -72, 3.6], [34, -70, 4.4], [78, -20, 5.6], [-60, 50, 1.4], [62, 48, 0.4], [0, 74, 1.2]]) q.arc(cx + dx, cy + dy, 20, a, a + 2.4, { color: "#b94f77", width: 5 }); });
    fade(p, 1 - m, q => q.rect(cx - 68, cy - 108, 136, 216, { r: 22, fill: "#8fa2c9", color: WHITE, width: 5 }));
    p.face(cx, cy + 4, 60, { t, mood: "happy" });
    dot(p, 535, 462, 46, GREEN, { color: WHITE, width: 6 }); // the child's own pause button
    for (const x of [517, 541]) p.rect(x, 440, 13, 44, { r: 4, fill: WHITE });
    human(p, 458, 512, 23, { t, look: { x: 535, y: 462 } });
  },
  gps(p, t, m) {
    sky(p, m, NIGHT, "#0f1a38");
    fade(p, m, q => { for (let i = 0; i < 40; i++) dot(q, 20 + (i * 151) % 560, 20 + (i * 97) % 300, 2, "#dfe8ff"); });
    const sats = [[100, 105], [300, 75], [500, 105]];
    for (const [i, [x, y]] of sats.entries()) {
      p.line(x, y, 300, 300, { color: "#4c6299", width: 3, dash: [4, 12] });
      for (let k = 0; k < 2; k++) { const u = (t * 0.35 + k / 2 + i / 7 + 0.25) % 1; dot(p, lerp(x, 300, u), lerp(y, 300, u), 9, "#6fd0ff"); }
    }
    const land = morph(p, m, [300, 390, 200, 240, 24, "#dff2d0"], [300, 390, 240, 240, 120, "#3d7fe0"], { color: WHITE, width: 5 });
    fade(p, 1 - m, q => { q.line(210, 440, 390, 350, { color: WHITE, width: 20 }); q.line(260, 280, 330, 500, { color: WHITE, width: 20 }); });
    fade(p, m, q => { q.ellipse(245, 420, 38, 55, { angle: 0.5, fill: GREEN }); q.ellipse(365, 355, 34, 28, { fill: GREEN }); });
    const clock = (x, y, r, angle) => { dot(p, x, y, r, WHITE, { color: ORANGE, width: 5 }); p.line(x, y, x + r * 0.7 * Math.sin(angle), y - r * 0.7 * Math.cos(angle), { color: INK, width: 5 }); dot(p, x, y, 4, INK); };
    for (const [x, y] of sats) {
      for (const s of [-1, 1]) p.rect(x + s * 62 - 24, y - 18, 48, 36, { r: 4, fill: BLUE, color: WHITE, width: 3 });
      p.line(x - 38, y, x + 38, y, { color: WHITE, width: 5 });
      clock(x, y, lerp(28, 38, m), t * lerp(1, 1.4, m) + 1.2 * m); // far stronger than in truth, so that the eye can see it
    }
    const feet = lerp(400, 276, m); // "you are here", first on the map and then on the Earth
    p.ellipse(land.x, feet, 30, 9, { fill: "#e0434b" });
    human(p, land.x, feet, lerp(24, 19, m), { t, look: { x: 300, y: 75 } });
    fade(p, m, q => { const y = land.y + 30; q.circle(land.x, y, 40, { fill: WHITE, color: ORANGE, width: 5 }); q.line(land.x, y, land.x + 28 * Math.sin(t), y - 28 * Math.cos(t), { color: INK, width: 5 }); q.circle(land.x, y, 4, { fill: INK }); });
  },
  game(p, t, m) {
    sky(p, m, NIGHT, "#cfe8ff");
    fade(p, 1, q => { for (let x = 30; x <= 570; x += 60) q.line(x, 30, x, 390, { color: mix("#2c3a66", "#a9c8e8", m), width: 2 }); for (let y = 30; y <= 390; y += 60) q.line(30, y, 570, y, { color: mix("#2c3a66", "#a9c8e8", m), width: 2 }); });
    const step = Math.floor(t * 2 + 3) % 8, at = i => [75 + i * 64, 270 - 190 * Math.sin(Math.PI * (i + 0.5) / 8)];
    // in the game the human jumps step by step; in the world a cloud moves step by step and the human crosses the bridge
    const cloud = ([x, y], alpha) => fade(p, alpha * m, q => { q.rect(x - 42, y - 15, 84, 46, { r: 23, fill: WHITE }); q.circle(x - 10, y - 10, 24, { fill: WHITE }); q.circle(x + 16, y - 4, 19, { fill: WHITE }); });
    for (let i = 0; i < 8; i++) if (i !== step) { cloud(at(i), 0.22); fade(p, 0.22 * (1 - m), q => human(q, at(i)[0], at(i)[1] + 36, 18, { t })); }
    cloud(at(step), 1);
    p.rect(0, 470, W, 50, { fill: mix("#28355c", "#5b9bff", m) });
    fade(p, m, q => {
      for (let i = 0; i < 8; i++) { const x = 44 + i * 64; q.path([[x, 418], [x + 32, 370], [x + 64, 418]], { color: "#8a4b2d", width: 8 }); if (i < 7) q.line(x + 32, 370, x + 96, 370, { color: "#8a4b2d", width: 8 }); }
      for (const x of [44, 556]) q.rect(x - 20, 430, 40, 74, { fill: "#8f99a8" });
    });
    for (let i = 0; i < 8; i++) morph(p, m, [76 + i * 64, i % 3 === 2 ? 415 : 445, 60, 50, 4, GREEN], [76 + i * 64, 428, 62, 22, 4, "#a8603a"], { color: mix(WHITE, "#5a2f1a", m), width: 3 });
    p.circle(76 + step * 64, lerp(step % 3 === 2 ? 415 : 445, 428, m), 9, { fill: YELLOW, color: INK, width: 2 }); // the piece being worked out now
    const [x, y] = at(step);
    human(p, lerp(x, 76 + step * 64, m), lerp(y + 36, 418, m), 18, { t, mood: "silly" });
  },
};

// m runs from 0 (the internet) to 1 (the world). The same t and m give the same picture.
export function drawBridge(p, t, id, m) {
  if (!Object.hasOwn(DRAW, id)) throw new Error(`no picture for the bridge "${id}"`);
  DRAW[id](p, t, ease(clamp(m)));
}
