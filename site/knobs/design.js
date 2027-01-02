// Design a world: the child sets a star, a planet, air, water and moons, and the computer works out the sky, the warmth, the year and the jump.
// Pure rules first, the picture after them. Sources: https://en.wikipedia.org/wiki/Planetary_equilibrium_temperature and Mass-luminosity_relation.
import { W, H, INK, WHITE, BLUE, GREEN, PINK, YELLOW, ORANGE, mix, tint, shade, clamp, lerp } from "../kit.js";

// The sliders stand on whole steps, so a world fits into a code. star: mass in Suns, far: distance in distances Earth-Sun, size: radius in Earths.
export const LIMITS = { star: [0, 40], far: [0, 60], size: [0, 40], air: [0, 30], water: [0, 20], moons: [0, 4] };
export const EARTH = { star: 20, far: 30, size: 20, air: 10, water: 14, moons: 1 };
export const real = d => ({ star: 2 ** ((d.star - 20) / 12), far: 2 ** ((d.far - 30) / 10), size: 2 ** ((d.size - 20) / 12), air: d.air / 10, water: d.water / 20, moons: d.moons });

export function design(d) {
  const { star, far, size, air, water, moons } = real(d), light = star ** 3.5; // a star of twice the mass shines about 11 times more
  const held = size < 0.45 ? 0 : air; // a small planet lets its air fly away
  const kelvin = 255 * (light / far ** 2) ** 0.25 * (1 + 0.627 * held) ** 0.25, warm = kelvin - 273; // the air is a blanket; 255 K and 288 K are the values of Earth
  const sea = water === 0 ? "dry" : held < 0.1 ? "ice" : warm < 0 ? "ice" : warm > 100 ? "steam" : "sea"; // without air there is no liquid water
  const kind = warm > 100 ? "hot" : warm < -40 ? "cold" : held < 0.3 ? "airless" : water === 0 ? "desert" : warm < 0 ? "snow" : warm > 45 ? "warm" : water === 1 ? "ocean" : "garden";
  return { star: 5772 * star ** 0.475, warm, year: Math.sqrt(far ** 3 / star), jump: 0.25 / size, air: held, sea, kind, moons, water, disc: star ** 0.8 / far, home: kind === "garden" || kind === "ocean" || kind === "snow" };
}

export const THINGS = ["human", "cat", "tree", "flower", "house", "well", "fish", "kite"];
const sky = w => w.air < 0.1 ? "#0d1330" : mix("#8fc4f5", w.star < 4500 ? "#f0b48a" : "#a9d4ff", 0.6);
const glow = k => k < 4200 ? "#ff8a4c" : k < 5300 ? "#ffb347" : k < 6500 ? "#ffd84c" : k < 8500 ? "#fff6df" : "#bcd6ff";
const LAND = { hot: "#8c3a1e", cold: "#dfeaf5", airless: "#a9a49b", desert: "#e2b866", snow: "#f2f6fb", warm: "#c9a94c", ocean: "#5fae62", garden: "#5fae62" };
const hill = x => 372 + 16 * Math.sin(x / 92) + 8 * Math.sin(x / 41 + 1);
export const GROUND = hill;

