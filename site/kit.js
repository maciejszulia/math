// Everything a game of Kaganek needs: a stage of 600 x 520 units, a pen, funny faces, sounds, buttons and a demo.
//
// A game is a module in games/ with four exports:
//   words    {pl: {...}, en: {...}} with the same keys; "goal" says what to do and "win" praises.
//   check()  throws when the mathematics of the game is wrong; it counts the same thing in a second way.
//   default  start(kit, args) returns {draw(pen, t, dt), down(p), move(p), up(p), key(name)}; only draw is required.
//   demo     *demo(game, kit) is the film of the page: it explains the thing, plays the game and wins it. It yields one action at a time:
//            {wait: s} {move: {x, y}, for: s} {down: {x, y}} {up: true} {tap: {x, y}} {press: key} {slide: [key, value], for: s} {key: name}
//            {tell: i} reads sentence i of the story aloud; it can stand alone or in any action, which then waits for the voice.
//            The film may set fields of the game object between two actions, for example game.zoom = true.
//
// The Session has no DOM, so tests/test_games.mjs plays every game in Node. mount() puts a Session on a page.

export const W = 600, H = 520, MIN_TEXT = 22;
export const WHITE = "#ffffff", PAPER = "#f3f5f8", INK = "#14213d", GRAY = "#5f6b7a", LINE = "#c3c9d2";
export const BLUE = "#1f5fd0", ORANGE = "#e06c00", GREEN = "#00805a", PINK = "#b5179e", YELLOW = "#ffc933", CLAY = "#b9592b";
const FONT = '"Fira Sans", "Noto Sans", system-ui, sans-serif';

const channels = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
export const mix = (hex, other, share) => "#" + channels(hex).map((v, i) =>
  Math.round(v + (channels(other)[i] - v) * share).toString(16).padStart(2, "0")).join("");
