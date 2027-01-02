// The missions of the knobs. solved(k, w, past) looks at the universe w of the knobs k. key is one solution in steps of 1/100 of a power
// of ten; the page never shows it, the test turns the knobs there. past.broken: the child has thrown a universe whose Sun does not shine.
import { parse } from "./formula.js";
import { HOME, KNOBS, kind, orbit, shape } from "./physics.js";

const near = (a, b) => Math.abs(Math.log(a / b)) < 0.03;
const ours = new Set(["home", "garden"]);

export const MISSIONS = [
  { id: "roof", solved: (k, w) => w.jump >= 2.5, key: { G: -100 } },
  { id: "heavy", solved: (k, w) => w.gravity >= 5 && w.planet !== "crushed" && w.planet !== "hole", key: { G: 80 } },
  { id: "neon", solved: (k, w) => w.line >= 500 && w.line <= 565, key: { m: 9 } },
  { id: "violet", solved: (k, w) => w.line >= 380 && w.line <= 440, key: { m: 20 } },
  { id: "hair", solved: (k, w) => w.atom >= 9e5, key: { h: 300 } },
  { id: "bricks", solved: (k, w) => w.elements >= 5 && w.elements <= 10 && w.star === "shines", key: { c: -120 } },
  { id: "oldsun", solved: (k, w) => w.life >= 1e13 && w.star === "shines", key: { h: 110 } },
  { id: "mend", solved: (k, w, past) => past.broken && ours.has(kind(w)), key: {}, past: { broken: true } },
  { id: "hide", solved: (k, w) => w.planet === "hole", key: { G: 300, c: -300 } },
  { id: "both", solved: (k, w) => w.jump >= 1 && w.star === "shines" && w.planet === "good", key: { G: -62, m: 60 } },
  { id: "twins", solved: (k, w) => KNOBS.filter(n => !near(k[n], HOME[n])).length >= 2 && near(w.alpha, 0.0072973526) && near(w.alphaG, 5.906149e-39) && near(w.beta, 5.446170e-4),
    key: { G: 60, h: 60, e: 30 } },
];
export const broken = w => !ours.has(kind(w));

// The missions of the own law of force. The planet feels F / m. law: {text, values, v}; the test flies each key.
export const START = { text: "G*M*m/r^2", values: {}, v: 1 };
export const LAWS = [
  { id: "ellipse", solved: s => s.shape === "ellipse", key: { ...START, v: 0.8 } },
  { id: "free", solved: s => s.shape === "leaves", key: { ...START, v: 1.5 } },
  { id: "flower", solved: s => s.shape === "flower", key: { text: "G*M*m/r^2 + k*r", values: { k: 0.3 }, v: 0.8 } },
  { id: "spring", solved: s => s.shape === "spring", key: { text: "k*r", values: { k: 1 }, v: 0.6 } },
  { id: "weight", solved: s => s.letters.includes("m") && s.values.m >= 2 && s.same, key: { ...START, values: { m: 3 } } }, // same: the path of the mass 1
];
export function fly({ text, values = {}, v = 1 }) {
  const { letters, run } = parse(text), all = Object.fromEntries(letters.map(l => [l, values[l] ?? 1])), pull = m => r => run({ ...all, m, r }) / m;
  const path = orbit(pull(all.m ?? 1), { v, turns: 10, steps: 360 }), light = all.m === undefined || all.m === 1 ? path : orbit(pull(1), { v, turns: 10, steps: 360 });
  const [a, b] = [path.points.at(-1), light.points.at(-1)];
  return { ...path, letters, values: all, run, shape: shape(path), same: path.points.length === light.points.length && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-3 };
}

// A mission that a child has made: its own universe and a mask of the things that must agree. The maker's universe is the proof that it can be done.
export const THINGS = ["jump", "star", "planet", "neon", "bricks"];
const seenLine = w => !w.relativistic && w.line >= 380 && w.line <= 750;
const SAME = {
  jump: (a, b) => Math.abs(Math.log(a.jump / b.jump)) < 0.1, star: (a, b) => a.star === b.star, planet: (a, b) => a.planet === b.planet,
  neon: (a, b) => seenLine(a) === seenLine(b) && (!seenLine(a) || Math.abs(a.line - b.line) <= 12), bricks: (a, b) => Math.abs(a.elements - b.elements) <= 4,
};
export const agrees = (w, goal, mask) => THINGS.every((name, i) => !(mask >> i & 1) || SAME[name](w, goal));
