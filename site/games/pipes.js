// Why does water rush in a narrow pipe? The same water must pass every cut, and at a fork it splits between the valves.
import { W, H, WHITE, INK, BLUE, GREEN, PINK, tint, clamp } from "../kit.js";

const PUMP = 12, OPEN = 4, WIDE = 48, PIPE = 28, ROOMS = [102, 300, 498]; // litres a minute, valve steps, px, px
const PACE = 40 * WIDE * WIDE / PUMP, DOT = 26 * 24 * 24 / 2; // drawing: px/s of the water, and px^3 of water that one dot shows

export const words = {
  pl: { goal: "Pokręć zawory. Każdy pokój chce swoją wodę.", width: "Grubość środkowej rury", room: "Dobrze! Ten pokój ma swoją wodę.",
    all: "Jeden zawór zmienia wodę we wszystkich pokojach.", narrow: "Węziej, więc woda pędzi!", broad: "Szerzej, więc woda płynie wolniej.",
    next: "Brawo! Teraz chcą inaczej.", win: "Chlup! Wszystkie pokoje mają ciepłą wodę." },
  en: { goal: "Turn the valves. Each room wants its own water.", width: "Width of the middle pipe", room: "Good! This room has its water.",
    all: "One valve changes the water in every room.", narrow: "Narrower, so the water rushes!", broad: "Wider, so the water flows slower.",
    next: "Well done! Now they want something else.", win: "Splash! Every room has its warm water." },
};

// The model: three ways side by side. A way opened k steps lets through k times more, so the flow splits in proportion to k.
const split = (flow, k) => k.map(x => flow * x / (k[0] + k[1] + k[2]));
const speed = (flow, d) => PACE * flow / (d * d); // flow divided by the cross-section, which grows with d squared
const lanes = d => Math.max(1, Math.round(d / 12)), spacing = d => lanes(d) * DOT / (d * d);

function solve(rows) { // Gauss-Jordan elimination: each row is the factors and then the right side
  for (let i = 0; i < rows.length; i++) {
    const pivot = rows.findIndex((r, j) => j >= i && Math.abs(r[i]) > 1e-12);
    [rows[i], rows[pivot]] = [rows[pivot], rows[i]];
    rows = rows.map((r, j) => j === i ? r.map(v => v / r[i]) : r.map((v, c) => v - r[i] / rows[i][i] * rows[i][c]));
  }
  return rows.map(r => r.at(-1));
}

export function check() {
  for (let n = 0; n < OPEN ** 3; n++) {
    const k = [0, 1, 2].map(i => 1 + Math.floor(n / OPEN ** i) % OPEN);
    // the second way: unknown pressure p at the fork and three flows; each flow is k * p, and together they make the pump
    const [, ...exact] = solve([[-k[0], 1, 0, 0, 0], [-k[1], 0, 1, 0, 0], [-k[2], 0, 0, 1, 0], [0, 1, 1, 1, PUMP]]);
    split(PUMP, k).forEach((q, i) => { if (Math.abs(q - exact[i]) > 1e-9) throw new Error(`valves ${k}: way ${i} gets ${q}, the equations give ${exact[i]}`); });
  }
  const passing = d => speed(PUMP, d) * lanes(d) / spacing(d); // dots that cross one cut in a second
  for (let d = 16; d <= WIDE; d += 2)
    if (Math.abs(passing(d) - passing(WIDE)) > 1e-9) throw new Error(`the pipe ${d} wide carries ${passing(d)} dots a second, the wide one ${passing(WIDE)}`);
}

