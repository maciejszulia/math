// "News from science": fresh papers from arXiv as moving pictures. Each card says what the authors report; a preprint is not yet a checked fact.
import { INK, WHITE, BLUE, ORANGE, GREEN, PINK, YELLOW, CLAY, clamp, lerp, mix } from "../kit.js";
import { camera, paint, ring } from "./space.js";
const comma = () => globalThis.document?.documentElement.lang === "en" ? "." : ",";

const NIGHT = "#131a33", SKY = "#dff0ff", ARXIV = "https://arxiv.org/abs/";
const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) { if (cache.size > 40) cache.clear(); cache.set(key, make()); } return cache.get(key); }; // a slider asks for the same numbers in every frame
const spot = (see, v) => see(v).slice(0, 2);
const head = (p, parts) => { const size = 40, wide = s => { p.c.font = `700 ${size}px "Noto Sans", sans-serif`; return p.c.measureText?.(s).width ?? 0; }; let x = 300 - parts.reduce((s, [w]) => s + wide(w), 0) / 2; for (const [w, color] of parts) { p.text(w, x + wide(w) / 2, 40, size, { color, bold: true }); x += wide(w); } };

// ---------------------------------------------------------------- the lost rover: the height of the ground along the drive picks the place on the map
const WAVES = [[0.9, 0.35, 0.34, 0.4], [0.5, 1.15, 0.3, 2.1], [1.7, 0.8, 0.2, 4.4], [2.3, 1.9, 0.13, 1.3], [0.8, 2.6, 0.15, 5.2]];
export const ground = (x, y) => WAVES.reduce((s, [a, b, high, turn]) => s + high * Math.sin(a * x + b * y + turn), 0);
export const STARTS = Array.from({ length: 30 }, (_, i) => [-3 + 1.05 * (i % 5) * 0.9, -2.9 + 1.16 * Math.floor(i / 5)]), TRUE = 13;
const climb = ([x, y], s) => ground(x + s, y) - ground(x, y);
export function places(drive) { // the starts whose heights agree with the heights that the rover felt
  return STARTS.map((_, i) => i).filter(i => { for (let s = 0; s <= drive + 1e-9; s += 0.1) if (Math.abs(climb(STARTS[i], s) - climb(STARTS[TRUE], s)) > 0.16) return false; return true; });
}
function rover(p, t, drive) {
  p.clear(NIGHT);
  const see = camera(0.35 * Math.sin(0.2 * t) - 0.3, 0.75, { y: 215, size: 60, far: 14 }), open = once(`places${drive.toFixed(1)}`, () => places(drive));
  paint(p, see, once("ground", () => { const n = 14, at = i => -3.3 + 6.6 * i / n, faces = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) faces.push({ at: [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [at(a), at(b), ground(at(a), at(b))]), fill: "#9aa0ad" }); return faces; }));
  STARTS.forEach((s, i) => { const [x, y] = spot(see, [...s, ground(...s) + 0.1]); p.circle(x, y, open.includes(i) ? 9 : 4, { fill: open.includes(i) ? YELLOW : "#4b5268" }); });
  const [x0, y0] = STARTS[TRUE], path = Array.from({ length: 31 }, (_, i) => { const x = x0 + drive * i / 30; return [x, y0, ground(x, y0) + 0.06]; });
  if (open.length === 1) p.path(path.map(v => spot(see, v)), { color: ORANGE, width: 5 });
  p.rect(20, 410, 400, 96, { fill: "#0c1126" });
  p.path(path.map((_, i) => [30 + 76 * drive * i / 30, 458 - 62 * climb(STARTS[TRUE], drive * i / 30)]), { color: ORANGE, width: 5 });
  p.text(String(open.length), 470, 456, 58, { color: YELLOW, bold: true });
  p.human(548, 508, 20, { t, mood: open.length === 1 ? "wow" : "happy", up: open.length === 1 });
}

