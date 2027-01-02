// The cards about waves, current and quanta: physics, texts and pictures.   node tests/test_light.mjs
import assert from "node:assert/strict";
import { Pen, W, H } from "../site/kit.js";
import * as L from "../site/knobs/light.js";

const near = (a, b, eps, what) => assert.ok(Math.abs(a - b) <= eps, `${what}: ${a} is not ${b}`);

// ---------------------------------------------------------------- physics against known values
near(L.shallowSpeed(0.1), 0.99, 0.005, "wave speed in 10 cm of water");
near(L.wavelength(1, 2), 0.5, 1e-12, "v = f times lambda");
near(L.heard(700, 0), 700, 1e-9, "a car at rest");
near(L.heard(700, 34.3), 700 / 0.9, 1e-9, "a car that comes at a tenth of the speed of sound");
assert.ok(L.heard(700, 30, -1) < 700, "a car that leaves sounds lower");
near(L.wavePair(2, 1.2, 0.8), 1, 1e-9, "paths that differ by one wave");
near(L.wavePair(2, 1.6, 0.8), 0, 1e-9, "paths that differ by half a wave");
assert.equal(L.quietLines(1.6, 0.8), 4);
near(L.refracted(45), 32.04, 0.02, "45 degrees into water");
near(L.refracted(0), 0, 1e-9, "straight down");
near(L.mirrored(0), 0.0204, 0.0002, "share that bounces off water");
near(L.mirrored(0.01), L.mirrored(0), 1e-6, "Fresnel is continuous at zero");
near(L.bowAngle(L.bowTop()), 42.1, 0.15, "the rainbow angle");
for (let b = 0.01; b < 1; b += 0.01) {
  assert.ok(L.bowAngle(b) <= L.bowAngle(L.bowTop()) + 1e-9, "no ray comes back above the rainbow angle");
  const { a, back, out, dir } = L.dropPath(b, L.N_WATER), angle = L.bowAngle(b) * Math.PI / 180;
  for (const p of [a, back, out]) near(Math.hypot(...p), 1, 1e-9, `the ray at ${b} stays on the drop`);
  near(dir[0], -Math.cos(angle), 1e-9, "the drawn ray leaves at the angle of the formula"); near(dir[1], -Math.sin(angle), 1e-9, "downwards");
}
assert.ok(L.bowAngle(L.bowTop(1.331), 1.331) > L.bowAngle(L.bowTop(1.343), 1.343), "red is higher than violet");
near(L.coulomb(1, 1, 1), 8.9875517923e9, 1, "two charges of one coulomb");
near(L.coulomb(1, 1, 2) * 4, L.coulomb(1, 1, 1), 1e-3, "inverse square");
near(L.amps(3, 15), 0.2, 1e-12, "Ohm");
near(L.flux(0), 4e-7 * Math.PI / 0.06, 1e-12, "flux of a small magnet in the middle of a loop");
for (const x of [-0.05, -0.01, 0.02]) near(L.emf(100, x, 0.2), -100 * (L.flux(x + 1e-6) - L.flux(x - 1e-6)) / 2e-6 * 0.2, 1e-7, "Faraday");
assert.equal(L.emf(100, 0.01, 0), 0, "a magnet at rest makes no voltage");
near(L.hydrogenLine(3), 656.4, 0.4, "the red line of hydrogen");
near(L.hydrogenLine(4), 486.3, 0.4, "the blue-green line of hydrogen");
near(L.photon(640.2).eV, 1.937, 0.002, "a photon of neon light");
L.LAMPS.slice(1).forEach(([, nm], i) => assert.ok(nm < L.LAMPS[i][1], "the lamps go from small to large energy"));
const total = f => { let s = 0; for (let x = -30; x < 30; x += 0.01) s += f(x) * 0.01; return s; };
for (const s0 of [0.3, 0.6, 1.2]) for (const t of [0, 2, 4]) {
  near(total(x => L.gauss(x, 0.5, L.spread(s0, t, 8))), 1, 1e-6, "the probabilities of the places add up to 1");
  assert.ok(L.spread(s0, t, 8) * L.momentumSpread(s0) >= 0.5 - 1e-12, "Heisenberg");
}
near(total(p => L.gauss(p, 0, L.momentumSpread(0.6))), 1, 1e-6, "the probabilities of the momenta add up to 1");
for (let nm = 0.1; nm <= 0.7001; nm += 0.1) {
  const { T, R, psi } = L.barrier(nm);
  near(T + R, 1, 1e-9, "through plus back is 1");
  near(T, 1 / Math.cosh(L.waveNumber(1) * nm) ** 2, 1e-9, "the formula on the card");
  for (const x of [0, nm]) { // the wave and its slope have no jump at either side of the wall
    const h = 1e-6, [l, m, r] = [psi(x - h), psi(x), psi(x + h)];
    for (const i of [0, 1]) { near(l[i], r[i], 1e-4, "no jump"); near((m[i] - l[i]) / h, (r[i] - m[i]) / h, 1e-3, "no kink"); }
  }
}
near(L.lorentz(0.8), 5 / 3, 1e-12, "Lorentz factor at 0.8 c");
assert.equal(L.lorentz(0), 1);

