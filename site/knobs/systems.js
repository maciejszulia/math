// Active systems: something flows in, something flows out, and the result changes the flow. The child sets the parts and sees the whole story on one line.
import { WHITE, INK, GRAY, LINE, BLUE, ORANGE, GREEN, PINK, YELLOW, clamp, lerp, mix, tint } from "../kit.js";

const N = 240; // points on a line
// Small steps of Runge and Kutta. keep: a state that leaves the world comes back to its edge (a full bath, an empty lake).
function solve(rate, start, end, keep = s => s) {
  const out = [start], dt = end / N / 10, add = (s, d, h) => s.map((v, i) => v + h * d[i]);
  let s = start;
  for (let i = 1; i <= N; i++) {
    for (let j = 0; j < 10; j++) {
      const a = rate(s), b = rate(add(s, a, dt / 2)), c = rate(add(s, b, dt / 2)), d = rate(add(s, c, dt));
      s = keep(s.map((v, n) => v + dt * (a[n] + 2 * b[n] + 2 * c[n] + d[n]) / 6));
    }
    out.push(s);
  }
  return out;
}
const late = (run, share) => run.slice(Math.round(N * share)), all = (run, i, low, high) => run.every(s => s[i] >= low && s[i] <= high);

export const ROOM = { heat: 2, loss: 0.2, window: 0.4, out: 0, want: 21, slack: 0.5 }; // kWh for a degree, kW for a degree of difference, the open window, degrees outside, the thermostat
export const LAKE = { grow: 0.5, most: 1000 }, WOOD = { meet: 0.04, young: 0.01, leave: 0.6, rabbits: 60 }, COLD = { people: 1000, chance: 0.06, first: 10 };

// dials: [least, most, step, at the start]; lines: what the chart shows; top: the highest value on the chart; good: the wish is fulfilled; result: the number that the child reads
export const SYSTEMS = [
  { id: "bath", end: 60, top: 200, band: [90, 110], dials: [[0, 20, 1, 14], [0.2, 2, 0.1, 0.4]], lines: [BLUE],
    run: ([tap, drain]) => solve(([v]) => [tap - drain * Math.sqrt(Math.max(0, v))], [0], 60, ([v]) => [clamp(v, 0, 200)]),
    good: run => all(late(run, 0.8), 0, 90, 110), result: run => run[N][0] },
  { id: "boiler", end: 24, top: 40, band: [19, 23], dials: [[1, 12, 1, 12], [0, 1, 0.1, 0], [0, 3, 0.25, 2]], lines: [ORANGE],
    run: ([power, open, delay]) => { // the sensor tells what was true some time ago
      const fine = 20, dt = 24 / N / fine, back = Math.round(delay / dt), past = [12], out = [[12, 0]];
      let T = 12, on = 0;
      for (let i = 1; i <= N * fine; i++) {
        const felt = past[Math.max(0, past.length - 1 - back)];
        if (felt < ROOM.want - ROOM.slack) on = 1; else if (felt > ROOM.want + ROOM.slack) on = 0;
        T += dt * (power * on - (ROOM.loss + ROOM.window * open) * (T - ROOM.out)) / ROOM.heat;
        past.push(T);
        if (i % fine === 0) out.push([T, on]);
      }
      return out;
    },
    good: run => all(late(run, 1 / 3), 0, 19, 23), result: run => { const t = late(run, 1 / 3).map(s => s[0]); return Math.max(...t) - Math.min(...t); } },
  { id: "lake", end: 40, top: 1000, band: [300, 1000], dials: [[0, 200, 5, 150], [100, 1000, 50, 600]], lines: [GREEN],
    run: ([take, first]) => solve(([n, got]) => [LAKE.grow * n * (1 - n / LAKE.most) - (n > 0 ? take : 0), n > 0 ? take : 0], [first, 0], 40, ([n, got]) => [Math.max(0, n), got]),
    good: run => run[N][0] >= 300 && run[N][1] >= 3999, result: run => run[N][1] },
  { id: "foxes", end: 30, top: 300, band: [15, 300], dials: [[5, 60, 1, 6], [0.4, 1.6, 0.1, 1]], lines: [GRAY, ORANGE],
    run: ([foxes, grow]) => solve(([r, f]) => [grow * r - WOOD.meet * r * f, WOOD.young * r * f - WOOD.leave * f], [WOOD.rabbits, foxes], 30),
    good: run => all(run, 0, 15, 1e9) && all(run, 1, 15, 1e9), result: run => Math.min(...run.flat()) },
  { id: "cold", end: 120, top: 1000, band: null, dials: [[1, 15, 1, 10], [1, 7, 1, 4]], lines: [PINK, BLUE],
    run: ([meet, days]) => solve(([s, i, sum]) => { const fresh = meet * COLD.chance * i * s / COLD.people; return [-fresh, fresh - i / days, fresh]; }, [COLD.people - COLD.first, COLD.first, COLD.first], 120),
    good: run => run[N][2] <= 200, result: run => run[N][2] },
  { id: "money", end: 60, top: 4200, band: [3000, 4200], dials: [[0, 60, 5, 20], [0, 10, 0.5, 2]], lines: [GREEN, BLUE],
    run: ([pay, rate]) => { const month = [[0, 0]]; for (let m = 1; m <= 60; m++) month.push([month[m - 1][0] * (1 + rate / 1200) + pay, m * pay]); return Array.from({ length: N + 1 }, (_, i) => month[Math.floor(i * 60 / N)]); },
    good: run => run[N][0] >= 3000, result: run => run[N][0] },
];
const shown = { cold: s => [s[1], s[2]] }; // the chart of the cold shows who is ill now and who was ill at all
export const values = (id, s) => shown[id]?.(s) ?? s;

