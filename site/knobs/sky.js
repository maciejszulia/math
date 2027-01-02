// "Sky and Earth": six moving cards, each with one slider and one formula of coloured letters.
// Every picture is counted from the time t and the slider value v. The words on the pictures are only letters, numbers and units.
import { INK, WHITE, BLUE, ORANGE, GREEN, PINK, YELLOW, CLAY, ME, clamp, mix, shade, tint } from "../kit.js";
import { camera, ring } from "./space.js";
import { ball, formula, loop, num, say, solid } from "./motion.js";
import { SOUND } from "./light.js";

// ---------------------------------------------------------------- physics

const rad = a => a * Math.PI / 180, deg = a => a * 180 / Math.PI;
export const TILT = 23.44, PLACE = 52; // degrees: the tilt of the Earth, and the latitude of the middle of Poland
export const dayOf = month => (month - 0.5) * 30.44; // the middle of a month as a day of the year
export const season = day => 2 * Math.PI * (day - 172) / 365.25; // zero at the June solstice; ponytail: the orbit is a circle
export const declination = day => deg(Math.asin(Math.sin(rad(TILT)) * Math.cos(season(day))));
export const noon = (day, place = PLACE) => 90 - Math.abs(place - declination(day)); // height of the Sun at noon, degrees
export const daylight = (day, place = PLACE) => 24 / Math.PI * Math.acos(clamp(-Math.tan(rad(place)) * Math.tan(rad(declination(day))), -1, 1)); // hours

export const MONTH = 29.53; // days from one new moon to the next
export const lit = angle => (1 - Math.cos(rad(angle))) / 2; // the bright share of the disc we see

export const EARTH_R = 6371, MOON_MASS = 0.0123, MOON_FAR = 384.4; // km, masses of the Earth, thousands of km
export const tide = far => 1.5 * MOON_MASS * EARTH_R ** 4 / (far * 1000) ** 3 * 1000; // metres between high and low water of an ocean without shores

export const GM = 398600.4, START = EARTH_R + 400; // km^3/s^2; the throw starts as high as the space station
export const circle = (r = START) => Math.sqrt(GM / r), escape = (r = START) => Math.sqrt(2 * GM / r); // km/s
export function orbit(v, r0 = START) { // thrown level with the ground
  const h = r0 * v, k = h * h / GM, e = k / r0 - 1, a = 1 / (2 / r0 - v * v / GM); // below zero e means: the start is the highest point
  return { e, a, r: f => k / (1 + e * Math.cos(f)), h, time: a > 0 ? 2 * Math.PI * Math.sqrt(a ** 3 / GM) : Infinity, low: e < 0 ? k / (1 - e) : r0, high: e < 0 ? r0 : a > 0 ? k / (1 - e) : Infinity };
}
export function flight(v, n = 360) { // points [angle, distance, seconds] until the ground, one turn, or far away
  const o = orbit(v), out = [[0, START, 0]], end = o.a > 0 ? 2 * Math.PI : Math.acos(Math.max(-1, -1 / o.e)) - 0.05;
  for (let i = 1; i <= n; i++) {
    const f = end * i / n, mid = o.r(end * (i - 0.5) / n), r = o.r(f);
    out.push([f, r, out[i - 1][2] + mid * mid / o.h * end / n]);
    if (r < EARTH_R) return { points: out, lands: true, ...o };
  }
  return { points: out, lands: false, ...o };
}

export const airDepth = um => 0.008569 * um ** -4 * (1 + 0.0113 * um ** -2 + 0.00013 * um ** -4); // how much clean air scatters, straight up
export const airMass = height => 1 / (Math.sin(rad(height)) + 0.50572 * (height + 6.07995) ** -1.6364); // how many times more air than straight up
export const through = (um, height) => Math.exp(-airDepth(um) * airMass(height)); // the share of the light that comes straight to the eye
export const COLOURS = [[0.45, "#5b9bff"], [0.55, "#4fd08a"], [0.65, "#ff6b5e"]]; // micrometres

export const storm = seconds => SOUND * seconds; // metres

// ---------------------------------------------------------------- drawing