// ---------------------------------------------------------------- three stars: the figure of eight of Chenciner and Montgomery, and what a nudge does to it
export const EIGHT = 6.3259;
export function dance(nudge, length = 4 * EIGHT, dt = 0.004) { // equal masses, G = 1, leapfrog
  const q = [-0.97000436, 0.24308753, 0.97000436, -0.24308753, 0, 0], v = [0.466203685 + nudge, 0.43236573, 0.466203685, 0.43236573, -0.93240737, -0.86473146], out = [], a = new Array(6);
  const pull = () => { a.fill(0); for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) { const x = q[2 * j] - q[2 * i], y = q[2 * j + 1] - q[2 * i + 1], d = (x * x + y * y + 1e-4) ** -1.5; a[2 * i] += x * d; a[2 * i + 1] += y * d; a[2 * j] -= x * d; a[2 * j + 1] -= y * d; } };
  pull();
  for (let s = 0, n = Math.round(length / dt); s <= n; s++) {
    if (s % 5 === 0) out.push([...q]);
    for (let i = 0; i < 6; i++) { v[i] += a[i] * dt / 2; q[i] += v[i] * dt; }
    pull();
    for (let i = 0; i < 6; i++) v[i] += a[i] * dt / 2;
  }
  return out; // one row each 0.02 of time
}
function three(p, t, nudge) {
  p.clear(NIGHT);
  const rows = once(`dance${nudge.toFixed(3)}`, () => dance(nudge)), now = Math.floor(t * 50 % (rows.length - 1)), see = camera(0.3 * t, 0.5, { y: 180, size: 150, far: 9 }), long = 150;
  head(p, [["F", YELLOW], [" = ", WHITE], ["m", "#7fe3c0"], [" × ", WHITE], ["m", "#7fe3c0"], [" : ", WHITE], ["r", "#ff8ad8"], ["²", WHITE]]);
  [YELLOW, "#7fe3c0", "#ff8ad8"].forEach((color, k) => {
    const trail = []; // the past hangs below the stars, so the dance looks like a plait
    for (let i = Math.max(0, now - long); i <= now; i += 3) { const [x, y] = [rows[i][2 * k], rows[i][2 * k + 1]]; if (Math.hypot(x, y) < 2.2) trail.push(spot(see, [x, y, -1.7 * (now - i) / long])); }
    if (trail.length > 1) p.path(trail, { color, width: 4 });
    const [x, y] = [rows[now][2 * k], rows[now][2 * k + 1]];
    if (Math.hypot(x, y) < 2.2) { const [a, b] = spot(see, [x, y, 0]); p.circle(a, b, 17, { fill: color }); p.face(a, b, 14, { t }); }
  });
  p.human(52, 508, 20, { t, mood: "wow" });
}

// ---------------------------------------------------------------- the comet from another star: one number tells a planet from a visitor
export const Q = 1.36; // nearest distance to the Sun in units of Earth's distance, as for 3I/ATLAS
export const radius = (e, turn) => Q * (1 + e) / (1 + e * Math.cos(turn));
export function flight(e, far = 7) { // equal steps of time along the path, Kepler's law of areas
  const spin = Math.sqrt(Q * (1 + e)), half = [[Q, 0]];
  let turn = 0;
  for (let i = 0; i < 20000; i++) { const r = radius(e, turn); turn += spin / (r * r) * 0.01; const s = radius(e, turn); if (e < 1 ? turn >= Math.PI : !(s > 0 && s < far)) break; if (i % 4 === 3) half.push([s, turn]); }
  return [...half.slice(1).reverse().map(([r, a]) => [r, -a]), ...half];
}
function comet(p, t, e) {
  p.clear(NIGHT);
  const see = camera(0.5 + 0.12 * t, 0.62, { y: 285, size: 40, far: 26 }), way = once(`flight${e.toFixed(2)}`, () => flight(e)), stays = e < 1;
  head(p, [["e", stays ? "#7fe3c0" : YELLOW], [stays ? " < 1" : " > 1", WHITE]]);
  for (const [r, color, size] of [[1, "#7fb2ff", 9], [1.52, ORANGE, 7], [5.2, "#e3b98a", 15]]) { p.path(ring(r, 0, 60).map(v => spot(see, v)), { close: true, color: "#3b4878", width: 2 }); const a = t * 0.9 / r ** 1.5; const [x, y] = spot(see, [r * Math.cos(a), r * Math.sin(a), 0]); p.circle(x, y, size, { fill: color }); }
  const [sx, sy] = spot(see, [0, 0, 0]); p.circle(sx, sy, 20, { fill: YELLOW }); p.face(sx, sy, 17, { t });
  const point = ([r, a]) => [r * Math.cos(a), r * Math.sin(a) * 0.996, r * Math.sin(a) * 0.09];
  p.path(way.map(v => spot(see, point(v))), { color: stays ? "#7fe3c0" : YELLOW, width: 3, close: stays });
  const u = t * 0.12 % 1, at = way[Math.floor(u * (way.length - 1))], [x, y] = spot(see, point(at)), dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy) || 1, tail = clamp(260 / d, 0, 3) * 26;
  p.path([[x + dy / d * 7, y - dx / d * 7], [x + dx / d * tail, y + dy / d * tail], [x - dy / d * 7, y + dx / d * 7]], { close: true, fill: "#a9d8ff" }); // the tail points away from the Sun
  p.circle(x, y, 9, { fill: WHITE });
  p.human(546, 508, 20, { t, look: { x, y }, up: !stays });
}

