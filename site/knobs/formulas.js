// Formulas that build themselves. Each letter of a formula has one colour, and the same colour stands in the picture.
// draw(p, t, v): v goes from 0 (loose pieces) to 1 (the formula is true before your eyes). value() counts the same thing a second way for the test.
import { INK, WHITE, GRAY, BLUE, ORANGE, GREEN, PINK, YELLOW, tint, clamp, lerp, ease } from "../kit.js";

const TAU = 2 * Math.PI, NIGHT = "#131a33";
const paper = p => p.clear("#f7f9fd");
const go = v => ease(clamp((v - 0.05) / 0.9)); // a short rest at both ends
const part = (v, i, n) => ease(clamp(v * n - i)); // the i-th of n moves
// A formula in colours: [[text, colour, raised], ...], centred at x.
function write(p, parts, x, y, size = 46) {
  const c = p.c, wide = parts.map(([s, , up]) => { c.font = `700 ${up ? size * 0.62 : size}px Lato, sans-serif`; return c.measureText(s).width + size * 0.08; });
  let at = x - wide.reduce((a, b) => a + b, 0) / 2;
  parts.forEach(([s, color, up], i) => { p.text(s, at + wide[i] / 2, up ? y - size * 0.32 : y, up ? size * 0.62 : size, { color: color ?? INK, bold: true }); at += wide[i]; });
}
const brick = (p, x, y, s, fill, alpha = 1) => p.at(0, 0, { alpha }, q => q.rect(x + 2, y + 2, s - 4, s - 4, { r: 7, fill, color: WHITE, width: 2 }));

// The square with side a + b and four equal triangles that only slide: first they leave c², at the end a² and b².
const A = 130, B = 190, S = A + B;
export const TRIANGLES = [
  { at: [[0, 0], [A, 0], [0, B]], by: [0, 0] }, { at: [[S, S], [B, S], [S, A]], by: [-B, -A] },
  { at: [[S, 0], [S, A], [A, 0]], by: [0, B] }, { at: [[0, S], [0, B], [B, S]], by: [A, 0] },
];

