// What follows from what: a map of causes. Every stop is a card of the game, every arrow is one sentence.
// The child stands on one stop; the causes are above, the results below, and a tap walks there.
import { W, WHITE, INK, GRAY, BLUE, ORANGE, GREEN, YELLOW, tint, clamp, lerp } from "../kit.js";

export const STOPS = { // id: the card that shows it, and a name of one or two short lines
  formula: ["world", "Wzór|na świat", "The formula|of the world"],
  space: ["four/grow", "Trzy wymiary|przestrzeni", "Three|dimensions"],
  atoms: ["data/elements", "Wszystko|z atomów", "All is made|of atoms"],
  energy: ["motion/coaster", "Energia|nie znika", "Energy never|goes away"],
  momentum: ["motion/rocket", "Pchnięcie|w dwie strony", "A push goes|both ways"],
  push: ["formulas/push", "Siła zmienia|ruch", "A force|changes motion"],
  square: ["formulas/light", "Dalej znaczy|słabiej", "Farther means|weaker"],
  friction: ["motion/push", "Tarcie|hamuje", "Friction|slows down"],
  gravity: ["motion/fall", "Masa|przyciąga", "Mass|attracts"],
  throw: ["motion/throw", "Łuk lotu|piłki", "The curve|of a throw"],
  orbit: ["law", "Planeta|krąży", "A planet|goes round"],
  three: ["news/three", "Taniec|trzech gwiazd", "Dance of|three stars"],
  comet: ["news/comet", "Kometa|ucieka", "A comet|flies away"],
  planets: ["data/exoplanets", "Planety innych|gwiazd", "Planets of|other stars"],
  lever: ["motion/lever", "Dźwignia", "The lever"],
  muscles: ["life/muscles", "Mięśnie|i kości", "Muscles|and bones"],
  press: ["motion/press", "Woda przenosi|nacisk", "Water carries|a push"],
  tap: ["life/tap", "Woda|w kranie", "Water in|the tap"],
  heart: ["life/heart", "Serce|pompuje", "The heart|pumps"],
  float: ["motion/float", "Statek|pływa", "A ship|floats"],
  pendulum: ["motion/pendulum", "Rytm|wahadła", "Rhythm of|a pendulum"],
  resonance: ["motion/resonance", "Huśtawka|leci wyżej", "A swing|goes higher"],
  gas: ["motion/gas", "Ciepło|to ruch", "Heat is|motion"],
  boiler: ["motion/boiler", "Ciepło płynie|rurami", "Heat flows|in pipes"],
  thermostat: ["systems/boiler", "Termostat|pilnuje ciepła", "A thermostat|keeps watch"],
  bath: ["systems/bath", "Poziom wody|się ustala", "The water level|settles"],
  wave: ["light/water", "Fala", "A wave"],
  siren: ["light/siren", "Głos|karetki", "Voice of|an ambulance"],
  two: ["light/two", "Dwie fale|robią ciszę", "Two waves|make calm"],
  refract: ["light/refract", "Światło|skręca", "Light|turns"],
  rainbow: ["light/rainbow", "Tęcza", "A rainbow"],
  charge: ["light/balloons", "Ładunki|się pchają", "Charges push|each other"],
  circuit: ["light/circuit", "Prąd|płynie", "Current|flows"],
  magnet: ["light/magnet", "Magnes|robi prąd", "A magnet|makes current"],
  bird: ["news/bird", "Kompas|ptaka", "Compass|of a bird"],
  light: ["net/wifi", "Światło|i Wi-Fi", "Light|and Wi-Fi"],
  speed: ["cone/flash", "Jedna prędkość|światła", "One speed|of light"],
  clock: ["light/rocket", "Zegar|zwalnia", "A clock|slows down"],
  time: ["four/time", "Czas|to wymiar", "Time is|a dimension"],
  rest: ["formulas/energy", "Masa|to energia", "Mass is|energy"],
  curve: ["cone/bend", "Masa zgina|świat", "Mass bends|the world"],
  hole: ["cone/tiles", "Czarna|dziura", "A black|hole"],
  gps: ["net/gps", "Nawigacja|w telefonie", "Navigation|in a phone"],
  quanta: ["light/neon", "Energia|w porcjach", "Energy|in portions"],
  packet: ["light/packet", "Cząstka|jest falą", "A particle|is a wave"],
  tunnel: ["light/tunnel", "Przejście|przez ścianę", "Through|a wall"],
  star: ["data/stars", "Gwiazda|świeci", "A star|shines"],
};

