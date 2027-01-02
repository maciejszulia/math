// The page /gra/: the laboratory of universes. page.js calls start(); everything that the child makes stays in the browser.
import { Pen, W, H, WHITE, INK, GRAY, LINE, BLUE, ORANGE, GREEN, PINK, YELLOW, tint, clamp } from "../kit.js";
import { HOME, KINDS, KNOBS, colour, kind, world } from "./physics.js";
import { LONGEST, Mistake, parse } from "./formula.js";
import { ALPHABET, REACH, born, cipher, decode, encode, factors, flight, machine, taps } from "./codes.js";
import { LAWS, MISSIONS, START, broken, fly } from "./missions.js";
import { Hero, drawWorld } from "./scene.js";
import { rooms } from "./rooms.js";
import { T } from "./texts.js";

const SITE = new URL("../", import.meta.url), TERMS = ["paths", "gravity", "light", "matter", "higgs", "mass", "rest", "missing"];
const TERM_OF = { G: "gravity", c: "light", h: "paths", e: "matter", m: "mass" }, NONE = KNOBS.map(() => 0);

const h = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (v === undefined) continue; else if (k.includes("-") || k === "role" || k === "for") e.setAttribute(k, v); else e[k] = v;
  e.append(...kids.flat(2).filter(x => x !== null && x !== undefined));
  return e;
};

