// Light cones as a game, after V. Chandrasekaran, "An algebraic quantization of gravity from the null cone", https://arxiv.org/abs/2611.34924 (a preprint).
// The pictures show the known ideas that the paper starts from. Distances are in light-years and times in years, so light always moves along 45 degrees.
import { INK, WHITE, BLUE, ORANGE, GREEN, PINK, YELLOW } from "../kit.js";
import { band, camera, paint, ring } from "./space.js";
const comma = () => globalThis.document?.documentElement.lang === "en" ? "." : ",";

const NIGHT = "#131a33", STAR = 3;
export const reach = T => T / 2; // out and back at the speed of light
export const bend = (M, b) => M / b; // the angle 4GM/(c²b), here in units of one Sun at one radius of the Sun
export const tiles = R => 4 * Math.PI * R * R, cubes = R => 4 / 3 * Math.PI * R ** 3;

const floor = (p, see, z, half = 3) => { for (let i = -half; i <= half; i++) for (const [a, b] of [[[i, -half, z], [i, half, z]], [[-half, i, z], [half, i, z]]]) p.line(...see(a).slice(0, 2), ...see(b).slice(0, 2), { color: "#33406e", width: 1.5 }); };
const loop = (p, see, r, z, color, width = 5) => p.path(ring(r, z, 48).map(v => see(v).slice(0, 2)), { close: true, color, width });
const top = (p, parts) => { let x = 300 - parts.reduce((s, [w]) => s + w.length * 13, 0); for (const [w, color] of parts) { p.text(w, x + w.length * 13, 44, 44, { color, bold: true }); x += w.length * 26; } };

