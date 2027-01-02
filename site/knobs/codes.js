// Universes as codes, physics as a cipher, and chance that the child defines. Pure functions, the same result on every computer:
// only + - * / and the square root touch the numbers of the simulation, and IEEE 754 fixes these to the last bit.
import { KNOBS } from "./physics.js";

export const STEP = 0.01, REACH = 300; // a knob stands on a whole step: its factor is 10^(step * STEP), step from -REACH to REACH
export const factors = steps => Object.fromEntries(KNOBS.map((name, i) => [name, 10 ** (steps[i] * STEP)]));

// ---------------------------------------------------------------- short codes to copy by hand onto another screen
const SIGNS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // without I, L, O and U, which look like other signs
const KINDS = { // W a universe; F a wave a, b, c; M a mission: the universe of its maker and which of the five things must agree
  W: Array(KNOBS.length).fill([-REACH, REACH]), F: [[1, 8], [1, 8], [-4, 4]], M: [...Array(KNOBS.length).fill([-REACH, REACH]), [1, 31]],
  D: [[0, 40], [0, 60], [0, 40], [0, 30], [0, 20], [0, 4]], // a planet that somebody designed, see design.js
};

const control = text => SIGNS[[...text].reduce((sum, s, i) => (sum * 7 + s.charCodeAt(0) * (i + 3)) % 31, 5)];

export function encode(kind, values) {
  let n = 0n, size = 1n;
  KINDS[kind].forEach(([low, high], i) => { n += BigInt(values[i] - low) * size; size *= BigInt(high - low + 1); });
  let body = "";
  for (let left = size - 1n; left > 0n; left /= 32n) { body = SIGNS[Number(n % 32n)] + body; n /= 32n; }
  const text = kind + body;
  return (text + control(text)).replace(/(.{4})(?=.)/g, "$1-");
}
export function decode(code) { // null for anything that is not a code
  const text = String(code).slice(0, 40).toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1"), kind = text[0], limits = KINDS[kind];
  if (!Object.hasOwn(KINDS, kind ?? "") || control(text.slice(0, -1)) !== text.at(-1) || encode(kind, limits.map(([low]) => low)).replaceAll("-", "").length !== text.length) return null;
  let n = 0n;
  for (const s of text.slice(1, -1)) { const v = SIGNS.indexOf(s); if (v < 0) return null; n = n * 32n + BigInt(v); }
  const values = limits.map(([low, high]) => { const size = BigInt(high - low + 1), v = Number(n % size) + low; n /= size; return v; });
  return n === 0n ? { kind, values } : null;
}

// ---------------------------------------------------------------- the planet cipher
// Two stars stand still and a planet flies between them. The five knobs set the masses, the start and the speed. Such a path is chaotic:
// one step of one knob changes it completely. The place of the planet at each letter tells how far the letter moves in the alphabet.
// It is a toy: nobody has proved that it is hard to break, so the page tells the child to keep real passwords out of it.
export const ALPHABET = { pl: "AĄBCĆDEĘFGHIJKLŁMNŃOÓPQRSŚTUVWXYZŹŻ", en: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" };
const WARM = 2400, STRIDE = 120, DT = 1 / 256, SOFT = 0.02;

export function flight(steps, letters) { // the places of the planet, one for each letter, and the path between them
  const u = steps.map(s => (s + REACH) / (2 * REACH)); // 0 to 1
  let x = 0.1 + 0.3 * u[0], y = 0.5 + 0.4 * u[1], vx = 0.2 + 0.5 * u[2], vy = 0.1 * u[3];
  const left = 1 + 0.5 * u[4], right = 1.1, places = [], path = [];
  const pull = () => {
    const a = x + 1, b = x - 1, p = a * a + y * y + SOFT, q = b * b + y * y + SOFT, f = left / (p * Math.sqrt(p)), g = right / (q * Math.sqrt(q));
    return [-f * a - g * b, -(f + g) * y];
  };
  let [ax, ay] = pull();
  for (let i = 1; i <= WARM + STRIDE * letters; i++) {
    vx += ax * DT / 2; vy += ay * DT / 2; x += vx * DT; y += vy * DT;
    [ax, ay] = pull();
    vx += ax * DT / 2; vy += ay * DT / 2;
    if (i > WARM - 400 && i % 4 === 0) path.push([x, y]);
    if (i > WARM && (i - WARM) % STRIDE === 0) places.push([x, y]);
  }
  return { places, path };
}
const whole = (v, size) => { const part = Math.abs(v) * 65536; return Math.floor((part - Math.floor(part)) * size); }; // far digits, where the chaos lives

export function cipher(text, steps, lang, back = false) {
  const signs = ALPHABET[lang], clean = [...text.toUpperCase()], { places } = flight(steps, clean.filter(s => signs.includes(s)).length);
  let i = 0;
  return clean.map(s => {
    const at = signs.indexOf(s);
    if (at < 0) return s;
    const [x, y] = places[i++], shift = (whole(x, signs.length) + whole(y, signs.length)) % signs.length;
    return signs[(at + (back ? signs.length - shift : shift)) % signs.length];
  }).join("");
}
// A word makes a universe, a universe makes a cipher, the cipher makes the next universe.
export function born(text) {
  const bytes = new TextEncoder().encode(text.toUpperCase().trim());
  return KNOBS.map((_, k) => {
    let h = 0x811c9dc5 ^ (k * 0x9e3779b1 >>> 0);
    for (const b of bytes) h = Math.imul(h ^ b, 0x01000193) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0;
    return ((h ^ (h >>> 13)) >>> 0) % (2 * REACH + 1) - REACH;
  });
}

// ---------------------------------------------------------------- chance that the child makes: five numbers from 0 to 1
export const machine = (a, c, start, count = KNOBS.length, m = 101) => { // the same start gives the same numbers
  const out = [];
  for (let i = 0, x = start % m; i < count; i++) { x = (a * x + c) % m; out.push(x / (m - 1)); }
  return out;
};
export const taps = times => times.slice(1).map((t, i) => Math.round(t - times[i]) % 100 / 99); // the last two digits of the milliseconds between taps
