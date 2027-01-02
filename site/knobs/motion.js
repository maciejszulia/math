// "Motion, forces and heat": twelve moving cards in 3D, each with one slider and one formula of coloured letters.
// Every picture is counted from the time t and the slider value v, so the same t and v give the same picture.
// The words on the pictures are only letters, numbers and units, so one picture serves both languages.
import { INK, WHITE, BLUE, ORANGE, GREEN, PINK, YELLOW, CLAY, ME, clamp, mix, shade, tint } from "../kit.js";
import { band, camera, paint, ring } from "./space.js";

// ---------------------------------------------------------------- physics

export const EARTH = 9.81, MOON = 1.62, WATER = 1000, HEAT_OF_WATER = 4186, POWER = 10000, RETURN = 40; // SI units; the boiler is an example
export const fall = (g, t) => ({ v: g * t, h: g * t * t / 2 });
export const toss = (v, degrees, g = EARTH) => { const a = degrees * Math.PI / 180; return { far: v * v * Math.sin(2 * a) / g, high: (v * Math.sin(a)) ** 2 / (2 * g), time: 2 * v * Math.sin(a) / g }; };
export const slide = (v, mu, g = EARTH) => ({ far: v * v / (2 * mu * g), time: v / (mu * g) });
export const SHIP = 100, JET = 20; // kg and m/s
export const boost = (n, m, ship = SHIP, u = JET) => { let V = 0; for (let k = 0; k < n; k++) V += u * m / (ship - k * m); return V; }; // n throws of m kilograms back
export const turn = (m1, r1, m2, r2) => m2 * r2 - m1 * r1; // above zero the right side goes down
export const period = (l, g = EARTH) => 2 * Math.PI * Math.sqrt(l / g);

// The roller coaster: a symmetric track without friction, from the height h on the left to the height h on the right.
export const track = (x, h) => Math.abs(x) >= 2.5 ? h * ((Math.abs(x) - 2.5) / 3.5) ** 2 : h * 0.3 * (1 - Math.cos(2 * Math.PI * x / 2.5));
export const speed = (drop, g = EARTH) => Math.sqrt(2 * g * Math.max(0, drop));
export function ride(h, t) { // the place of the cart: it goes to the right end and back
  const n = 160, dx = 12 / n, times = [0];
  for (let i = 0; i < n; i++) { const x = -6 + (i + 0.5) * dx, a = track(x - dx / 2, h), b = track(x + dx / 2, h); times.push(times[i] + Math.hypot(dx, b - a) / speed(h - track(x, h))); }
  const way = times[n], u = (t % (2 * way) + 2 * way) % (2 * way), s = u > way ? 2 * way - u : u;
  let i = 1; while (i < n && times[i] < s) i++;
  const x = -6 + (i - 1 + clamp((s - times[i - 1]) / (times[i] - times[i - 1]))) * dx, z = track(x, h);
  return { x, z, v: speed(h - z), back: u > way, way };
}

export const under = density => Math.min(1, density); // the share of a floating cube under water; density in kg per litre
export const lift = volume => WATER * volume * EARTH; // newtons, volume in cubic metres
export function cube(density, t, surface = 1.6) { // a cube of side 1 m let go above the water: height of its bottom and of its part under water
  let z = surface + 0.4, w = 0;
  for (let s = 0; s < t; s += 0.01) {
    w += (EARTH * (clamp(surface - z) / density - 1) - 3 * w * (z < surface ? 1 : 0)) * 0.01; // ponytail: the water level stays, drag is a simple brake
    z += w * 0.01;
    if (z < 0) [z, w] = [0, 0];
  }
  return { z, wet: clamp(surface - z) };
}

export const press = (force, ratio, push) => ({ force: force * ratio, rise: push / ratio });
export const warming = (flow, power = POWER) => power / (flow * HEAT_OF_WATER); // how many degrees each kilogram of water takes away
export const molecules = celsius => Math.sqrt(3 * 8.314 * (celsius + 273.15) / 0.028); // mean square speed of nitrogen, m/s
export const swingSize = (ratio, push = 0.08, brake = 0.12) => push / Math.hypot(1 - ratio * ratio, brake * ratio); // radians
export function swing(ratio, t, length = 2.2) { // the swing starts still and is pushed with ratio times its own rhythm
  const w = Math.sqrt(EARTH / length), dt = 0.02;
  let a = 0, s = 0;
  for (let u = 0; u < t; u += dt) { s += (w * w * (0.08 * Math.sin(ratio * w * u) - a) - 0.12 * w * s) * dt; a += s * dt; }
  return a;
}

// ---------------------------------------------------------------- drawing

const NIGHT = "#131a33", SKY = "#e8f3ff", PURPLE = "#8a63d2", GOLD = "#9a6b00";
export const num = (x, digits = 1) => x.toFixed(digits).replace(".", ",");
export const loop = (t, long) => (t % long + long) % long;
const dot = (see, v) => see(v).slice(0, 2);
const sway = (t, much = 0.22) => much * Math.sin(0.25 * t);

export function formula(p, parts, dark = false) { // [[letters, colour], ...] on top of the picture
  const size = 40, wide = w => w.length * size * 0.56, gap = 14;
  let x = 300 - parts.reduce((s, [w]) => s + wide(w) + gap, -gap) / 2;
  for (const [w, color = INK] of parts) { p.text(w, x + wide(w) / 2, 42, size, { color: dark ? (color === INK ? WHITE : tint(color, 0.5)) : color, bold: true }); x += wide(w) + gap; }
}
export const say = (p, s, x, y, color = INK, size = 28, o = {}) => p.text(s, x, y, size, { color, bold: true, ...o });

// Solids. Every face is listed anticlockwise as seen from outside, so the faces turned away can be left out.
const move = (faces, [x, y, z]) => faces.map(f => ({ ...f, at: f.at.map(([a, b, c]) => [a + x, b + y, c + z]) }));
function box(x0, x1, y0, y1, z0, z1, fill, more) {
  const P = (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? z1 : z0];
  return [[P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], [P(0, 1, 0), P(0, 1, 1), P(1, 1, 1), P(1, 1, 0)], [P(0, 0, 0), P(0, 0, 1), P(0, 1, 1), P(0, 1, 0)],
    [P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)], [P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)], [P(0, 0, 0), P(0, 1, 0), P(1, 1, 0), P(1, 0, 0)]].map(at => ({ at, fill, ...more }));
}
const tube = (r0, r1, z0, z1, fill, n = 20, more) => [...band(ring(r0, z0, n), ring(r1, z1, n), { fill, ...more }), { at: ring(r1, z1, n), fill, ...more }];
export function ball(r, fill) {
  const at = (i, j) => { const q = Math.PI * i / 6, a = Math.PI * j / 6; return [r * Math.sin(q) * Math.cos(a), r * Math.sin(q) * Math.sin(a), r * Math.cos(q)]; };
  const faces = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) faces.push({ at: i === 5 ? [at(i, j + 1), at(i, j), at(i + 1, j)] : [at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), ...i ? [at(i, j)] : []], fill });
  return faces;
}
const front = (see, f) => { const q = f.at.map(see); return q.reduce((s, [x, y], i) => { const [u, w] = q[(i + 1) % q.length]; return s + x * w - u * y; }, 0) < 0; };
export const solid = (p, see, faces) => paint(p, see, faces.filter(f => front(see, f)));
const glass = (p, see, faces, near) => paint(p, see, faces.filter(f => front(see, f) === near));