export const ARROWS = [ // cause, result, why
  ["formula", "energy", "Prawa jutro są takie same jak teraz. Dlatego energia nie znika.", "The laws tomorrow are the same as now. So energy never goes away."],
  ["formula", "momentum", "Prawa tu i tam są takie same. Dlatego pchnięcie działa w obie strony.", "The laws are the same here and there. So a push goes both ways."],
  ["formula", "curve", "Jedna część wzoru opisuje zgiętą przestrzeń i zgięty czas.", "One part of the formula describes bent space and bent time."],
  ["formula", "charge", "Jedna część wzoru opisuje siłę między ładunkami.", "One part of the formula describes the force between charges."],
  ["formula", "quanta", "W tym wzorze wszystko drga. Drgania dają energię porcjami.", "In this formula everything trembles. Trembling gives energy in portions."],
  ["formula", "atoms", "Jedna część wzoru opisuje cząstki, z których są atomy.", "One part of the formula describes the particles that make atoms."],
  ["space", "square", "Światło rozlewa się na coraz większą kulę, więc słabnie.", "Light spreads over a bigger and bigger ball, so it gets weaker."],
  ["momentum", "push", "Gdy coś cię pcha, twój ruch się zmienia.", "When something pushes you, your motion changes."],
  ["push", "friction", "Tarcie to też siła, więc zwalnia skrzynię.", "Friction is a force too, so it slows the crate."],
  ["push", "throw", "Ręka pcha piłkę i daje jej prędkość.", "The hand pushes the ball and gives it speed."],
  ["push", "orbit", "Siła ciągle skręca drogę planety.", "A force keeps turning the path of the planet."],
  ["push", "wave", "Woda pcha sąsiednią wodę. Tak ruch idzie dalej.", "Water pushes the water next to it. So the motion goes on."],
  ["square", "charge", "Siła ładunków też słabnie, gdy są dalej.", "The force of charges gets weaker with distance too."],
  ["square", "orbit", "Daleko przyciąganie słabnie, więc dalekie planety krążą wolniej.", "Far away gravity is weaker, so far planets go slower."],
  ["curve", "gravity", "W zgiętym świecie najprostsza droga prowadzi w dół. To jest przyciąganie.", "In a bent world the straightest way leads down. This is gravity."],
  ["gravity", "throw", "Przyciąganie zgina lot piłki w łuk.", "Gravity bends the flight of the ball."],
  ["gravity", "orbit", "Planeta ciągle spada, ale leci też w bok.", "A planet keeps falling, but it flies sideways too."],
  ["gravity", "float", "Woda niżej naciska mocniej, więc wypycha statek w górę.", "Deeper water presses harder, so it pushes the ship up."],
  ["gravity", "pendulum", "Przyciąganie zawraca kulkę za każdym razem.", "Gravity brings the ball back every time."],
  ["gravity", "tap", "Woda stoi wysoko i naciska na wodę w rurze.", "Water stands high and presses on the water in the pipe."],
  ["orbit", "three", "Trzy gwiazdy ciągną się naraz, więc drogi się plączą.", "Three stars pull at the same time, so the paths tangle."],
  ["orbit", "comet", "Zbyt szybka kometa nie zawraca do Słońca.", "A very fast comet does not come back to the Sun."],
  ["orbit", "planets", "Planeta lekko ciągnie swoją gwiazdę. Gwiazda się kołysze.", "A planet pulls its star a little. The star sways."],
  ["energy", "lever", "Mała siła na długiej drodze robi tyle samo pracy.", "A small force on a long way does the same work."],
  ["energy", "press", "Mały tłok idzie daleko, duży blisko. Praca jest ta sama.", "The small piston goes far, the big one near. The work is the same."],
  ["energy", "boiler", "Ciepło z pieca nie znika. Przechodzi do pokoju.", "Heat from the boiler does not go away. It moves to the room."],
  ["lever", "muscles", "Kość działa jak dźwignia, a mięsień ją ciągnie.", "A bone works as a lever, and a muscle pulls it."],
  ["press", "tap", "Woda przenosi nacisk przez całą rurę aż do kranu.", "Water carries the push through the whole pipe to the tap."],
  ["press", "heart", "Serce ściska krew, a krew niesie nacisk dalej.", "The heart squeezes blood, and blood carries the push on."],
  ["press", "bath", "Wysoka woda naciska mocniej, więc szybciej ucieka. Poziom staje.", "High water presses harder, so it leaves faster. The level stops."],
  ["boiler", "thermostat", "Ktoś musi pilnować ciepła. Czujnik włącza i wyłącza kocioł.", "Somebody must watch the heat. A sensor starts and stops the boiler."],
  ["pendulum", "resonance", "Huśtawka to wahadło. Pchaj w jej rytmie.", "A swing is a pendulum. Push in its rhythm."],
  ["atoms", "gas", "Powietrze to cząsteczki, które ciągle biegają.", "Air is molecules that run all the time."],
  ["atoms", "quanta", "Każdy atom ma własne schodki energii.", "Every atom has its own steps of energy."],
  ["gas", "boiler", "Ciepła woda ma szybkie cząsteczki i niesie je do grzejnika.", "Hot water has fast molecules and carries them to the radiator."],
  ["gas", "star", "Gwiazda to gorący gaz. Gorętsza świeci bardziej na niebiesko.", "A star is hot gas. A hotter one shines bluer."],
  ["wave", "siren", "Karetka goni własne fale, więc fale się ściskają.", "The ambulance chases its own waves, so the waves squeeze."],
  ["wave", "two", "Grzbiet jednej fali wypełnia dolinę drugiej.", "The top of one wave fills the valley of the other."],
  ["wave", "refract", "Fala zwalnia na skos, więc skręca.", "A wave slows down at an angle, so it turns."],
  ["wave", "light", "Światło też ma grzbiety i doliny.", "Light has tops and valleys too."],
  ["siren", "planets", "Gwiazda się kołysze, więc kolor jej światła lekko się zmienia.", "The star sways, so the colour of its light changes a little."],
  ["refract", "rainbow", "Każdy kolor skręca w kropli trochę inaczej.", "Every colour turns in a drop a little differently."],
  ["charge", "circuit", "Bateria pcha ładunki, a one płyną przewodem.", "A battery pushes charges, and they flow in the wire."],
  ["circuit", "magnet", "Prąd robi magnes. Ruch magnesu robi prąd.", "Current makes a magnet. A moving magnet makes current."],
  ["magnet", "bird", "Ziemia jest wielkim magnesem. Oko ptaka może to czuć.", "The Earth is a big magnet. The eye of a bird may feel it."],
  ["magnet", "light", "Prąd i magnetyzm napędzają się nawzajem. Tak biegnie światło.", "Electricity and magnetism drive each other. This is how light runs."],
  ["light", "refract", "Światło jest falą, więc też zwalnia w wodzie.", "Light is a wave, so it slows down in water too."],
  ["light", "speed", "Wzory na światło podają jedną prędkość dla każdego.", "The formulas of light give one speed for everybody."],
  ["speed", "clock", "Światło nie przyspiesza. Zwalnia więc zegar w rakiecie.", "Light does not speed up. So the clock in the rocket slows down."],
  ["speed", "time", "Jedna prędkość łączy przestrzeń i czas w całość.", "One speed joins space and time into one thing."],
  ["clock", "gps", "Satelita pędzi, więc jego zegar trochę zwalnia.", "The satellite is fast, so its clock slows down a little."],
  ["time", "rest", "Każda rzecz biegnie przez czas. Ma więc energię nawet w spoczynku.", "Everything runs through time. So it has energy even at rest."],
  ["time", "curve", "Przestrzeń i czas to całość. Masa zgina więc oba.", "Space and time are one thing. So mass bends both."],
  ["curve", "gps", "Wysoko nad Ziemią zegar idzie trochę szybciej.", "High above the Earth a clock runs a little faster."],
  ["curve", "hole", "Bardzo ściśnięta masa zgina tak mocno, że światło nie ucieka.", "Mass pressed very tight bends so much that light cannot leave."],
  ["rest", "star", "Słońce zamienia odrobinę masy w światło.", "The Sun turns a tiny bit of mass into light."],
  ["quanta", "packet", "Nie tylko światło. Każda cząstka jest też falą.", "Not only light. Every particle is a wave too."],
  ["two", "packet", "Wiele fal razem daje jedną paczkę w jednym miejscu.", "Many waves together give one packet in one place."],
  ["packet", "tunnel", "Fala nie kończy się nagle, więc przenika cienką ścianę.", "A wave does not end at once. It passes a thin wall."],
  ["tunnel", "star", "Dzięki temu jądra łączą się w Słońcu i dają światło.", "Thanks to this, nuclei join in the Sun and give light."],
];

