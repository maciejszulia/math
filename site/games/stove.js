// How does a stove know when to stop? It watches its own water and switches the fire (feedback with hysteresis).
import { W, H, WHITE, INK, GRAY, LINE, BLUE, ORANGE, GREEN, YELLOW, PINK, tint, shade, clamp } from "../kit.js";

const TAU = 9, HOT = 90, COLD = 10, LOW = 50, HIGH = 70, GOAL = 10; // s, degrees with the fire, degrees outside, the cozy band, s
const SAMPLE = 0.1, KEEP = 175; // the graph remembers the last 17.5 seconds

export const words = {
  pl: { goal: "Ogrzej domek! Dołóż do pieca albo zatrzymaj.", more: "Dołóż", stop: "Stop", low: "Włącz poniżej", high: "Wyłącz powyżej",
    hot: "Ale gorąco! Naciśnij Stop.", cold: "Brr, zimno! Dołóż do pieca.", nice: "Przytulnie! Tylko na jak długo?",
    try: "Masz dość klikania? Ustaw dwie kreski termostatu.", auto: "Teraz piec pilnuje się sam.", win: "Brawo! Piec sam pilnuje ciepła w domku." },
  en: { goal: "Warm the little house! Add wood or stop.", more: "Add wood", stop: "Stop", low: "Start below", high: "Stop above",
    hot: "So hot! Press Stop.", cold: "Brr, cold! Add wood to the stove.", nice: "Cozy! But for how long?",
    try: "Tired of clicking? Set the two thermostat lines.", auto: "Now the stove watches itself.", win: "Well done! The stove keeps the house warm by itself." },
};

// The model: the water loses heat in proportion to how much warmer it is than outside, and the fire adds a constant power.
// So it always walks towards HOT (fire on) or COLD (fire off). The thermostat switches the fire at its two lines.
function advance(s, dt) {
  if (s.auto) {
    if (s.T < s.low) s.on = true;
    else if (s.T > s.high) s.on = false;
  }
  const to = s.on ? HOT : COLD, middle = s.T + (to - s.T) * dt / (2 * TAU);
  s.T += (to - middle) * dt / TAU;
}

export function check() {
  for (const [T, on] of [[80, false], [10, true]]) {
    const s = { T, on }, to = on ? HOT : COLD, exact = to + (T - to) * Math.exp(-10 / TAU); // the second way: the exponential formula
    for (let i = 0; i < 2000; i++) advance(s, 0.005);
    if (Math.abs(s.T - exact) > 1e-4) throw new Error(`after 10 s: ${s.T} degrees, the formula gives ${exact}`);
  }
  const s = { T: 60, on: true, auto: true, low: 55, high: 65 }, starts = [];
  for (let i = 1; i <= 40000; i++) { const was = s.on; advance(s, 0.001); if (s.on && !was) starts.push(i * 0.001); }
  const period = TAU * (Math.log((HOT - s.low) / (HOT - s.high)) + Math.log((s.high - COLD) / (s.low - COLD)));
  for (let i = 1; i < starts.length; i++)
    if (Math.abs(starts[i] - starts[i - 1] - period) > 0.01) throw new Error(`one round of the thermostat takes ${starts[i] - starts[i - 1]} s, the formula gives ${period} s`);
  if (starts.length < 5) throw new Error("the thermostat does not switch");
}

