// Run: node tests/test_predict.mjs
import assert from "node:assert/strict";
import { Pen } from "../site/kit.js";
import { SYSTEMS, WORDS, drawPredict, miss, round, truth } from "../site/knobs/predict.js";

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} and ${b}`);
near(truth("drop", { g: 9.8 }), 42 - 19.6); near(truth("swing", { T: 2 }), -50); near(truth("video", { r: 2 }), 512); near(truth("moon", { day: 29.53 - 21 }), 0);
assert.ok(truth("tea", { room: 20, k: 0.05 }) > 20);
let wide = 0; for (let i = 0; i < 400; i++) wide += truth("walk", { seed: i * 97 }) ** 2; // the mean square of a walk of 60 steps is 60
assert.ok(wide / 400 > 45 && wide / 400 < 75, `walk: ${wide / 400}`);

const paper = new Proxy({ globalAlpha: 1 }, { get: (o, n) => n in o ? o[n] : (...a) => { for (const v of a.flat()) assert.ok(typeof v !== "number" || Number.isFinite(v), String(n)); return { width: 10 }; }, set: (o, n, v) => { assert.ok(!/undefined|NaN/.test(String(v)), `${String(n)} = ${v}`); o[n] = v; return true; } });
const pen = new Pen(paper);
for (const s of SYSTEMS) {
  for (let n = 0; n < 60; n++) {
    const k = round(s.id, n), v = truth(s.id, k);
    assert.ok(v >= s.range[0] && v <= s.range[1], `${s.id}, round ${n}: ${v} is on the scale`);
    assert.deepEqual(round(s.id, n), k); near(miss(s.id, k, v), 0);
    for (const open of [0, 0.4, 1]) drawPredict(pen, n * 0.37, s.id, s.range[0] + n, k, open);
  }
  for (const lang of ["pl", "en"]) { const w = WORDS[s.id][lang]; for (const key of Object.keys(w.parts)) assert.ok(s.formula.includes(key), `${s.id}: ${key}`); for (const x of [w.name, w.ask, ...w.rule.split(/(?<=[.!?])\s+/)]) assert.ok(x.split(/\s+/).length <= 17, x); }
}
console.log(`ok   predict: ${SYSTEMS.length} systems, 60 rounds each`);