const place = (i, low, high) => lerp(low, high, Math.abs(Math.sin(i * 12.9898 + low) * 43758.5453) % 1); // the same odd places every time
const people = (p, x, y, r, o = {}) => p.human(x, y, r, o);
const dots = (p, from, to, t, color, speed = 1, n = 6) => { for (let i = 0; i < n; i++) { const a = (t * 0.25 * speed + i / n) % 1; p.circle(lerp(from[0], to[0], a), lerp(from[1], to[1], a), 5, { fill: color }); } };
const SCENES = {
  bath(p, t, [v], [tap, drain]) {
    const deep = 110 * v / 200;
    p.rect(150, 215 - deep, 260, deep, { fill: "#8cc4ff" });
    p.path([[140, 96], [150, 218], [410, 218], [420, 96]], { color: INK, width: 7 });
    p.line(188, 24, 188, 46, { color: GRAY, width: 16 }); p.line(182, 30, 120, 30, { color: GRAY, width: 12 });
    if (tap) p.line(188, 50, 188, 214 - deep, { color: BLUE, width: 2 + tap * 0.7 });
    if (tap) dots(p, [188, 50], [188, 214 - deep], t, WHITE, 3, 3);
    const out = drain * Math.sqrt(v);
    p.line(330, 222, 330, 246, { color: GRAY, width: 16 }); if (out > 0.2) dots(p, [330, 224], [330, 250], t, BLUE, 3, 1 + Math.round(out / 6));
    people(p, 510, 226, 34, { t, look: { x: 280, y: 200 }, mood: v >= 199 ? "wow" : "happy" });
    if (v >= 199) for (const x of [138, 422]) dots(p, [x, 92], [x, 230], t, BLUE, 3, 4);
  },
  boiler(p, t, [T, on], [power, open, delay]) {
    const warm = clamp((T - 5) / 30), pipe = mix("#2f6fe0", "#e0392b", on ? 1 : 0.3);
    p.rect(230, 30, 340, 206, { fill: mix("#dcebff", "#ffd9c2", warm), color: INK, width: 5 }); p.path([[214, 32], [400, 4], [586, 32]], { close: true, fill: "#b9592b" });
    p.rect(30, 96, 110, 140, { r: 12, fill: "#39415f", color: INK, width: 4 }); p.rect(50, 160, 70, 54, { r: 8, fill: "#131a33" });
    if (on) for (let i = 0; i < 3; i++) { const tall = (16 + 2 * power) * (1 + 0.15 * Math.sin(9 * t + i)); p.path([[56 + 22 * i, 212], [66 + 22 * i, 212 - tall], [76 + 22 * i, 212]], { close: true, fill: i === 1 ? YELLOW : ORANGE }); }
    p.path([[140, 120], [270, 120]], { color: pipe, width: 10 }); p.path([[140, 222], [270, 222]], { color: "#2f6fe0", width: 10 });
    if (on) { dots(p, [140, 120], [270, 120], t, WHITE, 2, 4); dots(p, [270, 222], [140, 222], t, WHITE, 2, 4); }
    for (let i = 0; i < 5; i++) p.rect(262 + 17 * i, 112, 12, 118, { r: 5, fill: pipe });
    p.rect(486, 70, 62, 84, { fill: "#8cc4ff", color: INK, width: 4 }); p.rect(486, 70, 62 * (1 - 0.8 * open), 84, { fill: tint(BLUE, 0.75), color: INK, width: 3 });
    if (open) dots(p, [480, 120], [590, 110], t, BLUE, 1 + open, 4);
    people(p, 420, 234, 30, { t, mood: T < 17 ? "sad" : T > 25 ? "dizzy" : "happy" });
    p.text(`${Math.round(T)} °C`, 420, 64, 30, { bold: true, halo: WHITE });
  },
  lake(p, t, [n, got], [take]) {
    p.clear("#dff1ff"); p.ellipse(300, 176, 290, 72, { fill: "#7db8f2" });
    for (let i = 0; i < Math.round(n / 25); i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 40), x = 300 + 260 * r * Math.cos(a + 0.05 * t), y = 186 + 52 * r * Math.sin(a + 0.05 * t), d = Math.sin(a + 0.05 * t) > 0 ? -1 : 1; p.ellipse(x, y, 11, 6, { fill: ORANGE }); p.path([[x - d * 9, y], [x - d * 19, y - 6], [x - d * 19, y + 6]], { close: true, fill: ORANGE }); }
    p.path([[210, 96], [390, 96], [360, 128], [240, 128]], { close: true, fill: "#b9592b", color: INK, width: 4 });
    people(p, 300, 104, 24, { t, look: { x: 380, y: 170 }, mood: n < 1 ? "sad" : "happy" });
    if (take && n > 0) { p.line(330, 50, 430, 24, { color: INK, width: 4 }); p.line(430, 24, 430, 150 + 10 * Math.sin(2 * t), { color: GRAY, width: 2 }); }
  },
  foxes(p, t, [r, f]) {
    p.clear("#e5f6dd"); p.ellipse(300, 250, 420, 90, { fill: tint(GREEN, 0.45) });
    for (let i = 0; i < Math.min(40, Math.round(r / 5)); i++) { const x = place(i, 24, 450), y = 62 + 160 * (i + 0.5) / 40, hop = 6 * Math.abs(Math.sin(4 * t + i)); p.ellipse(x - 4, y - 18 - hop, 3.5, 10, { fill: WHITE, color: GRAY, width: 2 }); p.ellipse(x + 5, y - 18 - hop, 3.5, 10, { fill: WHITE, color: GRAY, width: 2 }); p.circle(x, y - hop, 11, { fill: WHITE, color: GRAY, width: 2 }); }
    for (let i = 0; i < Math.min(24, Math.round(f / 4)); i++) { const x = place(i, 40, 440) + 8 * Math.sin(t + i), y = 80 + 145 * (i * 7 % 24) / 24; p.path([[x - 14, y - 8], [x - 9, y - 22], [x, y - 10], [x + 9, y - 22], [x + 14, y - 8], [x, y + 12]], { close: true, fill: ORANGE, color: "#8a3f00", width: 2 }); p.circle(x - 5, y - 5, 2, { fill: INK }); p.circle(x + 5, y - 5, 2, { fill: INK }); }
    people(p, 530, 232, 34, { t, look: { x: 300, y: 150 } });
  },
  cold(p, t, [s, i, sum]) {
    p.clear("#f3ecff");
    for (let n = 0; n < 50; n++) { const k = (n * 31 + 7) % 50 / 50 * 1000, ill = k < i, was = k < sum, x = 42 + 57 * (n % 10), y = 30 + 46 * Math.floor(n / 10); p.circle(x, y, 18, { fill: ill ? tint(PINK, 0.35) : was ? tint(BLUE, 0.5) : YELLOW }); p.face(x, y, 15, { t, mood: ill ? "sad" : "happy" }); }
  },
  money(p, t, [s, paid]) {
    p.clear("#fff8df");
    const coins = (x, sum, fill) => { for (let i = 0; i < Math.round(sum / 150); i++) p.ellipse(x + 52 * (i % 2), 226 - 13 * Math.floor(i / 2), 24, 8, { fill, color: "#a06a00", width: 2 }); };
    coins(60, paid, YELLOW); coins(220, Math.max(0, s - paid) * 4, tint(GREEN, 0.3));
    const done = s >= 3000; p.at(430, 150, { alpha: done ? 1 : 0.3 }, q => { for (const x of [-56, 56]) q.circle(x, 40, 34, { color: INK, width: 6 }); q.path([[-56, 40], [-14, -18], [40, -18], [0, 40], [-56, 40]], { color: BLUE, width: 7 }); q.path([[0, 40], [-22, -32]], { color: BLUE, width: 7 }); q.path([[56, 40], [34, -40], [56, -46]], { color: BLUE, width: 7 }); });
    people(p, 560, 232, 30, { t, up: done, mood: done ? "wow" : "happy", look: { x: 430, y: 150 } });
  },
};
// share: how much of the time has passed; old: the line of the settings before, so the child sees what one change did
export function drawSystem(p, t, id, k, run, share, old = null, locale = "pl-PL") {
  const s = SYSTEMS.find(x => x.id === id), at = Math.round(N * clamp(share)), X = i => 92 + 480 * i / N, Y = v => 470 - 196 * clamp(v / s.top, 0, 1.02);
  p.clear("#eef4ff");
  SCENES[id](p, t, run[at], k);
  p.rect(0, 250, 600, 270, { fill: WHITE }); p.line(0, 250, 600, 250, { color: INK, width: 3 });
  if (s.band) p.rect(92, Y(s.band[1]), 480, Y(s.band[0]) - Y(s.band[1]), { fill: "#d9f2e4" });
  for (const share of [0, 0.5, 1]) { const v = s.top * share; p.line(92, Y(v), 572, Y(v), { color: LINE, width: 1.5 }); p.text(v.toLocaleString(locale), 84, Y(v), 22, { align: "right", color: GRAY }); }
  for (const share of [0, 0.5, 1]) p.text((s.end * share).toLocaleString(locale), X(N * share), 496, 22, { color: GRAY });
  const line = (r, n, to) => r.slice(0, to + 1).map((v, i) => [X(i), Y(values(id, v)[n])]);
  if (old) s.lines.forEach((color, n) => p.path(line(old, n, N), { color: tint(color, 0.65), width: 4, dash: [3, 9] }));
  if (at > 0) s.lines.forEach((color, n) => p.path(line(run, n, at), { color, width: 6 }));
  s.lines.forEach((color, n) => p.circle(X(at), Y(values(id, run[at])[n]), 9, { fill: color, color: WHITE, width: 2 }));
}

