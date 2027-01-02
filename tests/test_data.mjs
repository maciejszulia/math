// The world in numbers: texts, sources, data and every picture, without a browser.   node tests/test_data.mjs
import assert from "node:assert/strict";
import { Pen, W, H } from "../site/kit.js";
import { CHARTS, DATA, STORY, drawChart } from "../site/knobs/data.js";

const WORDS_MAX = 12;
const BANNED = /przegr|błąd|źle|umar|śmier|krew|krwi|zabij|zabić|strzel|broń|pistolet|half-?life|\bdziś\b|\b(?:lose|lost|wrong|dead|death|die|kill|blood|shoot|gun|weapon|today)\b|·|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/iu;

function words(text, where) {
  assert.ok(typeof text === "string" && text.trim(), `${where}: empty text`);
  assert.ok(!BANNED.test(text), `${where}: "${text}" has a word or a sign that does not belong here`);
  for (const s of text.split(/(?<=[.!?:])\s+/))
    assert.ok(s.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length <= WORDS_MAX, `${where}: too long: "${s}"`);
}

assert.equal(CHARTS.length, 14);
assert.equal(new Set(CHARTS.map(c => c.id)).size, CHARTS.length, "ids are unique");
for (const c of CHARTS) {
  assert.match(c.source.url, /^https:\/\//, c.id);
  for (const key of ["name", "licence", "asOf"]) assert.ok(c.source[key]?.trim(), `${c.id}: source.${key}`);
  assert.deepEqual(Object.keys(c.pl), ["name", "see", "wow", "think"], c.id);
  assert.deepEqual(Object.keys(c.en), Object.keys(c.pl), c.id);
  for (const lang of ["pl", "en"]) for (const [key, text] of Object.entries(c[lang])) words(text, `${c.id}.${lang}.${key}`);
  assert.equal(c.pl.think.at(-1), "?", c.id);
  const { min, max, step, value, pl, en } = c.slider;
  words(pl, c.id);
  words(en, c.id);
  assert.ok(min < max && step > 0 && value >= min && value <= max, `${c.id}: slider`);
  assert.equal(c.story(1), value, `${c.id}: the story stays where the slider stands`);
  assert.equal(c.story(0) >= min, true, `${c.id}: the story starts inside the slider`);
}

// the numbers
const sum = list => list.reduce((a, b) => a + b, 0);
for (const name of ["CONTINENTS", "BODY", "COSMOS"]) assert.equal(sum(DATA[name]), 100, name);
assert.equal(DATA.ICE + DATA.GROUND + DATA.SURFACE, 100);
assert.ok(DATA.OF100.every(n => n >= 0 && n <= 100));
assert.equal(sum(Object.values(DATA.FOUND)), 6488);
assert.ok(DATA.STARS.length > 300 && DATA.STARS.every(s => s.length === 2 && s.every(Number.isFinite)));
for (const list of [DATA.PLANETS, DATA.SPEEDS, DATA.HEAT, DATA.READ.map(r => r[0])]) assert.ok(list.every((x, i) => !i || x > list[i - 1]), "in order");
assert.ok(DATA.EDGES.every((x, i) => !i || x < DATA.EDGES[i - 1]));

// a canvas that draws nothing, complains about a number that is not finite and remembers the calls
function paper(log) {
  const check = (name, values) => {
    log.push(name + values.join());
    for (const v of values) if (typeof v === "number") assert.ok(Number.isFinite(v), `${name}(${values.join(", ")})`);
  };
  return new Proxy({ globalAlpha: 1 }, {
    get: (o, name) => name in o ? o[name] : (...values) => check(String(name), values.flat()),
    set: (o, name, value) => { assert.doesNotMatch(String(value), /undefined|NaN/, String(name)); log.push(value); o[name] = value; return true; },
  });
}

function picture(c, t, v, lang) {
  const log = [], pen = new Pen(paper(log)), where = `${c.id} ${lang} t=${t} v=${v}`, slack = 8;
  drawChart(pen, t, c.id, v, lang);
  for (const [i, a] of pen.labels.entries()) {
    assert.ok(a.box[0] > -slack && a.box[1] > -slack && a.box[2] < W + slack && a.box[3] < H + slack, `${where}: "${a.s}" leaves the stage`);
    assert.ok(!/undefined|NaN|null|\[object/.test(a.s) && !BANNED.test(a.s), `${where}: "${a.s}"`);
    for (const b of pen.labels.slice(i + 1)) {
      const wide = Math.min(a.box[2], b.box[2]) - Math.max(a.box[0], b.box[0]), high = Math.min(a.box[3], b.box[3]) - Math.max(a.box[1], b.box[1]);
      assert.ok(wide < slack || high < slack, `${where}: "${a.s}" and "${b.s}" cover each other`);
    }
  }
  for (const { s } of pen.labels) words(s, where);
  return log.join("|");
}

let pictures = 0;
for (const c of CHARTS) for (const lang of ["pl", "en"]) {
  const { min, max, step } = c.slider, places = Math.round((max - min) / step);
  for (let t = 0; t <= STORY + 0.5; t += 0.1, pictures++) picture(c, t, null, lang);
  for (let i = 0; i <= places; i += Math.max(1, Math.floor(places / 250)), pictures++) picture(c, 3, min + i * step, lang);
  for (const v of [min, max, undefined, min - 1000, max + 1000]) picture(c, 1e6, v, lang);
  assert.equal(picture(c, 5, null, lang), picture(c, 5, null, lang), `${c.id}: no randomness`);
}
// the written width of the frame is the real one: 10^e metres
for (const lang of ["pl", "en"]) for (let e = -14; e <= 21; e++) {
  const pen = new Pen(paper([]));
  drawChart(pen, 0, "scale", e, lang);
  const [, digits, unit] = pen.labels.map(a => a.s.match(/^([\d ,.]+) (mm|cm|m|km)$/)).find(Boolean);
  const metres = Number(digits.replaceAll(" ", "").replace(",", ".")) * { mm: 1e-3, cm: 1e-2, m: 1, km: 1e3 }[unit];
  assert.ok(Math.abs(metres / 10 ** e - 1) < 1e-9, `${lang}: "${digits} ${unit}" is not 10^${e} m`);
}
drawChart(new Pen(paper([])), 0, "no-such-chart", null, "pl");
console.log(`ok   data: ${CHARTS.length} charts, ${pictures} pictures`);