export function start(lab, { lang, memory, speak, sound }) {
  const t = T[lang], u = t.ui, locale = lang === "pl" ? "pl-PL" : "en-GB", calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, k) => values[k]);
  const safe = (value, good, other) => good(value) ? value : other;
  const isSteps = s => Array.isArray(s) && s.length === KNOBS.length && s.every(x => Number.isInteger(x) && Math.abs(x) <= REACH);
  const words = list => Array.isArray(list) ? list.filter(x => typeof x === "string") : [];

  // ---------------------------------------------------------------- what the child has done; old or foreign data never breaks the page
  const old = memory.get("knobs", {}) ?? {};
  const my = {
    steps: safe(old.steps, isSteps, NONE), done: words(old.done), seen: words(old.seen), links: words(old.links), waves: words(old.waves),
    album: Object.fromEntries(Object.entries(old.album ?? {}).filter(([k, s]) => KINDS.includes(k) && isSteps(s))),
    thoughts: (Array.isArray(old.thoughts) ? old.thoughts : []).filter(x => x && ["ask", "think", "why", "change"].every(k => typeof x[k] === "string")),
  };
  const small = x => Number.isInteger(x) && x >= 0 && x < 100 ? x : 0, text = x => typeof x === "string" ? x.slice(0, 120) : "", level = old.skill ?? {};
  Object.assign(my, {
    misses: (Array.isArray(old.misses) ? old.misses : []).filter(x => Array.isArray(x) && typeof x[0] === "string" && Number.isFinite(x[1])).slice(-60), level: [7, 9, 12, 18].includes(old.level) ? old.level : 7, rooms: words(old.rooms), did: words(old.did), designs: (Array.isArray(old.designs) ? old.designs : []).filter(d => d && Array.isArray(d.values) && Array.isArray(d.things)).slice(0, 30).map(d => ({ ...d, name: text(d.name) })), made: words(old.made), joint: words(old.joint), rules: words(old.rules), goal: text(old.goal), own: text(old.own), power: old.power === true, right: Number.isInteger(old.right) ? old.right : 0,
    look: Object.fromEntries(["skin", "hair", "style", "shirt"].map(k => [k, small(old.look?.[k])])), skill: { level: clamp(small(level.level), 1, 10), tries: small(level.tries), recent: words(level.recent) },
  });
  const keep = () => memory.set("knobs", my), once = (list, value) => { if (list.includes(value)) return false; list.push(value); keep(); return true; };

  // ---------------------------------------------------------------- small pieces of the page
  const button = (text, onclick, more = {}) => h("button", { type: "button", className: "tool", onclick, ...more }, text);
  const listen = text => h("button", { type: "button", className: "say", "data-say": text, "aria-label": text }, h("img", { src: new URL("icons/speaker.svg", SITE), alt: "" }));
  const sig = (x, digits = 2) => x.toLocaleString(locale, { maximumSignificantDigits: digits });
  const big = x => { // 0,25   12 mln   3 × 10¹⁸
    if (x === 0) return "0";
    if (x >= 0.001 && x < 1e6) return sig(x);
    if (x >= 1e6 && x < 1e12) return x < 1e9 ? `${sig(x / 1e6)} ${u.million}` : `${sig(x / 1e9)} ${u.billion}`;
    const n = Math.floor(Math.log10(x)), power = String(n).replace(/[-\d]/g, s => s === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[s]);
    return `${sig(x / 10 ** n)} × 10${power}`;
  };
  function dial(name, { min, max, step = 1, jump = step, value, show = sig, help }, fn) { // a slider with a button on each side, because a finger is thick
    const input = h("input", { type: "range", min, max, step, value, "aria-label": name }), out = h("output");
    const set = v => { input.value = v; out.textContent = show(+input.value); input.setAttribute("aria-valuetext", out.textContent); };
    const turn = v => { set(v); fn(+input.value); };
    input.oninput = () => turn(input.value);
    set(value);
    const nudge = (sign, text, word) => h("button", { type: "button", className: "nudge", "aria-label": `${name}: ${word}`, onclick: () => turn(+input.value + sign * jump) }, text);
    return { set, box: h("div", { className: "dial", title: help }, h("span", { className: "name" }, name), nudge(-1, "−", u.less), input, nudge(1, "+", u.more), out) };
  }
  const stages = [], pens = new WeakMap();
  function stage(label, draw, down) {
    const canvas = h("canvas", { className: "stage", role: "img", "aria-label": label }), ctx = canvas.getContext("2d"), pen = new Pen(ctx);
    pens.set(canvas, pen);
    if (down) canvas.onpointerdown = e => { const r = canvas.getBoundingClientRect(); down({ x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }); };
    stages.push(dt => {
      const width = canvas.clientWidth, k = Math.min(devicePixelRatio || 1, 2), full = Math.round(width * k);
      if (!width) return; // on a tab that is closed now
      if (canvas.width !== full) { canvas.width = full; canvas.height = Math.round(full * H / W); ctx.setTransform(full / W, 0, 0, full / W, 0, 0); }
      draw(pen, clock, dt);
    });
    return canvas;
  }
  // For a child who listens instead of looking: after every move of a slider the page says the words and numbers that stand on the picture.
  const heard = h("p", { className: "sr", role: "status" });
  let soon = 0;
  const hear = e => {
    const canvas = e.target.closest?.(".dial") && e.target.closest("[role=tabpanel]")?.querySelector("canvas.stage");
    if (!canvas) return;
    clearTimeout(soon);
    soon = setTimeout(() => { const lines = {}; // the signs of one formula stand in one line and are read together
      for (const { s, box } of pens.get(canvas).labels) (lines[Math.round((box[1] + box[3]) / 24)] ??= []).push(s);
      heard.textContent = `${u.onPicture} ${Object.values(lines).map(x => x.join(" ")).join(", ")}`;
    }, 700);
  };
  const win = text => { sound("win"); return speak(text); };

  // Missions: one at a time, nobody loses. A hint comes by itself after 20 seconds of trying.
  function quests(list, solved) {
    const title = h("h2"), ask = h("p", { className: "ask" }), help = h("p", { className: "hint", hidden: true }), real = h("div", { className: "real", hidden: true });
    const hint = button(u.hint, () => { help.hidden = false; speak(help.textContent); }), other = button(u.other, () => show(at + 1)), next = button(u.next, () => show(at + 1, true), { className: "tool film" });
    let at = 0, rest = 0, tried = 0, busy = false, finished = false;
    function show(from, aloud) {
      const open = list.map((_, i) => (from + i) % list.length).find(i => !my.done.includes(list[i].id));
      finished = open === undefined;
      at = open ?? 0;
      rest = tried = 0;
      const m = t.missions[list[at].id];
      title.textContent = finished ? u.allDone : fill(u.mission, { n: at + 1, of: list.length });
      ask.replaceChildren(...finished ? [] : [m.ask, " ", listen(m.ask)]);
      help.textContent = m.hint;
      help.hidden = real.hidden = next.hidden = true;
      hint.hidden = other.hidden = finished;
      if (aloud && !finished) speak(m.ask);
    }
    show(0);
    return {
      box: h("section", { className: "quest" }, title, ask, help, real, h("div", { className: "tools" }, hint, other, next)),
      choose(id) { my.done = my.done.filter(x => x !== id); show(list.findIndex(m => m.id === id)); },
      get now() { return finished ? null : list[at].id; },
      touch() { busy = true; },
      tick(dt) {
        if (finished || !next.hidden) return;
        const good = solved(list[at]);
        rest = good ? rest + dt : 0;
        if (busy && !good && (tried += dt) > 20 && help.hidden) help.hidden = false;
        if (rest < 0.9) return;
        const m = t.missions[list[at].id];
        once(my.done, list[at].id);
        ask.replaceChildren(m.done, " ", listen(m.done));
        real.replaceChildren(h("h3", {}, u.real, " ", listen(m.real)), h("p", {}, m.real));
        real.hidden = next.hidden = false;
        help.hidden = hint.hidden = other.hidden = true;
        win(m.done);
      },
    };
  }

  // ---------------------------------------------------------------- the knobs
  const hero = new Hero(), past = { broken: false }, history = [];
  let w = world(factors(my.steps)), lastKnob = null, lastTurn = 0, rolls = 0;
  const title = h("h2"), story = h("p", { role: "status" }), facts = h("dl", { className: "facts" }), code = h("output", { className: "code" }), album = h("ul", { className: "album" }), three = h("dl", { className: "facts" });
  const science = h("p", { className: "science" }), myth = h("p", { className: "myth" }), undo = button(u.undo, () => { past.broken = false; if (history.length) put(history.pop()); });
  const dials = KNOBS.map((name, i) => dial(t.knobs[name].name, { min: -REACH, max: REACH, jump: 2, value: my.steps[i], show: s => "× " + sig(10 ** (s / 100)), help: t.knobs[name].say }, v => {
    if (lastKnob !== name || clock - lastTurn > 1.2) { history.push([...my.steps]); about(name); }
    [lastKnob, lastTurn] = [name, clock];
    my.steps = my.steps.with(i, v);
    missions.touch();
    renew();
  }));
  const facts2 = (list, rows) => list.replaceChildren(...rows.map(([k, v]) => h("div", {}, h("dt", {}, k), h("dd", {}, v))));
  function about(name) { // the word about a knob: science, and the myth that belongs to it
    science.replaceChildren(h("b", {}, u.science + ": "), t.knobs[name].say);
    const found = quanta.myths.filter(m => m.knob === name), m = found[history.length % found.length];
    myth.replaceChildren(...m ? [h("b", {}, `${u.myth} (${m[lang].who}): `), m[lang].myth] : []);
    for (const b of terms.querySelectorAll("button")) b.classList.toggle("now", b.dataset.term === TERM_OF[name]);
  }
  const rows = w => {
    const size = w.atom * 0.106;
    return [
      [u.jump, `${big(w.jump)} ${u.heights}`], [u.sunlife, w.star === "shines" || w.star === "wild" ? `${big(w.life)} ${u.years}` : u.noSun], [u.bricks, String(w.elements)],
      [u.lamp, w.relativistic ? "?" : colour(w.line) ? `${Math.round(w.line)} nm` : u.unseenLight], [u.atom, w.relativistic ? "?" : size < 1000 ? `${big(size)} nm` : size < 1e6 ? `${big(size / 1e3)} µm` : `${big(size / 1e6)} mm`],
    ];
  };
  function renew() {
    w = world(factors(my.steps));
    const k = kind(w), text = t.kinds[k];
    title.textContent = text.name;
    if (story.textContent !== text.say) story.textContent = text.say;
    facts2(facts, rows(w));
    facts2(three, [["α = e² / (4πε₀ħc)", `1 / ${big(1 / w.alpha)}`], ["α_G = G·m_p² / (ħc)".replace("·", " "), big(w.alphaG)], ["β = mₑ / m_p", `1 / ${big(1 / w.beta)}`]]);
    code.textContent = encode("W", my.steps);
    undo.disabled = !history.length;
    if (!my.album[k]) {
      my.album[k] = my.steps;
      if (k !== "home") { sound("pop"); speak(`${u.found} ${text.name}.`); }
      pictures();
    }
    keep();
  }
  function put(steps) { my.steps = steps; steps.forEach((s, i) => dials[i].set(s)); lastKnob = null; renew(); }
  function visit(steps, strange) { history.push([...my.steps]); past.broken = strange && broken(world(factors(steps))); put(steps); }
  function pictures() {
    album.replaceChildren(...KINDS.map(k => {
      const steps = my.album[k];
      if (!steps) return h("li", {}, h("span", { className: "blank" }, "?"), h("small", {}, u.unseen));
      const canvas = h("canvas", { width: 300, height: 260 }), ctx = canvas.getContext("2d"), there = world(factors(steps)), still = new Hero();
      ctx.scale(0.5, 0.5);
      still.step(0.4, there);
      drawWorld(new Pen(ctx), 1, there, still, { still: true });
      return h("li", {}, h("button", { type: "button", onclick: () => { visit(steps, false); speak(t.kinds[k].say); } }, canvas, h("small", {}, t.kinds[k].name)));
    }));
  }
  // chance: from the computer, from taps, or from a machine that the child sets
  const chance = h("select", {}, ...[["computer", u.computer], ["taps", u.tapping], ["machine", u.engine]].map(([value, text]) => h("option", { value }, text)));
  const engine = { a: 12, c: 7 }, engineSay = h("p"), beats = [];
  const tell = () => { engineSay.textContent = fill(u.engineSay, engine) + " " + u.engineWhy; };
  const engineBox = h("div", { hidden: true }, engineSay, dial(u.times, { min: 2, max: 99, value: engine.a }, v => { engine.a = v; rolls = 0; tell(); }).box, dial(u.plus, { min: 0, max: 100, value: engine.c }, v => { engine.c = v; rolls = 0; tell(); }).box);
  const tapBox = button("", () => {
    beats.push(performance.now());
    sound("tick");
    if (beats.length === KNOBS.length + 1) throwIt(taps(beats.splice(0)));
    tapSay();
  }, { hidden: true, className: "tool film" });
  const tapSay = () => { tapBox.textContent = fill(u.tap, { n: KNOBS.length + 1 - beats.length }); };
  const roller = button(u.roll, () => {
    if (chance.value === "machine") return throwIt(machine(engine.a, engine.c, 5 + rolls++));
    let numbers, tries = 0;
    do numbers = [...crypto.getRandomValues(new Uint32Array(KNOBS.length))].map(x => x / 2 ** 32); // while mending, a strange world is wanted
    while (missions.now === "mend" && tries++ < 50 && !broken(world(factors(stepsOf(numbers)))));
    throwIt(numbers);
  }, { className: "tool film" });
  const stepsOf = numbers => numbers.map(x => Math.round((2 * x - 1) * 100) + 0); // one power of ten each way: about one world in four is a garden
  function throwIt(numbers) { sound("boing"); missions.touch(); visit(stepsOf(numbers), true); }
  chance.onchange = () => { engineBox.hidden = chance.value !== "machine"; tapBox.hidden = chance.value !== "taps"; roller.hidden = chance.value === "taps"; beats.length = 0; tapSay(); };
  tapSay();
  tell();
  const missions = quests(MISSIONS, m => m.solved(factors(my.steps), w, past));
  const copy = button(u.copy, async () => {
    const link = location.href.split("#")[0] + "#" + code.textContent;
    try { await navigator.clipboard.writeText(link); } catch { location.hash = code.textContent; } // without the right to copy the link stands in the address bar
    copy.textContent = u.copied;
    setTimeout(() => { copy.textContent = u.copy; }, 1500);
  });
  const termText = h("p", { role: "status" });
  const terms = h("div", { className: "terms" }, TERMS.map(name => h("button", { type: "button", "data-term": name, "aria-label": t.terms[name], onclick: () => {
    for (const b of terms.querySelectorAll("button")) b.classList.toggle("now", b.dataset.term === name);
    termText.textContent = t.terms[name];
    speak(t.terms[name]);
  } }, h("img", { src: new URL(`formulas/term-${name}.svg`, SITE), alt: "" }))));
  const labels = { atom: u.atom, lamp: u.lamp };
  const worldTab = [
    h("div", { className: "bench" },
      h("div", {}, stage(u.home, (pen, time, dt) => { hero.step(dt, w); drawWorld(pen, calm ? 0 : time, w, hero, { labels, still: calm }); missions.tick(dt); }), h("div", { className: "verdict" }, title, story), facts),
      h("div", {}, missions.box, h("div", { className: "dials" }, dials.map(d => d.box)), h("div", { className: "tools" }, roller, tapBox, undo, button(u.home, () => { visit([...NONE], false); })),
        h("label", { className: "pick" }, u.chance, " ", chance), engineBox, h("div", { className: "word" }, science, myth))),
    h("section", {}, h("h2", {}, u.formula), terms, termText),
    h("section", {}, h("h2", {}, u.album), album),
    h("section", {}, h("h2", {}, u.code), h("p", {}, code, " ", copy)),
    h("details", { className: "adults" }, h("summary", {}, u.numbers), h("p", {}, u.numbersSay), three),
  ];

  // ---------------------------------------------------------------- the own formula
  const law = { mode: "force", text: START.text, v: 1, values: {}, names: {}, zoom: 10 }, graph = { text: "a*sin(b*x) + c", values: { a: 3, b: 1, c: 0 } };
  let path = fly(START), curve = null, step = 0;
  const now = () => law.mode === "force" ? law : graph, axis = () => law.mode === "force" ? "r" : "x";
  const typed = h("input", { type: "text", maxLength: LONGEST, spellcheck: false, autocapitalize: "off", autocomplete: "off", className: "formula", oninput: () => { now().text = typed.value; letters(); } });
  const lawSay = h("label", {}), lawNote = h("p", { role: "status", className: "note" }), sliders = h("div", { className: "dials" });
  let shown = "";
  function letters() { // one slider for every letter that the child has typed
    lawQuests.touch();
    let found;
    try { found = parse(typed.value).letters.filter(l => l !== axis()); } catch (e) {
      if (!(e instanceof Mistake)) throw e;
      lawNote.textContent = fill(t.mistakes[e.key], { what: e.what });
      return;
    }
    if (shown !== law.mode + found) {
      shown = law.mode + found;
      const own = now();
      sliders.replaceChildren(...found.map(l => dial(law.names[l] ? `${l} (${law.names[l]})` : l, { min: -10, max: 10, step: 0.1, value: own.values[l] ??= 1, show: x => sig(x, 3) }, v => { own.values[l] = v; lawQuests.touch(); draft(); }).box));
      if (law.mode === "force") sliders.append(dial(u.speed, { min: 0, max: 2, step: 0.05, value: law.v }, v => { law.v = v; lawQuests.touch(); draft(); }).box);
    }
    draft();
  }
  function draft() {
    const { run } = parse(typed.value);
    if (law.mode === "force") { path = fly(law); step = 0; curve = r => run({ ...path.values, r }); lawNote.textContent = t.shapes[path.shape]; }
    else { const values = { ...graph.values }; curve = x => run({ ...values, x }); lawNote.textContent = [0, 1, -1, 2.5].some(x => Number.isFinite(curve(x))) ? "" : t.mistakes.unknown; }
  }
  function plot(p, box, [x0, x1], [y0, y1], color, width) { // the line breaks where the number does not exist
    const [left, top, wide, high] = box, px = x => left + (x - x0) / (x1 - x0) * wide, py = y => top + (y1 - y) / (y1 - y0) * high;
    let part = [];
    const flush = () => { if (part.length > 1) p.path(part, { color, width }); part = []; };
    p.c.save(); p.c.beginPath(); p.c.rect(...box); p.c.clip();
    for (let i = 0; i <= 480; i++) {
      const x = x0 + (x1 - x0) * i / 480, y = curve(x), at = py(clamp(y, y0 - 9 * (y1 - y0), y1 + 9 * (y1 - y0)));
      if (!Number.isFinite(y) || part.length && Math.abs(at - part.at(-1)[1]) > 4 * high) flush();
      if (Number.isFinite(y)) part.push([px(x), at]);
    }
    flush();
    p.c.restore();
  }
  function drawLaw(p, time, dt) {
    if (law.mode === "graph") {
      const z = law.zoom, every = [1, 2, 5, 10, 20].find(s => z / s <= 5) ?? 20;
      p.clear(WHITE);
      for (let i = -Math.floor(z / every) * every; i <= z; i += every) {
        const x = 300 + i / z * 290, y = 260 - i / z * 250;
        p.line(x, 0, x, H, { color: i ? "#e6eaf0" : INK, width: i ? 2 : 3 });
        p.line(0, y, W, y, { color: i ? "#e6eaf0" : INK, width: i ? 2 : 3 });
        if (i) { p.text(i, x, 280, 22, { color: GRAY, halo: WHITE }); p.text(i, 272, y, 22, { color: GRAY, halo: WHITE }); }
      }
      plot(p, [10, 10, 580, 500], [-z, z], [-z, z], BLUE, 6);
      return;
    }
    const S = 62, at = ([x, y]) => [300 + S * x, 250 - S * y];
    p.clear("#131a33");
    for (let i = 0; i < 90; i++) p.circle(300 + 32 * Math.sqrt(i) * Math.cos(i * 2.4), 260 + 32 * Math.sqrt(i) * Math.sin(i * 2.4), 1.6, { fill: "#8ea0d0" });
    const all = path.points;
    step = calm ? all.length - 1 : step + dt * 110;
    if (step > all.length + 120) step = 0;
    const i = Math.min(all.length - 1, Math.floor(step)), trail = all.slice(0, i + 1).filter((_, j) => j % 3 === 0 || j === i).map(at);
    if (trail.length > 1) p.path(trail, { color: "#7fb2ff", width: 3 });
    p.circle(300, 250, 24, { fill: YELLOW, color: ORANGE, width: 3 });
    p.face(300, 250, 19, { look: { x: at(all[i])[0], y: at(all[i])[1] }, ink: "#5a3200" });
    const [x, y] = at(all[i]), heavy = clamp(13 + 3 * Math.log2(Math.max(0.2, path.values.m ?? 1)), 8, 26);
    p.blob(x, y, heavy, { fill: GREEN, feet: false, t: time, mood: path.shape === "leaves" ? "wow" : "happy" });
    p.rect(404, 384, 186, 126, { r: 8, fill: WHITE, color: LINE, width: 2 }); // the graph of the force
    const top = Math.max(1, Math.min(6, Math.abs(curve?.(0.5)) || 1));
    if (curve) plot(p, [412, 392, 170, 92], [0.05, 4], [Math.min(0, curve(4), curve(1)) * 1.2, top * 1.2], PINK, 4);
    p.text("F(r)", 440, 496, 22, { color: PINK, bold: true });
  }
  const lawStage = stage(u.sketch, (p, time, dt) => { drawLaw(p, time, dt); if (law.mode === "force") lawQuests.tick(dt); });
  const lawQuests = quests(LAWS, m => m.solved(path));
  const swap = mode => { law.mode = mode; typed.value = now().text; lawSay.textContent = mode === "force" ? u.yourForce : u.yourGraph; lawQuests.box.hidden = maker.hidden = mode !== "force"; zooms.hidden = mode === "force"; for (const [m, b] of modes) b.setAttribute("aria-pressed", m === mode); letters(); };
  const modes = [["force", u.force], ["graph", u.graph]].map(([m, text]) => [m, button(text, () => swap(m))]);
  const zooms = h("div", { className: "tools" }, button(u.closer, () => { law.zoom = Math.max(2, law.zoom / 2); }), button(u.farther, () => { law.zoom = Math.min(80, law.zoom * 2); }));
  const letter = h("input", { type: "text", maxLength: 1, size: 2, value: "k", autocapitalize: "off" }), name = h("input", { type: "text", maxLength: 20, size: 12 });
  const place = h("select", {}, ...[["add", u.add], ["multiply", u.multiply], ["bend", u.bend]].map(([value, text]) => h("option", { value }, text)));
  const maker = h("fieldset", { className: "maker" }, h("legend", {}, u.mine), h("label", {}, u.letter, " ", letter), h("label", {}, u.name, " ", name), h("label", {}, u.place, " ", place), button(u.addIt, () => {
    let used;
    try { used = parse(typed.value).letters; } catch { return; } // the kind sentence about the mistake already stands there
    const sign = [letter.value, ..."kqwsuzabcd"].find(l => /^[a-zA-Z]$/.test(l) && l !== "r" && l !== "F" && !used.includes(l));
    const text = { add: `${typed.value} + ${sign}*r`, multiply: `${sign}*(${typed.value})`, bend: typed.value.includes("r^2") ? typed.value.replace("r^2", `r^(2+${sign})`) : `(${typed.value})*r^${sign}` }[place.value];
    if (text.length > LONGEST) { lawNote.textContent = t.mistakes.long; return; }
    law.values[sign] = { add: 0.3, multiply: 1.5, bend: 0.2 }[place.value];
    law.names[sign] = name.value.trim(); // the name stays on this page
    typed.value = law.text = text;
    letters();
  }));
  const lawTab = h("div", { className: "bench" },
    h("div", {}, lawStage, lawNote, zooms),
    h("div", {}, h("div", { className: "tools" }, modes.map(x => x[1])), lawQuests.box, lawSay, typed, sliders,
      h("div", { className: "tools" }, button(u.shuffle, () => { const own = now(); for (const l in own.values) own.values[l] = Math.round(Math.random() * 40) / 10 + 0.1; shown = ""; letters(); }),
        button(u.start, () => { Object.assign(law, { v: 1, values: {}, names: {} }); Object.assign(graph, { text: "a*sin(b*x) + c", values: { a: 3, b: 1, c: 0 } }); law.text = START.text; shown = ""; swap(law.mode); })), maker));
  lawSay.append(typed); // replaced by swap, which keeps the sentence and the field together

  // ---------------------------------------------------------------- ciphers
  const message = h("textarea", { rows: 3, maxLength: 240, value: lang === "pl" ? "KOSMOS" : "COSMOS" }), result = h("output", { className: "code long" });
  let film = { path: flight(my.steps, 8).path, text: "" }, filmStep = 0;
  const run = back => () => { const text = message.value, out = cipher(text, my.steps, lang, back); result.textContent = out; film = { path: flight(my.steps, Math.min(40, [...text].length)).path, text: out }; filmStep = 0; sound("pop"); };
  const cipherStage = stage(u.keyNow, (p, time, dt) => {
    filmStep = calm ? film.path.length : (filmStep + dt * 130) % (film.path.length + 200);
    p.clear("#131a33");
    const at = ([x, y]) => [300 + 130 * x, 240 - 130 * y], n = Math.min(film.path.length, Math.floor(filmStep)), part = film.path.slice(Math.max(0, n - 420), n).map(at);
    if (part.length > 1) p.path(part, { color: "#7fb2ff", width: 2 });
    for (const [x, mood] of [[170, "happy"], [430, "silly"]]) { p.circle(x, 240, 26, { fill: YELLOW, color: ORANGE, width: 3 }); p.face(x, 240, 20, { mood, t: time, ink: "#5a3200" }); }
    if (part.length) p.circle(...part.at(-1), 10, { fill: GREEN, color: WHITE, width: 3 });
    const letters = [...film.text].slice(0, Math.max(0, Math.floor((n - 100) / 30)));
    p.text(letters.slice(-22).join(""), 300, 478, 34, { color: WHITE, bold: true });
  });
  const chainBox = h("ol", { className: "chain" });
  function chain() {
    const open = t.chain.findIndex((_, i) => !my.links.includes(String(i)));
    chainBox.replaceChildren(...t.chain.slice(0, open < 0 ? t.chain.length : open + 1).map(([key, text], i) => {
      const secret = cipher(text, born(key), lang), head = h("h3", {}, fill(u.link, { n: i + 1 }));
      if (my.links.includes(String(i))) return h("li", {}, head, h("p", {}, text, " ", listen(text)));
      const guess = h("input", { type: "text", maxLength: 30, autocomplete: "off" }), answer = h("p", { role: "status" });
      return h("li", {}, head, h("p", { className: "code long" }, secret), h("form", { className: "tools", onsubmit: e => {
        e.preventDefault();
        const mine = guess.value.toUpperCase().trim();
        if (mine !== key) { answer.textContent = `${mine ? cipher(secret, born(mine), lang, true) + " " : ""}${u.closed}`; return; }
        once(my.links, String(i));
        chain();
        win(i + 1 < t.chain.length ? fill(u.opened, { word: t.chain[i + 1][0] }) : text);
      } }, h("label", {}, u.key, " ", guess), h("button", { className: "tool film" }, u.unlock)), answer);
    }));
  }
  const secretTab = [
    h("div", { className: "bench" }, h("div", {}, cipherStage, h("p", {}, u.keyNow)),
      h("div", {}, h("label", {}, u.message, message), h("div", { className: "tools" }, button(u.hide, run(false), { className: "tool film" }), button(u.open, run(true))), h("h3", {}, u.result), result,
        h("div", { className: "tools" }, button(u.chain, () => { if (!result.textContent) run(false)(); message.value = result.textContent; visit(born(result.textContent), false); run(false)(); speak(t.kinds[kind(w)].name); })), h("p", { className: "note" }, u.toy))),
    h("section", {}, h("h2", {}, u.links), h("p", {}, u.linksSay), chainBox),
  ];

  // ---------------------------------------------------------------- two players: one screen, or a code on a piece of paper
  const wave = [3, 2, 0], codeOut = h("output", { className: "code", role: "status" }), twoSay = h("p", { role: "status" });
  let target = null, solved = 0;
  const value = ([a, b, c], x) => a * Math.sin(b * x) + c, stars = [0.35, 0.9, 1.6, 2.1, 2.75, 3.5, 4.4, 5.15, 5.9];
  const waveDials = [[u.height, 1, 8], [u.dense, 1, 8], [u.lift, -4, 4]].map(([label, min, max], i) => dial(label, { min, max, value: wave[i] }, v => { wave[i] = v; }));
  const setWave = list => list.forEach((v, i) => { wave[i] = v; waveDials[i].set(v); });
  const waveStage = stage(u.wave, (p, time, dt) => {
    p.clear("#eef4ff");
    const px = x => 20 + x / (2 * Math.PI) * 560, py = y => 260 - 20 * y;
    p.line(0, 260, W, 260, { color: LINE, width: 3 });
    p.path(Array.from({ length: 281 }, (_, i) => [20 + 2 * i, py(value(wave, i / 280 * 2 * Math.PI))]), { color: BLUE, width: 6 });
    if (!target) return;
    for (const x of stars) { const hit = Math.abs(value(wave, x) - value(target, x)) < 0.05; p.circle(px(x), py(value(target, x)), hit ? 15 : 11, { fill: hit ? GREEN : YELLOW, color: INK, width: 3 }); }
    solved = wave.every((v, i) => v === target[i]) ? solved + dt : 0;
    if (solved > 0.9) { once(my.waves, encode("F", target)); target = null; twoSay.textContent = u.waveDone; win(u.waveDone); }
  });
  const entered = h("input", { type: "text", maxLength: 40, autocomplete: "off", autocapitalize: "characters" });
  function load(text) { // a code from the other person or from the link
    const found = decode(text);
    if (!found) return false;
    if (found.kind === "D") { extra.open(found.values); tab("design"); } else if (found.kind === "M") { extra.give(found.values); tab("power"); speak(u.givenAsk); } else if (found.kind === "W") { missions.choose("mend"); visit(found.values, true); tab("world"); if (broken(w)) speak(u.loaded); } else { target = found.values; solved = 0; setWave([1, 1, 0]); twoSay.textContent = u.waveGuess; speak(u.waveGuess); }
    return true;
  }
  const twoTab = [
    h("form", { className: "tools", onsubmit: e => { e.preventDefault(); if (!load(entered.value)) { twoSay.textContent = u.badCode; speak(u.badCode); } } }, h("label", {}, u.enter, " ", entered), h("button", { className: "tool film" }, u.load)), twoSay,
    h("div", { className: "bench" }, h("div", {}, waveStage),
      h("div", {}, h("h2", {}, u.breakIt), h("p", {}, u.breakSay), button(u.breakIt, () => {
        let steps;
        do steps = stepsOf(Array.from({ length: KNOBS.length }, Math.random)); while (!broken(world(factors(steps))));
        codeOut.textContent = encode("W", steps);
      }), h("h2", {}, u.wave), h("p", {}, u.waveSay), h("div", { className: "dials" }, waveDials.map(d => d.box)),
      button(u.wave, () => { target = [...wave]; codeOut.textContent = encode("F", target); setWave([1, 1, 0]); twoSay.textContent = u.waveGuess; }), h("p", {}, codeOut))),
  ];

  // ---------------------------------------------------------------- quanta of knowledge and myths
  let quanta = { fields: {}, quanta: [], myths: [], questions: [] }, fact = null;
  const fields = h("div", { className: "fields" }), card = h("article", { className: "quantum" }), count = h("p", { className: "count" }), myths = h("div", { className: "cards" });
  const link = address => h("a", { href: address, rel: "noopener" }, u.source);
  function showFact(q, aloud) {
    fact = q;
    if (once(my.seen, q.id)) chips();
    const x = q[lang], next = q.next.map(id => quanta.quanta.find(y => y.id === id)).concat(quanta.quanta), then = next.find(y => y && !my.seen.includes(y.id)) ?? quanta.quanta[Math.floor(Math.random() * quanta.quanta.length)];
    card.replaceChildren(h("h2", {}, x.fact, " ", listen(x.fact)), h("p", {}, h("b", {}, u.how + " "), x.how), h("p", { className: "ask" }, h("b", {}, u.think + ": "), x.ask),
      h("div", { className: "tools" }, button(u.go, () => showFact(then, true), { className: "tool film" }), link(q.source)));
    if (aloud) speak(x.fact);
  }
  function chips() {
    count.textContent = fill(u.read, { n: my.seen.length, of: quanta.quanta.length });
    fields.replaceChildren(...Object.entries(quanta.fields).map(([id, text]) => {
      const all = quanta.quanta.filter(q => q.field === id), left = all.filter(q => !my.seen.includes(q.id));
      return button(`${text[lang]} ${all.length - left.length}/${all.length}`, () => showFact(left[0] ?? all[Math.floor(Math.random() * all.length)], true), { className: left.length ? "chip" : "chip full" });
    }));
  }
  const quantaTab = [fields, count, card, h("h2", {}, u.myths), myths];

  // ---------------------------------------------------------------- the own philosophy
  const question = h("h2"), nudge = h("p"), list = h("div", { className: "cards" }), saved = h("p", { role: "status" });
  const think = h("textarea", { rows: 3, maxLength: 600 }), why = h("textarea", { rows: 2, maxLength: 600 }), change = h("textarea", { rows: 2, maxLength: 600 });
  let asked = 0;
  const ask = aloud => { const q = quanta.questions[asked % quanta.questions.length]?.[lang]; if (!q) return; question.replaceChildren(q.ask, " ", listen(q.ask)); nudge.textContent = q.how; if (aloud) speak(q.ask); };
  function thoughts() {
    list.replaceChildren(...my.thoughts.map((x, i) => h("article", { className: "card" }, h("h3", {}, x.ask), h("p", {}, x.think), x.why && h("p", {}, h("b", {}, u.why + " "), x.why), x.change && h("p", {}, h("b", {}, u.change + " "), x.change),
      button(u.remove, () => { my.thoughts.splice(i, 1); keep(); thoughts(); }))).reverse());
    file.hidden = !my.thoughts.length;
  }
  const file = button(u.file, () => {
    const text = my.thoughts.map(x => [x.ask, x.think, x.why && `${u.why} ${x.why}`, x.change && `${u.change} ${x.change}`].filter(Boolean).join("\n")).join("\n\n");
    const a = h("a", { href: URL.createObjectURL(new Blob([text], { type: "text/plain" })), download: "kaganek.txt" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  const mindTab = [
    h("div", { className: "quantum" }, question, nudge, h("label", {}, u.thought, think), h("label", {}, u.why, why), h("label", {}, u.change, change),
      h("div", { className: "tools" }, button(u.save, () => {
        if (!think.value.trim()) return think.focus();
        my.thoughts.push({ ask: question.firstChild.textContent, think: think.value.trim(), why: why.value.trim(), change: change.value.trim() });
        keep();
        think.value = why.value = change.value = "";
        asked++;
        ask();
        thoughts();
        saved.textContent = u.saved;
        win(u.saved);
      }, { className: "tool film" }), button(u.skip, () => { asked++; ask(true); })), saved),
    h("p", {}, u.privacy), h("p", { className: "note" }, u.help), h("h2", {}, u.mineAll), list, file,
  ];

  // ---------------------------------------------------------------- paradise: a garden that grows from discoveries and asks for nothing
  const gardenSay = h("p", { role: "status" }), flowersCount = h("p", { className: "count" });
  const grown = () => [
    ...Object.keys(my.album).map(k => [ORANGE, t.kinds[k].name]), ...my.done.filter(id => t.missions[id]).map(id => [PINK, t.missions[id].ask]), ...my.links.map(i => [BLUE, `${u.riddle} ${+i + 1}`]), ...my.waves.map(() => [GREEN, u.waveName]),
    ...my.thoughts.map(x => ["#8a63d2", x.think]), ...my.rooms.filter(id => extra.names[id]).map(id => [BLUE, extra.names[id]]), ...my.did.map(() => [GREEN, u.did]), ...my.made.map(code => [PINK, code]), ...my.designs.map(d => [PINK, d.name || t.tabs.design]), ...my.joint.map(code => [ORANGE, code]), ...Array.from({ length: Math.min(my.right, 200) }, () => [GREEN, u.good]), ...my.seen.map(id => [YELLOW, quanta.quanta.find(q => q.id === id)?.[lang].fact ?? ""]),
  ];
  const spot = (i, n) => { const r = Math.sqrt((i + 0.5) / Math.max(n, 24)), a = i * 2.39996; return [300 + 275 * r * Math.cos(a), 400 + 92 * r * Math.sin(a)]; };
  let meadow = [];
  const gardenStage = stage(u.empty, (p, time) => {
    const day = calm ? 0 : Math.sin(time / 20);
    p.clear(tint("#8fc7ff", 0.35 + 0.2 * day));
    p.circle(480, 110 + 20 * day, 46, { fill: YELLOW, color: ORANGE, width: 3 });
    p.face(480, 110 + 20 * day, 36, { mood: "happy", t: time, ink: "#5a3200" });
    for (const [x, y, s] of [[110, 90, 1], [300, 60, 0.7]]) for (const [dx, r] of [[-34, 22], [0, 32], [34, 24]]) p.circle((x + dx * s + (calm ? 0 : 6 * time)) % 720 - 60, y, r * s, { fill: WHITE });
    p.ellipse(300, 520, 470, 250, { fill: tint(GREEN, 0.4) });
    const size = clamp(150 / Math.sqrt(Math.max(meadow.length, 24)), 9, 24);
    meadow.map(([color], i) => [color, ...spot(i, meadow.length), i]).sort((a, b) => a[2] - b[2]).forEach(([color, x, y, i]) => {
      const sway = calm ? 0 : 3 * Math.sin(time * 1.3 + i), top = y - size * 1.8;
      p.line(x, y, x + sway, top, { color: "#2c7a4b", width: 3 });
      const petals = 5 + i % 4;
      for (let k = 0; k < petals; k++) { const a = k / petals * 2 * Math.PI + i; p.circle(x + sway + size * 0.5 * Math.cos(a), top + size * 0.5 * Math.sin(a), size * 0.34, { fill: color }); }
      p.circle(x + sway, top, size * 0.3, { fill: color === YELLOW ? ORANGE : YELLOW });
    });
    p.human(300 + (calm ? 0 : 190 * Math.sin(time * 0.15)), 318, 24, { t: time, mood: "happy" });
    p.lamp(70, 300, 70, { t: time });
  }, p => {
    const near = meadow.map((f, i) => { const [x, y] = spot(i, meadow.length); return [Math.hypot(p.x - x, p.y - y + 24), f[1]]; }).sort((a, b) => a[0] - b[0])[0];
    if (near?.[0] < 45 && near[1]) { sound("pop"); gardenSay.textContent = `${u.plant} ${near[1]}`; speak(near[1]); }
  });
  const grow = () => { meadow = grown(); flowersCount.textContent = fill(u.flowers, { n: meadow.length }); gardenSay.textContent = meadow.length > 1 ? u.you : u.empty; };
  const extra = rooms({ h, t, u, lang, my, keep, once, button, listen, dial, stage, rows, sig, fill, calm, speak, sound, win, site: SITE });
  const gardenTab = [h("div", { className: "wide" }, gardenStage), flowersCount, gardenSay, extra.paradise];

  // ---------------------------------------------------------------- the tabs
  const all = { ...extra.panels, world: worldTab, law: lawTab, secret: secretTab, two: twoTab, quanta: quantaTab, mind: mindTab, garden: gardenTab };
  const GROUPS = { start: ["start"], physics: ["why", "motion", "light", "sky", "formulas", "cone", "four", "quanta"], know: ["life", "systems", "data", "net", "news"], bend: ["design", "world", "law", "power"], play: ["challenge", "predict", "secret", "two", "team"], mine: ["mind", "garden"] };
  for (const g in GROUPS) GROUPS[g] = GROUPS[g].filter(id => id === "start" || all[id]);
  const names = Object.values(GROUPS).flat(), panels = { ...all, start: extra.start(names.slice(1)) }, last2 = {};
  const tabs = names.map(id => h("button", { type: "button", role: "tab", id: "tab-" + id, "aria-controls": "panel-" + id, onclick: () => { tab(id); window.history.replaceState(null, "", "#" + id); speak(t.hello[id]); } }, t.tabs[id], h("small", {}, t.ages[id])));
  const sheets = names.map(id => h("div", { role: "tabpanel", id: "panel-" + id, "aria-labelledby": "tab-" + id, className: "sheet" }, h("p", { className: "hello" }, t.hello[id]), panels[id], extra.books(id)));
  const groups = Object.entries(GROUPS).map(([g, list]) => button(t.groups[g], () => tabs[names.indexOf(last2[g] ?? list[0])].click(), { "data-group": g }));
  function tab(id) {
    const group = Object.keys(GROUPS).find(g => GROUPS[g].includes(id));
    last2[group] = id;
    extra.quiet();
    groups.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.group === group)));
    tabs.forEach((b, i) => { b.hidden = !GROUPS[group].includes(names[i]); });
    bar.hidden = GROUPS[group].length < 2;
    names.forEach((n, i) => { tabs[i].setAttribute("aria-selected", n === id); tabs[i].tabIndex = n === id ? 0 : -1; sheets[i].hidden = n !== id; });
    bar.scrollTo({ left: tabs[names.indexOf(id)].offsetLeft - bar.offsetLeft - 24 }); // on a phone the tabs are one strip
    extra.tell(id); // the books and the deeper words load when the room is open
    if (id === "garden") grow();
    if (id === "secret") film = { path: flight(my.steps, 8).path, text: "" };
  }
  const bar = h("div", { className: "tabs", role: "tablist", "aria-label": u.menu, onkeydown: e => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (move) { const open = tabs.filter(b => !b.hidden), next = open[(open.indexOf(document.activeElement) + move + open.length) % open.length]; next.focus(); next.click(); }
  } }, tabs);
  lab.replaceChildren(h("nav", { className: "groups", "aria-label": u.menu }, groups), bar, ...sheets, heard);
  lab.oninput = lab.onclick = hear;

  let clock = 0, last = 0, alive = true;
  renew();
  pictures();
  swap("force");
  lawSay.append(typed);
  chain();
  thoughts();
  tab("start");
  extra.paint(Pen);
  const hash = () => { // #life/cat opens one card, #W... one universe
    const [id, item] = decodeURIComponent(location.hash.slice(1)).split("/");
    if (!names.includes(id)) return load(id);
    tab(id);
    if (item) extra.show(id, item);
    if (lab.getBoundingClientRect().top < 0) lab.scrollIntoView();
  };
  hash();
  addEventListener("hashchange", hash);
  fetch(new URL("knobs/quanta.json", SITE)).then(r => r.ok ? r.json() : quanta).then(data => {
    if (!data.quanta.length) return;
    quanta = data;
    my.seen = my.seen.filter(id => data.quanta.some(q => q.id === id));
    chips();
    showFactQuietly(data.quanta.find(q => q.id === "light-speed") ?? data.quanta[0]);
    ask();
    myths.replaceChildren(...data.myths.map(m => h("article", { className: "card" }, h("h3", {}, m[lang].who), h("p", {}, h("b", {}, u.myth + ": "), m[lang].myth, " ", listen(m[lang].myth)), h("p", {}, h("b", {}, u.science + ": "), m[lang].science), h("p", { className: "ask" }, h("b", {}, u.think + ": "), m[lang].ask), h("p", {}, link(m.source)))));
  });
  const showFactQuietly = q => { const before = my.seen.includes(q.id); showFact(q); if (!before) { my.seen = my.seen.filter(id => id !== q.id); chips(); } }; // the first card counts when the child asks for it
  const frame = time => {
    if (!alive) return;
    const dt = Math.min((time - last) / 1000, 0.05);
    last = time;
    clock += dt;
    if (!document.hidden) for (const s of stages) s(dt);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(time => { last = time; frame(time); });
  return { remove() { alive = false; removeEventListener("hashchange", hash); } };
}
