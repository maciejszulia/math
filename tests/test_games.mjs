// Plays every game without a browser and checks every entry.
//     node tests/test_games.mjs            all entries, and every field of mathematics must have one
//     node tests/test_games.mjs mouse ...  only these entries
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { Session, W, H } from "../site/kit.js";

const site = new URL("../site/", import.meta.url), wanted = process.argv.slice(2);
export const LANDS = ["numbers", "puzzles", "rules", "shapes", "change", "chance", "machines", "world"];
const MSC = Object.keys(JSON.parse(readFileSync(new URL("msc.json", site), "utf8"))); // the 63 fields of msc2020.org
const WORDS_MAX = 12; // words in a sentence for a child
const BANNED = /half-?life|strzel|krew|krwi|zabij|zabić|broń|pistolet|shoot|blood|kill|\bgun|weapon|·|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/iu;
const fail = message => { throw new Error(message); };
const expect = (ok, message) => ok || fail(message);

function sentences(text, where) {
  expect(typeof text === "string" && text.trim(), `${where}: empty text`);
  expect(!BANNED.test(text), `${where}: "${text}" has a word or a sign that does not belong here`);
  for (const s of text.split(/(?<=[.!?:])\s+/)) {
    const n = s.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
    expect(n <= WORDS_MAX, `${where}: ${n} words in "${s}"; a sentence has at most ${WORDS_MAX}`);
  }
}

// A canvas that draws nothing and complains about a number that is not finite.
function paper() {
  const check = (name, values) => { for (const v of values) if (typeof v === "number" && !Number.isFinite(v)) fail(`${name}(${values.join(", ")}): a number is missing`); };
  return new Proxy({ globalAlpha: 1 }, {
    get: (o, name) => name in o ? o[name] : (...values) => check(String(name), values.flat()),
    set: (o, name, value) => { if (/undefined|NaN/.test(String(value))) fail(`${String(name)} = ${value}`); o[name] = value; return true; },
  });
}

function labels(session, where) {
  const list = session.pen.labels, slack = 8;
  for (const [i, a] of list.entries()) {
    expect(a.box[0] > -slack && a.box[1] > -slack && a.box[2] < W + slack && a.box[3] < H + slack, `${where}: the text "${a.s}" leaves the stage`);
    for (const b of list.slice(i + 1)) {
      const wide = Math.min(a.box[2], b.box[2]) - Math.max(a.box[0], b.box[0]), high = Math.min(a.box[3], b.box[3]) - Math.max(a.box[1], b.box[1]);
      expect(wide < slack || high < slack, `${where}: the texts "${a.s}" and "${b.s}" cover each other`);
    }
  }
}

function play(module, options, where, seeds) {
  const ready = new Set(Object.values(module.words[options.lang])); // the voice is recorded before the game starts
  const say = s => expect(ready.has(s) && /[.!?]$/.test(s) && !s.includes("{"), `${where}: kit.say("${s}"): only a whole sentence without {fields} has a recording`);
  const fresh = seed => new Session(module, { ...options, seed, ctx: paper(), on: { say } });
  for (const seed of seeds) {
    const film = fresh(seed);
    film.demo();
    let frames = 0;
    while (film.actor) {
      film.step(1 / 30);
      if (frames % 5 === 0) labels(film, `${where}, film, second ${film.t.toFixed(1)}`);
      expect(++frames < 30 * 150, `${where}: the film (seed ${seed}) does not end in 150 seconds; it told ${film.told}`);
    }
    expect(film.won, `${where}: the film (seed ${seed}) ends without a win`);
    expect(film.told.join() === film.story.map((_, i) => i).join(), `${where}: the film tells the sentences ${film.told}, the story has ${film.story.length}`);
    for (let i = 0; i < 60; i++) film.step(1 / 30);
  }
  if (seeds.length === 1) return;
  const idle = fresh(4);
  for (let i = 0; i < 30 * 45; i++) idle.step(1 / 30);
  expect(!idle.won, `${where}: the game wins without the child`);
  // a monkey: touches everywhere, in any order, also after the win
  for (const seed of [5, 6]) {
    const s = fresh(seed), rnd = s.kit.rnd;
    for (let i = 0; i < 800; i++) {
      const p = { x: rnd() * W, y: rnd() * H }, c = s.controls.filter(x => !x.hidden && !x.off), item = c[Math.floor(rnd() * c.length)];
      const act = Math.floor(rnd() * 7);
      if (act < 3) s.input(["down", "move", "up"][act], p);
      else if (act === 3) s.input("key", ["left", "right", "up", "down", "ok"][Math.floor(rnd() * 5)]);
      else if (act === 4 && item) { if (item.type === "button") item.fn(); else { item.value = item.min + Math.round(rnd() * (item.max - item.min) / item.step) * item.step; item.fn(item.value); } }
      for (let k = 0; k < 2; k++) s.step(1 / 30);
      if (i % 50 === 0) labels(s, `${where}, free play`);
    }
  }
}