function human(p, see, at, tall, size, o) { // a human who is `tall` metres high and stands at the point `at`
  const [x, y, , k] = see(at), r = tall * size * k / 4;
  p.human(x, y, r, o);
  return { x, y, r };
}
const SUIT = { ...ME, shirt: "#dfe6f2" }, TALL = { ...ME, shirt: BLUE, style: "bun" }, FRIEND = { ...ME, shirt: GREEN, style: "long", hair: "#1d1410" };
const helmet = (p, { x, y, r }) => p.circle(x, y - 3 * r, 1.35 * r, { color: "#cfe4ff", width: 3 });

const CARD = (id, range, source, draw) => ({ id, range, source: "https://" + source, draw });

export const CARDS = [
  CARD("fall", [1, 3, 0.1, 1.4], "nssdc.gsfc.nasa.gov/planetary/lunar/apollo_15_feather_drop.html", (p, t, T) => {
    p.clear(NIGHT);
    const { h } = fall(MOON, T), stand = Math.max(0, h - 1.1), size = Math.min(100, 300 / (stand + 2.2)), see = camera(sway(t), 0.28, { size, y: 400, far: 30 });
    for (let i = 0; i < 30; i++) p.circle((i * 223 + 37) % 600, (i * 137 + 71) % 330 + 60, 1.5, { fill: "#8f9bd0" });
    p.circle(525, 135, 34, { fill: "#3f7fe0" }); p.circle(515, 125, 12, { fill: "#57b884" }); p.circle(538, 147, 9, { fill: "#57b884" });
    solid(p, see, box(-4.6, 4.6, -1.5, 1.5, -0.5, 0, "#a7abb8"));
    for (const [x, y, r] of [[-3, -0.4, 0.6], [3, 0.6, 0.8], [1.9, -1, 0.35]]) p.path(ring(r, 0, 20).map(([a, b]) => dot(see, [x + a, y + b, 0])), { close: true, fill: "#8b8f9e" });
    if (stand) solid(p, see, box(-2, -0.6, -0.4, 0.4, 0, stand, "#c9a227"));
    const who = human(p, see, [-1.3, 0, stand], 1.5, size, { t, me: SUIT, mood: "wow" });
    helmet(p, who);
    const s = clamp(loop(t, T + 1.5) - 0.5, 0, T), { v, h: down } = fall(MOON, s), z = h - down;
    p.line(who.x + who.r, who.y - 1.9 * who.r, ...dot(see, [0.1, 0, h]), { color: "#dfe6f2", width: 0.34 * who.r });
    for (let u = 0.5; u < s; u += 0.5) for (const x of [0.2, 1.5]) p.circle(...dot(see, [x, 0, h - fall(MOON, u).h]), 4, { fill: "#6d77a8" });
    const big = Math.min(1.7, size / 55); // the hammer and the feather grow with the scene
    p.at(...dot(see, [0.2, 0, z]), { scale: big }, q => { q.line(0, 12, 0, -14, { color: CLAY, width: 7 }); q.rect(-16, -24, 32, 14, { r: 3, fill: "#cfd5df" }); });
    p.at(...dot(see, [1.5, 0, z]), { scale: big }, q => { q.ellipse(0, -8, 9, 24, { angle: 0.5, fill: WHITE }); q.line(-14, 18, 10, -26, { color: "#8f9bd0", width: 3 }); });
    const [ax, ay] = dot(see, [2.4, 0, z]); if (v > 0.15) p.arrow(ax, ay - 10, ax, ay - 10 + v * 16, { color: YELLOW, width: 7 });
    formula(p, [["v", GOLD], ["="], ["g", BLUE], ["×"], ["t", PINK]], true);
    say(p, `v = ${num(MOON, 2)} × ${num(s)} = ${num(v)} m/s`, 300, 492, WHITE, 28, { halo: NIGHT });
  }),

  CARD("throw", [15, 75, 1, 45], "en.wikipedia.org/wiki/Projectile_motion", (p, t, deg) => {
    p.clear(SKY);
    const size = 56, see = camera(sway(t, 0.16), 0.3, { size, y: 400, far: 30 }), V = 9, x0 = -4.2, z0 = 0.95, { far, time } = toss(V, deg);
    const at = (d, u) => { const a = d * Math.PI / 180; return [x0 + V * Math.cos(a) * u, 0, z0 + V * Math.sin(a) * u - EARTH * u * u / 2]; };
    const path = d => Array.from({ length: 33 }, (_, i) => dot(see, at(d, toss(V, d).time * i / 32)));
    solid(p, see, box(-5, 5, -1.2, 1.2, -0.4, 0, "#5fae5a"));
    for (const d of [15, 30, 45, 60, 75]) p.path(path(d), { color: "#c3d2e6", width: 2 });
    for (const [x, y] of path(deg)) p.circle(x, y, 3.5, { fill: ORANGE });
    const flag = x0 + toss(V, 45).far; p.line(...dot(see, [flag, 0.6, 0]), ...dot(see, [flag, 0.6, 1.5]), { color: INK, width: 3 });
    p.path([[flag, 0.6, 1.5], [flag + 0.55, 0.6, 1.3], [flag, 0.6, 1.1]].map(v => dot(see, v)), { fill: PINK });
    const s = Math.min(loop(t, time + 1), time), got = s >= time;
    human(p, see, [x0 - 0.25, 0, 0], 1.3, size, { t, up: s < 0.2, mood: "happy" });
    human(p, see, [x0 + far + 0.25, 0, 0], 1.3, size, { t, up: true, mood: got ? "wow" : "happy", me: FRIEND, look: { x: dot(see, at(deg, s))[0], y: dot(see, at(deg, s))[1] } });
    solid(p, see, move(ball(0.2, YELLOW), at(deg, s)));
    formula(p, [["d", GOLD], ["="], ["v²", BLUE], ["×"], ["sin 2α", PINK], [":"], ["g", GREEN]]);
    say(p, `α = ${num(deg, 0)}°`, 170, 485, PINK, 34); say(p, `d = ${num(far)} m`, 430, 485, GOLD, 34);
  }),

  CARD("push", [0.03, 0.5, 0.01, 0.05], "en.wikipedia.org/wiki/Friction", (p, t, mu) => {
    p.clear(SKY);
    const size = 60, see = camera(sway(t, 0.14), 0.5, { size, y: 370, far: 30 }), V = 2, hand = 0.8, x0 = -4.1, { far, time } = slide(V, mu);
    const rough = clamp((mu - 0.03) / 0.47), ground = mix("#bfe6ff", "#c08457", rough);
    solid(p, see, box(-4.9, 4.9, 1, 3.4, -0.35, -0.01, "#f4f9ff"));
    for (const [x, tall] of [[-3.6, 1.5], [-1.4, 2.1], [1.6, 1.7], [3.7, 2.3]]) solid(p, see, move([...tube(0.12, 0.12, 0, 0.5, CLAY, 8), ...tube(0.7, 0.02, 0.4, tall, "#2f8f6b", 10)], [x, 2.6, 0]));
    solid(p, see, box(-4.9, 4.9, -1, 1, -0.35, 0, ground));
    const s = Math.min(loop(t, hand + time + 1.6), hand + time), glide = Math.max(0, s - hand);
    const x = s < hand ? x0 + V * s * s / (2 * hand) : x0 + V * hand / 2 + V * glide - mu * EARTH * glide * glide / 2;
    const start = x0 + V * hand / 2, moving = s < hand + time;
    for (let m = 0; m <= 7; m++) { p.line(...dot(see, [start + m, -1, 0]), ...dot(see, [start + m, -0.7, 0]), { color: INK, width: 3 }); if (m) say(p, String(m), ...dot(see, [start + m, -1.45, 0]), INK, 22); }
    human(p, see, [Math.min(x, start) - 0.75, 0, 0], 1.3, size, { t, mood: moving ? "happy" : "wow", up: glide > 0.2 });
    solid(p, see, box(x - 0.4, x + 0.4, -0.35, 0.35, 0, 0.7, ORANGE, { edge: shade(ORANGE, 0.4) }));
    if (glide > 0 && moving) { const [ax, ay] = dot(see, [x, -0.4, 0.95]); p.arrow(ax, ay - 12, ax - 30 - 120 * mu, ay - 12, { color: PINK, width: 8 }); }
    formula(p, [["s", GOLD], ["="], ["v²", BLUE], [":"], ["(2 ×"], ["μ", PINK], ["×"], ["g", GREEN], [")"]]);
    say(p, `μ = ${num(mu, 2)}`, 170, 478, PINK, 34); say(p, `s = ${num(far)} m`, 430, 478, GOLD, 34);
    say(p, "v = 2 m/s", 300, 100, BLUE);
  }),

  CARD("rocket", [1, 10, 0.5, 5], "en.wikipedia.org/wiki/Rocket", (p, t, m) => {
    p.clear(NIGHT);
    const size = 74, see = camera(sway(t, 0.3), 0.28, { size, x: 330, y: 300 }), beat = 0.9, shots = 7, s = loop(t, beat * shots + 1);
    const thrown = u => Math.min(shots, Math.max(0, Math.floor(u / beat)));
    const way = u => { let d = 0; for (let k = 1; k <= thrown(u); k++) d += boost(k, m) * ((k === shots ? u : Math.min(u, (k + 1) * beat)) - k * beat); return d; };
    for (let i = 0; i < 40; i++) p.circle(loop((i * 233 + 41) % 640 - 9 * way(s), 640) - 20, (i * 127 + 83) % 420 + 70, 1.5 + i % 3 / 2, { fill: "#aeb9e8" });
    const along = faces => faces.map(f => ({ ...f, at: f.at.map(([a, b, c]) => [c, a, b]) })); // the tube lies down along x
    const n = thrown(s);
    for (let k = 1; k <= n; k++) { // every packet keeps its own speed, and the rocket runs away from it
      const x = -1.2 + (boost(k, m) - JET) * (s - k * beat) - (way(s) - way(k * beat)), [px, py] = dot(see, [x / 5 - 0.9, 0, 0]);
      if (px > -40) p.blob(px, py, 8 + 2.2 * m, { fill: ORANGE, t: t + k, feet: false, mood: "silly" });
    }
    const fin = (dy, dz) => ({ at: [[-0.9, 0, 0], [-1.5, dy, dz], [-0.4, dy * 0.55, dz * 0.55]], fill: PINK });
    paint(p, see, [fin(0, 1.3), fin(0, -1.3), fin(1.3, 0)]);
    solid(p, see, [...along(tube(0.4, 0.62, -1.25, -0.9, "#8f9bd0", 20)), ...along(tube(0.62, 0.62, -0.9, 1, "#eef1f8", 20)), ...along(tube(0.62, 0.03, 1, 2, PINK, 20))]);
    paint(p, see, [fin(-1.3, 0)]);
    const [wx, wy] = dot(see, [0.3, -0.65, 0]); p.circle(wx, wy, 20, { fill: "#7fc8ff", color: "#33406b", width: 5 });
    const who = human(p, see, [0, 0, 0.6], 1.25, size, { t, me: SUIT, mood: n ? "wow" : "happy", up: s % beat < 0.3 });
    helmet(p, who);
    formula(p, [["V", GOLD], ["="], ["u", BLUE], ["×"], ["m", PINK], [":"], ["M", GREEN]], true);
    say(p, `m = ${num(m)} kg`, 110, 478, tint(PINK, 0.5)); say(p, `n = ${n}`, 280, 478, WHITE); say(p, `V = ${num(boost(n, m))} m/s`, 465, 478, YELLOW);
    say(p, "u = 20 m/s     M = 100 kg", 300, 90, "#aeb9e8", 22);
  }),

  CARD("lever", [0.5, 3, 0.1, 1], "en.wikipedia.org/wiki/Lever", (p, t, r2) => {
    p.clear(SKY);
    const size = 80, see = camera(sway(t, 0.16), 0.3, { size, y: 405, far: 30 }), pivot = 0.75, long = 3.3, m1 = 60, m2 = 30, r1 = 1;
    const d = turn(m1, r1, m2, r2), balance = Math.abs(d) < 0.5, most = Math.asin(pivot / long);
    const s = Math.max(0, loop(t, 5) - 0.8), a = balance ? 0 : Math.sign(d) * Math.min(most, Math.abs(d) * EARTH / (m1 * r1 ** 2 + m2 * r2 ** 2) * s * s / 2);
    const tip = (x, z) => [x * Math.cos(a) + z * Math.sin(a), 0, pivot - x * Math.sin(a) + z * Math.cos(a)];
    solid(p, see, box(-4.2, 4.2, -1, 1, -0.4, 0, "#5fae5a"));
    solid(p, see, tube(0.6, 0.03, 0, pivot - 0.06, PINK, 4));
    const seat = (x, tall, o) => { const [px, , pz] = tip(x, 0.08); return human(p, see, [px, 0.2, pz - tall * 0.2], tall, size, o); };
    seat(-r1, 1.8, { t, me: TALL, mood: d > 0.5 ? "wow" : "happy" });
    seat(r2, 1.3, { t, mood: d < -0.5 ? "silly" : "happy", up: balance });
    solid(p, see, box(-long, long, -0.25, 0.25, -0.06, 0.08, "#c98a4b", { edge: shade(CLAY, 0.3) }).map(f => ({ ...f, at: f.at.map(([x, y, z]) => { const q = tip(x, z); return [q[0], y, q[2]]; }) })));
    for (const x of [-3, -2, -1, 1, 2, 3]) p.circle(...dot(see, tip(x, 0.02).map((v, i) => i === 1 ? -0.26 : v)), 4, { fill: WHITE });
    formula(p, [["m₁", BLUE], ["×"], ["r₁", PINK], ["="], ["m₂", ORANGE], ["×"], ["r₂", GREEN]]);
    say(p, `${m1} × ${num(r1)} = ${num(m1 * r1, 0)}`, 145, 480, BLUE); say(p, balance ? "=" : d > 0 ? "<" : ">", 300, 480, INK, 44); say(p, `${m2} × ${num(r2)} = ${num(m2 * r2, 0)}`, 455, 480, shade(ORANGE, 0.2));
  }),

  CARD("pendulum", [0.25, 4, 0.05, 1], "en.wikipedia.org/wiki/Pendulum", (p, t, l) => {
    p.clear(SKY);
    const size = 72, see = camera(sway(t, 0.35), 0.28, { size, y: 425, far: 30 }), top = 4.6, T = period(l);
    const a = 0.3 * Math.cos(2 * Math.PI * t / T), end = [l * Math.sin(a), 0, top - l * Math.cos(a)];
    solid(p, see, box(-3.6, 3.4, -1.1, 1.1, -0.35, 0, "#b9c4d6"));
    for (const x of [-1.8, 1.8]) solid(p, see, box(x - 0.1, x + 0.1, -0.1, 0.1, 0, top, CLAY));
    solid(p, see, box(-2, 2, -0.12, 0.12, top, top + 0.2, CLAY));
    p.path(Array.from({ length: 21 }, (_, i) => { const q = -0.3 + 0.03 * i; return dot(see, [l * Math.sin(q), 0, top - l * Math.cos(q)]); }), { color: "#7c86ab", width: 3, dash: [4, 8] });
    p.line(...dot(see, [0, 0, top]), ...dot(see, end), { color: INK, width: 3 });
    solid(p, see, move(ball(0.24, ORANGE), end));
    const [bx, by] = dot(see, end); p.face(bx, by, 17, { t, mood: Math.abs(a) < 0.15 ? "wow" : "happy" });
    const who = human(p, see, [-2.8, -0.3, 0], 1.3, size, { t, look: { x: bx, y: by } });
    const cy = who.y - 5.4 * who.r; p.circle(who.x, cy, 27, { fill: WHITE, color: INK, width: 4 }); // the stopwatch: one turn for one swing there and back
    const hand = 2 * Math.PI * t / T - Math.PI / 2; p.line(who.x, cy, who.x + 21 * Math.cos(hand), cy + 21 * Math.sin(hand), { color: PINK, width: 4 });
    formula(p, [["T", GOLD], ["="], ["2π", PURPLE], ["×"], ["√("], ["l", PINK], [":"], ["g", BLUE], [")"]]);
    say(p, `l = ${num(l, 2)} m`, 170, 492, PINK, 30); say(p, `T = ${num(T)} s`, 430, 492, GOLD, 30);
  }),

  CARD("coaster", [2, 8, 0.5, 5], "en.wikipedia.org/wiki/Roller_coaster", (p, t, h) => {
    p.clear(SKY);
    const size = Math.min(44, 250 / h), see = camera(sway(t, 0.3), 0.3, { size, y: 400, far: 40 }), car = ride(h, t), xs = Array.from({ length: 61 }, (_, i) => -6 + i / 5);
    solid(p, see, box(-6.5, 6.5, -1.2, 1.2, -0.5, 0, "#5fae5a"));
    for (let x = -6; x <= 6; x += 1) for (const y of [0.4, -0.4]) p.line(...dot(see, [x, y, 0]), ...dot(see, [x, y, track(x, h)]), { color: "#9aa6bd", width: 3 });
    const rail = y => p.path(xs.map(x => dot(see, [x, y, track(x, h)])), { color: PINK, width: 5 });
    rail(0.4);
    p.line(...dot(see, [-6, 0.4, h]), ...dot(see, [6, 0.4, h]), { color: "#7c86ab", width: 2, dash: [6, 8] }); // no higher than the start
    const lean = Math.atan((track(car.x + 0.05, h) - track(car.x - 0.05, h)) / 0.1), tip = (x, z) => [car.x + x * Math.cos(lean) - z * Math.sin(lean), car.z + x * Math.sin(lean) + z * Math.cos(lean)];
    const [hx, hz] = tip(0, 0.2);
    human(p, see, [hx, 0, hz], 1.5, size, { t, mood: car.v > 7 ? "wow" : "happy", up: car.v > 7 });
    solid(p, see, box(-0.6, 0.6, -0.5, 0.5, 0.1, 0.65, ORANGE, { edge: shade(ORANGE, 0.4) }).map(f => ({ ...f, at: f.at.map(([x, y, z]) => { const [u, w] = tip(x, z); return [u, y, w]; }) })));
    rail(-0.4);
    formula(p, [["v", GOLD], ["="], ["√(2 ×"], ["g", BLUE], ["×"], ["h", PINK], [")"]]);
    const share = (h - car.z) / h; // what was height is motion now; together always the same
    p.rect(100, 433, 400, 24, { r: 8, fill: PINK });
    if (share > 0.01) p.rect(500 - 400 * share, 433, 400 * share, 24, { r: 8, fill: BLUE });
    say(p, `h = ${num(h - car.z)} m`, 170, 492, PINK); say(p, `v = ${num(car.v)} m/s`, 430, 492, BLUE);
    say(p, "m×g×h", 52, 445, PINK, 22); say(p, "½mv²", 548, 445, BLUE, 22);
  }),

  CARD("float", [0.1, 1.5, 0.05, 0.6], "en.wikipedia.org/wiki/Buoyancy", (p, t, density) => {
    p.clear(SKY);
    const size = 94, see = camera(sway(t, 0.3), 0.36, { size, x: 262, y: 425, far: 30 }), { z, wet } = cube(density, loop(t, 8));
    solid(p, see, box(-2, 2, -1.1, 1.1, -0.3, 0, "#b9c4d6"));
    const tank = box(-1.6, 1.6, -0.8, 0.8, 0, 2.3, "#cfe8ff", { alpha: 0.25, edge: "#5a7fae" }), water = box(-1.6, 1.6, -0.8, 0.8, 0, 1.6, "#3f8fe0", { alpha: 0.3 });
    glass(p, see, tank, false); glass(p, see, water, false);
    solid(p, see, box(-0.5, 0.5, -0.5, 0.5, z, z + 1, mix(YELLOW, "#6b4a2b", clamp((density - 0.1) / 1.4)), { edge: INK }));
    const [cx, cy] = dot(see, [0, -0.5, z + 0.5]); p.face(cx, cy, 26, { t, mood: density > 1 ? "wow" : "happy" });
    glass(p, see, water, true); glass(p, see, tank, true);
    const [ux, uy] = dot(see, [-0.85, -0.8, z + 0.5]), [dx, dy] = dot(see, [0.85, -0.8, z + 0.5]);
    if (wet > 0.02) p.arrow(ux, uy + 20, ux, uy + 20 - 60 * wet, { color: BLUE, width: 9 });
    p.arrow(dx, dy - 20, dx, dy - 20 + 60 * density, { color: ORANGE, width: 9 });
    human(p, see, [2.6, -0.3, 0], 1.35, size, { t, look: { x: cx, y: cy }, mood: wet > 0.1 ? "wow" : "happy" });
    formula(p, [["F", GOLD], ["="], ["ρ", BLUE], ["×"], ["V", PINK], ["×"], ["g", GREEN]]);
    say(p, `V = ${num(wet, 2)} m³`, 165, 484, PINK); say(p, `F = ${num(lift(wet) / 1000)} kN`, 415, 484, GOLD);
    say(p, `${num(density, 2)} kg/l`, 300, 95, shade(ORANGE, 0.2));
  }),

  CARD("press", [1, 10, 1, 4], "en.wikipedia.org/wiki/Hydraulic_press", (p, t, v) => {
    p.clear(SKY);
    const n = Math.round(v), size = 92, see = camera(sway(t, 0.2), 0.36, { size, y: 425, far: 30 }), push = 0.4 - 0.4 * Math.cos(1.6 * t), { force, rise } = press(100, n, push);
    const level = 1.3, small = 0.34, big = small * Math.sqrt(n), left = -1.35, right = 1.3;
    solid(p, see, box(-3.1, 2.9, -1.2, 1.2, -0.3, 0, "#b9c4d6"));
    solid(p, see, box(left, right, -0.15, 0.15, 0, 0.3, "#3f8fe0"));
    for (const [x, r, z] of [[left, small, level - push], [right, big, level + rise]]) {
      solid(p, see, move(tube(r - 0.03, r - 0.03, 0, z, "#3f8fe0", 16), [x, 0, 0]));
      solid(p, see, move(tube(r - 0.02, r - 0.02, z, z + 0.15, "#6b7690", 16), [x, 0, 0]));
      const rim = at_height => p.path(ring(r, at_height, 16).map(([a, b]) => dot(see, [x + a, b, at_height])), { close: true, color: "#5a7fae", width: 2 }); // a glass cylinder
      rim(2.2);
      for (const side of [-r, r]) { const a = sway(t, 0.2), edge = [x + side * Math.cos(a), -side * Math.sin(a)]; p.line(...dot(see, [...edge, z + 0.15]), ...dot(see, [...edge, 2.2]), { color: "#5a7fae", width: 2 }); }
    }
    const top = level - push + 0.15, [ax, ay] = dot(see, [left, 0, top]), [bx, by] = dot(see, [left, 0, top + 0.65]);
    p.line(ax, ay, bx, by, { color: "#6b7690", width: 9 }); p.line(bx - 45, by, bx + 12, by, { color: INK, width: 9 });
    solid(p, see, box(-2.85, -1.95, -0.4, 0.4, 0, 0.85, CLAY));
    human(p, see, [-2.35, 0, 0.85], 1.25, size, { t, mood: "happy", up: push < 0.4 });
    const wide = Math.min(n, 4), weights = [];
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / wide), in_row = Math.min(wide, n - row * wide), x = right + (i % wide - (in_row - 1) / 2) * 0.36, z = level + rise + 0.16 + row * 0.33;
      weights.push(...box(x - 0.16, x + 0.16, -0.16, 0.16, z, z + 0.3, ORANGE, { edge: shade(ORANGE, 0.4) }));
    }
    solid(p, see, weights);
    p.arrow(ax - 62, ay - 30, ax - 62, ay + 20, { color: PINK, width: 7 });
    const [ux, uy] = dot(see, [right + big + 0.2, 0, level]); p.arrow(ux, uy + 20, ux, uy + 20 - 14 * n - 14, { color: GREEN, width: 9 });
    formula(p, [["F₂", GOLD], ["="], ["F₁", PINK], ["×"], ["S₂", GREEN], [":"], ["S₁", BLUE]]);
    say(p, `100 N → ${num(force, 0)} N`, 300, 100, INK, 32);
    say(p, `${num(push, 2)} m`, 170, 485, PINK); say(p, `${num(rise, 2)} m`, 430, 485, GREEN);
  }),

  CARD("boiler", [0.05, 0.5, 0.01, 0.2], "en.wikipedia.org/wiki/Hydronics", (p, t, flow) => {
    p.clear(SKY);
    const size = 88, see = camera(sway(t, 0.16), 0.3, { size, y: 420, far: 30 }), dT = warming(flow), hot = RETURN + dT;
    const warm = share => mix("#2f6fe0", "#e0392b", share); // 1: water from the boiler, 0: water on its way back
    solid(p, see, box(-3.2, 3.2, -0.9, 0.9, -0.3, 0, "#b9c4d6"));
    // the closed way of the water: boiler, up, across, radiator, down, pump, boiler
    const way = [[-2.4, 1.7, 1], [-2.4, 2.5, 1], [1, 2.5, 1], [1, 1.5, 1], [2.75, 1.5, 0], [2.75, 0.2, 0], [0, 0.2, 0], [-1.8, 0.2, 0], [-2.4, 0.7, 0]];
    const points = way.map(([x, z]) => [x, 0, z]), lengths = way.map(([x, z], i) => { const [u, w] = way[(i + 1) % way.length]; return Math.hypot(u - x, w - z); }), whole = lengths.reduce((a, b) => a + b);
    points.forEach((a, i) => p.line(...dot(see, a), ...dot(see, points[(i + 1) % points.length]), { color: i === way.length - 1 ? warm(0.5) : warm(way[i][2] || (i === 3 ? 0.5 : 0)), width: 18 }));
    solid(p, see, box(-3, -1.8, -0.45, 0.45, 0, 1.7, "#8f9bb3", { edge: INK }));
    const fire = [-2.4, -0.46, 0.45], [fx, fy] = dot(see, fire);
    p.rect(fx - 34, fy - 30, 68, 52, { r: 10, fill: "#2b2320" });
    for (const [dx, tall] of [[-16, 26], [0, 36], [16, 24]]) p.path([[fx + dx - 10, fy + 18], [fx + dx + 3 * Math.sin(9 * t + dx), fy + 18 - tall - 4 * Math.sin(13 * t + dx)], [fx + dx + 10, fy + 18]], { fill: dx ? ORANGE : YELLOW });
    for (let i = 0; i < 6; i++) { const x = 1.25 + i * 0.23; solid(p, see, box(x, x + 0.17, -0.2, 0.2, 0.35, 1.6, warm(1 - i / 5), { edge: shade(warm(1 - i / 5), 0.4) })); }
    for (let i = 0; i < 22; i++) { // drops of water, all with the same speed because nothing leaves the loop
      let s = loop(i * whole / 22 + t * flow * 8, whole), k = 0;
      while (s > lengths[k]) s -= lengths[k++];
      if (k === 3) continue; // inside the radiator
      const a = points[k], b = points[(k + 1) % points.length], u = s / lengths[k];
      p.circle(...dot(see, a.map((x, j) => x + (b[j] - x) * u)), 5, { fill: WHITE });
    }
    const [px, py] = dot(see, [0, 0, 0.2]); p.circle(px, py, 26, { fill: "#dfe6f2", color: INK, width: 4 });
    for (let i = 0; i < 3; i++) { const a = t * flow * 30 + i * 2.094; p.line(px, py, px + 19 * Math.cos(a), py + 19 * Math.sin(a), { color: BLUE, width: 6 }); }
    human(p, see, [-0.9, -0.5, 0.25], 1.3, size, { t, up: true, look: { x: dot(see, [2, 0, 1])[0], y: dot(see, [2, 0, 1])[1] } });
    formula(p, [["Q", GOLD], ["="], ["m", BLUE], ["×"], ["c", GREEN], ["×"], ["ΔT", PINK]]);
    say(p, `${num(hot, 0)} °C`, 240, 168, "#b8261a"); say(p, `${RETURN} °C`, 450, 458, "#1f4fb0");
    say(p, "Q = 10 kW", 120, 492, GOLD); say(p, `m = ${num(flow, 2)} kg/s`, 405, 101, BLUE); say(p, `ΔT = ${num(dT, 0)} °C`, 330, 492, PINK);
  }),

  CARD("gas", [-100, 300, 10, 20], "en.wikipedia.org/wiki/Kinetic_theory_of_gases", (p, t, c) => {
    p.clear(NIGHT);
    const size = 86, see = camera(0.45 * Math.sin(0.2 * t), 0.36, { size, x: 250, y: 390, far: 30 }), half = [1.9, 1.1, 1.4], mid = 1.4, fast = molecules(c);
    const room = box(-half[0], half[0], -half[1], half[1], 0, 2 * mid, "#5a7fd0", { alpha: 0.2, edge: "#7f95d8" });
    glass(p, see, room, false);
    const bounce = (x, a) => { const u = loop(x + a, 4 * a); return u < 2 * a ? u - a : 3 * a - u; }; // a wall sends the particle back
    const colour = mix("#4aa3ff", "#ff6a3d", (c + 100) / 400);
    Array.from({ length: 34 }, (_, i) => {
      const up = 1 - 2 * (i + 0.5) / 34, a = i * 2.39996, s = [0.6, 1, 1.35][i % 3] * fast / 511 * 1.3, side = Math.sqrt(1 - up * up);
      const v = [side * Math.cos(a), side * Math.sin(a), up].map((d, k) => bounce(d * s * t + ((i * [37, 61, 89][k]) % 97 / 97 - 0.5) * 2 * half[k], half[k] - 0.1));
      return [v[0], v[1], v[2] + mid];
    }).map(see).sort((a, b) => a[2] - b[2]).forEach(([x, y, , k], i) => { p.circle(x, y, 10 * k, { fill: colour }); p.circle(x - 3 * k, y - 3 * k, 3 * k, { fill: tint(colour, 0.7) }); if (i === 33) p.face(x, y, 12 * k, { t }); });
    glass(p, see, room.map(f => ({ ...f, alpha: 0.07 })), true);
    const full = (c + 130) / 460;
    p.rect(498, 130, 22, 250, { r: 11, fill: "#eef1f8" }); p.rect(503, 375 - 240 * full, 12, 240 * full + 8, { r: 6, fill: "#e0392b" }); p.circle(509, 392, 22, { fill: "#e0392b" });
    say(p, `${num(c, 0)} °C`, 525, 105, WHITE); say(p, `${num(c + 273.15, 0)} K`, 525, 440, YELLOW);
    p.human(68, 505, 22, { t, mood: c > 150 ? "wow" : "happy", look: { x: 250, y: 260 } });
    formula(p, [["E", GOLD], ["="], ["3 : 2", PURPLE], ["×"], ["k", BLUE], ["×"], ["T", PINK]], true);
    say(p, `≈ ${num(fast, 0)} m/s`, 280, 480, WHITE, 32);
  }),

  CARD("resonance", [0.5, 1.5, 0.05, 1], "en.wikipedia.org/wiki/Resonance", (p, t, ratio) => {
    p.clear(SKY);
    const size = 86, see = camera(sway(t, 0.28), 0.25, { size, y: 385, far: 30 }), top = 3.2, L = 2.2, s = loop(t, 40), w = Math.sqrt(EARTH / L), a = swing(ratio, s);
    solid(p, see, box(-3.4, 3, -1, 1, -0.3, 0, "#5fae5a"));
    const post = (y) => { for (const x of [-0.6, 0.6]) p.line(...dot(see, [x, y, 0]), ...dot(see, [0, y, top]), { color: CLAY, width: 9 }); };
    post(0.7);
    p.line(...dot(see, [0, 0.7, top]), ...dot(see, [0, -0.7, top]), { color: CLAY, width: 11 });
    const seat = [L * Math.sin(a), 0, top - L * Math.cos(a)], [sx, sy] = dot(see, seat);
    p.line(...dot(see, [0, 0, top]), sx, sy, { color: INK, width: 4 });
    human(p, see, [seat[0], 0, seat[2] - 0.2], 1.1, size, { t, up: Math.abs(a) > 0.35, mood: Math.abs(a) > 0.35 ? "wow" : "happy" });
    solid(p, see, move(box(-0.35, 0.35, -0.25, 0.25, -0.1, 0, ORANGE), seat));
    post(-0.7);
    const dad = human(p, see, [-2.15, 0, 0], 1.75, size, { t, me: TALL, look: { x: sx, y: sy } }), go = Math.sin(ratio * w * s);
    const [gx, gy] = dot(see, [-1.45 + 0.3 * go, 0, 1.05]);
    p.line(dad.x + 0.48 * dad.r, dad.y - 1.9 * dad.r, gx, gy, { color: shade(BLUE, 0.2), width: 0.34 * dad.r }); p.circle(gx, gy, 0.24 * dad.r, { fill: ME.skin });
    // how high the swing goes for every rhythm of pushing
    const gx0 = r => 270 + (r - 0.5) * 290, gy0 = r => 505 - swingSize(r) * 100;
    p.rect(255, 418, 320, 94, { r: 10, fill: WHITE });
    p.path(Array.from({ length: 101 }, (_, i) => [gx0(0.5 + i / 100), gy0(0.5 + i / 100)]), { color: PURPLE, width: 4 });
    p.line(gx0(1), 505, gx0(1), 438, { color: "#b7c6da", width: 2, dash: [4, 6] });
    p.circle(gx0(ratio), gy0(ratio), 9, { fill: PINK }); say(p, "A", 548, 440, PURPLE);
    formula(p, [["p", PINK], ["="], ["w", BLUE], ["→"], ["A", PURPLE], ["↑"]]);
    say(p, `p : w = ${num(ratio, 2)}`, 125, 438, PINK); say(p, `A → ${num(swingSize(ratio) * 180 / Math.PI, 0)}°`, 125, 485, PURPLE);
  }),
];