export const FORMULAS = [
  { id: "rectangle", beats: 15, source: "https://en.wikipedia.org/wiki/Multiplication", value: () => [3 * 5, Array.from({ length: 3 }, () => 5).reduce((a, b) => a + b)],
    draw(p, t, v) {
      paper(p);
      write(p, [["5", BLUE], [" × "], ["3", ORANGE], [" = "], [String(Math.round(go(v) * 15)), GREEN]], 300, 60);
      for (let i = 0; i < 15; i++) { const u = clamp(go(v) * 15 - i), x = 190 + 74 * (i % 5), y = 380 - 74 * Math.floor(i / 5); brick(p, lerp(70, x, ease(u)), lerp(300, y, ease(u)) - 60 * Math.sin(Math.PI * u), 74, GREEN, u > 0 ? 1 : 0); }
      for (let i = 0; i < 5; i++) p.text(i + 1, 227 + 74 * i, 482, 26, { color: BLUE, bold: true });
      for (let i = 0; i < 3; i++) p.text(i + 1, 578, 417 - 74 * i, 26, { color: ORANGE, bold: true });
      p.human(85, 470, 40, { t, mood: v > 0.95 ? "wow" : "happy", up: v > 0.02 && v < 0.95 });
    } },
  { id: "odd", beats: 6, source: "https://en.wikipedia.org/wiki/Square_number", value: () => [[1, 3, 5, 7, 9, 11].reduce((a, b) => a + b), 6 ** 2],
    draw(p, t, v) {
      paper(p);
      const n = Math.min(6, Math.floor(go(v) * 6 + 0.001)), colors = [PINK, ORANGE, YELLOW, GREEN, BLUE, "#8a63d2"];
      write(p, n ? [...Array.from({ length: n }, (_, i) => [(i ? " + " : "") + (2 * i + 1), colors[i]]), [" = " + n], ["2", INK, true]] : [["?"]], 300, 50, 36);
      for (let k = 0; k < 6; k++) { // one more corner of bricks around the square
        const u = part(go(v), k, 6), far = (1 - u) * 130;
        for (let i = 0; i <= 2 * k; i++) { const c = i <= k ? k : 2 * k - i, r = i <= k ? i : k; brick(p, 190 + 62 * c + far, 420 - 62 * r - far, 62, colors[k], u); }
      }
      p.human(90, 482, 38, { t, mood: "happy", up: v > 0.95 });
    } },
  { id: "stairs", beats: 2, source: "https://en.wikipedia.org/wiki/Triangular_number", value: () => [Array.from({ length: 100 }, (_, i) => i + 1).reduce((a, b) => a + b), 100 * 101 / 2],
    draw(p, t, v) {
      paper(p);
      const n = 6, s = 50, u = part(go(v), 0, 2), w = part(go(v), 1, 2);
      write(p, [["1 + 2 + 3 + 4 + 5 + 6", BLUE], [" = "], ["6 × 7", u >= 1 ? GREEN : tint(INK, 0.6)], [" : 2"]], 300, 50, 36);
      const x0 = 190, y0 = 470;
      for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) brick(p, x0 + s * i, y0 - s * (j + 1), s, BLUE);
      p.at(lerp(480, x0 + s * n / 2, u), lerp(190, y0 - s * (n + 1) / 2, u), { angle: Math.PI * u, alpha: 0.25 + 0.75 * u }, q => { for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) brick(q, s * (i - n / 2), s * ((n + 1) / 2 - j - 1), s, ORANGE); });
      if (w > 0) p.at(0, 0, { alpha: w }, q => { q.rect(x0, y0 - s * (n + 1), s * n, s * (n + 1), { color: GREEN, width: 8 }); q.text("6", x0 + s * n / 2, y0 + 26, 30, { color: GREEN, bold: true }); q.text("7", x0 + s * n + 24, y0 - s * 3.5, 30, { color: GREEN, bold: true }); });
      p.human(90, 482, 38, { t, mood: w > 0.9 ? "wow" : "happy" });
    } },
  { id: "pythagoras", beats: 3, source: "https://www.cut-the-knot.org/pythagoras/", value: () => [A * A + B * B, S * S - 4 * (A * B / 2)],
    draw(p, t, v) {
      paper(p);
      const u = go(v), x0 = 200, y0 = 120, at = (q, by = [0, 0], k = 0) => q.map(([x, y]) => [x0 + x + by[0] * k, y0 + y + by[1] * k]);
      write(p, [["a", BLUE], ["2", BLUE, true], [" + "], ["b", ORANGE], ["2", ORANGE, true], [" = "], ["c", GREEN], ["2", GREEN, true]], 300, 56);
      p.rect(x0, y0, S, S, { fill: mixed(u), color: INK, width: 4 });
      if (u < 0.02) { p.path(at([[A, 0], [S, A], [B, S], [0, B]]), { fill: tint(GREEN, 0.45) }); write(p, [["c", GREEN], ["2", GREEN, true]], x0 + S / 2, y0 + S / 2, 54); }
      if (u > 0.98) { p.rect(x0, y0 + B, A, A, { fill: tint(BLUE, 0.45) }); p.rect(x0 + A, y0, B, B, { fill: tint(ORANGE, 0.45) }); write(p, [["a", BLUE], ["2", BLUE, true]], x0 + A / 2, y0 + B + A / 2, 48); write(p, [["b", ORANGE], ["2", ORANGE, true]], x0 + A + B / 2, y0 + B / 2, 54); }
      TRIANGLES.forEach(({ at: q, by }, i) => p.path(at(q, by, i ? part(u, i - 1, 3) : 0), { fill: [YELLOW, PINK, "#8a63d2", "#4bb3a7"][i], color: WHITE, width: 3 }));
      p.human(95, 452, 40, { t, mood: u > 0.98 ? "wow" : "happy", up: u > 0.02 && u < 0.98 });
    } },
  { id: "pizza", beats: 1, source: "https://en.wikipedia.org/wiki/Area_of_a_circle", value: () => [Math.PI, 2 * Array.from({ length: 20000 }, (_, i) => 2 * Math.sqrt(1 - (-1 + (i + 0.5) / 10000) ** 2) / 10000).reduce((a, b) => a + b) / 2],
    draw(p, t, v) {
      paper(p);
      const n = 24, r = 125, u = go(v), half = Math.PI / n, step = r * Math.sin(half), x0 = 300 - step * n / 2;
      write(p, [["P", GREEN], [" = "], ["π r", ORANGE], [" × "], ["r", BLUE]], 300, 50);
      for (let i = 0; i < n; i++) { // a slice points up or down, in turn, and the row is almost a rectangle
        const a = (i + 0.5) * TAU / n, up = i % 2, k = ease(clamp(u * 1.6 - 0.6 * i / n)), x = lerp(300, x0 + step * (i + 0.5), k), y = lerp(290, up ? 290 - r / 2 : 290 + r / 2, k);
        const target = up ? Math.PI / 2 : -Math.PI / 2, turn = ((target - a + 3 * Math.PI) % TAU) - Math.PI;
        p.wedge(x, y, r, a + turn * k - half, a + turn * k + half, { fill: i % 2 ? YELLOW : "#f5a04c", color: WHITE, width: 2 });
      }
      if (u > 0.97) { p.text("π r", 300, 450, 36, { color: ORANGE, bold: true }); p.line(x0, 425, 300 + step * n / 2, 425, { color: ORANGE, width: 7 }); p.line(x0 - 22, 228, x0 - 22, 352, { color: BLUE, width: 7 }); p.text("r", x0 - 48, 290, 36, { color: BLUE, bold: true }); } else if (u < 0.03) { p.line(300, 290, 300 + r, 290, { color: BLUE, width: 7 }); p.text("r", 365, 268, 34, { color: BLUE, bold: true }); }
      p.human(545, 500, 34, { t, mood: u > 0.97 ? "wow" : "happy" });
    } },
  { id: "wheel", beats: 3, source: "https://en.wikipedia.org/wiki/Pi", value: () => [TAU, Array.from({ length: 5000 }, () => 2 * Math.sin(Math.PI / 5000)).reduce((a, b) => a + b)],
    draw(p, t, v) {
      paper(p);
      const r = 62, u = go(v), x0 = 105, x = x0 + TAU * r * u, y = 318, a = TAU * u;
      write(p, [["L", ORANGE], [" = "], ["π", GREEN], [" × "], ["d", BLUE]], 300, 50);
      p.rect(0, 384, 600, 136, { fill: "#dfe6ee" });
      p.line(x0, 384, x, 384, { color: ORANGE, width: 10 });
      for (let i = 0; i < 3; i++) { p.line(x0 + 2 * r * i, 424, x0 + 2 * r * (i + 1), 424, { color: u * Math.PI > i + 1 - 0.02 ? BLUE : tint(BLUE, 0.7), width: 9 }); p.circle(x0 + 2 * r * i, 424, 7, { fill: INK }); p.text("d", x0 + 2 * r * (i + 0.5), 456, 30, { color: BLUE, bold: true }); }
      p.line(x0 + 6 * r, 424, x0 + TAU * r, 424, { color: u > 0.98 ? PINK : tint(PINK, 0.75), width: 9 });
      if (u > 0.98) p.text("0,14 d", 530, 470, 26, { color: PINK, bold: true });
      p.circle(x, y, r, { fill: "#eaf1ff", color: tint(ORANGE, 0.5), width: 9 });
      p.arc(x, y, r, a + Math.PI / 2, TAU + Math.PI / 2, { color: ORANGE, width: 9 });
      p.at(x, y, { angle: a }, q => q.line(0, -r, 0, r, { color: BLUE, width: 6 }));
      p.human(x, y - r - 2, 26, { t, mood: "silly", up: u > 0.02 && u < 0.98 });
    } },
  { id: "halves", beats: 8, source: "https://en.wikipedia.org/wiki/1/2_%2B_1/4_%2B_1/8_%2B_1/16_%2B_%E2%8B%AF", value: () => [1, Array.from({ length: 50 }, (_, i) => 2 ** -(i + 1)).reduce((a, b) => a + b)],
    draw(p, t, v) {
      paper(p);
      const colors = [BLUE, ORANGE, GREEN, PINK, YELLOW, "#8a63d2", "#4bb3a7", "#f5a04c"], u = go(v) * 8;
      write(p, [["1/2", BLUE], [" + "], ["1/4", ORANGE], [" + "], ["1/8", GREEN], [" + … = 1"]], 300, 50, 40);
      let [x, y, w, h] = [200, 110, 360, 360];
      p.rect(x, y, w, h, { fill: WHITE, color: INK, width: 5 });
      for (let i = 0; i < 8; i++) {
        const tall = i % 2 === 0, [a, b] = tall ? [w / 2, h] : [w, h / 2], k = ease(clamp(u - i));
        if (k > 0) { p.at(x + a / 2 + (1 - k) * 60, y + b / 2 - (1 - k) * 60, { alpha: k }, q => { q.rect(-a / 2, -b / 2, a, b, { fill: colors[i], color: WHITE, width: 3 }); if (i < 4) q.text(`1/${2 ** (i + 1)}`, 0, 0, [54, 46, 34, 28][i], { color: WHITE, bold: true }); }); }
        if (tall) { x += a; w = a; } else { y += b; h = b; }
      }
      p.human(100, 470, 40, { t, mood: "happy", up: v > 0.95 });
    } },
  { id: "light", beats: 3, source: "https://en.wikipedia.org/wiki/Inverse-square_law", value: () => [1 / 9, 1 / (3 * 3)],
    draw(p, t, v) {
      p.clear(NIGHT);
      const d = lerp(1, 3, go(v)), x0 = 60, y0 = 300, n = Math.round(d), x = x0 + 150 * d, half = 50 * d;
      write(p, [["1", YELLOW], [" : ", WHITE], ["r", "#7fb2ff"], ["2", "#7fb2ff", true], [" = ", WHITE], [Math.abs(d - n) < 0.04 ? `1/${n * n}` : "…", YELLOW]], 300, 50);
      p.path([[x0, y0], [x, y0 - half], [x, y0 + half]], { fill: "#3a3a2b" });
      p.circle(x0, y0, 30, { fill: YELLOW }); p.face(x0, y0, 25, { t });
      const bright = 1 / (d * d), skew = 0.34; // the wall stands a little sideways
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const s = 2 * half / n, a = x + skew * s * i, b = y0 - half + s * j - 0.14 * s * i; p.path([[a, b], [a + skew * s, b - 0.14 * s], [a + skew * s, b + s - 0.14 * s], [a, b + s]], { fill: `rgba(255, 201, 51, ${0.15 + 0.85 * bright})`, color: NIGHT, width: 3 }); }
      for (let i = 1; i <= 3; i++) p.text(i, x0 + 150 * i, 492, 30, { color: i <= d + 0.04 ? "#7fb2ff" : "#56618a", bold: true });
      p.line(x0, 468, x, 468, { color: "#7fb2ff", width: 7 });
    } },
  { id: "push", beats: 2, source: "https://en.wikipedia.org/wiki/Newton%27s_laws_of_motion", value: () => [6, 3 * 2],
    draw(p, t, v) { // the same push on one box and on four boxes
      paper(p);
      const n = 1 + Math.round(go(v) * 3), a = 1 / n, x = 120 + (40 * a * (t % 3.2) ** 2) % 330;
      write(p, [["F", PINK], [" = "], ["m", ORANGE], [" × "], ["a", BLUE]], 300, 50);
      p.rect(0, 420, 600, 100, { fill: "#dff1ff" });
      for (let i = 0; i < n; i++) brick(p, x + 52 + 62 * (i % 2), 358 - 62 * Math.floor(i / 2), 62, ORANGE);
      p.human(x, 424, 34, { t: 3 * t, mood: n > 2 ? "wow" : "happy" });
      p.arrow(x + 8, 250, x + 78, 250, { color: PINK, width: 11 });
      p.arrow(x + 60, 478, x + 60 + 150 * a, 478, { color: BLUE, width: 11 });
      p.text(`m = ${n}`, 110, 130, 34, { color: ORANGE, bold: true }); p.text(`a = ${n === 1 ? 1 : "1/" + n}`, 300, 130, 34, { color: BLUE, bold: true }); p.text("F = 1", 490, 130, 34, { color: PINK, bold: true });
    } },
  { id: "energy", beats: 10, source: "https://en.wikipedia.org/wiki/Mass%E2%80%93energy_equivalence", value: () => [285000, Math.round(0.001 * 299792458 ** 2 / 10 / (365.25 * 86400) / 1000) * 1000],
    draw(p, t, v) { // one gram and how long it could feed a lamp of 10 watts
      p.clear(NIGHT);
      const u = go(v), lit = Math.round(u * 60);
      write(p, [["E", YELLOW], [" = ", WHITE], ["m", ORANGE], [" × ", WHITE], ["c", "#7fb2ff"], ["2", "#7fb2ff", true]], 300, 50, 52);
      for (let i = 0; i < 60; i++) { const a = i * 2.39996, r = 30 * Math.sqrt(i + 3.5), x = 300 + r * Math.cos(a), y = 285 + 0.78 * r * Math.sin(a); if (i < lit) p.circle(x, y, 15, { fill: "#4d4630" }); p.circle(x, y, 8, { fill: i < lit ? YELLOW : "#3a4470" }); }
      p.circle(300, 285, lerp(26, 12, u), { fill: ORANGE }); p.circle(300, 285, 34 + 4 * Math.sin(3 * t), { color: tint(ORANGE, 0.3), width: 3 });
      p.human(62, 505, 34, { t, mood: u > 0.9 ? "wow" : "happy" });
    } },
];
const mixed = u => u > 0.02 && u < 0.98 ? "#e9edf4" : WHITE;
export const drawFormula = (p, t, id, v) => FORMULAS.find(f => f.id === id).draw(p, t, v);

