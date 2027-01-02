// A word hides in a motion: the number of swings in a fixed time is the shift of a Caesar cipher, and each word names the next thing to count.
import { W, H, WHITE, PAPER, INK, GRAY, LINE, BLUE, ORANGE, GREEN, PINK, YELLOW, tint, clamp } from "../kit.js";

const G = 9.81, K = 20, LIGHT = 299792458, TIME = 8, FEMTO = 1e-14; // m/s^2, N/m, m/s, s, s
const ALPHABETS = { pl: "AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ", en: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" };
const NAMES = {
  pl: { spring: "SPRĘŻYNA", light: "ŚWIATŁO", secrets: ["SKARB", "KOMETA", "PĄCZEK", "ŻABKA", "GWIAZDA"] },
  en: { spring: "SPRING", light: "LIGHT", secrets: ["TREASURE", "COMET", "MUFFIN", "FROG", "STAR"] },
};
const COLOURS = { 4: "#b01b1b", 5: "#e07800", 6: "#008f96", 7: "#6a2fc0" }; // light of 750, 600, 500 and 430 nm

export const words = {
  pl: { goal: "Policz pomarańczowe kropki i ustaw koło szyfrowe.", wheel: "Koło szyfrowe", spring: "Następny klucz to sprężyna! Policz skoki.",
    light: "Następny klucz to światło! Policz fale.", last: "Ostatni klucz otwiera tajne słowo!", no: "To jeszcze bełkot. Policz kropki jeszcze raz.",
    win: "Brawo! Trzy szyfry otwarte. Fizyka była kluczem." },
  en: { goal: "Count the orange dots and set the cipher wheel.", wheel: "Cipher wheel", spring: "The next key is a spring! Count the bounces.",
    light: "The next key is light! Count the waves.", last: "The last key opens the secret word!", no: "That is still gibberish. Count the dots again.",
    win: "Hooray! Three ciphers are open. Physics was the key." },
};

// The model: every thing has a period, the count in a fixed time is the shift, and the shift moves letters round the alphabet.
const period = (kind, size) => kind === "pendulum" ? 2 * Math.PI * Math.sqrt(size / G) : kind === "spring" ? 2 * Math.PI * Math.sqrt(size / K) : size * 1e-9 / LIGHT;
const count = (kind, size) => Math.round((kind === "light" ? FEMTO : TIME) / period(kind, size));
const sizeFor = (kind, n) => kind === "light" ? Math.round(LIGHT * FEMTO / n * 1e8) * 10 // wavelength, nm
  : Math.round((kind === "spring" ? K : G) * (TIME / (2 * Math.PI * n)) ** 2 * 100) / 100; // mass in kg, length in m
const shifted = (word, s, abc) => [...word].map(ch => abc[(abc.indexOf(ch) + s + abc.length) % abc.length]).join("");

function swingTime(pull, x) { // the second way: move the thing until it comes back to where it started
  let v = 0, t = 0, was = 0;
  const dt = 2e-5;
  while (!(was > 0 && v <= 0)) { was = v; v += pull(x) * dt; x += v * dt; t += dt; }
  return t;
}

export function check() {
  for (const n of [3, 4, 5, 6]) {
    for (const kind of ["pendulum", "spring"]) {
      const size = sizeFor(kind, n);
      const t = kind === "pendulum" ? swingTime(a => -G / size * Math.sin(a), 0.05) : swingTime(x => -K / size * x, 0.1);
      if (Math.abs(t / period(kind, size) - 1) > 1e-3) throw new Error(`${kind}: the motion takes ${t} s, the formula gives ${period(kind, size)} s`);
      if (Math.round(TIME / t) !== n || count(kind, size) !== n) throw new Error(`${kind} ${size}: expected ${n} swings in ${TIME} s`);
    }
  }
  for (const n of [4, 5, 6, 7]) { // how many wavelengths fit on the way that light goes in the fixed time
    const nm = sizeFor("light", n);
    if (Math.round(LIGHT * FEMTO / (nm * 1e-9)) !== n || count("light", nm) !== n) throw new Error(`light of ${nm} nm: expected ${n} waves`);
  }
  for (const [lang, abc] of Object.entries(ALPHABETS)) {
    if (new Set(abc).size !== (lang === "pl" ? 32 : 26)) throw new Error(`the ${lang} alphabet has a wrong number of letters`);
    const { spring, light, secrets } = NAMES[lang];
    for (const word of [spring, light, ...secrets, abc]) for (let s = 0; s < abc.length; s++) {
      if ([...word].some(ch => !abc.includes(ch)) || shifted(shifted(word, s, abc), -s, abc) !== word) throw new Error(`${word} does not come back after shift ${s}`);
    }
  }
}

export default function start(kit) {
  const abc = ALPHABETS[kit.lang], names = NAMES[kit.lang], order = ["pendulum", ...kit.pick([["spring", "light"], ["light", "spring"]])];
  const links = order.map((kind, i) => {
    const n = kind === "light" ? kit.int(4, 7) : kit.int(3, 6), size = sizeFor(kind, n);
    const word = i < 2 ? names[order[i + 1]] : kit.pick(names.secrets);
    return { kind, n, size, word, code: shifted(word, count(kind, size), abc) };
  });
  const game = { link: 0, shift: 0, done: false };
  let view = 0, clock = 0, held = 0, next = 0, dots = 0, wrong = false;
  const run = l => l.kind === "light" ? 6 : l.n * period(l.kind, l.size); // seconds on the screen; light is very much slowed
  const progress = () => { const l = links[game.link]; return clamp((clock % (run(l) + 3.5) - 1) / run(l)); };
  const turn = value => {
    if (game.done) return;
    game.shift = value;
    held = 0;
    wrong = false;
    kit.sound("tick");
  };
  const slider = kit.slider("wheel", { min: 0, max: 9, step: 1, value: 0 }, turn);
  const step = d => { const v = (game.shift + d + 10) % 10; slider.set({ value: v }); turn(v); };
  kit.round(0, 3);

  function thing(p, l, u, t) { // what the child counts
    const wave = l.kind === "light" ? 0 : Math.cos(2 * Math.PI * u * l.n);
    if (l.kind === "pendulum") {
      const a = 0.3 * wave, long = 55 + 85 * l.size, x = 150 + long * Math.sin(a), y = 92 + long * Math.cos(a), end = 150 + long * Math.sin(0.3);
      p.rect(90, 84, 120, 12, { r: 5, fill: "#8a5a2b" });
      p.line(end, 120, end, 92 + long + 20, { color: LINE, dash: [4, 8] });
      p.line(150, 92, x, y, { width: 4 });
      p.blob(x, y, 22, { fill: BLUE, t, feet: false, mood: "happy" });
    } else if (l.kind === "spring") {
      const heavy = 26 + 6 * l.size, y = 200 + 55 * wave;
      p.rect(90, 84, 120, 12, { r: 5, fill: "#8a5a2b" });
      p.path(Array.from({ length: 17 }, (_, i) => [150 + (i % 16 ? (i % 2 ? 22 : -22) : 0), 96 + (y - 96) * i / 16]), { color: GRAY, width: 4 });
      p.rect(150 - heavy, y, 2 * heavy, heavy * 1.4, { r: 10, fill: BLUE });
      p.face(150, y + heavy * 0.7, heavy * 0.6, { t });
    } else {
      p.rect(20, 120, 272, 170, { r: 14, fill: INK });
      const points = Array.from({ length: 1 + Math.round(240 * u) }, (_, i) => [36 + i, 205 - 55 * Math.sin(2 * Math.PI * l.n * i / 240)]);
      if (points.length > 1) p.path(points, { color: tint(COLOURS[l.n], 0.3), width: 6 });
      const [x, y] = points.at(-1);
      p.circle(x, y, 13, { fill: tint(COLOURS[l.n], 0.4) });
    }
  }
  const icons = {
    pendulum: (p, x) => { p.line(x, 22, x + 12, 50, { width: 3 }); p.circle(x + 12, 52, 8, { fill: BLUE }); },
    spring: (p, x) => p.path([[x, 20], [x - 14, 27], [x + 14, 35], [x - 14, 43], [x + 14, 51], [x, 58]], { color: BLUE, width: 4 }),
    light: (p, x) => { for (let i = 0; i < 8; i++) p.line(x, 40, x + 22 * Math.cos(i * 0.785), 40 + 22 * Math.sin(i * 0.785), { color: ORANGE, width: 4 }); p.circle(x, 40, 12, { fill: YELLOW }); },
  };

  return Object.assign(game, {
    n: () => links[game.link].n, // for the film
    kind: () => links[game.link].kind,
    counted: () => progress() >= 1,
    down: at => { if (Math.hypot(at.x - 445, at.y - 232) < 145) step(1); },
    key: name => step(name === "left" || name === "down" ? -1 : 1),
    draw(p, t, dt) {
      const i = game.link, l = links[i], len = abc.length;
      clock += dt;
      const u = game.done ? 1 : progress(), now = Math.floor(u * l.n + 0.02);
      if (now > dots && !kit.won) kit.sound("pop");
      dots = now;
      view += (game.shift - view) * Math.min(1, dt * 9);
      if (!game.done && game.shift) {
        held += dt;
        if (game.shift === l.n && held > 0.7) {
          game.done = true;
          next = i < 2 ? 2.4 : 0;
          kit.round(i + 1, 3);
          if (i < 2) { kit.sound("boing"); kit.say(i === 1 ? "last" : links[1].kind); } else kit.win();
        } else if (game.shift !== l.n && held > 1.6 && !wrong) { wrong = true; kit.sound("oops"); kit.say("no"); }
      }
      if (next > 0 && (next -= dt) <= 0) {
        Object.assign(game, { link: i + 1, shift: 0, done: false });
        slider.set({ value: 0 });
        clock = held = view = dots = 0;
        return game.draw(p, t, 0);
      }

      p.clear(PAPER);
      // the chain of keys
      for (let k = 0; k < 3; k++) {
        const x = 170 + 130 * k, known = k <= i || (k === i + 1 && game.done);
        p.rect(x - 36, 10, 72, 60, { r: 10, fill: WHITE, color: k < i || (k === i && game.done) ? GREEN : k === i ? BLUE : LINE, width: k === i ? 5 : 3 });
        if (known) icons[links[k].kind](p, x); else p.text("?", x, 41, 34, { color: GRAY, bold: true });
        if (k < 2) p.arrow(x + 44, 40, x + 86, 40, { color: k < i || (k === i && game.done) ? GREEN : LINE, width: 5 });
      }
      thing(p, l, u, t);
      // the fixed time, and one dot for each whole swing
      p.rect(30, 328, 200, 16, { r: 8, fill: WHITE, color: GRAY, width: 2 });
      if (u > 0) p.rect(30, 328, 200 * u, 16, { r: 8, fill: GRAY });
      p.text(l.kind === "light" ? "10 fs" : `${TIME} s`, 265, 336, 22, { color: GRAY });
      for (let k = 0; k < now; k++) p.circle(40 + 34 * k, 372, 13, { fill: ORANGE, color: INK, width: 2 });

      // the wheel: outer letters are the code, inner letters are what they mean
      const spot = (k, r) => [445 + r * Math.sin(2 * Math.PI * k / len), 232 - r * Math.cos(2 * Math.PI * k / len)];
      p.circle(445, 232, 146, { fill: tint(PINK, 0.86), color: PINK });
      p.circle(445, 232, 111, { fill: tint(GREEN, 0.86), color: GREEN });
      p.circle(445, 232, 76, { fill: WHITE, color: INK });
      const first = abc.indexOf(l.code[0]);
      p.line(...spot(first, 82), ...spot(first, 142), { color: INK, width: 26 });
      p.line(...spot(first, 82), ...spot(first, 142), { color: WHITE, width: 20 });
      [...abc].forEach((ch, k) => {
        p.text(ch, ...spot(k, 128), 22, { color: PINK, bold: k === first });
        p.text(ch, ...spot(k + view, 93), 22, { color: GREEN });
      });
      p.text(game.shift, 445, 232, 64, { color: ORANGE, bold: true });

      // the secret word, and the word that the wheel reads
      const read = shifted(l.code, -game.shift, abc), left = 345 - 27 * l.code.length;
      [...l.code].forEach((ch, k) => {
        const x = left + 54 * k, hop = game.done ? 5 * Math.abs(Math.sin(6 * t + k)) : 0;
        p.rect(x, 398, 48, 46, { r: 8, fill: tint(PINK, 0.8), color: PINK });
        p.text(ch, x + 24, 422, 32, { color: PINK, bold: true });
        p.rect(x, 462 - hop, 48, 46, { r: 8, fill: game.done ? tint(GREEN, 0.7) : WHITE, color: game.done ? GREEN : GRAY });
        p.text(read[k], x + 24, 486 - hop, 32, { color: game.done ? GREEN : INK, bold: true });
      });
      p.blob(48, 454, 32, { fill: "#8e5bd0", t, mood: game.done ? "happy" : wrong ? "dizzy" : game.shift ? "wow" : "silly", look: { x: 300, y: 470 } });
    },
  });
}

export function* demo(game, kit) {
  let told = 0, lit = false;
  yield { tell: told++, wait: 1 };
  yield { tell: told++, wait: 1 };
  yield { tell: told++, wait: 1 };
  while (!kit.won) {
    const link = game.link;
    if (game.kind() === "light" && !lit) { lit = true; while (told < 5) yield { tell: told++ }; yield { tell: told++ }; }
    while (!game.counted()) yield { wait: 0.1 };
    const slide = { slide: ["wheel", game.n()], for: 1.6 };
    yield told === 3 ? { ...slide, tell: told++ } : slide;
    while (game.link === link && !kit.won) yield { wait: 0.1 };
    if (told === 4 && !kit.won) yield { tell: told++ };
  }
  while (told < 8) yield { tell: told++ };
  yield { wait: 1.5 };
}
