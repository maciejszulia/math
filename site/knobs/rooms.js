// The rooms that were added to the laboratory: the walk, living things, data, the fourth dimension, the internet, challenges, the power to set rules and the class.
// lab.js gives the tools (it owns the page and the memory); rooms() gives back one panel for each tab.
import { ME, W, H, WHITE, INK, GRAY, BLUE, ORANGE, GREEN, PINK, YELLOW, tint, clamp, lerp } from "../kit.js";
import { HOME, KNOBS, world } from "./physics.js";
import { decode, encode, factors } from "./codes.js";
import { THINGS, agrees } from "./missions.js";
import { Hero, drawWorld } from "./scene.js";
import { DRAW as FOUR, RANGE4 } from "./four.js";
import { BRIDGES, GOALS, drawBridge } from "./net.js";
import { daily, make, next, pick, right } from "./challenges.js";
import { EARTH, GROUND, LIMITS, THINGS as STICKERS, WORDS as PLANET, design, drawDesign, real } from "./design.js";
import { CONES, WORDS as CONE, drawCone } from "./cone.js";
import * as light from "./light.js";
import * as motion from "./motion.js";
import * as sky from "./sky.js";
import * as news from "./news.js";
import { BOOKS } from "./books.js";
import { ARROWS, STOPS, causes, drawWhy, layout, results, steps, touched, trip } from "./why.js";
import * as active from "./systems.js";
import { SYSTEMS, WORDS as FORESEE, drawPredict, miss, round, truth } from "./predict.js";
import { FORMULAS, WORDS as FORMULA, drawFormula } from "./formulas.js";

import * as life from "./life.js";
import * as data from "./data.js";

export const LEVELS = [7, 9, 12, 18]; // the age of the reader; notes/<room>.json adds the deeper words, a formula and the literature to each card

const LOOKS = { skin: ["#eab38a", "#8a5433", "#f6d3b5", "#c68552", "#5b3620"], hair: ["#4a2c17", "#1d1a1a", "#d9a441", "#b5502a", "#8a8f98", "#7b4bd1"], style: ["short", "long", "curly", "bun"], shirt: [ORANGE, BLUE, GREEN, PINK, "#8a63d2", YELLOW] };
const TEAMS = ["jump", "star", "neon", "bricks", "planet"]; // the secret of team 1, 2, ...
const NONE = KNOBS.map(() => 0), home = world(HOME);

