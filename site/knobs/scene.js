// The living world: a picture of the universe that world() has worked out. The knobs page and the game "universe" share it.
import { W, H, WHITE, INK, GRAY, BLUE, ORANGE, GREEN, PINK, YELLOW, CLAY, tint, shade, clamp, lerp } from "../kit.js";
import { colour } from "./physics.js";

const GROUND = 430, BODY = 84; // the height of the child's human in units
const star = (p, t, x, y, n, far = 1) => { for (let i = 0; i < n; i++) { const a = i * 2.39996, r = far * Math.sqrt(i + 0.5), s = 1.4 + 1.2 * Math.abs(Math.sin(i * 7.3 + t)); p.circle(x + r * Math.cos(a), y + r * Math.sin(a), s, { fill: "#dfe8ff" }); } };

// The hero jumps again and again. All lengths shrink together when the jump is high, so the house tells how high it is.
export class Hero {
  constructor() { this.clock = 0; this.top = 0; }
  step(dt, w) {
    const high = Math.min(w.jump, 1e3);
    this.long = clamp(1.1 * Math.sqrt(high / 0.25 / clamp(w.gravity, 1e-3, 1e3) ** 0.5), 0.5, 4); // slow motion, so that the eye can follow
    this.clock += dt / this.long;
    const u = this.clock % 1.35; // a flight and a short rest
    this.up = u < 1 ? 4 * u * (1 - u) * high : 0;
    this.rest = u >= 1;
  }
}

export function drawWorld(p, t, w, hero, { labels = null, still = false } = {}) {
  const shines = w.star === "shines" || w.star === "wild", air = w.planet === "good", night = !shines || !air;
  p.clear(shines ? (air ? "#cfe8ff" : "#26345c") : "#131a33");
  if (night) star(p, still ? 0 : t, 300, 230, 130, 32);
  sun(p, t, w);
  const zoom = clamp(330 / (BODY * Math.max(w.jump, 2.6)), 0.06, 1), body = BODY * clamp(zoom * 1.9, 0.12, 1), y0 = GROUND;
  if (w.planet === "hole") hole(p, t);
  else if (w.planet === "crushed") crushed(p, t);
  else {
    const r = clamp(900 * clamp(w.radius, 0.05, 20) ** 0.35, 330, 2600);
    p.circle(300, y0 + r, r, { fill: air ? tint(GREEN, 0.35) : "#9a8f86", color: air ? shade(GREEN, 0.2) : "#6f665f", width: 4 });
    house(p, 470, y0, body, shines);
    tree(p, 150, y0 + 4, body, w.gravity, air);
  }
  // the human: always inside a bubble that keeps it safe
  const afloat = w.planet === "hole" || w.planet === "crushed";
  const x = afloat ? 300 + 190 * Math.cos(t * 0.5) : 300, up = Math.min(hero.up * body, 1200), y = afloat ? 300 + 60 * Math.sin(t * 0.5) : y0 - body * 0.5 - up, r = afloat ? 32 : body / 2;
  const mood = afloat ? "wow" : w.star === "dark" || w.star === "none" ? "wow" : w.jump > 1 && !hero.rest ? "silly" : w.gravity > 4 ? "sleepy" : "happy";
  if (y > -40) {
    p.at(x, y, {}, q => {
      q.at(0, 0, { alpha: 0.3 }, s => s.circle(0, 0, r * 1.3, { fill: WHITE }));
      q.circle(0, 0, r * 1.3, { color: tint(BLUE, 0.35), width: 3 });
      q.arc(0, 0, r * 1.15, -2.4, -1.8, { color: WHITE, width: 4 });
      q.human(0, r, r / 2, { t, mood, up: !hero.rest || afloat, squash: afloat ? 1 : clamp(1 + 0.12 * Math.log2(Math.max(w.gravity, 1e-3)) * (hero.rest ? 1 : 0.5), 0.8, 1.9) });
    });
  } else p.arrow(x, 74, x, 26, { color: ORANGE, width: 8 });
  atomWindow(p, t, w, labels);
}

function sun(p, t, w) {
  const x = 96, y = 98;
  if (w.star === "none") return p.circle(x, y, 46, { color: "#7c88b5", width: 4, dash: [3, 12] });
  if (w.star === "dark") return p.at(x, y, {}, q => { q.circle(0, 0, 44, { fill: "#4a3a52", color: "#6d5a78", width: 4 }); q.face(0, 0, 38, { mood: "sleepy", ink: "#cdbfe0" }); });
  const wild = w.star === "wild", quick = clamp(-Math.log10(w.life / 1e10), -3, 6), beat = 1 + 0.03 * Math.sin(t * (2 + quick)), r = (wild ? 52 : 44) * beat; // a hasty star beats faster
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * 2 * Math.PI + t * 0.15 * (1 + Math.max(0, quick)), long = r + 14 + (wild ? 16 * Math.abs(Math.sin(5 * t + i * 2)) : 6 * Math.sin(3 * t + i));
    p.line(x + (r + 6) * Math.cos(a), y + (r + 6) * Math.sin(a), x + long * Math.cos(a), y + long * Math.sin(a), { color: wild ? ORANGE : YELLOW, width: 6 });
  }
  p.circle(x, y, r, { fill: wild ? "#ffb45c" : YELLOW, color: ORANGE, width: 3 });
  p.face(x, y, r * 0.8, { mood: wild ? "dizzy" : quick > 2 ? "wow" : "happy", t, ink: "#5a3200" });
}

