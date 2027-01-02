// What a universe looks like when somebody turns its constants. Pure functions: no page, no canvas, no random numbers.
// A port to another language (Luau for Roblox) needs only this file and the numbers of tests/test_knobs.mjs.
//
// The five knobs are factors: 1 is our universe, 10 makes the constant ten times as large.
//     G gravity    c speed of light    h quantum (Planck) constant    e electric charge    m mass of the electron
// The mass of the proton stays, so it is the measure of the others. Nothing depends on the knobs one by one: everything that
// has no unit follows from three numbers, alpha, alphaG and beta. The mission "twins" lets the child find that out.
//
// Stars and planets: F. C. Adams, "The degree of fine-tuning in our universe", https://arxiv.org/abs/1902.03928,
// appendix A (A.1, A.4, A.5) and equations 139, 170 and 173. These are estimates of the order of magnitude. The scales of a planet
// are fixed by two facts: 300 Earths is the largest cold planet (Jupiter, same paper), and a planet of 1/10 Earth loses its air (Mars).

export const SI = { // CODATA 2022, https://physics.nist.gov/cuu/Constants/; the Sun and the Earth: https://pdg.lbl.gov
  G: 6.6743e-11, c: 299792458, h: 6.62607015e-34, e: 1.602176634e-19, m: 9.1093837139e-31,
  proton: 1.67262192595e-27, epsilon0: 8.8541878188e-12, sun: 1.98841e30, earth: 5.97217e24, earthRadius: 6.3781e6,
};
export const KNOBS = ["G", "c", "h", "e", "m"];
export const HOME = Object.freeze({ G: 1, c: 1, h: 1, e: 1, m: 1 });
export const RANGE = 1000; // a knob goes from 1/1000 to 1000
const JUMP = 0.25; // a child jumps a quarter of its height

// The three numbers without a unit.
export function pure(k) {
  const G = SI.G * k.G, c = SI.c * k.c, hbar = SI.h * k.h / (2 * Math.PI), e = SI.e * k.e;
  return {
    alpha: e * e / (4 * Math.PI * SI.epsilon0 * hbar * c), // the strength of electricity
    alphaG: G * SI.proton ** 2 / (hbar * c), // the strength of gravity between two protons
    beta: SI.m * k.m / SI.proton, // the electron against the proton
  };
}
const OURS = pure(HOME);

// The size of an atom (Bohr radius, m), the energy that holds it (J) and the red line of hydrogen (m).
export function atom(k) {
  const hbar = SI.h * k.h / (2 * Math.PI), m = SI.m * k.m, c = SI.c * k.c, { alpha } = pure(k);
  const size = hbar / (m * c * alpha), energy = m * (c * alpha) ** 2 / 2;
  return { size, energy, line: SI.h * k.h * c / (energy * (1 / 4 - 1 / 9)) };
}

// Everything the game shows. The Sun and the Earth keep their atoms; only the constants change.
export function world(k) {
  const { alpha, alphaG, beta } = pure(k), a = atom(k), a0 = atom(HOME), ratio = (alpha / alphaG) / (OURS.alpha / OURS.alphaG);
  const scale = alphaG ** -1.5 * SI.proton; // A.1, the mass scale of stars
  const lightest = 0.5 * beta ** -0.75 * alpha ** 1.5 * scale, heaviest = 50 * scale; // A.4 and A.5
  const radius = SI.earthRadius * a.size / a0.size, mass = SI.earth, biggest = 300 * ratio ** 1.5; // in Earths
  const hole = 2 * SI.G * k.G * mass / (SI.c * k.c) ** 2;
  // 139 with the opacity of free electrons: t ~ kappa hbar^3 c^4 G^-4, kappa ~ (alpha hbar / (m c))^2
  const life = (alpha / OURS.alpha * k.h / (k.m * k.c)) ** 2 * k.h ** 3 * k.c ** 4 * k.G ** -4;
  return {
    alpha, alphaG, beta, atom: a.size / a0.size, line: a.line * 1e9, // nm
    relativistic: alpha >= 1, // Dirac: an electron needs Z alpha < 1, so here not even hydrogen holds
    elements: Math.min(118, Math.floor(1 / alpha)), // the heaviest atom with Z alpha < 1; 118 elements are known
    jump: JUMP * ratio, // in heights of the jumper: the energy of muscles ~ e^2 / a per atom, the weight ~ G / a^2, the height ~ a
    gravity: k.G * (a0.size / a.size) ** 2, // how heavy everything feels on the planet
    radius: radius / SI.earthRadius,
    hole: hole / radius, // 1: the planet hides behind its own horizon
    planet: hole >= radius ? "hole" : biggest < 1 ? "crushed" : 0.1 * ratio ** 1.5 > 1 ? "airless" : "good",
    star: lightest > heaviest ? "none" : SI.sun < lightest ? "dark" : SI.sun > heaviest ? "wild" : "shines",
    life: 1e10 * life, // years of the Sun
    lightest: lightest / SI.sun, heaviest: heaviest / SI.sun,
  };
}

