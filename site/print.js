// The page "Print and play": cards for babies, colouring sheets, jigsaw puzzles and a memory game.
// Every picture is drawn by the Pen of the games on a stage of 600 x 520 units, so nothing is a photo or a foreign image.
// The texts are Polish; ponytail: add T.en with the same keys when the English page comes.
import { Pen, W, H, WHITE, INK, BLUE, ORANGE, GREEN, PINK, YELLOW, CLAY, tint, shade } from "./kit.js";

const BLACK = "#000000", SKIN = "#ffd9b3", PRINT_W = 1600; // 1600 px on 190 mm of paper is 214 dpi
const SITE = "https://allensteincomputing.eu/";

export const T = {
  pl: {
    title: "Wydrukuj i baw się", print: "Drukuj", again: "Od nowa", picture: "Obrazek",
    tabs: { babies: "Karty dla niemowląt", colour: "Kolorowanki", puzzle: "Puzzle", memory: "Memory" },
    babies: {
      adults: [
        "Karty są dla dzieci od urodzenia do 12 miesięcy. Pokazuje je dorosły.",
        "Trzymaj kartę około 20–30 cm od oczu dziecka.",
        "Pokazuj, gdy dziecko nie śpi i chce patrzeć. Gdy odwraca wzrok, skończ.",
        "Nie dawaj kartki do rączki ani do buzi. Nie zostawiaj dziecka samego z kartą.",
        "Karty nie służą do snu. Nie wkładaj ich do łóżeczka ani do kołyski.",
        "To zabawa, nie ćwiczenie wzroku. Pokazując kartę, mów do dziecka spokojnym głosem.",
      ],
      source: "Źródło odległości: HealthyChildren.org, strona Amerykańskiej Akademii Pediatrii",
      foot: "Pokazuje dorosły, z 20–30 cm. Nie do rączki i nie do buzi.",
      names: { rings: "koła", board: "szachownica", face: "twarz", spiral: "spirala", waves: "fale", sun: "słońce", cat: "kotek", leaf: "listek" },
    },
    colour: {
      adults: ["Kolorowanki są od 3 lat. Czytaj zdanie pod obrazkiem i pytaj, co dziecko widzi."],
    },
    art: {
      human: ["Człowiek", "Człowiek patrzy, pyta i uczy się przez całe życie."],
      sun: ["Słońce", "Słońce to gwiazda. Daje nam światło i ciepło."],
      atom: ["Atom", "Woda, kamień i ty składacie się z atomów."],
      lamp: ["Kaganek", "Kaganek to mała lampka na olej."],
      cat: ["Kot", "Kot czuje wąsami, co jest blisko."],
      mouse: ["Mysz", "Mysz bada świat nosem i wąsami."],
      well: ["Studnia", "W studni zbiera się woda spod ziemi."],
      grass: ["Trawa", "Trawa rośnie dzięki światłu, wodzie i powietrzu."],
      hole: ["Czarna dziura", "Z wnętrza czarnej dziury nie ucieka nawet światło."],
      tesseract: ["Tesserakt", "To cień kostki, która ma cztery wymiary."],
    },
    puzzle: {
      adults: [
        "Wydruk wytnij razem z dzieckiem. Nożyczki trzyma dorosły albo starsze dziecko pod opieką.",
        "Dzieciom poniżej 3 lat daj tylko 4 duże kawałki i nie zostawiaj ich samych.",
      ],
      goal: "Przeciągnij kawałek na jego miejsce.",
      keys: "Klawiatura: strzałki wybierają, Enter bierze i kładzie.",
      pieces: { 2: "4 kawałki", 3: "9 kawałków", 4: "16 kawałków", 5: "25 kawałków" },
      chosen: "Kawałek {n} z {of}. Naciśnij Enter.", place: "Rząd {r}, kolumna {c}.",
      fits: "Pasuje!", elsewhere: "Tu nie pasuje. Spróbuj gdzie indziej.", win: "Brawo! Obrazek jest cały.",
      board: "Układanka. Strzałki wybierają, Enter bierze i kładzie.", sheet: "Kartka do wycięcia", cutline: "Tnij wzdłuż linii, razem z dorosłym.",
    },
    memory: {
      adults: ["Czytaj słowo głośno, gdy dziecko je odkryje. Wycięte kartki to zabawa od 3 lat."],
      goal: "Znajdź parę: obrazek i słowo.", closed: "Karta {n}, zakryta", picture: "obrazek: {name}", word: "słowo: {name}",
      fits: "Jest para!", elsewhere: "To nie para. Zapamiętaj, gdzie leżą.", win: "Brawo! Wszystkie pary odkryte.", sheet: "Kartki do wycięcia",
    },
  },
};

