// Endless challenges with exact answers. Pure functions: no page, no storage, no clock. The same rnd sequence gives the same challenge.
//   make(kind, level, rnd, lang) -> { id, kind, level, ask, hint, why, answer }      right(challenge, given) -> true or false
// A screen must draw answer.points as the table (type "formula") and answer.options as buttons (type "choice").
// For "knobs", right() takes the five steps or the five factors of the knobs.
import { HOME, KNOBS, world } from "./physics.js";
import { ALPHABET, born, factors, machine } from "./codes.js";
import { parse } from "./formula.js";

const LINE_NM = world(HOME).line; // the red line of hydrogen in our universe
const NAMES = { pl: ["Ala", "Olek", "Zosia", "Kuba", "Lena", "Franek"], en: ["Mia", "Leo", "Zoe", "Max", "Ada", "Ben"] };
const PLANETS = ["Bim", "Zet", "Oro", "Kali", "Nux", "Tor"];

const plural = (n, one, few, many) => n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? few : many;
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const clampLevel = level => Math.min(10, Math.max(1, Math.round(level) || 1));

function dice(seed) { // mulberry32: any rnd, even a constant one, gives a stream in which every retry loop ends
  let a = seed >>> 0;
  const next = () => {
    a = a + 0x6d2b79f5 >>> 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const int = (low, high) => low + Math.floor(next() * (high - low + 1));
  const one = list => list[int(0, list.length - 1)];
  const shuffle = list => { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = int(0, i); [out[i], out[j]] = [out[j], out[i]]; } return out; };
  return { int, one, shuffle };
}

const number = (value, unit = "") => ({ type: "number", value, unit });
const word = value => ({ type: "word", value });
const choice = (r, correct, others) => { const options = r.shuffle([correct, ...others]); return { type: "choice", options, value: options.indexOf(correct) }; };

// ---------------------------------------------------------------- one function for each kind: (level, random helpers, translate, lang)
function jump(level, r, t, lang) {
  const name = r.one(NAMES[lang]);
  const why = t("Na Księżycu ciążenie jest około 6 razy słabsze. Dlatego astronauci skakali tam lekko.", "Gravity on the Moon is about 6 times weaker. So astronauts hopped lightly there.");
  if (level >= 9) {
    let a, b;
    do { a = 5 * r.int(2, level === 9 ? 30 : 50); b = 5 * r.int(2, level === 9 ? 30 : 50); } while (a === b);
    const part = r.int(level === 9 ? 2 : 4, level === 9 ? 6 : 12), h = b / gcd(a, b) * part;
    return { why, answer: number(a / gcd(a, b) * part, "cm"),
      ask: t(`Na planecie Bim ciążenie to ${a}% ziemskiego. Na planecie Bam to ${b}%. ${name} skacze na Bim na ${h} cm. Jak wysoko skoczy na Bam?`,
        `Gravity on planet Bim is ${a}% of ours. On planet Bam it is ${b}%. ${name} jumps ${h} cm high on Bim. How high is the jump on Bam?`),
      hint: t("Słabsze ciążenie daje wyższy skok. Policz najpierw skok na Ziemi.", "Weaker gravity gives a higher jump. First find the jump on Earth.") };
  }
  if (level >= 6) {
    const q = r.int(level === 6 ? 3 : 5, level === 6 ? 5 : 9);
    let p; do p = r.int(2, q - 1); while (gcd(p, q) !== 1);
    const h = p * r.int(2, level * 2);
    return { why, answer: number(h / p * q, "cm"),
      ask: t(`${name} skacze na Ziemi na ${h} cm. Na planecie ciążenie to ${p}/${q} ziemskiego. Jak wysoko tam skoczy?`,
        `${name} jumps ${h} cm high on Earth. Gravity on a planet is ${p}/${q} of ours. How high is the jump there?`),
      hint: t("Słabsze ciążenie daje wyższy skok. Odwróć ułamek i pomnóż.", "Weaker gravity gives a higher jump. Flip the fraction and multiply.") };
  }
  const stronger = level >= 4 && r.int(0, 1) === 1, n = r.int(2, [2, 3, 4, 5, 6][level - 1]);
  const small = stronger ? r.int(3, 6 * level) : 0, h = stronger ? small * n : 5 * r.int(2, 4 + 2 * level);
  return { why, answer: number(stronger ? small : h * n, "cm"),
    ask: t(`${name} skacze na Ziemi na ${h} cm. Na planecie ciążenie jest ${n} razy ${stronger ? "mocniejsze" : "słabsze"}. Jak wysoko tam skoczy?`,
      `${name} jumps ${h} cm high on Earth. Gravity on a planet is ${n} times ${stronger ? "stronger" : "weaker"}. How high is the jump there?`),
    hint: t("Słabsze ciążenie daje wyższy skok, mocniejsze niższy.", "Weaker gravity means a higher jump, stronger means a lower one.") };
}

const COLOURS = [["fioletowo", "violet", 380, 440], ["niebiesko", "blue", 440, 490], ["zielono", "green", 500, 565], ["żółto", "yellow", 570, 590], ["pomarańczowo", "orange", 590, 625]];
const PLACES = [["nad kinem", "above the cinema"], ["w bibliotece", "in the library"], ["w szkole", "at school"], ["na dworcu", "at the station"], ["w oknie piekarni", "in the bakery window"]];
const knobs = (steps, test) => ({ type: "knobs", steps, solved: (k, w) => !w.relativistic && test(w) }); // an atom must exist
const onlyM = total => KNOBS.map(name => name === "m" ? -total : 0); // the electron mass alone moves the line and the atom

function neon(level, r, t) {
  const [placePl, placeEn] = r.one(PLACES);
  const why = t("Kolor lampy wynika ze stałych przyrody. Po kolorach światła astronomowie poznają gwiazdy.", "The colour of a lamp comes from the constants of nature. Astronomers read stars by their colours.");
  const hint = t("Większa masa elektronu daje krótszą falę.", "A heavier electron gives a shorter wave.");
  const pickStep = (low, high) => { // a step of the electron mass whose wave falls well inside the band
    const all = [];
    for (let n = -30; n <= 10; n++) { const nm = LINE_NM * 10 ** (n / 100); if (nm >= low && nm <= high) all.push(n); }
    return r.one(all);
  };
  if (level <= 3) {
    const [pl, en, low, high] = r.one(COLOURS.slice(0, level + 2));
    return { why, hint, answer: knobs(onlyM(pickStep(low, high)), w => w.line >= low && w.line <= high),
      ask: t(`Pokręć tak, żeby lampa ${placePl} świeciła na ${pl}.`, `Turn the knobs until the lamp ${placeEn} glows ${en}.`) };
  }
  const half = level <= 5 ? 20 : level <= 6 ? 12 : level <= 8 ? 8 : 3;
  const n = r.int(-23, level <= 8 ? -4 : -1), // only visible light: the page shows no number for the rest
     middle = Math.round(LINE_NM * 10 ** (n / 100)), low = middle - half, high = middle + half;
  return { why, hint, answer: knobs(onlyM(n), w => w.line >= low && w.line <= high),
    ask: t(`Ustaw lampę ${placePl} na falę od ${low} do ${high} nm.`, `Lamp ${placeEn}: set a wave from ${low} to ${high} nm.`) };
}

