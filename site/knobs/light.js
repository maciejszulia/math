// "Waves, current and quanta": twelve moving 3D cards, each with one slider and one formula.   node tests/test_light.mjs
// Every state of a picture is computed. The same t and v give the same picture. The pictures carry only numbers, symbols and units.
// A slider never multiplies an unbounded t: the page sweeps the slider by itself, and the picture must stay calm then.
import { W, INK, WHITE, BLUE, ORANGE, GREEN, PINK, YELLOW, CLAY, clamp, mix, shade } from "../kit.js";
import { band, camera, paint, ring } from "./space.js";

const NIGHT = "#131a33", GRID = "#33406e", SKY = "#7fb2ff", ROSE = "#ff8ad8", MINT = "#7fe3c0", AMBER = "#ffab57", DIM = "#8f9bd0";
const WIKI = "https://en.wikipedia.org/wiki/";
const TAU = 2 * Math.PI, deg = a => a * 180 / Math.PI, rad = a => a * Math.PI / 180;
const frac = x => x - Math.floor(x), tri = u => 1 - Math.abs(2 * frac(u / 2) - 1); // 0 to 1 and back, once in 2

// ---------------------------------------------------------------- physics (used by the pictures and by the test)
export const G = 9.81, C_LIGHT = 299792458, H_PLANCK = 6.62607015e-34, EV = 1.602176634e-19, HBAR = H_PLANCK / TAU;
export const N_WATER = 1.333, SOUND = 343, COULOMB = 8.9875517923e9, MU0 = 4e-7 * Math.PI, ELECTRON = 9.1093837015e-31;

export const shallowSpeed = depth => Math.sqrt(G * depth); // m/s, for water much shallower than the wave is long
export const wavelength = (speed, f) => speed / f;
export const heard = (f, speed, cos = 1) => f / (1 - speed * cos / SOUND); // a source that moves, a listener that stands
export const wavePair = (r1, r2, lambda) => Math.abs(Math.cos(Math.PI * (r1 - r2) / lambda)); // 1 loud, 0 quiet
export const quietLines = (d, lambda) => 2 * Math.floor(d / lambda + 0.5 - 1e-9);
export const refracted = (a, n = N_WATER) => deg(Math.asin(Math.sin(rad(a)) / n)); // degrees from the normal
export function mirrored(a, n = N_WATER) { // share of unpolarised light that bounces off the surface (Fresnel)
  if (a === 0) return ((n - 1) / (n + 1)) ** 2;
  const i = rad(a), r = Math.asin(Math.sin(i) / n);
  return ((Math.sin(i - r) / Math.sin(i + r)) ** 2 + (Math.tan(i - r) / Math.tan(i + r)) ** 2) / 2;
}
export const bowAngle = (b, n = N_WATER) => deg(4 * Math.asin(b / n) - 2 * Math.asin(b)); // b: height of the ray, 0 to 1
export const bowTop = (n = N_WATER) => Math.sin(Math.acos(Math.sqrt((n * n - 1) / 3))); // the height where the angle is the largest
export function dropPath(b, n) { // in a drop of radius 1: entry, back wall, exit [x, z] and the direction out
  const i = Math.asin(b), r = Math.asin(b / n), turn = (d, a) => [d[0] * Math.cos(a) + d[1] * Math.sin(a), d[1] * Math.cos(a) - d[0] * Math.sin(a)];
  const go = (p, d) => [p[0] + 2 * Math.cos(r) * d[0], p[1] + 2 * Math.cos(r) * d[1]];
  const a = [-Math.cos(i), b], d1 = turn([1, 0], i - r), back = go(a, d1), dot = d1[0] * back[0] + d1[1] * back[1];
  const d2 = [d1[0] - 2 * dot * back[0], d1[1] - 2 * dot * back[1]];
  return { a, back, out: go(back, d2), dir: turn(d2, i - r) };
}
export const coulomb = (q1, q2, r) => COULOMB * q1 * q2 / (r * r); // newtons; positive pushes apart
export const amps = (U, R) => U / R;
export const flux = (x, radius = 0.03, moment = 1) => MU0 * moment * radius ** 2 / (2 * (radius ** 2 + x * x) ** 1.5); // small magnet on the axis of a loop, Wb
export const emf = (N, x, speed, radius = 0.03, moment = 1) => N * 3 * x * speed * flux(x, radius, moment) / (radius ** 2 + x * x); // -N dflux/dt, volts
export const hydrogenLine = (n, m = 2) => H_PLANCK * C_LIGHT / (13.598 * EV * (1 / m ** 2 - 1 / n ** 2)) * 1e9; // nm
export const photon = nm => { const f = C_LIGHT / (nm * 1e-9); return { f, eV: H_PLANCK * f / EV }; };
export const LAMPS = [["H", hydrogenLine(3)], ["Ne", 640.2], ["Na", 589], ["Hg", 546.1], ["H", hydrogenLine(4)], ["Hg", 435.8]]; // from small to large energy
export const gauss = (x, mean, sigma) => Math.exp(-((x - mean) ** 2) / (2 * sigma * sigma)) / (sigma * Math.sqrt(TAU));
export const spread = (s0, t, mass) => s0 * Math.sqrt(1 + (t / (2 * mass * s0 * s0)) ** 2); // a free packet, in units where h-bar is 1
export const momentumSpread = s0 => 1 / (2 * s0);

const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cis = a => [Math.cos(a), Math.sin(a)];
const div = (a, b) => { const m = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / m, (a[1] * b[0] - a[0] * b[1]) / m]; };
export const waveNumber = eV => Math.sqrt(2 * ELECTRON * eV * EV) / HBAR * 1e-9; // per nm
export function barrier(L, E = 1, V = 2) { // an electron of E electronvolts meets a wall of V > E, L nm thick: the exact stationary wave
  const k = waveNumber(E), q = waveNumber(V - E), ik = [0, k], one = [1, 0], grow = Math.exp(q * L);
  // behind the wall the wave is cis(k (x - L)); walk the matching conditions back to the front of the wall
  const A = mul(add([q, 0], ik), [0.5 / (q * grow), 0]), B = mul(sub([q, 0], ik), [0.5 * grow / q, 0]);
  const u = add(A, B), du = mul([q, 0], sub(A, B)), inc = mul(add(u, div(du, ik)), [0.5, 0]), ref = mul(sub(u, div(du, ik)), [0.5, 0]);
  const tr = div(one, inc), r = div(ref, inc), a = div(A, inc), b = div(B, inc);
  const psi = x => x < 0 ? add(cis(k * x), mul(r, cis(-k * x))) : x <= L ? add(mul(a, [Math.exp(q * x), 0]), mul(b, [Math.exp(-q * x), 0])) : mul(tr, cis(k * (x - L)));
  return { T: tr[0] ** 2 + tr[1] ** 2, R: r[0] ** 2 + r[1] ** 2, psi };
}
export const lorentz = beta => 1 / Math.sqrt(1 - beta * beta);