// ---------------------------------------------------------------- cards for babies: black and white only

const disc = (p, x, y, r, fill = BLACK) => p.circle(x, y, r, { fill });
const stroke = (p, points, width, color = BLACK) => p.path(points, { color, width });
const curve = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

export const BABY = {
  rings: p => [250, 210, 170, 130, 90, 45].forEach((r, i) => disc(p, 300, 260, r, i % 2 ? WHITE : BLACK)),
  board: p => { p.rect(60, 20, 480, 480, { fill: WHITE, color: BLACK, width: 12 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) p.rect(60 + 120 * i, 20 + 120 * j, 120, 120, { fill: BLACK }); },
  face: p => {
    p.circle(300, 260, 230, { fill: WHITE, color: BLACK, width: 26 });
    for (const x of [215, 385]) { disc(p, x, 200, 52); disc(p, x + 14, 185, 15, WHITE); }
    p.arc(300, 275, 120, 0.15 * Math.PI, 0.85 * Math.PI, { color: BLACK, width: 30 });
  },
  spiral: p => stroke(p, curve(400, u => { const a = u * 7 * Math.PI, r = 12 + 228 * u; return [300 + r * Math.cos(a), 260 + r * Math.sin(a)]; }), 34),
  waves: p => { for (let i = 0; i < 5; i++) stroke(p, curve(80, u => [35 + 530 * u, 60 + 100 * i + 30 * Math.sin(u * 4 * Math.PI)]), 46); },
  sun: p => {
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.line(300 + 150 * Math.cos(a), 260 + 150 * Math.sin(a), 300 + 235 * Math.cos(a), 260 + 235 * Math.sin(a), { color: BLACK, width: 36 }); }
    disc(p, 300, 260, 120);
  },
  cat: p => {
    for (const s of [-1, 1]) p.path([[300 + s * 210, 30], [300 + s * 40, 120], [300 + s * 195, 240]], { fill: BLACK });
    disc(p, 300, 290, 200);
    for (const s of [-1, 1]) {
      disc(p, 300 + s * 80, 255, 55, WHITE); disc(p, 300 + s * 80, 255, 26);
      for (const dy of [0, 40]) p.line(300 + s * 70, 355 + dy / 2, 300 + s * 185, 340 + dy, { color: WHITE, width: 9 });
    }
    p.path([[278, 325], [322, 325], [300, 352]], { fill: WHITE });
    p.arc(278, 362, 22, 0, Math.PI, { color: WHITE, width: 9 });
    p.arc(322, 362, 22, 0, Math.PI, { color: WHITE, width: 9 });
  },
  leaf: p => {
    const side = s => curve(40, u => [300 + s * 190 * Math.sin(Math.PI * u) * (1 - 0.35 * u), 450 - 430 * u]);
    p.path([...side(1), ...side(-1).reverse()], { fill: BLACK });
    p.line(300, 500, 300, 60, { color: WHITE, width: 14 });
    stroke(p, [[300, 500], [300, 445]], 22);
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) p.line(300, 380 - 100 * i, 300 + s * (120 - 20 * i), 310 - 100 * i, { color: WHITE, width: 11 });
  },
};

// ---------------------------------------------------------------- pictures for colouring, puzzles and memory

// A picture is f(pen, paint, colored): paint(colour) is the colour in a colourful picture and white on a colouring sheet.
// The edges are thick, so that a crayon does not cross them.
const E = { color: INK, width: 7 };
const oval = (p, paint, x, y, rx, ry, fill, angle = 0) => p.ellipse(x, y, rx, ry, { angle, fill: paint(fill), ...E });
const ball = (p, paint, x, y, r, fill) => p.circle(x, y, r, { fill: paint(fill), ...E });
const poly = (p, paint, points, fill) => p.path(points, { close: true, fill: paint(fill), ...E });
const box = (p, paint, x, y, w, h, r, fill) => p.rect(x, y, w, h, { r, fill: paint(fill), ...E });
const star = (p, paint, x, y, r, fill = YELLOW) => poly(p, paint, Array.from({ length: 10 }, (_, i) => {
  const a = i * Math.PI / 5 - Math.PI / 2, k = i % 2 ? r * 0.45 : r;
  return [x + k * Math.cos(a), y + k * Math.sin(a)];
}), fill);