export default function start(kit) {
  const s = { T: 20, on: false, auto: false, low: 30, high: 85 }, game = { s };
  let past = [], wait = 0, cozy = 0, changes = 0, zone = "cold", walk = 0;
  function press(on) {
    if (s.on !== on) changes++;
    s.on = on;
    s.auto = false;
    kit.sound(on ? "pop" : "tick");
    if (changes === 3 && low.hidden) { low.set({ hidden: false }); high.set({ hidden: false }); kit.say("try"); }
  }
  kit.button("more", () => press(true));
  kit.button("stop", () => press(false));
  function line(key, value) {
    if (!s.auto) { s.auto = true; kit.say("auto"); }
    s[key] = value;
    // the two lines never cross: one pushes the other
    if (key === "low" && s.high < value + 2) { s.high = value + 2; high.set({ value: s.high }); }
    if (key === "high" && s.low > value - 2) { s.low = value - 2; low.set({ value: s.low }); }
  }
  const low = kit.slider("low", { min: 30, max: 75, step: 1, value: s.low }, v => line("low", v));
  const high = kit.slider("high", { min: 40, max: 85, step: 1, value: s.high }, v => line("high", v));
  low.set({ hidden: true });
  high.set({ hidden: true });
  const Y = T => 250 - 2.5 * T, X = i => 44 + 3 * i;
  return Object.assign(game, {
    down: p => { if (p.x < 210 && p.y > 255) press(!s.on); },
    key: name => { if (name === "up" || name === "ok") press(true); if (name === "down") press(false); },
    draw(p, t, dt) {
      for (let i = 0; i < 4; i++) advance(s, dt / 4);
      wait -= dt;
      if (wait <= 0) { wait += SAMPLE; past.push([s.T, s.on]); if (past.length > KEEP) past.shift(); }
      const now = s.T < LOW ? "cold" : s.T > HIGH ? "hot" : "nice";
      if (now !== zone) { zone = now; if (!s.auto && changes && !kit.won) kit.say(now); }
      cozy = s.auto && now === "nice" ? cozy + dt : Math.max(0, cozy - 3 * dt);
      if (cozy >= GOAL) kit.win();
      const warm = clamp((s.T - COLD) / 65), color = now === "cold" ? BLUE : now === "hot" ? ORANGE : GREEN;
      const water = (draw) => { draw(BLUE, 1); draw(ORANGE, warm); };
      p.clear("#eef3fa");

      // the graph of the water temperature, drawn while it happens
      p.rect(8, 6, 584, 242, { r: 12, fill: WHITE, color: LINE });
      p.rect(44, Y(HIGH), 528, Y(LOW) - Y(HIGH), { fill: tint(GREEN, 0.8) });
      for (const T of [LOW, HIGH]) p.text(`${T}°`, 40, Y(T), 22, { align: "right", color: GREEN });
      if (!low.hidden) {
        p.line(44, Y(s.low), 572, Y(s.low), { color: ORANGE, width: 4, dash: [12, 8] });
        p.path([[578, Y(s.low) + 8], [584, Y(s.low) - 10], [590, Y(s.low) + 8]], { fill: ORANGE });
        p.line(44, Y(s.high), 572, Y(s.high), { color: BLUE, width: 4, dash: [12, 8] });
        p.rect(577, Y(s.high) - 7, 13, 13, { fill: BLUE });
      }
      past.forEach(([, on], i) => { if (on) p.rect(X(i), 232, 3.5, 11, { fill: ORANGE }); });
      if (past.length > 1) p.path(past.map(([T], i) => [X(i), Y(T)]), { color: INK, width: 5 });
      p.circle(X(Math.max(0, past.length - 1)), Y(s.T), 9, { fill: color, color: INK, width: 3 });

      // the pipe that takes the warm water to the house and back
      const pipe = [[170, 305], [300, 305], [300, 478], [505, 478]];
      water((fill, alpha) => p.at(0, 0, { alpha }, q => q.path(pipe, { color: fill, width: 16 })));
      walk = (walk + 50 * dt) % 28;
      for (let i = 1, d = 0; i < pipe.length; i++) {
        const [[ax, ay], [bx, by]] = [pipe[i - 1], pipe[i]], length = Math.hypot(bx - ax, by - ay);
        for (let at = (walk - d % 28 + 28) % 28; at < length; at += 28) p.circle(ax + (bx - ax) * at / length, ay + (by - ay) * at / length, 4, { fill: WHITE });
        d += length;
      }

      // the stove, its boiler and its fire
      p.rect(40, 370, 160, 130, { r: 14, fill: "#8b93a3", color: INK, width: 4 });
      p.rect(62, 262, 116, 108, { r: 22, fill: BLUE });
      p.at(0, 0, { alpha: warm }, q => q.rect(62, 262, 116, 108, { r: 22, fill: ORANGE }));
      p.rect(62, 262, 116, 108, { r: 22, color: INK, width: 4 });
      p.text(`${kit.num(s.T)}°`, 120, 318, 46, { bold: true, color: WHITE, halo: INK });
      p.face(120, 400, 34, { t, mood: !s.on ? "sleepy" : now === "hot" ? "wow" : "happy" });
      p.rect(72, 436, 96, 54, { r: 10, fill: s.on ? "#3a1a08" : "#2c3340", color: INK, width: 4 });
      for (const [x, y] of [[98, 484], [120, 481], [142, 485]]) p.ellipse(x, y, 20, 5, { fill: "#8a5a2b" });
      if (s.on) for (const [x, h, k] of [[100, 30, 0], [122, 42, 2], [142, 28, 4]]) {
        const sway = 5 * Math.sin(9 * t + k), tall = h + 4 * Math.sin(13 * t + k);
        p.path([[x - 13, 482], [x - 9, 466], [x + sway, 482 - tall], [x + 11, 466], [x + 13, 482]], { fill: ORANGE });
        p.path([[x - 6, 482], [x + sway * 0.5, 482 - tall * 0.55], [x + 6, 482]], { fill: YELLOW });
      }

      // the little house and the one who lives there
      p.path([[325, 340], [450, 275], [575, 340]], { fill: "#b9592b", color: INK, width: 4 });
      p.rect(340, 340, 220, 160, { color: INK, width: 5 });
      water((fill, alpha) => p.at(0, 0, { alpha }, q => { for (let x = 494; x < 545; x += 17) q.rect(x, 424, 13, 60, { r: 6, fill }); }));
      const shiver = now === "cold" ? 3 * Math.sin(38 * t) : 0;
      p.blob(415 + shiver, 450, 40, { fill: color, t, mood: kit.won ? "silly" : now === "cold" ? "flat" : now === "hot" ? "wow" : "happy" });
      if (now === "cold") for (const [x, y] of [[365, 370], [530, 375], [465, 352]])
        for (let a = 0; a < 3; a++) p.line(x - 10 * Math.cos(a * Math.PI / 3), y - 10 * Math.sin(a * Math.PI / 3), x + 10 * Math.cos(a * Math.PI / 3), y + 10 * Math.sin(a * Math.PI / 3), { color: BLUE, width: 3 });
      if (now === "hot") for (const x of [368, 462]) { const y = 425 + 30 * ((t * 1.3 + x / 90) % 1); p.circle(x, y, 7, { fill: BLUE }); p.path([[x - 6, y - 3], [x, y - 16], [x + 6, y - 3]], { fill: BLUE }); }
      // how long the thermostat has kept the house cozy
      if (!low.hidden) {
        p.rect(360, 256, 180, 14, { r: 7, fill: WHITE, color: INK, width: 3 });
        if (cozy > 0) p.rect(360, 256, 180 * clamp(kit.won ? 1 : cozy / GOAL), 14, { r: 7, fill: GREEN });
      }
    },
  });
}

export function* demo(game, kit) {
  const { s } = game;
  const until = function* (ready) { while (!ready()) yield { wait: 0.1 }; };
  yield { tell: 0, wait: 1 };
  yield { press: "more" };
  yield* until(() => s.T > 72);
  yield { press: "stop", tell: 1 };
  yield* until(() => s.T < 45);
  yield { press: "more" };
  yield { tell: 2, slide: ["low", 55], for: 1.5 };
  yield { slide: ["high", 65], for: 1.5 };
  yield { tell: 3, wait: 1 };
  yield { tell: 4, wait: 1 };
  yield* until(() => kit.won);
  yield { tell: 5, wait: 2 };
}