// ---------------------------------------------------------------- the ants: each active ant wakes sleeping ones, then it must rest for a fixed time
export const REST = 6;
export function colony(wake, length = 120, dt = 0.02) { // the share of active ants; active -> resting at rate 1, resting lasts REST, then ready again
  const a = [0.05], delay = Math.round(REST / dt), out = [];
  let resting = 0;
  for (let i = 0; i * dt < length; i++) {
    const now = a[i], ready = Math.max(0, 1 - now - resting);
    a.push(clamp(now + dt * ((wake * now + 0.002) * ready - now)));
    resting = Math.max(0, resting + dt * (now - (i >= delay ? a[i - delay] : 0)));
    if (i % 5 === 0) out.push(now);
  }
  return out; // one number each 0.1 of time
}
function ants(p, t, wake) {
  p.clear("#f4e6c8");
  const see = camera(0.15 * t, 0.7, { y: 215, size: 72 }), line = once(`colony${wake.toFixed(2)}`, () => colony(wake)).slice(500), at = Math.floor(t * 10 % (line.length - 1)), share = line[at], n = 110;
  p.path(ring(2.9, 0, 40).map(v => spot(see, v)), { close: true, fill: "#e0c48d" });
  for (let i = 0; i < n; i++) {
    const r = 2.7 * Math.sqrt((i + 0.5) / n), a = i * 2.39996, on = (i * 37 % n) / n < share * 2.2, s = on ? 0.09 * Math.sin(9 * t + i) : 0, [x, y] = spot(see, [(r + s) * Math.cos(a + s), (r + s) * Math.sin(a + s), 0]);
    p.at(x, y, { angle: a + 0.15 * t }, o => { for (const [dx, size] of [[-9, 6], [0, 4], [8, 5]]) o.circle(dx, 0, size, { fill: on ? "#c2410c" : "#5b4a33" }); });
  }
  p.rect(20, 412, 440, 94, { fill: WHITE });
  const high = Math.max(...line, 0.05);
  p.path(line.slice(0, 430).map((v, i) => [24 + i, 500 - 78 * v / high]), { color: "#c2410c", width: 4 });
  if (at < 430) p.circle(24 + at, 500 - 78 * share / high, 9, { fill: ORANGE, color: INK });
  p.human(530, 508, 22, { t, mood: "wow" });
}

// ---------------------------------------------------------------- the guest star of the year 185; the shape of the curve is an example, the dates come from the record
export const glow = day => day < 0 ? 0 : Math.min(1, 0.45 + day / 70) * Math.exp(-Math.max(0, day - 40) / 45);
function guest(p, t, day) {
  p.clear("#0d1330");
  for (let i = 0; i < 70; i++) { const x = (i * 137.5 + 1.2 * t) % 600, y = (i * 71.3) % 340; p.circle(x, y, 1.5 + (i * 13 % 10) / 6, { fill: "#c9d4ff" }); }
  for (const x of [210, 262]) p.circle(x, 218, 6, { fill: "#ffe9a8" }); // alpha and beta Centauri
  const g = glow(day), r = 5 + 15 * g, k = 1 + 0.08 * Math.sin(6 * t);
  for (const [size, alpha] of [[4, 0.1], [2.2, 0.22], [1, 1]]) p.at(390, 150, { alpha }, o => o.circle(0, 0, r * size * k, { fill: "#fff3c4" }));
  p.at(390, 150, { angle: 0.1 * t }, o => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, far = r * (i % 2 ? 3 : 5.5) * k; o.path([[r * 0.5 * Math.cos(a + 1.57), r * 0.5 * Math.sin(a + 1.57)], [far * Math.cos(a), far * Math.sin(a)], [r * 0.5 * Math.cos(a - 1.57), r * 0.5 * Math.sin(a - 1.57)]], { close: true, fill: "#fff3c4" }); } });
  p.path([[0, 520], [0, 420], [130, 372], [280, 424], [430, 384], [600, 430], [600, 520]], { close: true, fill: "#1f2b4f" });
  p.human(300, 508, 27, { t, look: { x: 390, y: 150 }, mood: g > 0.5 ? "wow" : "happy", up: g > 0.5 });
  p.path(Array.from({ length: 106 }, (_, i) => [24 + 1.9 * i, 500 - 70 * glow(2 * i)]), { color: YELLOW, width: 4 });
  p.circle(24 + 0.95 * day, 500 - 70 * g, 9, { fill: WHITE });
}