function person(p, paint) {
  for (const s of [-1, 1]) {
    poly(p, paint, [[300 + s * 45, 245], [300 + s * 130, 300], [300 + s * 112, 335], [300 + s * 40, 295]], ORANGE); // arm
    ball(p, paint, 300 + s * 128, 323, 22, SKIN); // hand
    box(p, paint, 300 + s * 32 - 25, 340, 50, 80, 14, BLUE); // leg
    oval(p, paint, 300 + s * 44, 427, 44, 22, CLAY); // shoe
  }
  box(p, paint, 237, 232, 126, 128, 34, ORANGE);
  ball(p, paint, 300, 160, 82, SKIN);
  p.path([...curve(20, u => [300 + 82 * Math.cos(Math.PI * (1.08 + 0.84 * u)), 160 + 82 * Math.sin(Math.PI * (1.08 + 0.84 * u))]), [330, 112], [300, 122], [265, 108]], { close: true, fill: paint(CLAY), ...E });
  p.face(300, 170, 62);
}

export const ART = {
  human(p, paint, colored) {
    ball(p, paint, 300, 260, 245, tint(BLUE, 0.85));
    p.arc(300, 260, 212, -2.5, -1.9, { color: colored ? WHITE : INK, width: 10 });
    if (colored) p.human(300, 440, 90); // the main person of the site, as the games draw it
    else person(p, paint); // open shapes for crayons
  },
  sun(p, paint) {
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5, at = (r, d) => [300 + r * Math.cos(a + d), 260 + r * Math.sin(a + d)];
      poly(p, paint, [at(150, -0.22), at(248, 0), at(150, 0.22)], ORANGE);
    }
    ball(p, paint, 300, 260, 140, YELLOW);
    p.face(300, 265, 115);
  },
  atom(p, paint) {
    for (const a of [0, Math.PI / 3, -Math.PI / 3]) p.ellipse(300, 260, 250, 95, { angle: a, color: INK, width: 7 });
    for (const [x, y, c] of [[262, 240, PINK], [338, 240, BLUE], [300, 300, PINK], [300, 250, BLUE]]) ball(p, paint, x, y, 48, c);
    for (const [x, y] of [[550, 260], [175, 477], [175, 43]]) ball(p, paint, x, y, 34, GREEN);
  },
  lamp(p, paint, colored) {
    if (colored) return p.lamp(292, 285, 340);
    p.at(292, 285, { scale: 3.4 }, q => {
      const e = { color: INK, width: 2.1 };
      q.arc(-50, 2, 17, 0.35 * Math.PI, 1.65 * Math.PI, e);
      q.path([[22, -8], [52, -24], [70, -24], [66, -10], [40, 24]], { close: true, fill: WHITE, ...e });
      q.ellipse(0, 40, 27, 9, { fill: WHITE, ...e });
      q.ellipse(0, 10, 48, 32, { fill: WHITE, ...e });
      q.path([[56, -26], [55, -37], [62, -54], [71, -38], [70, -26], [63, -22]], { close: true, fill: WHITE, ...e });
      q.face(-4, 12, 27);
    });
  },
  cat(p, paint) {
    p.path([...curve(20, u => [400 + 130 * Math.sin(Math.PI * u * 0.8), 460 - 250 * u]), ...curve(20, u => [380 + 100 * Math.sin(Math.PI * (1 - u) * 0.8), 240 + 170 * u])], { close: true, fill: paint(ORANGE), ...E });
    oval(p, paint, 300, 365, 125, 120, ORANGE);
    oval(p, paint, 300, 400, 60, 72, WHITE);
    for (const s of [-1, 1]) {
      oval(p, paint, 300 + s * 70, 475, 48, 28, ORANGE);
      poly(p, paint, [[300 + s * 140, 25], [300 + s * 40, 80], [300 + s * 125, 160]], ORANGE);
      poly(p, paint, [[300 + s * 118, 58], [300 + s * 75, 84], [300 + s * 112, 122]], PINK);
    }
    ball(p, paint, 300, 180, 125, ORANGE);
    p.face(300, 175, 100);
    for (const s of [-1, 1]) for (const dy of [0, 30]) p.line(300 + s * 70, 220 + dy / 2, 300 + s * 200, 200 + dy, { color: INK, width: 5 });
  },
  mouse(p, paint) {
    p.path(curve(40, u => [405 + 160 * u, 400 + 45 * Math.sin(u * 2 * Math.PI) - 60 * u]), { color: INK, width: 12 });
    oval(p, paint, 300, 360, 140, 105, tint(INK, 0.6));
    for (const s of [-1, 1]) {
      ball(p, paint, 245 + s * 118, 120, 78, tint(INK, 0.6));
      ball(p, paint, 245 + s * 118, 120, 44, tint(PINK, 0.6));
      oval(p, paint, 300 + s * 75, 455, 45, 24, tint(PINK, 0.6));
    }
    ball(p, paint, 245, 245, 130, tint(INK, 0.6));
    p.face(245, 240, 100);
    ball(p, paint, 245, 268, 18, PINK);
    for (const s of [-1, 1]) for (const dy of [0, 30]) p.line(245 + s * 70, 290 + dy / 2, 245 + s * 185, 280 + dy, { color: INK, width: 5 });
  },
  well(p, paint) {
    for (const x of [140, 428]) box(p, paint, x, 130, 32, 180, 6, CLAY);
    poly(p, paint, [[80, 145], [300, 20], [520, 145]], "#c8553d");
    box(p, paint, 172, 175, 256, 24, 12, CLAY);
    p.line(300, 199, 300, 250, E);
    poly(p, paint, [[262, 250], [338, 250], [325, 310], [275, 310]], tint(CLAY, 0.3));
    for (let r = 0; r < 3; r++) for (let c = 0; c < (r % 2 ? 4 : 3); c++) {
      const w = 320 / (r % 2 ? 4 : 3);
      box(p, paint, 140 + c * w, 310 + r * 62, w, 62, 8, r % 2 ? "#b9bfc9" : "#9aa3b2");
    }
    oval(p, paint, 300, 505, 235, 14, GREEN);
  },
  grass(p, paint) {
    ball(p, paint, 485, 95, 62, YELLOW);
    for (const [x, lean, high] of [[100, -60, 300], [185, 30, 380], [265, -45, 250], [350, 60, 330], [445, -20, 280], [515, 55, 220]]) {
      const side = s => curve(20, u => [x + s * 36 * (1 - u) + lean * u * u, 440 - high * u]);
      poly(p, paint, [...side(-1), ...side(1).reverse()], GREEN);
    }
    for (let i = 0; i < 6; i++) ball(p, paint, 130 + 40 * Math.cos(i * Math.PI / 3), 100 + 40 * Math.sin(i * Math.PI / 3), 26, PINK);
    ball(p, paint, 130, 100, 30, YELLOW);
    p.line(130, 165, 150, 440, E);
    box(p, paint, 30, 430, 540, 70, 24, CLAY);
  },
  hole(p, paint) {
    for (const [rx, ry, c] of [[275, 120, PINK], [220, 90, ORANGE], [165, 62, YELLOW]]) oval(p, paint, 300, 285, rx, ry, c, -0.12);
    ball(p, paint, 300, 262, 105, "#05060c");
    p.path(curve(30, u => [300 - 165 * Math.cos(Math.PI * u), 285 + 20 * Math.cos(Math.PI * u) + 62 * Math.sin(Math.PI * u)]), E);
    for (const [x, y, r] of [[80, 80, 40], [500, 70, 52], [90, 455, 46], [520, 450, 34], [300, 65, 30]]) star(p, paint, x, y, r);
  },
  tesseract(p, paint) {
    const cube = (x, y, a, d) => [[x, y], [x + a, y], [x + a, y + a], [x, y + a], [x + d, y - d], [x + a + d, y - d], [x + a + d, y + a - d], [x + d, y + a - d]];
    const out = cube(75, 140, 340, 110), inner = cube(208, 208, 140, 45);
    poly(p, paint, [out[0], out[4], out[5], out[6], out[2], out[3]], tint(BLUE, 0.75));
    for (const c of [out, inner]) for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]])
      p.line(...c[a], ...c[b], { color: c === inner ? (paint(PINK) === WHITE ? INK : PINK) : INK, width: 7 });
    out.forEach((corner, i) => p.line(...corner, ...inner[i], E));
    for (const [x, y] of [...out, ...inner]) ball(p, paint, x, y, 13, YELLOW);
  },
};