export function rgb(nm) { // the colour of one wavelength, a rough screen picture of it
  const ramp = (a, b) => clamp((nm - a) / (b - a));
  const c = nm < 440 ? [1 - ramp(380, 440), 0, 1] : nm < 490 ? [0, ramp(440, 490), 1] : nm < 510 ? [0, 1, 1 - ramp(490, 510)] : nm < 580 ? [ramp(510, 580), 1, 0] : nm < 645 ? [1, 1 - ramp(580, 645), 0] : [1, 0, 0];
  return "#" + c.map(v => Math.round(255 * v ** 0.8).toString(16).padStart(2, "0")).join("");
}

// ---------------------------------------------------------------- drawing helpers
const flat = (see, v) => see(v).slice(0, 2);
const seg = (p, see, a, b, o) => p.line(...flat(see, a), ...flat(see, b), o);
const path = (p, see, points, o) => p.path(points.map(v => flat(see, v)), o);
const dot = (p, see, v, r, fill) => p.circle(...flat(see, v), r, { fill });
const floor = (p, see, z, half = 3) => { for (let i = -half; i <= half; i++) { seg(p, see, [i, -half, z], [i, half, z], { color: GRID, width: 1.5 }); seg(p, see, [-half, i, z], [half, i, z], { color: GRID, width: 1.5 }); } };
const box = ([x0, y0, z0], [x1, y1, z1], o) => {
  const a = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], low = a.map(([x, y]) => [x, y, z0]), high = a.map(([x, y]) => [x, y, z1]);
  return [...band(low, high, o), { at: low, ...o }, { at: high, ...o }];
};
const ball = ([x, y, z], r, o, rows = 7, cols = 12) => Array.from({ length: rows }, (_, i) => {
  const at = j => { const q = 0.04 + (Math.PI - 0.08) * j / rows; return ring(r * Math.sin(q), r * Math.cos(q), cols).map(([a, b, c]) => [a + x, b + y, c + z]); };
  return band(at(i + 1), at(i), o);
}).flat();
const HUES = { "#9a6b00": YELLOW, [BLUE]: SKY, [PINK]: ROSE, [GREEN]: MINT, [ORANGE]: AMBER };
function top(p, id, text) { // the formula above the picture, in the colours of the letters under the card
  const colour = Object.fromEntries(WORDS[id].pl.parts.map(([sign, dark]) => [sign, HUES[dark]]));
  const words = text.split(" "), wide = w => w.length * 23 + 12;
  let x = 300 - words.reduce((s, w) => s + wide(w), 0) / 2;
  for (const w of words) { p.text(w, x + wide(w) / 2, 42, 44, { color: colour[w] ?? colour[w.replace("²", "")] ?? WHITE, bold: true }); x += wide(w); }
}
const shades = (low, high) => Array.from({ length: 24 }, (_, i) => mix(low, high, i / 23));
function surface(p, see, nu, nv, at, colour) { // a sheet of nu x nv cells; each corner is projected once, so a wavy sheet stays fast
  const q = Array.from({ length: nu + 1 }, (_, i) => Array.from({ length: nv + 1 }, (_, j) => see(at(i, j)))), cells = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const c = [q[i][j], q[i + 1][j], q[i + 1][j + 1], q[i][j + 1]]; cells.push([c[0][2] + c[2][2], c, i, j]); }
  for (const [, c, i, j] of cells.sort((a, b) => a[0] - b[0])) p.path(c, { fill: colour(i, j) });
}
const note = (p, s, x, y, color = WHITE, size = 30) => p.text(s, x, y, size, { color, bold: true, halo: NIGHT });

// ---------------------------------------------------------------- the cards
const SEA = shades("#153f80", "#8fdcf5"), SWELL = Array.from({ length: 6 }, (_, i) => shades("#153f80", "#a8ecff").map(c => mix("#2a2347", c, i / 5)));
const card = (id, range, source, draw) => ({ id, range, source: WIKI + source, draw });