export const tint = (hex, share) => mix(hex, WHITE, share); // share 0 keeps the colour, 1 is white
export const shade = (hex, share) => mix(hex, "#000000", share); // share 0 keeps the colour, 1 is black
export const clamp = (x, low = 0, high = 1) => Math.max(low, Math.min(high, x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export const ME = { skin: "#eab38a", hair: "#4a2c17", style: "short", shirt: ORANGE }; // the human of this browser

export class Pen {
  constructor(ctx) { this.c = ctx; this.labels = []; this.m = [1, 0, 0, 1, 0, 0]; }

  clear(fill = WHITE) {
    this.labels = [];
    this.c.globalAlpha = 1;
    this.c.fillStyle = fill;
    this.c.fillRect(0, 0, W, H);
  }

  // Options of every shape: fill, color (of the edge), width, dash. Without fill the shape is an edge only.
  #ink({ fill, color, width = 3, dash = [] }) {
    const c = this.c;
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (color || !fill) {
      c.lineCap = c.lineJoin = "round";
      c.setLineDash(dash);
      c.strokeStyle = color || INK;
      c.lineWidth = width;
      c.stroke();
      c.setLineDash([]);
    }
  }

  path(points, { close = false, ...o } = {}) { // points: [[x, y], ...]
    this.c.beginPath();
    points.forEach(([x, y], i) => i ? this.c.lineTo(x, y) : this.c.moveTo(x, y));
    if (close || o.fill) this.c.closePath();
    this.#ink(o);
  }
  line(x1, y1, x2, y2, o = {}) { this.path([[x1, y1], [x2, y2]], o); }
  arc(x, y, r, from, to, o = {}) { this.c.beginPath(); this.c.arc(x, y, r, from, to); this.#ink(o); }
  wedge(x, y, r, from, to, o = {}) { this.c.beginPath(); this.c.moveTo(x, y); this.c.arc(x, y, r, from, to); this.c.closePath(); this.#ink(o); }
  circle(x, y, r, o = {}) { this.arc(x, y, Math.max(0, r), 0, 2 * Math.PI, o); }
  ellipse(x, y, rx, ry, { angle = 0, ...o } = {}) {
    this.c.beginPath(); this.c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), angle, 0, 2 * Math.PI); this.#ink(o);
  }
  rect(x, y, w, h, { r = 0, ...o } = {}) { this.c.beginPath(); this.c.roundRect(x, y, w, h, r); this.#ink(o); }
  arrow(x1, y1, x2, y2, { color = INK, width = 6 } = {}) {
    const a = Math.atan2(y2 - y1, x2 - x1), h = Math.min(width * 3.2, Math.hypot(x2 - x1, y2 - y1)), bx = x2 - h * Math.cos(a), by = y2 - h * Math.sin(a);
    this.line(x1, y1, bx, by, { color, width });
    this.path([[x2, y2], [bx - h * 0.5 * Math.sin(a), by + h * 0.5 * Math.cos(a)], [bx + h * 0.5 * Math.sin(a), by - h * 0.5 * Math.cos(a)]], { fill: color });
  }

  text(s, x, y, size = 26, { color = INK, align = "center", bold = false, halo = null } = {}) {
    s = String(s);
    if (size < MIN_TEXT) throw new Error(`text "${s}" has size ${size}; the smallest size is ${MIN_TEXT}`);
    const c = this.c;
    c.font = `${bold ? 700 : 400} ${size}px ${FONT}`;
    c.textAlign = align;
    c.textBaseline = "middle";
    if (halo) { c.lineJoin = "round"; c.lineWidth = size * 0.3; c.strokeStyle = halo; c.strokeText(s, x, y); }
    c.fillStyle = color;
    c.fillText(s, x, y);
    const [a, b, cc, d, e, f] = this.m, k = Math.hypot(a, b), width = s.length * size * 0.52 * k, px = a * x + cc * y + e, py = b * x + d * y + f;
    const left = align === "center" ? px - width / 2 : align === "right" ? px - width : px;
    this.labels.push({ s, box: [left, py - size * k * 0.5, left + width, py + size * k * 0.5] });
  }

  // Draws inside a moved, turned and scaled frame: pen.at(x, y, {angle, scale, sx, sy, alpha}, p => p.circle(0, 0, 10))
  at(x, y, { angle = 0, scale = 1, sx = scale, sy = scale, alpha = 1 }, draw) {
    const c = this.c, old = this.m, cos = Math.cos(angle), sin = Math.sin(angle), [a, b, cc, d, e, f] = old;
    const n = [cos * sx, sin * sx, -sin * sy, cos * sy];
    this.m = [a * n[0] + cc * n[1], b * n[0] + d * n[1], a * n[2] + cc * n[3], b * n[2] + d * n[3], a * x + cc * y + e, b * x + d * y + f];
    c.save(); c.translate(x, y); c.rotate(angle); c.scale(sx, sy); c.globalAlpha *= alpha;
    draw(this);
    c.restore();
    this.m = old;
  }

  // Googly eyes and a mouth on anything. mood: happy, silly, sad, wow, angry, sleepy, dizzy. look: the point the eyes follow.
  face(x, y, r, { mood = "happy", look = null, t = 0, ink = INK } = {}) {
    const eye = r * 0.36, thin = Math.max(1.5, r * 0.06);
    for (const side of [-1, 1]) {
      const ex = x + side * r * 0.42, ey = y - r * 0.2;
      if (mood === "sleepy") { this.arc(ex, ey, eye * 0.8, 0.15 * Math.PI, 0.85 * Math.PI, { color: ink, width: thin * 1.6 }); continue; }
      this.circle(ex, ey, eye * (mood === "wow" ? 1.18 : 1), { fill: WHITE, color: ink, width: thin });
      if (mood === "dizzy") {
        this.path(Array.from({ length: 22 }, (_, i) => [ex + eye * 0.038 * i * Math.cos(i * 0.62 + 7 * t), ey + eye * 0.038 * i * Math.sin(i * 0.62 + 7 * t)]), { color: ink, width: thin });
        continue;
      }
      let dx = 0, dy = eye * 0.15;
      if (look) { const d = Math.hypot(look.x - ex, look.y - ey) || 1, k = Math.min(1, d / r) * eye * 0.45; dx = (look.x - ex) / d * k; dy = (look.y - ey) / d * k; }
      this.circle(ex + dx, ey + dy, eye * (mood === "wow" ? 0.34 : 0.5), { fill: ink });
      if (mood === "angry") this.line(ex - side * eye * 1.05, ey - eye * 0.75, ex + side * eye * 0.9, ey - eye * 1.5, { color: ink, width: thin * 2 });
    }
    const my = y + r * 0.42, o = { color: ink, width: thin * 1.6 };
    if (mood === "silly") this.ellipse(x + r * 0.1, my + r * 0.22, r * 0.13, r * 0.2, { fill: PINK });
    if (mood === "happy" || mood === "silly") this.arc(x, my - r * 0.12, r * 0.34, 0.12 * Math.PI, 0.88 * Math.PI, o);
    else if (mood === "sad") this.arc(x, my + r * 0.3, r * 0.28, 1.18 * Math.PI, 1.82 * Math.PI, o);
    else if (mood === "wow") this.ellipse(x, my + r * 0.08, r * 0.15, r * 0.2, { fill: ink });
    else if (mood === "dizzy") this.path(Array.from({ length: 13 }, (_, i) => [x + r * (i - 6) * 0.055, my + r * 0.07 * Math.sin(i * 1.3 + 6 * t)]), o);
    else this.line(x - r * 0.2, my + r * 0.05, x + r * 0.2, my + r * 0.05, o);
  }

  // A soft monster with feet and a face. squash above 1 makes it wide and low, below 1 tall and thin.
  blob(x, y, r, { fill = GREEN, squash = 1, t = 0, feet = true, ...face } = {}) {
    const sx = Math.sqrt(squash), sy = 1 / sx, edge = shade(fill, 0.3);
    if (feet) for (const side of [-1, 1]) this.ellipse(x + side * r * 0.45 * sx, y + r * 0.97 * sy, r * 0.27, r * 0.14, { fill: edge });
    this.path(Array.from({ length: 48 }, (_, i) => {
      const a = i / 48 * 2 * Math.PI, k = r * (1 + 0.025 * Math.sin(3 * a + 5 * t) + 0.015 * Math.sin(5 * a - 4 * t));
      return [x + k * sx * Math.cos(a), y + k * sy * Math.sin(a)];
    }), { fill, color: edge, width: Math.max(1.5, r * 0.06) });
    this.face(x, y - r * 0.08, r * 0.78, { t, ...face });
  }

  // A human, the main person of every story. The feet stand at y and the whole height is 4 r. ME says what the human looks like; the child may change it.
  human(x, y, r, { t = 0, squash = 1, up = false, me = ME, look = null, ...face } = {}) {
    const s = Math.sqrt(squash), { skin, hair, style, shirt } = me, thin = Math.max(1, r * 0.06), sway = 0.12 * r * Math.sin(3 * t), top = -3 * r;
    this.at(x, y, { sx: s, sy: 1 / s }, q => {
      if (style === "long") q.ellipse(0, top + 0.4 * r, 1.14 * r, 1.4 * r, { fill: hair });
      for (const side of [-1, 1]) {
        q.line(side * 0.3 * r, -1.05 * r, side * 0.34 * r, -0.2 * r, { color: "#33406b", width: 0.44 * r });
        q.ellipse(side * 0.44 * r, -0.12 * r, 0.32 * r, 0.16 * r, { fill: INK });
        const hand = up ? [side * 1.12 * r, -2.75 * r + side * sway] : [side * 1.02 * r + sway, -1.2 * r];
        q.line(side * 0.48 * r, -1.9 * r, ...hand, { color: shade(shirt, 0.2), width: 0.34 * r });
        q.circle(...hand, 0.21 * r, { fill: skin, color: shade(skin, 0.3), width: thin });
      }
      q.rect(-0.6 * r, -2.2 * r, 1.2 * r, 1.32 * r, { r: 0.35 * r, fill: shirt, color: shade(shirt, 0.3), width: thin });
      q.circle(0, top, 0.95 * r, { fill: skin, color: shade(skin, 0.35), width: thin });
      if (style === "bun") q.circle(0, top - 1.08 * r, 0.36 * r, { fill: hair });
      const cap = [];
      for (let a = 0.98; a <= 2.021; a += 0.08) cap.push([r * Math.cos(a * Math.PI), top + r * Math.sin(a * Math.PI)]);
      for (let u = 1; u >= -1; u -= 0.25) cap.push([0.95 * r * u, top - r * (0.62 - 0.34 * Math.abs(u) ** 3)]);
      q.path(cap, { fill: hair });
      if (style === "curly") for (let i = 0; i <= 8; i++) q.circle(0.92 * r * Math.cos((1 + i / 8) * Math.PI), top + 0.92 * r * Math.sin((1 + i / 8) * Math.PI), 0.31 * r, { fill: hair });
      q.face(0, top + 0.12 * r, 0.74 * r, { t, look: look && { x: (look.x - x) / s, y: (look.y - y) * s }, ...face });
    });
  }

  // Kaganek, the little oil lamp. size is its height in units.
  lamp(x, y, size, { lit = true, t = 0, ...face } = {}) {
    this.at(x, y, { scale: size / 100 }, p => {
      if (lit) for (const [r, a] of [[46, 0.16], [32, 0.25]]) p.at(63, -38, { alpha: a }, q => q.circle(0, 0, r + 2 * Math.sin(9 * t), { fill: YELLOW }));
      p.arc(-50, 2, 17, 0.35 * Math.PI, 1.65 * Math.PI, { color: shade(CLAY, 0.25), width: 9 });
      p.path([[22, -8], [52, -24], [70, -24], [66, -10], [40, 24]], { fill: CLAY, color: shade(CLAY, 0.25), width: 3 });
      p.ellipse(0, 40, 27, 9, { fill: shade(CLAY, 0.25) });
      p.ellipse(0, 10, 48, 32, { fill: CLAY, color: shade(CLAY, 0.25), width: 3 });
      if (lit) {
        const sway = 3 * Math.sin(8 * t), tall = 26 + 3 * Math.sin(13 * t);
        p.path([[56, -26], [55, -37], [62 + sway, -26 - tall], [71, -38], [70, -26], [63, -22]], { fill: ORANGE });
        p.path([[60, -26], [60, -33], [63 + sway * 0.6, -26 - tall * 0.6], [67, -33], [66, -26]], { fill: YELLOW });
      }
      p.face(-4, 12, 27, { t, ink: "#2b120a", ...face });
    });
  }
}

// A play of one game without any DOM. The page and the tests drive it with step() and input().
export class Session {
  constructor(module, { lang = "pl", args = {}, story = [], seed = 1, calm = false, ctx, on = {} } = {}) {
    Object.assign(this, { module, lang, story, calm, on, t: 0, won: false, wonAt: 0, said: "", rounds: [0, 0], controls: [], actor: null, told: [], talk: 0 });
    this.pen = new Pen(ctx);
    this.kit = this.#kit(module.words[lang], seed >>> 0);
    this.kit.say("goal");
    this.game = module.default(this.kit, args);
  }

  #kit(words, state) {
    const session = this;
    const word = (key, values = {}) => {
      if (!(key in words)) throw new Error(`no word "${key}" in ${session.lang}`);
      return words[key].replace(/\{(\w+)\}/g, (_, k) => values[k]);
    };
    const rnd = () => { // mulberry32: the same seed gives the same game
      state = (state + 0x6d2b79f5) >>> 0;
      let z = state;
      z = Math.imul(z ^ (z >>> 15), z | 1);
      z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
      return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    };
    const control = (type, key, values, more) => {
      const item = {
        type, key, label: word(key, values), hidden: false, off: false, ...more,
        set(change) { Object.assign(item, change); session.on.controls?.(); },
      };
      session.controls.push(item);
      session.on.controls?.();
      return item;
    };
    return {
      W, H, lang: session.lang, calm: session.calm, t: word, rnd,
      get won() { return session.won; },
      int: (a, b) => a + Math.floor(rnd() * (b - a + 1)),
      pick: list => list[Math.floor(rnd() * list.length)],
      shuffle: list => { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; },
      num: (x, digits = 0) => (Math.abs(x) < 0.5 / 10 ** digits ? 0 : x).toLocaleString(session.lang === "pl" ? "pl-PL" : "en-GB",
        { minimumFractionDigits: digits, maximumFractionDigits: digits }).replace("-", "\u2212"),
      say(key) { // the speech bubble; during the film only the story speaks. A whole sentence, because the voice is recorded
        session.said = words[key] ?? word(key);
        if (!session.actor) session.on.say?.(session.said);
      },
      round(n, of) { session.rounds = [n, of]; session.on.round?.(n, of); },
      sound(name) { session.on.sound?.(name); }, // pop tick boing oops burp splash squeak win
      win() {
        if (session.won) return;
        session.won = true;
        session.wonAt = session.t;
        this.say("win");
        this.sound("win");
        if (!session.actor) session.on.win?.();
      },
      button: (key, fn, values) => control("button", key, values, { fn }), // .set({label, off, hidden})
      slider: (key, { min = 0, max = 1, step = 0.01, value = min }, fn) => control("slider", key, {}, { min, max, step, value, fn }),
      clear() { session.controls.length = 0; session.on.controls?.(); },
    };
  }

  input(type, p) { this.game[type]?.(p); }

  step(dt) {
    dt = Math.min(dt, 0.05);
    this.t += dt;
    if (this.actor) this.#act(dt);
    this.pen.clear();
    this.game.draw(this.pen, this.t, dt);
    if (this.actor) this.#hand();
    if (this.won && !this.calm && this.t - this.wonAt < 3.5) this.#confetti(this.t - this.wonAt);
  }

  demo() {
    this.hand = { x: W / 2, y: H + 90, pressed: false }; // below the stage until it has something to do
    this.actor = this.module.demo(this.game, this.kit);
    this.#next();
  }
  stop() { this.actor = null; }

  #next() {
    const { value, done } = this.actor.next();
    if (done) { this.actor = null; this.on.shown?.(); return; }
    const a = this.action = value, aim = a.move || a.point || a.down || a.tap;
    if (a.tell !== undefined) this.#tell(a.tell);
    this.clock = 0;
    this.from = a.slide ? this.#find(a.slide[0]).value : { ...this.hand };
    this.length = a.wait ?? a.for ?? (aim ? clamp(dist(this.hand, aim) / 500, 0.15, 0.7) : a.up || a.press || a.slide || a.key ? 0.4 : 0);
  }
  #tell(i) {
    const text = this.story[i], action = this.action;
    if (text === undefined) throw new Error(`the film tells sentence ${i}, but the story has ${this.story.length}`);
    this.told.push(i);
    if (!this.on.tell) { this.talk = 0.3 + 0.06 * text.length; return; } // the time of a calm voice
    this.talk = Infinity;
    Promise.resolve(this.on.tell(text, i)).then(() => { if (this.action === action) this.talk = 0; });
  }
  #find(key) {
    const item = this.controls.find(c => c.key === key && !c.hidden && !c.off);
    if (!item) throw new Error(`the demo needs the control "${key}", but it is not there`);
    return item;
  }
  #act(dt) {
    this.clock += dt;
    this.talk -= dt;
    const a = this.action, aim = a.move || a.point || a.down || a.tap, u = this.length ? clamp(this.clock / this.length) : 1;
    if (aim) {
      this.hand.x = lerp(this.from.x, aim.x, ease(u));
      this.hand.y = lerp(this.from.y, aim.y, ease(u));
      if (a.move) this.input("move", { x: this.hand.x, y: Math.min(this.hand.y, H) });
    }
    if (a.slide) {
      const item = this.#find(a.slide[0]), raw = lerp(this.from, a.slide[1], ease(u));
      item.set({ value: clamp(Math.round((raw - item.min) / item.step) * item.step + item.min, item.min, item.max) });
      item.fn(item.value);
    }
    if (u < 1 || this.talk > 0) return;
    const p = { x: this.hand.x, y: this.hand.y };
    if (a.down || a.tap) { this.hand.pressed = true; this.input("down", p); }
    if (a.up || a.tap) { this.hand.pressed = false; this.input("up", p); }
    if (a.press) this.#find(a.press).fn();
    if (a.key) this.input("key", a.key);
    if (this.actor) this.#next();
  }

  #hand() {
    const { x, y, pressed } = this.hand, skin = "#ffd9b3", o = { fill: skin, color: INK, width: 3 };
    this.pen.at(x, y, { angle: -0.35, scale: pressed ? 0.9 : 1 }, p => {
      if (pressed) p.circle(0, 2, 17, { color: YELLOW, width: 6 });
      p.rect(-16, 34, 36, 34, { r: 12, ...o });
      p.rect(-8, 0, 16, 46, { r: 8, ...o });
      p.rect(-6, 40, 12, 12, { fill: skin });
      for (const i of [0, 1]) p.rect(9 + 9 * i, 32 + 3 * i, 10, 18, { r: 5, ...o });
      p.rect(-20, 62, 44, 14, { r: 3, fill: BLUE, color: INK, width: 3 });
    });
  }
  #confetti(s) {
    for (let i = 0; i < 70; i++) {
      const h = k => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
      const y = -30 - 260 * h(1) + 210 * s + 60 * s * s;
      if (y < H + 20) this.pen.at(W * h(2) + 24 * Math.sin(3 * s + 6 * h(3)), y, { angle: 6 * s * (h(4) - 0.5) + 6 * h(5) },
        p => p.rect(-7, -4, 14, 8, { fill: [BLUE, ORANGE, GREEN, PINK, YELLOW][i % 5] }));
    }
  }
}