export function drawMotion(p, t, id, v) {
  const card = CARDS.find(c => c.id === id), [low, high, , start] = card.range;
  card.draw(p, t, clamp(Number.isFinite(v) ? v : start, low, high));
}

// ---------------------------------------------------------------- words

const words = (name, slider, parts, why, real) => ({ name, slider, parts, why, real });
const both = (colors, pl, en) => { const one = ([name, slider, parts, why, real]) => words(name, slider, parts.map(([letter, means], i) => [letter, colors[i], means]), why, real); return { pl: one(pl), en: one(en) }; };

export const WORDS = {
  fall: both([GOLD, BLUE, PINK],
    ["Co spadnie pierwsze: młotek czy piórko?", "Ile sekund trwa spadanie?",
      [["v", "prędkość spadania"], ["g", "jak mocno ciągnie Księżyc"], ["t", "ile sekund trwa spadanie"]],
      "Na Księżycu nie ma powietrza. Młotek i piórko spadają więc razem.", "Upuść razem kartkę i kulkę z kartki, stojąc na podłodze."],
    ["What lands first: a hammer or a feather?", "How many seconds does it fall?",
      [["v", "the speed of falling"], ["g", "how hard the Moon pulls"], ["t", "how many seconds it has fallen"]],
      "The Moon has no air. So the hammer and the feather fall together.", "Drop a sheet and a paper ball together, standing on the floor."]),
  throw: both([GOLD, BLUE, PINK, GREEN],
    ["Jak rzucić najdalej?", "Kąt rzutu w stopniach",
      [["d", "jak daleko leci piłka"], ["v", "jak szybko ją rzucasz"], ["α", "jak wysoko celujesz"], ["g", "jak mocno ciągnie Ziemia"]],
      "Bez powietrza najdalej leci rzut pod kątem 45 stopni. Powietrze trochę to zmienia.", "Rzucaj miękką piłkę na trawie. Raz nisko, raz wysoko."],
    ["How do you throw the farthest?", "Throwing angle in degrees",
      [["d", "how far the ball flies"], ["v", "how fast you throw it"], ["α", "how high you aim"], ["g", "how hard the Earth pulls"]],
      "Without air, a 45 degree throw flies farthest. Air changes this a little.", "Throw a soft ball on the grass. Try low, then high."]),
  push: both([GOLD, BLUE, PINK, GREEN],
    ["Jak daleko pojedzie skrzynia?", "Jak szorstka jest podłoga?",
      [["s", "droga aż do zatrzymania"], ["v", "prędkość po popchnięciu"], ["μ", "jak szorstka jest podłoga"], ["g", "jak mocno ciągnie Ziemia"]],
      "Tarcie hamuje skrzynię. Na śliskim lodzie hamuje słabo, więc jedzie daleko.", "Popchnij książkę po stole, a potem po dywanie."],
    ["How far will the crate go?", "How rough is the floor?",
      [["s", "the way until it stops"], ["v", "the speed after the push"], ["μ", "how rough the floor is"], ["g", "how hard the Earth pulls"]],
      "Friction slows the crate. Smooth ice brakes weakly, so it goes far.", "Push a book across a table, then across a carpet."]),
  rocket: both([GOLD, BLUE, PINK, GREEN],
    ["Jak rakieta leci w pustce?", "Ile kilogramów wyrzucasz naraz?",
      [["V", "prędkość rakiety po jednym wyrzucie"], ["u", "prędkość paczki wyrzucanej w tył"], ["m", "masa jednej paczki"], ["M", "masa rakiety razem z paczką"]],
      "Rakieta rzuca gaz w tył, a sama leci w przód. Nie potrzebuje powietrza.", "Nadmuchaj balon i puść go w pokoju."],
    ["How does a rocket fly in empty space?", "How many kilograms do you throw at once?",
      [["V", "rocket speed after one throw"], ["u", "speed of the packet thrown back"], ["m", "mass of one packet"], ["M", "mass of the rocket with the packet"]],
      "The rocket throws gas back and flies forward. It needs no air.", "Blow up a balloon and let it go indoors."]),
  lever: both([BLUE, PINK, ORANGE, GREEN],
    ["Czy dziecko uniesie dorosłego?", "Jak daleko od środka siedzisz?",
      [["m₁", "masa dorosłego"], ["r₁", "jak daleko od środka siedzi dorosły"], ["m₂", "masa dziecka"], ["r₂", "jak daleko od środka siedzi dziecko"]],
      "Daleko od środka masa obraca mocniej. Dwa razy lżejsze dziecko siada dwa razy dalej.", "Na placu zabaw usiądź na huśtawce bliżej, potem dalej."],
    ["Can a child lift a grown-up?", "How far from the middle do you sit?",
      [["m₁", "mass of the grown-up"], ["r₁", "how far from the middle the grown-up sits"], ["m₂", "mass of the child"], ["r₂", "how far from the middle the child sits"]],
      "Far from the middle a mass turns harder. A child half as heavy sits twice as far.", "On a playground seesaw, sit closer, then farther."]),
  pendulum: both([GOLD, PURPLE, PINK, BLUE],
    ["Co ustala rytm wahadła?", "Długość sznurka w metrach",
      [["T", "czas wahnięcia tam i z powrotem"], ["π", "liczba około 3,14"], ["l", "długość sznurka"], ["g", "jak mocno ciągnie Ziemia"]],
      "Dłuższy sznurek to wolniejsze wahanie. Masa kulki nie zmienia rytmu.", "Zawieś łyżkę na nitce i licz wahnięcia. Potem skróć nitkę."],
    ["What sets the rhythm of a pendulum?", "Length of the string in metres",
      [["T", "time of one swing there and back"], ["π", "a number, about 3.14"], ["l", "length of the string"], ["g", "how hard the Earth pulls"]],
      "A longer string swings more slowly. The mass does not change the rhythm.", "Hang a spoon on a thread and count swings. Then shorten it."]),
  coaster: both([GOLD, BLUE, PINK],
    ["Skąd wagonik bierze prędkość?", "Wysokość startu w metrach",
      [["v", "prędkość wagonika"], ["g", "jak mocno ciągnie Ziemia"], ["h", "ile metrów wagonik zjechał w dół"]],
      "Wysokość zamienia się w ruch, a ruch znów w wysokość. Tu nic nie hamuje.", "Puść kulkę w wygiętym torze z kartonu."],
    ["Where does the cart get its speed?", "Height of the start in metres",
      [["v", "speed of the cart"], ["g", "how hard the Earth pulls"], ["h", "how many metres the cart went down"]],
      "Height turns into motion, and motion into height again. Nothing brakes here.", "Roll a marble along a bent cardboard track."]),
  float: both([GOLD, BLUE, PINK, GREEN],
    ["Dlaczego jedne rzeczy pływają, a inne toną?", "Ile kilogramów waży litr klocka?",
      [["F", "siła, którą woda pcha w górę"], ["ρ", "ile waży litr wody"], ["V", "ile klocka jest pod wodą"], ["g", "jak mocno ciągnie Ziemia"]],
      "Klocek lżejszy niż tyle samo wody pływa. Cięższy idzie na dno.", "W misce z wodą sprawdź jabłko, korek i łyżkę."],
    ["Why do some things float and others sink?", "How many kilograms does one litre weigh?",
      [["F", "the force of water pushing up"], ["ρ", "how much a litre of water weighs"], ["V", "how much of the block is under water"], ["g", "how hard the Earth pulls"]],
      "A block lighter than the same amount of water floats. A heavier one sinks.", "In a bowl of water try an apple, cork and spoon."]),
  press: both([GOLD, PINK, GREEN, BLUE],
    ["Jak mała siła podnosi wielki ciężar?", "Ile razy większy jest duży tłok?",
      [["F₂", "siła dużego tłoka"], ["F₁", "siła, którą naciskasz"], ["S₂", "pole dużego tłoka"], ["S₁", "pole małego tłoka"]],
      "Woda przenosi nacisk wszędzie tak samo. Duży tłok pcha mocniej, ale krócej.", "Popatrz z daleka na koparkę. Jej ramię porusza tłok z olejem."],
    ["How does a small force lift a big load?", "How many times bigger is the big piston?",
      [["F₂", "force of the big piston"], ["F₁", "the force you push with"], ["S₂", "area of the big piston"], ["S₁", "area of the small piston"]],
      "Water passes the pressure on everywhere. The big piston pushes harder, but less far.", "Watch a digger from far away. Oil pistons move its arm."]),
  boiler: both([GOLD, BLUE, GREEN, PINK],
    ["Jak ciepło z pieca trafia do pokoju?", "Ile kilogramów wody płynie w sekundę?",
      [["Q", "ciepło przenoszone w każdej sekundzie"], ["m", "ile wody płynie w sekundę"], ["c", "ile ciepła ogrzewa kilogram wody o stopień"], ["ΔT", "o ile stopni woda stygnie w grzejniku"]],
      "Na przykładzie piec daje stale tyle samo ciepła. Szybsza woda stygnie mniej.", "Poszukaj w domu grzejnika i rur. Tylko patrz, nie dotykaj."],
    ["How does heat get from the boiler to a room?", "How many kilograms of water flow each second?",
      [["Q", "heat carried every second"], ["m", "how much water flows each second"], ["c", "heat that warms a kilogram of water one degree"], ["ΔT", "how many degrees the water cools in the radiator"]],
      "In this example the boiler gives steady heat. Faster water cools less.", "Find a radiator and pipes at home. Look, do not touch."]),
  gas: both([GOLD, PURPLE, BLUE, PINK],
    ["Czym jest temperatura?", "Temperatura w stopniach Celsjusza",
      [["E", "średnia energia ruchu jednej cząsteczki"], ["3 : 2", "stała liczba, półtora"], ["k", "maleńka liczba Boltzmanna"], ["T", "temperatura liczona od zera bezwzględnego"]],
      "Im cieplej, tym szybciej biegają cząsteczki. Rysunek bardzo zwalnia ich ruch.", "Włóż po torebce herbaty do zimnej i letniej wody. Porównaj."],
    ["What is temperature?", "Temperature in degrees Celsius",
      [["E", "mean energy of motion of one particle"], ["3 : 2", "a fixed number, one and a half"], ["k", "the tiny Boltzmann number"], ["T", "temperature counted from absolute zero"]],
      "The warmer it is, the faster the particles run. The picture slows them down.", "Put a tea bag in cold and in lukewarm water. Compare."]),
  resonance: both([PINK, BLUE, PURPLE],
    ["Kiedy pchnąć huśtawkę?", "Jak często pchasz? 1 to rytm huśtawki.",
      [["p", "jak często pchasz"], ["w", "jak często huśtawka sama się waha"], ["A", "jak wysoko leci huśtawka"]],
      "Pchnięcia w rytmie dodają się do siebie. Poza rytmem czasem przeszkadzają.", "Na huśtawce poczuj, w której chwili pchnięcie pomaga."],
    ["When should you push a swing?", "How often do you push? 1 is the swing's rhythm.",
      [["p", "how often you push"], ["w", "how often the swing swings by itself"], ["A", "how high the swing goes"]],
      "Pushes in rhythm add up. Out of rhythm they sometimes get in the way.", "On a swing, feel which moment a push helps."]),
};

export const AGES = { fall: "7+", throw: "9+", push: "9+", rocket: "9+", lever: "7+", pendulum: "9+", coaster: "9+", float: "9+", press: "12+", boiler: "12+", gas: "9+", resonance: "12+" };
