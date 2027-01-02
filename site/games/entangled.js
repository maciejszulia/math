// Can two boxes agree without talking? The CHSH game: a plan wins at most 3 rounds of 4, a pair of entangled boxes wins more.
import { W, H, WHITE, PAPER, INK, GRAY, LINE, BLUE, GREEN, PINK, YELLOW, tint, shade, dist } from "../kit.js";

const RED = "#d4213d", CARD = [BLUE, RED], WHO = ["#8e5bd0", "#2aa7b8"], X = [150, 450], Q = Math.PI / 8, ROUNDS = 2000, ARM = [66, 44];
const DIAL_Y = 385, ROWS = [345, 430], PAIRS = [[0, 0], [0, 1], [1, 0], [1, 1]];

export const words = {
  pl: { goal: "Przebijcie kreskę! Słupek ma urosnąć wyżej.", yes: "TAK", no: "NIE", play: "Graj długo!", box: "Weź splątane pudełka",
    capped: "Plan doszedł do kreski. Wyżej nie pójdzie.", low: "Ten plan rzadko trafia. Zmieńcie coś!", arrows: "Obracajcie strzałki w pudełkach. Potem grajcie!",
    near: "Blisko kreski! Obróćcie jeszcze jakąś strzałkę.", under: "Jeszcze za nisko. Ustawcie strzałki inaczej.", win: "Brawo! Splątana para przebiła kreskę." },
  en: { goal: "Beat the line! Make the bar grow higher.", yes: "YES", no: "NO", play: "Play many!", box: "Take the entangled boxes",
    capped: "The plan has reached the line. It stops there.", low: "This plan rarely wins. Change something!", arrows: "Turn the arrows in the boxes. Then play!",
    near: "Close to the line! Turn one more arrow.", under: "Still too low. Set the arrows another way.", win: "Hooray! The entangled pair has beaten the line." },
};

// The model. Answers: 0 is yes, 1 is no. Cards: 0 is blue, 1 is red. A round is won when the answers differ only for two red cards.
const wins = (x, y, a, b) => (a ^ b) === (x & y);
// The entangled state |00> + |11>; a box turned to the angle s asks the direction (cos s, sin s) for yes and the one across for no.
const STATE = [Math.SQRT1_2, 0, 0, Math.SQRT1_2];
const ask = (s, a) => a ? [-Math.sin(s), Math.cos(s)] : [Math.cos(s), Math.sin(s)];
const chance = (s, t, a, b) => { const u = ask(s, a), v = ask(t, b); return STATE.reduce((sum, c, i) => sum + c * u[i >> 1] * v[i & 1], 0) ** 2; }; // Born rule
const odds = (turn, x, y) => PAIRS.reduce((sum, [a, b]) => sum + (wins(x, y, a, b) ? chance(turn[0][x] * Q, turn[1][y] * Q, a, b) : 0), 0);
const total = turn => PAIRS.reduce((sum, [x, y]) => sum + odds(turn, x, y) / 4, 0); // turn[side][card] counts steps of 22.5 degrees

export function check() {
  const near = (a, b, what) => { if (Math.abs(a - b) > 1e-9) throw new Error(`${what}: ${a}, expected ${b}`); };
  let plans = 0;
  for (let n = 0; n < 16; n++) plans = Math.max(plans, PAIRS.filter(([x, y]) => wins(x, y, n >> x & 1, n >> 2 + y & 1)).length / 4);
  near(plans, 0.75, "the best of the 16 plans");
  const best = [[0, 2], [1, -1]], formula = Math.cos(Math.PI / 8) ** 2;
  near(total(best), formula, "the state vector at the best angles"); // the second way: only the angle between the arrows counts
  for (const [x, y] of PAIRS) { const c = Math.cos((best[0][x] - best[1][y]) * Q) ** 2; near(odds(best, x, y), x & y ? 1 - c : c, "one pair of cards"); }
  for (let n = 0; n < 16 ** 4; n++) {
    const turn = [[n & 15, n >> 4 & 15], [n >> 8 & 15, n >> 12]];
    if (total(turn) > formula + 1e-9) throw new Error(`angles ${turn} beat the quantum limit`);
  }
  for (let s = 0; s < 3; s++) for (let t = 0; t < 3; t += 0.4) near(chance(s, t, 0, 0) + chance(s, t, 0, 1), 0.5, "one box alone says yes half of the time");
}