const NIGHT = "#131a33", GOLD = "#9a6b00", SEA = "#2f6fd6", LAND = "#4fae6a";
const stars = p => { for (let i = 0; i < 34; i++) p.circle((i * 223 + 37) % 600, (i * 137 + 71) % 500 + 10, 1.5, { fill: "#8f9bd0" }); };
const fixed = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }; // the same "chance" each time

function halfLit(p, x, y, r, toSun, bright, dark) { // a ball seen from above its north pole; toSun in radians on the screen
  p.circle(x, y, r, { fill: dark });
  p.path(Array.from({ length: 25 }, (_, i) => { const a = toSun - Math.PI / 2 + Math.PI * i / 24; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }), { close: true, fill: bright });
}
function disc(p, x, y, r, angle) { // the Moon as people in Poland see it
  const side = angle % 360 < 180 ? 1 : -1, edge = Math.cos(rad(angle)), arc = k => Array.from({ length: 33 }, (_, i) => { const q = -Math.PI / 2 + Math.PI * i / 32; return [x + side * r * k * Math.cos(q), y + r * Math.sin(q)]; });
  p.circle(x, y, r, { fill: "#2b3350", color: "#5c678f", width: 2 });
  p.path([...arc(1), ...arc(edge).reverse()], { close: true, fill: "#f4efd9" });
  for (const [a, b, c] of [[-0.35, -0.3, 0.2], [0.2, -0.45, 0.13], [0.3, 0.15, 0.22], [-0.25, 0.35, 0.16]]) p.at(0, 0, { alpha: 0.16 }, q => q.circle(x + a * r, y + b * r, c * r, { fill: INK }));
}

const CARD = (id, range, source, draw, show) => ({ id, range, source: "https://" + source, draw, show });

