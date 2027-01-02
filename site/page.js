// The page of Kaganek: the voice, the search, the games, the lamps on the map and moving between pages without a reload.
import { mount, play } from "./kit.js";
import { search } from "./search.js";

const base = new URL(".", import.meta.url), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const lang = () => document.documentElement.lang;
const memory = {
  get(key, other) { try { return JSON.parse(localStorage.getItem("kaganek-" + key)) ?? other; } catch { return other; } },
  set(key, value) { try { localStorage.setItem("kaganek-" + key, JSON.stringify(value)); } catch { /* a private window: the progress lasts until it closes */ } },
};
const file = name => files[name] ??= fetch(new URL(name, base)).then(r => r.ok ? r.json() : [], () => []);
const files = {};

// ---------------------------------------------------------------- the voice
// A recorded sentence is played. Without a recording the browser speaks. Without any voice the page waits as long as reading takes.

const player = new Audio();
let loud = memory.get("voice", true), turn = 0, finish = () => {}, timer = 0;
// The name of a recording: FNV-1a, 32 bits, of the sentence in UTF-8. tools/make_voice.py counts the same number.
const clip = text => new TextEncoder().encode(text).reduce((h, b) => Math.imul(h ^ b, 0x01000193) >>> 0, 0x811c9dc5).toString(16).padStart(8, "0");

function hush() {
  turn++;
  player.pause();
  window.speechSynthesis?.cancel();
  clearTimeout(timer);
  finish();
}
async function say(text) { // resolves to true when the sentence has been said to the end
  hush();
  const mine = turn, l = lang(), clips = await file(`voice/${l}.json`);
  if (mine !== turn) return false;
  await new Promise(resolve => {
    finish = resolve;
    const wait = () => { timer = setTimeout(resolve, 300 + 60 * text.length); };
    if (!loud) return wait();
    if (clips.includes(clip(text))) {
      player.src = new URL(`voice/${l}/${clip(text)}.mp3`, base);
      player.onended = resolve;
      player.onerror = wait;
      return player.play().catch(wait);
    }
    const all = window.speechSynthesis?.getVoices() || [], voices = all.filter(v => v.lang.toLowerCase().startsWith(l));
    if (!window.speechSynthesis || (all.length && !voices.length)) return wait(); // this browser cannot speak the language
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voices.find(v => v.localService) || voices[0] || null;
    u.lang = u.voice?.lang || { pl: "pl-PL", en: "en-GB" }[l];
    u.rate = 0.92;
    u.onend = u.onerror = resolve;
    timer = setTimeout(resolve, 3000 + 130 * text.length); // some browsers forget to say that the sentence has ended
    speechSynthesis.speak(u);
  });
  return mine === turn;
}
window.speechSynthesis?.getVoices(); // some browsers load the voices only after the first question

// Kaganek says the sentences one after another in the speech bubble.
async function speak(...lines) {
  for (const text of lines) {
    const bubble = $(".bubble p");
    if (bubble) bubble.textContent = text;
    if (!await say(text)) return false;
  }
  return true;
}

// ---------------------------------------------------------------- one page

const words = () => JSON.parse($("#words").textContent);
let game = null;

function lamps() { // the entries whose game the child has won
  const lit = new Set(memory.get("lit", []));
  for (const e of $$("[data-entry]")) e.classList.toggle("lit", lit.has(e.dataset.entry));
  const count = $(".count"), all = new Set($$("main [data-entry]").map(e => e.dataset.entry));
  if (count) count.textContent = words().count.replace("{n}", [...all].filter(id => lit.has(id)).length).replace("{of}", all.size);
}

function button() {
  const b = $("#voice");
  b.setAttribute("aria-pressed", loud);
  b.querySelector("img").src = new URL(`icons/${loud ? "speaker" : "muted"}.svg`, base);
}

