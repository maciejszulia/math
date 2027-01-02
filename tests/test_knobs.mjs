// The Universe Knobs: physics, formulas, codes, ciphers, missions and texts.   node tests/test_knobs.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KNOBS, KINDS, HOME, SI, atom, colour, kind, orbit, pure, roll, world } from "../site/knobs/physics.js";
import { LONGEST, Mistake, parse } from "../site/knobs/formula.js";
import { ALPHABET, REACH, born, cipher, decode, encode, factors, flight, machine, taps } from "../site/knobs/codes.js";
import { corners, edges, slice, turn } from "../site/knobs/four.js";
import { LAWS, MISSIONS, START, THINGS, agrees, broken, fly } from "../site/knobs/missions.js";

const close = (a, b, share = 1e-6) => assert.ok(Math.abs(a / b - 1) < share, `${a} is not ${b}`);
let seed = 7;
const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647, steps = () => KNOBS.map(() => Math.round((2 * rnd() - 1) * REACH) + 0);

// our universe, against the published numbers (CODATA 2022)
const home = world(HOME), a = atom(HOME);
close(1 / home.alpha, 137.035999, 1e-6);
close(a.size, 5.29177210544e-11, 1e-8);
close(a.energy / SI.e, 13.605693, 1e-6);
close(home.line, 656.11, 1e-4); // the red line of hydrogen for a nucleus that does not move
close(home.hole * SI.earthRadius, 8.87e-3, 1e-3); // the Earth as a black hole: 9 mm
assert.equal(kind(home), "home");
assert.ok(home.lightest > 0.08 && home.lightest < 0.3 && home.heaviest > 50 && home.heaviest < 200, "the lightest and the heaviest star");

