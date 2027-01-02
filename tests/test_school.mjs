// The material for teachers: links, lesson times, forbidden words, cipher cards and the three PDFs.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");
const school = JSON.parse(read("site/school.json"));

const TABS = "start life formulas data cone four net quanta design world law power challenge secret two team mind garden".split(" ");
const goodLink = url => url.startsWith("https://") || (url.startsWith("/gra/#") && TABS.includes(url.slice(6).split("/")[0]));
const BANNED = /\u00b7|\u2026|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]|dziś|dzisiaj|claude|anthropic|sztuczn\p{L}* inteligencj|AI-|\/home\/|localhost|127\.0\.0|@[\w-]+\.\w/iu;

const strings = [];
const walk = (value, key) => {
  if (typeof value === "string") strings.push([key, value]);
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, Array.isArray(value) ? key : k);
};
walk(school, "");
for (const [key, value] of strings) {
  assert.doesNotMatch(value, BANNED, `${key}: ${value}`);
  if (key === "url" || key === "href") assert.ok(goodLink(value), `bad link ${value}`);
  else if (key !== "cite") for (const sentence of value.split(/(?<=[.?!])\s+(?=\p{Lu})/u)) assert.ok(sentence.split(/\s+/).length <= 20, `long sentence: ${sentence}`);
}
console.log("ok   texts and links");

assert.ok(school.evidence.length >= 8 && school.evidence.length <= 10);
for (const e of school.evidence) assert.ok(e.idea && e.in_game && e.limits && e.sources.every(s => s.url && s.read), e.id);
console.log(`ok   ${school.evidence.length} principles with sources`);

assert.equal(school.lessons.length, 4);
for (const lesson of school.lessons) {
  assert.equal(lesson.steps.reduce((sum, step) => sum + step.minutes, 0), 45, lesson.id);
  assert.ok(lesson.curriculum.length && lesson.exit.length && lesson.no_phone && goodLink(lesson.tab), lesson.id);
}
console.log("ok   four lessons of 45 minutes");

const caesar = (text, key) => text.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 - key + 26) % 26 + 65));
for (const card of school.lessons.find(l => l.cards).cards) assert.equal(caesar(card.cipher, card.key), card.answer, `team ${card.team}`);
assert.equal(caesar("FDHVDU", 3), "CAESAR");
console.log("ok   cipher cards");

let size = 0;
for (const [source, pdf, pages] of [["poster", "plakat-a3", 1], ["leaflet", "ulotka-a5", 2], ["slides", "prezentacja", 10]]) {
  const html = read(`promo/${source}.html`), path = new URL(`site/promo/${pdf}.pdf`, root);
  assert.doesNotMatch(html, BANNED, source);
  assert.ok(html.includes('href="https://github.com/maciejszulia"') && html.includes('href="https://allensteincomputing.eu/gra/"'), `${source}: author and game links`);
  for (const [, url] of html.matchAll(/href="([^"]+)"/g)) assert.ok(url === "promo.css" || goodLink(url), `${source}: ${url}`);
  for (const [, src] of html.matchAll(/src="([^"]+)"/g)) assert.ok(existsSync(new URL(`promo/${src}`, root)), `${source}: missing ${src}`);
  assert.equal(Number(/Pages:\s+(\d+)/.exec(execFileSync("pdfinfo", [path.pathname], { encoding: "utf8" }))[1]), pages, pdf);
  assert.doesNotMatch(execFileSync("pdftotext", [path.pathname, "-"], { encoding: "utf8" }), BANNED, pdf);
  size += statSync(path).size;
}
assert.ok(size <= 8 * 1024 * 1024, `PDFs weigh ${size} bytes`);
console.log(`ok   three PDFs, ${(size / 1024 / 1024).toFixed(1)} MB`);
