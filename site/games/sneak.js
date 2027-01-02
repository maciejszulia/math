// Does the monster see me? A game computes one number, the dot product, and the number tells who looks at whom.
import { W, H, WHITE, INK, GRAY, ORANGE, GREEN, PINK, YELLOW, tint, dist, clamp } from "../kit.js";

const EYE = { x: 300, y: 300 }, SIGHT = 230, CONE = Math.cos(45 * Math.PI / 180), HOME = { x: 300, y: 488 }, SPEED = 190;
const COOKIES = [[-118, -58], [104, -84], [112, 88]];

export const words = {
  pl: { goal: "Zabierz trzy ciastka. Omijaj żółte światło!", seen: "Widzę cię! Wracaj na dywanik.", one: "Masz ciastko! Potwór nic nie wie.",
    win: "Masz wszystkie ciastka! Podziel się z potworem.", front: "widzi", back: "nie widzi" },
  en: { goal: "Take three cookies. Stay out of the yellow light!", seen: "I see you! Go back to the rug.", one: "You have a cookie! The monster knows nothing.",
    win: "You have all the cookies! Share them with the monster.", front: "sees you", back: "does not see" },
};

// The model: the dot product of two arrows of length one. 1 is straight ahead, 0 is beside, -1 is behind.
const unit = (x, y) => { const d = Math.hypot(x, y) || 1; return [x / d, y / d]; };
const facing = (angle, dx, dy) => { const [x, y] = unit(dx, dy); return Math.cos(angle) * x + Math.sin(angle) * y; };

export function check() {
  for (let i = 0; i < 500; i++) {
    const angle = i * 0.7, dx = 50 * Math.sin(i * 1.3) + 1, dy = 60 * Math.cos(i * 2.1);
    const turn = Math.atan2(dy, dx) - angle; // the second way: measure the angle between the two directions
    if (Math.abs(facing(angle, dx, dy) - Math.cos(turn)) > 1e-9) throw new Error("the dot product must be the cosine of the angle");
  }
}