export default function start(kit) {
  const turn = [[4, 8], [6, 2]], plan = [[0, 0], [1, 1]];
  let quantum = false, run = null, grab = [null, null], cursor = 0, deck = [], shown = 0;
  const game = { get running() { return !!run && run.n < ROUNDS; } };
  const center = side => ({ x: X[side], y: DIAL_Y });
  const tip = (side, card, k = turn[side][card]) => ({ x: X[side] + ARM[card] * Math.cos(k * Q), y: DIAL_Y - ARM[card] * Math.sin(k * Q) });
  const changed = () => { if (!game.running) run = null; kit.sound("tick"); };
  const setTurn = (side, card, k) => { k = (k + 16) % 16; if (turn[side][card] !== k) { turn[side][card] = k; changed(); } };
  const flip = (side, card) => { plan[side][card] ^= 1; changed(); };

  function play() {
    if (game.running) return;
    run = { n: 0, won: 0, yes: [0, 0], last: null, wait: 0 };
    deck = [];
    playButton.set({ off: true });
    kit.sound("pop");
  }
  function round() {
    if (!deck.length) deck = kit.shuffle([0, 1, 2, 3]); // every pair of cards comes equally often
    const pair = deck.pop(), [x, y] = PAIRS[pair];
    let a = plan[0][x], b = plan[1][y];
    if (quantum) {
      let r = kit.rnd();
      [a, b] = PAIRS.find(([i, j]) => (r -= chance(turn[0][x] * Q, turn[1][y] * Q, i, j)) < 0) ?? [1, 1];
    }
    run.n++; run.won += wins(x, y, a, b); run.yes[0] += 1 - a; run.yes[1] += 1 - b;
    return { pair, cards: [x, y], says: [a, b], good: wins(x, y, a, b) };
  }
  function finish() {
    playButton.set({ off: false });
    const share = run.won / ROUNDS;
    if (!quantum) { boxButton.set({ hidden: false }); kit.say(share > 0.74 ? "capped" : "low"); kit.sound(share > 0.74 ? "boing" : "oops"); return; }
    if (total(turn) > 0.75 + 1e-9 && share > 0.75) kit.win(); // settings with exactly 3/4 may cross the line by luck, that does not count
    else { kit.say(total(turn) > 0.749 ? "near" : "under"); kit.sound("boing"); }
  }
  const playButton = kit.button("play", play);
  const boxButton = kit.button("box", () => { if (game.running) return; quantum = true; run = null; boxButton.set({ hidden: true }); kit.say("arrows"); kit.sound("boing"); });
  boxButton.set({ hidden: true });

  function draw(p, t, dt) {
    if (game.running) {
      for (let i = Math.ceil(ROUNDS * dt / 3); i > 0 && run.n < ROUNDS; i--) { const r = round(); if (run.wait <= 0) { run.last = r; run.wait = 0.22; shown++; } run.wait -= dt / ROUNDS; }
      run.wait -= dt;
      if (run.n === ROUNDS) finish();
    }
    const last = run?.last, share = run ? run.won / ROUNDS : 0;
    p.clear(PAPER);
    // the rule: four pairs of cards, and how often the present setting wins each of them
    PAIRS.forEach(([x, y], i) => {
      const left = 14 + 146 * i, on = last?.pair === i;
      p.rect(left, 6, 134, 88, { r: 12, fill: WHITE, color: on ? YELLOW : LINE, width: on ? 7 : 2 });
      for (const [card, at] of [[x, 16], [y, 92]]) p.rect(left + at, 14, 26, 36, { r: 5, fill: CARD[card] });
      for (const dy of [-6, 6]) p.line(left + 56, 32 + dy, left + 78, 32 + dy, { color: INK, width: 5 });
      if (x & y) p.line(left + 59, 46, left + 75, 18, { color: INK, width: 5 });
      if (quantum) {
        p.rect(left + 12, 64, 110, 18, { r: 6, fill: "#e4e7ec" });
        p.rect(left + 12, 64, 110 * odds(turn, x, y) + 0.1, 18, { r: 6, fill: GREEN });
      } else if (wins(x, y, plan[0][x], plan[1][y])) p.path([[left + 53, 72], [left + 63, 82], [left + 82, 62]], { color: GREEN, width: 8 });
      else for (const side of [-1, 1]) p.line(left + 57, 72 - 10 * side, left + 77, 72 + 10 * side, { color: GRAY, width: 8 });
    });
    // a wall: the two cannot talk
    for (let row = 0; row < 7; row++) for (let k = 0; k < 2; k++) p.rect(282 + 18 * k + (row % 2) * 6 - 3, 104 + 20 * row, 17, 18, { r: 3, fill: "#c8774f" });
    WHO.forEach((colour, side) => {
      const mirror = side ? -1 : 1, px = 300 - 225 * mirror, cx = 300 - 105 * mirror;
      p.blob(px, 160, 42, { fill: colour, t: t + side, mood: game.running ? "wow" : last && !last.good ? "silly" : "happy", look: { x: cx, y: 150 } });
      if (last) {
        p.rect(cx - 25, 108, 50, 70, { r: 8, fill: CARD[last.cards[side]], color: INK, width: 3 });
        p.rect(cx - 36, 186, 72, 36, { r: 12, fill: WHITE, color: colour, width: 4 });
        p.text(kit.t(last.says[side] ? "no" : "yes"), cx, 204, 26, { bold: true });
      } else p.rect(cx - 25, 108, 50, 70, { r: 8, fill: "#e4e7ec", color: GRAY, width: 3, dash: [6, 6] });
      // how often this one alone has said yes
      const bx = X[side] - 55, part = run?.n ? run.yes[side] / run.n : 0.5;
      p.rect(bx, 236, 110, 14, { r: 5, fill: "#e4e7ec" });
      if (run?.n) { p.rect(bx, 236, 110 * part + 0.1, 14, { r: 5, fill: colour }); p.line(X[side], 231, X[side], 255, { color: INK, width: 3 }); }
      p.text(kit.t("yes"), bx - 8, 244, 22, { align: "right", color: run ? INK : GRAY });
      p.text(kit.t("no"), bx + 118, 244, 22, { align: "left", color: run ? INK : GRAY });
      if (!quantum) for (const card of [0, 1]) {
        const y = ROWS[card], picked = cursor === side * 2 + card;
        p.rect(X[side] - 68, y - 28, 40, 56, { r: 7, fill: CARD[card] });
        p.rect(X[side] - 14, y - 28, 92, 56, { r: 16, fill: plan[side][card] ? tint(colour, 0.75) : WHITE, color: picked ? INK : colour, width: picked ? 6 : 4 });
        p.text(kit.t(plan[side][card] ? "no" : "yes"), X[side] + 32, y + 1, 30, { bold: true });
      }
      else {
        p.rect(X[side] - 84, DIAL_Y - 84, 168, 168, { r: 24, fill: tint(colour, 0.82), color: colour, width: 5 });
        p.circle(X[side], DIAL_Y, 74, { fill: WHITE });
        // the same pink swirl on both boxes: they are one pair
        p.path(Array.from({ length: 40 }, (_, i) => [X[side] + 0.75 * i * Math.cos(0.3 * i + 2 * t), DIAL_Y + 0.75 * i * Math.sin(0.3 * i + 2 * t)]), { color: tint(PINK, 0.65), width: 4 });
        for (const card of [0, 1]) {
          const end = tip(side, card), picked = cursor === side * 2 + card;
          p.arrow(X[side], DIAL_Y, end.x, end.y, { color: CARD[card], width: 9 });
          p.circle(end.x, end.y, 13, { fill: CARD[card], color: picked ? INK : WHITE, width: 3 });
        }
        p.circle(X[side], DIAL_Y, 8, { fill: INK });
      }
    });
    // the long series: the bar counts the wins out of all rounds; the dashed line is 3 of 4
    const bottom = 484, high = 216, top = bottom - high * share, over = share > 0.75;
    p.rect(277, bottom - high, 46, high, { r: 8, fill: WHITE, color: LINE, width: 3 });
    if (share) p.rect(280, top, 40, bottom - top, { r: 5, fill: over ? GREEN : shade(GREEN, 0.05) });
    const mark = bottom - high * 0.75;
    p.line(262, mark, 338, mark, { color: INK, width: 5, dash: [10, 6] });
    p.text("75", 352, mark, 22, { bold: true, halo: PAPER });
    if (over && quantum) for (let i = 0; i < 5; i++) p.circle(300 + 34 * Math.cos(3 * t + 1.26 * i), top - 6 + 12 * Math.sin(3 * t + 1.26 * i), 5, { fill: YELLOW });
    p.text(kit.num(100 * share), 300, 503, 28, { bold: true, color: over ? GREEN : INK });
  }

  return Object.assign(game, {
    draw,
    down(at) {
      if (game.running) return;
      const side = at.x < 300 ? 0 : 1;
      if (!quantum) {
        const card = ROWS.findIndex(y => Math.abs(at.y - y) < 40);
        if (card >= 0 && Math.abs(at.x - X[side]) < 100) flip(side, card);
      } else if (dist(at, center(side)) < 100) {
        grab[side] = dist(at, tip(side, 0)) <= dist(at, tip(side, 1)) ? 0 : 1;
        cursor = side * 2 + grab[side];
      }
    },
    move(at) {
      const side = at.x < 300 ? 0 : 1;
      if (!game.running && grab[side] !== null && dist(at, center(side)) > 12) setTurn(side, grab[side], Math.round(Math.atan2(DIAL_Y - at.y, at.x - X[side]) / Q));
    },
    up() { grab = [null, null]; },
    key(name) {
      if (name === "ok") return play();
      if (game.running) return;
      if (name === "left" || name === "right") cursor = (cursor + (name === "right" ? 1 : 3)) % 4;
      else if (quantum) setTurn(cursor >> 1, cursor & 1, turn[cursor >> 1][cursor & 1] + (name === "up" ? 1 : -1));
      else flip(cursor >> 1, cursor & 1);
    },
    tip, // for the film
  });
}

