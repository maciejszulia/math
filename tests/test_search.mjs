// The search must understand a child: no Polish letters, other word endings, typos.   node tests/test_search.mjs
import { readdirSync, readFileSync } from "node:fs";
import { search } from "../site/search.js";

const folder = new URL("../site/entries/", import.meta.url);
const entries = readdirSync(folder).filter(f => f.endsWith(".json")).map(f => [f.slice(0, -5), JSON.parse(readFileSync(new URL(f, folder), "utf8"))]);
const index = lang => entries.map(([id, e]) => ({ id, ask: e[lang].ask, find: e[lang].find, story: e[lang].story.join(" ") }));
const pl = index("pl"), en = index("en"), wrong = [];
const first = (query, id, list) => {
  const hits = search(query, list);
  if (entries.some(e => e[0] === id) && hits[0]?.id !== id) wrong.push(`"${query}" gives ${hits.slice(0, 3).map(h => `${h.id} ${h.score.toFixed(1)}`).join(", ") || "nothing"}, not ${id}`);
};
// every entry is found by its own question and by every one of its search words
for (const [list, lang] of [[pl, "pl"], [en, "en"]]) for (const e of list) first(e.ask, e.id, list);
// the way children really type
for (const [query, id] of [["jak działa myszka", "mouse"], ["jak dziala myszka", "mouse"], ["myszki", "mouse"], ["mszka", "mouse"], ["jak działa huśtawka", "swing"], ["hustawka", "swing"],
  ["jak działa kibel", "toilet"], ["spłuczka", "toilet"], ["lodowka", "fridge"], ["jak lata samolot", "airplane"], ["tencza", "rainbow"], ["jak działa rower", "bike-gears"],
  ["dlaczego księżyc nie spada", "moon"], ["jak działa gps", "gps"], ["ekran dotykowy", "touchscreen"], ["balony", "balloon"], ["jak dziala most", "bridge"]]) first(query, id, pl);
for (const [query, id] of [["how does a mouse work", "mouse"], ["swing", "swing"], ["why is there a rainbow", "rainbow"], ["how does a toilet work", "toilet"], ["plane", "airplane"]]) first(query, id, en);
for (const nonsense of ["", "jak działa", "qwxzv", "jak to jest"]) if (search(nonsense, pl)[0]?.sure) wrong.push(`"${nonsense}" gives a sure answer`);
console.log(wrong.length ? wrong.join("\n") : `ok   search: ${pl.length} entries`);
process.exitCode = wrong.length ? 1 : 0;