function atomsize(level, r, t, lang) {
  const name = r.one(NAMES[lang]), smaller = r.int(0, 1) === 1;
  const why = t("Rozmiar atomu zależy od trzech stałych przyrody. Z atomów jesteś także Ty.", "Three constants of nature set the size of an atom. You are made of atoms too.");
  const hint = t("Cięższy elektron daje mniejszy atom.", "A heavier electron makes a smaller atom.");
  const f = r.one([[2, 3, 4, 5], [6, 8, 10, 12], [20, 30, 50, 100], [2, 3, 4, 5], [6, 7, 8, 9], [10, 20, 25, 40], [12, 15, 16, 18], [30, 60, 75, 80], [125, 150, 250, 400], [120, 160, 320, 640]][level - 1]);
  const target = smaller ? 1 / f : f;
  if (level <= 3) {
    const total = (smaller ? Math.floor : Math.ceil)(100 * Math.log10(target) + (smaller ? -0.5 : 0.5));
    return { why, hint, answer: knobs(onlyM(total), smaller ? w => w.atom <= target * (1 + 1e-9) : w => w.atom >= target * (1 - 1e-9)), // exactly f times counts
      ask: t(`${name} chce atom co najmniej ${f} razy ${smaller ? "mniejszy" : "większy"} niż nasz. Ustaw pokrętła.`,
        `${name} wants an atom at least ${f} times ${smaller ? "smaller" : "bigger"} than ours. Set the knobs.`) };
  }
  return { why, hint, answer: knobs(onlyM(Math.round(100 * Math.log10(target))), w => Math.abs(w.atom / target - 1) <= 0.03),
    ask: t(`${name} chce atom dokładnie ${f} razy ${smaller ? "mniejszy" : "większy"} niż nasz. Wystarczy dokładność do 3%.`,
      `${name} wants an atom exactly ${f} times ${smaller ? "smaller" : "bigger"} than ours. Within 3% is enough.`) };
}

// Invented towns for short cables; real cities with the rounded straight distance from Warsaw for the long ones.
const TOWNS = ["Bajtowo", "Kabelkowo", "Pikselin", "Routerów", "Serwerki", "Modemice"];
const CITIES = [["Berlina", "Berlin", 500], ["Londynu", "London", 1400], ["Madrytu", "Madrid", 2300], ["Kairu", "Cairo", 2600], ["Rejkiawiku", "Reykjavik", 2800],
  ["Delhi", "Delhi", 5300], ["Nowego Jorku", "New York", 6900], ["Tokio", "Tokyo", 8600], ["Sydney", "Sydney", 15600]];
function signal(level, r, t, lang) {
  const why = t("Światło w szkle biegnie około 200000 km na sekundę. Dlatego serwery gier stoją blisko graczy.", "Light in glass flies about 200000 km each second. So game servers stand close to players.");
  const speed = t("Sygnał w światłowodzie robi 200 km w 1 milisekundę.", "A signal in glass fibre flies 200 km in 1 millisecond.");
  if (level <= 4) {
    const town = r.one(TOWNS), km = level <= 2 ? 200 * r.int(1, level === 1 ? 5 : 10) : level === 3 ? 200 * r.int(11, 40) : 100 * r.int(21, 99);
    return { why, answer: number(km / 200, "ms"),
      ask: `${speed} ${t(`Do miasta ${town} biegnie kabel długości ${km} km. Ile milisekund leci sygnał?`, `A cable of ${km} km runs to the town ${town}. How many milliseconds does the signal fly?`)}`,
      hint: t("Sprawdź, ile razy 200 km mieści się w kablu.", "See how many times 200 km fits into the cable.") };
  }
  const [toPl, toEn, km] = r.one(CITIES), name = r.one(NAMES[lang]);
  const cable = t(`Przyjmij kabel z Warszawy do ${toPl}: ${km} km.`, `Imagine a cable from Warsaw to ${toEn}: ${km} km.`);
  const hint = t("Policz drogę w 1 stronę. Potem pomyśl o powrocie.", "Find the time one way. Then think about the way back.");
  if (level <= 6) {
    const back = level === 6;
    return { why, hint, answer: number(km / (back ? 100 : 200), "ms"),
      ask: `${speed} ${cable} ${back ? t(`${name} czeka na drogę tam i z powrotem. Ile to milisekund?`, `${name} waits for the trip there and back. How many milliseconds is that?`)
        : t(`${name} wysyła sygnał. Ile milisekund leci w 1 stronę?`, `${name} sends a signal. How many milliseconds one way?`)}` };
  }
  if (level <= 8) {
    const think = r.int(3, level === 7 ? 20 : 95);
    return { why, hint, answer: number(km / 100 + think, "ms"),
      ask: `${speed} ${cable} ${t(`Serwer myśli ${think} ms, potem odpowiada. Ile milisekund ${name} czeka na odpowiedź?`, `The server thinks for ${think} ms, then answers. How many milliseconds does ${name} wait?`)}` };
  }
  const seconds = level === 9 ? r.int(1, 3) : r.int(4, 60);
  return { why, hint, answer: number(Math.floor(seconds * 1000 / (km / 100))),
    ask: `${speed} ${cable} ${t(`${name} wysyła piłeczkę danych tam i z powrotem. Ile pełnych kursów zrobi w ${seconds} s?`, `${name} bounces a data ball there and back. How many full trips fit in ${seconds} s?`)}` };
}

const FILMS = [["z kotem", "of a cat"], ["z psem na desce", "of a surfing dog"], ["o kosmosie", "about space"], ["z tańczącym robotem", "of a dancing robot"]];
function share(level, r, t, lang) {
  const name = r.one(NAMES[lang]), [filmPl, filmEn] = r.one(FILMS);
  const why = t("Tak rozchodzą się filmiki w internecie. Dlatego warto sprawdzić film, zanim go prześlesz.", "This is how videos spread on the internet. So check a video before you pass it on.");
  const f = r.int(level <= 2 ? 2 : level <= 6 ? 2 : 3, [2, 3, 3, 4, 3, 4, 4, 5, 5, 6][level - 1]);
  const start = `${t(`${name} pokazuje film ${filmPl} ${f} osobom.`, `${name} shows a video ${filmEn} to ${f} people.`)} ${t(`Potem każdy nowy widz pokazuje go ${f} kolejnym osobom.`, `Then each new viewer shows it to ${f} more people.`)}`;
  const total = s => { let sum = 0; for (let i = 1; i <= s; i++) sum += f ** i; return sum; };
  if (level <= 4) {
    const step = level === 1 ? r.int(2, 3) : r.int(level === 2 ? 2 : 3, level === 2 ? 3 : 4);
    return { why, answer: number(f ** step), ask: `${start} ${t(`Ile nowych osób zobaczy go w kroku numer ${step}?`, `How many new people see it in step number ${step}?`)}`,
      hint: t(`Krok numer 1 to ${f} ${plural(f, "osoba", "osoby", "osób")}. Każdy krok mnoży przez ${f}.`, `Step number 1 is ${f} people. Each step multiplies by ${f}.`) };
  }
  if (level <= 8) {
    const step = level <= 6 ? r.int(3, 4) : r.int(4, 5);
    return { why, answer: number(total(step)), ask: `${start} ${t(`Ile osób razem zobaczy film w ${step} krokach?`, `How many people in total see it in ${step} steps?`)}`,
      hint: t("Policz każdy krok osobno i dodaj.", "Count each step on its own, then add them.") };
  }
  const step = r.int(level === 9 ? 4 : 5, level === 9 ? 6 : 8), limit = total(step - 1) + r.int(1, f ** step - 1);
  return { why, answer: number(step), ask: `${start} ${t(`W którym kroku widzów będzie razem więcej niż ${limit}?`, `In which step will there be more than ${limit} viewers?`)}`,
    hint: t("Dodawaj kolejne kroki i sprawdzaj sumę.", "Add step after step and watch the sum.") };
}

