// Run: node tests/test_news.mjs
import assert from "node:assert/strict";
import { Pen } from "../site/kit.js";
import { CARDS, EIGHT, POSITIONS, STARTS, TRUE, WORDS, colony, dance, drawNews, flight, glow, mixed, places, radius, signal, solved, turnCube } from "../site/knobs/news.js";

// the rover: the true place always stays, and a long drive leaves only this one
for (let d = 0; d <= 5; d += 0.1) assert.ok(places(d).includes(TRUE));
assert.equal(places(0).length, STARTS.length);
assert.deepEqual(places(5), [TRUE]);

// the figure of eight comes back after one period; a push breaks it
const back = dance(0, EIGHT, EIGHT / 1580).at(-1), start = dance(0, 0)[0];
back.forEach((v, i) => assert.ok(Math.abs(v - start[i]) < 0.02, `three: ${v} and ${start[i]}`));
const end = dance(0.3).at(-1), calm = dance(0).at(-1);
assert.ok(Math.max(...end.map((v, i) => Math.abs(v - calm[i]))) > 0.5);

// the comet: below 1 the path stays near, above 1 it runs away; the nearest point is always the same
for (const e of [0, 0.5, 0.9, 1.1, 6.1]) { assert.ok(Math.abs(radius(e, 0) - 1.36) < 1e-9); assert.equal(Math.max(...flight(e, 50).map(v => v[0])) > 30, e > 1, `comet ${e}`); }

// the ants: weak waking gives a flat line, strong waking gives waves
const sway = k => { const late = colony(k).slice(800); return (Math.max(...late) - Math.min(...late)) / (Math.max(...late) || 1); };
assert.ok(sway(1.3) < 0.1, `ants: ${sway(1.3)}`); assert.ok(sway(5) > 0.5, `ants: ${sway(5)}`);

assert.ok(glow(0) > 0 && glow(40) > glow(0) && glow(210) < 0.05);
assert.ok(signal(Math.PI / 2) >= 0.9975 - 1e-12 && signal(0) === 1);

// the cube: four equal turns change nothing, and the number of positions is exact
const key = s => s.map(x => [...x.at, ...x.n, x.colour].map(v => v + 0).join()).sort().join(" ");
for (const move of [["x", 1, 1], ["y", -1, -1], ["z", 1, 1]]) { let s = solved(); for (let i = 0; i < 4; i++) s = turnCube(s, move); assert.equal(key(s), key(solved())); }
assert.notEqual(key(mixed(20)), key(solved()));
const f = n => n < 2n ? 1n : n * f(n - 1n);
assert.equal(f(8n) * 3n ** 7n * f(12n) / 2n * 2n ** 11n, POSITIONS);

// the words: both languages, short sentences
for (const c of CARDS) for (const lang of ["pl", "en"]) {
  const w = WORDS[c.id][lang];
  assert.deepEqual(Object.keys(w), ["name", "slider", "parts", "why", "real", "ask", "answer"]);
  for (const k of ["name", "why", "real", "ask", "answer"]) for (const s of w[k].split(/(?<=[.!?])\s+/)) assert.ok(s.split(/\s+/).length <= 14, `${c.id}.${lang}.${k}: "${s}"`);
}

// every picture draws finite numbers
const paper = new Proxy({ globalAlpha: 1 }, { get: (o, n) => n in o ? o[n] : (...a) => { for (const v of a.flat()) assert.ok(typeof v !== "number" || Number.isFinite(v), String(n)); return { width: 10 }; }, set: (o, n, v) => { assert.ok(!/undefined|NaN/.test(String(v)), `${String(n)} = ${v}`); o[n] = v; return true; } });
const pen = new Pen(paper), slow = [];
for (const c of CARDS) { const [a, b, s] = c.range, from = performance.now(); let n = 0; for (let v = a; v <= b + 1e-9; v += Math.max(s, (b - a) / 40)) for (const t of [0, 0.7, 33.3]) { drawNews(pen, t, c.id, v); n++; } slow.push(`${c.id} ${((performance.now() - from) / n).toFixed(1)}`); }
console.log(`ok   news: ${CARDS.length} cards; ms for a picture: ${slow.join(", ")}`);
