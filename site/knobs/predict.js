// "Predict": the child sees the beginning, says what comes next, and the rule shows the rest. The mean error of the last answers shows the progress.
//   SYSTEMS   value(t, k) is the rule, k the numbers of this round; time [what is seen, what is asked]
//   round(id, n)   the numbers of round n, always the same for the same n
import { INK, WHITE, GRAY, LINE, BLUE, ORANGE, GREEN, PINK, YELLOW, clamp, lerp, mix } from "../kit.js";

const noise = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; // the same number for the same n
const from = (n, list) => list[Math.floor(noise(n) * list.length)];
const system = (id, time, range, unit, numbers, value, formula, source) => ({ id, time, range, unit, numbers, value, formula, source: "https://en.wikipedia.org/wiki/" + source });

export const SYSTEMS = [
  system("drop", [1, 2], [0, 45, 1], "m", n => ({ g: from(n, [9.8, 9.8, 3.7, 1.6]) }), (t, k) => 42 - k.g * t * t / 2, "h = H − g × t² : 2", "Free_fall"),
  system("swing", [3, 5], [-60, 60, 1], "cm", n => ({ T: from(n, [1.6, 2, 2.4, 2.8]) }), (t, k) => 50 * Math.cos(2 * Math.PI * t / k.T), "x = A × cos(2π × t : T)", "Pendulum"),
  system("tea", [10, 30], [15, 95, 1], "°C", n => ({ room: from(n, [18, 20, 22]), k: from(n + 50, [0.04, 0.055, 0.075]) }), (t, k) => k.room + (90 - k.room) * Math.exp(-k.k * t), "T = To + (Ts − To) × e⁻ᵏᵗ", "Newton%27s_law_of_cooling"),
  system("video", [4, 8], [0, 1000, 5], "", n => ({ r: from(n, [1.6, 1.8, 2, 2.1]) }), (t, k) => 2 * k.r ** t, "N = 2 × rⁿ", "Exponential_growth"),
  system("moon", [9, 21], [0, 100, 1], "%", n => ({ day: Math.floor(noise(n) * 29) }), (t, k) => 50 * (1 - Math.cos(2 * Math.PI * (t + k.day) / 29.53)), "J = (1 − cos(2π × t : 29,5)) : 2", "Lunar_phase"),
  system("walk", [20, 60], [-30, 30, 1], "", n => ({ seed: n * 97 + 13 }), (t, k) => { let x = 0; for (let i = 1; i <= Math.floor(t); i++) x += noise(k.seed + i) < 0.5 ? -1 : 1; return x; }, "s = √n", "Random_walk"),
];
export const round = (id, n) => SYSTEMS.find(s => s.id === id).numbers(n * 7 + id.length);
export const truth = (id, k) => { const s = SYSTEMS.find(x => x.id === id); return s.value(s.time[1], k); };
export const miss = (id, k, guess) => { const s = SYSTEMS.find(x => x.id === id); return clamp(Math.abs(guess - truth(id, k)) / (s.range[1] - s.range[0]) * 100, 0, 100); }; // per cent of the whole scale