export function* demo(game, kit) {
  function* wait() { while (game.running) yield { wait: 0.1 }; yield { wait: 0.6 }; }
  function* drag(side, card, k) {
    yield { down: game.tip(side, card) };
    for (const u of [0.35, 0.7, 1]) { const from = game.tip(side, card), to = game.tip(side, card, k); yield { move: { x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u }, for: 0.25 }; }
    yield { move: game.tip(side, card, k), for: 0.1 };
    yield { up: true };
  }
  yield { tell: 0, wait: 1.5 };
  yield { tell: 1, point: { x: 519, y: 100 }, for: 1 };
  yield { press: "play" };
  yield* wait();
  yield { tap: { x: 480, y: ROWS[0] } };
  yield { tap: { x: 480, y: ROWS[1] } };
  yield { press: "play", tell: 2 };
  yield* wait();
  yield { press: "box", tell: 3 };
  yield* drag(0, 1, 2);
  yield* drag(1, 0, 3);
  yield* drag(1, 1, 5);
  yield { press: "play" };
  yield { tell: 4 };
  yield* wait();
  yield { tell: 5, point: { x: 150, y: 270 }, for: 1 };
  yield { tell: 6, point: { x: 340, y: 380 }, for: 1 };
  yield { tell: 7, wait: 1.5 };
}
