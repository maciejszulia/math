// Checks the words of the "Knobs of the Universe" game: counts, two languages, short sentences, links.
//     node tests/test_quanta.mjs
import { readFileSync } from "node:fs";

const data = JSON.parse(readFileSync(new URL("../site/knobs/quanta.json", import.meta.url), "utf8"));
const WORDS_MAX = 12; // words in a sentence for a child
const BANNED = /half-?life|strzel|krew|krwi|zabij|zabić|broń|pistolet|śmierć|umar|umrz|shoot|blood|kill|death|\bdie[sd]?\b|\bgun|weapon|·|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/iu;
const KNOBS = ["G", "c", "h", "e", "m", null];
const expect = (ok, message) => { if (!ok) throw new Error(message); };

function sentences(text, where) {
  expect(typeof text === "string" && text.trim(), `${where}: empty text`);
  expect(!BANNED.test(text), `${where}: "${text}" has a word or a sign that does not belong here`);
  for (const s of text.split(/(?<=[.!?:])\s+/)) {
    const n = s.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
    expect(n <= WORDS_MAX, `${where}: ${n} words in "${s}"; a sentence has at most ${WORDS_MAX}`);
  }
}

function entries(list, count, keys, sourced) {
  expect(data[list].length === count, `${list}: ${data[list].length} items, not ${count}`);
  expect(new Set(data[list].map(x => x.id)).size === count, `${list}: an id repeats`);
  for (const item of data[list]) {
    const where = `${list}.${item.id}`;
    if (sourced) expect(new URL(item.source).protocol === "https:", `${where}: "source" must use https`);
    for (const lang of ["pl", "en"]) {
      expect(Object.keys(item[lang]).join() === keys.join(), `${where}.${lang}: the fields must be ${keys}`);
      for (const key of keys) sentences(item[lang][key], `${where}.${lang}.${key}`);
      expect(item[lang].ask.endsWith("?"), `${where}.${lang}: "ask" must end with "?"`);
    }
  }
}

entries("quanta", 96, ["fact", "how", "ask"], true);
entries("myths", 12, ["who", "myth", "science", "ask"], true);
entries("questions", 24, ["ask", "how"], false);

const fields = Object.keys(data.fields);
expect(fields.length === 12, "there must be 12 fields");
for (const f of fields) {
  for (const lang of ["pl", "en"]) sentences(data.fields[f][lang], `fields.${f}.${lang}`);
  expect(data.quanta.filter(q => q.field === f).length === 8, `${f}: a field has 8 quanta`);
}
for (const m of data.myths) expect(KNOBS.includes(m.knob), `myths.${m.id}: unknown knob ${m.knob}`);

const byId = new Map(data.quanta.map(q => [q.id, q]));
for (const q of data.quanta) {
  expect(q.next.length === 2 && new Set(q.next).size === 2 && !q.next.includes(q.id), `${q.id}: "next" needs 2 other quanta`);
  for (const id of q.next) expect(byId.has(id), `${q.id}: "next" has no quantum "${id}"`);
}
const seen = new Set(["light-speed"]);
for (const id of seen) for (const next of byId.get(id).next) seen.add(next); // a Set also visits what is added on the way
expect(seen.size === byId.size, `not reachable from light-speed: ${[...byId.keys()].filter(id => !seen.has(id))}`);

console.log(`ok   ${data.quanta.length} quanta, ${data.myths.length} myths, ${data.questions.length} questions, ${fields.length} fields`);
