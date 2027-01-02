// Checks the endless challenges of site/knobs/challenges.js.   node tools/challenge_harness.mjs [--count N] [--seed S]
// Every answer is found a SECOND time, by another method, from nothing but what the child sees: the sentence, the table, the options.
// Exit code 1 means a broken challenge; the same --seed and --count build it again.
import { isDeepStrictEqual, parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { KINDS, daily, make, next, pick, right } from "../site/knobs/challenges.js";
import { HOME, KNOBS, world } from "../site/knobs/physics.js";
import { REACH, factors } from "../site/knobs/codes.js";

// ---------------------------------------------------------------- chance with a seed
export function stream(...parts) { // the same parts give the same numbers from 0 to 1
  let a = [...parts.join("|")].reduce((h, s) => Math.imul(h ^ s.codePointAt(0), 0x01000193) >>> 0, 0x811c9dc5);
  return () => {
    a = a + 0x6d2b79f5 >>> 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
export const signature = c => c.ask + JSON.stringify(c.answer); // what makes two challenges the same for a child
const need = (good, what) => { if (!good) throw new Error(what); };
const numbers = text => (text.match(/\d+(?:[.,]\d+)?/g) ?? []).map(x => Number(x.replace(",", ".")));
const group = (text, pattern) => { const m = pattern.exec(text); need(m, `cannot read the sentence: ${pattern}`); return m.slice(1).find(x => x !== undefined); };
const round = x => Math.round(x * 1e6) / 1e6;
const only = (options, good, what) => { const found = options.map((o, i) => good(o) ? i : -1).filter(i => i >= 0); need(found.length === 1, `${found.length} options are right: ${what}`); return found[0]; };

// ---------------------------------------------------------------- knobs: a predicate of our own, from the sentence and the textbook formulas
const RED = 1e9 * 36 / (5 * 10973731.568157), ALPHA = 7.2973525693e-3; // nm, from the Rydberg constant; CODATA
const BANDS = { fioletowo: [380, 440], violet: [380, 440], niebiesko: [440, 490], blue: [440, 490], zielono: [500, 565], green: [500, 565], żółto: [570, 590], yellow: [570, 590], pomarańczowo: [590, 625], orange: [590, 625] };
function turned(c, test, r) {
  const mine = k => ALPHA * k.e ** 2 / (k.h * k.c) < 1 && test(k);
  const theirs = steps => c.answer.solved(factors(steps), world(factors(steps)));
  let found;
  for (const name of ["h", "c", "e", "m"]) for (let s = -REACH; s <= REACH && !found; s++) {
    const steps = KNOBS.map(n => n === name ? s : 0);
    if (mine(factors(steps))) found = steps;
  }
  need(found, "no knob reaches the goal");
  need(!mine(HOME) && !c.answer.solved(HOME, world(HOME)), "solved before the child starts");
  need(theirs(c.answer.steps), "the example steps do not solve it");
  const near = [found, c.answer.steps].flatMap(s => [-3, -2, -1, 0, 1, 2, 3].map(d => s.with(4, Math.max(-REACH, Math.min(REACH, s[4] + d)))));
  const far = Array.from({ length: 20 }, () => KNOBS.map(() => Math.round((2 * r() - 1) * REACH)));
  for (const steps of [...near, ...far]) need(theirs(steps) === mine(factors(steps)), `the sentence and solved() disagree at ${steps}`);
  return found;
}
const line = k => RED * k.h ** 3 * k.c / (k.m * k.e ** 4), size = k => k.h ** 2 / (k.m * k.e ** 2);

// ---------------------------------------------------------------- one second method for each kind; each returns what a child would give
const SOLVE = {
  jump(c) {
    const n = numbers(c.ask), ratio = g => world({ ...HOME, G: g }).jump / world(HOME).jump; // the physics of the game itself
    if (c.ask.includes("%")) { const [a, b, h] = n; return round(h / ratio(a / 100) * ratio(b / 100)); }
    if (n.length === 3) return round(n[0] * ratio(n[1] / n[2]));
    return round(n[0] * ratio(/słabsze|weaker/.test(c.ask) ? 1 / n[1] : n[1]));
  },
  neon(c, lang, r) {
    const range = /(?:od|from) (\d+) (?:do|to) (\d+) nm/.exec(c.ask);
    const [low, high] = range ? [Number(range[1]), Number(range[2])] : BANDS[group(c.ask, /(?:na|glows) (\p{L}+)\./u)];
    return turned(c, k => line(k) >= low && line(k) <= high, r);
  },
  atomsize(c, lang, r) {
    const f = numbers(c.ask)[0], target = /mniejszy|smaller/.test(c.ask) ? 1 / f : f;
    const test = /co najmniej|at least/.test(c.ask) ? target > 1 ? k => size(k) >= target * (1 - 1e-9) : k => size(k) <= target * (1 + 1e-9) : k => Math.abs(size(k) / target - 1) <= 0.03;
    return turned(c, test, r);
  },
  signal(c) { // the light goes in pieces of 50 km, a quarter of a millisecond each
    const n = numbers(c.ask), km = numbers(group(c.ask, /(?:długości|: |cable of)\s*(\d+) km/))[0];
    const fly = far => { let time = 0; for (let left = far; left > 0; left -= 50) time += 0.25; return time; };
    if (/biegnie kabel|runs to the town|w 1 stronę|one way/.test(c.ask) && !/tam i z powrotem|there and back/.test(c.ask)) return fly(km);
    if (/Serwer|server/.test(c.ask)) return fly(km) + n.at(-1) + fly(km);
    if (/kursów|trips/.test(c.ask)) { let time = 0, trips = 0; for (const one = fly(2 * km); time + one <= n.at(-1) * 1000 + 1e-9; time += one) trips++; return trips; }
    return fly(2 * km);
  },
  share(c) { // the viewers, one generation after another
    const [f, , x] = numbers(c.ask), step = [];
    for (let fresh = 1, i = 0; i < 40; i++) { let more = 0; for (let v = 0; v < f; v++) more += fresh; step.push(fresh = more); if (fresh > 1e12) break; }
    const total = s => step.slice(0, s).reduce((a, b) => a + b, 0);
    if (/numer|number/.test(c.ask)) return step[x - 1];
    if (/więcej niż|more than/.test(c.ask)) { let s = 1; while (total(s) <= x) s++; return s; }
    return total(x);
  },
  caesar(c) {
    const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", turn = k => abc.slice(k) + abc.slice(0, k), text = c.ask.match(/[A-Z]{2,}/)[0];
    const move = (word, from, to) => [...word].map(s => to[from.indexOf(s)]).join("");
    if (/Zaszyfruj|Hide/.test(c.ask)) return move(text, abc, turn(numbers(c.ask)[1]));
    if (/Pierwsza litera|starts with/.test(c.ask)) {
      const first = group(c.ask, /(?:słowa to|starts with) ([A-Z])\./), all = [...abc].map((_, k) => move(text, turn(k), abc)).filter(w => w[0] === first);
      need(all.length === 1, "more than one shift");
      return all[0];
    }
    return move(text, turn(numbers(c.ask)[1]), abc);
  },
  machine(c) {
    const n = numbers(c.ask);
    if (/do swojej|to its number/.test(c.ask)) {
      const [add, last, , start] = n;
      let x = start;
      for (let i = 0; i < add; i++) x = x === last ? 0 : x + 1;
      return x;
    }
    const [a, add, m, start, moves] = n;
    let x = start;
    for (let i = 0; i < moves; i++) { x = x * a + add; while (x >= m) x -= m; }
    return x;
  },
  rule(c) { // three points fix a x^2 + b x + c; all the others must agree
    const p = c.answer.points;
    need(p.length >= 4 && new Set(p.map(q => q[0])).size === p.length && p.flat().every(Number.isInteger), "a poor table");
    const slope = (i, j) => (p[j][1] - p[i][1]) / (p[j][0] - p[i][0]);
    const a = (slope(1, 2) - slope(0, 1)) / (p[2][0] - p[0][0]), b = slope(0, 1) - a * (p[0][0] + p[1][0]), k = p[0][1] - a * p[0][0] ** 2 - b * p[0][0];
    const [A, B, C] = [a, b, k].map(round);
    need(p.every(([x, y]) => Math.abs(A * x * x + B * x + C - y) < 1e-6), "no simple rule fits the table");
    const text = `${A}*x*x + (${B})*x + (${C})`;
    need(right(c, `y = (${A}*x + ${B})*x + ${C}`), "the same rule written another way is refused");
    need(!right(c, `${text} + 1`) && !right(c, `${text} + k`), "a different rule passes");
    return text;
  },
  kepler(c) {
    const n = numbers(c.ask), find = good => { for (let v = 1; v < 1e6; v++) if (good(v)) return v; need(false, "no whole answer"); };
    if (/dalej od gwiazdy|farther from its star/.test(c.ask)) {
      const planets = [...c.ask.matchAll(/(\p{L}+) (?:jest|is) (\d+) /gu)].map(m => [m[1], Number(m[2])]), longest = /najdłuższy|longest/.test(c.ask);
      need(planets.length === 4 && new Set(planets.map(x => x[1])).size === 4, "four different planets");
      const [name] = planets.sort((x, y) => longest ? y[1] - x[1] : x[1] - y[1])[0];
      return only(c.answer.options, o => o === name, name);
    }
    if (/Rok planety|A year on planet/.test(c.ask)) { const [year, all] = n; let laps = 0; for (let t = year; t <= all; t += year) laps++; return laps; }
    if (/Ile wynosi T|What is T/.test(c.ask)) { const a = n.at(-1); return find(t => t * t === a * a * a); }
    if (/ile wynosi a|what is a/.test(c.ask)) { const years = n[0]; return find(a => a * a * a === years * years); }
    const [t1, t2] = n.slice(-2).map(a => find(t => t * t === a * a * a));
    if (/dłuższy|longer/.test(c.ask)) return t2 - t1;
    return find(t => t % t1 === 0 && t % t2 === 0);
  },
  pipes(c) { // the water is dealt out litre by litre
    const n = numbers(c.ask), deal = (litres, parts) => { const out = parts.map(() => 0); for (let left = litres, i = 0; left > 0; i = (i + 1) % parts.length) { const take = Math.min(left, parts[i]); out[i] += take; left -= take; } return out; };
    const equal = (litres, p) => { const out = deal(litres, Array(p).fill(1)); need(out.every(v => v === out[0]), "the water does not split evenly"); return out[0]; };
    if (/razy więcej|times more/.test(c.ask)) {
      const [f, times, q] = n, [left, rightPipe] = deal(f, [1, 1].map((v, i) => i ? v : times));
      need(left === times * rightPipe, "the ratio does not fit");
      if (/Lewa rura dzieli|left pipe splits/.test(c.ask)) return equal(left, q);
      return /płynie lewą|go left\?/.test(c.ask) ? left : rightPipe;
    }
    if (/w stosunku|in the ratio/.test(c.ask)) {
      const [f, a, b, d, q] = n, which = /pierwszej|first pipe/.test(c.ask) ? 0 : /drugiej|second pipe/.test(c.ask) ? 1 : 2;
      need(f % (a + b + d) === 0, "the ratio does not fit");
      return equal(deal(f, [a, b, d])[which], q);
    }
    if (/dzieli się znów|splits again/.test(c.ask)) return equal(equal(n[0], n[1]), n[2]);
    return equal(n[0], n[1]);
  },
  mix(c) {
    const n = numbers(c.ask), balance = (cups, T) => cups.reduce((s, [m, t]) => s + m * (t - T), 0); // the heat that goes out comes in
    if (/dolać|How many litres at/.test(c.ask)) {
      const [have, cold, hot, goal] = n;
      for (let x = 1; x < 2000; x++) if (balance([[have, cold], [x, hot]], goal) === 0) return x;
      need(false, "no whole number of litres");
    }
    const cups = [];
    for (let i = 0; i < n.length; i += 2) cups.push([n[i], n[i + 1]]);
    need(cups.every(([, t]) => t > 0 && t <= 90), "water that is ice or too hot");
    for (let T = 0; T <= 100; T += 0.5) if (balance(cups, T) === 0) return T;
    need(false, "no temperature");
  },
  dice(c) {
    const n = numbers(c.ask), sum = x => x.reduce((a, b) => a + b, 0), product = x => x.reduce((a, b) => a * b, 1);
    const rolls = faces => { const all = [], now = faces.map(() => 1); for (;;) { all.push([...now]); let i = 0; while (i < faces.length && now[i] === faces[i]) now[i++] = 1; if (i === faces.length) return all; now[i]++; } };
    if (!/szansa|chance/.test(c.ask)) {
      const [s, , ...rest] = n, fits = /podzielną|divisible/.test(c.ask) ? v => v > rest[0] && v % rest[1] === 0
        : /nieparzystą|odd number/.test(c.ask) ? v => v % 2 === 1 && v <= rest[0] : /parzystą|even number/.test(c.ask) ? v => v % 2 === 0 && v <= rest[0]
        : /większą|greater/.test(c.ask) ? v => v > rest[0] : v => v < rest[0];
      return rolls([s]).filter(x => fits(x[0])).length;
    }
    const two = /(?:kostkami o|dice with) (\d+) (?:i|and) (\d+)/.exec(c.ask);
    const faces = /3 kostkami|3 dice/.test(c.ask) ? [6, 6, 6] : /2 kostkami o 6|2 dice with 6/.test(c.ask) ? [6, 6] : two ? [Number(two[1]), Number(two[2])] : [n[0]];
    const S = n.at(-1), fits = /iloczyn|product/.test(c.ask) ? x => product(x) >= S : /podzielną|divisible/.test(c.ask) ? x => sum(x) % S === 0
      : /sumę co najmniej|sum of at least/.test(c.ask) ? x => sum(x) >= S : /sumę równą|sum equal/.test(c.ask) ? x => sum(x) === S : x => x[0] > S;
    const all = rolls(faces), good = all.filter(fits).length;
    return only(c.answer.options, o => { const [a, b] = o.split("/").map(Number); return a * all.length === good * b; }, `${good}/${all.length}`);
  },
  pack(c) {
    const unpack = text => [...text.matchAll(/(\d+)([A-Z])/g)].map(([, n, letter]) => letter.repeat(Number(n))).join("");
    if (/Rozpakuj|Unpack/.test(c.ask)) return unpack(c.ask.match(/(?:\d+[A-Z])+/)[0]);
    if (/Spakowany|A packed text/.test(c.ask)) { const packed = c.ask.match(/(?:\d+[A-Z])+/)[0]; return unpack(packed).length - packed.length; }
    const raw = c.ask.match(/[A-Z]{2,}/)[0];
    let out = "", count = 0;
    for (let i = 0; i < raw.length; i++) { count++; if (raw[i] !== raw[i + 1]) { out += count + raw[i]; count = 0; } }
    need(unpack(out) === raw, "packing loses letters");
    return out;
  },
  boxes(c) { // every place together with every way the four notes can be true or not
    const notes = [...c.ask.matchAll(/([A-D]): „([^”]+)”/g)].map(([, , text]) => {
      const at = "ABCD".indexOf(group(text, /(?:w|in|na|on) ([A-D])(?![\p{L}])/u));
      return [/Nie ma go|not in/.test(text) ? "not" : /Jest w|It is in/.test(text) ? "in" : /prawdę|is true/.test(text) ? "true" : "joke", at];
    });
    need(notes.length === 4, "four notes");
    const want = /Wszystkie 4 napisy mówią|All 4 notes are true/.test(c.ask) ? 4 : /żartują, czyli|All 4 notes are jokes/.test(c.ask) ? 0 : /Tylko 1|Only 1/.test(c.ask) ? 1 : numbers(group(c.ask, /(?:Dokładnie|Exactly) (\d)/))[0];
    const places = new Set();
    for (let place = 0; place < 4; place++) for (let bits = 0; bits < 16; bits++) {
      const truth = [0, 1, 2, 3].map(i => Boolean(bits >> i & 1));
      if (truth.filter(Boolean).length === want && notes.every(([kind, x], i) => truth[i] === (kind === "in" ? place === x : kind === "not" ? place !== x : truth[x] === (kind === "true")))) places.add(place);
    }
    need(places.size === 1, `${places.size} boxes fit the notes`);
    return only(c.answer.options, o => o === "ABCD"[[...places][0]], "box");
  },
  path(c) { // every way that visits no server twice
    const edges = [...c.ask.matchAll(/\b([A-G])([A-G]) (\d+)/g)].map(m => [m[1], m[2], Number(m[3])]), goal = group(c.ask, /(?:z A do|from A to) ([A-G])/);
    let best = Infinity;
    const walk = (at, seen, time) => {
      if (at === goal) best = Math.min(best, time);
      else for (const [a, b, w] of edges) { const to = a === at ? b : b === at ? a : null; if (to && !seen.has(to)) walk(to, new Set([...seen, to]), time + w); }
    };
    walk("A", new Set("A"), 0);
    need(Number.isFinite(best), "no way at all");
    return best;
  },
  prime(c) {
    const prime = v => v > 1 && Array.from({ length: v - 2 }, (_, i) => i + 2).every(d => v % d);
    if (c.answer.type === "choice") return only(c.answer.options, o => prime(Number(o)), "prime");
    const N = numbers(c.ask)[0], pairs = [];
    for (let d = 2; d * d <= N; d++) if (N % d === 0) pairs.push([d, N / d]);
    need(pairs.length === 1 && pairs[0].every(prime) && pairs[0][0] !== pairs[0][1], "not a product of two different primes");
    return pairs[0][/większą|bigger/.test(c.ask) ? 1 : 0];
  },
  binary(c) {
    const value = bits => [...bits].reduce((v, b) => v + v + (b === "1"), 0);
    const write = v => { let out = ""; do { out = (v % 2) + out; v = Math.floor(v / 2); } while (v); return out; };
    const lamps = /(?:warte|worth) (.+?)\. (?:Świecą tylko|Only these are on): (.+?)\./.exec(c.ask);
    if (lamps) { const all = numbers(lamps[1]), on = numbers(lamps[2]); need(on.every(v => all.includes(v)) && new Set(on).size === on.length, "a lamp that is not there"); return on.reduce((a, b) => a + b, 0); }
    const sum = /(?:liczby dwójkowe|binary numbers) (.+?)\. /.exec(c.ask);
    if (sum) return write(sum[1].match(/[01]+/g).map(value).reduce((a, b) => a + b, 0));
    const toBits = /(?:liczbę (\d+) dwójkowo|write (\d+) in binary)/.exec(c.ask);
    if (toBits) return write(Number(toBits[1] ?? toBits[2]));
    return value(group(c.ask, /(?:dwójkowym|binary number): ([01]+)/));
  },
  scale(c) { // both lengths in metres
    const METRE = { cm: 1e-2, mm: 1e-3, "µm": 1e-6, nm: 1e-9 };
    const lengths = [...c.ask.matchAll(/(\d+(?:[.,]\d+)?) (cm|mm|µm|nm)/g)].map(m => Number(m[1].replace(",", ".")) * METRE[m[2]]);
    need(lengths.length === 2, "two lengths");
    const times = Math.round(Math.max(...lengths) / Math.min(...lengths)), all = /sześcian|cube/.test(c.ask) ? times * times * times : times;
    return only(c.answer.options, o => Math.round(numbers(o)[0] * (/mld|billion/.test(o) ? 1e9 : /mln|million/.test(o) ? 1e6 : 1)) === all, String(all));
  },
};

// ---------------------------------------------------------------- the words
const BANNED = /przegr|błąd|źle|umar|śmier|krew|zabij|strach|pieni|złot|nagrod|wygr|zegar|ranking|jak masz na imię|ile masz lat|gdzie mieszkasz|\b(?:lose|lost|wrong|dead|death|kill|money|prize|win|timer|clock|your name|your age|how old are you)\b|\u00b7|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]|NaN|undefined|Infinity|\[object|\$\{/iu;
const FORMS = [["raz", "razy", "razy"], ["rok", "lata", "lat"], ["osoba", "osoby", "osób"], ["litr", "litry", "litrów"], ["krok", "kroki", "kroków"], ["miejsce", "miejsca", "miejsc"], ["rurę", "rury", "rur"]];
export function words(text) {
  need(typeof text === "string" && text.trim(), "an empty text");
  need(!BANNED.test(text), `a banned word: "${text}"`);
  for (const s of text.split(/(?<=[.!?:])\s+/)) need(s.split(/\s+/).length <= 12, `more than 12 words: "${s}"`);
  for (const [, n, word] of text.matchAll(/(?<![\d,./])(\d+) (\p{L}+)/gu)) {
    const forms = FORMS.find(f => f.includes(word)), v = Number(n);
    if (forms) need(word === forms[v === 1 ? 0 : v % 10 >= 2 && v % 10 <= 4 && !(v % 100 >= 12 && v % 100 <= 14) ? 1 : 2], `grammar: "${n} ${word}"`);
    need(!(v === 1 && ["places", "steps", "moves", "years", "people", "times"].includes(word)), `grammar: "${n} ${word}"`);
  }
}

// ---------------------------------------------------------------- one challenge, checked from every side
const JUNK = [undefined, null, "", "   ", "abc", "1e999", "NaN", "constructor", "__proto__", "9".repeat(5000), -1, NaN, {}, [], [1, 2], () => 1, { toString() { throw new Error("no"); } }];
export function check(c, lang, r = stream(c.id)) { // returns the answer of the second method; throws when anything is off
  need(KINDS.includes(c.kind) && Number.isInteger(c.level) && c.level >= 1 && c.level <= 10 && typeof c.id === "string", "a broken head");
  for (const text of [c.ask, c.hint, c.why]) words(text);
  const a = c.answer;
  if (a.type === "number") need(Number.isFinite(a.value) && typeof a.unit === "string", "a broken number");
  else if (a.type === "word") need(/^[A-Z0-9]+$/.test(a.value), "a broken word");
  else if (a.type === "choice") {
    need(a.options.length === 4 && Number.isInteger(a.value) && a.value >= 0 && a.value < 4, "four options and one index");
    const worth = a.options.map(o => { const f = /^(\d+)\/(\d+)$/.exec(o); return f ? f[1] / f[2] : o.replace(/\s+/g, "").toLowerCase(); });
    need(new Set(worth).size === 4, `an option is there twice: ${a.options}`);
    for (const o of a.options) words(o);
  } else if (a.type === "knobs") need(a.steps.length === KNOBS.length && a.steps.every(s => Number.isInteger(s) && Math.abs(s) <= REACH), "broken steps");
  else need(a.type === "formula", `an unknown type of answer: ${a.type}`);

  const mine = SOLVE[c.kind](c, lang, r);
  if (a.type === "number") need(Math.abs(mine - a.value) < 1e-6, `the second method gives ${mine}, the challenge ${a.value}`);
  if (a.type === "word") need(mine === a.value, `the second method gives ${mine}, the challenge ${a.value}`);
  if (a.type === "choice") need(mine === a.value, `the second method picks ${a.options[mine]}, the challenge ${a.options[a.value]}`);

  const comma = v => String(v).replace(".", ",");
  const yes = a.type === "number" ? [mine, String(mine), ` ${comma(mine)} `, `${comma(mine)} ${a.unit}`.trim(), `${mine}${a.unit.toUpperCase()}`]
    : a.type === "word" ? [mine, ` ${mine.toLowerCase()} `] : a.type === "choice" ? [mine, a.options[mine], ` ${a.options[mine].toLowerCase()} `] : [mine];
  const no = a.type === "number" ? [mine + 1, String(mine - 1), `${mine} ${a.unit === "cm" ? "m" : "kg"}`, `${mine},5`] : a.type === "word" ? [`${mine}A`, mine.slice(1)]
    : a.type === "choice" ? [(mine + 1) % 4, a.options[(mine + 2) % 4]] : a.type === "knobs" ? [KNOBS.map(() => 0), HOME] : ["x", "x + 1000"];
  for (const given of yes) need(right(c, given) === true, `a right answer is refused: ${JSON.stringify(given)}`);
  for (const given of [...no, ...JUNK]) need(right(c, given) === false, `a wrong answer passes: ${String(given === null || typeof given !== "object" ? given : JSON.stringify(given)).slice(0, 60)}`);
  return mine;
}

// ---------------------------------------------------------------- all kinds, levels and languages
export function checkKinds({ count, seed }) {
  const table = [], failures = [];
  for (const kind of KINDS) {
    let checked = 0, fewest = Infinity;
    for (let level = 1; level <= 10; level++) for (const lang of ["pl", "en"]) {
      const seen = new Set();
      let i = 0;
      try {
        for (; i < count; i++) {
          const c = make(kind, level, stream(seed, kind, level, i), lang);
          check(c, lang, stream(seed, "check", c.id));
          need(signature(c) === signature(make(kind, level, stream(seed, kind, level, i), lang)), "the same rnd gives another challenge");
          seen.add(signature(c));
          checked++;
        }
        // variety: a child that asks again gets something new
        for (let more = 0; seen.size < 8 && more < 400; more++) seen.add(signature(make(kind, level, stream(seed, "more", kind, level, more), lang)));
        need(seen.size >= 8, `only ${seen.size} different challenges`);
        fewest = Math.min(fewest, seen.size);
      } catch (e) {
        failures.push(`${kind} level ${level} ${lang} number ${i}: ${e.message}`);
      }
    }
    table.push({ kind, checked, different: fewest });
  }
  return { table, failures };
}

export function checkDaily(seed, days = 120) {
  const seen = new Set();
  for (let i = 0; i < days; i++) {
    const date = new Date(Date.UTC(2027, 0, 1 + i + seed % 3000)).toISOString().slice(0, 10);
    for (const lang of ["pl", "en"]) {
      const c = daily(date, lang);
      check(c, lang);
      need(signature(c) === signature(daily(date, lang)) && c.id === daily(date, lang === "pl" ? "en" : "pl").id, `${date}: the day is not stable`);
      seen.add(signature(c));
    }
  }
  need(seen.size > days * 1.5, `the days repeat: ${seen.size} different of ${days * 2}`);
}

// ---------------------------------------------------------------- five virtual children: does next() lead each of them to about 4 of 5?
const wrongAnswer = c => c.answer.type === "choice" ? (c.answer.value + 1) % 4 : "?";
export function checkChildren(seed, rounds = 1500, skills = [3, 4.5, 6, 7.5, 9]) {
  return skills.map(skill => {
    const r = stream(seed, "child", skill), state = { level: 1, tries: 0 };
    let now = state, good = 0, levels = 0;
    const last = [];
    for (let i = -40; i < rounds; i++) { // the first 40 find the level and do not count
      const kind = pick(now, r), lang = r() < 0.5 ? "pl" : "en", c = make(kind, now.level, r, lang);
      const key = signature(c);
      need(!last.includes(key), `${kind}: the same challenge came back within 9`);
      last.push(key);
      if (last.length > 8) last.shift();
      const guess = c.answer.type === "choice" ? 0.25 : 0; // a child who does not know may still hit one of four
      const knows = r() < guess + (1 - guess) / (1 + Math.exp(-1.3 * (skill - c.level)));
      const ok = right(c, knows ? SOLVE[kind](c, lang, r) : wrongAnswer(c));
      need(ok === knows, `${kind}: right() answers ${ok} when the child ${knows ? "knows" : "guesses"}: ${c.ask}`);
      if (i >= 0) { good += ok; levels += c.level; }
      now = next(now, ok);
      need(Number.isInteger(now.level) && now.level >= 1 && now.level <= 10 && Number.isInteger(now.tries), "next() leaves the scale");
    }
    return { skill, success: good / rounds, level: levels / rounds };
  });
}

// ---------------------------------------------------------------- the command
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { values } = parseArgs({ options: { count: { type: "string", default: "40" }, seed: { type: "string", default: "1" } } });
  const count = Number(values.count), seed = Number(values.seed);
  if (!Number.isInteger(count) || count < 1 || !Number.isSafeInteger(seed) || seed < 0) {
    console.error("usage: node tools/challenge_harness.mjs [--count N (1 or more)] [--seed S (0 or more)]");
    process.exit(2);
  }
  const start = performance.now(), { table, failures } = checkKinds({ count, seed });
  let children = [];
  try { checkDaily(seed); } catch (e) { failures.push(`daily: ${e.message}`); }
  try {
    children = checkChildren(seed);
    for (const { skill, success } of children) if (success < 0.74 || success > 0.86) failures.push(`child of skill ${skill}: ${(100 * success).toFixed(1)} % right, wanted about 80 %`);
  } catch (e) { failures.push(`children: ${e.message}`); }
  console.log("kind        checked  different(min)");
  for (const row of table) console.log(`${row.kind.padEnd(12)}${String(row.checked).padStart(7)}  ${String(row.different).padStart(9)}`);
  console.log(`total       ${String(table.reduce((s, row) => s + row.checked, 0)).padStart(7)}`);
  for (const c of children) console.log(`child of skill ${String(c.skill).padEnd(4)} ${(100 * c.success).toFixed(1)} % right, mean level ${c.level.toFixed(1)}`);
  console.log(`seed ${seed}, count ${count}, ${((performance.now() - start) / 1000).toFixed(1)} s`);
  if (failures.length) {
    for (const f of failures.slice(0, 20)) console.error(`FAIL ${f}`);
    console.error(`${failures.length} failures. Again: node tools/challenge_harness.mjs --seed ${seed} --count ${count}`);
    process.exit(1);
  }
  console.log("ok   challenges");
}
