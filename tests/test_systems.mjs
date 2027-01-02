// Run: node tests/test_systems.mjs      Every system is counted in a second way.
import assert from "node:assert/strict";
import { Pen, W, H } from "../site/kit.js";
import { COLD, LAKE, ROOM, SYSTEMS, WOOD, WORDS, drawSystem, values } from "../site/knobs/systems.js";

const of = id => SYSTEMS.find(s => s.id === id), close = (a, b, e, what) => assert.ok(Math.abs(a - b) <= e, `${what}: ${a} and ${b}`);
const end = (id, k) => of(id).run(k).at(-1);

// the bath: the exact solution tells when the water reaches this level; it never gets above (q : a)²
for (const [q, a] of [[10, 1], [14, 1.2], [5, 1]]) { const root = Math.sqrt(end("bath", [q, a])[0]); assert.ok(root < q / a); close(-2 / a * root - 2 * q / a ** 2 * Math.log(1 - a * root / q), 60, 0.1, "bath"); }
assert.equal(end("bath", [20, 0.2])[0], 200, "a full bath does not grow");
// the boiler: a weak one never reaches 21 degrees and stops at To + P : k; and no energy gets lost
close(end("boiler", [3, 0, 0])[0], ROOM.out + 3 / ROOM.loss + (12 - 15) * Math.exp(-24 * ROOM.loss / ROOM.heat), 0.05, "boiler");
{ const run = of("boiler").run([8, 0.2, 1]), loss = ROOM.loss + 0.2 * ROOM.window, h = 24 / 240; let heat = 0, gone = 0; run.slice(1).forEach(([T, on], i) => { heat += 8 * h * (on + run[i][1]) / 2; gone += loss * h * (T + run[i][0]) / 2; }); close(heat - gone, ROOM.heat * (run.at(-1)[0] - 12), 3, "energy"); }
const jump = d => of("boiler").result(of("boiler").run([12, 0, d])); assert.ok(jump(0) < 2 && jump(1) < jump(2) && jump(2) < jump(3) && jump(3) > 10, "a later sensor makes a bigger swing");
// the lake: below r × K : 4 the shoal stops at the upper root, above it the lake gets empty
const most = LAKE.grow * LAKE.most / 4; assert.equal(most, 125);
close(end("lake", [100, 800])[0], LAKE.most * (1 + Math.sqrt(1 - 100 / most)) / 2, 5, "lake"); assert.equal(end("lake", [150, 600])[0], 0);
// foxes: one number never changes along the line
for (const [f, a] of [[6, 1], [40, 0.6]]) { const V = ([x, y]) => WOOD.young * x - WOOD.leave * Math.log(x) + WOOD.meet * y - a * Math.log(y), run = of("foxes").run([f, a]); for (const s of run) close(V(s), V(run[0]), 0.01, "foxes"); }
// the cold: the last number of people obeys the equation of Kermack and McKendrick
for (const [c, d] of [[10, 4], [6, 5]]) { const R = c * COLD.chance * d, [s, , sum] = end("cold", [c, d]); close(Math.log(s / (COLD.people - COLD.first)), -R * (COLD.people - s) / COLD.people, 0.05, "cold"); close(s + sum, COLD.people, 1e-6, "people"); }
// money: the closed formula of a series
for (const [w, r] of [[45, 5], [20, 10]]) { const i = r / 1200; close(end("money", [w, r])[0], w * ((1 + i) ** 60 - 1) / i, 0.01, "money"); }

const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (() => {}), set: (o, k, v) => { o[k] = v; return true; } }), count = s => s.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
for (const s of SYSTEMS) {
  const first = s.dials.map(d => d[3]), grid = s.dials.reduce((list, [a, b]) => list.flatMap(k => [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(x => [...k, a + x * (b - a)])), [[]]);
  assert.ok(!s.good(s.run(first)), `${s.id}: solved before the play`);
  let good = 0;
  for (const k of grid) { const run = s.run(k); assert.equal(run.length, 241); assert.ok(run.flat().every(Number.isFinite), s.id); if (s.good(run)) good++; }
  assert.ok(good >= 2 && good / grid.length < 0.6, `${s.id}: ${good} of ${grid.length} settings fulfil the wish`);
  for (const lang of ["pl", "en"]) {
    const w = WORDS[s.id][lang];
    assert.equal(w.dials.length, s.dials.length); assert.equal(w.lines.length, s.lines.length); assert.ok(w.result.includes("{x}"));
    for (const text of [w.ask, w.why, w.real, w.name]) for (const x of text.split(/(?<=[.?!])\s+/)) assert.ok(count(x) <= 12, `${count(x)}: ${x}`);
    const p = new Pen(ctx), run = s.run(first);
    for (const share of [0, 0.5, 1]) { drawSystem(p, 1, s.id, first, run, share, s.run(grid.at(-1))); for (const { s: text, box } of p.labels) assert.ok(box[0] >= 0 && box[2] <= W && box[3] <= H, `${s.id}: ${text}`); }
  }
  console.log(`ok   ${s.id}: ${good} of ${grid.length} settings fulfil the wish`);
}