// Draws a picture on the stage. The colourful one has a sky and dots around, so that every piece of a puzzle differs.
export function picture(pen, name, colored) {
  const paint = colour => colored ? colour : WHITE;
  const dark = name === "hole" || name === "tesseract";
  pen.clear(colored ? (dark ? "#26345c" : tint(BLUE, 0.7)) : WHITE);
  if (colored) {
    if (!dark) pen.rect(0, 410, W, H - 410, { fill: tint(GREEN, 0.45) });
    const hues = [YELLOW, PINK, ORANGE, GREEN, BLUE, WHITE];
    for (let i = 0; i < 42; i++) { // a fixed scatter: the same picture every time
      const x = 22 + (i * 137.5) % 556, y = 22 + (i * 83.3) % 476;
      pen.circle(x, y, 7 + i * 5 % 11, { fill: hues[i % hues.length] });
    }
  }
  ART[name](pen, paint, colored);
}

// ---------------------------------------------------------------- the geometry of a puzzle

// One edge with a tab, from (0,0) to (1,0): three Bezier curves; y is the side on which the tab sticks out.
const TAB = [[[0, 0], [0.35, 0], [0.45, 0.02], [0.41, 0.08]], [[0.41, 0.08], [0.24, 0.26], [0.76, 0.26], [0.59, 0.08]], [[0.59, 0.08], [0.55, 0.02], [0.65, 0], [1, 0]]];
const bezier = (c, u, k) => (1 - u) ** 3 * c[0][k] + 3 * (1 - u) ** 2 * u * c[1][k] + 3 * (1 - u) * u * u * c[2][k] + u ** 3 * c[3][k];
const SHAPE = [[0, 0], ...TAB.flatMap(c => Array.from({ length: 10 }, (_, i) => [bezier(c, (i + 1) / 10, 0), bezier(c, (i + 1) / 10, 1)]))];
function edge([ax, ay], [bx, by], sign) {
  if (!sign) return [[ax, ay], [bx, by]];
  const dx = bx - ax, dy = by - ay;
  return SHAPE.map(([u, v]) => [ax + dx * u - dy * v * sign, ay + dy * u + dx * v * sign]);
}