// ---------------------------------------------------------------- the page

const UI = {
  pl: { film: "Pokaż i opowiedz", play: "Teraz ja", again: "Jeszcze raz", round: "{n} z {of}" },
  en: { film: "Show and tell", play: "My turn", again: "Play again", round: "{n} of {of}" },
};
const KEYS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", Enter: "ok", " ": "ok" };
// Each sound is a list of notes: [from Hz, to Hz, start s, length s, wave, loudness].
const SOUNDS = {
  pop: [[320, 760, 0, 0.08, "sine", 0.3]],
  tick: [[1100, 1000, 0, 0.03, "triangle", 0.2]],
  boing: [[160, 480, 0, 0.12, "sine", 0.3], [480, 200, 0.12, 0.2, "sine", 0.25]],
  oops: [[340, 250, 0, 0.16, "triangle", 0.25], [240, 150, 0.17, 0.25, "triangle", 0.25]],
  burp: [[130, 75, 0, 0.16, "sawtooth", 0.16], [95, 60, 0.13, 0.28, "sawtooth", 0.16]],
  splash: [[900, 200, 0, 0.1, "sawtooth", 0.06], [1500, 300, 0.05, 0.18, "sawtooth", 0.05], [500, 120, 0.1, 0.2, "triangle", 0.12]],
  squeak: [[1200, 1900, 0, 0.09, "sine", 0.16], [1900, 1300, 0.09, 0.09, "sine", 0.12]],
  win: [[523, 523, 0, 0.14, "triangle", 0.25], [659, 659, 0.13, 0.14, "triangle", 0.25], [784, 784, 0.26, 0.14, "triangle", 0.25], [1047, 1047, 0.39, 0.4, "triangle", 0.28]],
};
let audio = null;
export function play(name) {
  if (!SOUNDS[name]) return;
  audio ||= new AudioContext();
  for (const [from, to, start, length, wave, loud] of SOUNDS[name]) {
    const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + start;
    o.type = wave;
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + length);
    g.gain.setValueAtTime(loud, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + length);
    o.connect(g).connect(audio.destination);
    o.start(at);
    o.stop(at + length + 0.02);
  }
}