const WORDS = { // the same places in both languages, Polish words without the special letters
  pl: [["KOT", "DOM", "LAS", "SOK", "NOS", "BUT", "MAK", "SER"], ["RYBA", "MAPA", "KOZA", "ROBOT", "FOKA", "LAMPA", "ZEBRA", "SOWA"], ["KOMETA", "RAKIETA", "KOSMOS", "GALAKTYKA", "TELESKOP", "DELFIN", "MIKROSKOP", "INTERNET"]],
  en: [["CAT", "SUN", "MAP", "BEE", "FOX", "OWL", "CUP", "HAT"], ["FISH", "MOON", "STAR", "ROBOT", "TREE", "CLOUD", "ZEBRA", "FROG"], ["COMET", "ROCKET", "GALAXY", "TELESCOPE", "DOLPHIN", "MAGNET", "SATELLITE", "INTERNET"]],
};
const shiftBy = (text, k) => [...text].map(c => ALPHABET.en[(ALPHABET.en.indexOf(c) + k + 26) % 26]).join("");
function caesar(level, r, t, lang) {
  const plain = r.one(WORDS[lang][level <= 2 ? 0 : level <= 5 ? 1 : 2]);
  const k = r.int(...[[1, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 7], [5, 9], [8, 12], [7, 18], [13, 25]][level - 1]), secret = shiftBy(plain, k);
  const why = t("Tak szyfrował listy Juliusz Cezar. Internet używa teraz dużo mocniejszych szyfrów.", "Julius Caesar hid his letters this way. Today the internet uses far stronger ciphers.");
  const abc = t("Alfabet to 26 liter od A do Z.", "The alphabet has 26 letters, A to Z.");
  if (level === 5 || level === 8) return { why, answer: word(secret), ask: `${abc} ${t(`Zaszyfruj słowo ${plain}. Przesuń każdą literę o ${k} ${plural(k, "miejsce", "miejsca", "miejsc")} dalej.`, `Hide the word ${plain}. Move each letter ${k} places forward.`)}`,
    hint: t("Po literze Z wracasz do A.", "After the letter Z you go back to A.") };
  if (level >= 9) return { why, answer: word(plain), ask: `${abc} ${t(`Szyfr Cezara dał napis ${secret}. Pierwsza litera słowa to ${plain[0]}. Jakie to słowo?`, `A Caesar cipher made ${secret}. The word starts with ${plain[0]}. What is the word?`)}`,
    hint: t("Najpierw policz przesunięcie z pierwszej litery.", "First find the shift from the first letter.") };
  return { why, answer: word(plain), ask: `${abc} ${t(`Każda litera słowa poszła o ${k} ${plural(k, "miejsce", "miejsca", "miejsc")} dalej. Wyszło ${secret}. Jakie to słowo?`, `Each letter of a word moved ${k} ${k === 1 ? "place" : "places"} forward. It became ${secret}. What is the word?`)}`,
    hint: t("Cofnij każdą literę. Przed A stoi znowu Z.", "Move each letter back. Before A comes Z again.") };
}

function machinery(level, r, t) {
  const why = t("Tak komputer w grze udaje losowanie. Kto zna regułę, zna następną liczbę.", "This is how a computer game fakes chance. Whoever knows the rule knows the next number.");
  if (level <= 3) {
    const m = level === 3 ? r.int(12, 20) : 10, c = r.int(level === 1 ? 1 : 2, [4, 7, 11][level - 1]), x = r.int(0, m - 1);
    return { why, answer: number(Math.round(machine(1, c, x, 1, m)[0] * (m - 1))),
      ask: t(`Maszynka dodaje ${c} do swojej liczby. Po ${m - 1} liczy znów od 0. Teraz pokazuje ${x}. Co pokaże potem?`,
        `A machine adds ${c} to its number. After ${m - 1} it starts again from 0. It shows ${x} now. What comes next?`),
      hint: t("Licz po 1 jak na tarczy w kółko.", "Count one by one around a circle.") };
  }
  const a = r.int(level <= 5 ? 2 : 3, [0, 0, 0, 2, 3, 5, 7, 9, 12, 15][level - 1]), c = r.int(1, level + 5);
  const m = level === 4 ? 10 : r.int(...[[11, 15], [13, 23], [17, 31], [23, 47], [31, 59], [53, 101]][level - 5]);
  const x = r.int(1, m - 1), n = level <= 6 ? 1 : level <= 8 ? 2 : r.int(3, level - 6);
  return { why, answer: number(Math.round(machine(a, c, x, n, m).at(-1) * (m - 1))),
    ask: t(`Maszynka mnoży liczbę przez ${a} i dodaje ${c}. Zostawia resztę z dzielenia przez ${m}. Teraz ma ${x}. Co pokaże po ${n} ${n === 1 ? "ruchu" : "ruchach"}?`,
      `A machine multiplies its number by ${a} and adds ${c}. It keeps the remainder after dividing by ${m}. It holds ${x} now. What does it show after ${n} ${n === 1 ? "move" : "moves"}?`),
    hint: t("Rób 1 ruch po kolei. Reszta to to, co zostaje.", "Do one move at a time. The remainder is what is left.") };
}

function rule(level, r, t, lang) {
  const name = r.one(NAMES[lang]);
  let a = 0, b = 1, c = 0; // y = a x^2 + b x + c
  if (level === 1) c = r.int(1, 9);
  else if (level === 2) c = -r.int(1, 9);
  else if (level === 3) b = r.int(2, 6);
  else if (level === 4) [b, c] = [r.int(2, 3), r.int(1, 5)];
  else if (level === 5) [b, c] = [r.int(2, 7), r.int(-6, 9) || 10];
  else if (level === 6) [b, c] = [-r.int(2, 6), r.int(40, 70)];
  else if (level === 7) [a, b, c] = [1, 0, r.int(-5, 9)];
  else if (level === 8) [a, b, c] = [r.int(2, 4), 0, r.int(-9, 9)];
  else if (level === 9) [a, b, c] = [1, r.int(-6, 6) || 7, r.int(-9, 9)];
  else [a, b, c] = [r.int(2, 4), r.int(-7, 7) || 8, r.int(-15, 15)];
  const first = level === 2 ? r.int(10, 20) : r.int(0, 4), gap = level >= 5 ? r.int(1, 2) : 1;
  const points = Array.from({ length: level <= 3 ? 4 : 5 }, (_, i) => { const x = first + i * gap; return [x, a * x * x + b * x + c]; });
  return { answer: { type: "formula", points },
    why: t("Tak naukowcy szukają reguły w pomiarach. Potem sprawdzają ją na nowych liczbach.", "Scientists look for rules in measurements like this. Then they test them on new numbers."),
    ask: t(`${name} ma maszynę, która zmienia x w y. Wpisz jej regułę.`, `${name} has a machine that turns x into y. Type its rule.`),
    hint: a ? t("Spróbuj x razy x. Potem popraw resztę.", "Try x times x. Then fix what is left.") : t("Zobacz, o ile rośnie albo maleje y.", "Look at how much y goes up or down.") };
}