function house(p, x, y, body, lit) { // the roof is 2.5 heights of the hero above the ground
  const h = 2.5 * body, w = 2 * body;
  p.rect(x - w / 2, y - h * 0.62, w, h * 0.66, { fill: "#f0dcc0", color: shade(CLAY, 0.2), width: 3 });
  p.path([[x - w * 0.62, y - h * 0.6], [x, y - h], [x + w * 0.62, y - h * 0.6]], { fill: "#c8553d", color: shade("#c8553d", 0.3), width: 3 });
  p.rect(x - w * 0.12, y - h * 0.3, w * 0.24, h * 0.32, { fill: CLAY });
  for (const side of [-1, 1]) p.rect(x + side * w * 0.3 - w * 0.09, y - h * 0.48, w * 0.18, h * 0.16, { fill: lit ? "#bfe3ff" : YELLOW, color: INK, width: 2 });
}
function tree(p, x, y, body, gravity, alive) { // trees are low where everything is heavy
  const h = body * 2 * clamp(gravity ** -0.3, 0.3, 2.2);
  p.line(x, y, x, y - h * 0.6, { color: "#8a5a2b", width: Math.max(3, body * 0.18) });
  for (const [dx, dy, r] of [[-0.25, 0.65, 0.3], [0.25, 0.68, 0.28], [0, 0.88, 0.34]]) p.circle(x + dx * h, y - dy * h, r * h, { fill: alive ? GREEN : "#b9a88f" });
}
function crushed(p, t) {
  for (let i = 3; i > 0; i--) p.at(300, 330, { alpha: 0.18 }, q => q.circle(0, 0, 60 + 26 * i + 4 * Math.sin(3 * t + i), { fill: PINK }));
  p.blob(300, 330, 56, { fill: "#8d6b94", t, feet: false, mood: "dizzy", squash: 1.25 + 0.05 * Math.sin(5 * t) });
}
function hole(p, t) {
  for (let i = 0; i < 46; i++) { // light goes round the hole
    const a = i * 0.7 + t * (1.6 - i * 0.012), r = 92 + 1.6 * i;
    p.arc(300, 320, r, a, a + 0.35, { color: [ORANGE, YELLOW, PINK][i % 3], width: 3 });
  }
  p.circle(300, 320, 84, { fill: "#05060c", color: tint(ORANGE, 0.4), width: 4 });
}

// A round window in the corner: one atom and a lamp full of hydrogen.
function atomWindow(p, t, w, labels) {
  const x = 500, y = 96, R = 78, size = w.relativistic ? 0 : clamp(lerp(30, 62, (Math.log10(w.atom) + 1) / 2), 8, 70), light = w.relativistic ? null : colour(w.line);
  p.circle(x, y, R, { fill: "#0f1a38", color: WHITE, width: 5 });
  if (size) {
    for (const [k, alpha] of [[1, 0.25], [0.72, 0.3], [0.45, 0.35]]) p.at(x, y, { alpha }, q => q.circle(0, 0, size * k, { fill: "#7fb2ff" }));
    const a = t * 3 / Math.max(0.4, size / 40);
    p.circle(x + size * 0.8 * Math.cos(a), y + size * 0.8 * Math.sin(a), 5, { fill: "#cfe2ff" });
  } else { const u = t * 0.7 % 1; p.circle(x + 60 * (1 - u) * Math.cos(9 * u), y + 60 * (1 - u) * Math.sin(9 * u), 5, { fill: "#cfe2ff" }); } // the electron does not stay outside
  p.circle(x, y, 7, { fill: PINK });
  p.rect(388, 24, 22, 128, { r: 11, fill: light ? tint(light, 0.15) : "#2b3350", color: WHITE, width: 4 }); // the lamp
  if (light) p.at(399, 88, { alpha: 0.28 + 0.06 * Math.sin(6 * t) }, q => q.ellipse(0, 0, 34, 84, { fill: light }));
  else p.text("?", 399, 88, 30, { color: "#9fb0dd", bold: true });
  if (labels) { p.text(labels.atom, x, y + R + 20, 22, { color: INK, halo: WHITE, bold: true }); p.text(labels.lamp, 399, 174, 22, { color: INK, halo: WHITE, bold: true }); }
}