// The colour of glowing hydrogen for a human eye; null when the eye does not see it.
export function colour(nm) {
  if (!(nm >= 380 && nm <= 750)) return null;
  const stops = [[380, 97, 0, 158], [440, 40, 40, 255], [490, 0, 220, 235], [520, 0, 200, 60], [580, 250, 225, 0], [610, 255, 140, 0], [656, 255, 30, 30], [750, 140, 0, 0]];
  const i = Math.min(stops.length - 2, stops.findLastIndex(s => s[0] <= nm)), [a, b] = [stops[i], stops[i + 1]], u = (nm - a[0]) / (b[0] - a[0]);
  return "#" + [1, 2, 3].map(j => Math.round(a[j] + (b[j] - a[j]) * u).toString(16).padStart(2, "0")).join("");
}

// One short name for the whole universe: the page has a picture and a sentence for each of them.
export function kind(w) {
  if (w.planet === "hole") return "hole";
  if (w.relativistic) return "noatoms";
  if (w.planet === "crushed") return "crushed";
  if (w.star === "none" || w.star === "dark") return "dark";
  if (w.star === "wild") return "wild";
  if (w.planet === "airless") return "airless";
  if (w.life < 1e8) return "hasty"; // the Sun burns out before anything can grow
  if (w.elements < 20) return "simple"; // no iron and no calcium: only light atoms hold
  return Math.abs(Math.log(w.jump / JUMP)) < 0.02 && Math.abs(Math.log(w.atom)) < 0.02 && Math.abs(Math.log(w.alpha / OURS.alpha)) < 0.02 && Math.abs(Math.log(w.life / 1e10)) < 0.1 ? "home" : "garden";
}
export const KINDS = ["home", "garden", "airless", "hasty", "simple", "wild", "dark", "crushed", "noatoms", "hole"];

// A universe from five numbers between 0 and 1, for example from dice. wide: how many powers of ten a knob may move.
export const roll = (numbers, wide = 1.5) => Object.fromEntries(KNOBS.map((name, i) => [name, 10 ** ((2 * numbers[i] - 1) * wide)]));

// A planet pulled by any force towards the star: force(r) is the pull for a mass of 1, r = 1 is the start, v the speed across.
// With the pull 1 at the start the speed 1 gives a circle. Velocity Verlet keeps the energy, so an ellipse stays an ellipse.
// Returns points; it stops when the planet leaves or meets the star.
export function orbit(force, { v = 1, turns = 6, steps = 400, far = 4, near = 0.03 } = {}) {
  const f1 = force(1), pull = Number.isFinite(f1) ? Math.abs(f1) : 0, speed = v, dt = 2 * Math.PI / Math.max(1, Math.sqrt(pull)) / steps;
  let [x, y, vx, vy] = [1, 0, 0, speed], end = "flies";
  const acceleration = () => { const r = Math.hypot(x, y), f = force(r); return [-f * x / r, -f * y / r]; }, points = [[x, y]];
  let [ax, ay] = acceleration();
  for (let i = 0; i < turns * steps; i++) {
    vx += ax * dt / 2; vy += ay * dt / 2; x += vx * dt; y += vy * dt;
    [ax, ay] = acceleration();
    vx += ax * dt / 2; vy += ay * dt / 2;
    const r = Math.hypot(x, y);
    if (![x, y, vx, vy].every(Number.isFinite)) { end = "unknown"; break; }
    points.push([x, y]);
    if (r > far) { end = "leaves"; break; }
    if (r < near) { end = "meets"; break; }
  }
  return { points, end };
}

// What the path looks like: "circle", "ellipse" (it closes after one turn, the star is off the centre), "spring" (the star is in the centre),
// "flower" (it never closes), or the end of the flight: "leaves", "meets", "unknown".
export function shape({ points, end }) {
  if (end !== "flies") return end;
  const r = points.map(([x, y]) => Math.hypot(x, y)), low = Math.min(...r), high = Math.max(...r), turns = [];
  if (high / low < 1.05) return "circle";
  let angle = 0, last = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const a = Math.atan2(points[i][1], points[i][0]);
    angle += Math.atan2(Math.sin(a - last), Math.cos(a - last));
    last = a;
    if (r[i] > r[i - 1] && r[i] >= r[i + 1]) turns.push(angle); // the farthest places
    if (turns.length === 2) break;
  }
  if (turns.length < 2) return "flower";
  const step = turns[1] - turns[0], off = x => Math.abs(step - x);
  return off(2 * Math.PI) < 0.06 ? "ellipse" : off(Math.PI) < 0.06 ? "spring" : "flower";
}