export const CONES = [
  { id: "flash", range: [0.3, 3, 0.01], source: "https://arxiv.org/abs/2611.34924",
    draw(p, t, v) {
      p.clear(NIGHT);
      const see = camera(0.25 * t, 0.42, { y: 410, size: 66 });
      top(p, [["r", YELLOW], ["=", WHITE], ["c", "#7fb2ff"], ["×", WHITE], ["t", "#ff8ad8"]]);
      floor(p, see, 0);
      paint(p, see, band(ring(0.01, 0), ring(v, v), { fill: YELLOW, alpha: 0.5 }));
      loop(p, see, v, v, YELLOW, 6);
      for (let i = 0; i < 8; i++) { const s = (t * 0.5 + i / 8) % 1 * v, a = i * 0.785, [x, y] = see([s * Math.cos(a), s * Math.sin(a), s]); p.circle(x, y, 5, { fill: WHITE }); }
      const [x, y] = see([0, 0, 0]); p.human(x, y + 4, 15, { t, mood: "wow", up: true });
    } },
  { id: "trip", range: [1, 8, 0.1], source: "https://arxiv.org/abs/2611.34924",
    draw(p, t, T) {
      p.clear(NIGHT);
      const r = reach(T), ok = r >= STAR - 1e-9, size = 46, see = camera(0.35 + 0.35 * Math.sin(0.25 * t), 0.3, { y: 300 + size * T / 2, size, far: 16 });
      top(p, [["r", YELLOW], ["=", WHITE], ["c", "#7fb2ff"], ["×", WHITE], ["T", "#ff8ad8"], [": 2", WHITE]]);
      paint(p, see, [...band(ring(0.01, 0), ring(r, r), { fill: BLUE, alpha: 0.42 }), ...band(ring(r, r), ring(0.01, T), { fill: PINK, alpha: 0.42 })]);
      loop(p, see, r, r, YELLOW, 6);
      p.line(...see([STAR, 0, 0]).slice(0, 2), ...see([STAR, 0, T]).slice(0, 2), { color: ok ? YELLOW : "#56618a", width: 4, dash: [7, 9] });
      const [sx, sy] = see([STAR, 0, r]); p.circle(sx, sy, ok ? 22 + 2 * Math.sin(4 * t) : 15, { fill: ok ? YELLOW : "#7c86ab" }); if (ok) p.face(sx, sy, 18, { t });
      const u = t * 0.28 % 1, far = Math.min(r, STAR), d = far * (1 - Math.abs(2 * u - 1)), [x, y] = see([d, 0, T * u]);
      p.line(...see([0, 0, 0]).slice(0, 2), ...see([far, 0, T / 2]).slice(0, 2), { color: WHITE, width: 3 }); p.line(...see([far, 0, T / 2]).slice(0, 2), ...see([0, 0, T]).slice(0, 2), { color: WHITE, width: 3 });
      p.circle(x, y - 16, 27, { color: "#a9c8ff", width: 3 }); p.human(x, y + 6, 11, { t, mood: ok ? "wow" : "happy" });
    } },
  { id: "bend", range: [0, 3, 0.01], source: "https://en.wikipedia.org/wiki/Gravitational_lens",
    draw(p, t, M) {
      p.clear(NIGHT);
      const see = camera(0.3 * t, 0.35, { y: 280, size: 62 });
      top(p, [["α", YELLOW], ["=", WHITE], ["M", ORANGE], [":", WHITE], ["b", "#7fb2ff"]]);
      for (const [b, color] of [[0.9, YELLOW], [1.8, "#7fe3c0"]]) for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6, k = 0.34 * bend(M, b), at = z => { const r = z > 0 ? b : b + k * z; return [r * Math.cos(a), r * Math.sin(a), z]; };
        p.path([at(2.5), at(0), at(-2.9)].map(v => see(v).slice(0, 2)), { color, width: 3 });
        const s = 2.5 - 5.4 * ((t * 0.3 + i * 0.37) % 1), [x, y] = see(at(s)); p.circle(x, y, 5, { fill: WHITE });
      }
      const [x, y] = see([0, 0, 0]), r = 14 + 8 * M; p.circle(x, y, r, { fill: ORANGE }); p.face(x, y, r * 0.85, { t, mood: M > 2 ? "wow" : "happy" });
      p.human(540, 508, 22, { t, look: { x, y } });
    } },
  { id: "tiles", range: [1, 3, 0.02], source: "https://arxiv.org/abs/2611.34924",
    draw(p, t, R) {
      p.clear(NIGHT);
      const see = camera(0.4 * t, 0.3, { y: 262, size: 58 }), rows = Math.round(4 * R), faces = [];
      top(p, [["S", "#7fe3c0"], ["=", WHITE], ["A", YELLOW], [": 4", WHITE]]);
      const at = (i, a) => { const q = Math.PI * i / rows; return [R * Math.sin(q) * Math.cos(a), R * Math.sin(q) * Math.sin(a), R * Math.cos(q)]; };
      for (let i = 0; i < rows; i++) { const n = Math.max(4, Math.round(2 * rows * Math.sin(Math.PI * (i + 0.5) / rows))); for (let j = 0; j < n; j++) { const a = 2 * Math.PI * j / n, b = 2 * Math.PI * (j + 1) / n, lit = (i * 7 + j * 13) % 4 === Math.floor(t * 0.8) % 4; faces.push({ at: [at(i + 0.02, a), at(i + 0.02, b), at(i + 1, b), at(i + 1, a)], fill: lit ? YELLOW : "#39447a", edge: NIGHT }); } }
      paint(p, see, faces.filter(f => { const m = f.at.reduce((s, v) => s.map((x, k) => x + v[k] / 4), [0, 0, 0]); return see(m.map(x => x * 1.05))[2] > see(m)[2]; })); // only the near half
      p.text(`A × ${(R * R).toFixed(1).replace(".", comma())}`, 120, 486, 34, { color: YELLOW, bold: true }); p.text(`V × ${(R ** 3).toFixed(1).replace(".", comma())}`, 300, 486, 34, { color: "#8f9bd0", bold: true });
      p.human(530, 508, 24, { t, mood: R > 2.5 ? "wow" : "happy" });
    } },
];
export const drawCone = (p, t, id, v) => CONES.find(c => c.id === id).draw(p, t, v);