// Cuts a rectangle into n x n pieces. Neighbours share one edge, so nothing is lost and nothing overlaps.
export function cut(n, w = W, h = H, rnd = Math.random) {
  const cw = w / n, ch = h / n, turn = inside => inside ? (rnd() < 0.5 ? 1 : -1) : 0;
  const flat = Array.from({ length: n + 1 }, (_, r) => Array.from({ length: n }, (_, c) => edge([c * cw, r * ch], [(c + 1) * cw, r * ch], turn(r > 0 && r < n))));
  const up = Array.from({ length: n + 1 }, (_, c) => Array.from({ length: n }, (_, r) => edge([c * cw, r * ch], [c * cw, (r + 1) * ch], turn(c > 0 && c < n))));
  const back = points => [...points].reverse();
  return Array.from({ length: n * n }, (_, i) => {
    const col = i % n, row = Math.floor(i / n), sides = [flat[row][col], up[col + 1][row], back(flat[row + 1][col]), back(up[col][row])];
    return { col, row, sides, points: sides.flatMap(s => s.slice(0, -1)) };
  });
}
export function inside([x, y], points) {
  let yes = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i], [bx, by] = points[j];
    if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) yes = !yes;
  }
  return yes;
}
// A piece that lies dx, dy away from its place jumps there when it is near.
export const near = (dx, dy, n) => Math.hypot(dx, dy) < 0.28 * Math.min(W, H) / n;

// ---------------------------------------------------------------- the page

const make = (tag, props = {}, ...children) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
};
const button = (text, onclick, kind = "tool") => make("button", { type: "button", className: kind, textContent: text, onclick });
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, k) => values[k]);
const shuffle = list => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };

function canvas(draw, label, width = PRINT_W) {
  const el = make("canvas", { width, height: Math.round(width * H / W) }), ctx = el.getContext("2d");
  ctx.scale(width / W, width / W);
  draw(new Pen(ctx));
  el.setAttribute("role", "img");
  el.setAttribute("aria-label", label);
  return el;
}
const sheet = (art, head, text) => make("figure", { className: "kg-sheet" }, ...(head ? [make("h2", { textContent: head })] : []), art,
  make("figcaption", {}, ...(text ? [make("p", { textContent: text })] : []), make("a", { href: SITE, textContent: "allensteincomputing.eu" })));