const ICONS = {
  drop(p, t, v) { p.rect(18, 90, 34, 350, { fill: "#b7bfd1" }); p.line(0, 440, 150, 440, { color: GREEN, width: 8 }); p.circle(96, 440 - 14 - 7.9 * clamp(v, 0, 42), 14, { fill: ORANGE, color: INK, width: 2 }); },
  swing(p, t, v) { p.line(20, 100, 130, 100, { color: INK, width: 7 }); const x = 75 + v, y = 100 + Math.sqrt(Math.max(0, 260 ** 2 - v * v)); p.line(75, 100, x, y, { color: INK, width: 4 }); p.human(x, y + 26, 13, { t, mood: "happy" }); },
  tea(p, t, v) { const hot = clamp((v - 15) / 75); p.path([[30, 290], [120, 290], [108, 400], [42, 400]], { close: true, fill: mix("#8cc4ff", "#d1481f", hot), color: INK, width: 4 }); p.arc(122, 335, 22, -1.4, 1.4, { color: INK, width: 5 }); for (let i = 0; i < 3; i++) p.path(Array.from({ length: 13 }, (_, k) => [50 + 25 * i + 7 * Math.sin(k / 2 + 3 * t + i), 276 - 11 * k * hot]), { color: GRAY, width: 3 }); },
  video(p, t, v) { const n = Math.min(60, Math.round(v)); for (let i = 0; i < n; i++) p.circle(24 + 20 * (i % 6), 420 - 26 * Math.floor(i / 6), 8, { fill: i < 2 ? ORANGE : BLUE }); },
  moon(p, t, v, time, k) { const a = 2 * Math.PI * (time + k.day) / 29.53, c = Math.cos(a), right = Math.sin(a) >= 0 ? 1 : -1; p.rect(0, 180, 150, 170, { fill: "#131a33" }); p.circle(75, 265, 56, { fill: "#39415f" }); const half = Array.from({ length: 21 }, (_, i) => { const b = -Math.PI / 2 + Math.PI * i / 20; return [75 + right * 56 * Math.cos(b), 265 + 56 * Math.sin(b)]; }), edge = half.map(([, y], i) => [75 + right * c * 56 * Math.cos(-Math.PI / 2 + Math.PI * i / 20), y]).reverse(); p.path([...half, ...edge], { close: true, fill: "#fff3c4" }); },
  walk(p, t, v) { p.line(10, 400, 140, 400, { color: INK, width: 4 }); p.human(75 + 2 * clamp(v, -30, 30), 398, 17, { t, mood: "wow" }); },
};
// open: 0 while the child thinks, then it grows to 1 and the rest of the line appears
export function drawPredict(p, t, id, guess, k, open) {
  const s = SYSTEMS.find(x => x.id === id), [seen, asked] = s.time, [low, high] = s.range, X = time => 200 + 370 * time / asked, Y = v => 440 - 350 * (clamp(v, low, high) - low) / (high - low);
  const now = open > 0 ? lerp(seen, asked, open) : seen * (t * 0.4 % 1.25 > 1 ? 1 : t * 0.4 % 1.25), steps = 120;
  p.clear("#f7f9ff");
  ICONS[id](p, t, s.value(now, k), now, k);
  p.rect(200, 90, 370, 350, { fill: WHITE }); p.rect(X(seen), 90, X(asked) - X(seen), 350, { fill: "#fff6dc" });
  for (let i = 0; i <= 4; i++) { const v = lerp(low, high, i / 4); p.line(200, Y(v), 570, Y(v), { color: LINE, width: 1 }); p.text(String(Math.round(v)), 190, Y(v), 22, { align: "right", color: GRAY }); }
  if (id === "walk") { const fan = side => Array.from({ length: 31 }, (_, i) => { const d = (asked - seen) * i / 30; return [X(seen + d), Y(s.value(seen, k) + side * 2 * Math.sqrt(d))]; }); if (open > 0) p.path([...fan(1), ...fan(-1).reverse()], { close: true, fill: "#ffe3b0" }); } // about 95 walks of 100 end inside
  const line = to => Array.from({ length: steps + 1 }, (_, i) => [X(to * i / steps), Y(s.value(to * i / steps, k))]);
  p.path(line(open > 0 ? now : seen), { color: BLUE, width: 6 });
  p.circle(X(now), Y(s.value(now, k)), 10, { fill: BLUE, color: WHITE });
  p.line(X(seen), Y(guess), X(asked), Y(guess), { color: PINK, width: 3, dash: [8, 8] });
  p.circle(X(asked), Y(guess), 14, { fill: PINK, color: WHITE, width: 3 });
  if (open >= 1) { p.line(X(asked), Y(guess), X(asked), Y(truth(id, k)), { color: ORANGE, width: 6 }); p.circle(X(asked), Y(truth(id, k)), 12, { fill: GREEN, color: WHITE, width: 3 }); } else p.text("?", (X(seen) + X(asked)) / 2, 130, 54, { color: ORANGE, bold: true });
  p.text("0", 200, 466, 22, { color: GRAY }); p.text(String(seen), X(seen), 466, 22, { color: GRAY }); p.text(String(asked), X(asked), 466, 24, { bold: true });
}