function kepler(level, r, t, lang) {
  const name = r.one(NAMES[lang]), why = t("Tę regułę odkrył Johannes Kepler. Astronomowie nadal liczą nią lata planet.", "Johannes Kepler found this rule. Astronomers still use it for the years of planets.");
  const law = t("Reguła Keplera: T × T = a × a × a.", "Kepler's rule: T × T = a × a × a."), unit = t("Tu a to odległość od Słońca, a T to lata.", "Here a is the distance from the Sun, T is years.");
  if (level <= 2) {
    const names = r.shuffle(PLANETS).slice(0, 4), far = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), longest = level === 1;
    const best = names[far.indexOf(longest ? Math.max(...far) : Math.min(...far))];
    return { why, answer: choice(r, best, names.filter(p => p !== best)),
      ask: `${t("Planeta dalej od gwiazdy ma dłuższy rok.", "A planet farther from its star has a longer year.")} ${names.map((p, i) => t(`${p} jest ${far[i]} ${plural(far[i], "krok", "kroki", "kroków")} od niej.`, `${p} is ${far[i]} ${far[i] === 1 ? "step" : "steps"} away.`)).join(" ")} ${t(`Która ma ${longest ? "najdłuższy" : "najkrótszy"} rok?`, `Which one has the ${longest ? "longest" : "shortest"} year?`)}`,
      hint: t("Porównaj, jak daleko są planety.", "Compare how far the planets are.") };
  }
  const planet = r.one(PLANETS);
  if (level <= 4) {
    const year = r.int(level === 3 ? 2 : 6, level === 3 ? 5 : 15), laps = r.int(2, level === 3 ? 5 : 9);
    return { why, answer: number(laps),
      ask: t(`Rok planety ${planet} trwa ${year} ${plural(year, "ziemski rok", "ziemskie lata", "ziemskich lat")}. ${name} patrzy na nią przez ${year * laps} ${plural(year * laps, "rok", "lata", "lat")}. Ile razy planeta okrąży gwiazdę?`,
        `A year on planet ${planet} lasts ${year} Earth years. ${name} watches it for ${year * laps} years. How many times does it circle its star?`),
      hint: t("Sprawdź, ile lat planety mieści się w tym czasie.", "See how many planet years fit into that time.") };
  }
  if (level <= 7) {
    const a = r.one(level === 5 ? [4, 9] : level === 6 ? [4, 9, 16] : [16, 25, 36, 49]);
    return { why, answer: number(Math.round(a * Math.sqrt(a))),
      ask: `${law} ${unit} ${t(`${name} bada planetę ${planet}: a = ${a}. Ile wynosi T?`, `${name} studies planet ${planet}: a = ${a}. What is T?`)}`,
      hint: t("Policz a × a × a. Potem znajdź pierwiastek.", "Work out a × a × a. Then take the square root.") };
  }
  if (level === 8) {
    const root = r.int(2, 9), years = root ** 3;
    return { why, answer: number(root * root),
      ask: `${law} ${unit} ${t(`Planeta ${planet} obiega Słońce w T = ${years} ${plural(years, "rok", "lata", "lat")}. ${name} pyta: ile wynosi a?`, `Planet ${planet} circles the Sun in T = ${years} years. ${name} asks: what is a?`)}`,
      hint: t("Policz T × T. Potem szukaj a × a × a.", "Work out T × T. Then look for a × a × a.") };
  }
  const [x, y] = r.shuffle([2, 3, 4, 5, 6, 7]).slice(0, 2).sort((p, q) => p - q), tx = x ** 3, ty = y ** 3;
  const two = `${law} ${unit} ${t(`${name} bada 2 planety: a = ${x * x} i a = ${y * y}.`, `${name} studies 2 planets: a = ${x * x} and a = ${y * y}.`)}`;
  if (level === 9) return { why, answer: number(ty - tx), ask: `${two} ${t("O ile lat dłuższy jest rok dalszej planety?", "How many years longer is the year of the farther one?")}`,
    hint: t("Policz rok każdej planety osobno.", "Find the year of each planet on its own.") };
  return { why, answer: number(tx * ty / gcd(tx, ty)), ask: `${two} ${t("Startują razem. Po ilu latach znów razem wrócą na start?", "They start together. After how many years are both back again?")}`,
    hint: t("Szukaj najmniejszej wspólnej wielokrotności obu lat.", "Look for the least common multiple of both years.") };
}

const GARDENS = [["W ogrodzie", "In a garden"], ["W szklarni", "In a greenhouse"], ["W parku", "In a park"], ["Na działce", "On a farm"]];
function pipes(level, r, t) {
  const [placePl, placeEn] = r.one(GARDENS);
  const why = t("Woda nie znika, tylko się dzieli. Tak samo dzieli się prąd i ruch w sieci.", "Water does not vanish, it only splits. Electric current and network traffic split the same way.");
  const hint = t("Suma wody za rozgałęzieniem równa się wodzie przed nim.", "What flows out equals what flows in.");
  const inflow = f => t(`${placePl} do rury wpływa ${f} ${plural(f, "litr", "litry", "litrów")} wody.`, `${placeEn}, a pipe gets ${f} litres of water.`);
  if (level <= 2) {
    const p = r.int(2, level === 1 ? 3 : 5), each = r.int(2, level === 1 ? 9 : 20);
    return { why, hint, answer: number(each, "l"), ask: `${inflow(p * each)} ${t(`Rura dzieli ją po równo na ${p} ${plural(p, "rurę", "rury", "rur")}. Ile litrów płynie jedną z nich?`, `It splits it equally into ${p} pipes. How many litres go through one?`)}` };
  }
  if (level <= 4) {
    const p = r.int(2, level + 1), q = r.int(2, level + 1), each = r.int(2, level * 3);
    return { why, hint, answer: number(each, "l"), ask: `${inflow(p * q * each)} ${t(`Dzieli się po równo na ${p} ${plural(p, "rurę", "rury", "rur")}. Jedna z nich dzieli się znów na ${q}. Ile litrów płynie najmniejszą rurą?`, `It splits equally into ${p} pipes. One of them splits again into ${q}. How many litres go through a smallest pipe?`)}` };
  }
  if (level <= 8) {
    const n = r.int(2, level - 1), left = r.int(0, 1) === 0, q = level >= 7 ? r.int(2, 5) : 1, right = q * r.int(2, level * 3), f = (n + 1) * right;
    const split = t(`Lewa rura bierze ${n} razy więcej wody niż prawa.`, `The left pipe takes ${n} times more than the right one.`);
    if (level <= 6) return { why, hint, answer: number(left ? n * right : right, "l"), ask: `${inflow(f)} ${split} ${left ? t("Ile litrów płynie lewą rurą?", "How many litres go left?") : t("Ile litrów płynie prawą rurą?", "How many litres go right?")}` };
    return { why, hint, answer: number(n * right / q, "l"), ask: `${inflow(f)} ${split} ${t(`Lewa rura dzieli się po równo na ${q} ${plural(q, "rurę", "rury", "rur")}. Ile litrów płynie jedną z tych małych?`, `The left pipe splits equally into ${q} pipes. How many litres go through one of these?`)}` };
  }
  const parts = r.shuffle([2, 3, 4, 5, 7]).slice(0, 3), q = r.int(2, level - 4), unit = q * r.int(2, level * 2), sum = parts[0] + parts[1] + parts[2], which = r.int(0, 2);
  const pipe = [["pierwszej", "first"], ["drugiej", "second"], ["trzeciej", "third"]][which];
  return { why, hint, answer: number(parts[which] * unit / q, "l"),
    ask: `${inflow(sum * unit)} ${t(`Trzy rury dzielą ją w stosunku ${parts.join(" do ")}.`, `Three pipes share it in the ratio ${parts.join(" to ")}.`)} ${t(`Woda z ${pipe[0]} rury dzieli się po równo na ${q}. Ile litrów płynie jedną małą rurą?`, `The ${pipe[1]} pipe splits equally into ${q}. How many litres go through one small pipe?`)}` };
}