function thing(p, what, x, y, t, bubble) {
  if (what === "human") { p.human(x, y, 19, { t: t + x, mood: "happy" }); if (bubble) p.circle(x, y - 36, 50, { color: tint(BLUE, 0.35), width: 3 }); }
  if (what === "cat") {
    p.ellipse(x, y - 15, 23, 15, { fill: "#e08a3c" }); p.line(x + 20, y - 18, x + 36, y - 40 + 4 * Math.sin(3 * t + x), { color: "#e08a3c", width: 7 });
    for (const s of [-1, 1]) { p.path([[x - 20 + 11 * s - 6, y - 40], [x - 20 + 13 * s, y - 58], [x - 20 + 11 * s + 6, y - 38]], { fill: "#e08a3c" }); p.line(x + 11 * s, y - 8, x + 11 * s, y, { color: "#c9742a", width: 6 }); }
    p.circle(x - 20, y - 32, 17, { fill: "#e08a3c" }); p.face(x - 20, y - 31, 15, { t: t + x });
  }
  if (what === "tree") { p.line(x, y, x, y - 48, { color: "#7a5230", width: 11 }); for (const [a, b, r] of [[-17, -58, 22], [17, -58, 22], [0, -80, 26]]) p.circle(x + a + 2 * Math.sin(t + x), y + b, r, { fill: GREEN }); }
  if (what === "flower") { p.line(x, y, x, y - 26, { color: GREEN, width: 5 }); for (let k = 0; k < 5; k++) p.circle(x + 9 * Math.cos(k * 1.257 + 0.2 * Math.sin(t + x)), y - 32 + 9 * Math.sin(k * 1.257), 7, { fill: PINK }); p.circle(x, y - 32, 6, { fill: YELLOW }); }
  if (what === "house") { p.rect(x - 34, y - 48, 68, 48, { fill: "#fff3dc", color: shade(ORANGE, 0.3), width: 3 }); p.path([[x - 44, y - 46], [x, y - 88], [x + 44, y - 46]], { fill: "#c2452d" }); p.rect(x - 9, y - 28, 18, 28, { fill: "#7a5230" }); p.rect(x + 14, y - 38, 13, 13, { fill: YELLOW }); }
  if (what === "well") { p.rect(x - 22, y - 24, 44, 24, { r: 4, fill: "#9aa3ae", color: "#6d7681", width: 3 }); for (const s of [-1, 1]) p.line(x + 18 * s, y - 24, x + 18 * s, y - 62, { color: "#7a5230", width: 5 }); p.path([[x - 30, y - 60], [x, y - 82], [x + 30, y - 60]], { fill: "#7a5230" }); p.line(x, y - 62, x, y - 34 + 5 * Math.sin(t), { color: INK, width: 3 }); p.rect(x - 7, y - 36 + 5 * Math.sin(t), 14, 11, { fill: BLUE }); }
  if (what === "fish") { const a = x + 14 * Math.sin(t + y); p.ellipse(a, y - 10, 19, 11, { fill: ORANGE }); p.path([[a + 15, y - 10], [a + 32, y - 21], [a + 32, y + 1]], { fill: ORANGE }); p.circle(a - 9, y - 13, 3.5, { fill: WHITE }); p.circle(a - 10, y - 13, 2, { fill: INK }); }
  if (what === "kite") { const a = x + 10 * Math.sin(t + x), b = y - 8 * Math.cos(t + x); p.path([[a, b - 26], [a + 19, b], [a, b + 28], [a - 19, b]], { fill: PINK, color: WHITE, width: 3 }); p.path([[a, b + 28], [a + 9, b + 44], [a - 5, b + 58], [a + 5, b + 74]], { color: INK, width: 2 }); }
}

export function drawDesign(p, t, d, things = []) {
  const w = design(d), r = clamp(34 * w.disc, 7, 130);
  p.clear(sky(w));
  if (w.air < 0.1) for (let i = 0; i < 50; i++) p.circle((i * 137) % W, (i * 71) % 340, 1.6, { fill: WHITE });
  p.circle(440, 120, r * 1.35, { fill: mix(sky(w), glow(w.star), 0.35) });
  p.circle(440, 120, r, { fill: glow(w.star) });
  if (r > 16) p.face(440, 120, r * 0.8, { t, mood: "happy" });
  for (let i = 0; i < w.moons; i++) { const a = t * 0.12 + i * 1.6, x = 150 + 105 * Math.cos(a), y = 95 + 42 * Math.sin(a); p.circle(x, y, 15 + 4 * (i % 2), { fill: "#e9e6dc", color: "#b9b4a4", width: 2 }); }
  if (w.air > 0.2 && w.sea !== "dry") for (let i = 0; i < Math.round(1 + 2 * Math.min(w.air, 2)); i++) { const x = (i * 190 + 14 * t) % 720 - 60, y = 190 + 30 * (i % 3); for (const [a, b, q] of [[-24, 4, 17], [0, -6, 23], [25, 5, 16]]) p.circle(x + a, y + b, q, { fill: w.sea === "steam" ? "#e6dcd2" : WHITE }); }
  p.path([[0, H], ...Array.from({ length: 61 }, (_, i) => [10 * i, hill(10 * i)]), [W, H]], { fill: LAND[w.kind] });
  const shore = lerp(H, 408, w.water); // more water, a higher sea
  if (w.sea === "sea") p.path([[0, H], ...Array.from({ length: 61 }, (_, i) => [10 * i, shore + 4 * Math.sin(i / 3 + 2 * t)]), [W, H]], { fill: "#3f8fe0" });
  if (w.sea === "ice") p.path([[0, H], [0, shore], [W, shore], [W, H]], { fill: "#cfe6f7", color: WHITE, width: 4 });
  if (w.kind === "hot") for (let i = 0; i < 7; i++) p.ellipse(45 + 88 * i, 452 + 22 * (i % 2), 26 + 4 * Math.sin(t + i), 9, { fill: "#ff8a3c" });
  for (const [k, x, y] of [...things].sort((a, b) => a[2] - b[2])) thing(p, THINGS[k], x, y, t, !w.home);
}

