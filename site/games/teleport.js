// How to rebuild an arrow in another place: quantum teleportation of one qubit with a shared entangled pair and two bits.
import { W, H, WHITE, INK, GRAY, LINE, BLUE, ORANGE, GREEN, PINK, YELLOW, tint, shade, clamp, ease, lerp, dist } from "../kit.js";

const FRIEND = "#8e5bd0", LEFT = { x: 187, y: 170 }, RIGHT = { x: 413, y: 170 };
const TILE = i => ({ x: 82 + 145.3 * i, y: 465 });

export const words = {
  pl: { goal: "Przenieś strzałkę na drugą kartkę!", split: "Rozdziel parę", measure: "Zmierz po lewej", send: "Wyślij wiadomość",
    m0: "nic", m1: "obrót", m2: "odbicie", m3: "oba", go: "Para jest w dwóch miejscach. Teraz zmierz.", mixed: "Po prawej wszystko jest pomieszane. Czeka na wiadomość.",
    pick: "Popatrz na obrazki. Zrób taki sam ruch.", good: "Udało się! Strzałka jest taka jak na początku.",
    twice: "Udało się! Ten obrazek już masz. Zbierz inny.", oops: "Ojej, domek stoi krzywo! Spróbuj jeszcze raz.",
    win: "Trzy różne wiadomości i trzy udane ruchy! Brawo!" },
  en: { goal: "Move the arrow to the other card!", split: "Split the pair", measure: "Measure on the left", send: "Send the message",
    m0: "nothing", m1: "turn", m2: "mirror", m3: "both", go: "The pair is in two places. Now measure.", mixed: "On the right all is jumbled. It awaits the message.",
    pick: "Look at the pictures. Make the same move.", good: "You did it! The arrow is as it was.",
    twice: "You did it! You have that picture. Find another.", oops: "Oops, the house stands crooked! Try once more.",
    win: "Three different messages and three good moves! Hooray!" },
};

// The model: real amplitudes (a, b) of one qubit. The arrow points at the angle 2*atan(b/a) from the top (the Bloch circle).
const qubit = angle => [Math.cos(angle / 2), Math.sin(angle / 2)];
const angleOf = ([a, b]) => Math.atan2(2 * a * b, a * a - b * b);
// nothing, turn by half a circle, mirror left to right, both: the Pauli operators, up to a sign that no measurement sees
const MOVES = [([a, b]) => [a, b], ([a, b]) => [-b, a], ([a, b]) => [a, -b], ([a, b]) => [-b, -a]];

// Three qubits: the arrow, the left half and the right half of a pair |00> + |11>. The index is 4*arrow + 2*left + right.
export function teleport(psi) {
  let v = Array.from({ length: 8 }, (_, i) => psi[i >> 2] * (((i >> 1) & 1) === (i & 1) ? Math.SQRT1_2 : 0));
  v = v.map((_, i) => v[i & 4 ? i ^ 2 : i]); // CNOT: the arrow controls the left half
  v = v.map((_, i) => (v[i & 3] + (i & 4 ? -1 : 1) * v[i & 3 | 4]) * Math.SQRT1_2); // Hadamard on the arrow
  return [0, 1, 2, 3].map(m => { // the four results of measuring the two qubits on the left
    const bob = [v[2 * m], v[2 * m + 1]], p = bob[0] ** 2 + bob[1] ** 2, second = m & 1, first = m >> 1;
    return { p, bob: bob.map(x => x / Math.sqrt(p)), move: second + 2 * (first ^ second) }; // the two bits sent: turn? mirror?
  });
}