// Puts a game into a box of the page. on: say(text) the speech bubble, tell(text, i) reads a sentence and returns a promise,
// hush() stops the voice, film(running) the film starts or stops, win() the child has won. loud() tells whether sounds may play.
export function mount(box, module, { lang = "pl", args = {}, story = [], loud = () => true, on = {} } = {}) {
  const ui = UI[lang], make = (tag, name, text = "") => Object.assign(document.createElement(tag), { className: name, textContent: text });
  const tool = (icon, text) => { const b = make("button", "tool " + icon); b.append(Object.assign(new Image(), { src: new URL(`icons/${icon}.svg`, import.meta.url), alt: "" }), text); return b; };
  const canvas = make("canvas", "stage"), rounds = make("p", "rounds"), controls = make("div", "controls"), tools = make("div", "tools");
  const film = tool("film", ui.film), mine = tool("hand", ui.play), again = tool("again", ui.again);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, ctx = canvas.getContext("2d");
  let session, seed = 1, last = 0, seen = true, alive = true;
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  tools.append(film, mine, again);
  box.replaceChildren(canvas, rounds, controls, tools);

  const widgets = () => {
    const shown = session.controls.filter(c => !c.hidden);
    while (controls.children.length > shown.length) controls.lastChild.remove();
    shown.forEach((item, i) => {
      let el = controls.children[i];
      if (!el || el.dataset.type !== item.type) {
        el = item.type === "button" ? make("button", "control") : make("label", "control");
        el.dataset.type = item.type;
        if (item.type === "slider") el.append(make("span", ""), Object.assign(document.createElement("input"), { type: "range" }));
        if (controls.children[i]) controls.children[i].replaceWith(el); else controls.append(el);
      }
      if (item.type === "button") {
        el.textContent = item.label;
        el.disabled = item.off;
        el.onclick = () => { if (!take()) item.fn(); };
      } else {
        el.firstChild.textContent = item.label;
        const input = el.lastChild;
        Object.assign(input, { min: item.min, max: item.max, step: item.step, disabled: item.off });
        if (+input.value !== item.value) input.value = item.value;
        input.oninput = () => { if (!take()) { item.value = +input.value; item.fn(item.value); } };
      }
    });
  };
  const start = showing => {
    session = { controls: [], actor: null };
    on.hush?.();
    rounds.textContent = "";
    on.film?.(showing);
    session = new Session(module, { lang, args, story, seed, calm, ctx, on: {
      say: text => on.say?.(text), tell: (text, i) => on.tell?.(text, i), win: () => on.win?.(),
      shown: () => { seed++; start(false); },
      controls: () => session.controls && widgets(),
      round: (n, of) => { rounds.textContent = of ? ui.round.replace("{n}", n).replace("{of}", of) : ""; },
      sound: name => { if (loud()) play(name); },
    } });
    canvas.style.touchAction = session.game.move ? "none" : "manipulation";
    canvas.setAttribute("aria-label", session.said);
    widgets();
    if (showing) session.demo();
    film.hidden = showing;
    mine.hidden = !showing;
  };
  // A touch during the film means "my turn": the film stops and a fresh game starts.
  const take = () => { if (!session.actor) return false; seed++; start(false); return true; };
  const at = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  canvas.onpointerdown = e => { if (take()) return; canvas.setPointerCapture(e.pointerId); session.input("down", at(e)); };
  canvas.onpointermove = e => { if (!session.actor) session.input("move", at(e)); };
  canvas.onpointerup = canvas.onpointercancel = e => { if (!session.actor) session.input("up", at(e)); };
  canvas.onkeydown = e => { if (KEYS[e.key] && session.game.key) { e.preventDefault(); if (!take()) session.input("key", KEYS[e.key]); } };
  film.onclick = () => { seed++; start(true); };
  mine.onclick = take;
  again.onclick = () => { seed++; start(!!session.actor); };

  const fit = () => {
    const width = canvas.clientWidth, k = Math.min(devicePixelRatio || 1, 2);
    if (!width) return;
    canvas.width = Math.round(width * k);
    canvas.height = Math.round(width * k * H / W);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  };
  const resize = new ResizeObserver(fit), look = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; });
  resize.observe(canvas);
  look.observe(canvas);
  const frame = now => {
    if (!alive) return;
    if (seen && !document.hidden) session.step((now - last) / 1000);
    last = now;
    requestAnimationFrame(frame);
  };
  fit();
  start(false);
  requestAnimationFrame(now => { last = now; frame(now); });
  return { film: () => film.onclick(), remove() { alive = false; resize.disconnect(); look.disconnect(); on.hush?.(); } };
}