export const WORDS = {
  pl: {
    say: "Ustaw Słońce i planetę. 1 × to tyle, ile ma Ziemia. Potem postaw ludzi, drzewa i domy.", knobs: { star: "Wielkość Słońca", far: "Odległość od Słońca", size: "Wielkość planety", air: "Powietrze", water: "Woda", moons: "Księżyce" },
    units: { star: "×", far: "×", size: "×", air: "×", water: "%", moons: "○" }, facts: { warm: "ciepło", year: "rok trwa", jump: "twój skok", days: "dni", heights: "wzrostu" },
    things: { human: "Człowiek", cat: "Kot", tree: "Drzewo", flower: "Kwiat", house: "Dom", well: "Studnia", fish: "Ryba", kite: "Latawiec" }, put: "Wybierz i dotknij obrazka", undo: "Cofnij", clear: "Pusta planeta", earth: "Zrób Ziemię", chance: "Losuj planetę",
    name: "Nazwa świata", save: "Zachowaj świat", mine: "Moje światy", nameless: "Świat bez nazwy", saved: "Świat stoi w twoich światach. Zostaje tylko w tej przeglądarce.", why: "Dlaczego tak wyszło?", full: "Ten świat jest już pełny. Cofnij jedną rzecz.",
    kinds: {
      hot: ["Gorąca planeta", "Słońce jest blisko albo bardzo duże. Bańka daje chłód."], cold: ["Mroźna planeta", "Dociera tu mało światła. Bańka grzeje."], airless: ["Planeta bez powietrza", "Niebo jest czarne nawet w dzień. Bańka daje powietrze."],
      desert: ["Pustynia", "Jest ciepło, ale brakuje wody. Dodaj trochę."], snow: ["Śnieżna planeta", "Woda zamarza. Ludzie mieszkają tu w ciepłych domach."], warm: ["Upalna planeta", "Woda jest, ale gorąco. Odsuń planetę trochę od Słońca."],
      ocean: ["Planeta ocean", "Woda jest wszędzie. Ryby są zachwycone."], garden: ["Planeta ogród", "Ciepło, woda i powietrze. Można tu mieszkać bez bańki."],
    },
    rules: { light: "Dwa razy dalej od Słońca dociera cztery razy mniej światła.", air: "Powietrze działa jak koc. Zatrzymuje ciepło.", jump: "Mniejsza planeta słabiej ciągnie. Skaczesz wyżej.", year: "Dalsza planeta ma dłuższą drogę i leci wolniej.", lost: "Mała planeta nie utrzyma powietrza. Odlatuje w kosmos." },
    real: "Astronomowie znają tysiące prawdziwych planet przy innych gwiazdach.",
  },
  en: {
    say: "Set the Sun and the planet. 1 × means the same as Earth. Then put people, trees and houses.", knobs: { star: "Size of the Sun", far: "Distance from the Sun", size: "Size of the planet", air: "Air", water: "Water", moons: "Moons" },
    units: { star: "×", far: "×", size: "×", air: "×", water: "%", moons: "○" }, facts: { warm: "warmth", year: "a year lasts", jump: "your jump", days: "days", heights: "of your height" },
    things: { human: "Human", cat: "Cat", tree: "Tree", flower: "Flower", house: "House", well: "Well", fish: "Fish", kite: "Kite" }, put: "Choose and touch the picture", undo: "Undo", clear: "Empty planet", earth: "Make Earth", chance: "Random planet",
    name: "Name of the world", save: "Keep the world", mine: "My worlds", nameless: "World without a name", saved: "The world stands among your worlds. It stays in this browser only.", why: "Why did it turn out this way?", full: "This world is full. Undo one thing.",
    kinds: {
      hot: ["Hot planet", "The Sun is near or very big. The bubble keeps you cool."], cold: ["Freezing planet", "Little light gets here. The bubble keeps you warm."], airless: ["Planet without air", "The sky is black even by day. The bubble gives air."],
      desert: ["Desert", "It is warm, but water is missing. Add some."], snow: ["Snowy planet", "Water freezes. People live here in warm houses."], warm: ["Very warm planet", "There is water, but it is hot. Move away from the Sun."],
      ocean: ["Ocean planet", "Water is everywhere. The fish are delighted."], garden: ["Garden planet", "Warmth, water and air. People live here without a bubble."],
    },
    rules: { light: "Twice as far from the Sun gets four times less light.", air: "Air works like a blanket. It keeps the warmth.", jump: "A smaller planet pulls less. You jump higher.", year: "A farther planet has a longer road and flies more slowly.", lost: "A small planet cannot hold its air. It flies into space." },
    real: "Astronomers know thousands of real planets around other stars.",
  },
};