export function start(root, { lang = "pl" } = {}) {
  const t = T[lang] || T.pl, names = Object.keys(t.art);
  const css = make("link", { rel: "stylesheet", href: new URL("print.css", import.meta.url).href });
  document.head.append(css);
  let leave = () => {};
  const notes = (list, ...more) => make("ul", { className: "kg-notes kg-screen" }, ...list.map(s => make("li", { textContent: s })), ...more);
  const body = make("div", { className: "kg-body" });
  const tabs = make("div", { className: "tools kg-screen" });

  const views = {
    babies() {
      const source = make("li", {}, make("a", { href: "https://www.healthychildren.org/English/ages-stages/baby/Pages/Babys-Vision-Development.aspx", textContent: t.babies.source }));
      body.replaceChildren(notes(t.babies.adults, source), make("div", { className: "kg-sheets" },
        ...Object.entries(BABY).map(([name, draw]) => sheet(canvas(p => { p.clear(); draw(p); }, t.babies.names[name]), "", t.babies.foot))));
    },
    colour() {
      body.replaceChildren(notes(t.colour.adults), make("div", { className: "kg-sheets" },
        ...names.map(name => sheet(canvas(p => picture(p, name, false), t.art[name][0]), t.art[name][0], t.art[name][1]))));
    },
    puzzle() { leave = puzzle(body, t, notes(t.puzzle.adults)); },
    memory() { leave = memory(body, t, notes(t.memory.adults)); },
  };
  const show = id => {
    leave();
    leave = () => {};
    for (const b of tabs.children) b.setAttribute("aria-pressed", b.dataset.id === id);
    views[id]();
  };
  for (const id of Object.keys(views)) {
    const b = button(t.tabs[id], () => show(id));
    b.dataset.id = id;
    tabs.append(b);
  }
  const head = document.querySelector("main h1") ? [] : [make("h1", { className: "kg-screen", textContent: t.title })];
  const page = make("div", { className: "kg-print" }, ...head, tabs, make("div", { className: "tools kg-screen" }, button(t.print, () => window.print(), "tool film")), body);
  root.replaceChildren(page);
  const wanted = location.hash.slice(1);
  show(Object.hasOwn(views, wanted) ? wanted : "colour");
  return { remove() { leave(); page.remove(); css.remove(); } };
}

