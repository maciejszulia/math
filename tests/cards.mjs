// The words and the pictures of a room made of cards { id, range, source, draw } with WORDS and AGES: one check for every such room.
import assert from "node:assert/strict";
import { Pen, W, H } from "../site/kit.js";

const BANNED = /przegr|błąd|źle|umar|śmier|krew|zabi[jć]|\b(?:lose|lost|wrong|dead|death|kill\w*)\b|\u00b7|\u2026|\p{Extended_Pictographic}/iu;
function sentences(text, where) {
  assert.ok(typeof text === "string" && text.trim(), `${where}: empty text`);
  assert.doesNotMatch(text, BANNED, `${where}: "${text}"`);
  for (const s of text.split(/(?<=[.!?:])\s+/)) assert.ok(s.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length <= 12, `${where}: too long: "${s}"`);
}
// pictures: a canvas that writes down what it draws and complains about a number that is not finite
const log = [];
const paper = new Proxy({ globalAlpha: 1 }, {
  get: (o, name) => name in o ? o[name] : (...values) => {
    for (const v of values.flat()) assert.ok(typeof v !== "number" || Number.isFinite(v), `${String(name)}(${values.join(", ")})`);
    log.push(`${String(name)} ${values}`);
  },
  set: (o, name, value) => { assert.ok(!/undefined|NaN|Infinity/.test(String(value)), `${String(name)} = ${value}`); o[name] = value; return true; },
});
function labels(pen, where) {
  for (const [i, a] of pen.labels.entries()) {
    assert.doesNotMatch(a.s, /NaN|undefined|Infinity/, where);
    assert.ok(a.box[0] > -8 && a.box[1] > -8 && a.box[2] < W + 8 && a.box[3] < H + 8, `${where}: the text "${a.s}" leaves the stage`);
    for (const b of pen.labels.slice(i + 1)) {
      const wide = Math.min(a.box[2], b.box[2]) - Math.max(a.box[0], b.box[0]), high = Math.min(a.box[3], b.box[3]) - Math.max(a.box[1], b.box[1]);
      assert.ok(wide < 8 || high < 8, `${where}: the texts "${a.s}" and "${b.s}" cover each other`);
    }
  }
}
export function checkCards(room, draw, ids) {
  for (const all of [room.CARDS.map(c => c.id), Object.keys(room.WORDS), Object.keys(room.AGES)]) assert.deepEqual(all, ids);
  for (const c of room.CARDS) {
    assert.match(c.source, /^https:\/\/\S+$/, c.id);
    const [low, high, step, start] = c.range;
    assert.ok(low < high && step > 0 && start >= low && start <= high, `${c.id}: range`);
    assert.match(room.AGES[c.id], /^(7|9|12)\+$/, c.id);
    const { pl, en } = room.WORDS[c.id];
    assert.deepEqual(Object.keys(pl), ["name", "slider", "parts", "why", "real"], c.id);
    assert.deepEqual(Object.keys(en), Object.keys(pl), c.id);
    assert.deepEqual(pl.parts.map(x => x.slice(0, 2)), en.parts.map(x => x.slice(0, 2)), `${c.id}: the same letters and colours`);
    for (const [lang, w] of Object.entries(room.WORDS[c.id])) {
      for (const key of ["name", "slider", "why", "real"]) sentences(w[key], `${c.id}.${lang}.${key}`);
      for (const [letter, colour, means] of w.parts) { assert.ok(letter && /^#[0-9a-f]{6}$/.test(colour), `${c.id}.${lang}: ${letter}`); sentences(means, `${c.id}.${lang}.${letter}`); }
    }
  }
  const pen = new Pen(paper);
  for (const c of room.CARDS) {
    const [low, high, step, start] = c.range;
    const values = [...Array.from({ length: Math.round((high - low) / step) + 1 }, (_, i) => low + i * step), start, high, low - 100, high + 100, NaN, undefined];
    for (const v of values) for (const t of [0, 0.37, 2.5, 7.3, 60]) { log.length = 0; draw(pen, t, c.id, v); labels(pen, `${c.id}, t=${t}, v=${v}`); }
    log.length = 0; draw(pen, 3.1, c.id, start); const first = log.join("\n");
    draw(pen, 8.4, c.id, high);
    log.length = 0; draw(pen, 3.1, c.id, start); assert.equal(log.join("\n"), first, `${c.id}: the same t and v give the same picture`);
    log.length = 0; draw(pen, 4.2, c.id, start); assert.notEqual(log.join("\n"), first, `${c.id}: it moves`);
  }
}