export const causes = id => ARROWS.filter(a => a[1] === id), results = id => ARROWS.filter(a => a[0] === id);
export const near = id => [...causes(id).map(a => a[0]), ...results(id).map(a => a[1])];

export function steps(from, to) { // the smallest number of steps between two stops, in any direction
  const far = { [from]: 0 }, line = [from];
  for (const id of line) for (const n of near(id)) if (!(n in far)) { far[n] = far[id] + 1; line.push(n); }
  return far[to];
}
export function trip(from, rnd = Math.random) { // a goal three to five steps away
  const goals = Object.keys(STOPS).filter(id => { const n = steps(from, id); return n >= 3 && n <= 5; });
  return goals[Math.floor(rnd() * goals.length)];
}

const H2 = 33, MID = [300, 222]; // half the height of a stop; the middle of the picture
const row = (list, y) => list.map((id, i) => [id, 300 + (i - (list.length - 1) / 2) * 198, y]);
export function layout(id) { // the places of the stops around the one where the child stands
  const up = causes(id).map(a => a[0]), down = results(id).map(a => a[1]), two = down.length > 3, first = row(two ? down.slice(0, Math.ceil(down.length / 2)) : down, two ? 356 : 410);
  const gaps = first.slice(1).map(([, x], i) => (x + first[i][1]) / 2); // arrows to the second row go between the stops of the first row, never behind them
  const second = two ? row(down.slice(first.length), 474).map(([name, x, y]) => [name, x, y, gaps.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a)]) : [];
  return { up: row(up, 52), down: [...first, ...second], w: two ? 168 : 188 };
}
export const touched = (id, { x, y }) => { const { up, down } = layout(id); return [...up, ...down].find(([, a, b]) => Math.abs(x - a) < 94 && Math.abs(y - b) < H2 + 6)?.[0]; };

