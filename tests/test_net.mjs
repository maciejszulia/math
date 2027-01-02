// The internet and the world: bridges, goals and their pictures.   node tests/test_net.mjs
import assert from "node:assert/strict";
import { Pen, W, H } from "../site/kit.js";
import { BRIDGES, GOALS, drawBridge } from "../site/knobs/net.js";

const BANNED = /przegr|błąd|źle|umar|śmier|krew|krwi|zabij|zabić|broń|strzel|pistolet|dziś|dzisiaj|musisz|\b(?:lose|lost|wrong|dead|death|kill|must|today|blood|gun|weapon|shoot)\b|\u00b7|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/iu;
// The child may have no parents: no text counts on a family or a home, and a grown-up is always one the child trusts.
const FAMILY = /(?<!\p{L})(?:mam(?:a|ę|y|ie|o|ą|usia)|tat(?:a|ę|y|o|ą|uś)|rodzic\p{L}*|w domu|mum|mom|mother|dad|father|parents?|at home|your home)(?!\p{L})/iu;
const ADULT = /dorosł|grown-?up|adult/i, TRUSTED = /ufasz|you trust/i;
const TABS = ["world", "law", "secret", "two", "quanta", "mind", "challenge"];
const HOW = ["stove", "pipes", "entangled", "teleport", "cipher", "dice", "mouse", "sneak", "swing", "universe"].map(h => `how/${h}/`);

const leaves = (o, path = "") => typeof o === "string" ? [[path, o]] : Object.entries(o).flatMap(([k, v]) => leaves(v, `${path}.${k}`));
function texts(item, keys) {
  assert.ok(TABS.includes(item.to) || HOW.includes(item.to), `${item.id}: to = ${item.to}`);
  assert.deepEqual(Object.keys(item.pl), keys, item.id);
  const [pl, en] = [leaves(item.pl), leaves(item.en)];
  assert.deepEqual(pl.map(x => x[0]), en.map(x => x[0]), item.id);
  for (const [where, text] of [...pl, ...en]) {
    assert.ok(text.trim() && !BANNED.test(text), `${item.id}${where}: "${text}"`);
    assert.ok(!FAMILY.test(text), `${item.id}${where}: counts on a family: "${text}"`);
    assert.ok(!ADULT.test(text) || TRUSTED.test(text), `${item.id}${where}: which grown-up? "${text}"`);
    for (const s of text.split(/(?<=[.!?:])\s+/)) assert.ok(s.split(/\s+/).length <= 12, `${item.id}${where}: too long: "${s}"`);
  }
}

const ids = BRIDGES.map(b => b.id);
assert.equal(BRIDGES.length, 12);
assert.equal(GOALS.length, 8);
for (const list of [ids, GOALS.map(g => g.id)]) assert.equal(new Set(list).size, list.length, "an id is used twice");
for (const b of BRIDGES) {
  texts(b, ["name", "net", "world", "science", "why"]);
  assert.match(b.source, /^https:\/\/\S+$/, b.id);
}
for (const g of GOALS) {
  texts(g, ["name", "why", "steps"]);
  assert.equal(g.pl.steps.length, 3, g.id);
  assert.equal(new Set(g.bridges).size, 3, g.id);
  for (const id of g.bridges) assert.ok(ids.includes(id), `${g.id}: no bridge "${id}"`);
}
for (const id of ids) assert.ok(GOALS.some(g => g.bridges.includes(id)), `the bridge "${id}" leads to no goal`);

// pictures: a canvas that only checks its numbers and writes down what it was asked to do
let log = [];
const ctx = new Proxy({ globalAlpha: 1 }, {
  get: (o, name) => name in o ? o[name] : (...values) => {
    for (const v of values.flat()) assert.ok(typeof v !== "number" || Number.isFinite(v), `${String(name)}(${values})`);
    log.push([name, ...values]);
  },
  set: (o, name, value) => { assert.ok(!/undefined|NaN/.test(String(value)), `${String(name)} = ${value}`); o[name] = value; return true; },
});
const pen = new Pen(ctx);
const picture = (t, id, m) => { log = []; drawBridge(pen, t, id, m); return JSON.stringify(log); };
for (const id of ids) {
  for (const m of [0, 0.5, 1]) for (const t of [0, 0.37, 1, 2.5, 13.1, 1000]) {
    picture(t, id, m);
    for (const { s, box } of pen.labels) assert.ok(box[0] >= 0 && box[1] >= 0 && box[2] <= W && box[3] <= H, `${id}, m = ${m}: the text "${s}" leaves the stage`);
  }
  assert.equal(picture(2.5, id, 0.5), picture(2.5, id, 0.5), `${id}: the same time gives the same picture`);
  assert.notEqual(picture(0, id, 0), picture(0, id, 1), `${id}: the internet and the world look the same`);
}
assert.throws(() => drawBridge(pen, 0, "constructor", 0));
console.log(`ok   net: ${BRIDGES.length} bridges, ${GOALS.length} goals`);