// ---------------------------------------------------------------- texts
const LANGS = ["pl", "en"];
const BANNED = /przegr|błąd|źle|umar|śmier|krew|zabij|zabić|dziś|\b(?:lose|lost|wrong|dead|death|kill\w*|blood|today)\b|\u00b7|\u2026|\.\.\.|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/iu;
function sentences(text, where) {
  assert.ok(typeof text === "string" && text.trim(), `${where}: empty text`);
  assert.ok(!BANNED.test(text), `${where}: "${text}" has a word or a sign that does not belong here`);
  for (const s of text.split(/(?<=[.!?:])\s+/)) assert.ok(s.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length <= 12, `${where}: too long: "${s}"`);
}
const ids = L.CARDS.map(c => c.id);
assert.equal(new Set(ids).size, 12, "twelve cards");
assert.deepEqual(Object.keys(L.WORDS), ids);
assert.deepEqual(Object.keys(L.AGES), ids);
for (const c of L.CARDS) {
  assert.match(c.source, /^https:\/\/\S+$/, c.id);
  const [min, max, step, start] = c.range;
  assert.ok(min < max && step > 0 && start >= min && start <= max, `${c.id}: slider`);
  const { pl, en } = L.WORDS[c.id];
  assert.deepEqual(Object.keys(pl), Object.keys(en), c.id);
  assert.deepEqual(pl.parts.map(x => x.slice(0, 2)), en.parts.map(x => x.slice(0, 2)), `${c.id}: the same letters and colours`);
  for (const lang of LANGS) {
    const t = L.WORDS[c.id][lang], where = `${c.id}.${lang}`;
    for (const key of ["name", "slider", "why", "real"]) sentences(t[key], `${where}.${key}`);
    for (const [sign, colour, means] of t.parts) { assert.match(colour, /^#[0-9a-f]{6}$/, where); sentences(means, `${where}.${sign}`); }
  }
}

// ---------------------------------------------------------------- pictures
function paper(log) { // a canvas that draws nothing, writes down its calls and complains about a number that is not finite
  return new Proxy({ globalAlpha: 1 }, {
    get: (o, name) => name in o ? o[name] : (...values) => {
      for (const v of values.flat()) assert.ok(typeof v !== "number" || Number.isFinite(v), `${String(name)}(${values.join(", ")})`);
      log?.push(`${String(name)}(${values.join()})`);
    },
    set: (o, name, value) => { assert.ok(!/undefined|NaN|Infinity/.test(String(value)), `${String(name)} = ${value}`); o[name] = value; return true; },
  });
}
function labels(pen, where) {
  for (const [i, a] of pen.labels.entries()) {
    assert.ok(a.box[0] > -8 && a.box[1] > -8 && a.box[2] < W + 8 && a.box[3] < H + 8, `${where}: the text "${a.s}" leaves the stage`);
    for (const b of pen.labels.slice(i + 1)) {
      const wide = Math.min(a.box[2], b.box[2]) - Math.max(a.box[0], b.box[0]), high = Math.min(a.box[3], b.box[3]) - Math.max(a.box[1], b.box[1]);
      assert.ok(wide < 8 || high < 8, `${where}: the texts "${a.s}" and "${b.s}" cover each other`);
    }
  }
}
const pen = new Pen(paper());
for (const c of L.CARDS) {
  const [min, max, step] = c.range;
  const values = [...Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step), min + step / 3, min - 100, max + 100, NaN, null, undefined];
  for (const v of values) for (const t of [0, 0.37, 1.7, 5.9, 60, 1000.3]) {
    L.drawLight(pen, t, c.id, v);
    labels(pen, `${c.id}, t=${t}, v=${v}`);
  }
  const shot = (t, v) => { const log = []; L.drawLight(new Pen(paper(log)), t, c.id, v); return log.join(); };
  assert.equal(shot(2.2, c.range[3]), shot(2.2, c.range[3]), `${c.id}: the same t and v give the same picture`);
  assert.notEqual(shot(2.2, c.range[3]), shot(2.6, c.range[3]), `${c.id}: the picture moves`);
  assert.notEqual(shot(2.2, min), shot(2.2, max), `${c.id}: the slider changes the picture`);
}
assert.throws(() => L.drawLight(pen, 0, "constructor", 0));

console.log(`ok   light: ${L.CARDS.length} cards`);