// The puzzle: a frame and a tray of the same size, side by side on a wide screen and one above the other on a phone.
function puzzle(body, t, notes) {
  const names = Object.keys(t.art), GAP = 36, K = 2; // K: pixels per unit of the board
  const S = 1.22, TW = W * S, TH = H * S; // the tray is wider than the picture, so that the pieces lie apart
  let name = "human", n = 2, pieces, held = null, sel = 0, cell = null, wide, done;
  const board = make("canvas", { className: "kg-board", tabIndex: 0 }), ctx = board.getContext("2d");
  board.setAttribute("role", "application");
  board.setAttribute("aria-label", t.puzzle.board);
  const status = make("p", { className: "kg-status" });
  status.setAttribute("role", "status");
  const paper = make("div", { className: "kg-sheets" });
  const pick = make("select", {}, ...names.map(k => new Option(t.art[k][0], k)));
  pick.onchange = () => { name = pick.value; deal(); };
  const levels = [2, 3, 4, 5].map(k => button(t.puzzle.pieces[k], () => { n = k; deal(); }));
  body.replaceChildren(
    make("p", { className: "kg-goal kg-screen", textContent: `${t.puzzle.goal} ${t.puzzle.keys}` }),
    make("div", { className: "tools kg-screen" }, make("label", { className: "tool" }, t.picture, pick), ...levels, button(t.again, () => deal())),
    status, make("div", { className: "kg-screen" }, board), notes, make("h2", { className: "kg-screen", textContent: t.puzzle.sheet }), paper);

  const origin = () => wide ? [GAP, GAP + (TH - H) / 2] : [GAP + (TW - W) / 2, GAP]; // the corner of the frame on the board
  const tray = () => wide ? [W + GAP, -(TH - H) / 2] : [-(TW - W) / 2, H + GAP]; // from the frame to the tray
  const size = () => wide ? [W + TW + 3 * GAP, TH + 2 * GAP] : [TW + 2 * GAP, H + TH + 3 * GAP];

  function deal() {
    const parts = cut(n), whole = canvas(p => picture(p, name, true), "", W * K), m = Math.ceil(0.25 * Math.max(W, H) / n);
    const [tx, ty] = tray(), slots = shuffle(parts.map((_, i) => i));
    pieces = parts.map((part, i) => {
      const x0 = part.col * W / n, y0 = part.row * H / n, art = make("canvas", { width: (W / n + 2 * m) * K, height: (H / n + 2 * m) * K });
      const g = art.getContext("2d");
      g.scale(K, K);
      g.translate(m - x0, m - y0);
      g.beginPath();
      part.points.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y));
      g.closePath();
      g.save(); g.clip(); g.drawImage(whole, 0, 0, W, H); g.restore();
      g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      const slot = parts[slots[i]]; // dx, dy: how far the piece lies from its place
      return { ...part, art, x0, y0, m, dx: tx + ((slot.col + 0.5) * S - part.col - 0.5) * W / n, dy: ty + ((slot.row + 0.5) * S - part.row - 0.5) * H / n, locked: false };
    });
    shuffle(pieces); // the arrows of the keyboard must not walk the pieces in the order of the answer
    held = cell = null;
    sel = 0;
    done = false;
    status.textContent = "";
    levels.forEach((b, i) => b.setAttribute("aria-pressed", i + 2 === n));
    paper.replaceChildren(sheet(canvas(p => {
      picture(p, name, true);
      for (const part of parts) p.path(part.points, { close: true, color: INK, width: 2.5 });
    }, t.art[name][0]), t.art[name][0], t.puzzle.cutline));
    paint(whole);
  }

  let ghost;
  function paint(whole = ghost) {
    ghost = whole;
    const [w, h] = size(), pen = new Pen(ctx);
    ctx.setTransform(K, 0, 0, K, 0, 0);
    ctx.fillStyle = WHITE;
    ctx.fillRect(0, 0, w, h);
    pen.at(...origin(), {}, p => {
      ctx.globalAlpha = 0.22; ctx.drawImage(ghost, 0, 0, W, H); ctx.globalAlpha = 1;
      p.rect(0, 0, W, H, { color: INK, width: 3 });
      if (cell) p.rect(cell[0] * W / n, cell[1] * H / n, W / n, H / n, { fill: "rgba(255, 201, 51, 0.5)", color: INK, width: 5, dash: [14, 10] });
      for (const piece of [...pieces].sort((a, b) => b.locked - a.locked)) ctx.drawImage(piece.art, piece.x0 - piece.m + piece.dx, piece.y0 - piece.m + piece.dy, piece.art.width / K, piece.art.height / K);
      const marked = held ?? (document.activeElement === board && !done ? loose()[sel] : null);
      if (marked) p.at(marked.dx, marked.dy, {}, q => {
        q.path(marked.points, { close: true, color: INK, width: 10 });
        q.path(marked.points, { close: true, color: YELLOW, width: 5 });
      });
    });
  }
  const loose = () => pieces.filter(p => !p.locked);
  const front = piece => pieces.push(...pieces.splice(pieces.indexOf(piece), 1));
  function lock(piece) {
    Object.assign(piece, { dx: 0, dy: 0, locked: true });
    sel = 0;
    done = !loose().length;
    status.textContent = done ? t.puzzle.win : t.puzzle.fits;
  }

  let last = null; // where the pointer was
  const at = e => { const r = board.getBoundingClientRect(), [w, h] = size(), [ox, oy] = origin(); return [(e.clientX - r.left) / r.width * w - ox, (e.clientY - r.top) / r.height * h - oy]; };
  board.onpointerdown = e => {
    const [x, y] = at(e);
    held = [...loose()].reverse().find(p => inside([x - p.dx, y - p.dy], p.points)) ?? null;
    if (!held) return;
    cell = null;
    front(held);
    last = [x, y];
    board.setPointerCapture(e.pointerId);
    paint();
  };
  board.onpointermove = e => {
    if (!held || !last) return;
    const [x, y] = at(e), [w, h] = size(), [ox, oy] = origin(), cx = held.x0 + W / n / 2, cy = held.y0 + H / n / 2;
    held.dx = Math.min(w - ox - cx, Math.max(-ox - cx, held.dx + x - last[0])); // the middle of a piece never leaves the board
    held.dy = Math.min(h - oy - cy, Math.max(-oy - cy, held.dy + y - last[1]));
    last = [x, y];
    paint();
  };
  board.onpointerup = board.onpointercancel = () => {
    if (held && near(held.dx, held.dy, n)) lock(held);
    held = last = null;
    paint();
  };
  board.onkeydown = e => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!step && e.key !== "Enter" && e.key !== " " && e.key !== "Escape") return;
    e.preventDefault();
    const list = loose();
    if (!list.length) return;
    if (e.key === "Escape") held = cell = null;
    else if (!held) {
      if (step) sel = (sel + step[0] + step[1] + list.length) % list.length;
      else { held = list[sel]; front(held); sel = loose().indexOf(held); cell = [0, 0]; }
      status.textContent = held ? fill(t.puzzle.place, { r: 1, c: 1 }) : fill(t.puzzle.chosen, { n: sel + 1, of: list.length });
    } else if (step) {
      cell = cell.map((v, i) => Math.min(n - 1, Math.max(0, v + step[i])));
      status.textContent = fill(t.puzzle.place, { r: cell[1] + 1, c: cell[0] + 1 });
    } else {
      if (cell[0] === held.col && cell[1] === held.row) lock(held);
      else status.textContent = t.puzzle.elsewhere;
      held = cell = null;
    }
    paint();
  };
  board.onfocus = board.onblur = () => paint();

  const fit = () => {
    const width = body.clientWidth, side = width > 760;
    if (!width || (side === wide && pieces) || matchMedia("print").matches) return; // printing must not deal again
    wide = side;
    const [w, h] = size();
    board.width = w * K;
    board.height = h * K;
    board.classList.toggle("kg-wide", wide);
    deal();
  };
  const watch = new ResizeObserver(fit);
  watch.observe(body);
  fit();
  return () => watch.disconnect();
}