// ---------------------------------------------------------------- the compass of a bird: how much of the light does the work
export const SHARE = 1 / 60000;
export const signal = turn => 1 - 0.0025 * Math.sin(turn) ** 2; // the largest change that the paper allows: a quarter of a per cent
function bird(p, t, turn) {
  p.clear("#16204a");
  for (let i = 0; i < 9; i++) { const y = 70 + 48 * i; p.path(Array.from({ length: 31 }, (_, k) => [20 * k, y + 9 * Math.sin(k / 5 + 0.4 * t)]), { color: "#33447f", width: 3 }); const x = (80 * t + 97 * i) % 640 - 20; p.path([[x, y - 8], [x + 16, y], [x, y + 8]], { close: true, fill: "#5f78c9" }); }
  const a = turn * Math.PI / 180, flap = Math.sin(9 * t);
  p.at(210, 250, { angle: a }, o => {
    o.path([[-30, 0], [-62, -18], [-62, 18]], { close: true, fill: shadeOf(CLAY) });
    for (const s of [-1, 1]) o.path([[-16, 0], [8, s * (70 + 24 * flap)], [26, 0]], { close: true, fill: ORANGE });
    o.ellipse(0, 0, 44, 20, { fill: CLAY }); o.circle(44, 0, 17, { fill: CLAY }); o.path([[58, -6], [78, 0], [58, 6]], { close: true, fill: YELLOW }); o.circle(50, -7, 4, { fill: INK }); o.circle(50, 7, 4, { fill: INK });
  });
  const s = signal(a); // the eye: the pattern is drawn 200 times stronger than it is
  p.circle(455, 190, 96, { fill: WHITE });
  for (let i = 0; i < 60; i++) { const r = 84 * Math.sqrt((i + 0.5) / 60), b = i * 2.39996, dark = clamp((1 - signal(b - a)) * 200); p.circle(455 + r * Math.cos(b), 190 + r * Math.sin(b), 9, { fill: mix("#bfe3ff", "#274690", dark) }); }
  p.text("1 : 60 000", 455, 330, 40, { color: YELLOW, bold: true });
  for (let i = 0; i < 24; i++) { const y = (60 * t + 41 * i) % 150; p.circle(330 + 11 * i, 360 + y, i === 11 ? 7 : 3, { fill: i === 11 ? YELLOW : "#8fa4e8" }); }
  p.human(60, 508, 22, { t, look: { x: 210, y: 250 } });
  return s;
}
const shadeOf = c => mix(c, INK, 0.25);

