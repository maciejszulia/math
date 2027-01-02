// The cards about people, animals, the Earth and the sea: texts and pictures.   node tests/test_life.mjs
import assert from "node:assert/strict";
import { Pen, W, H } from "../site/kit.js";
import { CARDS, NEURONS, drawCard, drawNeurons } from "../site/knobs/life.js";

const LANGS = ["pl", "en"], GROUPS = ["human", "animals", "earth", "sea"];
const BANNED = /przegr|błąd|źle|umar|śmier|krew|krwi|zabij|zabić|strzel|broń|pistolet|dziś|half-?life|\b(?:lose|lost|wrong|dead|death|kill\w*|blood|shoot|gun|weapon|today)\b|\u00b7|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/iu;
const BLOOD = ["heart", "lungs"]; // only here "blood" is an everyday word

function sentences(text, where, id) {
  assert.ok(typeof text === "string" && text.trim(), `${where}: empty text`);
  const seen = BLOOD.includes(id) ? text.replace(/\bkrew\b|\bkrwi\b|\bblood\b/giu, "") : text;
  assert.ok(!BANNED.test(seen), `${where}: "${text}" has a word or a sign that does not belong here`);
  for (const s of text.split(/(?<=[.!?:])\s+/)) assert.ok(s.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length <= 12, `${where}: too long: "${s}"`);
}

assert.equal(new Set(CARDS.map(c => c.id)).size, CARDS.length, "ids are unique");
assert.deepEqual(GROUPS.map(g => CARDS.filter(c => c.group === g).length), [8, 6, 4, 5]);
for (const c of CARDS) {
  for (const url of [c.source, ...c.more]) assert.match(url, /^https:\/\/\S+$/, c.id);
  assert.deepEqual(Object.keys(c.pl), Object.keys(c.en), c.id);
  for (const lang of LANGS) {
    const t = c[lang], where = `${c.id}.${lang}`;
    for (const key of ["name", "ask", "funny", "think"]) sentences(t[key], `${where}.${key}`, c.id);
    assert.ok(t.ask.endsWith("?") && t.think.endsWith("?"), `${where}: "ask" and "think" are questions`);
    assert.ok(t.parts.length >= 2 && t.parts.length <= 4, `${where}: 2 to 4 parts`);
    t.parts.forEach((s, i) => sentences(s, `${where}.parts[${i}]`, c.id));
  }
  assert.equal(c.pl.parts.length, c.en.parts.length, c.id);
  if (c.slider) {
    const { min, max, step, value, pl, en } = c.slider;
    assert.ok(min < max && step > 0 && value >= min && value <= max, `${c.id}: slider`);
    sentences(pl, `${c.id}.slider.pl`, c.id);
    sentences(en, `${c.id}.slider.en`, c.id);
  }
}

const count = n => n.all ?? n.cortex;
assert.equal(new Set(NEURONS.map(n => n.id)).size, NEURONS.length);
for (const [i, n] of NEURONS.entries()) {
  assert.match(n.source, /^https:\/\//, n.id);
  assert.ok(n.pl && n.en && Number.isInteger(count(n)) && count(n) > 0, n.id);
  if (n.all !== null && n.cortex !== null) assert.ok(n.cortex < n.all, `${n.id}: the cortex is a part of the brain`);
  if (i) assert.ok(count(n) > count(NEURONS[i - 1]), `${n.id}: the list grows`);
}
for (const id of ["mouse", "hamster", "rabbit", "cat", "dog", "human"]) assert.ok(NEURONS.some(n => n.id === id), id);

// a canvas that draws nothing and complains about a number that is not finite
function paper() {
  return new Proxy({ globalAlpha: 1 }, {
    get: (o, name) => name in o ? o[name] : (...values) => {
      for (const v of values.flat()) assert.ok(typeof v !== "number" || Number.isFinite(v), `${String(name)}(${values.join(", ")})`);
    },
    set: (o, name, value) => { assert.ok(!/undefined|NaN/.test(String(value)), `${String(name)} = ${value}`); o[name] = value; return true; },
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
for (const c of CARDS) {
  const s = c.slider, values = [s.min, s.value, s.max, ...Array.from({ length: Math.round((s.max - s.min) / s.step) }, (_, i) => s.min + i * s.step), s.min - 100, s.max + 100, NaN];
  for (const lang of LANGS) for (const v of values) for (const t of [0, 0.37, 2.5, 100.1]) {
    drawCard(pen, t, c.id, v, lang);
    labels(pen, `${c.id}.${lang}, t=${t}, v=${v}`);
  }
}
assert.throws(() => drawCard(pen, 0, "constructor", 0));
for (const lang of LANGS) for (const t of [0, 0.37, 100.1]) { drawNeurons(pen, t, NEURONS, lang); labels(pen, `neurons.${lang}`); }

console.log(`ok   life: ${CARDS.length} cards, ${NEURONS.length} counts of neurons`);