async function begin(box) { // the game of an entry; it starts with the film
  const { id, game: name, args } = box.dataset, lines = $$(".story li"), w = words();
  const mark = i => lines.forEach((li, k) => { li.classList.toggle("now", k === i); if (k === i) li.scrollIntoView({ block: "nearest" }); });
  const module = await import(new URL(`games/${name}.js`, base));
  let seen = false, last = Promise.resolve(false);
  game = mount(box, module, {
    lang: lang(), args: JSON.parse(args), story: lines.map(li => li.textContent), loud: () => loud,
    on: {
      hush,
      film(running) { mark(-1); box.classList.toggle("showing", running); if (running) seen = true; },
      tell(text, i) { mark(i); return speak(text); },
      say(text) { last = seen ? speak(w.turn, text) : speak(text); seen = false; },
      win() {
        memory.set("lit", [...new Set([...memory.get("lit", []), id])]);
        lamps();
        const next = $(".next a");
        next?.parentElement.classList.add("hop");
        last.then(done => done && speak(w.lamp, ...next ? [next.textContent.trim()] : []));
      },
    },
  });
  game.film();
}

function open(film) {
  game?.remove();
  game = null;
  button();
  lamps();
  const cover = $(".cover");
  const lab = $("#lab"), paper = $("#play");
  if (paper) import(new URL("print.js", base)).then(m => { if (paper.isConnected) game = m.start(paper, { lang: lang() }); });
  if (lab) import(new URL("knobs/lab.js", base)).then(m => { if (lab.isConnected) game = m.start(lab, { lang: lang(), memory, speak, sound: name => { if (loud) play(name); } }); });
  if (cover) { cover.onclick = () => begin(cover.parentElement); if (film) cover.onclick(); }
}

// ---------------------------------------------------------------- the search

async function find(query, enter) {
  const w = words(), found = $("#found"), list = await file(`search.${lang()}.json`), hits = search(query, list);
  if (enter && hits[0]?.sure) return go($(`main [data-entry="${hits[0].id}"] a`).href, true);
  found.hidden = !query.trim();
  const show = hits.length ? hits.slice(0, 6).map(h => h.id) : list.map(e => e.id).sort(() => Math.random() - 0.5).slice(0, 3);
  found.querySelector("h2").textContent = hits.length ? w.found : w.unknown;
  found.querySelector("a.ask").hidden = hits.length > 0;
  found.querySelector("ul").replaceChildren(...show.map(id => $(`main .land [data-entry="${id}"]`).cloneNode(true)));
  if (enter && query.trim()) speak(hits.length ? w.found : w.unknown);
}

// ---------------------------------------------------------------- moving between the pages keeps the right to speak aloud

async function go(url, film, push = true) {
  hush();
  let next;
  try {
    const answer = await fetch(url);
    next = new DOMParser().parseFromString(await answer.text(), "text/html");
    if (!answer.ok || !next.documentElement.dataset.kaganek) throw new Error("another site");
  } catch { location.href = url; return; }
  if (push) history.pushState(null, "", url);
  document.title = next.title;
  document.documentElement.lang = next.documentElement.lang;
  document.body.replaceChildren(...next.body.childNodes);
  scrollTo(0, 0);
  open(film);
}

document.addEventListener("click", e => {
  const speaker = e.target.closest("[data-say]"), a = e.target.closest("a[href]");
  if (speaker) { play("pop"); return speak(speaker.dataset.say); }
  if (e.target.closest("#voice")) { loud = !loud; memory.set("voice", loud); button(); if (loud) speak(words().hello); else hush(); return; }
  if (e.target.closest(".lamp")) return speak($(".bubble p").textContent);
  if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.hreflang) return;
  const url = new URL(a.href.baseVal ?? a.href, location.href);
  if (url.hash || !url.href.startsWith(base.href) || !url.pathname.endsWith("/")) return;
  e.preventDefault();
  go(url.href, true);
});
document.addEventListener("submit", async e => {
  if (!e.target.matches(".search")) return;
  e.preventDefault();
  const query = e.target.querySelector("input").value;
  if (!$("#found")) await go(e.target.action, false);
  $(".hero .search input").value = query;
  find(query, true);
});
document.addEventListener("input", e => { if (e.target.closest(".hero .search")) find(e.target.value, false); });
addEventListener("popstate", () => go(location.href, false, false));
open(false);