const C = { light: "#9a6b00", speed: BLUE, time: PINK, mass: ORANGE, count: GREEN };
export const WORDS = {
  flash: {
    pl: { name: "Jak wygląda błysk, gdy czas płynie w górę?", slider: "Czas", parts: [["r", C.light, "jak daleko doszło światło"], ["c", C.speed, "prędkość światła"], ["t", C.time, "ile czasu minęło"]], why: "Światło biegnie we wszystkie strony tak samo szybko. Okrąg rośnie, a z czasem robi się stożek.", real: "Klaśnij raz. Dźwięk też rośnie jak okrąg, tylko dużo wolniej." },
    en: { name: "What does a flash look like when time goes up?", slider: "Time", parts: [["r", C.light, "how far the light got"], ["c", C.speed, "the speed of light"], ["t", C.time, "how much time has passed"]], why: "Light runs equally fast in all directions. The circle grows, and with time it makes a cone.", real: "Clap once. Sound also grows like a circle, only much more slowly." } },
  trip: {
    pl: { name: "Zdążysz do gwiazdy i z powrotem?", slider: "Ile lat masz na podróż?", parts: [["r", C.light, "najdalsze miejsce, z którego wrócisz"], ["c", C.speed, "prędkość światła, szybciej się nie da"], ["T", C.time, "czas na całą podróż"]], why: "Połowa czasu jest na drogę tam, połowa na powrót. Dwa stożki tworzą diament.", real: "Gwiazda stoi trzy lata świetlne stąd. Ile lat potrzebujesz? Zapal ją suwakiem." },
    en: { name: "Can you reach the star and come back?", slider: "How many years do you have?", parts: [["r", C.light, "the farthest place you can return from"], ["c", C.speed, "the speed of light, nothing is faster"], ["T", C.time, "time for the whole trip"]], why: "Half of the time goes there, half goes back. Two cones make a diamond.", real: "The star is three light-years away. How many years do you need? Light it up." } },
  bend: {
    pl: { name: "Czy masa zgina światło?", slider: "Masa gwiazdy", parts: [["α", C.light, "jak mocno skręca światło"], ["M", C.mass, "masa gwiazdy, tu w Słońcach"], ["b", C.speed, "jak daleko od środka leci promień"]], why: "Bliższy promień skręca mocniej. Cięższa gwiazda skupia światło jak szkło powiększające.", real: "W 1919 roku ludzie zobaczyli to przy Słońcu, podczas zaćmienia. Rysunek mocno powiększa kąt." },
    en: { name: "Does mass bend light?", slider: "Mass of the star", parts: [["α", C.light, "how much the light turns"], ["M", C.mass, "the mass of the star, here in Suns"], ["b", C.speed, "how far from the middle the ray flies"]], why: "A nearer ray turns more. A heavier star focuses light like a magnifying glass.", real: "In 1919 people saw it near the Sun, during an eclipse. The picture makes the angle much bigger." } },
  tiles: {
    pl: { name: "Ile tajemnic mieści czarna dziura?", slider: "Wielkość czarnej dziury", parts: [["S", C.count, "ile tajemnic mieści się w środku"], ["A", C.light, "ile maleńkich kafelków ma jej skóra"], [": 4", INK, "cztery kafelki na jedną porcję"], ["V", "#5a66a8", "wnętrze: rośnie szybciej, ale się nie liczy"]], why: "Liczy się skóra, a nie wnętrze. Dwa razy szersza kula ma cztery razy więcej kafelków.", real: "Nowa praca z 2026 roku wyprowadza ten wzór inną drogą. Inni naukowcy dopiero ją sprawdzają." },
    en: { name: "How many secrets fit in a black hole?", slider: "Size of the black hole", parts: [["S", C.count, "how many secrets fit inside"], ["A", C.light, "how many tiny tiles its skin has"], [": 4", INK, "four tiles for one portion"], ["V", "#5a66a8", "the inside: it grows faster but does not count"]], why: "The skin counts, not the inside. A ball twice as wide has four times more tiles.", real: "A new paper from 2026 derives this formula in another way. Other scientists are still checking it." } },
};
export const AGES = { flash: "7+", trip: "9+", bend: "9+", tiles: "12+" };