// a second way: every number without a unit must follow from alpha, alphaG and beta alone, whatever the single knobs do
for (let i = 0; i < 300; i++) {
  const k = factors(steps()), w = world(k), p = pure(k);
  close(w.jump / home.jump, p.alpha / p.alphaG / (home.alpha / home.alphaG), 1e-9);
  close(w.jump / home.jump, k.e ** 2 / k.G, 1e-9); // energy of the muscles against the weight
  close(w.line / home.line, k.h ** 3 * k.c / (k.m * k.e ** 4), 1e-9);
  close(w.hole / home.hole, p.alphaG * p.alpha * p.beta / (home.alphaG * home.alpha * home.beta), 1e-9);
  const s = 10 ** (rnd() - 0.5), twin = world({ ...k, h: k.h * s * s, e: k.e * s, G: k.G * s * s }); // the same three numbers
  for (const name of ["planet", "star", "elements"]) assert.equal(twin[name], w[name]);
  close(twin.jump, w.jump, 1e-9);
  const beat = x => x.h / (x.m * x.c ** 2); // one tick of an electron
  close(twin.life / beat({ ...k, h: k.h * s * s }), w.life / beat(k), 1e-9); // the Sun lives the same number of ticks
}
const seen = new Set();
for (let i = 0; i < 20000; i++) {
  const w = world(roll(KNOBS.map(rnd), 2.5));
  for (const [name, v] of Object.entries(w)) assert.ok(typeof v !== "number" || Number.isFinite(v), `${name} = ${v}`);
  assert.ok(KINDS.includes(kind(w)));
  seen.add(kind(w));
}
assert.deepEqual([...KINDS].filter(k => k !== "home" && !seen.has(k)), [], "every kind of universe can be thrown");
assert.equal(colour(200), null);
for (let nm = 380; nm <= 750; nm++) assert.match(colour(nm), /^#[0-9a-f]{6}$/);

// a planet under 1/r^2 comes back to its start (Kepler); under another law it draws a flower
const period = v => { const a = 1 / (2 - v * v); return a ** 1.5; }; // in turns of the circle: the second way
for (const v of [1, 0.8, 1.15]) {
  const turns = period(v), { points, end } = orbit(r => 1 / r ** 2, { v, turns, steps: 4000 }), [x, y] = points.at(-1);
  assert.equal(end, "flies");
  assert.ok(Math.hypot(x - 1, y) < 0.01, `v = ${v}: the planet misses its start by ${Math.hypot(x - 1, y)}`);
}
assert.equal(orbit(r => 1 / r ** 2, { v: 1.5, turns: 20 }).end, "leaves");
assert.equal(orbit(() => NaN).end, "unknown");
assert.ok(orbit(() => 0).points.length > 1 && orbit(() => Infinity).end === "unknown");

// formulas
const value = (text, v = {}) => parse(text).run(v);
for (const [text, want, v] of [["2+3*4", 14], ["2^3^2", 512], ["-2^2", -4], ["(1+2)(3+4)", 21], ["2x", 6, { x: 3 }], ["G M m / r^2", 6, { G: 1, M: 6, m: 4, r: 2 }], ["GMm/r²", 6, { G: 1, M: 6, m: 4, r: 2 }],
  ["y = a·sin(b·x)", 0, { a: 2, b: 1, x: 0 }], ["F(r) = 1/r^-2", 9, { r: 3 }], ["1,5 + 0.5", 2], ["sqrt(16) + abs(-3)", 7], ["cos(pi)", -1], ["8:2−1", 3], ["r1+r2", 3, { r1: 1, r2: 2 }], ["2e3", 2000], ["a/b/c", 2, { a: 12, b: 3, c: 2 }]]) close(value(text, v) + 10, want + 10);
assert.deepEqual(parse("F = G*M*m/r^2 + k*r").letters, ["G", "M", "m", "r", "k"]);
for (const [text, key] of [["", "empty"], ["2+", "end"], ["(1+2", "bracket"], ["1+2)", "bracket"], ["a # b", "sign"], ["sin", "bracket"], ["*3", "end"], ["a+b+c+d+f+g+h+i+j+k+l", "many"], ["1".repeat(LONGEST + 1), "long"]])
  assert.throws(() => parse(text), e => e instanceof Mistake && e.key === key, `"${text}" should be a mistake "${key}"`);
for (let i = 0; i < 20000; i++) { // noise never breaks the reader
  const text = Array.from({ length: 1 + Math.floor(rnd() * 14) }, () => "0123456789.,+-*/^()rxGMk sincosqrt=²π$é"[Math.floor(rnd() * 39)]).join("");
  try { const { letters, run } = parse(text); assert.equal(typeof run(Object.fromEntries(letters.map(l => [l, 1]))), "number"); } catch (e) { assert.ok(e instanceof Mistake, `"${text}": ${e}`); }
}
for (const text of ["constructor", "__proto__", "toString(1)", "alert(1)", "window"]) try { parse(text).run({}); } catch (e) { assert.ok(e instanceof Mistake); }

// codes
for (let i = 0; i < 2000; i++) {
  const s = steps(), code = encode("W", s);
  assert.deepEqual(decode(code), { kind: "W", values: s });
  assert.deepEqual(decode(code.toLowerCase().replaceAll("-", " ")), { kind: "W", values: s });
}
assert.deepEqual(decode(encode("F", [3, 8, -4])), { kind: "F", values: [3, 8, -4] });
let accepted = 0;
for (let i = 0; i < 3000; i++) { // one wrong sign is noticed
  const code = encode("W", steps()).split(""), at = Math.floor(rnd() * code.length), old = code[at];
  code[at] = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"[Math.floor(rnd() * 32)];
  if (old !== "-" && code[at] !== old && decode(code.join(""))) accepted++;
}
assert.ok(accepted < 60, `${accepted} of 3000 wrong codes pass`);
for (const bad of ["", "W", "hello", null, "W".repeat(99), "X123", "W000-0000-000!", "constructor"]) assert.equal(decode(bad), null);

// the planet cipher
for (const lang of ["pl", "en"]) {
  const text = lang === "pl" ? "ZAŻÓŁĆ GĘŚLĄ JAŹŃ, KOSMOS 2027!" : "THE QUICK BROWN FOX JUMPS, 2027!";
  let same = 0, letters = 0;
  const counts = Array(ALPHABET[lang].length).fill(0);
  for (let i = 0; i < 60; i++) {
    const s = steps(), secret = cipher(text, s, lang);
    assert.equal(cipher(secret, s, lang, true), text);
    const other = s.map((v, k) => k === i % KNOBS.length ? (v < REACH ? v + 1 : v - 1) : v), wrong = cipher(secret, other, lang, true); // one knob, one step
    [...text].forEach((c, j) => { if (ALPHABET[lang].includes(c)) { letters++; same += wrong[j] === c; counts[(ALPHABET[lang].indexOf(secret[j]) - ALPHABET[lang].indexOf(c) + counts.length) % counts.length]++; } });
    for (const [x, y] of flight(s, 20).path) assert.ok(Math.hypot(x, y) < 8, "the planet stays");
  }
  assert.ok(same / letters < 0.12, `${lang}: with a knob one step away ${(100 * same / letters).toFixed(0)} % of the letters are right`);
  assert.ok(Math.max(...counts) < 2.2 * letters / counts.length, `${lang}: one shift is too frequent`);
}
assert.deepEqual(born("Kosmos "), born("KOSMOS"));
assert.notDeepEqual(born("KOSMOS"), born("KOSMOZ"));
for (let i = 0, text = "KAGANEK"; i < 50; i++) { const u = born(text); assert.ok(u.every(v => Number.isInteger(v) && Math.abs(v) <= REACH)); text = cipher(text, u, "pl"); }
assert.deepEqual(machine(3, 7, 5), machine(3, 7, 5));
assert.ok(machine(3, 7, 5).every(v => v >= 0 && v <= 1) && taps([0, 120, 333, 400, 1000, 1001]).length === 5);

// missions: each one has a solution and none is done at the start
for (const m of MISSIONS) {
  const k = { ...HOME, ...factors(KNOBS.map(n => m.key[n] ?? 0)) };
  assert.ok(m.solved(k, world(k), m.past ?? {}), `mission ${m.id}: the key does not solve it`);
  assert.ok(!m.solved(HOME, home, {}), `mission ${m.id} is done before it starts`);
}
assert.ok(broken(world({ ...HOME, G: 0.01 })) && !broken(home));
assert.equal(fly(START).shape, "circle");
for (const law of LAWS) {
  assert.ok(law.solved(fly(law.key)), `law ${law.id}: the key gives ${fly(law.key).shape}`);
  assert.ok(!law.solved(fly(START)), `law ${law.id} is done before it starts`);
}
assert.equal(fly({ text: "1/r^2.5", v: 0.8 }).shape === "ellipse", false); // Bertrand: only 1/r^2 and r close for every start
assert.equal(fly({ text: "sqrt(0-r)" }).shape, "unknown");

// a mission of a child: its own universe solves it, and something else does not
for (let i = 0; i < 2000; i++) {
  const s = steps(), mask = 1 + Math.floor(rnd() * 31), goal = world(factors(s));
  assert.deepEqual(decode(encode("M", [...s, mask])), { kind: "M", values: [...s, mask] });
  assert.ok(agrees(goal, goal, mask));
}
const others = Array.from({ length: 200 }, () => world(factors(steps())));
for (const [i, name] of THINGS.entries()) assert.ok(others.some(o => !agrees(home, o, 1 << i)), `${name} tells no worlds apart`);

// the fourth dimension: corners and edges of a cube in n dimensions, and a turn keeps every length
for (let n = 0; n <= 4; n++) { assert.equal(corners(n).length, 2 ** n); assert.equal(edges(n).length, n * 2 ** (n - 1)); }
for (const c of corners(4)) close(Math.hypot(...turn(turn(c, 0, 3, rnd() * 6), 1, 2, rnd() * 6)), 2, 1e-12);
close(slice(0.6), 0.8);

// a designed planet: Earth comes out as Earth, and every slider gives a number
const { EARTH, LIMITS, WORDS: PLANET, design } = await import("../site/knobs/design.js");
const earth = design(EARTH);
close(earth.year, 1, 1e-9); assert.ok(Math.abs(earth.warm - 15) < 1.5); assert.equal(earth.kind, "garden");
assert.ok(Math.abs(design({ ...EARTH, far: 36, size: 9, air: 0 }).warm + 63) < 12); // about Mars: 1.52 distances, no blanket of air
const planets = new Set();
for (let i = 0; i < 4000; i++) {
  const d = Object.fromEntries(Object.entries(LIMITS).map(([k, [a, b]]) => [k, a + Math.floor(rnd() * (b - a + 1))])), w = design(d);
  for (const k of ["warm", "year", "jump", "disc", "star"]) assert.ok(Number.isFinite(w[k]), k);
  assert.deepEqual(decode(encode("D", Object.values(d))), { kind: "D", values: Object.values(d) });
  planets.add(w.kind);
}
assert.deepEqual([...planets].sort(), Object.keys(PLANET.pl.kinds).sort());

// formulas: the picture and a second way of counting agree
const { FORMULAS, TRIANGLES, WORDS: FORMULA } = await import("../site/knobs/formulas.js");
for (const f of FORMULAS) { const [a, b] = f.value(); assert.ok(Math.abs(a - b) <= 1e-5 * Math.abs(a), `${f.id}: ${a} and ${b}`); assert.ok(FORMULA[f.id].pl && FORMULA[f.id].en, f.id); }
const inside = ([x, y], q) => { const s = q.map(([a, b], i) => { const [c, d] = q[(i + 1) % 3]; return Math.sign((c - a) * (y - b) - (d - b) * (x - a)); }); return Math.abs(s[0] + s[1] + s[2]) === 3; };
for (let i = 0; i < 4000; i++) { // after the slide the triangles do not cover each other, a² or b²
  const q = [rnd() * 320, rnd() * 320], n = TRIANGLES.filter(({ at, by }) => inside(q, at.map(([x, y]) => [x + by[0], y + by[1]]))).length, free = (q[0] < 130 && q[1] > 190) || (q[0] > 130 && q[1] < 190);
  assert.equal(n, free ? 0 : 1, `${q}`);
}

// light cones: a star at 3 light-years needs 6 years, twice the radius gives 4 times the tiles and 8 times the cubes
const { CONES, WORDS: CONE, bend, cubes, reach, tiles } = await import("../site/knobs/cone.js");
assert.equal(reach(6), 3); close(tiles(2) / tiles(1), 4); close(cubes(2) / cubes(1), 8); close(bend(2, 1) / bend(1, 2), 4);

// texts: the same keys in both languages, short sentences, nothing that frightens
const { T } = await import("../site/knobs/texts.js");
const BANNED = /przegr|błąd|źle|umar|śmier|krew|zabij|\b(?:lose|lost|wrong|dead|death|kill)\b|\u00b7|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/iu;
const leaves = (o, path = "") => typeof o === "string" ? [[path, o]] : Object.entries(o).flatMap(([k, v]) => leaves(v, `${path}.${k}`));
const both = lang => [...leaves(T[lang]), ...leaves(PLANET[lang], ".planet"), ...FORMULAS.flatMap(f => leaves(FORMULA[f.id][lang], `.${f.id}`)), ...CONES.flatMap(c => leaves(CONE[c.id][lang], `.${c.id}`))];
const [pl, en] = [both("pl"), both("en")];
assert.deepEqual(pl.map(x => x[0]), en.map(x => x[0]));
{ // a key written twice silently hides its first text
  const source = readFileSync(new URL("../site/knobs/texts.js", import.meta.url), "utf8").replace(/"(?:[^"\\]|\\.)*"/g, '""').replace(/\/\/.*$/gm, ""), open = [], twice = [];
  for (const [, brace, key] of source.matchAll(/([{}])|([\w$]+):/g)) {
    if (brace === "{") open.push(new Set()); else if (brace === "}") open.pop();
    else { if (open.at(-1)?.has(key)) twice.push(key); open.at(-1)?.add(key); }
  }
  assert.deepEqual(twice, []);
}
for (const [where, text] of [...pl, ...en]) {
  assert.ok(text.trim() && !BANNED.test(text), `${where}: "${text}"`);
  for (const s of text.split(/(?<=[.!?:])\s+/)) assert.ok(s.split(/\s+/).length <= 12, `${where}: too long: "${s}"`);
}
for (const t of [T.pl, T.en]) {
  for (const m of [...MISSIONS, ...LAWS]) for (const key of ["ask", "hint", "done", "real"]) assert.ok(t.missions[m.id][key], `${m.id}.${key}`);
  for (const k of KINDS) assert.ok(t.kinds[k].name && t.kinds[k].say);
  for (const k of KNOBS) assert.ok(t.knobs[k].name && t.knobs[k].say);
}
console.log(`ok   knobs: ${MISSIONS.length} missions, ${KINDS.length} kinds of universes`);

// every tab has its literature: the cards in notes/, the games in books.js
{
  const { BOOKS } = await import("../site/knobs/books.js"), { T } = await import("../site/knobs/texts.js"), { existsSync } = await import("node:fs");
  for (const tab of Object.keys(T.pl.tabs)) assert.ok(BOOKS[tab] || existsSync(new URL(`../site/knobs/notes/${tab}.json`, import.meta.url)), `no books: ${tab}`);
  for (const [tab, list] of Object.entries(BOOKS)) { assert.ok(list.length >= 2 && T.pl.tabs[tab], tab); for (const [who, title, year, url] of list) assert.ok(who && title && year > 1600 && url.startsWith("https://"), title); }
}
