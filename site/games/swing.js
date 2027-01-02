// How to swing high: small pushes in the rhythm of the swing add up (resonance).
import { W, H, WHITE, INK, GRAY, LINE, BLUE, ORANGE, GREEN, YELLOW, PINK, tint, clamp } from "../kit.js";

const G = 9.81, L = 2, DRAG = 0.06, PUSH = 0.4, TOP = { x: 300, y: 70 }, ROPE = 290, HIGH = 52 * Math.PI / 180; // m/s^2, m, 1/s, rad/s

export const words = {
  pl: { goal: "Rozhuśtaj potwora aż do pączka!", push: "Pchnij!", good: "Świetnie! Huśtawka leci wyżej.", bad: "Ojej! To pchnięcie ją zatrzymało.",
    win: "Mniam! Małe pchnięcia zrobiły wielki lot." },
  en: { goal: "Swing the monster up to the doughnut!", push: "Push!", good: "Great! The swing flies higher.", bad: "Oops! That push has slowed it down.",
    win: "Yum! Small pushes made a big flight." },
};

// The model: the angle a and the speed v of a pendulum, one small step of time.
function step(s, dt, drag = DRAG) {
  const f = ([a, v]) => [v, -G / L * Math.sin(a) - drag * v], add = (x, y, k) => [x[0] + k * y[0], x[1] + k * y[1]], x = [s.a, s.v];
  const k1 = f(x), k2 = f(add(x, k1, dt / 2)), k3 = f(add(x, k2, dt / 2)), k4 = f(add(x, k3, dt));
  s.a += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
  s.v += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
}
const height = s => Math.acos(clamp(Math.cos(s.a) - s.v * s.v * L / (2 * G), -1, 1)); // the angle that the swing can reach now

export function check() {
  const a0 = 0.7, s = { a: a0, v: 0 };
  let t = 0;
  while (s.a > 0) { step(s, 1e-4, 0); t += 1e-4; } // a quarter of the period
  let [a, g] = [1, Math.cos(a0 / 2)]; // the second way: the period from the arithmetic-geometric mean
  for (let i = 0; i < 8; i++) [a, g] = [(a + g) / 2, Math.sqrt(a * g)];
  const period = 2 * Math.PI * Math.sqrt(L / G) / a;
  if (Math.abs(4 * t - period) > 1e-3) throw new Error(`period ${4 * t} s, the formula gives ${period} s`);
}

export default function start(kit) {
  const s = { a: -0.16, v: 0 }, game = { s };
  let best = 0.16, arm = 0, flash = 0, good = true, eaten = 0;
  function push() {
    if (eaten) return;
    const before = height(s);
    arm = 0.35;
    s.v += PUSH;
    good = height(s) > before;
    flash = 0.6;
    kit.sound(good ? "boing" : "oops");
    kit.say(good ? "good" : "bad");
  }
  const button = kit.button("push", push);
  return Object.assign(game, {
    down: push,
    key: name => { if (name === "ok") push(); },
    draw(p, t, dt) {
      for (let i = 0; i < 8; i++) step(s, dt / 8);
      arm = Math.max(0, arm - dt);
      flash = Math.max(0, flash - dt);
      best = Math.max(best * (1 - 0.02 * dt), Math.abs(s.a));
      if (!eaten && s.a >= HIGH) { eaten = t; button.set({ off: true }); kit.sound("burp"); kit.win(); }
      const seat = a => [TOP.x + ROPE * Math.sin(a), TOP.y + ROPE * Math.cos(a)], [x, y] = seat(s.a), [dx, dy] = seat(HIGH + 0.19);
      p.clear("#dff0ff");
      p.circle(70, 80, 34, { fill: YELLOW });
      p.rect(0, 440, W, 80, { fill: tint(GREEN, 0.45) });
      for (const side of [-1, 1]) p.line(TOP.x + side * 20, TOP.y - 20, TOP.x + side * 150, 470, { color: "#8a5a2b", width: 14 });
      p.line(TOP.x - 70, TOP.y - 16, TOP.x + 70, TOP.y - 16, { color: "#8a5a2b", width: 16 });
      // how high the swing has flown, and the place to push
      p.arc(TOP.x, TOP.y, ROPE + 62, Math.PI / 2 - best, Math.PI / 2 + best, { color: ORANGE, width: 9 });
      p.arc(TOP.x, TOP.y, ROPE + 62, Math.PI / 2 - HIGH - 0.1, Math.PI / 2 - best, { color: LINE, width: 9, dash: [2, 14] });
      if (!eaten) { p.circle(dx, dy, 27, { fill: "#e9a15b", color: "#8a5a2b", width: 3 }); p.circle(dx, dy, 21, { fill: tint(PINK, 0.45) }); p.circle(dx, dy, 9, { fill: "#dff0ff", color: "#8a5a2b", width: 3 }); }
      p.at(TOP.x, TOP.y, { angle: -s.a }, q => {
        for (const side of [-1, 1]) q.line(side * 26, 0, side * 26, ROPE, { color: INK, width: 4 });
        q.rect(-46, ROPE, 92, 12, { r: 5, fill: "#8a5a2b", color: INK, width: 3 });
        q.blob(0, ROPE - 42, 42, { fill: "#3aa17e", t, squash: 1 + 0.1 * Math.abs(s.v), mood: eaten ? "silly" : flash && !good ? "dizzy" : Math.abs(s.a) > 0.5 ? "wow" : "happy" });
      });
      // the small brother pushes
      const px = 84, reach = arm ? 46 : 0;
      p.blob(px, 404, 27, { fill: BLUE, t, mood: flash ? (good ? "happy" : "wow") : "happy", look: { x, y } });
      p.line(px + 22, 396, px + 44 + reach, 380, { color: BLUE, width: 9 });
      p.circle(px + 48 + reach, 378, 9, { fill: BLUE });
      if (flash) p.text(good ? "+" : "−", px + 20, 345 - 30 * (0.6 - flash), 54, { bold: true, color: good ? GREEN : "#d4213d" });
    },
  });
}

export function* demo(game, kit) {
  const { s } = game;
  yield { tell: 0, wait: 2 };
  let told = 1;
  while (!kit.won) {
    if (s.v > 0 && s.a < 0 && height(s) < HIGH + 0.05) { // it comes back and starts to fly forward
      yield told < 5 ? { press: "push", tell: told++ } : { press: "push" };
      while (s.v > 0 && !kit.won) yield { wait: 0.03 };
    }
    yield { wait: 0.03 };
  }
  while (told < 5) yield { tell: told++ };
  yield { wait: 1.5 };
}
