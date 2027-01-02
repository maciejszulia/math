// How a computer mouse works: it looks for the place on the desk where its new photo fits (block matching).
import { WHITE, INK, LINE, BLUE, ORANGE, GREEN, PINK, YELLOW, tint, shade, lerp, ease, clamp } from "../kit.js";

const COLS = 18, ROWS = 10, N = 4, S = 30, X0 = 30, Y0 = 200; // the desk in cells of S units; a photo has N x N cells
const SCREEN = { x: 340, y: 18, k: 13 }; // the same desk on the computer screen, k units per cell
const HOME = { x: 70, y: 34 }; // the place where a new photo waits
const CRUMBS = ["", "#8a5a2b", "#d4213d", "#2f8f46"];

export const words = {
  pl: { goal: "Połóż zdjęcie tam, gdzie pasują okruszki.", almost: "Prawie! Przesuń zdjęcie jeszcze trochę.", fits: "Pasuje! Strzałka biegnie do sera.",
    next: "Mniam! Myszka zrobiła nowe zdjęcie.", win: "Brawo! Tak pracuje myszka komputerowa.", photo: "nowe zdjęcie" },
  en: { goal: "Put the photo where the crumbs fit.", almost: "Almost! Move the photo a little more.", fits: "It fits! The arrow runs to the cheese.",
    next: "Yum! The mouse has taken a new photo.", win: "Well done! This is how a computer mouse works.", photo: "new photo" },
};

// The model: a desk is a list of rows, 0 is a clean cell and 1 to 3 are three kinds of crumbs.
const part = (desk, c, r) => desk.slice(r, r + N).flatMap(row => row.slice(c, c + N));
const agree = (a, b) => a.filter((v, i) => v === b[i]).length; // N * N means: the photo fits
const everywhere = f => Array.from({ length: (COLS - N + 1) * (ROWS - N + 1) }, (_, i) => f(i % (COLS - N + 1), Math.floor(i / (COLS - N + 1))));

// The second way: every crumb of the photo votes for each place where an equal crumb lies. The most votes win.
function votes(desk, photo) {
  const count = {};
  photo.forEach((kind, i) => kind && desk.forEach((row, r) => row.forEach((v, c) => {
    const place = `${c - i % N},${r - Math.floor(i / N)}`;
    if (v === kind) count[place] = (count[place] || 0) + 1;
  })));
  return Object.entries(count).sort((a, b) => b[1] - a[1]);
}

// A desk and the stops of the mouse. Each photo fits in one place only, and that place is not under the mouse.
function plan(rnd, int) {
  for (;;) {
    const desk = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => rnd() < 0.36 ? int(1, 3) : 0));
    const stops = [{ c: int(0, COLS - N), r: int(0, ROWS - N) }];
    for (let tries = 0; tries < 300 && stops.length < 4; tries++) {
      const stop = { c: int(0, COLS - N), r: int(0, ROWS - N) }, old = stops.at(-1), photo = part(desk, stop.c, stop.r);
      const crumbs = photo.filter(Boolean).length, ranking = votes(desk, photo);
      if (Math.max(Math.abs(stop.c - old.c), Math.abs(stop.r - old.r)) >= N && crumbs > 4 && crumbs < 9 && ranking[1][1] < crumbs - 1) stops.push(stop);
    }
    if (stops.length === 4) return { desk, stops };
  }
}

export function check() {
  let state = 7;
  const rnd = () => (state = state * 48271 % 2147483647) / 2147483647, int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  for (let i = 0; i < 20; i++) {
    const { desk, stops } = plan(rnd, int);
    for (const { c, r } of stops.slice(1)) {
      const photo = part(desk, c, r), fits = everywhere((x, y) => agree(part(desk, x, y), photo) === N * N && `${x},${y}`).filter(Boolean);
      if (fits.join() !== `${c},${r}` || votes(desk, photo)[0][0] !== fits[0]) throw new Error("the photo must fit in one place, and both ways must find it");
    }
  }
}