export const CARDS = [
  CARD("season", [1, 12, 1, 6], "spaceplace.nasa.gov/seasons/en/", (p, t, month) => {
    p.clear(NIGHT); stars(p);
    const day = dayOf(month), high = noon(day), q = season(day), tilt = 0.5, R = 0.72, see = camera(0, tilt, { size: 48, x: 165, y: 225, far: 30 });
    const axis = [Math.sin(rad(TILT)), 0, Math.cos(rad(TILT))], sun = [Math.cos(q), Math.sin(q), 0], at = sun.map(s => -2.1 * s), eye = [0, -Math.cos(tilt), Math.sin(tilt)];
    const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), on = (x, k = 1) => see(at.map((c, i) => c + k * x[i])).slice(0, 2);
    p.path(ring(2.1, 0, 60).map(v => see(v).slice(0, 2)), { close: true, color: "#54608f", width: 2 });
    const star = () => { p.circle(165, 225, 28, { fill: "#6b4a10" }); p.circle(165, 225, 21, { fill: YELLOW }); };
    const earth = () => {
      p.line(...on(axis, -1), ...on(axis, 1), { color: WHITE, width: 4 });
      solid(p, see, ball(R, SEA).map(f => { const c = f.at.reduce((s, v) => s.map((x, i) => x + v[i] / f.at.length), [0, 0, 0]); return { at: f.at.map(v => v.map((x, i) => x + at[i])), fill: dot(c, sun) > 0 ? "#6db4ff" : "#22315f" }; }));
      const e1 = [Math.cos(rad(TILT)), 0, -Math.sin(rad(TILT))], spot = a => e1.map((x, i) => R * 1.03 * (Math.cos(rad(PLACE)) * (Math.cos(a) * x + Math.sin(a) * [0, 1, 0][i]) + Math.sin(rad(PLACE)) * axis[i]));
      for (let i = 0; i < 48; i++) { const s = spot(2 * Math.PI * i / 48); if (dot(s, eye) > 0) p.circle(...on(s), 2, { fill: dot(s, sun) > 0 ? YELLOW : "#8f9bd0" }); }
      const home = spot(1.6 * t); if (dot(home, eye) > 0) p.circle(...on(home), 6, { fill: PINK, color: WHITE, width: 2 });
    };
    if (at[1] > 0) { earth(); star(); } else { star(); earth(); }
    // the same bundle of light on the ground at noon
    const heat = Math.sin(rad(high)), ground = 392, mid = 478, steep = Math.tan(rad(high));
    p.rect(330, 90, 256, 345, { r: 12, fill: mix("#9fb6d6", "#8fd0ff", heat) });
    p.rect(330, ground, 256, 43, { r: 6, fill: mix("#eef4ff", LAND, clamp(heat * 1.9 - 0.65)) });
    const half = 21 / heat, ray = x => steep * (585 - x) > ground - 92 ? [x + (ground - 92) / steep, 92] : [585, ground - steep * (585 - x)], [low, top] = [ray(mid + half), ray(mid - half)];
    p.at(0, 0, { alpha: 0.55 }, o => o.path([[mid - half, ground], [mid + half, ground], low, ...low[1] > 92 && top[1] === 92 ? [[585, 92]] : [], top], { close: true, fill: YELLOW }));
    p.line(mid - half, ground + 3, mid + half, ground + 3, { color: ORANGE, width: 7 });
    for (let i = 0; i < 3; i++) { const u = 1 - loop(t * 0.5 + i / 3, 1); const [x, y] = ray(mid); p.circle(mid + (x - mid) * u, ground + (y - ground) * u, 5, { fill: ORANGE }); }
    p.human(358, ground, 13, { t, mood: heat > 0.6 ? "happy" : "wow" });
    formula(p, [["E", GOLD], ["="], ["S", ORANGE], ["×"], ["sin h", BLUE]], true);
    say(p, `h = ${num(high, 0)}°`, 108, 488, tint(BLUE, 0.5)); say(p, `E = ${num(100 * heat, 0)} %`, 290, 488, YELLOW); say(p, `${num(daylight(day))} h / 24 h`, 480, 488, WHITE);
  }, t => 1 + (5 + 0.6 * t) % 12),

  CARD("moon", [0, 29.5, 0.5, 4], "science.nasa.gov/moon/moon-phases/", (p, t, days) => {
    p.clear(NIGHT); stars(p);
    const angle = 360 * days / MONTH, a = rad(angle), x = 205, y = 275, far = 128, mx = x - far * Math.cos(a), my = y + far * Math.sin(a);
    for (let i = 0; i < 7; i++) { const ly = 110 + i * 55, u = loop(40 * t + i * 23, 34); p.arrow(8 + u / 3, ly, 42 + u / 3, ly, { color: YELLOW, width: 4 }); }
    p.circle(x, y, far, { color: "#54608f", width: 2 });
    p.line(x, y, mx, my, { color: PINK, width: 3, dash: [6, 7] });
    halfLit(p, x, y, 40, Math.PI, "#6db4ff", "#22315f"); halfLit(p, mx, my, 20, Math.PI, "#f4efd9", "#4a5273");
    p.at(x, y, { angle: Math.atan2(my - y, mx - x) + Math.PI / 2 }, o => o.human(0, -38, 8, { t, mood: "wow" }));
    disc(p, 470, 262, 92, angle);
    formula(p, [["f", GOLD], ["="], ["(1 −"], ["cos α", PINK], [") : 2"]], true);
    say(p, `α = ${num(angle, 0)}°`, 165, 488, tint(PINK, 0.5)); say(p, `f = ${num(100 * lit(angle), 0)} %`, 470, 488, YELLOW);
  }, t => 1.5 * t % 29.5),

  CARD("tide", [200, 500, 5, 385], "oceanservice.noaa.gov/education/tutorial_tides/tides03_gravity.html", (p, t, far) => {
    p.clear(NIGHT); stars(p);
    const high = tide(far), x = 205, y = 270, R = 92, mx = 400 + (far - 200) * 0.47, turn = -0.5 * t; // the water is drawn about ten million times too thick
    const level = a => R + 15 + 14 * high * (1.5 * Math.cos(a) ** 2 - 0.5);
    p.line(x, y, mx, y, { color: "#6d77a8", width: 3, dash: [6, 8] });
    p.path(Array.from({ length: 72 }, (_, i) => { const a = 2 * Math.PI * i / 72, r = Math.max(R - 3, level(a)); return [x + r * Math.cos(a), y + r * Math.sin(a)]; }), { close: true, fill: "#4a9cf0" });
    p.circle(x, y, R, { fill: "#c9a86a" });
    p.at(x, y, { angle: turn }, o => { for (const [a, b, c, d] of [[-34, -30, 30, 24], [30, -12, 24, 34], [-18, 42, 34, 18]]) o.ellipse(a, b, c, d, { fill: LAND }); });
    for (const [k, me] of [[0, ME], [2, { ...ME, shirt: GREEN, style: "long" }]]) { const a = turn + k * Math.PI / 2; p.at(x + R * Math.cos(a), y + R * Math.sin(a), { angle: a + Math.PI / 2 }, o => o.human(0, 0, 11, { t, me, mood: Math.abs(Math.cos(a)) > 0.8 ? "wow" : "happy" })); }
    p.at(0, 0, { alpha: 0.45 }, o => o.path([...Array.from({ length: 73 }, (_, i) => { const a = 2 * Math.PI * i / 72, r = Math.max(R, level(a)); return [x + r * Math.cos(a), y + r * Math.sin(a)]; }), ...Array.from({ length: 73 }, (_, i) => { const a = -2 * Math.PI * i / 72; return [x + R * Math.cos(a), y + R * Math.sin(a)]; })], { close: true, fill: "#4a9cf0" }));
    p.circle(mx, y, 26, { fill: "#dfe3ee" }); p.circle(mx - 8, y - 6, 6, { fill: "#b9c0d2" }); p.circle(mx + 9, y + 8, 4, { fill: "#b9c0d2" });
    formula(p, [["h", BLUE], ["= 1,5 ×"], ["m", GOLD], [":"], ["M", GREEN], ["×"], ["r⁴", ORANGE], [":"], ["d³", PINK]], true);
    say(p, `h = ${num(high, 2)} m`, 130, 488, tint(BLUE, 0.5)); say(p, `d = ${num(far, 0)} 000 km`, 420, 488, tint(PINK, 0.5));
  }),

  CARD("orbit", [4, 12, 0.1, 7.7], "en.wikipedia.org/wiki/Newton%27s_cannonball", (p, t, v) => {
    p.clear(NIGHT); stars(p);
    const f = flight(v), s = Math.max(42 / EARTH_R, Math.min(125 / EARTH_R, 345 / (START + Math.min(f.high, 1e6)))), y = f.high * s > 400 ? 225 : 290 - (START + f.high) * s / 2 + START * s, R = EARTH_R * s;
    const at = ([a, r]) => [300 + r * s * Math.sin(a), y - r * s * Math.cos(a)], lap = circle(), one = 2 * Math.PI * START / lap;
    p.circle(300, y, R + 5, { fill: "#2a4a86" }); p.circle(300, y, R, { fill: SEA });
    p.at(300, y, { angle: 0.12 * t }, o => { for (const [a, b, c, d] of [[-0.4, -0.3, 0.33, 0.26], [0.35, -0.1, 0.26, 0.38], [-0.15, 0.5, 0.4, 0.2]]) o.ellipse(a * R, b * R, c * R, d * R, { fill: LAND }); });
    const way = f.points.map(at); p.path(f.lands ? way.slice(0, -1) : way, { color: f.lands ? ORANGE : f.a > 0 ? YELLOW : "#ff8ad8", width: 3, dash: [5, 7] });
    const total = f.points.at(-1)[2], show = f.a > 0 ? 6 * Math.cbrt(Math.max(total, one / 8) / one) : 7, now = Math.min(1, loop(t, show + (f.lands ? 1.2 : 0)) / show) * total;
    let i = 1; while (i < f.points.length - 1 && f.points[i][2] < now) i++;
    const [A, B] = [f.points[i - 1], f.points[i]], part = clamp((now - A[2]) / (B[2] - A[2])), [bx, by] = at([A[0] + (B[0] - A[0]) * part, A[1] + (B[1] - A[1]) * part]);
    p.line(300, y - R, 300, y - START * s, { color: CLAY, width: 6 });
    p.human(300, y - START * s, 9, { t, up: now < total / 30, mood: f.lands ? "happy" : "wow", look: { x: bx, y: by } });
    if (now < total || !f.lands) p.circle(bx, by, 9, { fill: YELLOW, color: WHITE, width: 2 }); else p.circle(bx, by, 14, { color: ORANGE, width: 5 });
    formula(p, [["v", GOLD], ["= √("], ["G", BLUE], ["×"], ["M", GREEN], [":"], ["r", PINK], [")"]], true);
    say(p, `v = ${num(v)} km/s`, 125, 488, YELLOW, 28, { halo: NIGHT }); if (!f.lands && f.a > 0) say(p, f.time < 36000 ? `${num(f.time / 60, 0)} min` : `${num(f.time / 3600, 0)} h`, 500, 488, WHITE, 28, { halo: NIGHT });
  }),

  CARD("blue", [0, 90, 1, 60], "spaceplace.nasa.gov/blue-sky/en/", (p, t, high) => {
    const a = rad(high), light = clamp(Math.sin(a) * 1.7 + 0.18), white = clamp(high / 28), cx = 300, cy = 800, R = 420, air = 468, hx = 300, hy = cy - R;
    const sunColour = mix(mix("#ff5a2a", "#ffb03a", clamp(high / 9)), "#fff6d0", white);
    p.clear(NIGHT); stars(p);
    for (let i = 0; i < 8; i++) p.circle(cx, cy, air - i * 6, { fill: mix(mix("#101a3c", "#2f7fe6", light), mix(mix("#33406e", "#ff9a5c", clamp(1 - high / 25)), "#bfe3ff", white), i / 7) });
    const sx = 300 + 264 * Math.cos(a), sy = hy - 30 - 256 * Math.sin(a), ex = hx, ey = hy - 30, L = Math.hypot(sx - ex, sy - ey), ux = (ex - sx) / L, uy = (ey - sy) / L;
    const b = (sx - cx) * ux + (sy - cy) * uy, inside = Math.max(0, -b - Math.sqrt(Math.max(0, b * b - ((sx - cx) ** 2 + (sy - cy) ** 2 - air * air)))), from = Math.min(inside, L - 20);
    p.circle(cx, cy, R, { fill: mix("#2c5a3a", LAND, light) });
    p.line(sx, sy, ex, ey, { color: tint(sunColour, 0.3), width: 2 });
    for (let i = 0; i < 42; i++) { // pieces of light: each one goes straight until the air turns it, by the counted chance
      const [um, colour] = COLOURS[i % 3], u = loop(0.35 * t + i / 42, 1), round = Math.floor(0.35 * t + i / 42), goes = -Math.log(1 - 0.999 * fixed(i * 3.7 + round * 17.3)) / (airDepth(um) * airMass(high));
      const s = u * 1.25 * L, turnAt = from + goes * (L - from);
      if (turnAt < L && s > turnAt) { const w = 2 * Math.PI * fixed(i * 9.1 + round), k = (s - turnAt) * 0.7; p.circle(sx + ux * turnAt + k * Math.cos(w), sy + uy * turnAt + k * Math.sin(w), 5, { fill: colour }); }
      else if (s < L) p.circle(sx + ux * s, sy + uy * s, 5, { fill: colour });
    }
    p.circle(sx, sy, 27, { fill: tint(sunColour, 0.35) }); p.circle(sx, sy, 22, { fill: sunColour });
    p.human(hx, hy, 11, { t, mood: "wow", look: { x: sx, y: sy } });
    for (const [i, [um, colour]] of COLOURS.entries()) { const part = through(um, high), x = 115 + i * 185; p.rect(x - 70, 440, 140, 16, { r: 8, fill: NIGHT }); if (part > 0.01) p.rect(x - 70, 440, 140 * part, 16, { r: Math.min(8, 70 * part), fill: colour }); say(p, `${num(100 * part, 0)} %`, x, 488, WHITE, 28, { halo: NIGHT }); }
    formula(p, [["s", GOLD], ["= 1 :"], ["λ⁴", PINK]], true);
  }, t => 45 + 45 * Math.cos(2 * Math.PI * t / 16)),

  CARD("thunder", [3, 15, 1, 6], "www.weather.gov/safety/lightning-science-thunder", (p, t, T) => {
    const s = loop(t, T + 3) - 0.8, flash = s >= 0 && s < 0.35, /* one calm flash: quick flicker can harm some children */ ground = 418, ear = 88, k = 84 / 1000, x = ear + storm(T) * k;
    p.clear(flash ? "#a9b4dd" : "#2a3358"); p.rect(0, ground, 600, 110, { fill: flash ? "#7fa57f" : "#2f4f3f" });
    for (let i = 0; i < 46; i++) { const rx = (i * 97 + 31) % 600, ry = (i * 61 + 420 * t) % 330 + 88; p.line(rx, ry, rx - 4, ry + 16, { color: "#7f8fc4", width: 2 }); }
    for (const [a, b, r] of [[-58, 8, 34], [-22, -10, 42], [24, -6, 40], [58, 10, 32], [0, 16, 40]]) p.circle(x + a, 128 + b, r, { fill: flash ? WHITE : "#59638f" });
    if (flash) p.path([[x, 150], [x - 18, 235], [x + 10, 240], [x - 16, 330], [x + 8, 332], [x - 4, ground]], { color: YELLOW, width: 8 });
    if (s > 0) for (let i = 0; i < 4; i++) { const r = (storm(s) - i * 90) * k; if (r > 2 && r < 620) p.arc(x, ground, r, Math.PI, 2 * Math.PI, { color: mix("#2a3358", "#ffd9a0", 1 - i * 0.22), width: 5 - i }); }
    p.rect(ear - 50, ground - 96, 100, 96, { fill: "#d9c3a0", color: "#8b6b45", width: 3 }); p.path([[ear - 64, ground - 94], [ear, ground - 142], [ear + 64, ground - 94]], { close: true, fill: "#a5482f" });
    p.rect(ear - 32, ground - 76, 64, 70, { fill: "#ffe9a8" }); p.human(ear, ground - 4, 15, { t, mood: s >= T ? "wow" : "happy" });
    p.line(ear, ground + 20, x, ground + 20, { color: tint(ORANGE, 0.3), width: 4 }); for (let m = 0; m <= storm(T) / 1000; m++) p.line(ear + m * 1000 * k, ground + 12, ear + m * 1000 * k, ground + 28, { color: WHITE, width: 3 });
    say(p, num(clamp(s, 0, T), 0), ear, 235, s >= T ? YELLOW : WHITE, 56, { halo: NIGHT });
    formula(p, [["d", ORANGE], ["="], ["v", BLUE], ["×"], ["t", PINK]], true);
    say(p, `t = ${num(T, 0)} s`, 150, 488, tint(PINK, 0.5)); say(p, `d = ${num(storm(T) / 1000)} km`, 430, 488, tint(ORANGE, 0.4));
  }),
];

