// Print and play: the texts, the puzzle geometry and every picture.   node tests/test_print.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Pen, W, H } from "../site/kit.js";
import { ART, BABY, T, cut, inside, near, picture } from "../site/print.js";

// texts: short sentences, no sign that does not belong here, a child has no "mum and dad" in any of them
const BANNED = /\bmam[aąęyo]\b|\bmamie\b|\btat[aąęyo]\b|\btacie\b|rodzic|dziś|\u00b7|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/iu;
const CHILD = /przegr|błąd|źle|umar|śmier|krew|zabij/iu;
const leaves = (o, path = "") => typeof o === "string" ? [[path, o]] : Object.entries(o).flatMap(([k, v]) => leaves(v, `${path}.${k}`));
function sentences([where, text], most) {
  assert.ok(text.trim() && !BANNED.test(text), `${where}: "${text}"`);
  for (const s of text.split(/(?<=[.!?:])\s+/)) {
    const n = s.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
    assert.ok(n <= most, `${where}: ${n} words, at most ${most}: "${s}"`);
  }
}
for (const leaf of leaves(T.pl)) {
  const adult = /\.(adults|source)\b/.test(leaf[0]);
  sentences(leaf, adult ? 25 : 12);
  if (!adult) assert.ok(!CHILD.test(leaf[1]), `${leaf[0]}: "${leaf[1]}"`);
}
assert.deepEqual(Object.keys(T.pl.art).sort(), Object.keys(ART).sort());
assert.deepEqual(Object.keys(T.pl.babies.names).sort(), Object.keys(BABY).sort());
assert.equal(Object.keys(ART).length, 10);
assert.equal(Object.keys(BABY).length, 8);

const ages = JSON.parse(readFileSync(new URL("../site/ages.json", import.meta.url), "utf8"));
const web = url => assert.match(url, /^https:\/\/\S+$/);
for (const leaf of [...leaves(ages.note), ...ages.stages.flatMap(s => leaves(s.pl, s.id)), ...ages.lessons.flatMap(l => leaves(l.pl, l.id)), ...leaves(ages.carers.pl, "carers")]) sentences(leaf, 25);
assert.deepEqual(ages.stages.map(s => s.id), ["0-1", "1-3", "3-6", "7-9", "9-12", "12-15"]);
for (const s of ages.stages) {
  assert.deepEqual(Object.keys(s.pl), ["name", "learns", "helps", "screen", "here"], s.id);
  assert.equal(s.pl.helps.length, 3, s.id);
  assert.ok(s.sources.length, s.id);
  s.sources.forEach(web);
}
assert.equal(ages.lessons.length, 7);
for (const l of ages.lessons) {
  assert.deepEqual(Object.keys(l.pl), ["name", "ai", "child", "limit"], l.id);
  web(l.source);
  if (l.limitSource) web(l.limitSource);
}
ages.carers.sources.forEach(web);

// puzzles: the pieces cover the picture without holes and without overlaps, and neighbours share their edges
let seed = 7;
const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647;
const area = points => Math.abs(points.reduce((sum, [x, y], i) => { const [a, b] = points[(i + 1) % points.length]; return sum + x * b - a * y; }, 0)) / 2;
const rounded = points => points.map(([x, y]) => `${x.toFixed(6)},${y.toFixed(6)}`);
for (const n of [2, 3, 4, 5]) for (let round = 0; round < 20; round++) {
  const parts = cut(n, W, H, rnd);
  assert.equal(parts.length, n * n);
  assert.ok(Math.abs(parts.reduce((sum, p) => sum + area(p.points), 0) - W * H) < 1e-6, `${n}: the areas do not add up`);
  const at = (c, r) => parts[r * n + c];
  for (const p of parts) {
    const [top, right, bottom, left] = p.sides;
    for (const [side, border] of [[top, p.row === 0], [right, p.col === n - 1], [bottom, p.row === n - 1], [left, p.col === 0]])
      assert.equal(side.length === 2, border, `${n}: a tab belongs to every inner edge and to no outer edge`);
    if (p.col < n - 1) assert.deepEqual(rounded(right), rounded(at(p.col + 1, p.row).sides[3]).reverse());
    if (p.row < n - 1) assert.deepEqual(rounded(bottom), rounded(at(p.col, p.row + 1).sides[0]).reverse());
  }
  for (let i = 0; i < 600; i++) { // a second way: every point of the picture lies on exactly one piece
    const point = [rnd() * W, rnd() * H], owners = parts.filter(p => inside(point, p.points)).length;
    assert.equal(owners, 1, `${n}: point ${point} lies on ${owners} pieces`);
  }
  assert.ok(near(0, 0, n) && near(8, -8, n) && !near(W / n, 0, n) && !near(0, H / n, n)); // it jumps home, never from the next place
}

// pictures: each one draws on a canvas that complains about a number that is not finite
const check = (name, values) => { for (const v of values) if (typeof v === "number") assert.ok(Number.isFinite(v), `${name}(${values})`); };
const paper = () => new Proxy({ globalAlpha: 1 }, {
  get: (o, name) => name in o ? o[name] : (...values) => check(String(name), values.flat()),
  set: (o, name, value) => { assert.ok(!/undefined|NaN/.test(String(value)), `${String(name)} = ${value}`); o[name] = value; return true; },
});
for (const name of Object.keys(ART)) for (const colored of [false, true]) picture(new Pen(paper()), name, colored);
for (const draw of Object.values(BABY)) draw(new Pen(paper()));
console.log(`ok   print: ${Object.keys(ART).length} pictures, ${Object.keys(BABY).length} cards for babies, ${ages.stages.length} stages, ${ages.lessons.length} lessons`);
