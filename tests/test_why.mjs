// Run: node tests/test_why.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Pen, W, H } from "../site/kit.js";
import { ARROWS, STOPS, causes, drawWhy, layout, near, results, steps, touched, trip } from "../site/knobs/why.js";

const ids = Object.keys(STOPS), rooms = {}, count = s => s.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
assert.equal(new Set(Object.values(STOPS).map(s => s[0])).size, ids.length, "one card, one stop");
for (const [id, [address]] of Object.entries(STOPS)) { // every stop leads to a card that exists
  const [room, card] = address.split("/");
  if (card) assert.ok((rooms[room] ??= JSON.parse(readFileSync(new URL(`../site/knobs/notes/${room}.json`, import.meta.url))))[card], `${id}: no card ${address}`);
}
const seen = new Set();
for (const [a, b, pl, en] of ARROWS) {
  assert.ok(STOPS[a] && STOPS[b], `${a} > ${b}`);
  assert.ok(!seen.has(a + b), `twice: ${a} > ${b}`); seen.add(a + b);
  for (const text of [pl, en]) for (const s of text.split(/(?<=\.)\s+/)) assert.ok(count(s) <= 12 && /^\p{Lu}.*\.$/u.test(s), s);
}
// a cause never comes from its own result
const order = [], left = new Set(ids);
while (left.size) { const free = [...left].filter(id => causes(id).every(a => !left.has(a[0]))); assert.ok(free.length, `a circle among ${[...left]}`); free.forEach(id => { left.delete(id); order.push(id); }); }
assert.deepEqual(ids.filter(id => !causes(id).length).sort(), ["formula", "space"], "the beginnings");
for (const a of ids) for (const b of ids) assert.ok(steps(a, b) < 12, `${a} to ${b}`);
for (const a of ids) for (const r of [0, 0.5, 0.999]) { const n = steps(a, trip(a, () => r)); assert.ok(n >= 3 && n <= 5); }

// the picture: everything fits, nothing overlaps, a tap finds the stop
const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (() => {}), set: (o, k, v) => { o[k] = v; return true; } });
for (const id of ids) {
  const { up, down, w } = layout(id), all = [...up, ...down];
  assert.equal(all.length, near(id).length); assert.ok(up.length <= 3 && down.length <= 6, `${id}: ${up.length} causes, ${down.length} results`);
  for (const [n, x, y] of all) { assert.equal(touched(id, { x, y }), n); assert.ok(x - 94 >= 0 && x + 94 <= W && y - 33 >= 0 && y + 33 <= H, `${id}: ${n}`); }
  for (const [n, , , gap] of down) if (gap) for (const [m, x, y, g] of down) assert.ok(g || Math.abs(gap - x) >= w / 2 + 10, `${id}: the arrow to ${n} goes behind ${m}`);
  for (const lang of ["pl", "en"]) {
    const p = new Pen(ctx); drawWhy(p, 1, id, { lang, goal: id });
    for (const { s, box } of p.labels) assert.ok(box[0] >= 0 && box[2] <= W && box[2] - box[0] <= 236, `${id} ${lang}: ${s} ${Math.round(box[2] - box[0])}`);
  }
}
assert.ok(!results("star").length);
console.log(`why: ${ids.length} stops, ${ARROWS.length} arrows, ok`);