function mix(level, r, t, lang) {
  const name = r.one(NAMES[lang]);
  const why = t("Ciepło przechodzi z ciepłej wody do zimnej. Tak samo mieszasz wodę w kranie.", "Heat moves from warm water to cold water. Your tap mixes water the same way.");
  const calm = t("Ciepło nie ucieka z naczynia.", "No heat leaves the pot.");
  if (level <= 2) {
    const step = level === 1 ? 10 : 2, low = level === 1 ? r.int(1, 3) * 10 : r.int(5, 20) * 2;
    const high = low + 2 * step * r.int(1, level === 1 ? (50 - low) / 20 | 0 || 1 : 12);
    return { why, answer: number((low + high) / 2, "°C"),
      ask: `${calm} ${t(`${name} wlewa 1 kubek wody ${low}°C i 1 kubek ${high}°C. Jaka będzie temperatura?`, `${name} pours 1 cup at ${low}°C and 1 cup at ${high}°C. What is the temperature?`)}`,
      hint: t("Po równo wody: wynik leży dokładnie w połowie.", "Equal cups: the result sits right in the middle.") };
  }
  const hint = t("Więcej wody mocniej ciągnie temperaturę w swoją stronę.", "More water pulls the temperature its own way.");
  if (level <= 6) {
    const a = r.int(level <= 4 ? 2 : 3, level), b = level <= 4 ? 1 : r.int(2, level);
    const d = r.int(2, Math.max(2, 70 / (a + b) | 0)), low = r.int(5, 15), T = low + b * d, high = T + a * d;
    return { why, hint, answer: number(T, "°C"), ask: `${calm} ${t(`${name} miesza ${a} l wody ${low}°C i ${b} l wody ${high}°C. Jaka będzie temperatura?`, `${name} mixes ${a} l at ${low}°C with ${b} l at ${high}°C. What is the temperature?`)}` };
  }
  if (level <= 8) {
    let m, t1, t2, t3, T;
    do {
      m = [r.int(1, level - 3), r.int(1, level - 3), r.int(1, level - 3)];
      [t1, t2, T] = [r.int(5, 40), r.int(30, 80), r.int(20, 60)];
      t3 = (T * (m[0] + m[1] + m[2]) - m[0] * t1 - m[1] * t2) / m[2];
    } while (!Number.isInteger(t3) || t3 < 5 || t3 > 90);
    const pots = [t1, t2, t3].map((temp, i) => `${t(["Pierwsza", "Druga", "Trzecia"][i], ["First", "Second", "Third"][i])}: ${m[i]} l, ${temp}°C.`).join(" ");
    return { why, hint, answer: number(T, "°C"), ask: `${calm} ${t(`${name} miesza trzy porcje wody.`, `${name} mixes three lots of water.`)} ${pots} ${t("Jaka będzie temperatura?", "What is the temperature?")}` };
  }
  const e = r.int(2, level === 9 ? 9 : 15) * 2, d = r.int(2, level === 9 ? 9 : 15) * 2, k = r.int(1, level - 7), T = r.int(35, 55), a = e * k / 2, x = d * k / 2;
  return { why, hint: t("Ile ciepła odda gorąca, tyle weźmie zimna.", "The cold water takes what the hot water gives."), answer: number(x, "l"),
    ask: `${calm} ${t(`${name} ma ${a} l wody ${T - d}°C. Ile litrów wody ${T + e}°C dolać, żeby mieć ${T}°C?`, `${name} has ${a} l of water at ${T - d}°C. How many litres at ${T + e}°C give ${T}°C?`)}` };
}

function chance(level, r, t, lang) {
  const name = r.one(NAMES[lang]);
  const why = t("Szansa to dobre wyniki wśród wszystkich wyników. Tak liczy się szanse w grach planszowych.", "A chance is the good results among all results. Board games are built on such counting.");
  const hint = t("Wypisz wszystkie wyniki i zaznacz pasujące.", "List every result and mark the ones that fit.");
  if (level <= 3) {
    const s = r.one([6, 8, 10, 12]), k = r.int(2, s - 1), die = t(`${name} ma kostkę o ${s} ściankach z liczbami od 1.`, `${name} has a die with ${s} faces, numbered from 1.`);
    if (level === 1) {
      const more = r.int(0, 1) === 0;
      return { why, hint, answer: number(more ? s - k : k - 1), ask: `${die} ${t(`Ile ścianek ma liczbę ${more ? "większą" : "mniejszą"} od ${k}?`, `How many faces show a number ${more ? "greater" : "smaller"} than ${k}?`)}` };
    }
    if (level === 2) {
      const even = r.int(0, 1) === 0, below = r.int(3, s);
      return { why, hint, answer: number(even ? Math.floor(below / 2) : Math.ceil(below / 2)), ask: `${die} ${t(`Ile ścianek ma liczbę ${even ? "parzystą" : "nieparzystą"} nie większą niż ${below}?`, `How many faces show an ${even ? "even" : "odd"} number up to ${below}?`)}` };
    }
    const d = r.int(2, 4), above = r.int(0, s - d - 1);
    return { why, hint, answer: number(Math.floor(s / d) - Math.floor(above / d)), ask: `${die} ${t(`Ile ścianek ma liczbę większą od ${above} i podzielną przez ${d}?`, `How many faces are greater than ${above} and divisible by ${d}?`)}` };
  }
  const fraction = (good, all) => {
    const near = new Set();
    while (near.size < 3) { const v = good + r.int(-5, 5); if (v !== good && v >= 0 && v <= all) near.add(v); }
    return choice(r, `${good}/${all}`, [...near].map(v => `${v}/${all}`));
  };
  const count = (faces, fits) => faces.reduce((list, s) => list.flatMap(x => Array.from({ length: s }, (_, i) => [...x, i + 1])), [[]]).filter(fits).length;
  const sum = x => x.reduce((p, q) => p + q, 0), product = x => x.reduce((p, q) => p * q, 1);
  let faces = [6, 6], good, question;
  if (level === 4) {
    faces = [r.one([6, 8, 10, 12])];
    const k = r.int(2, faces[0] - 1);
    good = count(faces, x => x[0] > k);
    question = t(`${name} rzuca kostką o ${faces[0]} ściankach. Jaka jest szansa na więcej niż ${k}?`, `${name} rolls a die with ${faces[0]} faces. What is the chance of more than ${k}?`);
  } else if (level <= 6 || level === 8) {
    if (level === 8) faces = r.shuffle([4, 6, 8, 10, 12]).slice(0, 2);
    const s = r.int(3, faces[0] + faces[1] - 1), atLeast = level === 6;
    good = count(faces, x => atLeast ? sum(x) >= s : sum(x) === s);
    const diceText = level === 8 ? t(`${name} rzuca kostkami o ${faces[0]} i ${faces[1]} ściankach.`, `${name} rolls dice with ${faces[0]} and ${faces[1]} faces.`) : t(`${name} rzuca 2 kostkami o 6 ściankach.`, `${name} rolls 2 dice with 6 faces.`);
    question = `${diceText} ${atLeast ? t(`Jaka jest szansa na sumę co najmniej ${s}?`, `What is the chance of a sum of at least ${s}?`) : t(`Jaka jest szansa na sumę równą ${s}?`, `What is the chance of a sum equal to ${s}?`)}`;
  } else if (level === 7) {
    faces = [r.one([6, 8]), r.one([6, 8])];
    const d = r.int(3, 6);
    good = count(faces, x => sum(x) % d === 0);
    question = `${t(`${name} rzuca kostkami o ${faces[0]} i ${faces[1]} ściankach.`, `${name} rolls dice with ${faces[0]} and ${faces[1]} faces.`)} ${t(`Jaka jest szansa na sumę podzielną przez ${d}?`, `What is the chance of a sum divisible by ${d}?`)}`;
  } else if (level === 9) {
    const s = r.int(4, 30);
    good = count(faces, x => product(x) >= s);
    question = t(`${name} rzuca 2 kostkami o 6 ściankach. Jaka jest szansa na iloczyn co najmniej ${s}?`, `${name} rolls 2 dice with 6 faces. What is the chance of a product of at least ${s}?`);
  } else {
    faces = [6, 6, 6];
    const s = r.int(5, 16);
    good = count(faces, x => sum(x) === s);
    question = t(`${name} rzuca 3 kostkami o 6 ściankach. Jaka jest szansa na sumę równą ${s}?`, `${name} rolls 3 dice with 6 faces. What is the chance of a sum equal to ${s}?`);
  }
  return { why, hint, answer: fraction(good, faces.reduce((p, q) => p * q, 1)), ask: question };
}