// parts: each letter with its colour and its meaning; why: the reason in the picture; real: where a human meets it
const C = { a: BLUE, b: ORANGE, c: GREEN, d: PINK, e: "#9a6b00" };
export const WORDS = {
  rectangle: {
    pl: { name: "Dlaczego mnożenie to prostokąt?", parts: [["5", C.a, "tyle klocków stoi w rzędzie"], ["3", C.b, "tyle jest rzędów"], ["15", C.c, "tyle jest wszystkich klocków"]], why: "Każdy rząd dokłada pięć. Trzy rzędy dokładają trzy razy pięć.", real: "Tak policzysz kafelki w kuchni i miejsca w kinie." },
    en: { name: "Why is multiplication a rectangle?", parts: [["5", C.a, "blocks in one row"], ["3", C.b, "the number of rows"], ["15", C.c, "all the blocks"]], why: "Each row adds five. Three rows add three times five.", real: "Count kitchen tiles or cinema seats this way." } },
  odd: {
    pl: { name: "Dlaczego liczby nieparzyste robią kwadrat?", parts: [["1", C.d, "pierwszy klocek"], ["3", C.b, "trzy klocki wokół niego"], ["5", "#9a6b00", "pięć wokół tamtych"]], why: "Każdy nowy narożnik pasuje idealnie. Kwadrat zostaje kwadratem.", real: "Tak rośnie mozaika na placu: pasek po pasku." },
    en: { name: "Why do odd numbers make a square?", parts: [["1", C.d, "the first block"], ["3", C.b, "three blocks around it"], ["5", "#9a6b00", "five around those"]], why: "Each new corner fits perfectly. The square stays a square.", real: "A mosaic on a town square grows this way, strip by strip." } },
  stairs: {
    pl: { name: "Jak dodać sto liczb w pół minuty?", parts: [["1 + 2 + … + 6", C.a, "niebieskie schody"], ["6 × 7", C.c, "dwoje schodów to jeden prostokąt"]], why: "Obróć drugie schody. Razem tworzą prostokąt, więc schody to połowa.", real: "Od 1 do 100 wychodzi 5050. Sprawdź: 100 razy 101, potem na pół." },
    en: { name: "How do you add a hundred numbers in half a minute?", parts: [["1 + 2 + … + 6", C.a, "the blue stairs"], ["6 × 7", C.c, "two stairs make one rectangle"]], why: "Turn the second stairs. Together they make a rectangle, so stairs are half.", real: "From 1 to 100 you get 5050. Check: 100 times 101, then half." } },
  pythagoras: {
    pl: { name: "Skąd wiadomo, że Pitagoras ma rację?", parts: [["a²", C.a, "kwadrat na krótszym boku"], ["b²", C.b, "kwadrat na dłuższym boku"], ["c²", C.c, "kwadrat na boku ukośnym"]], why: "Trójkąty tylko się przesuwają. Puste miejsce ma więc ciągle tę samą wielkość.", real: "Budowlaniec odmierza 3, 4 i 5 kroków. Wtedy kąt jest prosty." },
    en: { name: "How do we know that Pythagoras is right?", parts: [["a²", C.a, "the square on the shorter side"], ["b²", C.b, "the square on the longer side"], ["c²", C.c, "the square on the slanted side"]], why: "The triangles only slide. So the empty space keeps its size.", real: "A builder measures 3, 4 and 5 steps. Then the corner is right." } },
  pizza: {
    pl: { name: "Ile pizzy jest w pizzy?", parts: [["r", C.a, "promień: od środka do brzegu"], ["π r", C.b, "połowa brzegu"], ["P", C.c, "cała pizza"]], why: "Ułóż kawałki na zmianę. Im cieńsze, tym równiejszy prostokąt.", real: "Dwa razy szersza pizza ma cztery razy więcej jedzenia." },
    en: { name: "How much pizza is in a pizza?", parts: [["r", C.a, "the radius: from the middle to the edge"], ["π r", C.b, "half of the edge"], ["P", C.c, "the whole pizza"]], why: "Lay the slices in turn. Thinner slices make a better rectangle.", real: "A pizza twice as wide has four times more food." } },
  wheel: {
    pl: { name: "Skąd się bierze liczba pi?", parts: [["d", C.a, "średnica: szerokość koła"], ["π", C.c, "trochę więcej niż 3"], ["L", C.b, "droga po jednym obrocie"]], why: "Na drodze mieszczą się trzy średnice i jeszcze kawałek. Zawsze.", real: "Zmierz talerz sznurkiem. Wyjdzie około 3,14 szerokości talerza." },
    en: { name: "Where does the number pi come from?", parts: [["d", C.a, "the diameter: how wide the wheel is"], ["π", C.c, "a little more than 3"], ["L", C.b, "the road after one turn"]], why: "Three diameters and a bit more fit on the road. Always.", real: "Measure a plate with a string. You get about 3.14 widths." } },
  halves: {
    pl: { name: "Czy można dodawać bez końca i dostać 1?", parts: [["1/2", C.a, "połowa kwadratu"], ["1/4", C.b, "połowa tego, co zostało"], ["1/8", C.c, "znowu połowa reszty"]], why: "Każdy kawałek bierze połowę reszty. Kwadrat nigdy się nie przepełni.", real: "Jedz zawsze połowę ciasta, które zostało. Zawsze coś zostanie." },
    en: { name: "Can you add without end and get 1?", parts: [["1/2", C.a, "half of the square"], ["1/4", C.b, "half of what was left"], ["1/8", C.c, "half of the rest again"]], why: "Each piece takes half of the rest. The square never overflows.", real: "Always eat half of the cake that is left. Something always stays." } },
  light: {
    pl: { name: "Dlaczego daleka lampa świeci słabiej?", parts: [["r", C.a, "odległość od lampy"], ["r²", C.a, "na tyle okienek dzieli się światło"], ["1 : r²", C.e, "tyle dostaje jedno okienko"]], why: "Dwa razy dalej to cztery okienka. Trzy razy dalej to dziewięć.", real: "Tak samo słabnie grawitacja. Ten sam wzór trzyma Księżyc." },
    en: { name: "Why is a far lamp weaker?", parts: [["r", C.a, "the distance from the lamp"], ["r²", C.a, "the light spreads over so many windows"], ["1 : r²", C.e, "the share of one window"]], why: "Twice as far means four windows. Three times as far means nine.", real: "Gravity weakens in the same way. This formula holds the Moon." } },
  push: {
    pl: { name: "Dlaczego ciężki wózek rusza powoli?", parts: [["F", C.d, "siła: jak mocno pchasz"], ["m", C.b, "masa: ile tego jest"], ["a", C.a, "przyspieszenie: jak szybko się rozpędza"]], why: "Pchasz tak samo. Cztery skrzynki rozpędzają się cztery razy wolniej.", real: "Dlatego pełny wózek w sklepie trudniej zatrzymać." },
    en: { name: "Why does a heavy cart start slowly?", parts: [["F", C.d, "force: how hard you push"], ["m", C.b, "mass: how much there is"], ["a", C.a, "acceleration: how fast it speeds up"]], why: "You push the same. Four boxes speed up four times more slowly.", real: "That is why a full shopping cart is harder to stop." } },
  energy: {
    pl: { name: "Ile energii śpi w jednym rodzynku?", parts: [["E", C.e, "energia"], ["m", C.b, "masa, tutaj jeden gram"], ["c²", C.a, "prędkość światła razy ona sama"]], why: "Liczba c jest ogromna. Razy ona sama robi się olbrzymia.", real: "Cała ta energia zasilałaby małą lampę około 285 tysięcy lat. Słońce świeci właśnie tak." },
    en: { name: "How much energy sleeps in one raisin?", parts: [["E", C.e, "energy"], ["m", C.b, "mass, here one gram"], ["c²", C.a, "the speed of light times itself"]], why: "The number c is huge. Times itself it becomes gigantic.", real: "All this energy would feed a small lamp for about 285,000 years. The Sun shines this way." } },
};