export const WORDS = {
  drop: {
    pl: { name: "Gdzie będzie piłka za sekundę?", time: "sekundy", ask: "Na jakiej wysokości będzie piłka w drugiej sekundzie?", rule: "Spadek przyspiesza. W drugiej sekundzie piłka pokonuje trzy razy dłuższą drogę niż w pierwszej.", parts: { h: "wysokość piłki", H: "wysokość na początku", g: "siła ciążenia, na Ziemi 9,8", t: "czas spadania" } },
    en: { name: "Where will the ball be in a second?", time: "seconds", ask: "How high will the ball be at second two?", rule: "Falling speeds up. In the second second the ball covers three times the distance of the first.", parts: { h: "the height of the ball", H: "the height at the start", g: "the pull, 9.8 on Earth", t: "the time of falling" } } },
  swing: {
    pl: { name: "Gdzie będzie huśtawka?", time: "sekundy", ask: "Po której stronie będzie w piątej sekundzie?", rule: "Huśtawka powtarza ruch. Znajdź czas jednego pełnego wahnięcia i licz wahnięcia.", parts: { x: "miejsce huśtawki", A: "największe wychylenie", t: "czas", T: "czas jednego wahnięcia" } },
    en: { name: "Where will the swing be?", time: "seconds", ask: "On which side will it be at second five?", rule: "A swing repeats its move. Find the time of one full swing and count swings.", parts: { x: "the place of the swing", A: "the farthest place", t: "time", T: "the time of one swing" } } },
  tea: {
    pl: { name: "Jak ciepła będzie herbata?", time: "minuty", ask: "Ile stopni będzie miała po pół godziny?", rule: "Gorąca herbata stygnie szybko, a letnia wolno. Nigdy nie będzie zimniejsza niż pokój.", parts: { T: "temperatura herbaty", To: "temperatura pokoju", Ts: "temperatura na starcie", "ᵏ": "jak szybko kubek oddaje ciepło", "ᵗ": "czas" } },
    en: { name: "How warm will the tea be?", time: "minutes", ask: "How many degrees will it have after half an hour?", rule: "Hot tea cools fast, warm tea cools slowly. It never gets colder than the room.", parts: { T: "the temperature of the tea", To: "the temperature of the room", Ts: "the temperature at the start", "ᵏ": "how fast the cup gives heat away", "ᵗ": "time" } } },
  video: {
    pl: { name: "Ile osób obejrzy filmik?", time: "kroki", ask: "Ile nowych osób będzie w ósmym kroku?", rule: "Tu się mnoży, a nie dodaje. Dlatego prawie każdy zgaduje za mało.", parts: { N: "nowi widzowie", r: "ilu osobom każdy pokaże film", "ⁿ": "który to krok" } },
    en: { name: "How many people will see the video?", time: "steps", ask: "How many new people will there be in step eight?", rule: "Here we multiply, we do not add. That is why almost everyone guesses too low.", parts: { N: "new viewers", r: "how many people each one shows it to", "ⁿ": "which step it is" } } },
  moon: {
    pl: { name: "Jaki będzie Księżyc?", time: "dni", ask: "Jaka część Księżyca będzie świecić w dniu 21?", rule: "Księżyc powtarza kształt co 29 i pół dnia. Dlatego kalendarz zna go na wiele lat.", parts: { J: "jasna część tarczy", t: "dni od nowiu" } },
    en: { name: "What will the Moon look like?", time: "days", ask: "What share of the Moon will shine on day 21?", rule: "The Moon repeats its shape every 29 and a half days. So a calendar knows it for many years.", parts: { J: "the bright part of the disc", t: "days since the new moon" } } },
  walk: {
    pl: { name: "Gdzie dojdzie ktoś, kto rzuca monetą?", time: "kroki", ask: "Gdzie będzie po 60 krokach?", rule: "Tego nikt nie zgadnie dokładnie. Można jednak powiedzieć, jak daleko zwykle dojdzie.", parts: { s: "jak daleko zwykle dojdzie", n: "ile kroków zrobi" } },
    en: { name: "Where will a coin-tossing walker get?", time: "steps", ask: "Where will they be after 60 steps?", rule: "Nobody can guess this exactly. But you can say how far they usually get.", parts: { s: "how far they usually get", n: "how many steps they take" } } },
};