function pack(level, r, t) {
  const why = t("To kompresja: krócej, a nic nie ginie. Tak działały obrazki wysyłane faksem.", "This is compression: shorter, and every letter stays. Fax machines sent pictures this way.");
  const groups = r.int(...[[2, 2], [3, 3], [3, 4], [4, 4], [2, 3], [3, 4], [5, 6], [6, 7], [4, 5], [6, 7]][level - 1]);
  const top = [4, 4, 5, 6, 4, 5, 8, 9, 30, 99][level - 1];
  const list = [];
  while (list.length < groups) { const c = r.one([..."ABKOTXZ"]); if (c !== list.at(-1)?.[1]) list.push([r.int(level >= 9 ? 11 : 2, top), c]); }
  const raw = () => list.map(([n, c]) => c.repeat(n)).join(""), packed = list.map(([n, c]) => n + c).join("");
  const hint = t("Na przykład AAAA zapisujesz jako 4A.", "For example, AAAA becomes 4A.");
  if (level === 5 || level === 6) return { why, hint, answer: word(raw()), ask: t(`Rozpakuj napis ${packed}. Napisz wszystkie litery po kolei.`, `Unpack the text ${packed}. Write all the letters in order.`) };
  if (level >= 9) {
    const letters = list.reduce((s, [n]) => s + n, 0);
    return { why, hint: t("Policz litery przed i znaki po spakowaniu.", "Count the letters before and the signs after."), answer: number(letters - packed.length),
      ask: t(`Spakowany napis to ${packed}. Każda cyfra i litera to 1 znak. Ile znaków oszczędza pakowanie?`, `A packed text is ${packed}. Each digit and letter is 1 sign. How many signs does packing save?`) };
  }
  return { why, hint, answer: word(packed), ask: t(`Spakuj napis ${raw()}. Przed każdą literą napisz, ile razy stoi obok.`, `Pack the text ${raw()}. Before each letter write how many stand together.`) };
}

const THINGS = [["kasztan", "chestnut"], ["klocek", "block"], ["kamyk", "pebble"], ["guzik", "button"]];
const LETTERS = ["A", "B", "C", "D"];
// A note is [kind, target]: "in", "not", or "true" / "joke" about the note of another box, which is always about the place.
const holds = (notes, [kind, x], at) => kind === "in" ? at === x : kind === "not" ? at !== x : holds(notes, notes[x], at) === (kind === "true");
function boxes(level, r, t) {
  const [thingPl, thingEn] = r.one(THINGS), want = [4, 4, 0, 0, 1, 1, 2, 2, 1, 3][level - 1]; // how many notes are true
  let notes, places;
  do {
    notes = LETTERS.map(() => [level <= 2 ? "not" : level === 3 ? "in" : r.one(["in", "not"]), r.int(0, 3)]);
    if (level >= 9) for (const i of r.shuffle([0, 1, 2, 3]).slice(0, 2)) { // two notes speak about other notes
      const direct = [0, 1, 2, 3].filter(j => j !== i && (notes[j][0] === "in" || notes[j][0] === "not"));
      notes[i] = [r.one(["true", "joke"]), r.one(direct)];
    }
    places = [0, 1, 2, 3].filter(at => notes.filter(n => holds(notes, n, at)).length === want);
  } while (places.length !== 1 || new Set(notes.map(String)).size < (level <= 4 || want === 2 ? 3 : 4) // with 4 different notes, "2 true" never has one answer
    || notes.some(([kind, x]) => (kind === "true" || kind === "joke") && notes[x][0] !== "in" && notes[x][0] !== "not"));
  const say = ([kind, x]) => ({ in: t(`Jest w ${LETTERS[x]}.`, `It is in ${LETTERS[x]}.`), not: t(`Nie ma go w ${LETTERS[x]}.`, `It is not in ${LETTERS[x]}.`),
    true: t(`Napis na ${LETTERS[x]} mówi prawdę.`, `The note on ${LETTERS[x]} is true.`), joke: t(`Napis na ${LETTERS[x]} żartuje.`, `The note on ${LETTERS[x]} is a joke.`) })[kind];
  const ruleText = { 4: t("Wszystkie 4 napisy mówią prawdę.", "All 4 notes are true."), 0: t("Wszystkie 4 napisy żartują, czyli mówią nieprawdę.", "All 4 notes are jokes, so none is true."),
    1: t("Tylko 1 napis mówi prawdę, reszta żartuje.", "Only 1 note is true, the rest are jokes."), 2: t("Dokładnie 2 napisy mówią prawdę, 2 żartują.", "Exactly 2 notes are true, 2 are jokes."),
    3: t("Dokładnie 3 napisy mówią prawdę, 1 żartuje.", "Exactly 3 notes are true, 1 is a joke.") }[want];
  return { answer: { type: "choice", options: [...LETTERS], value: places[0] },
    why: t("Sprawdzasz każdą możliwość po kolei. Tak programista szuka przyczyny kłopotu w programie.", "You check every case one by one. Programmers find the cause of trouble this way."),
    hint: t("Załóż, że jest w A. Policz prawdziwe napisy.", "Suppose it is in A. Count the true notes."),
    ask: `${t(`${thingPl[0].toUpperCase() + thingPl.slice(1)} leży w 1 z pudełek A, B, C, D.`, `A ${thingEn} is in 1 of boxes A, B, C, D.`)} ${ruleText} ${notes.map((n, i) => `${LETTERS[i]}: „${say(n)}”`).join(" ")} ${t("Gdzie on jest?", "Where is it?")}` };
}