// since: seconds after the last step; from: the place on the picture where the child was, so the map slides and does not jump
export function drawWhy(p, t, id, { lang = "pl", since = 9, from = null, goal = null } = {}) {
  const k = lang === "pl" ? 1 : 2, { up, down, w } = layout(id), s = clamp(since / 0.6, 0, 1), ease = s * s * (3 - 2 * s);
  p.clear("#f4f7ff");
  const arrow = (points, color) => {
    p.path(points, { color: tint(color, 0.45), width: 6 });
    const parts = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1])), all = parts.reduce((a, b) => a + b);
    for (let i = 0; i < 3; i++) {
      let far = (t * 0.45 + i / 3) % 1 * all, k = 0;
      while (far > parts[k] && k < parts.length - 1) far -= parts[k++];
      p.circle(lerp(points[k][0], points[k + 1][0], far / parts[k]), lerp(points[k][1], points[k + 1][1], far / parts[k]), 6, { fill: color });
    }
  };
  const box = (name, x, y, fill, w = 188, h = 2 * H2, size = 22) => {
    p.rect(x - w / 2, y - h / 2, w, h, { r: 18, fill: tint(fill, 0.78), color: fill, width: 4 });
    const lines = STOPS[name][k].split("|");
    lines.forEach((line, i) => p.text(line, x, y + (i - (lines.length - 1) / 2) * size * 1.14, size, { bold: true }));
    if (name === goal) p.circle(x + w / 2 - 6, y - h / 2 + 4, 13 + 2 * Math.sin(5 * t), { fill: YELLOW, color: ORANGE, width: 4 });
  };
  p.at(0, 0, { alpha: 0.25 + 0.75 * ease }, () => {
    for (const [, x, y] of up) arrow([[x, y + 34], [lerp(MID[0], x, 0.3), MID[1] - 50]], ORANGE);
    for (const [, x, y, gap] of down) arrow(gap ? [[lerp(MID[0], gap, 0.5), MID[1] + 48], [gap, 356 - H2], [gap, 356 + H2 + 4], [x, y - 34]] : [[lerp(MID[0], x, 0.3), MID[1] + 48], [x, y - 34]], GREEN);
    for (const [name, x, y] of up) box(name, x, y, ORANGE);
    for (const [name, x, y] of down) box(name, x, y, GREEN, w);
  });
  const x = from ? lerp(from[0], MID[0], ease) : MID[0], y = from ? lerp(from[1], MID[1], ease) : MID[1];
  box(id, x, y, BLUE, 236, 92, 27);
  p.human(78, y + 50, 24, { t, up: id === goal, look: { x: 300, y: y + 120 }, mood: id === goal ? "wow" : "happy" });
}