function crumb(p, kind, x, y, k = 1) {
  const o = { fill: CRUMBS[kind], color: shade(CRUMBS[kind], 0.35), width: 2 * k };
  if (kind === 1) p.circle(x, y, 7 * k, o);
  if (kind === 2) p.path([[x - 8 * k, y + 7 * k], [x + 8 * k, y + 7 * k], [x, y - 8 * k]], o);
  if (kind === 3) p.ellipse(x, y, 10 * k, 4.5 * k, { angle: -0.7, ...o });
}

function mouse(p, x, y, { t, mood, look }) {
  const o = { fill: "#a9b4c4", color: INK, width: 3 };
  for (const side of [-1, 1]) { p.circle(x + side * 27, y - 40, 15, o); p.circle(x + side * 27, y - 40, 7, { fill: tint(PINK, 0.5) }); }
  p.ellipse(x, y, 40, 52, o);
  p.line(x, y - 52, x, y - 26, { width: 2 });
  p.rect(x - 4, y - 46, 8, 15, { r: 4, fill: ORANGE, color: INK, width: 2 });
  p.face(x, y + 6, 27, { t, mood, look });
}

// The mouse from the side: the lamp, the camera and the photos.
function side(p, t, step) {
  p.rect(20, 190, 560, 322, { r: 14, fill: "#eef3fb", color: BLUE, width: 4 });
  p.rect(24, 452, 552, 56, { fill: "#f1dcb9" });
  p.line(24, 452, 576, 452, { color: "#8a5a2b", width: 4 });
  // the body of the mouse, cut open
  const dome = (r, h) => Array.from({ length: 41 }, (_, i) => [270 - r * Math.cos(Math.PI * i / 40), 446 - h * Math.sin(Math.PI * i / 40) ** 0.7]), skin = { fill: "#a9b4c4", color: INK, width: 4 };
  for (const [x, y] of [[352, 250], [412, 282]]) { p.circle(x, y, 27, skin); p.circle(x, y, 13, { fill: tint(PINK, 0.5) }); }
  p.path(dome(208, 212), skin);
  p.path(dome(186, 190), { fill: "#eef3fb", color: INK, width: 3 });
  p.circle(480, 436, 11, { fill: PINK, color: INK, width: 3 });
  const slide = 40 * t % 90;
  for (let i = -1; i < 7; i++) { const x = 130 + 90 * i - slide; if (x > 34 && x < 566) crumb(p, 1 + (i + 1 + Math.floor(40 * t / 90)) % 3, x, 444, 0.9); }
  p.path([[196, 352], [262, 452], [322, 452]], { fill: tint("#d4213d", 0.45) });
  if (step > 1) p.path([[262, 452], [322, 452], [322, 372], [300, 372]], { fill: tint("#d4213d", 0.72) });
  p.circle(190, 340, 20 + 2 * Math.sin(9 * t), { fill: YELLOW, color: INK, width: 3 });
  p.face(190, 340, 14, { t, mood: "happy" });
  if (step < 2) return;
  const flash = (t * 2) % 1;
  p.rect(276, 300, 74, 54, { r: 8, fill: flash < 0.2 ? YELLOW : tint(BLUE, 0.6), color: INK, width: 3 });
  p.rect(292, 354, 42, 18, { fill: INK });
  p.face(313, 326, 20, { t, mood: "wow" });
  for (let i = 0; i < 3; i++) {
    const u = (t / 1.5 + i / 3) % 1;
    p.at(390 + 140 * u, 330 - 96 * Math.sin(0.6 * Math.PI * u), { angle: 0.5 * u, scale: 0.4 + 0.6 * u, alpha: Math.min(1, 6 * (1 - u)) }, q => {
      q.rect(-30, -30, 60, 60, { r: 4, fill: WHITE, color: BLUE, width: 4 });
      [[-14, -12], [10, -4], [-4, 14], [16, 16]].forEach(([x, y], k) => crumb(q, 1 + k % 3, x - 10 * i, y, 0.9));
    });
  }
}

