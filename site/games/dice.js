// Make your own die: x -> (a*x + c) mod m. The machine only pretends to be random, and the child can see when it repeats.
import { W, WHITE, INK, GRAY, LINE, BLUE, ORANGE, GREEN, PINK, YELLOW, tint, clamp, ease } from "../kit.js";

const SIZES = { min: 6, max: 18, step: 6 }, TIMES = { min: 2, max: 13, step: 1 }, PLUS = { min: 0, max: 11, step: 1 }; // sizes are multiples of six, so a full circle is a fair die
const LONGEST = SIZES.max, BEAT = 0.35, THROWS = 36, SHOWN = 20; // s per roll
const PAINT = ["#d4213d", ORANGE, YELLOW, GREEN, BLUE, "#8e5bd0"];
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]] };
PIPS[5] = [...PIPS[4], [0, 0]];
PIPS[6] = [...PIPS[4], [-1, 0], [1, 0]];

export const words = {
  pl: { goal: "Zbuduj kostkę, która długo się nie powtarza.", times: "Mnożę przez", plus: "Dodaję", size: "Pola w kole", planet: "Losuj planetę",
    short: "Ojej! Maszynka tańczy w małym kółku.", mid: "Kółko urosło! Da się jeszcze dłuższe?", full: "Wszystkie pola odwiedzone! Teraz wylosuj planetę.",
    same: "Ta kostka ma krótkie kółko. Planety będą wracać.", hint: "Spróbuj mnożyć przez siedem. Potem zmieniaj dodawanie.", win: "Brawo! Twoja kostka stworzyła nową planetę." },
  en: { goal: "Build a die that does not repeat for long.", times: "Times", plus: "Plus", size: "Places in the circle", planet: "Roll a planet",
    short: "Oops! The machine dances in a tiny circle.", mid: "The circle has grown! Can it be longer?", full: "All places visited! Now roll a planet.",
    same: "This die has a short circle. Planets will come back.", hint: "Try multiplying by seven. Then change the adding.", win: "Hooray! Your die has made a new planet." },
};

// The model: a number jumps round a circle of m places until it comes to a place it has seen before.
const next = (x, a, c, m) => (a * x + c) % m;
const face = (x, m) => Math.floor(x * 6 / m) + 1;
function orbit(a, c, m, x) {
  const path = [], seen = new Map();
  while (!seen.has(x)) { seen.set(x, path.length); path.push(x); x = next(x, a, c, m); }
  const tail = seen.get(x);
  return { path, tail, period: path.length - tail };
}

const gcd = (x, y) => y ? gcd(y, x % y) : x;
const primes = n => [2, 3, 5, 7, 11, 13, 17].filter(p => n % p === 0); // enough for m <= 18
// the theorem of Hull and Dobell: every place is visited exactly when these three things are true
const theorem = (a, c, m) => gcd(m, c) === 1 && primes(m).every(p => (a - 1) % p === 0) && (m % 4 !== 0 || (a - 1) % 4 === 0);

export function check() {
  let longest = 0;
  for (let m = SIZES.min; m <= SIZES.max; m += SIZES.step) for (let a = TIMES.min; a <= TIMES.max; a++) for (let c = PLUS.min; c <= PLUS.max; c++) {
    for (let x = 0; x < m; x++) {
      const { path, tail, period } = orbit(a, c, m, x);
      longest = Math.max(longest, period);
      if ((period === m) !== theorem(a, c, m)) throw new Error(`x -> (${a}x + ${c}) mod ${m} from ${x}: circle of ${period}, Hull and Dobell say otherwise`);
      if (period < m) continue;
      const counts = [0, 0, 0, 0, 0, 0];
      for (const y of path.slice(tail)) counts[face(y, m) - 1]++;
      if (counts.some(n => n !== m / 6)) throw new Error(`a full circle of ${m} must show every face ${m / 6} times`);
    }
  }
  if (longest !== LONGEST) throw new Error(`the longest circle is ${longest}, the game says ${LONGEST}`);
}