export function rooms({ h, t, u, lang, my, keep, once, button, listen, dial, stage, rows, sig, fill, calm, speak, sound, win, site, visit }) {
  const pictures = [];
  let Brush = null; // the class Pen, once the page is ready to draw small pictures
  const names = {}; // "life/cat" -> the name of the card, for the flowers of the garden
  const go = address => /^(how|print)\//.test(address) ? new URL((lang === "en" ? "en/" : "") + address, site).href : "#" + address;
  const source = address => h("a", { href: address, rel: "noopener" }, u.source);

  // ---------------------------------------------------------------- a gallery: names, one moving picture, one slider, few words
  const extra = {}; // room -> its notes, loaded when the room opens for the first time
  const notes = id => extra[id] ??= fetch(new URL(`knobs/notes/${id}.json`, site)).then(r => r.ok ? r.json() : {}).catch(() => ({})); // a card without notes still works
  const redraw = new Set(), stopOf = Object.fromEntries(Object.entries(STOPS).map(([stop, [address]]) => [address, stop])); // a card -> its place on the map of causes
  const ages = () => h("div", { className: "tools ages", role: "group", "aria-label": u.age }, h("span", {}, u.age), LEVELS.map(n => button(u.ages[n], () => { my.level = n; keep(); redraw.forEach(f => f()); }, { "aria-pressed": String(my.level === n), className: "chip" })));
  const INKS = ["#9a6b00", BLUE, PINK, GREEN, ORANGE, "#8a63d2"];
  function formula({ text, [lang]: means }) { // every letter of the formula has its colour, and the list says what it means
    const keys = Object.keys(means), paint = k => { const b = h("b", {}, k); b.style.color = INKS[keys.indexOf(k) % INKS.length]; return b; };
    const split = new RegExp(`(${[...keys].sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "u");
    return [h("p", { className: "formula" }, text.split(split).map(s => keys.includes(s) ? paint(s) : s)), h("ul", { className: "letters" }, keys.map(k => h("li", {}, paint(k), " ", means[k])))];
  }
  const literature = books => [h("h3", {}, u.books), h("ul", { className: "books" }, books.map(([who, title, year, url]) => h("li", {}, `${who}, `, h("a", { href: url, rel: "noopener" }, title), `, ${year}`)))];

  const deeper = n => [...n[lang][my.level] ? [h("div", { className: "deeper" }, n[lang][my.level].split("\n").map(s => h("p", {}, s)))] : [], ...n.formula ? formula(n.formula) : [], ...literature(n.books)];

  function mark(chips, id) { // the chosen card; on a phone the strip of cards moves to it
    for (const a of chips.children) {
      a.setAttribute("aria-current", String(a.dataset.id === id));
      if (a.dataset.id === id) chips.scrollTo({ left: a.offsetLeft - chips.offsetLeft - 24, behavior: calm ? "auto" : "smooth" });
    }
  }
  function gallery(id, items, { draw, range, label, say, body, beats, story }) { // beats: how many pieces click into place on the way of the slider; story: the slider value at a time, when the picture tells itself
    for (const x of items) names[`${id}/${x.id}`] = say(x);
    let now = items[0], since = 0, auto = true, value = 0;
    const chips = h("nav", { className: "fields strip", "aria-label": t.tabs[id] }), text = h("div", { className: "verdict" }), bar = h("div", { className: "dials" });
    const canvas = stage(t.tabs[id], (p, time, dt) => {
      since += dt;
      const r = range(now);
      if (auto && r && story) slider?.set(story(now, calm ? 60 : since));
      else if (auto && r && !calm) { value = lerp(r[0], r[1], 0.5 - 0.5 * Math.cos(2 * Math.PI * since / 12)); slider?.set(value); } // it shows itself until the child takes the slider
      draw(p, calm ? 60 : since, now.id, auto && story ? null : value);
    });
    let slider = null;
    function show(item, aloud) {
      now = items.find(x => x.id === item) ?? items[0];
      since = 0;
      auto = true;
      const r = range(now);
      value = r ? r[3] ?? r[0] : 0;
      slider = r && dial(label(now), { min: r[0], max: r[1], step: r[2], value, show: x => r[1] <= 1 || r[0] < 0 || r[2] === 1 && r[1] <= 6 ? "" : sig(x, 3) }, v => { // a share, a power or a choice has no number that a child needs
        const n = beats?.(now), before = Math.floor(value * n + 1e-9), after = Math.floor(v * n + 1e-9);
        if (n && before !== after) sound(after >= n ? "win" : "pop");
        [auto, value] = [false, v];
      });
      bar.replaceChildren(...slider ? [slider.box] : []);
      tell();
      mark(chips, now.id);
      if (!aloud) return;
      once(my.rooms, `${id}/${now.id}`);
      speak(say(now));
    }
    function tell() {
      const item = now, head = [h("h2", {}, say(item), " ", listen(say(item))), ages(), ...body(item), stopOf[`${id}/${item.id}`] ? h("p", {}, h("a", { href: `#why/${stopOf[`${id}/${item.id}`]}` }, u.whyMap)) : ""];
      text.replaceChildren(...head);
      if (text.offsetParent || extra[id]) notes(id).then(all => {
        const n = all[item.id];
        if (!n || item !== now) return;
        text.replaceChildren(...head, ...deeper(n));
      });
    }
    redraw.add(tell);
    chips.append(...items.map(x => h("a", { className: "chip", href: `#${id}/${x.id}`, "data-id": x.id }, x[lang]?.name ?? x.name)));
    show(items[0].id);
    const step = by => { location.hash = `${id}/${items[(items.indexOf(now) + by + items.length) % items.length].id}`; };
    return { show, tell, box: [chips, h("div", { className: "bench" }, h("div", {}, canvas, bar), h("div", {}, text, h("div", { className: "tools" }, button(u.back, () => step(-1)), button(u.go, () => step(1), { className: "tool film" }))))] };
  }
  const line = (head, words) => h("p", {}, h("b", {}, head + " "), words);
  const shows = {};
  shows.four = gallery("four", Object.entries(t.four).map(([id, x]) => ({ id, ...x })), {
    draw: (p, time, id, v) => FOUR[id](p, time, v), range: x => RANGE4[x.id], label: () => u.move, say: x => x.name, body: x => [h("p", {}, x.say), h("p", {}, x.more)],
  });
  shows.net = gallery("net", BRIDGES, {
    draw: drawBridge, range: () => [0, 1, 0.01], label: () => `${u.internet} → ${u.real2}`, say: b => b[lang].name,
    body: b => [line(u.internet + ":", b[lang].net), line(u.real2 + ":", b[lang].world), line(u.field + ":", b[lang].science), line(u.help2, b[lang].why), h("p", {}, h("a", { href: go(b.to) }, u.play), " ", source(b.source))],
  });
  const letter = ([sign, color, means]) => { const b = h("b", {}, sign); b.style.color = color; return h("li", {}, b, " ", means); };
  shows.formulas = gallery("formulas", FORMULAS.map(f => ({ ...f, ...FORMULA[f.id] })), {
    draw: (p, time, id, v) => drawFormula(p, time, id, v), range: () => [0, 1, 0.01], label: () => u.build, say: f => f[lang].name, beats: f => f.beats,
    body: f => [h("h3", {}, u.letters), h("ul", { className: "letters" }, f[lang].parts.map(letter)), line(u.because, f[lang].why), line(u.life2 + ":", f[lang].real), h("p", {}, source(f.source))],
  });
  shows.cone = gallery("cone", CONES.map(c => ({ ...c, ...CONE[c.id] })), {
    draw: (p, time, id, v) => drawCone(p, time, id, v), range: c => c.range, label: c => c[lang].slider, say: c => c[lang].name,
    body: c => [h("h3", {}, u.letters), h("ul", { className: "letters" }, c[lang].parts.map(letter)), line(u.because, c[lang].why), line(u.life2 + ":", c[lang].real), h("p", {}, source(c.source), " ", h("a", { href: "https://github.com/maciejszulia/null-cone-gravity-explained/blob/main/guide/00-big-picture.md", rel: "noopener" }, u.guide))],
  });
  for (const [id, room, draw] of [["motion", motion, motion.drawMotion], ["light", light, light.drawLight], ["sky", sky, sky.drawSky]]) shows[id] = gallery(id, room.CARDS.map(c => ({ ...c, ...room.WORDS[c.id] })), {
    draw, story: (c, time) => c.show?.(time) ?? c.range[3], range: c => c.range, label: c => c[lang].slider, say: c => c[lang].name,
    body: c => [h("h3", {}, u.letters), h("ul", { className: "letters" }, c[lang].parts.map(letter)), line(u.because, c[lang].why), line(u.life2 + ":", c[lang].real), h("p", {}, source(c.source))],
  });
  shows.news = gallery("news", news.CARDS.map(c => ({ ...c, ...news.WORDS[c.id] })), {
    draw: news.drawNews, range: c => c.range, label: c => c[lang].slider, say: c => c[lang].name,
    body: c => [h("h3", {}, u.letters), h("ul", { className: "letters" }, c[lang].parts.map(letter)), line(u.because, c[lang].why), line(u.life2 + ":", c[lang].real),
      h("details", { className: "quest" }, h("summary", {}, c[lang].ask), h("p", {}, c[lang].answer)), h("p", {}, u.preprint, " ", source(c.source))],
  });
  shows.life = gallery("life", life.CARDS, {
    draw: life.drawCard, range: c => c.slider && [c.slider.min, c.slider.max, c.slider.step, c.slider.value], label: c => c.slider[lang], say: c => c[lang].ask ?? c[lang].name,
    body: c => [...c[lang].parts.map(s => h("p", {}, s)), line(u.fun + ":", c[lang].funny), h("p", { className: "ask" }, c[lang].think), h("p", {}, source(c.source))],
  });
  shows.data = gallery("data", data.CHARTS, {
    draw: (p, time, id, v) => data.drawChart(p, time, id, v, lang), story: (c, time) => c.story(clamp(time / data.STORY)), range: c => c.slider && [c.slider.min, c.slider.max, c.slider.step, c.slider.value], label: c => c.slider[lang], say: c => c[lang].name,
    body: c => [h("p", {}, c[lang].see), h("p", {}, c[lang].wow), h("p", { className: "ask" }, c[lang].think), h("p", {}, `${u.data}: `, h("a", { href: c.source.url, rel: "noopener" }, c.source.name), `, ${c.source.asOf}, ${c.source.licence}`)],
  });

  // tools/fresh.py writes the newest titles beside the site. The page itself talks to nobody else (connect-src 'self').
  // ponytail: GitHub Pages gets a new list every day, another address gets one with each upload; a daily task on that server would close the gap
  const DAILY = "https://maciejszulia.github.io/math/", papers = h("div", { role: "status" });
  const freshen = async () => {
    papers.replaceChildren(h("p", {}, u.freshWait));
    const data = await fetch(new URL("knobs/fresh.json", site)).then(r => r.ok ? r.json() : {}).catch(() => ({})), good = (data.papers ?? []).filter(x => /^\d{4}\.\d{4,5}$/.test(x.id) && names[x.card]);
    papers.replaceChildren(h("p", {}, good.length ? u.preprint : u.freshNone), h("ul", { className: "fresh" }, good.map(x => h("li", {},
      h("p", { className: "ask" }, h("span", { lang: "en" }, x.word), lang === "pl" ? ` to ${x.pl}. ` : ". ", h("a", { href: "#" + x.card }, names[x.card])),
      h("p", {}, h("a", { href: "https://arxiv.org/abs/" + x.id, rel: "noopener", lang: "en" }, x.title), " ", h("time", {}, x.date))))), String(site).startsWith(DAILY) ? "" : h("p", {}, h("a", { href: `${DAILY}${lang === "en" ? "en/" : ""}gra/#news`, rel: "noopener" }, u.freshDaily)));
  };
  const newsTab = [...shows.news.box, h("section", {}, h("h2", {}, u.fresh), h("p", {}, u.freshSay, " ", listen(u.freshSay)), button(u.freshGo, freshen, { className: "tool film" }), papers)];

  // ---------------------------------------------------------------- what the child wants it for
  const goals = h("div", { className: "cards" }), plan = h("div", {}), own = h("input", { type: "text", maxLength: 80, value: my.own, oninput: () => { my.own = own.value; keep(); } });
  function aim(id, aloud) {
    const g = GOALS.find(x => x.id === id);
    my.goal = g ? id : "";
    keep();
    goals.replaceChildren(...GOALS.map(x => button(x[lang].name, () => aim(x.id, true), { "aria-pressed": String(x.id === id) })));
    if (!g) return plan.replaceChildren();
    const x = g[lang];
    plan.replaceChildren(h("h3", {}, x.why, " ", listen(x.why)), h("p", {}, u.steps + ":"), ...x.steps.map((s, i) => {
      const key = `${id}:${i}`, box = h("input", { type: "checkbox", checked: my.did.includes(key), onchange: () => { if (box.checked) { once(my.did, key); win(s); } else { my.did = my.did.filter(y => y !== key); keep(); } } });
      return h("label", { className: "check" }, box, " ", s);
    }), h("p", {}, ...g.bridges.flatMap(b => [h("a", { href: `#net/${b}` }, BRIDGES.find(y => y.id === b)[lang].name), " "]), h("a", { href: go(g.to) }, u.play)));
    if (aloud) speak(x.why);
  }
  aim(my.goal);
  const netTab = [...shows.net.box, h("section", { className: "goals" }, h("h2", {}, u.goals), h("p", {}, u.goalSay), goals, plan, h("label", {}, u.goalOwn + " ", own))];
  const neurons = life && h("section", {}, h("h2", {}, u.neurons), h("p", {}, u.neuronsSay), h("div", { className: "wide" }, stage(u.neurons, (p, time) => life.drawNeurons(p, calm ? 60 : time, life.NEURONS, lang))));

  // ---------------------------------------------------------------- a desk: one world with five knobs, used by challenges, missions and the class
  function desk(changed = () => {}) {
    const hero = new Hero(), d = { steps: [...NONE], w: home }, facts = h("dl", { className: "facts" });
    const renew = () => { d.w = world(factors(d.steps)); facts.replaceChildren(...rows(d.w).map(([k, v]) => h("div", {}, h("dt", {}, k), h("dd", {}, v)))); changed(); };
    const dials = KNOBS.map((name, i) => dial(t.knobs[name].name, { min: -300, max: 300, jump: 2, value: 0, show: s => "× " + sig(10 ** (s / 100)), help: t.knobs[name].say }, v => { d.steps = d.steps.with(i, v); renew(); }));
    d.put = steps => { d.steps = [...steps]; steps.forEach((s, i) => dials[i].set(s)); renew(); };
    d.tick = () => {};
    d.view = h("div", {}, stage(t.tabs.world, (p, time, dt) => { hero.step(dt, d.w); drawWorld(p, calm ? 0 : time, d.w, hero, { labels: { atom: u.atom, lamp: u.lamp }, still: calm }); d.tick(dt); }), facts);
    d.dials = h("div", { className: "dials" }, dials.map(x => x.box));
    renew();
    return d;
  }
  const seen = w => !w.relativistic && w.line >= 380 && w.line <= 750;
  const describe = (w, thing) => ({ jump: () => `${sig(w.jump)} ${u.heights}`, star: () => t.stars[w.star], planet: () => t.planets[w.planet], neon: () => seen(w) ? `${Math.round(w.line)} nm` : u.unseenLight, bricks: () => `${w.elements}` })[thing]();

  // A world that somebody else has set. Each thing has a lamp; with `secret` the lamps do not say what they want.
  function joint() {
    const d = desk(), lamps = h("ul", { className: "lamps" }), say = h("p", { role: "status", className: "ask" });
    let goal = null, mask = 0, rest = 0, solved = true;
    const box = h("section", { hidden: true });
    d.tick = dt => {
      if (!goal) return;
      for (const li of lamps.children) li.classList.toggle("on", agrees(d.w, goal, 1 << +li.dataset.bit));
      rest = agrees(d.w, goal, mask) ? rest + dt : 0;
      if (solved || rest < 0.9) return;
      solved = true;
      once(my.joint, encode("M", [...code, mask]));
      say.replaceChildren(u.givenDone, " ", u.givenReal);
      win(u.givenDone);
    };
    let code = NONE;
    return { box, set(values, secret) {
      code = values.slice(0, KNOBS.length);
      [goal, mask, rest, solved] = [world(factors(code)), values[KNOBS.length], 0, false];
      const order = secret ? TEAMS : THINGS, asked = order.filter(x => mask >> THINGS.indexOf(x) & 1);
      lamps.replaceChildren(...asked.map((x, i) => h("li", { "data-bit": THINGS.indexOf(x) }, secret ? `${u.team} ${i + 1}` : `${t.things[x]}: ${describe(goal, x)}`)));
      say.textContent = secret ? u.teamAsk : u.givenAsk;
      d.put(NONE);
      box.hidden = false;
      box.replaceChildren(h("h2", {}, secret ? u.teamWorld : u.given), h("div", { className: "bench" }, d.view, h("div", {}, h("div", { className: "quest" }, say, lamps, h("p", {}, u.givenHint)), d.dials)));
    } };
  }

  // ---------------------------------------------------------------- challenges without an end
  const task = { box: h("div", { className: "quest" }), level: h("p", { className: "count" }) }, tool = desk();
  let challenge = null, missed = false, steady = 0, done = true;
  const toolBox = h("div", { className: "bench", hidden: true }, tool.view, tool.dials);
  const solvedNow = () => { // the same praise for every kind of answer
    done = true;
    if (!missed) my.skill = next(my.skill, true);
    my.right++;
    keep();
    task.reply.replaceChildren(h("b", {}, u.good + " "), challenge.why, " ", listen(challenge.why));
    task.hint.hidden = true;
    win(`${u.good} ${challenge.why}`);
    level();
    task.more.focus();
  };
  const answer = given => {
    if (done) return;
    if (right(challenge, given)) return solvedNow();
    if (!missed) { my.skill = next(my.skill, false); keep(); level(); }
    missed = true;
    task.reply.textContent = u.almost;
    task.hint.hidden = false;
    sound("pop");
    speak(u.almost);
  };
  const level = () => { task.level.textContent = `${fill(u.level, { n: my.skill.level })}. ${fill(u.solved, { n: my.right })}`; };
  tool.tick = dt => { if (done || challenge?.answer.type !== "knobs") return; steady = right(challenge, tool.steps) ? steady + dt : 0; if (steady > 0.9) solvedNow(); };
  function pose(c, aloud) {
    [challenge, missed, steady, done] = [c, false, 0, false];
    const a = c.answer, field = h("input", { type: "text", maxLength: 80, autocomplete: "off", autocapitalize: "off", spellcheck: false, "aria-label": u.answer });
    const how = a.type === "choice" ? h("div", { className: "tools" }, a.options.map((text, i) => button(text, () => answer(i)))) : a.type === "knobs" ? h("p", {}, u.setIt)
      : h("form", { className: "tools", onsubmit: e => { e.preventDefault(); if (field.value.trim()) answer(field.value); } }, h("label", {}, u.answer + " ", field, a.unit ? " " + a.unit : ""), h("button", { className: "tool film" }, u.check));
    Object.assign(task, { reply: h("p", { role: "status" }), hint: h("p", { className: "hint", hidden: true }, c.hint), more: button(u.another, () => fresh(true), { className: "tool film" }) });
    const points = a.points && h("div", { className: "scroll" }, h("table", { className: "points" }, h("tbody", {}, ["x", "y"].map((name, i) => h("tr", {}, h("th", {}, name), a.points.map(q => h("td", {}, String(Array.isArray(q) ? q[i] : q[name]))))))));
    task.box.replaceChildren(h("p", { className: "ask" }, c.ask, " ", listen(c.ask)), points ?? "", how, task.hint, task.reply, h("div", { className: "tools" }, button(u.hint, () => { task.hint.hidden = false; speak(c.hint); }), task.more, button(u.daily, () => pose(daily(new Date().toLocaleDateString("sv"), lang), true))));
    toolBox.hidden = a.type !== "knobs";
    if (a.type === "knobs") tool.put(NONE);
    level();
    if (aloud) speak(c.ask);
  }
  const fresh = aloud => pose(make(pick(my.skill, Math.random), my.skill.level, Math.random, lang), aloud);
  fresh();
  const challengeTab = [task.level, task.box, toolBox];

  // ---------------------------------------------------------------- predict: see the beginning, say what comes next, compare
  const ahead = (() => {
    let now = SYSTEMS[0], k, guess = 0, open = 0, done = false, slider;
    const chips = h("nav", { className: "fields strip", "aria-label": t.tabs.predict }), ask = h("div", {}), bar = h("div", { className: "dials" }), out = h("div", { role: "status" }), score = h("div", {});
    const canvas = stage(t.tabs.predict, (p, time, dt) => { if (done) open = calm ? 1 : Math.min(1, open + dt / 2.5); drawPredict(p, calm ? 1 : time, now.id, guess, k, open); });
    const check = button(u.verify, () => {
      if (done) return;
      done = true;
      const e = miss(now.id, k, guess), w = FORESEE[now.id][lang];
      my.misses = [...my.misses, [now.id, Math.round(e)]].slice(-60);
      once(my.did, "predict");
      keep();
      sound(e < 8 ? "win" : "pop");
      out.replaceChildren(h("p", { className: "ask" }, fill(u.truth, { x: sig(truth(now.id, k), 3), unit: now.unit, e: Math.round(e) })), h("p", {}, w.rule), ...formula({ text: now.formula, [lang]: w.parts }), h("p", {}, source(now.source)));
      check.hidden = true;
      tellScore();
    }, { className: "tool film" });
    function tellScore() { // the mean miss of the first five and of the last five answers
      const all = my.misses.map(x => x[1]), mean = list => Math.round(list.reduce((s, v) => s + v, 0) / list.length);
      score.replaceChildren(...all.length ? [h("h3", {}, u.progress), h("p", {}, all.length < 6 ? fill(u.firstMiss, { e: mean(all) }) : fill(u.progressSay, { a: mean(all.slice(0, 5)), b: mean(all.slice(-5)) })), h("div", { className: "bars", "aria-hidden": "true" }, all.slice(-30).map(e => { const b = h("i"); b.style.height = `${4 + e * 0.9}px`; return b; }))] : []);
    }
    function show(id) {
      now = SYSTEMS.find(x => x.id === id) ?? now;
      [done, open, k] = [false, 0, round(now.id, my.misses.filter(x => x[0] === now.id).length)];
      const w = FORESEE[now.id][lang];
      guess = Math.round((now.range[0] + now.range[1]) / 2);
      slider = dial(u.guess, { min: now.range[0], max: now.range[1], step: now.range[2], value: guess, show: x => `${sig(x, 3)} ${now.unit}` }, v => { if (!done) guess = v; else slider.set(guess); });
      bar.replaceChildren(slider.box);
      ask.replaceChildren(h("h2", {}, w.name), h("p", { className: "ask" }, w.ask, " ", listen(w.ask)), h("p", {}, `${u.axis}: ${w.time}.`));
      out.replaceChildren();
      check.hidden = false;
      mark(chips, now.id);
    }
    chips.append(...SYSTEMS.map(s => h("a", { className: "chip", href: `#predict/${s.id}`, "data-id": s.id }, FORESEE[s.id][lang].name)));
    show(now.id);
    tellScore();
    return { show, box: [chips, h("div", { className: "bench" }, h("div", {}, canvas, bar), h("div", {}, ask, h("div", { className: "tools" }, check, button(u.nextRound, () => show(now.id))), out, score))] };
  })();
  shows.predict = ahead;

  // ---------------------------------------------------------------- the power: who set the rules, and now the child sets them
  const reply = h("p", { role: "status", className: "ask" }), mine = h("div", { hidden: !my.power }), maker = desk(), ticks = THINGS.map(x => h("input", { type: "checkbox", value: x, checked: x === "jump" })), codeOut = h("p", { role: "status" });
  const copyOf = code => button(u.copy, async e => { const address = `${location.href.split("#")[0]}#${code}`; try { await navigator.clipboard.writeText(address); e.target.textContent = u.copied; } catch { location.hash = code; } });
  mine.append(h("h2", {}, u.mineNow), h("p", {}, u.makeSay), h("div", { className: "bench" }, maker.view, h("div", {}, maker.dials, h("div", { className: "quest" }, THINGS.map((x, i) => h("label", { className: "check" }, ticks[i], " ", t.things[x])), button(u.make, () => {
    const mask = ticks.reduce((m, x, i) => m | x.checked << i, 0);
    if (!mask) { codeOut.textContent = u.pickOne; return; }
    if (agrees(home, maker.w, mask)) { codeOut.textContent = u.likeHome; return; }
    const code = encode("M", [...maker.steps, mask]);
    once(my.made, code);
    codeOut.replaceChildren(h("output", { className: "code" }, code), " ", copyOf(code), h("br"), u.proof);
    win(u.proof);
  }, { className: "tool film" }), codeOut))));
  const given = joint(), powerTab = [h("section", { className: "quantum" }, h("h2", {}, u.who, " ", listen(u.who)), h("div", { className: "tools" }, t.who.map(([text, back], i) => button(text, () => {
    reply.textContent = back;
    if (i !== 2) return speak(back);
    my.power = true;
    keep();
    mine.hidden = false;
    win(back);
  }))), reply, h("p", {}, u.whoWorld)), given.box, mine];

  // ---------------------------------------------------------------- design a world
  const x = PLANET[lang], keys = Object.keys(LIMITS), planet = { ...EARTH }, FULL = 60;
  let stickers = [[0, 210, 372], [2, 90, 392], [4, 330, 380]], pen = 0;
  const number = (v, unit) => `${sig(v)} ${unit}`, title = h("h2", {}), verdict = h("p", {}), numbers = h("dl", { className: "facts" }), reasons = h("ul", {}), note = h("p", { role: "status" }), named = h("input", { type: "text", maxLength: 40 }), shelf = h("ul", { className: "album" });
  function settleWorld() {
    const w = design(planet), v = real(planet), [name, say] = x.kinds[w.kind];
    title.replaceChildren(name, " ", listen(`${name}. ${say}`));
    verdict.textContent = say;
    const days = w.year * 365.25;
    numbers.replaceChildren(...[[x.facts.warm, `${Math.round(w.warm)} °C`], [x.facts.year, `${days < 1000 ? Math.round(days) : sig(days)} ${x.facts.days}`], [x.facts.jump, number(w.jump, x.facts.heights)]].map(([k, s]) => h("div", {}, h("dt", {}, k), h("dd", {}, s))));
    reasons.replaceChildren(...["light", v.air && !w.air ? "lost" : "air", "jump", "year"].map(r => h("li", {}, x.rules[r])));
  }
  const planetDials = keys.map(k => dial(x.knobs[k], { min: LIMITS[k][0], max: LIMITS[k][1], value: planet[k], show: s => k === "water" ? `${s * 5}%` : number(real({ ...planet, [k]: s })[k], x.units[k]).trim() }, v => { planet[k] = v; settleWorld(); }));
  const setPlanet = values => { keys.forEach((k, i) => { planet[k] = values[i]; planetDials[i].set(values[i]); }); settleWorld(); };
  const canvas = stage(t.tabs.design, (p, time) => drawDesign(p, calm ? 0 : time, planet, stickers), at => place2(pen, at.x, at.y));
  const place2 = (kind, px, py) => {
    if (stickers.length >= FULL) { note.textContent = x.full; return; }
    const floats = STICKERS[kind] === "kite", a = Math.round(clamp(px, 30, W - 30)), b = Math.round(floats ? clamp(py, 40, 330) : clamp(py, GROUND(px), H - 12));
    stickers.push([kind, a, b]);
    sound("pop");
  };
  const palette = h("div", { className: "tools", role: "group", "aria-label": x.put }, STICKERS.map((s, i) => button(x.things[s], e => { // the keyboard puts a thing in a free place, a finger chooses it first
    pen = i;
    for (const b of palette.children) b.setAttribute("aria-pressed", String(b === e.currentTarget));
    if (e.detail === 0) place2(i, 60 + Math.random() * 480, 380 + Math.random() * 110);
  }, { "aria-pressed": String(i === 0) })));
  const draft = values => values.slice(0, keys.length).map((v, i) => Number.isInteger(v) ? clamp(v, ...LIMITS[keys[i]]) : EARTH[keys[i]]);
  const good = s => Array.isArray(s) && STICKERS[s[0]] && Number.isFinite(s[1]) && Number.isFinite(s[2]);
  function showShelf() { // the worlds that the child kept
    shelf.replaceChildren(...my.designs.map((d, i) => h("li", {}, button("", () => { setPlanet(draft(d.values)); stickers = d.things.filter(good).slice(0, FULL).map(s => [...s]); named.value = d.name; canvas.scrollIntoView({ block: "center" }); }, { className: "", "aria-label": d.name || x.nameless }), button(u.remove, () => { my.designs.splice(i, 1); keep(); showShelf(); }))));
    my.designs.forEach((d, i) => shelf.children[i].firstChild.append(picture(p => drawDesign(p, 1, Object.fromEntries(keys.map((k, j) => [k, draft(d.values)[j]])), d.things.filter(good))), h("small", {}, d.name || x.nameless)));
    if (Brush) paint(Brush);
  }
  const designTab = [h("p", {}, x.say), h("div", { className: "bench" },
    h("div", {}, canvas, h("p", {}, h("b", {}, x.put + ":")), palette, h("div", { className: "tools" }, button(x.undo, () => stickers.pop()), button(x.clear, () => { stickers = []; }), button(x.earth, () => setPlanet(Object.values(EARTH))), button(x.chance, () => { setPlanet(keys.map(k => LIMITS[k][0] + Math.floor(Math.random() * (LIMITS[k][1] - LIMITS[k][0] + 1)))); sound("pop"); }))),
    h("div", {}, h("div", { className: "dials" }, planetDials.map(d => d.box)), h("div", { className: "verdict" }, title, verdict, numbers, h("details", {}, h("summary", {}, x.why), reasons)),
      h("div", { className: "tools" }, h("label", {}, x.name + " ", named), button(x.save, () => {
        my.designs.unshift({ name: named.value.trim(), values: keys.map(k => planet[k]), things: stickers.map(s => [...s]) });
        my.designs.length = Math.min(my.designs.length, 30);
        keep(); showShelf();
        note.textContent = x.saved;
        win(x.saved);
      }, { className: "tool film" }), button(u.copy, async e => { const code = encode("D", keys.map(k => planet[k])), b = e.currentTarget; try { await navigator.clipboard.writeText(`${location.href.split("#")[0]}#${code}`); b.textContent = u.copied; } catch { location.hash = code; } })), note)),
    h("h2", {}, x.mine), shelf, h("p", {}, x.real, " ", h("a", { href: "https://science.nasa.gov/exoplanets/", rel: "noopener" }, u.source))];
  settleWorld();

  // ---------------------------------------------------------------- the class: every team knows one secret, one world must suit them all
  const shared = joint(), cards = h("div", { className: "print-cards" }), classCode = h("output", { className: "code" }), secretSay = h("p", { role: "status", className: "ask" });
  const count = h("select", {}, [3, 4, 5].map(n => h("option", { value: n, selected: n === 5 }, String(n)))), which = h("select", {}, TEAMS.map((_, i) => h("option", { value: i }, String(i + 1)))), typed = h("input", { type: "text", maxLength: 40, autocomplete: "off", autocapitalize: "characters" });
  const teach = h("div", { className: "tools" }, h("label", {}, u.howMany + " ", count), button(u.draw, () => {
    const mask = TEAMS.slice(0, +count.value).reduce((m, x) => m | 1 << THINGS.indexOf(x), 0);
    let steps, w;
    do { steps = KNOBS.map(() => Math.round(Math.random() * 120 - 60)); w = world(factors(steps)); } while (w.star !== "shines" || w.planet !== "good" || !seen(w) || ["jump", "neon", "bricks"].some(x => agrees(w, home, 1 << THINGS.indexOf(x))));
    const code = encode("M", [...steps, mask]);
    classCode.textContent = code;
    shared.set([...steps, mask], true);
    cards.replaceChildren(...TEAMS.slice(0, +count.value).map((x, i) => h("article", {}, h("h2", {}, `${u.team} ${i + 1}`), h("p", {}, u.secretIs), h("p", { className: "big" }, `${t.things[x]}: ${describe(w, x)}`), h("p", {}, u.teamRule))));
    printer.hidden = false;
  }, { className: "tool film" }));
  const printer = button(u.print, () => { document.documentElement.classList.add("cards-only"); addEventListener("afterprint", () => document.documentElement.classList.remove("cards-only"), { once: true }); print(); }, { hidden: true });
  const teamTab = [
    h("p", {}, u.teamSay), h("h2", {}, u.teacher), teach, h("p", {}, classCode, " ", printer), shared.box,
    h("h2", {}, u.inTeam), h("form", { className: "tools", onsubmit: e => {
      e.preventDefault();
      const found = decode(typed.value), x = TEAMS[+which.value];
      const good = found?.kind === "M" && found.values[KNOBS.length] >> THINGS.indexOf(x) & 1;
      secretSay.textContent = good ? `${u.secretIs} ${t.things[x]}: ${describe(world(factors(found.values)), x)}. ${u.teamRule}` : u.badCode;
    } }, h("label", {}, u.enter + " ", typed), h("label", {}, u.team + " ", which), h("button", { className: "tool film" }, u.load)), secretSay, cards,
  ];

  // ---------------------------------------------------------------- the rules of paradise
  const rules = h("ol", { className: "rules" }), rule = h("input", { type: "text", maxLength: 120 });
  const settle = () => rules.replaceChildren(...t.paradise.map(x => h("li", {}, x)), ...my.rules.map((x, i) => h("li", { className: "own" }, x, " ", button(u.remove, () => { my.rules.splice(i, 1); keep(); settle(); }))));
  settle();
  const paradise = h("section", {}, h("h2", {}, u.paradise), h("p", {}, u.paradiseSay), rules, h("form", { className: "tools", onsubmit: e => { e.preventDefault(); const x = rule.value.trim(); if (!x || my.rules.length > 50) return; my.rules.push(x); rule.value = ""; keep(); settle(); win(x); } }, h("label", {}, u.ownRule + " ", rule), h("button", { className: "tool film" }, u.addRule)));

  // ---------------------------------------------------------------- active systems: set the parts, watch the whole story, change one thing and compare
  shows.systems = (() => {
    const { SYSTEMS, WORDS, drawSystem } = active, SHOW = 9; // seconds of one story
    let now, k, run, old = null, since = 0, told = false;
    const chips = h("nav", { className: "fields strip", "aria-label": t.tabs.systems }), bar = h("div", { className: "dials" }), text = h("div", { className: "verdict" }), out = h("p", { className: "ask", role: "status" });
    const canvas = stage(t.tabs.systems, (p, time, dt) => {
      since += dt;
      const share = calm ? 1 : Math.min(1, since / SHOW);
      drawSystem(p, calm ? 1 : time, now.id, k, run, share, old, lang === "pl" ? "pl-PL" : "en-GB");
      if (share < 1 || told) return;
      told = true;
      const good = now.good(run), say = `${fill(WORDS[now.id][lang].result, { x: now.result(run) < 20 ? sig(now.result(run)) : sig(Math.round(now.result(run)), 5) })} ${good ? u.sysGood : u.sysTry}`;
      out.textContent = say;
      if (good && once(my.did, "systems/" + now.id)) win(say);
    });
    const start = () => { [run, since, told] = [now.run(k), 0, false]; out.textContent = ""; };
    const change = f => { if (since > 1) old = run; f(); start(); }; // one pull of a slider is one change
    const dials = () => bar.replaceChildren(...now.dials.map(([min, max, step], i) => dial(WORDS[now.id][lang].dials[i], { min, max, step, value: k[i], show: x => sig(x, 3) }, v => change(() => { k[i] = v; })).box));
    function tell() {
      const item = now, w = WORDS[item.id][lang], stop = stopOf[`systems/${item.id}`], head = [h("h2", {}, w.name, " ", listen(w.name)), h("p", { className: "ask" }, w.ask, " ", listen(w.ask)), out,
        h("div", { className: "tools" }, button(u.sysAgain, start, { className: "tool film" }), button(u.sysRandom, () => { change(() => { k = now.dials.map(([a, b, step]) => +(a + Math.round(Math.random() * (b - a) / step) * step).toFixed(2)); }); dials(); })),
        h("ul", { className: "legend" }, w.lines.map((name, i) => { const b = h("b", {}, "━"); b.style.color = item.lines[i]; return h("li", {}, b, " ", name); })), h("p", {}, `${u.axis}: ${w.axis}.`), ages(), line(u.because, w.why), line(u.life2 + ":", w.real), stop ? h("p", {}, h("a", { href: "#why/" + stop }, u.whyMap)) : ""];
      text.replaceChildren(...head);
      if (text.offsetParent || extra.systems) notes("systems").then(all => { if (all[item.id] && item === now) text.replaceChildren(...head, ...deeper(all[item.id])); });
    }
    function show(id, aloud) {
      now = SYSTEMS.find(x => x.id === id) ?? SYSTEMS[0];
      [k, old] = [now.dials.map(d => d[3]), null];
      dials();
      start();
      tell();
      mark(chips, now.id);
      if (aloud) { once(my.rooms, "systems/" + now.id); speak(WORDS[now.id][lang].ask); }
    }
    for (const s of SYSTEMS) names["systems/" + s.id] = WORDS[s.id][lang].name;
    redraw.add(tell);
    chips.append(...SYSTEMS.map(s => h("a", { className: "chip", href: `#systems/${s.id}`, "data-id": s.id }, WORDS[s.id][lang].name)));
    show();
    return { show, tell, box: [chips, h("div", { className: "bench" }, h("div", {}, canvas, bar), text)] };
  })();

  // ---------------------------------------------------------------- what follows from what: a walk on the map of causes
  shows.why = (() => {
    const pl = lang === "pl", name = id => STOPS[id][pl ? 1 : 2].replace("|", " ");
    let here = "formula", since = 9, from = null, goal = trip(here), road = [here];
    const title = h("h2"), quest = h("p", { className: "ask", role: "status" }), more = h("div"), look = h("a", { className: "tool film" }, u.whyLook);
    const canvas = stage(t.tabs.why, (p, time, dt) => { since += dt; drawWhy(p, calm ? 0.3 : time, here, { lang, since: calm ? 9 : since, from, goal }); }, spot => { const id = touched(here, spot); if (id) step(id); });
    const arrows = (head, list, side, none) => [h("h3", {}, head), list.length ? h("ul", { className: "arrows" }, list.map(a => h("li", {}, button(name(a[side]), () => step(a[side])), h("span", {}, a[pl ? 2 : 3])))) : h("p", {}, none)];
    function tell() {
      const there = here === goal && road.length > 1;
      title.textContent = name(here);
      look.href = go(STOPS[here][0]);
      quest.textContent = there ? `${u.whyThere} ${road.map(name).join(", ")}.` : fill(u.whyGoal, { name: name(goal), n: steps(here, goal) });
      more.replaceChildren(...arrows(u.whyFrom, causes(here), 0, u.whyStart), ...arrows(u.whyTo, results(here), 1, u.whyEnd));
    }
    function step(id) {
      const { up, down } = layout(here), a = ARROWS.find(x => x.includes(here) && x.includes(id)), place = [...up, ...down].find(x => x[0] === id);
      if (here === goal) [goal, road] = [trip(here), [here]];
      [from, since, here] = [place.slice(1), 0, id];
      road.push(id);
      history.replaceState(null, "", "#why/" + id);
      tell();
      if (here === goal) win(quest.textContent); else { sound("pop"); speak(a[pl ? 2 : 3]); }
    }
    const again = button(u.whyNew, () => { [goal, road] = [trip(here), [here]]; tell(); speak(quest.textContent); });
    tell();
    return {
      show(id) { if (!Object.hasOwn(STOPS, id)) return; [here, since, road, goal] = [id, 9, [id], trip(id)]; tell(); },
      box: [h("div", { className: "bench" }, h("div", {}, canvas), h("div", { className: "verdict" }, title, quest, h("div", { className: "tools" }, look, again), more))],
    };
  })();

  // ---------------------------------------------------------------- the walk: the world tells its story and the child only watches
  const walker = new Hero(), at = G => world({ ...HOME, G }), place = (p, time, dt, w) => { walker.step(dt, w); drawWorld(p, time, w, walker, { still: calm }); };
  const swing = (since, [a, b]) => lerp(a, b, 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, since / 7)));
  const stops = [
    { say: t.walk.home, to: "world", draw: (p, s, dt) => place(p, s, dt, home) },
    { say: t.walk.jump, to: "world", draw: (p, s, dt) => place(p, s, dt, at(10 ** -Math.min(0.45, s / 8))) },
    { say: t.walk.dark, to: "world", draw: (p, s, dt) => place(p, s, dt, at(10 ** -Math.min(1.1, 0.45 + s / 5))) },
    ...life ? ["mouse", "heart", "well"].map(id => life.CARDS.find(c => c.id === id)).filter(Boolean).map(c => ({ say: c[lang].parts[0], to: `life/${c.id}`, draw: (p, s) => life.drawCard(p, s, c.id, c.slider?.value ?? 0) })) : [],
    { say: BRIDGES[0][lang].world, to: "net/ping", draw: (p, s) => drawBridge(p, s, "ping", s / 5) },
    ...data ? data.CHARTS.slice(0, 2).map(c => ({ say: c[lang].name, to: `data/${c.id}`, draw: (p, s) => data.drawChart(p, s, c.id, c.slider?.value ?? 0, lang) })) : [],
    { say: t.walk.pass, to: "four/pass", draw: (p, s) => FOUR.pass(p, s, swing(s, [-1.2, 1.2])) },
    { say: t.walk.turn, to: "four/turn", draw: (p, s) => FOUR.turn(p, s, swing(s, [0, 1])) },
    { say: t.walk.goal, to: "net", draw: (p, s) => people(p, s) },
    { say: t.walk.power, to: "power", draw: (p, s) => { p.clear("#fff8df"); p.human(300, 470, 88, { t: s, mood: "wow", up: true }); } },
    { say: t.walk.garden, to: "garden", draw: (p, s) => meadow(p, s) },
  ];
  let stop = 0, since = 0, playing = false;
  const tale = h("p", { className: "ask", role: "status" }), stay = h("a", { className: "tool", href: "#world" }, u.stay), player = button(u.walk, () => { playing = !playing; if (!playing) speak(tale.textContent); visitStop(stop); }, { className: "tool film" });
  function visitStop(i) {
    stop = (i + stops.length) % stops.length;
    since = 0;
    const s = stops[stop];
    tale.textContent = s.say;
    stay.href = "#" + s.to;
    player.textContent = playing ? u.pause : u.walk;
    if (!playing) return;
    const mineNow = stop;
    speak(s.say).then(async told => {
      while (told && playing && stop === mineNow && since < 6) await new Promise(f => setTimeout(f, 200));
      if (!told || !playing || stop !== mineNow) return;
      if (stop === stops.length - 1) playing = false;
      visitStop(stop + 1);
    });
  }
  const people = (p, s) => { p.clear("#cfe8ff"); p.ellipse(300, 560, 480, 210, { fill: tint(GREEN, 0.35) }); LOOKS.skin.forEach((skin, i) => p.human(90 + 105 * i, 440 + 12 * Math.sin(i * 2), 34, { t: s + i, up: (Math.floor(s) + i) % 3 === 0, me: { skin, hair: LOOKS.hair[i], style: LOOKS.style[i % 4], shirt: LOOKS.shirt[i] } })); };
  const meadow = (p, s) => { people(p, s); for (let i = 0; i < 14; i++) { const x = 30 + 41 * i, y = 488 + 14 * Math.sin(i * 1.7); for (let k = 0; k < 5; k++) p.circle(x + 9 * Math.cos(k * 1.257 + i), y + 9 * Math.sin(k * 1.257 + i), 7, { fill: [PINK, ORANGE, BLUE][i % 3] }); p.circle(x, y, 6, { fill: YELLOW }); } };
  const walkStage = stage(u.walk, (p, _, dt) => { since += dt; stops[stop].draw(p, calm ? 7 : since, dt); });
  visitStop(0);

  // who walks here: the child decides what its human looks like
  Object.assign(ME, Object.fromEntries(Object.entries(LOOKS).map(([k, list]) => [k, list[my.look[k] % list.length] ?? list[0]])));
  const mirror = stage(u.whoAmI, (p, time) => { p.clear("#eef4ff"); p.human(300, 490, 104, { t: calm ? 0 : time, up: Math.sin(time / 2) > 0.3 }); });
  const chooser = h("div", { className: "tools" }, Object.keys(LOOKS).map(k => button(u[k], () => { my.look[k] = (my.look[k] + 1) % LOOKS[k].length; ME[k] = LOOKS[k][my.look[k]]; keep(); sound("pop"); })));

  // the rooms as pictures
  const PICTURES = {
    design: p => drawDesign(p, 1, EARTH, [[0, 170, 385], [2, 70, 400], [4, 330, 385], [1, 470, 400], [7, 250, 200]]), formulas: p => drawFormula(p, 1, "pythagoras", 1), cone: p => drawCone(p, 1, "trip", 6), news: p => news.drawNews(p, 0.4, "cube", 2), sky: p => sky.drawSky(p, 3, "orbit", 8.6), motion: p => motion.drawMotion(p, 1.3, "coaster", null), light: p => light.drawLight(p, 1, "rainbow", null), why: p => drawWhy(p, 0.3, "gravity", { lang }), systems: p => { const s = active.SYSTEMS[1], k = s.dials.map(d => d[3]); active.drawSystem(p, 1, s.id, k, s.run(k), 0.9); }, predict: p => drawPredict(p, 1, "moon", 40, round("moon", 1), 0),
    life: life && (p => life.drawCard(p, 1, "mouse", 0)), data: data && (p => data.drawChart(p, 60, data.CHARTS[0].id, data.CHARTS[0].slider?.value ?? 0, lang)), four: p => FOUR.turn(p, 0, 0.12), net: p => drawBridge(p, 1, "wifi", 0.3),
    quanta: p => { p.clear("#fff8df"); for (let i = 0; i < 24; i++) p.circle(300 + 46 * Math.sqrt(i) * Math.cos(i * 2.4), 260 + 46 * Math.sqrt(i) * Math.sin(i * 2.4), 20, { fill: [BLUE, ORANGE, GREEN, PINK, YELLOW][i % 5] }); },
    world: p => { const hero = new Hero(); hero.step(0.4, at(0.3)); drawWorld(p, 1, at(0.3), hero, { still: true }); },
    law: p => { p.clear("#131a33"); p.path(Array.from({ length: 300 }, (_, i) => { const a = i * 0.13, r = 190 / (1 + 0.5 * Math.cos(a * 0.86)); return [300 + r * Math.cos(a), 260 + r * Math.sin(a)]; }), { color: "#7fb2ff", width: 4 }); p.circle(300, 260, 34, { fill: YELLOW }); p.face(300, 260, 28, {}); },
    power: p => { p.clear("#fff8df"); p.human(300, 480, 100, { up: true, mood: "wow" }); }, challenge: p => { p.clear("#eef4ff"); p.text("2, 4, 8, ?", 300, 170, 110, { bold: true, color: BLUE }); p.human(300, 490, 52, { mood: "happy" }); },
    secret: p => { p.clear("#131a33"); ["K", "→", "Ż"].forEach((x, i) => p.text(x, 130 + 170 * i, 260, 150, { bold: true, color: [WHITE, YELLOW, "#7fb2ff"][i] })); },
    two: p => { p.clear("#eef4ff"); p.path(Array.from({ length: 121 }, (_, i) => [5 * i, 150 + 70 * Math.sin(i / 9)]), { color: BLUE, width: 9 }); p.human(180, 480, 56, {}); p.human(420, 480, 56, { me: { skin: LOOKS.skin[1], hair: LOOKS.hair[1], style: "curly", shirt: GREEN } }); },
    team: p => people(p, 0), mind: p => { p.clear("#f3ecff"); p.human(220, 490, 92, { look: { x: 440, y: 90 } }); for (const [x, y, r] of [[350, 200, 14], [390, 160, 22], [470, 100, 62]]) p.circle(x, y, r, { fill: WHITE, color: INK, width: 4 }); p.text("?", 470, 102, 80, { bold: true, color: "#8a63d2" }); }, garden: p => meadow(p, 0),
  };
  const doors = list => h("ul", { className: "album doors" }, list.filter(id => PICTURES[id]).map(id => h("li", {}, h("a", { href: "#" + id }, picture(PICTURES[id]), h("small", {}, `${t.tabs[id]} ${t.ages[id]}`)))));
  const startTab = list => [
    h("div", { className: "bench" }, h("div", {}, walkStage), h("div", {}, h("div", { className: "quest" }, tale, h("div", { className: "tools" }, player, button(u.back, () => visitStop(stop - 1)), button(u.go, () => visitStop(stop + 1)), stay)),
      h("h2", {}, u.whoAmI), h("div", { className: "mirror" }, mirror, chooser))),
    h("h2", {}, u.rooms), doors(list),
  ];
  function picture(draw) { const canvas = h("canvas", { width: 300, height: 260 }); pictures.push([canvas, draw]); return canvas; }
  function paint(Pen) { Brush = Pen; for (const [canvas, draw] of pictures.splice(0)) { const c = canvas.getContext("2d"); c.scale(0.5, 0.5); draw(new Pen(c)); } }
  showShelf();

  return {
    panels: { life: life && [...shows.life.box, neurons], data: data && shows.data.box, four: shows.four.box, net: netTab, challenge: challengeTab, power: powerTab, team: teamTab, design: designTab, formulas: shows.formulas.box, cone: shows.cone.box, news: newsTab, motion: shows.motion.box, sky: shows.sky.box, light: shows.light.box, predict: ahead.box, why: shows.why.box, systems: shows.systems.box }, start: startTab, paradise, names, paint, books: id => BOOKS[id] ? literature(BOOKS[id]) : [],
    show: (tab, item) => shows[tab]?.show(item, true), tell: tab => shows[tab]?.tell?.(), give: values => given.set(values, false), open: values => setPlanet(draft(values)), quiet: () => { if (playing) { playing = false; player.textContent = u.walk; } },
  };
}