// Memory: six pairs of a picture and its word.
function memory(body, t, notes) {
  const pairs = ["human", "sun", "atom", "cat", "mouse", "well"];
  const cards = pairs.flatMap(name => [{ name, word: false }, { name, word: true }]);
  const face = (card, width) => card.word ? make("b", { textContent: t.art[card.name][0] })
    : canvas(p => picture(p, card.name, true), t.art[card.name][0], width);
  const status = make("p", { className: "kg-status" });
  status.setAttribute("role", "status");
  const grid = make("div", { className: "kg-memory kg-screen" });
  let open = [], timer = 0;

  const deal = () => {
    clearTimeout(timer);
    open = [];
    status.textContent = "";
    grid.replaceChildren(...shuffle([...cards]).map((card, i) => {
      const b = make("button", { type: "button", className: "kg-card" });
      const close = () => { b.replaceChildren("?"); b.setAttribute("aria-label", fill(t.memory.closed, { n: i + 1 })); b.classList.remove("kg-open"); };
      close();
      b.onclick = () => {
        if (open.length === 2 || b.classList.contains("kg-open")) return;
        b.replaceChildren(face(card, 300));
        b.setAttribute("aria-label", fill(card.word ? t.memory.word : t.memory.picture, { name: t.art[card.name][0] }));
        b.classList.add("kg-open");
        open.push({ card, close });
        if (open.length < 2) return;
        if (open[0].card.name === open[1].card.name) {
          open = [];
          status.textContent = grid.querySelectorAll(".kg-open").length === cards.length ? t.memory.win : t.memory.fits;
        } else {
          status.textContent = t.memory.elsewhere;
          timer = setTimeout(() => { open.forEach(o => o.close()); open = []; }, 1600);
        }
      };
      return b;
    }));
  };
  body.replaceChildren(
    make("p", { className: "kg-goal kg-screen", textContent: t.memory.goal }),
    make("div", { className: "tools kg-screen" }, button(t.again, deal)),
    status, grid, notes, make("h2", { className: "kg-screen", textContent: t.memory.sheet }),
    make("div", { className: "kg-sheets" }, make("figure", { className: "kg-sheet" },
      make("div", { className: "kg-cut" }, ...cards.map(card => make("div", {}, face(card, 500)))),
      make("figcaption", {}, make("a", { href: SITE, textContent: "allensteincomputing.eu" })))));
  deal();
  return () => clearTimeout(timer);
}
