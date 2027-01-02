// The fourth dimension in three pictures: how a tesseract grows, how it turns, and what a flat creature sees when a ball passes its world.
import { INK, WHITE, BLUE, ORANGE, GREEN, PINK, YELLOW, tint, clamp, lerp, ease } from "../kit.js";

// The corners of a cube in n dimensions: every corner is a row of n signs. Two corners are joined when one sign differs.
export const corners = n => Array.from({ length: 2 ** n }, (_, i) => [0, 1, 2, 3].map(d => d < n ? (i >> d & 1 ? 1 : -1) : 0));
export const edges = n => corners(n).flatMap((_, i) => [0, 1, 2, 3].filter(d => d < n && !(i >> d & 1)).map(d => [i, i | 1 << d, d]));
export const turn = (v, a, b, angle) => { const out = [...v], c = Math.cos(angle), s = Math.sin(angle); out[a] = c * v[a] - s * v[b]; out[b] = s * v[a] + c * v[b]; return out; };
const LIGHT = 3; // the lamp stands 3 units away in the fourth direction; nearer things throw a larger shadow
export const shadow = ([x, y, z, w]) => { const k = LIGHT / (LIGHT - w); return [x * k, y * k, z * k]; };
const screen = ([x, y, z], size) => { const k = 6 / (6 - z); return [300 + size * x * k, 262 - size * y * k, k]; };

const COLORS = [BLUE, GREEN, ORANGE, PINK]; // one colour for each direction

// v goes from 0 to 4: a point, a line, a square, a cube, a tesseract. Between two whole numbers the shape is pulled in a new direction.
export function growing(p, t, v) {
  p.clear("#131a33");
  const n = clamp(Math.ceil(v), 0, 4), part = n ? ease(v - (n - 1)) : 1, size = 92;
  const place = corners(n).map(c => {
    let q = c.map((x, d) => d === n - 1 ? lerp(-1, 1, (x + 1) / 2 * part) : x);
    if (n < 2) return screen(q, size);
    if (n === 4) q = turn(q, 0, 3, 0.35 * t);
    q = turn(turn(n === 4 ? [...shadow(q), 0] : q, 0, 2, n > 2 ? 0.5 + 0.25 * t : 0), 1, 2, n > 2 ? 0.45 : 0);
    return screen(q, n === 4 ? 62 : size);
  });
  for (const [a, b, d] of edges(n)) p.line(...place[a].slice(0, 2), ...place[b].slice(0, 2), { color: COLORS[d], width: d === n - 1 ? 7 : 5 });
  for (const [x, y, k] of place) p.circle(x, y, 8 * k, { fill: WHITE });
  const now = Math.round(v);
  p.text(`${2 ** now}`, 300, 484, 44, { color: YELLOW, bold: true }); // the number of corners
  for (let d = 0; d < 4; d++) p.circle(240 + 40 * d, 34, 12, d < now ? { fill: COLORS[d] } : { color: "#5a6797", width: 3 });
}

// v: how far the tesseract has turned through the fourth direction, in turns. A whole turn brings it back.
export function turning(p, t, v) {
  p.clear("#131a33");
  const place = corners(4).map(c => screen(turn(turn([...shadow(turn(c, 0, 3, 2 * Math.PI * v)), 0], 0, 2, 0.5), 1, 2, 0.4), 62));
  for (const [a, b, d] of edges(4)) p.line(...place[a].slice(0, 2), ...place[b].slice(0, 2), { color: COLORS[d], width: 5 });
  for (const [x, y, k] of place) p.circle(x, y, 7 * k, { fill: WHITE });
}

// v from -1 to 1: the height of a ball that passes a flat world. Left: what we see. Right: what the flat creature sees.
export const slice = v => Math.sqrt(Math.max(0, 1 - v * v));
export function passing(p, t, v) {
  p.clear("#eef4ff");
  const R = 86, y = 262 - 150 * v, r = R * slice(v);
  p.at(150, 262, {}, q => q.path([[-140, 34], [-70, -34], [140, -34], [70, 34]], { fill: tint(GREEN, 0.6), color: GREEN, width: 3 }));
  p.circle(150, y, R, { fill: tint(ORANGE, 0.35), color: ORANGE, width: 4 });
  p.face(150, y, 56, { t, mood: "happy" });
  if (r > 0) p.ellipse(150, 262, r, r * 0.34, { color: PINK, width: 6 });
  p.line(300, 20, 300, 500, { color: "#c3c9d2", width: 3 });
  p.rect(318, 120, 268, 284, { fill: tint(GREEN, 0.6), color: GREEN, width: 3 });
  if (r > 0) p.circle(452, 262, r, { fill: tint(ORANGE, 0.35), color: PINK, width: 6 });
  p.blob(352, 370, 22, { fill: BLUE, feet: false, t, mood: r > 0 ? "wow" : "happy", look: { x: 452, y: 262 } });
}

// v from 0 to 1: a day of a child as a long worm in space and time. We see only one slice: now.
export function timeworm(p, t, v) {
  p.clear("#131a33");
  const at = u => [300 + 120 * Math.sin(u * 7) + 40 * Math.sin(u * 15), 470 - 420 * u];
  for (let i = 0; i <= 60; i++) { const [x, y] = at(i / 60); p.at(x, y, { alpha: i / 60 <= v ? 0.75 : 0.18 }, q => q.ellipse(0, 0, 30, 9, { fill: ORANGE })); }
  const [x, y] = at(v);
  p.at(0, 0, { alpha: 0.35 }, q => q.path([[60, y + 26], [180, y - 26], [560, y - 26], [440, y + 26]], { fill: "#7fb2ff" }));
  p.blob(x, y - 20, 26, { fill: ORANGE, t, mood: "happy" });
  p.arrow(40, 480, 40, 40, { color: YELLOW, width: 6 });
}
export const DRAW = { grow: growing, turn: turning, pass: passing, time: timeworm };
// the slider of each picture, and where it goes by itself when nobody touches it
export const RANGE4 = { grow: [0, 4, 0.05], turn: [0, 1, 0.01], pass: [-1.2, 1.2, 0.02], time: [0, 1, 0.01] };