// ---------------------------------------------------------------- baguette or naan: the middle results of the computed throws, in metres
export const THROWS = { 14: { naan: 34.0, baguette: 23.1 }, 38: { naan: 29.2, baguette: 26.6 } };
function throwOff(p, t, pick) {
  const angle = pick < 0.5 ? 14 : 38, far = THROWS[angle], up = Math.tan(angle * Math.PI / 180), X = m => 70 + 14 * m, u = Math.min(1, t * 0.35 % 1.35);
  p.clear(SKY); p.rect(0, 420, 600, 100, { fill: "#8ccf7e" });
  for (let m = 0; m <= 30; m += 10) { p.line(X(m), 420, X(m), 436, { color: INK, width: 3 }); p.text(String(m), X(m), 456, 24, {}); }
  for (const [name, color] of [["naan", "#d9a441"], ["baguette", "#a8642a"]]) {
    const R = far[name], high = x => x * up * (1 - x / R), x = R * u, y = 420 - 14 * high(x);
    p.path(Array.from({ length: 31 }, (_, i) => [X(R * u * i / 30), 420 - 14 * high(R * u * i / 30)]), { color, width: 4, dash: [3, 9] });
    if (name === "naan") p.at(X(x), y, { angle: -0.2 }, o => { o.ellipse(0, 0, 30, 10, { fill: color, color: INK, width: 2 }); o.circle(18 * Math.cos(14 * t), 4 * Math.sin(14 * t), 4, { fill: "#8a5a1d" }); });
    else p.at(X(x), y, { angle: -Math.atan(up * (1 - 2 * u)) }, o => { o.ellipse(0, 0, 36, 9, { fill: color, color: INK, width: 2 }); for (const d of [-16, 0, 16]) o.line(d - 4, -5, d + 4, 5, { color: "#f2d3a0", width: 3 }); });
    if (u === 1) p.text(far[name].toFixed(1).replace(".", comma()), 150 + 12 * R, name === "naan" ? 120 : 198, 28, { bold: true, color: INK });
  }
  [["naan", "#d9a441"], ["baguette", "#a8642a"]].forEach(([name, color], i) => { const y = 120 + 78 * i; if (i) { p.ellipse(56, y, 36, 11, { fill: color, color: INK, width: 2 }); for (const d of [-16, 0, 16]) p.line(52 + d, y - 6, 60 + d, y + 6, { color: "#f2d3a0", width: 3 }); } else p.ellipse(56, y, 32, 20, { fill: color, color: INK, width: 2 }); p.rect(110, y - 18, Math.max(2, 12 * far[name] * u), 36, { fill: color }); });
  head(p, [[`${angle}°`, BLUE]]);
  p.human(44, 430, 26, { t, up: u < 0.3, mood: "wow" });
}

// ---------------------------------------------------------------- the cube: 54 stickers that really turn
export const POSITIONS = 43252003274489856000n; // 8! × 3^7 × 12! / 2 × 2^11
const AXES = { x: [1, 2], y: [2, 0], z: [0, 1] }, SCRAMBLE = [["x", 1, 1], ["y", -1, 1], ["z", 1, -1], ["x", -1, 1], ["y", 1, 1], ["z", -1, 1], ["x", 1, -1], ["z", 1, 1], ["y", 1, -1], ["x", -1, -1], ["z", -1, -1], ["y", -1, 1], ["x", 1, 1], ["z", 1, 1], ["y", 1, 1], ["x", -1, 1], ["y", -1, -1], ["z", -1, 1], ["x", 1, -1], ["y", 1, 1]];
export const solved = () => { const out = []; for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const at = [0, 0, 0], n = [0, 0, 0]; at[axis] = n[axis] = side; at[(axis + 1) % 3] = a; at[(axis + 2) % 3] = b; out.push({ at, n, colour: 2 * axis + (side > 0 ? 1 : 0) }); } return out; };
const spin = (v, axis, angle) => { const [i, j] = AXES[axis], out = [...v], c = Math.cos(angle), s = Math.sin(angle); out[i] = v[i] * c - v[j] * s; out[j] = v[i] * s + v[j] * c; return out; };
const layer = { x: 0, y: 1, z: 2 };
export const turnCube = (stickers, [axis, side, way]) => stickers.map(s => s.at[layer[axis]] !== side ? s : { ...s, at: spin(s.at, axis, way * Math.PI / 2).map(Math.round), n: spin(s.n, axis, way * Math.PI / 2).map(Math.round) });
export const mixed = n => SCRAMBLE.slice(0, n).reduce((s, m) => turnCube(s, m), solved());
function cube(p, t, moves) {
  p.clear(NIGHT);
  const whole = Math.min(Math.floor(moves + 1e-9), SCRAMBLE.length), part = moves - whole, see = camera(0.55 + 0.25 * t, 0.5, { y: 262, size: 92, far: 12 }), PAINT = ["#ff7a1a", "#d21f3c", "#1c6fe0", "#14a05a", "#f4f4f4", "#ffd400"];
  const turning = part > 0.01 && whole < SCRAMBLE.length, state = once(`cube${whole}`, () => mixed(whole)), [axis, side, way] = SCRAMBLE[whole] ?? ["x", 1, 1], a = layer[axis], groups = [[], []];
  const quad = (at, k, sign, s, twist) => { const i = (k + 1) % 3, j = (k + 2) % 3, q = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([b, c]) => { const v = [...at]; v[i] += b; v[j] += c; return twist ? spin(v, axis, twist) : v; }), z = q.map(see); let area = 0; z.forEach(([x, y], n) => { const [x2, y2] = z[(n + 1) % 4]; area += x * y2 - x2 * y; }); return area * sign < 0 ? q : null; }; // only what faces the eye
  const add = (group, at, k, sign, s, twist, fill) => { const q = quad(at, k, sign, s, twist); if (q) group.push({ at: q, fill }); };
  for (const { at, n, colour } of state) {
    const k = n.findIndex(Boolean), mine = turning && at[a] === side, twist = mine ? way * part * Math.PI / 2 : 0, on = [...at], over = [...at]; on[k] = 1.5 * n[k]; over[k] = 1.53 * n[k];
    add(groups[+mine], on, k, n[k], 0.5, twist, "#05070f"); add(groups[+mine], over, k, n[k], 0.44, twist, PAINT[colour]);
  }
  if (turning) { const cut = [0, 0, 0]; cut[a] = side / 2; add(groups[1], cut, a, -side, 1.5, way * part * Math.PI / 2, "#05070f"); add(groups[0], cut, a, side, 1.5, 0, "#05070f"); }
  const middle = [0, 0, 0]; middle[a] = side;
  for (const g of see(middle)[2] < see([0, 0, 0])[2] ? [groups[1], groups[0]] : groups) paint(p, see, g);
  p.text(String(whole), 70, 70, 60, { color: YELLOW, bold: true });
  p.human(546, 508, 24, { t, up: whole === 0, mood: whole === 0 ? "wow" : "happy" });
}

