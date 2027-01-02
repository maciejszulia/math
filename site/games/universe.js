// Universe Knobs for the youngest: three knobs, three wishes. Each wish breaks something and the next knob mends it.
import { YELLOW, GREEN, INK, WHITE, tint } from "../kit.js";
import { HOME, SI, atom, world } from "../knobs/physics.js";
import { Hero, drawWorld } from "../knobs/scene.js";

export const words = {
  pl: { goal: "Skocz na dach! Zmniejsz ciążenie.", star: "Ojej, Słońce zgasło! Zrób cięższy elektron.", neon: "Słońce świeci! Teraz zrób zieloną lampę.", win: "Brawo! Nagięty świat działa po twojemu.",
    gravity: "ciążenie", electron: "elektron", quantum: "kwanty", atom: "atom", lamp: "lampa" },
  en: { goal: "Jump onto the roof! Make gravity weaker.", star: "Oh, the Sun went out! Make the electron heavier.", neon: "The Sun shines! Now make a green lamp.", win: "Well done! The bent world works your way.",
    gravity: "gravity", electron: "electron", quantum: "quantum", atom: "atom", lamp: "lamp" },
};

// The second way: everything must follow from simple products of the knobs, as on the back of an envelope.
export function check() {
  const home = world(HOME), near = (a, b, what) => { if (Math.abs(a / b - 1) > 1e-9) throw new Error(`${what}: ${a}, by hand ${b}`); };
  for (const [G, m, h] of [[0.1, 1, 1], [0.1, 12, 1], [0.2, 15, 2], [3, 0.5, 0.7]]) {
    const w = world({ ...HOME, G, m, h });
    near(w.jump, home.jump / G, "the jump");
    near(w.line, home.line * h ** 3 / m, "the colour of the lamp");
    near(w.lightest, home.lightest * m ** -0.75 * G ** -1.5, "the lightest star");
  }
  near(atom(HOME).size, SI.epsilon0 * SI.h ** 2 / (Math.PI * SI.m * SI.e ** 2), "the size of the atom");
}

const green = w => w.line >= 500 && w.line <= 565;
export default function start(kit) {
  const k = { ...HOME }, hero = new Hero(), game = { k, stage: 0 };
  let w = world(k), calm = 0, glow = 0;
  const knob = (key, name, low, high) => kit.slider(key, { min: low, max: high, step: 0.01, value: 0 }, v => { k[name] = 10 ** v; w = world(k); calm = 0; });
  knob("gravity", "G", -1.3, 0.6);
  const electron = knob("electron", "m", -0.6, 1.6), quantum = knob("quantum", "h", -0.6, 0.8);
  electron.set({ hidden: true });
  quantum.set({ hidden: true });
  kit.round(1, 3);
  const wishes = [() => w.jump >= 2.5, () => w.jump >= 2.5 && w.star === "shines", () => w.jump >= 2.5 && w.star === "shines" && green(w)];
  return Object.assign(game, {
    draw(p, t, dt) {
      hero.step(dt, w);
      glow = Math.max(0, glow - dt);
      calm = game.stage < 3 && wishes[game.stage]() ? calm + dt : 0; // the knob has to rest for a moment on a good place
      if (calm > 0.9) {
        calm = 0;
        glow = 1.2;
        game.stage++;
        if (game.stage === 3) kit.win();
        else { [electron, quantum][game.stage - 1].set({ hidden: false }); kit.round(game.stage + 1, 3); kit.sound("boing"); kit.say(["star", "neon"][game.stage - 1]); }
      }
      drawWorld(p, t, w, hero, { labels: { atom: kit.t("atom"), lamp: kit.t("lamp") }, still: kit.calm });
      for (let i = 0; i < 3; i++) { // three lamps for three wishes
        p.circle(200 + 34 * i, 34, 12, { fill: i < game.stage ? GREEN : tint(YELLOW, 0.5), color: WHITE, width: 3 });
        if (i === game.stage - 1 && glow) p.circle(200 + 34 * i, 34, 12 + 26 * (1.2 - glow), { color: GREEN, width: 4 });
      }
      if (kit.won) p.rect(4, 4, 592, 512, { color: tint(INK, 0.2), width: 2 });
    },
  });
}

export function* demo(game, kit) {
  const until = function* (stage) { while (game.stage < stage) yield { wait: 0.1 }; };
  yield { tell: 0, wait: 1 };
  yield { slide: ["gravity", -1.05], for: 2.5, tell: 1 };
  yield* until(1);
  yield { wait: 2.5, tell: 2 };
  yield { slide: ["electron", 1.05], for: 2.5, tell: 3 };
  yield* until(2);
  yield { wait: 1.5, tell: 4 };
  yield { slide: ["quantum", 0.32], for: 2.5, tell: 5 };
  yield* until(3);
  yield { wait: 1, tell: 6 };
  yield { wait: 1.5, tell: 7 };
}