export const WORDS = {
  bath: {
    pl: { name: "Ile wody zostanie w wannie?", ask: "Ustaw kran i odpływ. Ma zostać około 100 litrów.", dials: ["Kran: litry na minutę", "Odpływ: jak mocno otwarty"], axis: "minuty", lines: ["litry wody"], result: "Na końcu w wannie jest {x} l.",
      why: "Wysoka woda naciska mocniej, więc szybciej ucieka. Poziom sam się ustala.", real: "Otwórz lekko odpływ w umywalce i puść wodę. Gdzie się zatrzyma? Potem zakręć kran." },
    en: { name: "How much water stays in the bath?", ask: "Set the tap and the drain. About 100 litres should stay.", dials: ["Tap: litres each minute", "Drain: how far it is open"], axis: "minutes", lines: ["litres of water"], result: "At the end the bath holds {x} l.",
      why: "High water presses harder, so it leaves faster. The level finds its own place.", real: "Open the drain of a basin a little and let water run. Where does it stop? Then close the tap." } },
  boiler: {
    pl: { name: "Dlaczego w pokoju jest raz gorąco, raz zimno?", ask: "Po ośmiu godzinach ma być ciągle od 19 do 23 stopni.", dials: ["Moc kotła w kilowatach", "Okno: jak szeroko otwarte", "Spóźnienie czujnika w godzinach"], axis: "godziny", lines: ["stopnie w pokoju"], result: "Temperatura skacze o {x} °C.",
      why: "Czujnik mówi za późno. Kocioł grzeje za długo, a potem za długo czeka.", real: "Popatrz na grzejnik w domu. Kiedy grzeje, a kiedy stygnie? Kocioł obsługuje tylko dorosły." },
    en: { name: "Why is the room now hot, now cold?", ask: "After eight hours it should always be from 19 to 23 degrees.", dials: ["Boiler power in kilowatts", "Window: how far it is open", "Delay of the sensor in hours"], axis: "hours", lines: ["degrees in the room"], result: "The temperature jumps by {x} °C.",
      why: "The sensor speaks too late. The boiler heats too long, then waits too long.", real: "Look at a radiator at home. When does it heat and when does it cool? Only a grown-up runs the boiler." } },
  lake: {
    pl: { name: "Ile ryb można złowić, aby nie znikły?", ask: "Złów razem 4000 ryb. W jeziorze ma zostać co najmniej 300.", dials: ["Połów: ryby na rok", "Ryby na początku"], axis: "lata", lines: ["ryby w jeziorze"], result: "Razem złowione ryby: {x}.",
      why: "Średnie stado rośnie najszybciej. Kto bierze więcej, niż się rodzi, zostaje z pustym jeziorem.", real: "Zostaw na grządce kilka roślin, aby dały nasiona. Za rok wyrosną nowe." },
    en: { name: "How many fish can you catch and still have fish?", ask: "Catch 4000 fish in all. At least 300 should stay in the lake.", dials: ["Catch: fish each year", "Fish at the start"], axis: "years", lines: ["fish in the lake"], result: "Fish caught in all: {x}.",
      why: "A middle-sized shoal grows fastest. Take more than is born, and the lake gets empty.", real: "Leave a few plants in a garden bed to give seeds. New ones grow next year." } },
  foxes: {
    pl: { name: "Dlaczego raz jest dużo królików, a raz lisów?", ask: "Królików i lisów ma być zawsze co najmniej 15.", dials: ["Lisy na początku", "Jak szybko przybywa królików"], axis: "lata", lines: ["króliki", "lisy"], result: "Najmniejsza liczba zwierząt: {x}.",
      why: "Dużo królików karmi dużo lisów. Potem królików ubywa. Lisom brakuje jedzenia i ich też ubywa.", real: "Policz mszyce i biedronki na jednym krzaku. Zrób to co tydzień." },
    en: { name: "Why are there now many rabbits, now many foxes?", ask: "There should always be at least 15 rabbits and 15 foxes.", dials: ["Foxes at the start", "How fast rabbits grow in number"], axis: "years", lines: ["rabbits", "foxes"], result: "The smallest number of animals: {x}.",
      why: "Many rabbits feed many foxes. Then there are fewer rabbits. Foxes go hungry and get fewer too.", real: "Count greenflies and ladybirds on one bush. Do it every week." } },
  cold: {
    pl: { name: "Jak katar idzie przez szkołę?", ask: "Katar ma złapać najwyżej 200 osób z 1000.", dials: ["Ile osób spotykasz dziennie", "Ile dni chory chodzi do szkoły"], axis: "dni", lines: ["chorzy teraz", "wszyscy, którzy chorowali"], result: "Chorowało {x} osób.",
      why: "Gdy jeden chory zaraża mniej niż jedną osobę, katar sam gaśnie.", real: "Myj ręce mydłem. Gdy masz katar i gorączkę, zostań w domu." },
    en: { name: "How does a cold go through a school?", ask: "At most 200 people of 1000 should catch the cold.", dials: ["How many people you meet each day", "How many days an ill person goes to school"], axis: "days", lines: ["ill now", "everybody who was ill"], result: "{x} people were ill.",
      why: "One ill person must infect less than one other. Then the cold stops.", real: "Wash your hands with soap. When you have a cold and a fever, stay at home." } },
  money: {
    pl: { name: "Jak rosną oszczędności?", ask: "Zbierz 3000 złotych w pięć lat.", dials: ["Wpłata: złote na miesiąc", "Procent na rok"], axis: "miesiące", lines: ["całe oszczędności", "same wpłaty"], result: "Po pięciu latach masz {x} zł.",
      why: "Procent liczy się też od dawnych procentów. Dlatego linia wygina się w górę.", real: "Zapisuj przez miesiąc, na co idą pieniądze. Pamiętaj, że ceny też mogą rosnąć." },
    en: { name: "How do savings grow?", ask: "Save 3000 zlotys in five years.", dials: ["Payment: zlotys each month", "Per cent each year"], axis: "months", lines: ["all savings", "payments alone"], result: "After five years you have {x} zlotys.",
      why: "Interest also counts from the old interest. So the line bends up.", real: "Write down for a month where money goes. Remember that prices can grow too." } },
};