export default function start(kit) {
  const { desk, stops } = plan(kit.rnd, kit.int);
  const game = { side: 0, rounds: 3 }; // the film shows the side view and plays one round
  let n = 0, pic = { ...HOME }, grip = null, drive = 0, glad = 0, tried = false;
  const photo = () => part(desk, stops[n + 1].c, stops[n + 1].r);
  const cell = () => ({ c: Math.round((pic.x - X0) / S), r: Math.round((pic.y - Y0) / S) });
  const onDesk = ({ c, r }) => c >= 0 && r >= 0 && c <= COLS - N && r <= ROWS - N;
  const score = at => onDesk(at) ? agree(part(desk, at.c, at.r), photo()) : 0;
  const centre = ({ c, r }) => ({ x: X0 + (c + N / 2) * S, y: Y0 + (r + N / 2) * S });
  kit.round(1, game.rounds);

  function drop() {
    const at = cell();
    if (!onDesk(at)) { pic = { ...HOME }; return; }
    pic = { x: X0 + at.c * S, y: Y0 + at.r * S };
    tried = true;
    if (score(at) === N * N) { drive = 0.001; kit.sound("boing"); kit.say("fits"); } else { kit.sound("oops"); kit.say("almost"); }
  }

  return Object.assign(game, {
    target: () => ({ x: X0 + stops[n + 1].c * S + 60, y: Y0 + stops[n + 1].r * S + 60 }), // for the film
    down(p) { if (!drive && p.x > pic.x - 12 && p.x < pic.x + 132 && p.y > pic.y - 12 && p.y < pic.y + 132) { grip = { x: p.x - pic.x, y: p.y - pic.y }; tried = false; kit.sound("pop"); } },
    move(p) { if (grip) pic = { x: clamp(p.x - grip.x, 0, 480), y: clamp(p.y - grip.y, 0, 400) }; },
    up() { if (grip) { grip = null; drop(); } },
    key(name) {
      if (drive) return;
      if (name === "ok") return drop();
      const at = onDesk(cell()) ? cell() : stops[n];
      at.c = clamp(at.c + (name === "right") - (name === "left"), 0, COLS - N);
      at.r = clamp(at.r + (name === "down") - (name === "up"), 0, ROWS - N);
      tried = false;
      pic = { x: X0 + at.c * S, y: Y0 + at.r * S };
    },
    draw(p, t, dt) {
      if (drive && drive < 2.4) {
        const before = drive;
        drive += dt;
        if (before < 1.3 && drive >= 1.3) kit.sound("burp");
        if (drive >= 2.4) {
          if (n + 1 >= game.rounds) kit.win();
          else { n++; drive = 0; tried = false; pic = { ...HOME }; kit.round(n + 1, game.rounds); kit.say("next"); }
        }
      }
      const u = ease(drive / 1.3), a = centre(stops[n]), b = centre(stops[n + 1]), m = { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) };
      // the desk
      p.rect(X0 - 8, Y0 - 8, COLS * S + 16, ROWS * S + 16, { r: 10, fill: "#f6e6ca", color: "#8a5a2b", width: 3 });
      desk.forEach((row, r) => row.forEach((kind, c) => kind && crumb(p, kind, X0 + (c + 0.5) * S, Y0 + (r + 0.5) * S)));
      // the screen shows the same desk, smaller
      const sx = x => SCREEN.x + (x - X0) / S * SCREEN.k, sy = y => SCREEN.y + (y - Y0) / S * SCREEN.k;
      p.rect(SCREEN.x - 12, SCREEN.y - 10, COLS * SCREEN.k + 24, ROWS * SCREEN.k + 20, { r: 10, fill: INK });
      p.rect(SCREEN.x, SCREEN.y, COLS * SCREEN.k, ROWS * SCREEN.k, { fill: "#dfeaff" });
      if (drive < 1.3) {
        p.path([[sx(b.x) - 17, sy(b.y) + 10], [sx(b.x) + 17, sy(b.y) + 10], [sx(b.x) + 17, sy(b.y) - 8]], { fill: YELLOW, color: INK, width: 2 });
        p.face(sx(b.x) + 6, sy(b.y) + 4, 9, { t, mood: drive ? "wow" : "happy" });
      }
      p.at(sx(m.x), sy(m.y), { scale: drive > 1.3 ? 1 + 0.3 * Math.sin(Math.min(1, drive - 1.3) * Math.PI) : 1 }, q =>
        q.path([[0, 0], [0, 26], [7, 20], [12, 31], [17, 28], [12, 18], [21, 17]], { fill: WHITE, color: INK, width: 3 }));
      // the mouse, its light and its cable
      if (!drive) p.rect(a.x - 60, a.y - 60, 120, 120, { color: "#d4213d", width: 3, dash: [8, 7] });
      const end = { x: SCREEN.x + 117, y: SCREEN.y + 140 };
      p.path(Array.from({ length: 25 }, (_, i) => { const v = i / 24, w = 1 - v; return [w ** 3 * m.x + 3 * w * w * v * m.x + 3 * w * v * v * end.x + v ** 3 * end.x, w ** 3 * (m.y - 50) + 3 * w * w * v * (m.y - 110) + 3 * w * v * v * (end.y + 50) + v ** 3 * end.y]; }), { color: INK, width: 5 });
      const points = score(cell()), lying = onDesk(cell()) && (grip || tried);
      mouse(p, m.x, m.y, { t, mood: drive ? "silly" : lying && points < 12 && tried ? "sad" : lying && points > 11 ? "wow" : "happy", look: { x: pic.x + 60, y: pic.y + 60 } });
      // the photo
      if (!drive) {
        if (pic.y === HOME.y) p.text(kit.t("photo"), HOME.x + 60, HOME.y + 140, 22, { color: BLUE, bold: true });
        p.at(0, 0, { alpha: pic.y === HOME.y ? 1 : 0.6 }, q => q.rect(pic.x, pic.y, 120, 120, { r: 6, fill: WHITE }));
        photo().forEach((kind, i) => {
          const x = pic.x + (i % N + 0.5) * S, y = pic.y + (Math.floor(i / N) + 0.5) * S, at = cell();
          if (!kind) return;
          crumb(p, kind, x, y);
          if (lying) p.circle(x, y, 14, { color: desk[at.r + Math.floor(i / N)][at.c + i % N] === kind ? GREEN : LINE, width: 4 });
        });
        p.rect(pic.x, pic.y, 120, 120, { r: 6, color: BLUE, width: 5 });
      } else {
        p.rect(b.x - 60, b.y - 60, 120, 120, { r: 6, color: GREEN, width: 5 });
        if (drive < 1.3) p.arrow(a.x, a.y, m.x, m.y, { color: GREEN, width: 8 });
      }
      if (game.side) side(p, t, game.side);
    },
  });
}

export function* demo(game, kit) {
  game.rounds = 1;
  game.side = 1;
  yield { tell: 0, wait: 2 };
  game.side = 2;
  yield { tell: 1, wait: 3 };
  game.side = 0;
  yield { tell: 2, move: { x: HOME.x + 60, y: HOME.y + 60 }, for: 1.2 };
  yield { down: { x: HOME.x + 60, y: HOME.y + 60 } };
  const at = game.target();
  yield { tell: 3, move: { x: clamp(at.x + 95, 90, 510), y: clamp(at.y - 80, 260, 440) }, for: 2.4 };
  yield { move: at, for: 1.6 };
  yield { tell: 4, up: true };
  yield { tell: 5, wait: 2.6 };
}