export function check() {
  const near = (a, b, what) => { if (Math.abs(a - b) > 1e-9) throw new Error(`${what}: ${a}, expected ${b}`); };
  for (const angle of [0.5, 1.9, 3.5, 5.6]) {
    const psi = qubit(angle), branches = teleport(psi), mean = [0, 0];
    for (const { p, bob, move } of branches) {
      near(p, 0.25, "the chance of one result");
      MOVES.forEach((fix, i) => {
        const [a, b] = fix(bob), match = (a * psi[0] + b * psi[1]) ** 2; // fidelity with the first arrow
        if (i === move) near(match, 1, "the move from the message"); else if (match > 0.999) throw new Error(`the wrong move ${i} also works`);
      });
      const seen = angleOf(bob);
      mean[0] += p * Math.sin(seen); mean[1] += p * Math.cos(seen);
    }
    near(mean[0], 0, "without the message, left and right"); near(mean[1], 0, "without the message, up and down");
    // the second way: draw the moves with geometry on the circle
    [angle, angle + Math.PI, -angle, Math.PI - angle].forEach((want, i) => near(Math.cos(angleOf(MOVES[i](psi)) - want), 1, "a move on the circle"));
  }
}

export default function start(kit) {
  const got = new Set();
  let stage, clock, psi, branch, shownMove, cursor = 0;
  const game = { get stage() { return stage; }, get right() { return branch.move; } };
  const names = { pair: "split", split: "measure", measured: "send" }, buttons = {};
  const enter = next => {
    stage = next; clock = 0;
    for (const [key, b] of Object.entries(buttons)) b.set({ hidden: !(key === names[next] || next === "choose" && key[0] === "m" && key.length === 2) });
  };
  const fresh = () => { psi = qubit((90 * kit.int(0, 3) + kit.int(25, 65)) * Math.PI / 180); enter("pair"); }; // never on an axis, so the four moves differ
  const step = key => {
    if (names[stage] !== key) return;
    if (key === "split") { enter("split"); kit.sound("boing"); kit.say("go"); }
    if (key === "measure") {
      const all = teleport(psi);
      let r = kit.rnd();
      branch = all.find(b => (r -= b.p) < 0) ?? all[3];
      enter("measured"); kit.sound("splash"); kit.say("mixed");
    }
    if (key === "send") { enter("sending"); kit.sound("pop"); }
  };
  const choose = move => {
    if (stage !== "choose") return;
    shownMove = move;
    const right = move === branch.move;
    enter(right ? "done" : "wrong");
    if (!right) { kit.sound("squeak"); kit.say("oops"); return; }
    const repeat = got.has(move);
    got.add(move);
    kit.round(Math.min(got.size, 3), 3);
    kit.sound("pop");
    if (got.size >= 3) kit.win();
    if (!repeat && got.size < 3) kit.say("good"); else if (!kit.won) kit.say("twice");
  };
  for (const key of ["split", "measure", "send"]) buttons[key] = kit.button(key, () => step(key));
  MOVES.forEach((_, i) => { buttons[`m${i}`] = kit.button(`m${i}`, () => choose(i)); });
  kit.round(0, 3);
  fresh();

  // The two bits as pictures: a turning arrow and a mirror; coloured when the bit says yes.
  function bits(p, x, y, move, size = 1) {
    p.at(x - 24 * size, y, { scale: size }, q => {
      const colour = move & 1 ? BLUE : LINE;
      q.arc(0, 0, 15, -0.2 * Math.PI, 1.45 * Math.PI, { color: colour, width: 7 });
      q.path([[1, -25], [16, -13], [-2, -5]], { fill: colour });
    });
    p.at(x + 24 * size, y, { scale: size }, q => {
      const colour = move & 2 ? ORANGE : LINE;
      q.line(0, -20, 0, 20, { color: colour, width: 4, dash: [6, 5] });
      for (const side of [-1, 1]) q.path([[side * 6, 0], [side * 18, -13], [side * 18, 13]], { fill: colour });
    });
  }
  // The little world: a planet on which the house shows where the arrow points.
  function world(p, at, angle, alpha = 1) {
    p.at(at.x, at.y, { angle, alpha, scale: 0.86 }, q => {
      q.circle(0, 0, 46, { fill: "#a9dc9a", color: "#3f8f4f", width: 4 });
      q.arrow(0, 0, 0, -46, { color: INK, width: 9 });
      q.rect(-14, -66, 28, 20, { fill: "#ffd9a0", color: INK, width: 3 });
      q.path([[-19, -66], [0, -84], [19, -66]], { close: true, fill: "#d4213d", color: INK, width: 3 });
      q.rect(-4, -58, 8, 12, { fill: INK });
      q.line(40, 22, 55, 30, { color: "#8a5a2b", width: 7 });
      q.circle(59, 33, 11, { fill: "#3f8f4f" });
      q.circle(0, 0, 7, { fill: YELLOW, color: INK, width: 2 });
    });
  }
  function bubble(p, x, y, t, fill = PINK) {
    p.circle(x, y, 25, { fill: tint(fill, 0.7), color: fill, width: 4 });
    p.path(Array.from({ length: 30 }, (_, i) => [x + 0.6 * i * Math.cos(0.4 * i + 3 * t), y + 0.6 * i * Math.sin(0.4 * i + 3 * t)]), { color: fill, width: 3 });
  }
  const pulse = (p, x, y, r, t) => p.circle(x, y, r + 4 * Math.sin(6 * t), { color: YELLOW, width: 7 });
  function draw(p, t, dt) {
    clock += dt;
    if (stage === "sending" && clock > 1.6) { enter("choose"); kit.say("pick"); }
    if (stage === "wrong" && clock > 1.6) enter("choose");
    if (stage === "done" && clock > 2.4) fresh();
    const apart = stage === "pair" ? 0 : stage === "split" ? ease(clock / 0.8) : 1;
    p.clear("#dff0ff");
    p.rect(300, 0, 300, H, { fill: "#fdeccf" });
    for (let i = 0; i < 9; i++) p.circle(300, 30 + 46 * i, 5 + Math.sin(3 * t + i), { fill: YELLOW, color: shade(YELLOW, 0.25), width: 2 });
    // the collected messages
    for (let i = 0; i < 3; i++) {
      const x = 180 + 120 * i, move = [...got][i];
      p.rect(x - 50, 8, 100, 52, { r: 16, fill: WHITE, color: move === undefined ? LINE : GREEN, width: move === undefined ? 3 : 5 });
      if (move !== undefined) bits(p, x, 34, move, 0.82);
    }
    // the two cards and their holders
    for (const at of [LEFT, RIGHT]) p.rect(at.x - 77, 80, 154, 180, { r: 10, fill: WHITE, color: INK, width: 3 });
    p.blob(58, 268, 40, { fill: GREEN, t, look: LEFT, mood: stage === "measured" ? "wow" : "happy" });
    p.blob(542, 268, 40, { fill: FRIEND, t: t + 2, look: RIGHT, mood: stage === "done" ? "happy" : stage === "wrong" ? "silly" : "sleepy" });
    // left: the arrow is there until the measurement wipes it off the card
    const wiped = stage === "pair" || stage === "split" ? 0 : stage === "measured" ? ease(clock / 0.7) : 1;
    if (wiped < 1) world(p, LEFT, angleOf(psi), 1 - wiped);
    if (stage === "measured" && wiped < 1) p.rect(LEFT.x - 85 + 130 * wiped, 150 + 40 * Math.sin(20 * clock), 44, 24, { r: 6, fill: tint(PINK, 0.4), color: INK, width: 3 });
    // right: without the message all four arrows are there at once, before and after the measurement alike
    if (apart === 1 && stage !== "done" && stage !== "wrong") {
      MOVES.forEach((move, i) => world(p, RIGHT, angleOf(move(branch?.bob ?? qubit(t))) + 0.05 * Math.sin(9 * t + i), 0.22));
    }
    if (stage === "wrong" || stage === "done") world(p, RIGHT, angleOf(MOVES[shownMove](branch.bob)) + (stage === "wrong" ? 0.1 * Math.sin(14 * t) : 0));
    // the pair: one half goes left, one half goes right
    const leftX = lerp(276, LEFT.x, apart), rightX = lerp(324, RIGHT.x, apart), y = 296;
    if (apart < 1) p.line(leftX, y, rightX, y, { color: PINK, width: 5, dash: [4, 10] });
    bubble(p, leftX, y, t, wiped ? GRAY : PINK);
    bubble(p, rightX, y, -t, PINK);
    // the letter with two bits walks slowly: nothing is faster than light
    const sent = stage === "sending" ? ease(clock / 1.6) : ["choose", "wrong", "done"].includes(stage) ? 1 : 0;
    if (stage === "measured" || sent) {
      const x = lerp(LEFT.x, RIGHT.x, sent), yy = 362 - 24 * Math.sin(Math.PI * sent);
      p.rect(x - 58, yy - 32, 116, 64, { r: 8, fill: WHITE, color: INK, width: 4 });
      bits(p, x, yy, branch.move);
      if (stage === "sending") for (const side of [-1, 1]) p.ellipse(x + side * 20, yy + 42 + 4 * Math.sin(20 * t + side), 13, 7, { fill: INK });
    }
    // the four moves, each with its picture
    if (["choose", "wrong", "done"].includes(stage)) for (let i = 0; i < 4; i++) {
      const { x } = TILE(i), chosen = stage !== "choose" && shownMove === i;
      p.rect(x - 66, 414, 132, 100, { r: 14, fill: chosen ? tint(stage === "done" ? GREEN : ORANGE, 0.7) : WHITE, color: stage === "choose" && cursor === i ? INK : LINE, width: stage === "choose" && cursor === i ? 6 : 3 });
      bits(p, x, 448, i);
      p.text(kit.t(`m${i}`), x, 492, 24, { bold: true });
    }
    // what to touch next
    if (stage === "pair") pulse(p, 300, 296, 56, t);
    if (stage === "split" && apart === 1) pulse(p, LEFT.x, 296, 34, t);
    if (stage === "measured" && wiped === 1) pulse(p, LEFT.x, 362, 72, t);
  }

  return Object.assign(game, {
    draw,
    down(at) {
      if (stage === "pair" && dist(at, { x: 300, y: 296 }) < 80) step("split");
      else if (stage === "split" && clock > 0.8 && at.x < 300 && at.y < 340) step("measure");
      else if (stage === "measured" && clock > 0.7 && dist(at, { x: LEFT.x, y: 362 }) < 80) step("send");
      else if (stage === "choose" && at.y > 405) choose(clamp(Math.floor((at.x - 9) / 145.3), 0, 3));
    },
    key(name) {
      if (name === "ok") return stage === "choose" ? choose(cursor) : step(names[stage]);
      if (name === "left" || name === "right") cursor = (cursor + (name === "right" ? 1 : 3)) % 4;
    },
  });
}

export function* demo(game, kit) {
  function* until(stage) { while (game.stage !== stage) yield { wait: 0.1 }; }
  function* round() { for (const press of ["split", "measure", "send"]) { yield { press }; yield { wait: 0.8 }; } yield* until("choose"); }
  yield { tell: 0, point: { x: 240, y: 130 }, for: 0.8 };
  yield { tell: 1, press: "split" };
  yield { wait: 0.8 };
  yield { tell: 2, press: "measure" };
  yield { wait: 0.8 };
  yield { tell: 3, point: { x: 466, y: 200 }, for: 1 };
  yield { tell: 4, press: "send" };
  yield* until("choose");
  yield { wait: 0.8 };
  yield { tell: 5, press: `m${game.right}` };
  yield { wait: 0.8 };
  yield { tell: 6, wait: 0.5 };
  yield { tell: 7 };
  let tries = 0;
  while (!kit.won) {
    yield* until("pair");
    yield* round();
    if (!tries++) { yield { press: `m${(game.right + 1) % 4}` }; yield* until("choose"); yield { wait: 0.4 }; }
    yield { press: `m${game.right}` };
    yield { wait: 0.4 };
  }
  yield { wait: 1.5 };
}
