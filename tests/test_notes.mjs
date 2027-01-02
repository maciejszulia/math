// Run: node tests/test_notes.mjs [room ...]      The deeper words, the formula and the literature of each card: site/knobs/notes/<room>.json
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const at = file => new URL(`../site/knobs/${file}`, import.meta.url);
const ids = async (file, list) => existsSync(at(file)) ? (await import(at(file)))[list].map(x => x.id) : [];
const { T: TEXTS } = await import(at("texts.js"));
const ROOMS = { systems: await ids("systems.js", "SYSTEMS"), life: await ids("life.js", "CARDS"), data: await ids("data.js", "CHARTS"), formulas: await ids("formulas.js", "FORMULAS"), cone: await ids("cone.js", "CONES"), four: Object.keys(TEXTS.pl.four), net: await ids("net.js", "BRIDGES"), motion: await ids("motion.js", "CARDS"), light: await ids("light.js", "CARDS"), sky: await ids("sky.js", "CARDS"), news: await ids("news.js", "CARDS") };
const OWN = ["formulas", "cone", "motion", "light", "sky", "news"]; // these cards already show a formula with its letters
const LONGEST = { 9: 12, 12: 16, 18: 25 }, BANNED = /·(?= )|\p{Extended_Pictographic}|ranking|wróg|enemy|zginie|umrze/iu;

const wanted = process.argv.slice(2), done = [], missing = [];
for (const [room, cards] of Object.entries(ROOMS)) {
  if (!cards.length || wanted.length && !wanted.includes(room)) continue;
  if (!existsSync(at(`notes/${room}.json`))) { missing.push(room); continue; }
  const notes = JSON.parse(readFileSync(at(`notes/${room}.json`), "utf8"));
  assert.deepEqual(Object.keys(notes).sort(), [...cards].sort(), `${room}: one note for each card`);
  for (const [id, n] of Object.entries(notes)) {
    const where = `${room}/${id}`;
    for (const lang of ["pl", "en"]) for (const [level, longest] of Object.entries(LONGEST)) {
      const lines = n[lang]?.[level]?.split("\n") ?? [];
      assert.ok(lines.length >= 2 && lines.length <= 4, `${where}.${lang}.${level}: two to four sentences, one in a line`);
      for (const s of lines) {
        assert.match(s, /^[\p{Lu}\d].*[.?!]$/u, `${where}.${lang}.${level}: "${s}"`);
        assert.doesNotMatch(s, BANNED, `${where}.${lang}.${level}: "${s}"`);
        const words = s.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
        assert.ok(words <= longest, `${where}.${lang}.${level}: ${words} words, at most ${longest}: "${s}"`);
      }
    }
    assert.equal(Boolean(n.formula), !OWN.includes(room), `${where}: a formula`);
    if (n.formula) {
      assert.deepEqual(Object.keys(n.formula.pl), Object.keys(n.formula.en), `${where}: the same letters in both languages`);
      for (const k of Object.keys(n.formula.pl)) assert.ok(n.formula.text.includes(k) && n.formula.pl[k] && n.formula.en[k], `${where}: the letter ${k}`);
    }
    assert.ok(n.books.length >= 2 && n.books.length <= 5, `${where}: two to five books or papers`);
    for (const [who, title, year, url] of n.books) assert.ok(who && title && Number.isInteger(year) && /^https:\/\//.test(url), `${where}: ${title}`);
  }
  done.push(`${room} ${cards.length}`);
}
if (wanted.length) assert.deepEqual(missing, [], "rooms without notes");
console.log(`ok   notes: ${done.join(", ")}${missing.length ? `; still without notes: ${missing.join(", ")}` : ""}`);