export default function start(kit) {
  const round = list => kit.shuffle(list);
  const rounds = [[4, 4, 4], round([6, 3, 3]), round([6, 4, 2])];
  const game = { k: [1, 3, 2], need: rounds[0], d: 24 };
  let n = 0, hold = 0, turned = false, chosen = -1;
  const flows = () => split(PUMP, game.k), fits = (q, i) => Math.abs(q - game.need[i]) < 0.05;
  const phase = Array(11).fill(0);
  kit.round(1, 3);
  kit.slider("width", { min: 16, max: WIDE, step: 2, value: game.d }, v => {
    if (v !== game.d) kit.say(v < game.d ? "narrow" : "broad");
    game.d = v;
  });
  function turn(i, by = 1) {
    const before = flows().filter(fits).length;
    game.k[i] = (game.k[i] - 1 + by + OPEN) % OPEN + 1;
    kit.sound("tick");
    if (kit.won) return;
    if (flows().filter(fits).length > before) { kit.sound("splash"); kit.say("room"); }
    else if (!turned) kit.say("all");
    turned = true;
  }
  return Object.assign(game, {
    down: p => {
      const i = ROOMS.findIndex(x => Math.abs(p.x - x - 25) < 70 && Math.abs(p.y - 305) < 55);
      if (i >= 0) turn(i);
    },
    key: name => {
      if (name === "left" || name === "right") chosen = chosen < 0 ? 0 : (chosen + (name === "right" ? 1 : 2)) % 3;
      else { chosen = Math.max(0, chosen); turn(chosen, name === "down" ? -1 : 1); }
    },
    draw(p, t, dt) {
      const q = flows(), d = game.d;
      if (!kit.won) {
        hold = q.every(fits) ? hold + dt : 0;
        if (hold > 1.5) {
          hold = 0;
          if (n === 2) { kit.sound("splash"); kit.win(); }
          else { game.need = rounds[++n]; kit.round(n + 1, 3); kit.sound("pop"); kit.say("next"); }
        }
      }
      p.clear("#eef3fa");

      // the pipes: first every wall, then every inside, so that the joints are open
      const top = 462 - d / 2, low = 462 + d / 2;
      const main = [[70, 438], [214, 438], [230, top], [410, top], [426, 438], [574, 438], [574, 486], [426, 486], [410, low], [230, low], [214, 486], [70, 486]];
      const tubes = [...ROOMS.map(x => [x - 14, 220, PIPE, 166]), [88, 358, 486, PIPE], [546, 358, PIPE, 104]];
      p.path(main, { close: true, color: INK, width: 9 });
      for (const [x, y, w, h] of tubes) p.rect(x, y, w, h, { color: INK, width: 9 });
      p.path(main, { fill: tint(BLUE, 0.8) });
      for (const [x, y, w, h] of tubes) p.rect(x, y, w, h, { fill: tint(BLUE, 0.8) });

      // the water: streaks that are longer where it is faster
      const rest = PUMP - q[2];
      const ways = [[80, 462, 218, 462, PUMP, WIDE], [228, 462, 412, 462, PUMP, d], [424, 462, 552, 462, PUMP, WIDE], [560, 456, 560, 378, PUMP, PIPE],
        [552, 372, 502, 372, PUMP, PIPE], [494, 372, 304, 372, rest, PIPE], [296, 372, 106, 372, q[0], PIPE],
        ...ROOMS.map((x, i) => [x, 364, x, 226, q[i], PIPE])];
      ways.forEach(([ax, ay, bx, by, flow, wide], w) => {
        const v = speed(flow, wide), gap = spacing(wide), length = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / length, uy = (by - ay) / length;
        phase[w] = (phase[w] + v * dt) % (gap * 1000);
        const count = lanes(wide), tail = clamp(v * 0.06, 1, 18);
        for (let lane = 0; lane < count; lane++) {
          const side = (lane - (count - 1) / 2) * (wide - 4) / count;
          for (let s = (phase[w] + lane * gap / 2) % gap; s < length; s += gap) {
            const back = Math.max(0, s - tail);
            p.line(ax + ux * back - uy * side, ay + uy * back + ux * side, ax + ux * s - uy * side, ay + uy * s + ux * side, { color: BLUE, width: 6 });
          }
        }
      });

      // the pump pushes the same amount, always
      p.circle(48, 462, 42, { fill: "#8b93a3", color: INK, width: 4 });
      for (let i = 0; i < 3; i++) p.arc(48, 462, 33, 5 * t + i * 2.09, 5 * t + i * 2.09 + 1.1, { color: WHITE, width: 6 });
      p.face(48, 462, 27, { t, mood: kit.won ? "silly" : "happy" });

      // the valves: a gate inside the pipe, a wheel and the number of steps as dots
      ROOMS.forEach((x, i) => {
        const shut = PIPE * (1 - game.k[i] / OPEN) / 2;
        if (shut > 0) for (const gx of [x - 14, x + 14 - shut]) p.rect(gx, 298, shut, 14, { fill: INK });
        p.line(x + 16, 305, x + 46, 305, { color: INK, width: 8 });
        p.circle(x + 50, 301, 26, { fill: tint(PINK, 0.7), color: PINK, width: 6 });
        for (let j = 0; j < 3; j++) {
          const a = game.k[i] * 0.52 + j * 1.047;
          p.line(x + 50 - 24 * Math.cos(a), 301 - 24 * Math.sin(a), x + 50 + 24 * Math.cos(a), 301 + 24 * Math.sin(a), { color: PINK, width: 5 });
        }
        for (let j = 0; j < OPEN; j++) p.circle(x + 29 + 14 * j, 342, 5.5, { fill: j < game.k[i] ? PINK : WHITE, color: PINK, width: 2 });
        if (chosen === i) p.circle(x + 50, 301, 36, { color: INK, width: 4, dash: [6, 8] });
      });

      // the rooms: a monster in a tub, and a glass that shows how much water comes in one minute
      ROOMS.forEach((x, i) => {
        const left = 6 + 198 * i, ok = fits(q[i], i), level = y => 192 - 18 * y;
        p.rect(left, 8, 192, 218, { r: 14, fill: "#f7efe2", color: INK, width: 4 });
        p.blob(left + 52, 142, 34, { fill: "#8e5bd0", t: t + i, feet: false, mood: ok ? "happy" : q[i] > game.need[i] ? "wow" : "flat" });
        p.rect(left + 8, 160, 90, 46, { r: 20, fill: WHITE, color: INK, width: 4 });
        const deep = clamp(34 * q[i] / game.need[i], 4, 40);
        p.rect(left + 14, 201 - deep, 78, deep, { r: Math.min(14, deep / 2), fill: tint(BLUE, 0.25) });
        if (q[i] > game.need[i] + 0.05) for (const side of [-1, 1]) for (let j = 0; j < 3; j++) {
          const u = (t * 1.6 + j / 3) % 1;
          p.circle(left + 52 + side * (42 + 5 * u), 158 - 40 * u + 44 * u * u, 5, { fill: BLUE });
        }
        if (ok) {
          for (let j = 0; j < 3; j++) p.arc(left + 28 + 25 * j, 92 - 5 * Math.sin(3 * t + j * 2), 9, 0.5 * Math.PI, 1.9 * Math.PI, { color: tint(BLUE, 0.4), width: 4 }); // steam
          p.circle(left + 30, 40, 22, { fill: GREEN });
          p.path([[left + 20, 40], [left + 28, 49], [left + 42, 31]], { color: WHITE, width: 6 });
        }
        p.rect(left + 140, 40, 30, 154, { r: 6, fill: WHITE, color: INK, width: 3 });
        p.rect(left + 143, level(q[i]), 24, 192 - level(q[i]), { fill: BLUE });
        p.line(left + 128, level(game.need[i]), left + 182, level(game.need[i]), { color: INK, width: 5, dash: [9, 6] });
        p.text(kit.num(game.need[i]), left + 122, level(game.need[i]), 30, { align: "right", bold: true });
        p.text(kit.num(q[i], Math.abs(q[i] - Math.round(q[i])) < 0.05 ? 0 : 1), left + 155, 210, 24, { bold: true, color: BLUE });
      });
    },
  });
}

export function* demo(game, kit) {
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const solveRoom = function* () { // open each valve in the ratio of the wishes
    const need = game.need, unit = need.reduce(gcd);
    for (let i = 0; i < 3; i++)
      while (game.k[i] !== need[i] / unit) yield { tap: { x: ROOMS[i] + 50, y: 301 }, for: 0.5 };
    while (game.need === need && !kit.won) yield { wait: 0.1 };
  };
  yield { tell: 0, wait: 1.5 };
  yield { tell: 1, wait: 1 };
  yield { tell: 2, slide: ["width", 16], for: 2 };
  yield { wait: 1.5 };
  yield { slide: ["width", 24], for: 1 };
  yield { tell: 3, wait: 1 };
  yield { tell: 4, tap: { x: ROOMS[1] + 50, y: 301 }, for: 1 };
  yield* solveRoom();
  yield { tell: 5, wait: 1 };
  yield* solveRoom();
  yield* solveRoom();
  yield { wait: 1.5 };
}