export default function start(kit) {
  const game = { angle: 0.5 * Math.PI, aim: null, me: { ...HOME } }; // aim: the film tells the monster where to look
  let goal = { ...HOME }, left = COOKIES.map(([x, y]) => ({ x: EYE.x + x, y: EYE.y + y })), caught = 0, spin = kit.pick([-1, 1]), walked = 0;
  kit.round(0, 3);
  const sees = () => dist(game.me, EYE) < SIGHT && facing(game.angle, game.me.x - EYE.x, game.me.y - EYE.y) > CONE;
  const go = p => { if (!caught) goal = { x: clamp(p.x, 24, W - 24), y: clamp(p.y, 110, H - 24) }; };
  return Object.assign(game, {
    left: () => left, // for the film
    down: go, move: go,
    key: name => go({ x: game.me.x + 60 * ((name === "right") - (name === "left")), y: game.me.y + 60 * ((name === "down") - (name === "up")) }),
    draw(p, t, dt) {
      const me = game.me;
      if (left.length) {
        if (game.aim !== null) game.angle += clamp(game.aim - game.angle, -1.3 * dt, 1.3 * dt);
        else if (!caught) game.angle += spin * dt * (0.55 + 0.45 * Math.sin(1.1 * t));
        const d = dist(me, goal), step = Math.min(d, SPEED * dt);
        if (d > 1 && !caught) { me.x += (goal.x - me.x) / d * step; me.y += (goal.y - me.y) / d * step; walked += step; }
        // nobody walks through the monster
        const away = dist(me, EYE);
        if (away < 74) { const [x, y] = unit(me.x - EYE.x, me.y - EYE.y); me.x = EYE.x + 74 * x; me.y = EYE.y + 74 * y; }
        const found = left.find(c => dist(c, me) < 34);
        if (caught) { caught -= dt; if (caught <= 0) { caught = 0; Object.assign(me, HOME); goal = { ...HOME }; spin = -spin; } }
        else if (sees()) { caught = 1.1; kit.sound("squeak"); kit.say("seen"); }
        else if (found) {
          left = left.filter(c => c !== found);
          kit.sound("pop");
          kit.round(3 - left.length, 3);
          if (left.length) kit.say("one"); else { kit.sound("burp"); kit.win(); }
        }
      }
      const value = facing(game.angle, me.x - EYE.x, me.y - EYE.y), warm = value > CONE ? "#d4213d" : value > 0 ? ORANGE : GREEN;
      p.clear("#f3ead9");
      for (let y = 100; y < H; y += 70) for (let x = (y / 70 % 2 < 1 ? 0 : 60); x < W; x += 120) p.rect(x, y, 60, 35, { fill: "#eadfc8" });
      p.ellipse(HOME.x, HOME.y + 12, 74, 24, { fill: tint(PINK, 0.55), color: PINK, width: 4, dash: [10, 8] });
      if (left.length) p.wedge(EYE.x, EYE.y, SIGHT, game.angle - Math.PI / 4, game.angle + Math.PI / 4, { fill: caught ? "#ffb3a6" : "#ffeaa0", color: YELLOW, width: 4 });
      for (const c of left) { p.circle(c.x, c.y, 17, { fill: "#c98a45", color: "#8a5a2b", width: 3 }); for (const [x, y] of [[-6, -5], [6, -3], [-1, 7]]) p.circle(c.x + x, c.y + y, 3, { fill: INK }); }
      p.blob(EYE.x, EYE.y, 54, { fill: "#8e5bd0", t, mood: !left.length ? "silly" : caught ? "wow" : "angry", look: { x: EYE.x + 200 * Math.cos(game.angle), y: EYE.y + 200 * Math.sin(game.angle) } });
      p.arrow(EYE.x + 58 * Math.cos(game.angle), EYE.y + 58 * Math.sin(game.angle), EYE.x + 112 * Math.cos(game.angle), EYE.y + 112 * Math.sin(game.angle), { color: INK, width: 8 });
      if (left.length) p.line(EYE.x, EYE.y, me.x, me.y, { color: warm, width: 5, dash: [3, 12] });
      // the hero is a sock on tiptoe
      p.at(me.x, me.y - 4 * Math.abs(Math.sin(walked / 14)), { angle: 0.12 * Math.sin(walked / 14), scale: 0.9 }, q => {
        q.path([[-15, -32], [13, -32], [13, 2], [30, 10], [30, 24], [22, 30], [-4, 30], [-15, 18]], { fill: WHITE, color: INK, width: 4 });
        for (const y of [-24, -13]) q.line(-13, y, 11, y, { color: "#d4213d", width: 5 });
        q.face(-1, 6, 15, { t, mood: caught ? "dizzy" : value > 0 && dist(me, EYE) < SIGHT + 40 ? "wow" : "happy", look: EYE });
      });
      // the number as a slide from "behind" to "straight ahead"
      p.rect(0, 0, W, 86, { fill: WHITE });
      p.line(0, 86, W, 86, { color: INK, width: 3 });
      for (let i = 0; i < 40; i++) p.rect(150 + 7.5 * i, 30, 8, 22, { fill: i > 33 ? "#d4213d" : i > 19 ? ORANGE : GREEN });
      p.text(kit.t("back"), 140, 41, 22, { align: "right", color: GREEN, bold: true });
      p.text(kit.t("front"), 460, 41, 22, { align: "left", color: "#d4213d", bold: true });
      const x = 150 + 150 * (value + 1);
      p.path([[x, 26], [x - 12, 6], [x + 12, 6]], { fill: INK });
      p.text(kit.num(value, 1), clamp(x, 170, 430), 68, 24, { bold: true, color: INK });
    },
  });
}

export function* demo(game, kit) {
  game.angle = game.aim = -0.5 * Math.PI;
  yield { tell: 0, wait: 2 };
  yield { tell: 1, point: { x: 190, y: 100 }, for: 0.8 }; // the finger shows the number
  game.aim = 0;
  yield { tell: 2, wait: 1.5 };
  game.aim = 0.5 * Math.PI;
  yield { point: { x: 430, y: 100 }, for: 1.3 };
  yield { tell: 3, wait: 1 };
  game.aim = -0.5 * Math.PI;
  yield { point: { x: 300, y: 560 }, for: 2.4 };
  game.aim = null;
  yield { tell: 4, wait: 0.2 };
  // walk behind the back of the monster and take each cookie that lies there
  for (let i = 0; i < 1500 && game.left().length; i++) {
    const back = game.angle + Math.PI, near = c => Math.cos(Math.atan2(c.y - 300, c.x - 300) - back);
    const cookie = game.left().filter(c => near(c) > 0.35)[0];
    yield { move: cookie && near(game.me) > 0.2 ? { x: cookie.x, y: cookie.y } : { x: 300 + 150 * Math.cos(back), y: 300 + 150 * Math.sin(back) }, for: 0.05 };
  }
  yield { wait: 1.5 };
}