function route(level, r, t, lang) {
  const name = r.one(NAMES[lang]), n = [4, 4, 4, 4, 5, 5, 6, 6, 7, 7][level - 1], top = 3 + level * 2, edges = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const gap = j - i;
    if (gap <= (level === 10 ? 3 : 2) && !(level <= 2 && i === 1 && j === 2) && gap < n - 1) edges.push([i, j, r.int(1, top)]);
  }
  const far = Array(n).fill(Infinity);
  far[0] = 0;
  for (let round = 1; round < n; round++) for (const [i, j, w] of edges) { far[j] = Math.min(far[j], far[i] + w); far[i] = Math.min(far[i], far[j] + w); }
  const at = i => "ABCDEFG"[i], groups = [];
  for (let i = 0; i < edges.length; i += 4) groups.push(edges.slice(i, i + 4).map(([a, b, w]) => `${at(a)}${at(b)} ${w}`).join(", ") + ".");
  return { answer: number(far[n - 1], "ms"),
    why: t("Tak nawigacja szuka drogi, a internet trasy dla danych.", "Maps find roads this way, and the internet finds routes for data."),
    hint: t("Zapisuj przy każdym punkcie najkrótszy czas z A.", "Note at each point the shortest time from A."),
    ask: `${t("Kable łączą serwery, liczba to czas w milisekundach.", "Cables join servers, each number is a time in milliseconds.")} ${groups.join(" ")} ${t(`${name} wysyła list z A do ${at(n - 1)}. Ile milisekund trwa najkrótsza droga?`, `${name} sends a note from A to ${at(n - 1)}. How many milliseconds is the shortest route?`)}` };
}

const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const primes = (low, high) => Array.from({ length: high - low + 1 }, (_, i) => low + i).filter(isPrime);
function prime(level, r, t, lang) {
  const name = r.one(NAMES[lang]);
  const why = t("Liczby pierwsze to klocki wszystkich liczb. Na ich mnożeniu opierają się szyfry w internecie.", "Primes are the building blocks of all numbers. Internet ciphers rest on multiplying them.");
  if (level <= 3) {
    const top = [20, 60, 150][level - 1], good = r.one(primes(level === 1 ? 2 : level === 2 ? 11 : 41, top));
    const composite = r.shuffle(Array.from({ length: top }, (_, i) => i + 1).filter(v => v > (level === 3 ? 40 : 3) && !isPrime(v) && (level === 1 || v % 2))).slice(0, 3);
    return { why, answer: choice(r, String(good), composite.map(String)),
      ask: t(`${name} szuka liczby pierwszej: dzieli się tylko przez 1 i siebie. Która to?`, `${name} looks for a prime: only 1 and itself divide it. Which one?`),
      hint: t("Spróbuj podzielić każdą przez 2, 3, 5 i 7.", "Try to divide each one by 2, 3, 5 and 7.") };
  }
  const range = [[2, 13], [3, 19], [5, 31], [11, 37], [13, 47], [23, 61], [41, 97]][level - 4];
  const p = r.one(level === 4 ? [2, 3, 5, 7] : primes(...range));
  let q; do q = r.one(primes(...range)); while (q === p);
  const big = level === 7 || level === 8;
  return { why, answer: number(big ? Math.max(p, q) : Math.min(p, q)),
    ask: t(`${name} mówi: ${p * q} to iloczyn 2 liczb pierwszych. Podaj ${big ? "większą" : "mniejszą"} z nich.`, `${name} says: ${p * q} is a product of 2 primes. Give the ${big ? "bigger" : "smaller"} one.`),
    hint: t("Sprawdzaj po kolei dzielenie przez liczby pierwsze.", "Try dividing by the primes one after another.") };
}

const list = (values, and) => `${values.slice(0, -1).join(", ")} ${and} ${values.at(-1)}`;
function binary(level, r, t, lang) {
  const name = r.one(NAMES[lang]);
  const why = t("Komputer zna tylko 2 znaki: 0 i 1. Tak zapisuje liczby, zdjęcia i muzykę.", "A computer knows only 2 signs: 0 and 1. It stores numbers, photos and music with them.");
  const hint = t("Idąc w lewo, każde miejsce jest warte 2 razy więcej.", "Going left, each place is worth 2 times more.");
  if (level <= 3) {
    const lamps = Array.from({ length: level + 3 }, (_, i) => 2 ** (level + 2 - i));
    const on = r.shuffle(lamps).slice(0, level === 1 ? r.int(2, 3) : r.int(3, level + 2)).sort((a, b) => b - a);
    return { why, hint: t("Dodaj wartości świecących lampek.", "Add up the lamps that are on."), answer: number(on.reduce((a, b) => a + b, 0)),
      ask: t(`${name} ma lampki warte ${list(lamps, "i")}. Świecą tylko: ${list(on, "i")}. Jaka to liczba?`, `${name} has lamps worth ${list(lamps, "and")}. Only these are on: ${list(on, "and")}. What number is it?`) };
  }
  if (level === 4 || level === 5 || level === 8) {
    const bits = level === 8 ? r.int(7, 9) : level, v = r.int(2 ** (bits - 1), 2 ** bits - 1);
    return { why, hint, answer: number(v), ask: t(`${name} widzi liczbę w zapisie dwójkowym: ${v.toString(2)}. Ile to w zwykłym zapisie?`, `${name} sees a binary number: ${v.toString(2)}. What is it in everyday digits?`) };
  }
  if (level <= 7) {
    const v = r.int(level === 6 ? 9 : 33, level === 6 ? 31 : 127);
    return { why, hint, answer: word(v.toString(2)), ask: t(`${name} chce zapisać liczbę ${v} dwójkowo. Jakie zera i jedynki napisze?`, `${name} wants to write ${v} in binary. Which zeros and ones?`) };
  }
  const values = Array.from({ length: level === 9 ? 2 : 3 }, () => r.int(level === 9 ? 16 : 32, level === 9 ? 63 : 127));
  return { why, hint: t("Dodawaj pisemnie od prawej. 1 i 1 daje 10.", "Add in columns from the right. 1 and 1 gives 10."), answer: word(values.reduce((a, b) => a + b, 0).toString(2)),
    ask: t(`${name} dodaje liczby dwójkowe ${list(values.map(v => v.toString(2)), "i")}. Podaj wynik dwójkowo.`, `${name} adds the binary numbers ${list(values.map(v => v.toString(2)), "and")}. Give the result in binary.`) };
}