const all = readdirSync(new URL("entries/", site)).filter(f => f.endsWith(".json")).map(f => f.slice(0, -5)).sort();
const used = new Set();
for (const id of wanted.length ? wanted : all) {
  const e = JSON.parse(readFileSync(new URL(`entries/${id}.json`, site), "utf8")), started = Date.now();
  expect(/^[a-z][a-z0-9-]*$/.test(id), `${id}: the name of an entry has small English letters, digits and hyphens`);
  expect(LANDS.includes(e.land), `${id}: land must be one of ${LANDS}`);
  expect([1, 2, 3].includes(e.level), `${id}: level must be 1 (start here), 2 or 3`);
  expect(e.msc?.length && e.msc.every(c => MSC.includes(c)), `${id}: msc needs codes from msc2020.org`);
  e.msc.forEach(c => used.add(c));
  expect(/^https:\/\//.test(e.source), `${id}: source must be a web address`);
  expect(e.tex, `${id}: tex needs the formula for adults`);
  expect(e.next?.length >= 2, `${id}: next needs at least two entries`);
  if (!wanted.length) for (const n of e.next) expect(all.includes(n) && n !== id, `${id}: next names "${n}", which does not exist`);
  expect(existsSync(new URL(`games/${e.game}.js`, site)), `${id}: games/${e.game}.js does not exist`);
  const module = await import(new URL(`games/${e.game}.js`, site));
  const { pl, en } = module.words, fields = s => (s.match(/\{\w+\}/g) || []).sort().join();
  expect(Object.keys(pl).sort().join() === Object.keys(en).sort().join(), `${e.game}: words.pl and words.en have different keys`);
  expect(pl.goal && pl.win, `${e.game}: words need "goal" and "win"`);
  for (const key of Object.keys(pl)) {
    expect(fields(pl[key]) === fields(en[key]), `${e.game}: words "${key}" have different {fields}`);
    sentences(pl[key], `${e.game}, words.pl.${key}`);
    sentences(en[key], `${e.game}, words.en.${key}`);
  }
  expect(pl.win !== en.win && /[.!?]$/.test(pl.win), `${e.game}: "win" must be a sentence in each language`);
  module.check();
  for (const lang of ["pl", "en"]) {
    const t = e[lang] || fail(`${id}: no texts in ${lang}`), where = `${id}.${lang}`;
    for (const key of ["ask", "find", "real", "adults"]) expect(t[key], `${where}: "${key}" is missing`);
    expect(t.ask.endsWith("?"), `${where}: "ask" must be a question`);
    sentences(t.ask, `${where}.ask`);
    sentences(t.real, `${where}.real`);
    expect(t.find.split(/\s+/).length >= 6, `${where}: "find" needs at least six words that a child may type`);
    expect(t.story.length >= 4 && t.story.length <= 8 && t.story.length === e.pl.story.length, `${where}: a story has 4 to 8 sentences, the same number in both languages`);
    t.story.forEach((s, i) => sentences(s, `${where}.story[${i}]`));
    play(module, { lang, args: e.args, story: t.story }, where, lang === "pl" ? [1, 2, 3] : [4]); // the second language changes only the words
  }
  console.log(`ok   ${id.padEnd(22)} ${String(Date.now() - started).padStart(6)} ms`);
}
if (!wanted.length) {
  const missing = MSC.filter(c => !used.has(c));
  console.log(`${all.length} entries, ${MSC.length - missing.length} of ${MSC.length} fields of mathematics`);
  if (process.env.WHOLE_MAP) expect(!missing.length, `fields without an entry: ${missing.join(" ")}`);
}