export function drawSky(p, t, id, v) { // without a value the card shows itself
  const card = CARDS.find(c => c.id === id), [low, high, , start] = card.range;
  card.draw(p, t, Number.isFinite(v) ? clamp(v, low, high) : card.show?.(t) ?? start);
}

// ---------------------------------------------------------------- words

const both = (colors, pl, en) => { const one = ([name, slider, parts, why, real]) => ({ name, slider, parts: parts.map(([letter, means], i) => [letter, colors[i], means]), why, real }); return { pl: one(pl), en: one(en) }; };

export const WORDS = {
  season: both([GOLD, ORANGE, BLUE],
    ["Dlaczego latem jest ciepło?", "Który jest miesiąc?",
      [["E", "ile słońca dostaje kawałek ziemi w południe"], ["S", "ile słońca niesie cała wiązka"], ["h", "jak wysoko stoi Słońce"]],
      "Ziemia leci pochylona. Latem Słońce stoi wysoko i świeci na mały kawałek ziemi.", "Zmierz w południe cień patyka. Zrób to latem i zimą."],
    ["Why is summer warm?", "Which month is it?",
      [["E", "sunlight on a piece of ground at noon"], ["S", "sunlight in the whole beam"], ["h", "how high the Sun stands"]],
      "The Earth flies tilted. In summer the Sun stands high and lights a small patch.", "Measure the noon shadow of a stick in summer and in winter."]),
  moon: both([GOLD, PINK],
    ["Dlaczego Księżyc zmienia kształt?", "Ile dni minęło od nowiu?",
      [["f", "jaka część tarczy świeci"], ["α", "kąt między Słońcem a Księżycem"]],
      "Słońce zawsze oświetla pół Księżyca. Ty widzisz tę połowę z różnych stron.", "Rysuj Księżyc co wieczór przez cały miesiąc."],
    ["Why does the Moon change its shape?", "How many days since the new moon?",
      [["f", "the bright part of the disc"], ["α", "the angle between the Sun and the Moon"]],
      "The Sun always lights half of the Moon. You see that half from different sides.", "Draw the Moon every evening for a whole month."]),
  tide: both([BLUE, GOLD, GREEN, ORANGE, PINK],
    ["Kto podnosi morze?", "Jak daleko jest Księżyc? Liczba to tysiące kilometrów.",
      [["h", "o ile rośnie i opada ocean"], ["m", "masa Księżyca"], ["M", "masa Ziemi"], ["r", "promień Ziemi"], ["d", "odległość do Księżyca"]],
      "Bliższą wodę Księżyc ciągnie mocniej niż dalszą. Dlatego ocean rozciąga się w dwie strony.", "Znajdź tabelę pływów portu nad oceanem i poszukaj dwóch szczytów."],
    ["Who lifts the sea?", "How far is the Moon? In thousands of kilometres.",
      [["h", "how much the ocean rises and falls"], ["m", "mass of the Moon"], ["M", "mass of the Earth"], ["r", "radius of the Earth"], ["d", "distance to the Moon"]],
      "The Moon pulls near water harder than far water. So the ocean stretches both ways.", "Open the tide table of an ocean port. Look for two peaks."]),
  orbit: both([GOLD, BLUE, GREEN, PINK],
    ["Dlaczego satelita nie spada?", "Jak szybko rzucasz? Kilometry na sekundę.",
      [["v", "prędkość lotu po kole"], ["G", "siła grawitacji we wszechświecie"], ["M", "masa Ziemi"], ["r", "odległość od środka Ziemi"]],
      "Satelita spada cały czas. Leci tak szybko, że Ziemia ucieka mu spod nóg.", "Zobacz wieczorem stację kosmiczną. NASA podaje godziny przelotów."],
    ["Why does a satellite not fall down?", "How fast do you throw? Kilometres per second.",
      [["v", "the speed of a round flight"], ["G", "the strength of gravity in the universe"], ["M", "mass of the Earth"], ["r", "distance from the centre of the Earth"]],
      "A satellite falls all the time. It is so fast that the ground curves away.", "Watch the space station in the evening. NASA gives the times."]),
  blue: both([GOLD, PINK],
    ["Dlaczego niebo jest niebieskie?", "Jak wysoko stoi Słońce? Liczba to stopnie.",
      [["s", "jak mocno powietrze rozrzuca światło"], ["λ", "długość fali, czyli kolor światła"]],
      "Powietrze rozrzuca niebieskie światło najmocniej. O zachodzie do oka dolatuje głównie czerwone.", "Wlej kroplę mleka do szklanki wody i poświeć przez nią latarką."],
    ["Why is the sky blue?", "How high is the Sun? In degrees.",
      [["s", "how strongly air scatters light"], ["λ", "the wavelength, that is the colour"]],
      "Air scatters blue light the most. At sunset mostly red light reaches your eye.", "Add a drop of milk to a glass of water. Shine a torch through it."]),
  thunder: both([ORANGE, BLUE, PINK],
    ["Jak daleko jest burza?", "Ile sekund mija od błysku do grzmotu?",
      [["d", "odległość do burzy"], ["v", "prędkość dźwięku"], ["t", "czas od błysku do grzmotu"]],
      "Światło widzisz od razu. Dźwięk potrzebuje około trzech sekund na kilometr.", "Gdy słyszysz grzmot, wejdź do domu. Tam policz sekundy od błysku."],
    ["How far is the storm?", "How many seconds from the flash to the thunder?",
      [["d", "distance to the storm"], ["v", "speed of sound"], ["t", "time from the flash to the thunder"]],
      "You see the light at once. Sound needs about three seconds per kilometre.", "When you hear thunder, go indoors. Count the seconds there."]),
};
export const AGES = { season: "7+", moon: "7+", tide: "9+", orbit: "9+", blue: "7+", thunder: "7+" };