export const CARDS = [
  { id: "rover", range: [0, 5, 0.1, 0.3], source: ARXIV + "2612.48016", draw: rover }, { id: "three", range: [0, 0.3, 0.005, 0], source: ARXIV + "2612.44942", draw: three },
  { id: "comet", range: [0, 6.1, 0.1, 6.1], source: ARXIV + "2612.48202", draw: comet }, { id: "ants", range: [1.2, 6, 0.1, 5], source: ARXIV + "2612.47356", draw: ants },
  { id: "guest", range: [0, 210, 1, 30], source: ARXIV + "2612.48505", draw: guest }, { id: "bird", range: [0, 360, 5, 0], source: ARXIV + "2612.41083", draw: bird },
  { id: "throw", range: [0, 1, 1, 0], source: ARXIV + "2612.42734", draw: throwOff }, { id: "cube", range: [0, 20, 0.05, 3], source: ARXIV + "2612.36706", draw: cube },
];
export const drawNews = (p, t, id, v) => CARDS.find(c => c.id === id).draw(p, t, v);

const C = { a: "#9a6b00", b: BLUE, c: PINK, d: GREEN, e: ORANGE };
export const WORDS = {
  rover: {
    pl: { name: "Jak łazik na Księżycu znajdzie drogę?", slider: "Ile kilometrów przejechał?", parts: [["h", C.a, "jak wysoko stoi łazik"], ["x", C.b, "ile drogi już przejechał"], ["h(x)", C.e, "kształt górek na tej drodze"]], why: "Każda droga ma swój kształt górek i dołków. Łazik porównuje go z mapą.", real: "Zamknij oczy w domu i idź. Próg i dywan mówią ci, gdzie jesteś.", ask: "Ile jechać, aby zostało jedno miejsce?", answer: "Naukowcy liczyli na komputerze. W górach po pięciu kilometrach udawało się 95 razy na 100." },
    en: { name: "How does a lost Moon rover find its way?", slider: "How many kilometres did it drive?", parts: [["h", C.a, "how high the rover stands"], ["x", C.b, "how far it has driven"], ["h(x)", C.e, "the shape of the hills on the way"]], why: "Every road has its own shape of hills and dips. The rover compares it with the map.", real: "Close your eyes at home and walk. The doorstep and carpet tell you where you are.", ask: "How far to drive until one place is left?", answer: "Scientists simulated it. In the mountains five kilometres worked 95 times in 100." } },
  three: {
    pl: { name: "Czy trzy gwiazdy mogą tańczyć razem?", slider: "Popchnij jedną gwiazdę", parts: [["F", C.a, "jak mocno gwiazdy się przyciągają"], ["m", C.d, "masa każdej gwiazdy"], ["r", C.c, "odległość między nimi"]], why: "Dwie gwiazdy krążą prosto. Trzecia psuje porządek, ale są wyjątki.", real: "Jeden badacz dodał ponad milion nowych tańców do katalogu. Ten to ósemka.", ask: "Jak mocno popchnąć, żeby taniec się rozpadł?", answer: "Wystarczy trochę. Mała zmiana na początku daje wielką zmianę później. To się nazywa chaos." },
    en: { name: "Can three stars dance together?", slider: "Push one star", parts: [["F", C.a, "how strongly the stars pull"], ["m", C.d, "the mass of each star"], ["r", C.c, "the distance between them"]], why: "Two stars circle simply. A third one breaks the order, but there are exceptions.", real: "One researcher added over a million new dances to a catalogue. This one is an eight.", ask: "How hard a push breaks the dance?", answer: "A little is enough. A small change now makes a great change later. This is called chaos." } },
  comet: {
    pl: { name: "Skąd wiemy, że kometa jest gościem?", slider: "Kształt drogi", parts: [["e", C.a, "jak bardzo otwarta jest droga"], ["< 1", C.d, "droga się zamyka, więc kometa wraca"], ["> 1", C.e, "droga jest otwarta, więc odleci na zawsze"]], why: "Zwykła kometa krąży wokół Słońca. Ta wpadła za szybko, aby zostać.", real: "Kometa 3I/ATLAS przyleciała od innej gwiazdy. Jej jądro ma około dwóch kilometrów.", ask: "Od jakiej liczby kometa już nie wraca?", answer: "Od jedynki. Przy jedynce droga jest pierwszy raz otwarta." },
    en: { name: "How do we know a comet is a visitor?", slider: "Shape of the path", parts: [["e", C.a, "how open the path is"], ["< 1", C.d, "the path closes, so the comet returns"], ["> 1", C.e, "the path is open, so it leaves for ever"]], why: "A usual comet circles the Sun. This one came in too fast to stay.", real: "Comet 3I/ATLAS came from another star. Its core is about two kilometres wide.", ask: "From which number does the comet never return?", answer: "From one. At one the path is open for the first time." } },
  ants: {
    pl: { name: "Dlaczego mrówki budzą się razem?", slider: "Jak mocno mrówki się budzą nawzajem?", parts: [["a", C.e, "ile mrówek teraz pracuje"], ["s", C.b, "ile mrówek jest gotowych do pracy"], ["a × s", C.d, "ile mrówek zaraz się obudzi"]], why: "Aktywna mrówka budzi inne. Potem każda musi chwilę odpocząć.", real: "Oklaski po koncercie też czasem same wpadają w jeden rytm.", ask: "Znajdź miejsce, gdzie zaczyna się rytm.", answer: "Przy słabym budzeniu linia jest płaska. Przy mocnym pojawiają się fale, choć nikt nie dyryguje." },
    en: { name: "Why do ants wake up together?", slider: "How strongly do ants wake each other?", parts: [["a", C.e, "how many ants work now"], ["s", C.b, "how many ants are ready to work"], ["a × s", C.d, "how many ants will wake up soon"]], why: "An active ant wakes others. Then each must rest for a while.", real: "Applause after a concert sometimes falls into one rhythm too.", ask: "Find the place where the rhythm starts.", answer: "With weak waking the line is flat. With strong waking waves appear, though nobody conducts." } },
  guest: {
    pl: { name: "Co świeciło na niebie w 185 roku?", slider: "Dzień od odkrycia", parts: [["J", C.a, "jak jasno widać gwiazdę"], ["L", C.e, "ile światła naprawdę wysyła"], ["d²", C.b, "odległość razy odległość"]], why: "W Chinach zapisano nową gwiazdę. Świeciła od grudnia do lipca.", real: "Autorzy nowej pracy uważają, że to był wybuch gwiazdy. Inni myśleli o komecie.", ask: "Po czym poznać gwiazdę, a po czym kometę?", answer: "Kometa wędruje między gwiazdami. Wybuch gwiazdy stoi w miejscu i powoli gaśnie." },
    en: { name: "What shone in the sky in the year 185?", slider: "Day since discovery", parts: [["J", C.a, "how bright the star looks"], ["L", C.e, "how much light it really sends"], ["d²", C.b, "distance times distance"]], why: "People in China wrote down a new star. It shone from December to July.", real: "The authors of a new paper think that a star exploded. Others thought of a comet.", ask: "How do you tell a star from a comet?", answer: "A comet wanders among the stars. An exploded star stays in place and slowly fades." } },
  bird: {
    pl: { name: "Czy ptak widzi pole Ziemi?", slider: "Obróć ptaka", parts: [["1 : 60 000", C.a, "tyle światła robi coś pożytecznego"], ["B", C.b, "pole magnetyczne Ziemi"], ["θ", C.c, "kąt między ptakiem a polem"]], why: "W oku ptaka jest białko, które może czuć pole. Wzór w oku zmienia się z kierunkiem.", real: "Nowe obliczenia mówią: w ciemną noc tego światła jest za mało. Zagadka jest otwarta!", ask: "Jak jeszcze ptak mógłby znaleźć drogę?", answer: "Ptaki korzystają też z gwiazd, Słońca i zapachów. Jak działa ich kompas, nikt jeszcze nie wie na pewno." },
    en: { name: "Can a bird see the field of the Earth?", slider: "Turn the bird", parts: [["1 : 60 000", C.a, "this much light does useful work"], ["B", C.b, "the magnetic field of the Earth"], ["θ", C.c, "the angle between bird and field"]], why: "A bird's eye has a protein that may feel the field. The pattern changes with direction.", real: "New sums say: on a dark night there is too little of this light. The puzzle is open!", ask: "How else could a bird find its way?", answer: "Birds also use stars, the Sun and smells. How their compass works nobody knows for sure yet." } },
  throw: {
    pl: { name: "Co poleci dalej: bagietka czy placek naan?", slider: "Nisko albo wysoko", parts: [["R", C.a, "jak daleko doleci"], ["θ", C.b, "pod jakim kątem rzucasz"], ["ω", C.e, "jak szybko placek się kręci"]], why: "Kręcący się placek leci jak frisbee. Powietrze go podtrzymuje.", real: "Naukowcy naprawdę rzucali pieczywem na dworze. Placek bez kręcenia rzadko wygrywa.", ask: "Który kąt jest lepszy dla placka?", answer: "Niski. Przy 14 stopniach wygrywał 95 razy na 100." },
    en: { name: "What flies farther: a baguette or a naan?", slider: "Low or high", parts: [["R", C.a, "how far it flies"], ["θ", C.b, "the angle of your throw"], ["ω", C.e, "how fast the naan spins"]], why: "A spinning naan flies like a frisbee. The air holds it up.", real: "Scientists really threw bread outdoors. Without spin the naan rarely wins.", ask: "Which angle is better for the naan?", answer: "The low one. At 14 degrees it won 95 times in 100." } },
  cube: {
    pl: { name: "Ile ruchów układa kostkę?", slider: "Mieszaj i układaj", parts: [["8", C.a, "tyle rogów ma kostka"], ["12", C.b, "tyle ma krawędzi"], ["20", C.e, "tyle ruchów zawsze wystarczy"]], why: "Każdy ruch da się cofnąć. Cofaj ruchy od końca, a kostka się ułoży.", real: "Układów jest ponad 43 tryliony. Ludzie układają ją krok po kroku, według przepisu.", ask: "Ile najwyżej ruchów ma przepis dla początkujących?", answer: "Autorzy policzyli dokładnie: najwyżej 246. Średnio wychodzi około 151." },
    en: { name: "How many moves solve the cube?", slider: "Mix and solve", parts: [["8", C.a, "this many corners"], ["12", C.b, "this many edges"], ["20", C.e, "this many moves are always enough"]], why: "Every move can be undone. Undo them from the last one, and the cube is solved.", real: "There are over 43 quintillion positions. People solve it step by step, with a recipe.", ask: "How many moves does the beginner's recipe need at most?", answer: "The authors counted exactly: at most 246. On average it is about 151." } },
};
export const AGES = { rover: "9+", three: "9+", comet: "7+", ants: "9+", guest: "7+", bird: "9+", throw: "7+", cube: "7+" };