export default function start(kit) {
  const seed = kit.int(0, 5), lazy = [];
  for (let a = TIMES.min; a <= TIMES.max; a++) for (let c = PLUS.min; c <= PLUS.max; c++) if ([2, 3].includes(orbit(a, c, LONGEST, seed).period)) lazy.push([a, c]);
  const [a0, c0] = kit.pick(lazy);
  const game = { a: a0, c: c0, m: LONGEST, planet: null };
  let o, rolls, step, clock, said, tries = 0, born = 0, now = 0;

  const place = i => o.path[i < o.path.length ? i : o.tail + (i - o.tail) % o.period]; // where the number is after i jumps
  function roll() { // throw once: the machine jumps and the place becomes a face of the die
    const f = face(place(step++), game.m);
    if (rolls.length < THROWS) rolls.push(f);
    return f;
  }
  function machine() {
    o = orbit(game.a, game.c, game.m, seed % game.m);
    rolls = []; step = 0; clock = 0; said = false;
    roll();
  }
  machine();
  const done = () => rolls.length > o.path.length;

  const sliders = {};
  for (const [name, key, range] of [["times", "a", TIMES], ["plus", "c", PLUS], ["size", "m", SIZES]]) {
    sliders[key] = kit.slider(name, { ...range, value: game[key] }, value => {
      if (game[key] === value) return;
      game[key] = value;
      machine();
      kit.sound("tick");
    });
  }
  const nudge = (key, d) => { const s = sliders[key], v = clamp(game[key] + d, s.min, s.max); s.set({ value: v }); s.fn(v); };
  function planet() {
    game.planet = [roll(), roll(), roll()]; // size, colour, moons
    born = now;
    kit.sound("boing");
    if (o.period === LONGEST) kit.win(); else kit.say("same");
  }
  kit.button("planet", planet);

  function die(p, x, y, s, f, fill = WHITE) {
    p.rect(x - s / 2, y - s / 2, s, s, { r: s / 5, fill, color: INK, width: 2 });
    for (const [dx, dy] of PIPS[f]) p.circle(x + dx * s * 0.27, y + dy * s * 0.27, s * 0.09, { fill: INK });
  }
  const spot = (x, r = 112) => [140 + r * Math.sin(2 * Math.PI * x / game.m), 160 - r * Math.cos(2 * Math.PI * x / game.m)];

  return Object.assign(game, {
    done, // the circle has closed
    down: at => { if (at.y > 360) planet(); },
    key: name => name === "ok" ? planet() : nudge(name === "left" || name === "right" ? "a" : "c", name === "right" || name === "up" ? 1 : -1),
    draw(p, t, dt) {
      now = t;
      clock += dt;
      if (clock > BEAT && (rolls.length < THROWS || step < 2 * o.path.length)) { clock = 0; roll(); }
      if (done() && !said) {
        said = true;
        if (o.period === LONGEST) { kit.sound("pop"); kit.say("full"); }
        else if (++tries % 5 === 0) kit.say("hint");
        else { kit.sound("squeak"); kit.say(o.period <= 3 ? "short" : "mid"); }
      }
      p.clear("#f3f5f8");

      // the circle of places, the jumps so far and the monster that jumps
      p.circle(140, 160, 112, { color: LINE });
      const walked = Math.min(step, o.path.length + 1);
      for (let i = 1; i < walked; i++) p.line(...spot(place(i - 1), 96), ...spot(place(i), 96), { color: i > o.tail ? BLUE : tint(BLUE, 0.6), width: 4 });
      const seen = new Set(o.path.slice(0, step));
      for (let x = 0; x < game.m; x++) {
        const [px, py] = spot(x);
        p.circle(px, py, 17, { fill: seen.has(x) ? tint(BLUE, 0.65) : WHITE, color: seen.has(x) ? BLUE : GRAY, width: 2 });
        p.text(x, px, py, 22);
      }
      p.text(`×${game.a}  +${game.c}`, 140, 160, 30, { bold: true, color: BLUE, halo: "#f3f5f8" });
      const u = ease(clock / BEAT), from = place(Math.max(0, step - 2)), to = place(step - 1);
      const [bx, by] = spot(from + u * ((to - from + game.m) % game.m)); // it hops round the circle, never across the sum
      const short = done() && o.period <= 3;
      p.blob(bx, by - 12 * Math.sin(Math.PI * u) - 20, 18, { fill: "#8e5bd0", t, mood: short ? "dizzy" : done() && o.period === LONGEST ? "silly" : "happy" });

      // how often each face has come
      const counts = [1, 2, 3, 4, 5, 6].map(f => rolls.filter(r => r === f).length), last = rolls.at(-1);
      for (let f = 1; f <= 6; f++) {
        const x = 262 + 50 * f, n = counts[f - 1], h = 6 * n;
        if (n) p.rect(x - 18, 262 - h, 36, h, { r: 4, fill: f === last && rolls.length < THROWS ? ORANGE : tint(ORANGE, 0.4) });
        p.text(n, x, 246 - h, 22, { bold: true });
        die(p, x, 286, 36, f);
      }

      // the rolls in order; behind the pink line everything comes back
      const closes = o.tail + o.period;
      for (let i = 0; i < Math.min(SHOWN, rolls.length); i++) die(p, 15 + 30 * i, 335, 26, rolls[i], i >= closes ? "#c9ced6" : WHITE);
      if (rolls.length > closes) {
        p.line(30 * closes, 312, 30 * closes, 358, { color: PINK, width: 6 });
        p.arrow(30 * closes, 312, 30 * o.tail + 4, 312, { color: PINK, width: 4 });
      }

      // the planet that the die makes: size, colour, moons
      p.rect(0, 364, W, 156, { fill: INK });
      for (let i = 0; i < 30; i++) p.circle((i * 137) % 590 + 5, 372 + (i * 59) % 140, 2, { fill: WHITE });
      if (!game.planet) {
        p.circle(240, 444, 42, { color: LINE, dash: [8, 10] });
        p.text("?", 240, 444, 44, { color: WHITE, bold: true });
        return;
      }
      const [size, colour, moons] = game.planet, r = (12 + 6 * size) * ease((t - born) / 0.6), fill = PAINT[colour - 1];
      p.circle(240, 450, r, { fill, color: tint(fill, 0.5), width: 4 });
      p.ellipse(240 - r * 0.35, 450 - r * 0.3, r * 0.22, r * 0.18, { fill: tint(fill, 0.35) });
      for (let i = 0; i < moons; i++) {
        const a = t * 0.9 + 2 * Math.PI * i / moons;
        p.circle(240 + (r + 34) * Math.cos(a), 450 + (r * 0.35 + 14) * Math.sin(a), 8, { fill: "#e8e4d8" });
      }
      p.blob(240, 450 - r - 10, 11, { fill: GREEN, t, mood: "wow" });
      // which roll did what
      game.planet.forEach((f, i) => {
        const x = 430 + 62 * i;
        if (i === 0) { p.circle(x - 10, 416, 7, { color: WHITE }); p.circle(x + 10, 408, 15, { color: WHITE }); }
        else if (i === 1) p.circle(x, 412, 15, { fill, color: WHITE });
        else for (const [dx, dy] of [[-12, 6], [0, -8], [12, 6]]) p.circle(x + dx, 412 + dy, 7, { fill: "#e8e4d8" });
        die(p, x, 462, 44, f);
      });
    },
  });
}

export function* demo(game, kit) {
  let told = 0;
  const closed = function* () { while (!game.done()) yield { wait: 0.1 }; };
  yield { tell: told++, wait: 1 };
  yield { tell: told++, wait: 1 };
  yield* closed();
  yield { tell: told++, wait: 2 }; // the tiny dance
  yield { slide: ["times", 7], for: 1 };
  yield { slide: ["plus", 3], for: 0.8 };
  yield* closed();
  yield { wait: 1.5 };
  yield { slide: ["plus", 5], for: 0.8 };
  yield { tell: told++, wait: 1 };
  yield* closed();
  yield { tell: told++, wait: 1 };
  yield { tell: told++, wait: 3 };
  yield { tell: told++, press: "planet" };
  yield { wait: 2 };
  yield { tell: told++, wait: 1.5 };
}