export const CARDS = [
  card("water", [2, 15, 0.5, 10], "Wavelength", (p, t, h) => {
    p.clear(NIGHT);
    const v = shallowSpeed(h / 100), f = 1, lambda = wavelength(v, f), turn = 0.15 * t, see = camera(turn, 0.62, { y: 290, size: 108 });
    const height = r => 0.11 * Math.cos(TAU * (r / lambda - f * t)) / Math.sqrt(1 + r);
    const R = 2.4, rows = 18, cols = 28, radius = i => 0.06 + (R - 0.06) * i / rows;
    surface(p, see, rows, cols, (i, j) => { const r = radius(i), a = TAU * j / cols; return [r * Math.cos(a), r * Math.sin(a), height(r)]; },
      i => SEA[Math.round(11.5 * (1 + Math.cos(TAU * (radius(i + 0.5) / lambda - f * t))))]);
    const right = r => [r * Math.cos(turn), -r * Math.sin(turn), height(r) + 0.02], first = lambda * frac(f * t);
    seg(p, see, right(first), right(first + lambda), { color: YELLOW, width: 5 });
    for (const r of [first, first + lambda]) dot(p, see, right(r), 8, YELLOW);
    note(p, `λ = ${Math.round(lambda * 100)} cm`, 460, 140, YELLOW);
    const a = 2.4 - turn, duck = [1.7 * Math.cos(a), 1.7 * Math.sin(a), height(1.7)], [dx, dy] = flat(see, duck); // a duck rides up and down and stays in its place
    p.blob(dx, dy - 10, 17, { fill: YELLOW, t, feet: false, mood: "happy" });
    const [x, y] = flat(see, [0, 0, 0]), hop = Math.max(0, Math.cos(TAU * f * t)); // the stamp of a foot is the crest in the middle
    p.human(x, y - 22 * (1 - hop), 22, { t, up: hop < 0.5, mood: "wow" });
    top(p, "water", "v = f × λ");
    note(p, `v = ${Math.round(v * 100)} cm/s`, 150, 495, SKY); note(p, `f = ${f} Hz`, 450, 495, ROSE);
  }),

  card("siren", [0, 150, 5, 90], "Doppler_effect", (p, t, kmh) => {
    p.clear(NIGHT);
    const see = camera(0.22 * Math.sin(0.2 * t), 0.72, { y: 270, size: 84, far: 14 });
    const c = 2, u = c * kmh / 3.6 / SOUND, loop = 12, s = t % loop, T0 = 0.42, x = u * (s - loop / 2), child = [0, -1.5, 0];
    paint(p, see, [{ at: [[-3.4, -0.55, 0], [3.4, -0.55, 0], [3.4, 0.55, 0], [-3.4, 0.55, 0]], fill: "#3b466b" }]);
    for (let i = -6; i < 6; i++) seg(p, see, [i * 0.55, 0, 0.01], [i * 0.55 + 0.28, 0, 0.01], { color: WHITE, width: 3 });
    for (let k = 0; k < 6; k++) { // each circle stays where the siren was when it left
      const age = s % T0 + k * T0, centre = x - u * age;
      p.at(0, 0, { alpha: 1 - age / 2.6 }, q => path(q, see, ring(c * age, 0.02, 48).map(([a, b, z]) => [a + centre, b, z]), { close: true, color: SKY, width: 4 }));
    }
    const car = box([x - 0.5, -0.26, 0.12], [x + 0.22, 0.26, 0.72], { fill: "#eef1f8" }), cab = box([x + 0.22, -0.26, 0.12], [x + 0.55, 0.26, 0.5], { fill: "#eef1f8" });
    paint(p, see, [...car, ...cab, ...box([x - 0.2, -0.12, 0.72], [x + 0.05, 0.12, 0.86], { fill: Math.floor(t * 4) % 2 ? "#3d7bff" : "#9cc0ff" })]);
    seg(p, see, [x - 0.48, -0.27, 0.42], [x + 0.2, -0.27, 0.42], { color: ORANGE, width: 7 });
    for (const w of [-0.3, 0.32]) dot(p, see, [x + w, -0.28, 0.12], 10, INK);
    // the sound that reaches the child now left the car a while ago
    const d = -child[1], tau = (-u * x + Math.sqrt(u * u * x * x + (c * c - u * u) * (x * x + d * d))) / (c * c - u * u), from = x - u * tau;
    const f = heard(700, kmh / 3.6, -from / Math.hypot(from, d)), high = clamp((f - 600) / 220);
    p.at(0, 0, { alpha: 0.9 }, q => seg(q, see, [from, 0, 0.05], [child[0], child[1], 0.6], { color: YELLOW, width: 3, dash: [6, 10] }));
    const [cx, cy] = flat(see, child);
    p.human(cx, cy + 22, 22, { t, mood: "wow", look: { x: flat(see, [x, 0, 0.4])[0], y: cy - 100 } });
    p.rect(528, 150, 26, 220, { r: 13, color: DIM, width: 3 }); p.rect(531, 367 - 214 * high, 20, 214 * high, { r: 10, fill: YELLOW });
    top(p, "siren", "f′ = f × c : ( c − v )");
    note(p, `${Math.round(f)} Hz`, 505, 400, YELLOW, 34); note(p, "f = 700 Hz", 130, 495, ROSE); note(p, `v = ${Math.round(kmh)} km/h`, 450, 495, MINT);
  }),

  card("two", [40, 240, 10, 160], "Wave_interference", (p, t, cm) => {
    p.clear(NIGHT);
    const d = cm / 100, lambda = 0.8, see = camera(0.35 * Math.sin(0.2 * t), 0.8, { y: 285, size: 92, far: 14 });
    const r = (x, y, side) => Math.hypot(x - side * d / 2, y), height = (x, y) => 0.09 * (Math.cos(TAU * (r(x, y, -1) / lambda - 0.9 * t)) + Math.cos(TAU * (r(x, y, 1) / lambda - 0.9 * t)));
    const X = 2.8, Y = 1.9, nx = 26, ny = 18, xOf = i => -X + 2 * X * i / nx, yOf = j => -Y + 2 * Y * j / ny;
    surface(p, see, nx, ny, (i, j) => [xOf(i), yOf(j), height(xOf(i), yOf(j))], (i, j) => {
      const x = xOf(i + 0.5), y = yOf(j + 0.5), loud = wavePair(r(x, y, -1), r(x, y, 1), lambda);
      return SWELL[Math.round(5 * clamp(loud * 1.4))][Math.round(23 * clamp(0.5 + height(x, y) / 0.36))];
    });
    for (let m = 0; m < d / lambda - 0.5; m++) for (const side of [-1, 1]) { // quiet lines: the two paths differ by a half wave, 3/2, 5/2 ...
      const a = (m + 0.5) * lambda / 2, b = Math.sqrt((d / 2) ** 2 - a * a), points = [];
      for (let w = -3; w <= 3; w += 0.15) { const x = side * a * Math.cosh(w), y = b * Math.sinh(w); if (Math.abs(x) <= X && Math.abs(y) <= Y) points.push([x, y, 0.06]); }
      if (points.length > 1) path(p, see, points, { color: ROSE, width: 3, dash: [9, 9] });
    }
    const [x, y] = flat(see, [0, 0.1, 0]), dip = 0.14 * Math.sin(TAU * 0.9 * t);
    p.human(x, y + 12, 20, { t, mood: "happy" });
    for (const side of [-1, 1]) { const tip = flat(see, [side * d / 2, 0, dip + 0.1]); p.line(x + side * 20, y - 14, ...tip, { color: CLAY, width: 6 }); p.circle(...tip, 10, { fill: ORANGE }); }
    top(p, "two", "Δr = n × λ");
    note(p, `d = ${Math.round(cm)} cm`, 150, 495, AMBER); note(p, "λ = 80 cm", 450, 495, ROSE);
  }),

  card("refract", [0, 80, 1, 50], "Snell%27s_law", (p, t, a) => {
    p.clear(NIGHT);
    const see = camera(0.18 * Math.sin(0.2 * t), 0.2, { y: 258, size: 94, far: 16 }), beta = refracted(a);
    const start = [-1.65 * Math.sin(rad(a)), 0, 1.65 * Math.cos(rad(a))], end = [2.2 * Math.tan(rad(beta)), 0, -2.2], O = [0, 0, 0];
    const water = box([-2.7, -0.7, -2.2], [2.7, 0.7, 0], { fill: "#2f86d6", alpha: 0.13 });
    paint(p, see, water.slice(0, 5));
    seg(p, see, [0, 0, 1.6], [0, 0, -1.9], { color: DIM, width: 3, dash: [8, 9] });
    const gap = 0.42, back = mirrored(a), mirror = [-start[0], 0, start[2]];
    p.at(0, 0, { alpha: clamp(0.18 + back * 2) }, q => seg(q, see, O, mirror, { color: YELLOW, width: 5 }));
    for (const [from, to, speed] of [[start, O, 1], [O, end, 1 / N_WATER]]) { // in water light goes slower, so the dots crowd
      seg(p, see, from, to, { color: "#fff0b0", width: 7 });
      const L = Math.hypot(to[0] - from[0], to[2] - from[2]);
      for (let s = frac(t * 1.4) * gap * speed; s < L; s += gap * speed) dot(p, see, from.map((v, i) => v + (to[i] - v) * s / L), 7, YELLOW);
    }
    paint(p, see, water.slice(5));
    path(p, see, [[-2.7, -0.7, 0], [2.7, -0.7, 0], [2.7, 0.7, 0], [-2.7, 0.7, 0]], { close: true, color: SKY, width: 3 });
    const arc = (r, from, to, color) => path(p, see, Array.from({ length: 13 }, (_, i) => { const q = rad(from + (to - from) * i / 12); return [r * Math.sin(q), 0, r * Math.cos(q)]; }), { color, width: 5 });
    if (a > 1) { arc(0.62, -a, 0, AMBER); arc(0.8, 180 - beta, 180, MINT); }
    top(p, "refract", "sin α = n × sin β");
    note(p, `α = ${Math.round(a)}°`, 470, 150, AMBER, 34); note(p, `β = ${Math.round(beta)}°`, 130, 370, MINT, 34);
    const [x, y] = flat(see, [-2.35, -0.7, 0]), tip = flat(see, start);
    p.human(x, y + 4, 24, { t, mood: "wow", look: { x: 300, y: 300 } });
    p.line(x + 26, y - 45, ...tip, { color: DIM, width: 5 });
    p.at(tip[0], tip[1], { angle: Math.atan2(258 - tip[1], 300 - tip[0]) }, q => { q.rect(-34, -13, 34, 26, { r: 6, fill: "#c9d2ea", color: INK, width: 3 }); q.rect(-4, -17, 10, 34, { r: 4, fill: YELLOW, color: INK, width: 3 }); });
  }),

  card("rainbow", [0.05, 0.98, 0.01, 0.86], "Rainbow", (p, t, b) => {
    p.clear(NIGHT);
    const see = camera(0.14 * Math.sin(0.25 * t), 0.14, { x: 420, y: 196, size: 96, far: 30 });
    const skin = ball([0, 0, 0], 1, { fill: "#6fb6ff", alpha: 0.11 }, 7, 14), near = f => f.at.reduce((s, v) => s + see(v)[2], 0) > 0;
    paint(p, see, skin.filter(f => !near(f)));
    const xz = ([x, z]) => [x, 0, z], eye = dropPath(bowTop(1.331), 1.331), reachEye = (-2.3 - eye.out[1]) / eye.dir[1];
    const at = (o, L) => [o.out[0] + L * o.dir[0], o.out[1] + L * o.dir[1]], [ex, ey] = flat(see, xz(at(eye, reachEye)));
    for (let k = 1; k < 20; k++) { const o = dropPath(k / 20, N_WATER); seg(p, see, xz(o.out), xz(at(o, 1.5)), { color: "#5a6493", width: 2 }); } // many rays crowd at one angle
    const gap = 0.5, from = [-3.4, 0, b];
    seg(p, see, from, xz(dropPath(b, N_WATER).a), { color: WHITE, width: 6 });
    for (const [n, color] of [[1.343, "#b07bff"], [1.337, "#4be08a"], [1.331, "#ff5a5a"]]) {
      const o = dropPath(b, n);
      path(p, see, [xz(o.a), xz(o.back), xz(o.out), xz(at(o, reachEye))], { color, width: 4 });
    }
    const o = dropPath(b, 1.331), way = [from, xz(o.a), xz(o.back), xz(o.out), xz(at(o, reachEye))];
    let next = frac(t * 1.2) * gap, done = 0;
    for (let i = 1; i < way.length; i++) {
      const u = way[i - 1], v = way[i], L = Math.hypot(v[0] - u[0], v[2] - u[2]);
      for (; next < done + L; next += gap) dot(p, see, u.map((c, k) => c + (v[k] - c) * (next - done) / L), 5.5, YELLOW);
      done += L;
    }
    paint(p, see, skin.filter(near));
    path(p, see, Array.from({ length: 48 }, (_, i) => [Math.cos(TAU * i / 48), 0, Math.sin(TAU * i / 48)]), { close: true, color: SKY, width: 3 });
    const [ox, oy] = flat(see, xz(o.out)), angle = rad(bowAngle(b, 1.331));
    p.line(ox, oy, ox - 190, oy, { color: DIM, width: 3, dash: [8, 9] }); // the direction of the sunlight
    p.arc(ox, oy, 74, Math.PI - angle, Math.PI, { color: YELLOW, width: 5 });
    p.human(ex, ey + 60, 20, { t, mood: "wow", look: { x: ox, y: oy } });
    top(p, "rainbow", "θ = 4 × r − 2 × i");
    note(p, `θ = ${Math.round(bowAngle(b, 1.331))}°`, 475, 445, YELLOW, 40);
  }),

  card("balloons", [10, 50, 1, 20], "Coulomb%27s_law", (p, t, cm) => {
    p.clear(NIGHT);
    const r = cm / 100, q = 2e-7, F = coulomb(q, q, r) * 1000, a = 0.25 + cm / 40, Z = 2.05;
    const see = camera(0.4 * Math.sin(0.25 * t), 0.2, { y: 450, size: 92, far: 16 });
    floor(p, see, 0, 2);
    const charges = [[-a, 0, Z], [a, 0, Z]], field = v => charges.reduce((s, c) => { const d = v.map((x, i) => x - c[i]), n = Math.hypot(...d) ** 3 || 1; return s.map((x, i) => x + d[i] / n); }, [0, 0, 0]);
    for (const c of charges) for (let k = 0; k < 10; k++) {
      const q0 = k < 8 ? [Math.cos(TAU * k / 8 + 0.2), 0, Math.sin(TAU * k / 8 + 0.2)] : [0, k === 8 ? 1 : -1, 0];
      let v = c.map((x, i) => x + 0.42 * q0[i]);
      const line = [v];
      for (let s = 0; s < 10; s++) { const e = field(v), n = Math.hypot(...e) || 1; v = v.map((x, i) => x + 0.11 * e[i] / n); line.push(v); }
      path(p, see, line, { color: "#46558f", width: 2.5 });
      dot(p, see, line[Math.round((1 - frac(t * 0.6 + k / 10)) * 10)], 4, SKY); // the field points to a negative charge
    }
    const [x, y] = flat(see, [0, 0, 0]);
    p.human(x, y + 4, 32, { t, up: true, mood: F > 12 ? "wow" : "happy" });
    charges.forEach((c, i) => {
      const side = i ? 1 : -1, [bx, by] = flat(see, c);
      p.line(x + side * 36, y - 84, bx, by + 38, { color: WHITE, width: 2 });
      paint(p, see, ball(c, 0.4, { fill: i ? "#ff5fc4" : "#ff9a3d" }, 6, 12));
      p.text("−", bx, by, 44, { color: WHITE, bold: true });
      p.arrow(bx + side * 40, by, bx + side * (52 + 2.6 * F), by, { color: YELLOW, width: 8 });
    });
    top(p, "balloons", "F = k × q × q : r²");
    note(p, `F = ${Math.round(F)} mN`, 300, 105, YELLOW, 34); note(p, `r = ${Math.round(cm)} cm`, 300, 495, MINT);
  }),

  card("circuit", [5, 45, 1, 15], "Ohm%27s_law", (p, t, R) => {
    p.clear(NIGHT);
    const U = 3, I = amps(U, R), see = camera(0.16 * Math.sin(0.2 * t), 0.55, { y: 315, size: 84, far: 16 }), level = Math.max(1, Math.round(I / 0.05));
    const loop = z => [[-2.5, -1.1, z], [2.5, -1.1, z], [2.5, 1.1, z], [-2.5, 1.1, z], [-2.5, -1.1, z]];
    const along = (pts, u) => { const L = pts.slice(1).map((v, i) => Math.hypot(v[0] - pts[i][0], v[1] - pts[i][1])); let s = frac(u) * L.reduce((a, b) => a + b, 0), i = 0; while (s > L[i] && i < L.length - 1) s -= L[i++]; return pts[i].map((v, k) => v + (pts[i + 1][k] - v) * s / L[i]); };
    const flow = (z, color, r) => { for (let i = 0; i < 18; i++) dot(p, see, along(loop(z), level * t / 48 + i / 18), r, color); };
    path(p, see, loop(2.1), { color: "#3a63b8", width: 22 });
    seg(p, see, [2.5, -0.7, 2.1], [2.5, 0.7, 2.1], { color: NIGHT, width: 26 });
    seg(p, see, [2.5, -0.75, 2.1], [2.5, 0.75, 2.1], { color: "#3a63b8", width: 22 * Math.sqrt(5 / R) });
    flow(2.1, "#c4ecff", 4.5);
    paint(p, see, ball([-2.5, 0, 2.1], 0.42, { fill: "#5b86e0" }));
    const [px, py] = flat(see, [-2.5, 0, 2.1]);
    p.at(px, py, { angle: level * t / 3 }, q => { for (let i = 0; i < 3; i++) q.line(0, 0, 22 * Math.cos(TAU * i / 3), 22 * Math.sin(TAU * i / 3), { color: WHITE, width: 6 }); });
    path(p, see, loop(0), { color: CLAY, width: 8 });
    flow(0, YELLOW, 6.5);
    const [x, y] = flat(see, [0, 0, 0]);
    p.human(x, y + 16, 21, { t, mood: "happy", up: I > 0.3 });
    paint(p, see, [...box([-2.85, -0.6, 0], [-2.15, 0.6, 0.75], { fill: "#e0a100" }), ...box([-2.65, -0.45, 0.75], [-2.35, -0.25, 0.92], { fill: "#c9d2ea" }), ...box([-2.65, 0.25, 0.75], [-2.35, 0.45, 0.92], { fill: "#c9d2ea" })]);
    const glow = clamp(U * I / 1.8), [bx, by] = flat(see, [2.5, 0, 0.55]);
    for (const [size, alpha] of [[58, 0.14], [40, 0.24]]) p.at(bx, by, { alpha }, q => q.circle(0, 0, size * (0.4 + glow), { fill: YELLOW }));
    p.circle(bx, by, 23, { fill: mix("#6b6f85", "#fff3b0", 0.25 + 0.75 * glow), color: WHITE, width: 3 });
    p.line(bx - 9, by + 22, bx + 9, by + 22, { color: "#c9d2ea", width: 12 });
    top(p, "circuit", "U = R × I");
    note(p, "U = 3 V", 100, 400, YELLOW); note(p, `R = ${Math.round(R)} Ω`, 495, 400, AMBER); note(p, `I = ${Math.round(I * 1000)} mA`, 300, 480, SKY, 40);
  }),

  card("magnet", [20, 300, 10, 150], "Faraday%27s_law_of_induction", (p, t, N) => {
    p.clear(NIGHT);
    const period = 2.6, w = TAU / period, at = s => 0.08 * Math.sin(w * s), volts = s => emf(N, at(s), 0.08 * w * Math.cos(w * s));
    const see = camera(0.6 + 0.12 * Math.sin(0.3 * t), 0.24, { x: 250, y: 300, size: 60, far: 18 }), m = at(t) / 0.03, U = volts(t) * 1000;
    const turns = 3 + Math.round(N / 30), hoop = i => { const x = turns < 2 ? 0 : -0.7 + 1.4 * i / (turns - 1); return Array.from({ length: 25 }, (_, k) => [x, Math.cos(TAU * k / 24), Math.sin(TAU * k / 24)]); };
    for (let i = 0; i < turns; i++) path(p, see, hoop(i).slice(0, 13), { color: "#8a4a24", width: 5 }); // the far half of each turn
    seg(p, see, [m, 0, 0], [3.9, 0, 0], { color: DIM, width: 6 });
    paint(p, see, [...box([m - 0.5, -0.28, -0.28], [m, 0.28, 0.28], { fill: "#3d7bff" }), ...box([m, -0.28, -0.28], [m + 0.5, 0.28, 0.28], { fill: "#ff5a5a" })]);
    for (let i = 0; i < turns; i++) path(p, see, hoop(i).slice(12), { color: "#f08a3c", width: 5 });
    const [x, y] = flat(see, [3.9, 0, 0]);
    p.human(x + 22, y + 58, 25, { t, mood: Math.abs(U) > 8 ? "wow" : "happy", look: { x: flat(see, [m, 0, 0])[0], y: 300 } });
    const dial = [110, 190], needle = clamp(U / 40, -1, 1) * 1.15;
    p.arc(...dial, 74, Math.PI * 1.15, Math.PI * 1.85, { color: WHITE, width: 5 });
    p.line(...dial, dial[0] + 68 * Math.sin(needle), dial[1] - 68 * Math.cos(needle), { color: YELLOW, width: 6 }); p.circle(...dial, 10, { fill: YELLOW });
    note(p, `${Math.round(Math.abs(U)) && U < 0 ? "−" : ""}${Math.round(Math.abs(U))} mV`, 110, 228, YELLOW);
    p.line(40, 455, 345, 455, { color: GRID, width: 2 });
    p.path(Array.from({ length: 62 }, (_, i) => [40 + i * 5, 455 - volts(t - period + i * period / 61) * 1000 * 1.25]), { color: MINT, width: 4 });
    p.circle(345, 455 - U * 1.25, 8, { fill: YELLOW });
    top(p, "magnet", "U = N × ΔΦ : Δt");
    note(p, `N = ${Math.round(N)}`, 470, 140, AMBER, 34);
  }),

  card("neon", [0, 5, 1, 1], "Emission_spectrum", (p, t, v) => {
    p.clear(NIGHT);
    const [symbol, nm] = LAMPS[Math.round(v)], color = rgb(nm), { f, eV } = photon(nm), s = t % 2.4, up = s < 1;
    const see = camera(0.35 * t, 0.42, { x: 140, y: 390, size: 58 }), high = 1.35 * eV;
    for (const [z, fill] of [[0, "#3b4a80"], [high, "#6a5aa8"]]) {
      paint(p, see, band(ring(0.01, z, 28), ring(1.5, z, 28), { fill, alpha: 0.6 }));
      path(p, see, ring(1.5, z, 40), { close: true, color: WHITE, width: 2 });
    }
    paint(p, see, ball([0, 0, -0.75], 0.28, { fill: "#ff9a3d" }, 4, 8));
    const z = up ? high : 0; // the electron is on one step or the other, never between
    for (let i = 0; i < 34; i++) { const a = i * 2.39996 + 5 * t, r = 1.15 * Math.sqrt((i + 0.5) / 34); dot(p, see, [r * Math.cos(a), r * Math.sin(a), z + 0.12 + 0.07 * Math.sin(7 * t + i)], 5, "#9fe8ff"); }
    const [x0, y0] = flat(see, [0, 0, high]), [, y1] = flat(see, [0, 0, 0]);
    p.arrow(250, Math.min(y0, y1 - 30), 250, y1, { color: YELLOW, width: 5 });
    const tube = Array.from({ length: 60 }, (_, i) => { const a = TAU * i / 60; return [430 + 5.6 * 16 * Math.sin(a) ** 3, 190 - 5.6 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; });
    for (const [width, alpha] of [[34, 0.2], [20, 0.35], [10, 1]]) p.at(0, 0, { alpha }, q => q.path(tube, { close: true, color, width }));
    p.path(tube, { close: true, color: WHITE, width: 2.5 });
    if (!up) { // one photon: a short wave whose crests are as far apart as the wavelength says
      const u = (s - 1) / 1.4, head = 150 + 300 * u, base = y1 + (390 - y1) * u;
      p.path(Array.from({ length: 50 }, (_, i) => { const d = i * 2.4; return [head - d, base + 20 * Math.sin(TAU * d / (nm / 12)) * Math.sin(Math.PI * i / 49)]; }), { color, width: 6 });
    }
    p.human(490, 478, 27, { t, mood: "wow", look: { x: 430, y: 190 } });
    top(p, "neon", "E = h × f");
    note(p, symbol, 430, 185, WHITE, 52); note(p, `${Math.round(nm)} nm`, 130, 495, color, 34); note(p, `f = ${Math.round(f / 1e12)} THz`, 340, 495, ROSE);
  }),

  card("packet", [30, 120, 5, 60], "Uncertainty_principle", (p, t, w) => {
    p.clear(NIGHT);
    const s0 = w / 100, s = t % 4, mass = 8, sigma = spread(s0, s, mass), x0 = -1 + 0.5 * s, k0 = 7, sp = momentumSpread(s0);
    const turn = 0.18 * Math.sin(0.3 * t), see = camera(turn, 0.3, { y: 175, size: 90, x: 275, far: 16 }), X = 2.7;
    const xs = Array.from({ length: 121 }, (_, i) => -X + 2 * X * i / 120), amp = x => 0.8 * Math.sqrt(gauss(x, x0, sigma)), phase = x => k0 * (x - x0) - 4 * t;
    seg(p, see, [-X, 0, 0], [X, 0, 0], { color: DIM, width: 2 });
    for (const side of [-1, 1]) path(p, see, xs.map(x => [x, 0, side * amp(x)]), { color: "#5566a8", width: 2.5, dash: [6, 8] });
    path(p, see, xs.map(x => [x, amp(x) * Math.sin(phase(x)), amp(x) * Math.cos(phase(x))]), { color: YELLOW, width: 4 });
    const ribbon = (cam, points) => { paint(p, cam, points.slice(1).map((v, i) => ({ at: [[points[i][0], 0, 0], [v[0], 0, 0], [v[0], 0, v[1]], [points[i][0], 0, points[i][1]]], fill: points[0][2] }))); };
    const where = camera(turn, 0.3, { x: 275, y: 335, size: 90, far: 16 }), how = camera(turn, 0.3, { x: 275, y: 470, size: 90, far: 16 });
    ribbon(where, Array.from({ length: 55 }, (_, i) => { const x = -X + i / 10; return [x, 0.75 * gauss(x, x0, sigma), "#3d8bff"]; }));
    ribbon(how, Array.from({ length: 55 }, (_, i) => { const q = -X + i / 10; return [q, 0.75 * gauss(q, 0.4, sp), "#ff5fc4"]; })); // the same for all times: nothing pushes the particle
    const span = (cam, mid, half, color) => { const z = -0.14; seg(p, cam, [mid - half, 0, z], [mid + half, 0, z], { color, width: 7 }); for (const e of [-1, 1]) dot(p, cam, [mid + e * half, 0, z], 7, color); };
    span(where, x0, sigma, SKY); span(how, 0.4, sp, ROSE);
    p.human(548, 505, 21, { t, mood: "wow", look: { x: flat(see, [x0, 0, 0])[0], y: 175 } });
    top(p, "packet", "Δx × Δp ≥ ħ : 2");
    note(p, "Δx", 45, 300, SKY, 34); note(p, "Δp", 45, 435, ROSE, 34);
  }),

  card("tunnel", [100, 700, 20, 300], "Quantum_tunnelling", (p, t, pm) => {
    p.clear(NIGHT);
    const L = pm / 1000, wave = barrier(L), see = camera(0.28 * Math.sin(0.25 * t), 0.3, { y: 250, size: 98, far: 18 }), X = 2.6;
    const now = cis(-5 * t), value = x => mul(wave.psi(x), now);
    floor(p, see, -1.25, 2);
    const xs = [...Array.from({ length: 70 }, (_, i) => -X + X * i / 70), ...Array.from({ length: 15 }, (_, i) => L * i / 14), ...Array.from({ length: 70 }, (_, i) => L + (X - L) * (i + 1) / 70)];
    const screw = (from, to) => { const points = xs.filter(x => x >= from && x <= to).map(x => { const [re, im] = value(x); return [x, 0.42 * im, 0.42 * re]; }); path(p, see, points, { color: YELLOW, width: 4.5 }); };
    seg(p, see, [-X, 0, 0], [X, 0, 0], { color: DIM, width: 2 });
    screw(-X, 0);
    const walls = box([0, -0.75, -1.25], [L, 0.75, 1.15], { fill: "#d0643a", alpha: 0.33, edge: "#ffab57" });
    paint(p, see, walls.slice(0, 2));
    screw(0, L);
    paint(p, see, walls.slice(2));
    screw(L, X);
    for (const x of [-2.2, -1.2, 1.4, 2.3]) { const [re, im] = value(x); dot(p, see, [x, 0.42 * im, 0.42 * re], 6, WHITE); }
    const brick = box([-0.7, -1.6, -1.25], [-0.45, -0.7, 0], { fill: "#b9592b", edge: NIGHT });
    paint(p, see, brick);
    for (const z of [-0.94, -0.62, -0.31]) path(p, see, [[-0.7, -1.6, z], [-0.45, -1.6, z], [-0.45, -0.7, z]], { color: NIGHT, width: 2 });
    const [x, y] = flat(see, [-0.7, -1.4, -1.25]), push = Math.max(0, Math.sin(2.2 * t));
    p.human(x - 34 + 12 * push, y, 24, { t, squash: 1 + 0.12 * push ** 4, mood: "silly" });
    top(p, "tunnel", "T = 1 : cosh² ( κ × L )");
    note(p, `L = ${Math.round(pm)} pm`, 140, 105, AMBER); note(p, `${Math.round(wave.T * 1000)} / 1000`, 455, 105, YELLOW, 36);
  }),

  card("rocket", [0, 95, 1, 80], "Time_dilation", (p, t, percent) => {
    p.clear(NIGHT);
    const beta = percent / 100, g = lorentz(beta), s = t % 6, h = 1.1, c = 0.75, x = beta * c * (s - 3), base = 2.05;
    const see = camera(0.16 * Math.sin(0.2 * t), 0.18, { y: 440, size: 88, far: 22 });
    for (let i = 0; i < 40; i++) p.circle(frac(i * 0.618) * W, 90 + frac(i * 0.414) * 260, 1.5 + (i % 3) / 2, { fill: DIM });
    floor(p, see, 0, 3);
    // in the rocket the light climbs at c / gamma, because part of its speed goes forward
    const zig = u => [beta * c * (u - 3), 0, base + h * tri(u * c / (g * h))];
    const corners = [0, ...Array.from({ length: Math.floor(s * c / (g * h)) }, (_, i) => (i + 1) * g * h / c), s];
    path(p, see, corners.map(zig), { color: "#8a7a30", width: 4, dash: [8, 8] });
    const half = 0.85 / g, fire = (0.5 + 0.15 * Math.sin(20 * t)) / g; // a fast rocket is shorter along its way
    paint(p, see, [...box([x - half, 0.05, base - 0.25], [x + half, 0.45, base + h + 0.25], { fill: "#c9d2ea", alpha: 0.35 }),
      { at: [[x + half, 0.25, base - 0.25], [x + half + 0.9 / g, 0.25, base + h / 2], [x + half, 0.25, base + h + 0.25]], fill: "#ff5a5a" },
      { at: [[x - half, 0.25, base + 0.2], [x - half - fire, 0.25, base + h / 2], [x - half, 0.25, base + h - 0.2]], fill: beta ? "#ffab57" : "#6a7296" }]);
    for (const z of [base, base + h]) seg(p, see, [x - half, 0, z], [x + half, 0, z], { color: WHITE, width: 6 });
    dot(p, see, zig(s), 11, YELLOW);
    for (const z of [0.15, 0.15 + h]) seg(p, see, [0.45, 0, z], [1.05, 0, z], { color: WHITE, width: 6 });
    dot(p, see, [0.75, 0, 0.15 + h * tri(s * c / h)], 11, YELLOW);
    const [cx, cy] = flat(see, [-0.15, 0, 0]);
    p.human(cx, cy + 4, 22, { t, mood: beta > 0.6 ? "wow" : "happy", look: { x: flat(see, zig(s))[0], y: 220 } });
    top(p, "rocket", "t = γ × τ");
    note(p, `t = ${Math.floor(s * 10)} s`, 485, 400, SKY, 34); note(p, `τ = ${Math.floor(s * 10 / g)} s`, 485, 115, ROSE, 34);
    note(p, `${Math.round(percent)} % c`, 110, 115, MINT, 34);
  }),
];
export const drawLight = (p, t, id, v) => {
  const card = CARDS.find(c => c.id === id), [min, max, , start] = card.range;
  card.draw(p, t, Number.isFinite(v) ? clamp(v, min, max) : start);
};

// ---------------------------------------------------------------- words
const C = { gold: "#9a6b00", blue: BLUE, pink: PINK, green: GREEN, orange: ORANGE };
const words = (name, slider, parts, why, real) => ({ name, slider, parts, why, real });
const both = (pl, en) => ({ pl: words(...pl), en: words(...en) });

export const WORDS = {
  water: both(
    ["Jak długa jest fala na wodzie?", "Głębokość wody", [["v", C.blue, "jak szybko biegnie fala"], ["f", C.pink, "ile razy na sekundę tupiesz"], ["λ", C.gold, "od grzbietu do grzbietu"]], "Tupiesz w tym samym rytmie. W płytkiej wodzie głębokość ustala prędkość fali. Głębiej biegnie szybciej. Dlatego grzbiety leżą dalej od siebie.", "Stuknij palcem w wodę w misce. Potem stukaj szybciej."],
    ["How long is a wave on water?", "Depth of the water", [["v", C.blue, "how fast the wave runs"], ["f", C.pink, "how many times a second you stamp"], ["λ", C.gold, "from one crest to the next"]], "You stamp in the same rhythm. In shallow water the depth sets the speed of the wave. Deeper means faster. So the crests lie farther apart.", "Tap the water in a bowl with a finger. Then tap faster."]),
  siren: both(
    ["Dlaczego karetka zmienia głos?", "Szybkość karetki", [["f′", C.gold, "ton, który słyszysz, gdy karetka nadjeżdża"], ["f", C.pink, "ton syreny w karetce"], ["c", C.blue, "prędkość dźwięku"], ["v", C.green, "prędkość karetki"]], "Przed karetką fale się ściskają i słyszysz wyższy ton. Za nią fale się rozciągają i ton jest niższy.", "Posłuchaj z chodnika karetki, która przejeżdża obok."],
    ["Why does an ambulance change its voice?", "Speed of the ambulance", [["f′", C.gold, "the tone you hear while it comes closer"], ["f", C.pink, "the tone of the siren inside"], ["c", C.blue, "the speed of sound"], ["v", C.green, "the speed of the ambulance"]], "In front of the ambulance the waves squeeze, and you hear higher. Behind it they stretch, and the tone is lower.", "Stand on the pavement and listen to an ambulance that drives past."]),
  two: both(
    ["Czy dwie fale mogą zrobić ciszę?", "Odstęp między patykami", [["Δr", C.gold, "o ile dłuższa jest jedna droga od drugiej"], ["n", C.green, "liczba całkowita: zero, jeden, dwa"], ["λ", C.pink, "długość fali"]], "Grzbiet i grzbiet dają większą falę. Grzbiet i dolina się znoszą. Ten wzór pokazuje, gdzie fala jest największa. Przerywane linie pokazują spokój.", "Dotykaj wody w misce dwoma palcami w jednym rytmie."],
    ["Can two waves make calm water?", "Gap between the sticks", [["Δr", C.gold, "how much longer one way is than the other"], ["n", C.green, "a whole number: zero, one, two"], ["λ", C.pink, "the length of the wave"]], "A crest on a crest makes a bigger wave. A crest on a dip cancels it. This formula shows where the wave is biggest. The dashed lines show calm water.", "Touch the water in a bowl with two fingers in one rhythm."]),
  refract: both(
    ["Dlaczego światło skręca w wodzie?", "Kąt latarki", [["α", C.orange, "kąt w powietrzu"], ["n", C.blue, "ile razy wolniej światło idzie w wodzie"], ["β", C.green, "kąt w wodzie"]], "W wodzie światło idzie wolniej. Gdy wpada ukosem, skręca bliżej pionu. Trochę światła odbija się od wody.", "Włóż słomkę do szklanki z wodą. Popatrz z boku."],
    ["Why does light bend in water?", "Angle of the torch", [["α", C.orange, "the angle in the air"], ["n", C.blue, "how many times slower light goes in water"], ["β", C.green, "the angle in the water"]], "Light goes slower in water. When it enters at a slant, it turns towards the vertical. A little light bounces off the water.", "Put a straw into a glass of water. Look from the side."]),
  rainbow: both(
    ["Skąd się bierze tęcza?", "Miejsce, w które trafia promień", [["θ", C.gold, "kąt, pod którym wraca światło"], ["r", C.blue, "kąt promienia w wodzie"], ["i", C.orange, "kąt, pod którym promień wpada"]], "Promień wchodzi do kropli, odbija się i wychodzi. Najwięcej światła wraca blisko 42 stopni. Każdy kolor ma trochę inny kąt.", "Stań tyłem do słońca. Puść mgiełkę z węża ogrodowego."],
    ["Where does a rainbow come from?", "Where the ray hits the drop", [["θ", C.gold, "the angle at which the light comes back"], ["r", C.blue, "the angle of the ray in the water"], ["i", C.orange, "the angle at which the ray enters"]], "The ray enters the drop, bounces and leaves. Most light comes back near 42 degrees. Each colour has a slightly different angle.", "Stand with your back to the sun. Spray mist from a garden hose."]),
  balloons: both(
    ["Dlaczego balony się odpychają?", "Odległość balonów", [["F", C.gold, "siła, która je pcha"], ["k", C.green, "stała liczba przyrody"], ["q", C.pink, "ładunek balonu"], ["r", C.blue, "odległość między balonami"]], "Oba balony mają taki sam ładunek, więc się odpychają. Dwa razy dalej to cztery razy słabsza siła.", "Potrzyj dwa balony o włosy. Zawieś je obok siebie na nitkach."],
    ["Why do balloons push each other?", "Distance of the balloons", [["F", C.gold, "the force that pushes them"], ["k", C.green, "a fixed number of nature"], ["q", C.pink, "the charge of a balloon"], ["r", C.blue, "the distance between the balloons"]], "Both balloons carry the same charge, so they push apart. Twice as far means a four times weaker force.", "Rub two balloons on your hair. Hang them side by side on threads."]),
  circuit: both(
    ["Co płynie w przewodach?", "Opór żarówki", [["U", C.gold, "napięcie: jak mocno bateria pcha"], ["R", C.orange, "opór: jak bardzo droga przeszkadza"], ["I", C.blue, "prąd: ile ładunku płynie"]], "Bateria działa jak pompa, a prąd jak woda w rurze. Węższa rura przepuszcza mniej wody. Większy opór przepuszcza mniej prądu.", "Zbuduj obwód: dwa paluszki, żaróweczka i przewody. Nie łącz biegunów samym drutem. Nigdy gniazdko."],
    ["What flows in the wires?", "Resistance of the bulb", [["U", C.gold, "voltage: how hard the battery pushes"], ["R", C.orange, "resistance: how much the way holds back"], ["I", C.blue, "current: how much charge flows"]], "The battery is like a pump, the current like water. A narrower pipe lets less water through. More resistance lets less current through.", "Build a circuit: two small batteries, a bulb and wires. Never join the ends with wire alone. Never a wall socket."]),
  magnet: both(
    ["Czy magnes umie zrobić prąd?", "Liczba zwojów cewki", [["U", C.gold, "napięcie na końcach cewki"], ["N", C.orange, "ile zwojów ma cewka"], ["ΔΦ", C.blue, "o ile zmienia się magnetyzm w środku"], ["Δt", C.pink, "w jakim czasie"]], "Ruch magnesu zmienia magnetyzm w cewce i powstaje napięcie. Gdy magnes stoi, napięcia nie ma. Więcej zwojów daje większe napięcie.", "Rowerowe dynamo obraca magnes przy cewce i zapala lampkę."],
    ["Can a magnet make electricity?", "Number of turns of the coil", [["U", C.gold, "the voltage at the ends of the coil"], ["N", C.orange, "how many turns the coil has"], ["ΔΦ", C.blue, "how much the magnetism inside changes"], ["Δt", C.pink, "in how much time"]], "A moving magnet changes the magnetism in the coil and makes voltage. A magnet at rest makes none. More turns give more voltage.", "A bicycle dynamo spins a magnet by a coil. The lamp lights."]),
  neon: both(
    ["Dlaczego neon świeci na czerwono?", "Który gaz i który skok?", [["E", C.gold, "energia jednej porcji światła"], ["h", C.green, "stała Plancka, bardzo mała liczba"], ["f", C.pink, "częstotliwość, czyli kolor"]], "Elektron w atomie ma tylko niektóre poziomy energii. Gdy spada niżej, atom wysyła porcję światła. Wysokość stopnia wybiera kolor.", "Poszukaj wieczorem czerwonych świecących napisów na ulicy."],
    ["Why does a neon sign glow red?", "Which gas and which jump?", [["E", C.gold, "the energy of one portion of light"], ["h", C.green, "the Planck constant, a very small number"], ["f", C.pink, "the frequency, that is the colour"]], "An electron in an atom has only some energy levels. When it drops, the atom sends out a portion of light. The height of the step picks the colour.", "In the evening look for red glowing signs in the street."]),
  packet: both(
    ["Czy można wiedzieć wszystko naraz?", "Szerokość paczki na początku", [["Δx", C.blue, "jak bardzo niepewne jest miejsce"], ["Δp", C.pink, "jak bardzo niepewny jest pęd"], ["ħ", C.gold, "bardzo mała stała przyrody"]], "Wąska paczka fal składa się z wielu różnych pędów. Dlatego rozpływa się szybciej. Tak działa sama fala, nie słaby przyrząd.", "Klaśnij, a potem zagwiżdż. Gwizd ma wyraźny ton. Krótkie klaśnięcie go nie ma."],
    ["Can you know everything at once?", "Width of the packet at the start", [["Δx", C.blue, "how unsure the place is"], ["Δp", C.pink, "how unsure the momentum is"], ["ħ", C.gold, "a very small constant of nature"]], "A narrow packet of waves is made of many different momenta. So it spreads faster. This comes from waves, not from a weak tool.", "Clap, then whistle. A whistle has a clear tone. A short clap has none."]),
  tunnel: both(
    ["Czy elektron przejdzie przez ścianę?", "Grubość ściany", [["T", C.gold, "jaka część elektronów przechodzi"], ["cosh²", C.green, "funkcja, która rośnie bardzo szybko"], ["κ", C.pink, "jak szybko fala gaśnie w ścianie"], ["L", C.orange, "grubość ściany"]], "Fala elektronu nie kończy się nagle na ścianie. Słabnie w środku i część wychodzi dalej. Ty nie przejdziesz, bo jesteś o wiele za duży.", "Pamięć w pendrivie zapisuje dane dzięki tunelowaniu elektronów."],
    ["Can an electron pass through a wall?", "Thickness of the wall", [["T", C.gold, "what share of electrons gets through"], ["cosh²", C.green, "a function that grows very fast"], ["κ", C.pink, "how fast the wave fades inside the wall"], ["L", C.orange, "the thickness of the wall"]], "The wave of an electron does not stop sharply at a wall. It fades inside, and a part comes out. You cannot pass, because you are far too big.", "A USB stick stores your files with the help of tunnelling electrons."]),
  rocket: both(
    ["Czy czas w rakiecie płynie wolniej?", "Prędkość rakiety", [["t", C.blue, "czas na twoim zegarze"], ["γ", C.orange, "ile razy wolniej tyka zegar rakiety"], ["τ", C.pink, "czas na zegarze w rakiecie"]], "Światło w zegarze rakiety ma dłuższą drogę na ukos. Jego prędkość się nie zmienia. Dlatego ten zegar tyka dla ciebie wolniej.", "Nawigacja w telefonie korzysta z satelitów, których zegary to uwzględniają."],
    ["Does time run slower in a rocket?", "Speed of the rocket", [["t", C.blue, "the time on your clock"], ["γ", C.orange, "how many times slower the rocket clock ticks"], ["τ", C.pink, "the time on the clock in the rocket"]], "The light in the rocket clock takes a longer slanted way. Its speed does not change. So for you that clock ticks slower.", "Phone navigation uses satellites whose clocks take this into account."]),
};
export const AGES = { water: "7+", siren: "7+", two: "9+", refract: "9+", rainbow: "9+", balloons: "7+", circuit: "9+", magnet: "9+", neon: "9+", packet: "12+", tunnel: "12+", rocket: "12+" };