const ITEMS = [["klocek", "block"], ["koralik", "bead"], ["kamyk", "pebble"], ["żeton", "token"]];
function scale(level, r, t, lang) {
  const why = t("Naukowcy najpierw szacują, ile to mniej więcej razy. Włos ma szerokość setek tysięcy atomów.", "Scientists first estimate how many times bigger something is. A hair is hundreds of thousands of atoms wide.");
  const dec = v => String(v).replace(".", t(",", "."));
  const show = n => n >= 1e9 ? `${dec(n / 1e9)} ${t("mld", "billion")}` : n >= 1e6 ? `${dec(n / 1e6)} ${t("mln", "million")}` : String(n);
  const [itemPl, itemEn] = r.one(ITEMS);
  let ratio, question;
  if (level <= 2) {
    const size = r.int(level === 1 ? 1 : 2, level === 1 ? 5 : 9);
    ratio = r.int(level === 1 ? 2 : 11, level === 1 ? 10 : 30);
    question = t(`Rząd ma ${size * ratio} cm. Jeden ${itemPl} ma ${size} cm. Ile ich stanie w rzędzie?`, `A row is ${size * ratio} cm long. One ${itemEn} is ${size} cm. How many fit in the row?`);
  } else if (level <= 4) {
    const long = r.int(2, level === 3 ? 12 : 60) * 5, size = r.one([1, 2, 5]);
    ratio = long * 10 / size;
    question = t(`Półka ma ${long} cm. Jeden ${itemPl} ma ${size} mm. Ile ich stanie w rzędzie?`, `A shelf is ${long} cm long. One ${itemEn} is ${size} mm. How many fit in a row?`);
  } else if (level <= 6) {
    const long = r.int(1, level === 5 ? 9 : 90), size = r.one([2, 4, 5, 10, 20, 25, 50]);
    ratio = long * 1000 / size;
    question = t(`Nitka ma ${long} mm. Jedna bakteria ma ${size} µm. Ile bakterii stanie wzdłuż nitki?`, `A thread is ${long} mm long. One germ is ${size} µm. How many germs fit along it?`);
  } else if (level <= 8) {
    const wide = r.one(level === 7 ? [0.05, 0.1, 0.2] : [0.04, 0.06, 0.08, 0.12, 0.15]), size = r.one(level === 7 ? [0.1, 0.2, 0.5] : [0.1, 0.2, 0.25]);
    ratio = Math.round(wide * 1e6 / size);
    question = t(`Przyjmij: włos ma ${dec(wide)} mm grubości. Atom ma ${dec(size)} nm. Ile atomów zmieści się w poprzek włosa?`, `Say a hair is ${dec(wide)} mm thick. An atom is ${dec(size)} nm. How many atoms fit across the hair?`);
  } else {
    const side = r.int(1, level === 9 ? 9 : 5), size = level === 9 ? r.one([1, 2, 5]) : r.one([10, 20, 50, 100]);
    ratio = level === 9 ? (side * 10 / size) ** 3 : (side * 1000 / size) ** 3;
    const unit = level === 9 ? "cm" : "mm", small = level === 9 ? "mm" : "µm";
    question = t(`Pudełko to sześcian o boku ${side} ${unit}. Ziarenko to sześcian o boku ${size} ${small}. Ile ziarenek wypełni pudełko?`, `A box is a cube with side ${side} ${unit}. A grain is a cube with side ${size} ${small}. How many grains fill the box?`);
  }
  const factorsOf = level <= 2 ? [2, 3, 5, 10, 0.5, 0.2] : [10, 100, 1000, 0.1, 0.01, 0.001, 2, 0.5];
  const others = r.shuffle([...new Set(factorsOf.map(f => Math.round(ratio * f * 1000) / 1000))].filter(v => Number.isInteger(v) && v >= 1 && v !== ratio)).slice(0, 3);
  return { why, answer: choice(r, show(ratio), others.map(show)), ask: question,
    hint: level >= 9 ? t("Policz ziarenka wzdłuż 1 boku. Pudełko ma 3 wymiary.", "Count the grains along 1 side. A box has 3 directions.")
      : t("Zamień obie długości na tę samą jednostkę. Potem podziel.", "Put both lengths in the same unit. Then divide.") };
}

const MAKERS = { jump, neon, atomsize, signal, share, caesar, machine: machinery, rule, kepler, pipes, mix, dice: chance, pack, boxes, path: route, prime, binary, scale };
export const KINDS = Object.freeze(Object.keys(MAKERS));

export function make(kind, level, rnd, lang) {
  if (!Object.hasOwn(MAKERS, kind)) throw new RangeError(`unknown kind of challenge: ${kind}`);
  const where = lang === "en" ? "en" : "pl", hard = clampLevel(level), seed = Math.floor(rnd() * 4294967296) >>> 0;
  const out = MAKERS[kind](hard, dice(seed), (pl, en) => where === "en" ? en : pl, where);
  return { id: `${kind}-${hard}-${seed.toString(36)}`, kind, level: hard, ask: out.ask, hint: out.hint, why: out.why, answer: out.answer };
}

const UNITS = {
  cm: ["cm"], ms: ["ms"], l: ["l", "litr", "litry", "litrów", "litre", "litres", "liter", "liters"], "°C": ["°c", "c", "°", "stopni", "stopnie", "stopień", "degrees"],
  "": ["raz", "razy", "time", "times", "rok", "lata", "lat", "year", "years", "osoba", "osoby", "osób", "people", "atomów", "atoms"],
};
const squeeze = text => String(text).toLowerCase().replace(/\s+/g, "").replace(/,/g, ".");

export function right(challenge, given) { // never throws: a child may type anything
  try {
    const answer = challenge.answer;
    if (answer.type === "knobs") {
      const k = Array.isArray(given) ? given.length === KNOBS.length && factors(given) : given;
      return KNOBS.every(name => Number.isFinite(k[name]) && k[name] > 0) && answer.solved(k, world(k)) === true;
    }
    if (answer.type === "choice" && typeof given === "number") return given === answer.value;
    const text = String(given).slice(0, 200).trim().replace(/−/g, "-");
    if (answer.type === "choice") return squeeze(text) === squeeze(answer.options[answer.value]);
    if (answer.type === "word") {
      const clean = s => { const u = s.toUpperCase().replace(/\s+/g, ""); return challenge.kind === "binary" ? u.replace(/^0+(?=.)/, "") : u; };
      return clean(text) === clean(answer.value);
    }
    if (answer.type === "formula") {
      const { letters, run } = parse(text);
      return letters.every(l => l === "x") && answer.points.every(([x, y]) => Math.abs(run({ x }) - y) <= 1e-9 * Math.max(1, Math.abs(y)));
    }
    const plain = text.toLowerCase().replace(/(\d)\s+(?=\d{3}(?!\d))/g, "$1");
    const found = /^([+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+))\s*(\D*?)\.?$/.exec(plain);
    if (!found || found[2] && !UNITS[answer.unit].includes(found[2])) return false;
    return Math.abs(Number(found[1].replace(",", ".")) - answer.value) <= (answer.near ?? 1e-9 * Math.max(1, Math.abs(answer.value)));
  } catch {
    return false;
  }
}

// Three right answers in a row go one level up, one miss goes one level down: this settles near 4 good out of 5 (0.5^(1/3) = 79 %).
export function next(state, good) {
  const level = clampLevel(state?.level), row = Number.isInteger(state?.tries) && state.tries > 0 ? state.tries : 0;
  if (!good) return { ...state, level: Math.max(1, level - 1), tries: 0 };
  return row >= 2 ? { ...state, level: Math.min(10, level + 1), tries: 0 } : { ...state, level, tries: row + 1 };
}

// A kind does not come back within the next 8 challenges, so no challenge repeats in that window.
// pick() writes state.recent; next() keeps it.
export function pick(state, rnd) {
  const recent = Array.isArray(state?.recent) ? state.recent : [], open = KINDS.filter(k => !recent.includes(k));
  const kind = open[Math.min(open.length - 1, Math.max(0, Math.floor(rnd() * open.length) || 0))];
  if (state) state.recent = [...recent, kind].slice(-8);
  return kind;
}

// The challenge of a day: the same on every computer, in both languages.
export function daily(date, lang) {
  const n = born(String(date)).reduce((h, v) => Math.imul(h ^ (v + 301), 0x01000193) >>> 0, 0x811c9dc5);
  const r = dice(n), kind = r.one(KINDS), level = r.int(3, 6);
  return make(kind, level, () => (Math.imul(n, 48271) >>> 0) / 4294967296, lang);
}
