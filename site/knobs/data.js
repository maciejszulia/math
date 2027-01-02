// "The world in numbers": 14 moving charts from real data, drawn on the Pen of kit.js (a stage of 600 x 520 units).
//
// CHARTS[i] = {id, slider: {min, max, step, value, pl, en}, source: {name, url, licence, asOf}, pl: {name, see, wow, think}, en: {...}}
// drawChart(p, t, id, v, lang): v = null tells the whole story by itself in STORY seconds and stays at the end (slider.value);
// a number is the place of the slider that the child holds. No randomness: the same t and v give the same picture.
import { W, WHITE, INK, GRAY, LINE, BLUE, ORANGE, GREEN, PINK, YELLOW, CLAY, tint, shade, clamp, lerp } from "../kit.js";

export const STORY = 8; // seconds

// ---------------------------------------------------------------- data (everything else in this file only draws it)

// Sizes in metres; the object is drawn at this width.
// proton: 2 x rms charge radius 8.4075e-16 m, https://physics.nist.gov/cgi-bin/cuu/Value?rp (CODATA 2022, public domain)
// atom: 2 x Bohr radius 5.29177210544e-11 m, https://physics.nist.gov/cgi-bin/cuu/Value?bohrrada0
// DNA 2.5 nm, hair 80 000 to 100 000 nm: https://www.nano.gov/about-nanotechnology/just-how-small-is-nano (public domain)
// child: "about 1 m" is the step itself, not a measurement
// Earth 12 756 km, Neptune orbit 2 x 4515e6 km: https://nssdc.gsfc.nasa.gov/planetary/factsheet/ (NASA, public domain)
// Sun 2 x 695 700 km: https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html
// light year 9.46e12 km: https://science.nasa.gov/exoplanets/what-is-a-light-year/
// Milky Way about 100 000 light years: https://imagine.gsfc.nasa.gov/science/objects/milkyway1.html
// All fetched 2027-01-02.
const SIZES = { proton: 1.68e-15, atom: 1.06e-10, dna: 2.5e-9, hair: 9e-5, child: 1, earth: 1.2756e7, sun: 1.3914e9, orbit: 9.03e12, year: 9.46e15, galaxy: 9.46e20 };

// Distance from the Sun in millions of km: https://nssdc.gsfc.nasa.gov/planetary/factsheet/ (NASA, public domain, updated 2026-11-13, fetched 2027-01-02)
const PLANETS = [57.9, 108.2, 149.6, 228.0, 778.5, 1432.0, 2867.0, 4515.0];

// Age in millions of years before now.
// Earth 4540: https://pubs.usgs.gov/gip/geotime/age.html (USGS, public domain)
// life "more than 3.5 billion years ago": Knoll 2015, https://pubmed.ncbi.nlm.nih.gov/26134315/ (abstract, fact only)
// Cambrian burst of animals 545 to 525: https://www.nps.gov/articles/000/cambrian-period.htm (NPS, public domain)
// first land plants in the Ordovician, 485 to 444: https://www.nps.gov/articles/000/ordovician-period.htm (NPS); 470 is a round point inside
// dinosaurs from about 245 to 66: https://www.nhm.ac.uk/discover/when-did-dinosaurs-live.html (fact only)
// Homo sapiens about 0.3: https://humanorigins.si.edu/evidence/human-fossils/species/homo-sapiens (fact only)
// Big Bang 13 800, first light 0.38, first stars after about 200: https://science.nasa.gov/universe/overview/ (NASA, public domain)
// All fetched 2027-01-02.
const EARTH = 4540, AGE = { life: 3500, animals: 539, plants: 470, dinos: 245, people: 0.3 };
const UNIVERSE = 13800, MOMENTS = [13800, 13600, 4540, 3500, 539, 245, 0.3];

// World as 100 people. Our World in Data, CC BY 4.0, https://ourworldindata.org/grapher/<slug>.csv, fetched 2027-01-02.
// population 2023 (millions): Asia 4777, Africa 1480, Europe 747, North America 609, South America 433, Oceania 46 (UN WPP)
// rounded to 100 people by largest remainder
const CONTINENTS = [59, 18, 9, 8, 5, 1];
// share-of-population-urban 2025: 57.8 (UN); share-of-individuals-using-the-internet 2025: 73.6 (ITU);
// share-of-the-population-with-access-to-electricity 2024: 91.9 (World Bank); population-using-at-least-basic-drinking-water 2024: 91.5 (WHO, UNICEF)
const OF100 = [58, 74, 92, 91], OF100_YEAR = [2025, 2025, 2024, 2024];

// Mass in per cent. Body: OpenStax Anatomy and Physiology 2e, figure 2.2 (CC BY-NC-SA 4.0; numbers only): O 65, C 18.5, H 9.5, N 3.2, other 3.8.
// https://openstax.org/books/anatomy-and-physiology-2e/pages/2-1-elements-and-atoms-the-building-blocks-of-matter
// Universe (ordinary matter), parts of 10 000: H 7500, He 2300, other 200. https://chandra.si.edu/chemistry/ (NASA/CXC). Fetched 2027-01-02.
const BODY = [65, 18, 10, 3, 4], COSMOS = [75, 23, 2]; // whole tiles: 18.5 -> 18, 9.5 -> 10, 3.2 -> 3, 3.8 -> 4

// Speeds in km/h.
// walking 1.4 m/s: Bohannon and Andrews 2011, https://pubmed.ncbi.nlm.nih.gov/21820535/
// cheetah 25.9 m/s: Wilson et al. 2013, Nature, https://pubmed.ncbi.nlm.nih.gov/23765495/
// sound 761 mph: https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/speed-of-sound-interactive/
// space station about 5 miles per second: https://www.nasa.gov/international-space-station/space-station-facts-and-figures/
// Earth around the Sun 29.8 km/s: https://nssdc.gsfc.nasa.gov/planetary/factsheet/
// light 299 792 458 m/s, exact: https://physics.nist.gov/cgi-bin/cuu/Value?c      All fetched 2027-01-02.
const SPEEDS = [5, 93, 1225, 29000, 107000, 1079000000];

// Temperatures in degrees Celsius.
// 2.7 K background: https://map.gsfc.nasa.gov/universe/bb_theory.html; Pluto, Mars, Earth, Venus: https://nssdc.gsfc.nasa.gov/planetary/factsheet/
// Sun surface 5772 K, centre 1.571e7 K: https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html. NASA, public domain, fetched 2027-01-02.
const HEAT = [-270, -225, -65, 15, 464, 5500, 15700000];

// Stars: B-V colour x 100, absolute magnitude x 10, worked out from V and the parallax.
// ESA Hipparcos Catalogue (1997) through NASA HEASARC, https://heasarc.gsfc.nasa.gov/xamin/vo/tap/sync, table hipparcos, fetched 2027-01-02.
// Free to use with credit to ESA. All 172 stars with V < 3 and every 6th star nearer than 25 pc (parallax > 40 mas, error < 4 mas).
const STARS = `
139,82 69,44 -4,-3 38,12 49,35 -19,-22 153,106 67,46 148,99 62,35 108,5 72,46 117,-20 146,85 102,-3 89,64 51,42 54,35 -5,-42 150,104 153,107
158,-19 48,27 129,78 16,2 77,55 -16,-28 150,102 146,88 80,56 101,67 16,13 29,12 154,118 137,-31 115,5 152,103 106,68 145,95 145,93 64,-36
107,67 51,40 153,112 119,71 13,-6 93,61 163,-16 72,-16 0,-2 60,39 86,61 60,48 99,73 48,-45 134,79 57,36 87,59 151,105 -9,-24 27,-46 83,62
-20,-32 159,-12 86,72 150,95 112,71 154,-6 152,101 159,115 149,-33 105,65 139,87 16,6 -3,-67 80,-5 51,35 -22,-27 -13,-14 76,55 81,-6 -18,-50
164,110 21,-54 -21,-53 -18,-64 -15,-26 -12,-19 -20,-53 84,58 83,58 -17,-47 132,82 150,-51 140,87 8,-1 -8,-10 151,106 43,36 -24,-39 162,-14
16,-55 169,130 148,97 0,-6 1,15 44,21 121,-8 121,75 112,72 -21,-41 148,91 62,45 91,66 67,-69 152,104 162,-49 -8,-75 136,84 -10,-7 92,65
149,89 3,6 146,91 43,27 160,123 99,11 60,41 57,45 -27,-60 46,14 -14,-53 152,106 114,71 120,-46 62,46 72,36 143,93 4,0 66,48 22,23 166,-40
138,83 7,-10 19,-44 118,77 -14,-36 144,-17 41,34 36,18 157,111 146,102 81,-15 27,-56 145,87 144,89 94,101 -9,-5 133,82 125,85 113,-9 66,52
54,43 82,57 62,49 -22,-29 90,-1 92,61 3,4 150,105 106,-11 125,79 142,84 13,13 149,112 134,78 100,63 147,97 57,45 149,106 113,71 9,19 148,101
4,4 76,50 -13,-28 79,55 -19,-24 141,87 -11,-9 106,66 -24,-42 -1,8 80,101 160,-6 84,61 89,-5 -18,-22 175,128 -2,-8 37,24 94,63 -24,-39
163,109 -2,-2 -12,2 94,67 93,4 110,68 69,33 93,62 92,0 151,100 7,15 6,3 -24,-35 154,105 152,54 -11,108 -17,-30 129,79 144,98 -10,-6 66,60
58,24 -18,-28 156,92 -23,-54 101,7 142,87 124,-3 129,74 64,50 147,99 100,66 -16,-25 90,57 71,43 -15,-38 97,-17 93,64 40,33 146,-9 15,9
150,102 -18,-33 137,80 130,84 -7,-8 137,92 1,-9 97,63 66,49 3,4 -22,-34 91,51 117,9 15,20 32,24 112,72 -18,-29 -12,-32 73,59 -6,-35 149,105
158,-9 141,85 30,-39 146,91 91,6 159,110 186,-53 95,-5 86,53 -21,-28 4,-32 65,26 16,120 145,-36 114,8 155,102 118,69 105,65 6,4 44,16
116,-26 114,75 76,58 148,-35 136,81 146,93 95,-24 -18,-33 -14,-15 -23,-50 16,13 146,92 41,-27 112,72 -17,-34 75,56 117,8 166,119 51,-57
152,-10 39,28 98,6 62,47 64,45 138,-21 94,18 -3,-14 102,9 112,71 0,6 156,108 48,28 146,85 -13,-21 59,43 6,4 1,10 52,30 38,-28 132,78 143,84
86,55 139,85 66,46 0,-7 151,-30 22,22 102,70 71,57 65,48 130,79 94,63 159,84 67,-61 -12,-18 -10,107 9,-87 112,80 149,103 102,8 107,67
153,113 97,63 149,104 140,87 26,16 134,80 150,100 83,-35 143,85 51,27 152,-42 18,25 96,67 91,62 148,94 97,-39 -7,-7 77,49 143,88 139,-11
133,83 161,116 45,34 104,73 161,-15 85,-12 154,118 104,61 109,71 14,17 153,100 166,-15 0,-7 148,98 157,103 87,62 115,75 146,94 84,60 80,58
123,74 69,48`.trim().split(/\s+/).map(s => s.split(",").map(Number));
const NAMED = { Sun: [65, 48], Sirius: [1, 14], Vega: [0, 6], Betelgeuse: [150, -51], Rigel: [-3, -67], Proxima: [181, 154], Polaris: [64, -36] };

// Planets that telescopes have found around other stars, by year of discovery. NASA Exoplanet Archive, table pscomppars,
// https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select+disc_year,count(*)+from+pscomppars+group+by+disc_year (public, fetched 2027-01-02)
const FOUND = { 1992: 2, 1994: 1, 1995: 1, 1996: 6, 1997: 1, 1998: 6, 1999: 13, 2000: 16, 2001: 12, 2002: 29, 2003: 22, 2004: 27, 2005: 36, 2006: 32, 2007: 52,
  2008: 62, 2009: 87, 2010: 93, 2011: 141, 2012: 144, 2013: 128, 2014: 872, 2015: 155, 2016: 1503, 2017: 152, 2018: 308, 2019: 194, 2020: 234, 2021: 564,
  2022: 367, 2023: 323, 2024: 260, 2025: 246, 2026: 399 };

// Share of people of 15 and older who can read and write, per cent, world.
// https://ourworldindata.org/grapher/literate-and-illiterate-world-population (CC BY 4.0; UNESCO and other sources), fetched 2027-01-02.
const READ = [[1820, 12], [1870, 19], [1900, 21], [1920, 32], [1950, 36], [1960, 42], [1975, 65], [2000, 81], [2024, 88]];

// Water, per cent. USGS "Where is Earth's water?" (Shiklomanov 1993), public domain, fetched 2027-01-02.
// https://www.usgs.gov/special-topics/water-science-school/science/where-earths-water
// all water: 97.5 salt, 2.5 fresh; fresh water: 68.7 ice, 30.1 under ground, 1.2 on the surface and the rest
const ICE = 69, GROUND = 30, SURFACE = 1;

// Edges of the kinds of light in metres of wave: https://imagine.gsfc.nasa.gov/science/toolbox/spectrum_chart.html (NASA, public domain, fetched 2027-01-02).
const EDGES = [100, 0.1, 1e-3, 7e-7, 4e-7, 1e-8, 1e-11, 1e-13]; // radio starts and gamma ends where the picture ends

// Approximate hearing range in Hz: G. M. Strain, Louisiana State University, after Fay 1988 and Warfield 1973.
// https://www.lsu.edu/deafness/HearingRange.html, page now missing; read from the copy in web.archive.org, fetched 2027-01-02.
const HEAR = [[64, 23000], [67, 45000], [45, 64000], [1000, 91000], [2000, 110000]];

export const DATA = { SIZES, PLANETS, AGE, CONTINENTS, OF100, BODY, COSMOS, SPEEDS, HEAT, STARS, FOUND, READ, HEAR, ICE, GROUND, SURFACE, EDGES };

// ---------------------------------------------------------------- shared small pieces

const number = (l, x, digits = 0) => x.toLocaleString(l("pl-PL", "en-GB"), { maximumFractionDigits: digits });
const NIGHT = "#131a33";

function person(p, x, y, color, { full = true, square = false, k = 1 } = {}) { // 26 units high at k = 1
  const o = full ? { fill: color, color: shade(color, 0.35), width: 1.5 } : { color: GRAY, width: 2 };
  p.circle(x, y - 7 * k, 6 * k, o);
  p.rect(x - 7 * k, y, 14 * k, 12 * k, { r: square ? 1 : 7 * k, ...o });
}

// Bars that really are as long as the number. The picture steps back ten times, again and again, until the biggest one fits.
function zoomBars(p, e, rows, { y0, step, head, foot }) {
  const full = 10 ** e;
  p.text(head, 300, 24, 26, { bold: true });
  rows.forEach(({ label, value, color }, i) => {
    const y = y0 + i * step, long = 540 * value / full;
    p.text(label, 30, y, 22, { align: "left" });
    p.line(30, y + 13, 30, y + 35, { color: GRAY, width: 2 });
    if (long < 3) p.rect(30, y + 16, 3, 16, { fill: color });
    else p.rect(30, y + 16, Math.min(long, 540), 16, { r: 3, fill: color });
    if (long > 540) p.path([[570, y + 11], [592, y + 24], [570, y + 37]], { fill: color });
  });
  p.text(foot, 300, 498, 22, { color: GRAY });
}

// ---------------------------------------------------------------- the pictures; each gets (p, value, t, l, u); u is 1 under a child's hand

function zeros(e, l) { // a width of 10^e metres written out: every zero is one step
  const group = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  if (e < -2) { const s = "0".repeat(Math.max(0, -e - 4)) + "1"; return e === -3 ? "1 mm" : `0${l(",", ".")}${s.replace(/\d{3}(?=\d)/g, "$& ")} mm`; }
  if (e < 0) return `${10 ** (e + 2)} cm`;
  if (e < 3) return `${10 ** e} m`;
  return `${group("1" + "0".repeat(e - 3))} km`;
}

const THINGS = [
  ["proton", "proton: środek atomu", "proton: centre of an atom", (p, d) => p.circle(0, 0, d / 2, { fill: PINK })],
  ["atom", "atom wodoru", "a hydrogen atom", (p, d) => { p.circle(0, 0, d / 2, { fill: tint(BLUE, 0.85), color: BLUE, width: 3, dash: [6, 8] }); p.circle(0, 0, 3, { fill: PINK }); }],
  ["dna", "nić DNA, nasz przepis", "a strand of DNA, our recipe", (p, d) => {
    const wave = s => Array.from({ length: 25 }, (_, i) => [s * d / 2 * Math.sin(i / 24 * 3 * Math.PI), -d / 2 + d * i / 24]);
    for (let i = 1; i < 12; i++) { const y = -d / 2 + d * i / 12, x = d / 2 * Math.sin(i / 12 * 3 * Math.PI); p.line(-x, y, x, y, { color: GREEN, width: Math.max(1, d / 60) }); }
    for (const [s, color] of [[1, BLUE], [-1, ORANGE]]) p.path(wave(s), { color, width: Math.max(1, d / 25) });
  }],
  ["hair", "włos w przekroju", "a hair, cut across", (p, d) => { p.circle(0, 0, d / 2, { fill: "#a9713f", color: "#6b4424", width: 3 }); p.circle(0, 0, d / 4, { color: "#6b4424", width: 2 }); }],
  ["child", "dziecko: około 1 metra", "a child: about 1 metre", (p, d, t) => p.blob(0, 0, d / 2.2, { t, feet: d > 40 })],
  ["earth", "Ziemia", "the Earth", (p, d, t) => { p.circle(0, 0, d / 2, { fill: BLUE }); for (const [x, y, rx, ry] of [[-0.2, -0.22, 0.2, 0.12], [0.22, 0.2, 0.16, 0.2]]) p.ellipse(x * d, y * d, rx * d, ry * d, { fill: GREEN }); if (d > 60) p.face(0, 0, d * 0.28, { t }); }],
  ["sun", "Słońce", "the Sun", (p, d, t) => { p.circle(0, 0, d / 2, { fill: YELLOW, color: ORANGE, width: 3 }); if (d > 60) p.face(0, 0, d * 0.28, { t }); }],
  ["orbit", "droga Neptuna wokół Słońca", "Neptune's path around the Sun", (p, d) => { p.circle(0, 0, d / 2, { color: BLUE, width: 3 }); p.circle(0, 0, 2, { fill: ORANGE }); p.circle(d / 2, 0, Math.max(2, d / 60), { fill: BLUE }); }],
  ["year", "rok podróży światła", "one year of light travel", (p, d) => { p.arrow(-d / 2, 0, d / 2, 0, { color: ORANGE, width: Math.max(2, Math.min(9, d / 30)) }); p.circle(-d / 2, 0, Math.max(3, d / 25), { fill: YELLOW }); }],
  ["galaxy", "nasza Galaktyka", "our Galaxy", (p, d) => { p.circle(0, 0, d / 10, { fill: tint(YELLOW, 0.4) }); for (let i = 0; i < 160; i++) { const r = d / 2 * (0.15 + 0.85 * i / 160), a = i * 0.045 + (i % 2) * Math.PI; p.circle(r * Math.cos(a), r * Math.sin(a) * 0.9, Math.max(1, d / 90) * (1 + (i % 3) / 2), { fill: BLUE }); } }],
];

const SHORT = { proton: ["proton", "proton"], atom: ["atom", "atom"], dna: ["nić DNA", "DNA"], hair: ["włos", "a hair"], child: ["dziecko", "a child"], earth: ["Ziemia", "the Earth"], sun: ["Słońce", "the Sun"], orbit: ["droga Neptuna", "Neptune's path"], year: ["rok światła", "a light year"] };

function powers(p, e, t, l) {
  const S = 360, Y = 272, inside = e > -14 && e < -10;
  p.clear(inside ? tint(BLUE, 0.92) : WHITE);
  const wide = name => S * SIZES[name] / 10 ** e, shown = THINGS.filter(([n]) => wide(n) >= 3 && wide(n) <= 470);
  p.c.save(); p.c.beginPath(); p.c.rect(0, 84, 600, 370); p.c.clip(); // a thing that is wider than the window is cut, not squeezed
  for (const [name, , , draw] of [...shown].reverse()) p.at(300, Y, {}, q => draw(q, wide(name), t));
  p.c.restore();
  const big = Math.floor(e + Math.log10(420 / S)); // the biggest frame that fits
  for (let k = big - 2; k <= big; k++) {
    const side = S * 10 ** (k - e), named = k === big; // the width above the picture belongs to the orange frame
    if (side >= 3 && side <= 420.5) p.rect(300 - side / 2, Y - side / 2, side, side, named ? { color: ORANGE, width: 6 } : { color: GRAY, width: 2 });
  }
  const now = [...shown].reverse().find(([n]) => wide(n) >= 12), tiny = THINGS.filter(([n]) => wide(n) < 12).at(-1);
  // between the things: how long a walk along the frame takes (1.4 m/s, the walking speed of the chart "speeds")
  const walk = [l("minuta", "a minute"), l("12 minut", "12 minutes"), l("2 godziny", "2 hours"), l("20 godzin", "20 hours"), l("8 dni bez przerwy", "8 days non-stop")][big - 2];
  let name = now ? l(now[1], now[2]) : "";
  if (inside && (!now || now[0] === "atom")) name = l("w atomie jest prawie pusto", "an atom is almost all empty");
  else if (walk) name = l(`pieszo wzdłuż ramki: ${walk}`, `walking along the frame: ${walk}`);
  else if (!now && tiny) {
    name = l(`${SHORT[tiny[0]][0]}: już tylko kropka`, `${SHORT[tiny[0]][1]}: just a dot now`);
    p.circle(300, Y, 5, { fill: ORANGE });
  }
  p.text(l("szerokość pomarańczowej ramki:", "width of the orange frame:"), 300, 22, 22, { color: GRAY });
  p.text(zeros(big, l), 300, 58, 30, { bold: true });
  p.text(l(`ramka ${big + 15} z 36`, `frame ${big + 15} of 36`), 300, 470, 22, { color: GRAY });
  p.text(name, 300, 502, 26, { bold: true });
}

function planets(p, metres, t, l) {
  p.clear("#f5f9ff");
  const X = m => 40 + 520 * m / 100, near = m => 40 + 520 * m / 6;
  const pl = ["Merkury", "Wenus", "Ziemia", "Mars", "Jowisz", "Saturn", "Uran", "Neptun"], en = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];
  const colors = [GRAY, ORANGE, BLUE, CLAY, "#a9713f", "#c99a2e", "#2f8f9d", BLUE];
  p.text(l("pierwsze 6 metrów z bliska", "the first 6 metres, close up"), 300, 24, 22, { color: GRAY });
  p.rect(20, 46, 560, 150, { r: 12, fill: WHITE, color: LINE });
  p.line(40, 120, 560, 120, { color: LINE, width: 3 });
  p.circle(near(0), 120, 16, { fill: YELLOW, color: ORANGE });
  // the dashed lines show which piece of the pitch is magnified
  p.line(20, 196, X(0), 340, { color: GRAY, width: 2, dash: [6, 6] }); p.line(580, 196, X(6), 340, { color: GRAY, width: 2, dash: [6, 6] });
  p.rect(28, 318, 544, 110, { r: 6, fill: tint(GREEN, 0.7), color: GREEN, width: 3 });
  p.line(300, 318, 300, 428, { color: WHITE, width: 3 }); p.circle(300, 373, 30, { color: WHITE, width: 3 });
  p.circle(X(0), 373, 8, { fill: YELLOW, color: ORANGE });
  p.text(l("Słońce", "Sun"), 30, 300, 22, { align: "left", color: shade(ORANGE, 0.3) });
  PLANETS.forEach((d, i) => {
    const m = d / PLANETS[7] * 100;
    if (metres + 0.01 < Math.floor(m)) return;
    const r = [5, 7, 7.5, 6, 15, 13, 10, 10][i];
    if (i < 4) {
      p.circle(near(m), 120, r + 3, { fill: colors[i] });
      p.text(l(pl[i], en[i]), near(m), 83, 22);
      p.text(`${number(l, m, 1)} m`, near(m), 160, 22, { color: GRAY });
    }
    if (i === 5) p.ellipse(X(m), 373, r * 1.8, r * 0.5, { color: colors[i], width: 3 });
    p.circle(X(m), 373, i < 4 ? 3 : r, { fill: colors[i] });
    if (i >= 4) {
      p.text(l(pl[i], en[i]), Math.min(X(m), 545), 344, 22);
      p.text(`${number(l, m)} m`, Math.min(X(m), 545), 408, 22);
    }
  });
  const x = X(metres);
  p.blob(clamp(x, 16, 584), 448, 13, { fill: PINK, t: metres / 4 });
  p.text(l(`idziesz: ${number(l, metres)} m`, `you walk: ${number(l, metres)} m`), clamp(x, 100, 500), 482, 22, { bold: true });
  p.text(l("Planety narysowane dużo większe, żeby było je widać.", "Planets are drawn much bigger, to be seen."), 300, 507, 22, { color: GRAY });
}

function earthDay(p, hour, t, l) {
  p.clear("#fff9ef");
  const cx = 440, cy = 292, R = 140, A = h => h / 24 * 2 * Math.PI - Math.PI / 2, at = (h, r = R) => [cx + r * Math.cos(A(h)), cy + r * Math.sin(A(h))];
  const when = age => 24 * (EARTH - age) / EARTH;
  p.circle(cx, cy, R, { fill: WHITE, color: INK, width: 4 });
  if (hour > 0) p.wedge(cx, cy, R, A(0), A(Math.min(hour, 23.999)), { fill: tint(BLUE, 0.75) });
  for (let h = 0; h < 24; h++) p.line(...at(h, R - (h % 6 ? 7 : 12)), ...at(h), { width: 2 });
  for (const [h, x, y] of [[0, 440, 178], [6, 549, 292], [12, 440, 404], [18, 330, 292]]) p.text(h, x, y, 22, { color: GRAY });
  p.line(cx, cy, ...at(hour, R - 20), { color: ORANGE, width: 7 });
  p.circle(cx, cy, 10, { fill: ORANGE });
  const rows = [
    [AGE.animals, "21:09", l("zwierzęta w morzu", "sea animals"), 268],
    [AGE.plants, "21:31", l("rośliny na lądzie", "plants on land"), 204],
    [AGE.dinos, "22:42", l("dinozaury", "dinosaurs"), 140],
    [AGE.people, "23:59:54", l("ludzie", "people"), 76],
  ];
  for (const [age, clock, name, y] of rows) {
    if (hour < when(age) - 0.001) continue;
    const [x, yy] = at(when(age));
    p.path([[228, y], [250, y], [x, yy]], { color: GRAY, width: 2 });
    p.circle(x, yy, 6, { fill: INK });
    p.text(clock, 220, y - 14, 24, { align: "right", bold: true });
    p.text(name, 220, y + 13, 22, { align: "right" });
  }
  if (hour >= when(AGE.life)) {
    const [x, y] = at(when(AGE.life));
    p.line(x, y, 500, 454, { color: GRAY, width: 2 });
    p.circle(x, y, 6, { fill: INK });
    p.text(l("05:30 pierwsze życie", "05:30 first life"), 440, 470, 22, { bold: true });
  }
  p.text("start: 00:00", 20, 350, 22, { align: "left", color: GRAY });
  p.text(l("powstaje Ziemia", "the Earth forms"), 20, 378, 22, { align: "left", color: GRAY });
  const h = Math.floor(hour), m = Math.floor((hour - h) * 60);
  p.text(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`, 20, 440, 52, { align: "left", bold: true, color: shade(ORANGE, 0.2) });
  p.text(l("cała historia Ziemi = 1 doba", "all of Earth's history = 1 day"), 300, 506, 22, { color: GRAY });
}

function world100(p, q, t, l, u) {
  q = Math.round(q);
  p.clear("#f4f7fb");
  const show = clamp((u * 5 - q) * 1.6) * 100, where = i => [36 + 30 * (i % 10), 84 + 39 * Math.floor(i / 10)];
  const heads = [l("Na których kontynentach?", "On which continents?"), l("Miasto czy wieś?", "Town or country?"), l("Kto ma internet?", "Who has the internet?"), l("Kto ma prąd?", "Who has electricity?"), l("Kto ma czystą wodę blisko?", "Who has clean water nearby?")];
  p.text(l("Świat jako 100 osób", "The world as 100 people"), 300, 22, 22, { color: GRAY });
  p.text(heads[q], 300, 52, 28, { bold: true });
  if (q === 0) {
    const names = [l("Azja", "Asia"), l("Afryka", "Africa"), l("Europa", "Europe"), l("Am. Północna", "North America"), l("Am. Południowa", "South America"), l("Oceania", "Oceania")];
    const colors = [BLUE, ORANGE, GREEN, PINK, CLAY, INK];
    let from = 0;
    CONTINENTS.forEach((n, g) => {
      for (let i = from; i < from + n && i < show; i++) person(p, ...where(i), colors[g], { square: g % 2 === 1 });
      if (show > from) {
        const y = [170, 315, 358, 394, 430, 470][g], [ax, ay] = where(from + Math.floor((n - 1) / 2));
        p.path([[g ? 322 : 322, ay], [350, y]], { color: colors[g], width: 3 });
        p.text(`${names[g]}: ${n}`, 358, y, 24, { align: "left", bold: true });
      }
      from += n;
    });
    return;
  }
  const n = OF100[q - 1], yes = [l("w mieście", "in towns"), l("ma internet", "are online"), l("ma prąd", "have power"), l("ma wodę", "have water")][q - 1];
  const no = [l("na wsi", "outside towns"), l("bez internetu", "are offline"), l("jeszcze bez", "not yet"), l("jeszcze bez", "not yet")][q - 1];
  const color = [BLUE, PINK, shade(ORANGE, 0.1), GREEN][q - 1];
  for (let i = 0; i < 100; i++) person(p, ...where(i), color, { full: i < n && i < show });
  person(p, 372, 150, color, { k: 1.6 });
  p.text(number(l, Math.min(n, Math.ceil(show))), 396, 150, 56, { align: "left", bold: true });
  p.text(yes, 360, 204, 26, { align: "left" });
  if (show >= n) {
    person(p, 372, 300, color, { full: false, k: 1.6 });
    p.text(number(l, 100 - n), 396, 300, 56, { align: "left", bold: true });
    p.text(no, 360, 354, 26, { align: "left" });
  }
  p.text(l(`dane z ${OF100_YEAR[q - 1]} roku`, `data for ${OF100_YEAR[q - 1]}`), 360, 440, 22, { align: "left", color: GRAY });
}

// one mark for one element, so that colour is never the only difference
function mark(p, x, y, i, r) {
  const color = [BLUE, INK, ORANGE, GREEN, GRAY, PINK][i], o = { fill: color };
  if (i === 0) p.circle(x, y, r, o);
  else if (i === 1) p.rect(x - r, y - r, 2 * r, 2 * r, o);
  else if (i === 2) p.path([[x, y - r * 1.1], [x + r * 1.1, y + r * 0.9], [x - r * 1.1, y + r * 0.9]], o);
  else if (i === 3) p.path([[x, y - r * 1.2], [x + r * 1.2, y], [x, y + r * 1.2], [x - r * 1.2, y]], o);
  else if (i === 5) p.circle(x, y, r * 0.75, { color, width: r * 0.5 });
  else p.circle(x, y, r * 0.35, o);
}

function elements(p, n, t, l) {
  const groups = [
    [20, l("człowiek", "a human"), BODY, [0, 1, 2, 3, 4], [l("tlen", "oxygen"), l("węgiel", "carbon"), l("wodór", "hydrogen"), l("azot", "nitrogen"), l("reszta", "others")]],
    [330, l("Wszechświat", "the Universe"), COSMOS, [2, 5, 4], [l("wodór", "hydrogen"), l("hel", "helium"), l("reszta", "others")]],
  ];
  p.text(l("Na każde 100 kilogramów:", "In every 100 kilograms:"), 300, 22, 22, { color: GRAY });
  for (const [x0, title, parts, marks, names] of groups) {
    p.text(title, x0 + 125, 56, 30, { bold: true });
    let i = 0;
    parts.forEach((part, g) => { for (let k = 0; k < part; k++, i++) if (i < n) mark(p, x0 + 12.5 + 25 * (i % 10), 92 + 25 * Math.floor(i / 10), marks[g], 9); });
    let from = 0;
    parts.forEach((part, g) => {
      const y = 356 + 33 * g;
      if (n > from) { mark(p, x0 + 16, y, marks[g], 10); p.text(`${names[g]}: ${part}`, x0 + 38, y, 24, { align: "left" }); }
      from += part;
    });
  }
}

const MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function universeYear(p, day, t, l) {
  p.clear(NIGHT);
  const X = d => 24 + 552 * d / 365, white = { color: WHITE };
  p.text(l("cała historia Wszechświata = 1 rok", "all of the Universe's history = 1 year"), 300, 22, 22, white);
  p.rect(24, 74, 552, 40, { r: 6, color: WHITE, width: 2 });
  if (day > 0) p.rect(24, 74, X(day) - 24, 40, { r: 6, fill: "#5b7bd0" });
  let start = 0;
  MONTHS.forEach((d, i) => {
    p.line(X(start), 74, X(start), 114, { color: WHITE, width: 2 });
    if (i % 2 === 0) p.text(l(["sty", "mar", "maj", "lip", "wrz", "lis"], ["Jan", "Mar", "May", "Jul", "Sep", "Nov"])[i / 2], X(start + d / 2), 56, 22, white);
    start += d;
  });
  const names = [l("Wielki Wybuch", "the Big Bang"), l("pierwsze gwiazdy", "first stars"), l("Słońce i Ziemia", "Sun and Earth"), l("życie na Ziemi", "life on Earth"),
    l("zwierzęta w morzu", "sea animals"), l("dinozaury", "dinosaurs"), l("ludzie", "people")];
  const dates = l(["1 stycznia", "6 stycznia", "2 września", "30 września", "17 grudnia", "25 grudnia", "31.12, 23:48"], ["1 January", "6 January", "2 September", "30 September", "17 December", "25 December", "31.12, 23:48"]);
  MOMENTS.forEach((age, i) => {
    const d = 365 * (UNIVERSE - age) / UNIVERSE;
    if (day < d - 0.01) return;
    p.path([[X(d), 116], [X(d) - 6, 132], [X(d) + 6, 132]], { fill: i === 6 ? PINK : YELLOW });
    const y = 166 + 47 * i;
    p.text(dates[i], 250, y, 24, { align: "right", bold: true, color: YELLOW });
    p.text(names[i], 274, y, 24, { align: "left", ...white });
    p.circle(262, y, 4, { fill: WHITE });
  });
}

function speeds(p, e, t, l) {
  const names = [l("Idziesz", "You walk"), l("Gepard", "Cheetah"), l("Dźwięk", "Sound"), l("Stacja kosmiczna", "Space station"), l("Ziemia wokół Słońca", "Earth around the Sun"), l("Światło", "Light")];
  const shown = ["5", "93", number(l, 1225), number(l, 29000), number(l, 107000), l("ponad miliard", "over a billion")];
  const times = Number((10 ** (Math.floor(e - 0.8))).toPrecision(1));
  zoomBars(p, e, SPEEDS.map((value, i) => ({ value, label: `${names[i]}: ${shown[i]} km/h`, color: [GREEN, ORANGE, PINK, BLUE, CLAY, shade(YELLOW, 0.2)][i] })), {
    y0: 72, step: 68, head: times > 1 ? l(`Patrzysz z daleka: ×${number(l, times)}`, `You step back: ×${number(l, times)}`) : l("Patrzysz z bliska", "You look closely"),
    foot: l("Długość paska to prędkość. Strzałka: nie mieści się.", "Bar length is speed. Arrow: too long to fit."),
  });
}

function temperatures(p, e, t, l) {
  const names = [l("Kosmos", "Deep space"), l("Pluton", "Pluto"), "Mars", l("Ziemia", "Earth"), l("Wenus", "Venus"), l("Powierzchnia Słońca", "Surface of the Sun"), l("Środek Słońca", "Middle of the Sun")];
  const shown = ["-270", "-225", "-65", "15", "464", number(l, 5500), l("15 milionów", "15 million")];
  const edge = 10 ** e - 273, round = edge < 1000 ? Math.round(edge) : Number(edge.toPrecision(2));
  zoomBars(p, e, HEAT.map((c, i) => ({ value: c + 273, label: `${names[i]}: ${shown[i]} °C`, color: [BLUE, BLUE, PINK, GREEN, ORANGE, shade(ORANGE, 0.2), CLAY][i] })), {
    y0: 60, step: 60, head: l(`Cały pasek: do ${number(l, round)} °C`, `Full bar: up to ${number(l, round)} °C`),
    foot: l("Paski zaczynają się od -273 °C. Zimniej się nie da.", "Bars start at -273 °C. Nothing is colder."),
  });
}

const starColour = bv => bv < 0 ? "#8fb4ff" : bv < 40 ? "#e4edff" : bv < 80 ? "#ffe680" : bv < 130 ? "#ffab47" : "#ff6a4d";
function stars(p, n, t, l) {
  p.clear(NIGHT);
  const X = bv => 150 + 430 * (bv + 40) / 240, Y = m => 60 + 380 * (m + 80) / 240; // m = magnitude x 10
  const Yl = L => Y(10 * (4.83 - 2.5 * Math.log10(L)));
  for (const [L, text] of [[10000, "10 000 ×"], [100, "100 ×"], [1, l("1 Słońce", "1 Sun")], [0.01, l("100 × mniej", "100 × less")]]) {
    p.line(150, Yl(L), 590, Yl(L), { color: "#3b4670", width: 2 });
    p.text(text, 142, Yl(L), 22, { align: "right", color: "#c9d3ff" });
  }
  p.text(l("jasność gwiazdy", "how bright a star is"), 16, 24, 22, { align: "left", color: WHITE });
  for (let i = 0; i < Math.min(n, STARS.length); i++) { const [bv, m] = STARS[i]; p.circle(X(bv), Y(m), 3.5, { fill: starColour(bv) }); }
  const names = { Sun: l("Słońce", "Sun"), Sirius: l("Syriusz", "Sirius"), Vega: l("Wega", "Vega"), Betelgeuse: l("Betelgeza", "Betelgeuse"), Rigel: "Rigel", Proxima: "Proxima", Polaris: l("Polarna", "Polaris") };
  const places = { Sun: [430, 395], Sirius: [175, 315], Vega: [175, 255], Betelgeuse: [515, 24], Rigel: [320, 28], Proxima: [455, 450], Polaris: [380, 92] };
  Object.entries(NAMED).forEach(([key, [bv, m]], i) => {
    if (n < (i ? i * 55 : 0)) return;
    const [tx, ty] = places[key], x = X(bv), y = Y(m);
    p.line(tx, ty, x, y, { color: WHITE, width: 1.5 });
    p.circle(x, y, 8, { fill: starColour(bv), color: WHITE, width: 2 });
    p.text(names[key], tx, ty, 22, { color: WHITE, bold: true, halo: NIGHT });
    if (key === "Sun") p.face(x, y, 12, { t });
  });
  p.text(l("niebieskie: gorące", "blue: hot"), 16, 500, 22, { align: "left", color: "#8fb4ff" });
  p.text(l("czerwone: chłodniejsze", "red: cooler"), 590, 500, 22, { align: "right", color: "#ff8f78" });
}

function exoplanets(p, year, t, l) {
  p.clear("#f7f5ff");
  const X = y => 30 + 15.6 * (y - 1992), H = n => 300 * n / 1503;
  let total = 0;
  for (const [y, n] of Object.entries(FOUND)) if (+y <= year) {
    total += n;
    p.rect(X(+y), 450 - Math.max(2, H(n)), 12, Math.max(2, H(n)), { fill: +y % 2 ? BLUE : shade(BLUE, 0.3) });
  }
  p.line(24, 452, 580, 452);
  for (const y of [1992, 2000, 2010, 2020]) p.text(y, X(y) + 6, 476, 22);
  p.text(l(`do roku ${Math.round(year)} znamy`, `by ${Math.round(year)} we know`), 30, 40, 26, { align: "left" });
  p.text(number(l, total), 30, 90, 60, { align: "left", bold: true, color: BLUE });
  p.text(l("planet przy innych gwiazdach", "planets around other stars"), 30, 138, 24, { align: "left" });
  for (const [y, x, h] of [[2014, 300, 262], [2016, 318, 182]]) if (year >= y) {
    p.line(x + 60, h, X(y), 458 - H(FOUND[y]), { color: GRAY, width: 2 });
    p.text(`${y}: ${number(l, FOUND[y])}`, x, h, 22, { halo: "#f7f5ff" });
  }
  p.text(l("słupek: ile znaleziono w jednym roku", "one bar: how many were found that year"), 300, 506, 22, { color: GRAY });
}

const readAt = year => { // straight lines between the measured years
  const i = Math.max(1, READ.findIndex(([y]) => y >= year)), [[a, va], [b, vb]] = [READ[i - 1], READ[i]];
  return Math.round(lerp(va, vb, clamp((year - a) / (b - a))));
};
function reading(p, year, t, l) {
  p.clear("#fffaf0");
  const n = readAt(year);
  for (let i = 0; i < 100; i++) {
    const x = 36 + 30 * (i % 10), y = 40 + 34 * Math.floor(i / 10), reads = i < n;
    person(p, x, y, GREEN, { full: reads });
    if (reads) p.path([[x - 11, y + 3], [x, y + 8], [x + 11, y + 3], [x + 11, y + 13], [x, y + 17], [x - 11, y + 13]], { fill: YELLOW, color: INK, width: 1.5 });
  }
  p.text(String(Math.round(year)), 460, 70, 60, { bold: true });
  p.text(number(l, n), 460, 170, 80, { bold: true, color: GREEN });
  p.text(l("na 100 osób", "out of 100"), 460, 228, 26);
  p.text(l("umie czytać", "can read"), 460, 262, 26);
  p.text(l("liczymy od 15 lat", "age 15 and up"), 460, 320, 22, { color: GRAY });
  const X = y => 60 + 500 * (y - 1820) / 204, Y = v => 488 - v * 1.05;
  p.line(60, 488, 560, 488, { color: GRAY, width: 2 });
  p.line(60, Y(100), 560, Y(100), { color: LINE, width: 2, dash: [6, 6] });
  p.text("100", 52, Y(100), 22, { align: "right", color: GRAY });
  p.text("0", 52, 488, 22, { align: "right", color: GRAY });
  p.path([...READ.filter(([y]) => y < year), [year, readAt(year)]].map(([y, v]) => [X(y), Y(v)]), { color: GREEN, width: 5 });
  p.circle(X(year), Y(n), 8, { fill: GREEN, color: INK, width: 2 });
  p.text("1820", 90, 506, 22, { color: GRAY });
  p.text("2024", 535, 506, 22, { color: GRAY });
}

function water(p, step, t, l) {
  p.clear("#f3faff");
  const tile = (x, y, i) => p.rect(x + 8.2 * (i % 40), y + 8.2 * Math.floor(i / 40), 6.6, 6.6, { fill: step >= 0.5 && i % 40 === 39 ? ORANGE : BLUE });
  p.text(l("cała woda na Ziemi", "all the water on Earth"), 180, 24, 24, { bold: true });
  for (let i = 0; i < 1000; i++) tile(20, 50, i);
  p.text(l("słona:", "salty:"), 368, 100, 26, { align: "left" });
  p.text(l("975 z 1000", "975 of 1000"), 368, 134, 30, { align: "left", bold: true, color: BLUE });
  if (step < 0.5) return;
  p.text(l("słodka:", "fresh:"), 368, 196, 26, { align: "left" });
  p.text(l("25 z 1000", "25 of 1000"), 368, 230, 30, { align: "left", bold: true, color: shade(ORANGE, 0.25) });
  const grow = clamp(step - 1);
  if (grow <= 0) return;
  p.line(340, 50, 40, 294, { color: ORANGE, width: 2, dash: [7, 7] }); p.line(346, 255, 270, 294, { color: ORANGE, width: 2, dash: [7, 7] });
  const kinds = [[ICE, "#9fd8ef", l("lód", "ice"), ICE], [GROUND, CLAY, l("pod ziemią", "under ground"), GROUND], [SURFACE, GREEN, l("na wierzchu", "on top"), SURFACE]];
  for (let i = 0, g = 0, used = 0; i < 100 * grow; i++) {
    while (i >= used + kinds[g][0]) used += kinds[g++][0];
    const x = 40 + 23 * (i % 10), y = 294 + 19 * Math.floor(i / 10);
    if (g === 0) p.rect(x, y, 19, 16, { r: 3, fill: kinds[0][1] }), p.line(x + 4, y + 4, x + 15, y + 12, { color: WHITE, width: 2 });
    else if (g === 1) p.rect(x, y, 19, 16, { fill: kinds[1][1] }), p.circle(x + 9.5, y + 8, 3, { fill: WHITE });
    else p.circle(x + 9.5, y + 8, 10, { fill: kinds[2][1] });
  }
  p.text(l("Słodka woda, 100 części:", "Fresh water, 100 parts:"), 296, 298, 22, { align: "left", color: GRAY });
  kinds.forEach(([n, color, name], i) => {
    const y = 344 + 58 * i;
    p.rect(296, y - 12, 24, 24, { r: i === 2 ? 12 : 3, fill: color });
    p.text(`${name}: ${n}`, 332, y, 26, { align: "left" });
  });
  p.text(l("rzeki i jeziora to tylko okruch", "rivers and lakes are just a crumb"), 300, 504, 22, { color: GRAY });
}

const WAVES = [
  ["radio", "radio", "dłuższa niż dłoń", "longer than your hand", "niesie audycje radiowe", "carries radio shows"],
  ["mikrofale", "microwaves", "od ziarnka maku do dłoni", "from a poppy seed to a hand", "grzeją zupę w kuchence", "warm soup in the oven"],
  ["podczerwień", "infrared", "cieńsza niż milimetr", "thinner than a millimetre", "czujesz ją jako ciepło", "you feel it as warmth"],
  ["widzialne", "visible", "ponad 100 razy cieńsza niż włos", "over 100 times thinner than hair", "tym widzą twoje oczy", "your eyes see with this"],
  ["nadfiolet", "ultraviolet", "jeszcze krótsza niż światło", "even shorter than light", "widzą go pszczoły", "bees can see it"],
  ["rentgen", "X-rays", "mała jak atomy", "as small as atoms", "pokazuje kości na zdjęciu", "shows bones in a picture"],
  ["gamma", "gamma", "mniejsza niż atom", "smaller than an atom", "przylatuje z dalekiego kosmosu", "arrives from far space"],
];
function waves(p, band, t, l) {
  band = Math.round(band);
  const X = m => 20 + 560 * (2 - Math.log10(m)) / 15, colors = ["#dbe6fa", "#c4d6f7", "#f8d9c0", PINK, "#d6c2f0", "#c9e6dd", "#e9e9ee"];
  p.clear(WHITE);
  const w = WAVES[band], long = [300, 150, 80, 46, 32, 22, 14][band];
  p.text(l(w[0], w[1]), 300, 26, 34, { bold: true });
  p.path(Array.from({ length: 281 }, (_, i) => [20 + 2 * i, 104 + 38 * Math.sin(2 * Math.PI * (2 * i - 40 * t) / long)]), { color: INK, width: 5 });
  p.text(l(`fala: ${w[2]}`, `wave: ${w[3]}`), 300, 172, 26);
  p.text(l(w[4], w[5]), 300, 208, 26);
  for (let i = 0; i < 7; i++) {
    const a = X(EDGES[i]), b = X(EDGES[i + 1]);
    p.rect(a, 300, b - a, 56, { fill: colors[i], color: i === band ? INK : GRAY, width: i === band ? 5 : 1 });
  }
  const mid = i => (X(EDGES[i]) + X(EDGES[i + 1])) / 2;
  for (const [i, x, y] of [[0, mid(0), 276], [1, mid(1), 246], [2, mid(2), 276], [4, mid(4) + 12, 246], [5, mid(5), 276], [6, mid(6), 246]]) {
    p.line(x, y + 14, mid(i), 300, { color: GRAY, width: 2 });
    p.text(l(WAVES[i][0], WAVES[i][1]), x, y, 22, { bold: i === band });
  }
  p.path([[mid(band), 358], [mid(band) - 10, 374], [mid(band) + 10, 374]], { fill: INK });
  for (let m = 2; m >= -13; m--) p.line(X(10 ** m), 356, X(10 ** m), 366, { color: GRAY, width: 2 });
  p.arrow(mid(3), 420, mid(3), 362, { color: PINK, width: 5 });
  p.text(l("tylko to widzą twoje oczy", "your eyes see only this"), mid(3), 440, 26, { bold: true, color: PINK });
  p.text(l("Każda kreska: fala 10 razy krótsza.", "Each tick: a wave 10 times shorter."), 300, 484, 22, { color: GRAY });
}

const EARS = [["człowiek", "human", BLUE], ["pies", "dog", ORANGE], ["kot", "cat", PINK], ["mysz", "mouse", GRAY], ["nietoperz", "bat", CLAY]];
function note(p, x, y) { p.ellipse(x, y + 10, 8, 6, { fill: INK }); p.path([[x + 7, y + 9], [x + 7, y - 16], [x + 18, y - 9]], { color: INK, width: 3 }); }
function hearing(p, khz, t, l) {
  p.clear("#f8f6ff");
  const X = k => 140 + 380 * k / 110;
  p.text(l(`pisk: ${number(l, khz)} tys. drgań na sekundę`, `beep: ${number(l, khz)} thousand shakes a second`), 300, 24, 24, { bold: true });
  HEAR.forEach(([low, high], i) => {
    const y = 88 + 74 * i, [pl, en, color] = EARS[i], hears = khz * 1000 >= low && khz * 1000 <= high;
    p.rect(X(low / 1000), y - 13, X(high / 1000) - X(low / 1000), 26, { r: 4, fill: tint(color, hears ? 0 : 0.5) });
    p.text(l(pl, en), 132, y - 20, 22, { align: "right", bold: hears });
    p.text(number(l, high / 1000), X(high / 1000) + 8, y, 22, { align: "left" });
    p.circle(70, y + 14, 22, { fill: tint(color, 0.65), color, width: 3 });
    p.face(70, y + 14, 20, { t, mood: hears ? "wow" : "sleepy" });
    if (hears) note(p, 575, y - 4);
  });
  for (let k = 0; k <= 100; k += 20) { p.line(X(k), 428, X(k), 438, { color: GRAY, width: 2 }); p.text(k, X(k), 458, 22, { color: GRAY }); }
  p.line(140, 428, X(110), 428, { color: GRAY, width: 2 });
  p.line(X(khz), 52, X(khz), 428, { color: INK, width: 3, dash: [9, 7] });
  p.text(l("tysiące drgań na sekundę: im dalej, tym wyżej", "thousand shakes a second: further is higher"), 300, 498, 22, { color: GRAY });
}

// ---------------------------------------------------------------- the fourteen charts

const PD = "public domain (US government work)", FACTS = "facts only; the page is protected by copyright";
const src = (name, url, licence, asOf) => ({ name, url, licence, asOf });
const txt = (name, see, wow, think) => ({ name, see, wow, think });
// story(u): what the slider would show at the share u of the story; story(1) is where the slider stays
function chart(id, draw, [min, max, step, plS, enS], story, source, pl, en) {
  return { id, draw, story, slider: { min, max, step, value: story(1), pl: plS, en: enS }, source, pl: txt(...pl), en: txt(...en) };
}
const linear = (a, b) => u => u >= 1 ? b : a + (b - a) * u;

export const CHARTS = [
  chart("scale", powers, [-14, 21, 1, "Przybliż i oddal", "Zoom in and out"], linear(-14, 21),
    src("NIST, nano.gov, NASA", "https://physics.nist.gov/cgi-bin/cuu/Value?rp", PD, "2027-01-02"),
    ["Od atomu do Galaktyki: każdy krok to razy 10", "Patrzysz z coraz większej odległości. Każda ramka jest 10 razy większa.", "Gdyby atom był boiskiem, jądro byłoby ziarenkiem piasku.", "Co jest 10 razy większe od ciebie?"],
    ["From atom to Galaxy: each step is times 10", "You step further back. Each frame is 10 times bigger.", "If an atom were a pitch, its nucleus is sand.", "What is 10 times bigger than you?"]),
  chart("planets", planets, [0, 100, 1, "Idź od Słońca", "Walk from the Sun"], linear(0, 100),
    src("NASA planetary fact sheet", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/", PD, "2026-11-13"),
    ["Planety są maleńkie, a między nimi jest pusto", "Słońce stoi na linii, Neptun 100 metrów dalej.", "Słońce byłoby jak winogrono, a Ziemia jak ziarenko soli.", "Dlaczego rysunki w książkach ściskają planety razem?"],
    ["Planets are tiny, with lots of empty space between", "The Sun is on the line, Neptune 100 metres away.", "The Sun would be a grape, Earth a salt grain.", "Why do books squeeze the planets close together?"]),
  chart("earthday", earthDay, [0, 24, 0.25, "Która godzina?", "What time is it?"], linear(0, 24),
    src("USGS, NPS, NHM, Smithsonian, Knoll 2015", "https://pubs.usgs.gov/gip/geotime/age.html", `${PD}; NHM, Smithsonian, Knoll: ${FACTS}`, "2027-01-02"),
    ["Ludzie przyszli tuż przed północą", "Cała historia Ziemi jest ściśnięta w jedną dobę.", "Ludzie pojawiają się 6 sekund przed północą.", "Co robisz przez 6 sekund?"],
    ["People arrived just before midnight", "All of Earth's history is squeezed into one day.", "People appear 6 seconds before midnight.", "What can you do in 6 seconds?"]),
  chart("world100", world100, [0, 4, 1, "Wybierz pytanie", "Pick a question"], u => Math.min(4, Math.floor(u * 5)),
    src("Our World in Data (UN, ITU, World Bank, WHO, UNICEF)", "https://ourworldindata.org/grapher/population.csv", "CC BY 4.0", "2025"),
    ["Na 100 osób aż 59 mieszka w Azji", "Każdy ludzik to jedna setna wszystkich ludzi.", "92 osoby na 100 mają w domu prąd.", "Kogo chcesz poznać z tej setki?"],
    ["59 of every 100 people live in Asia", "Each figure is one hundredth of all people.", "92 people in 100 have electricity at home.", "Who in this hundred would you like to meet?"]),
  chart("elements", elements, [0, 100, 1, "Dokładaj kafelki", "Add the tiles"], u => Math.round(100 * clamp(u)),
    src("OpenStax (body), Chandra X-ray Center (universe)", "https://openstax.org/books/anatomy-and-physiology-2e/pages/2-1-elements-and-atoms-the-building-blocks-of-matter", "OpenStax CC BY-NC-SA 4.0 (numbers only); NASA/CXC with credit", "2027-01-02"),
    ["Ty to głównie tlen, Wszechświat to głównie wodór", "Każdy kafelek to 1 kilogram na 100.", "Ważysz 30 kilogramów? Około 20 z nich to tlen.", "Skąd w tobie tyle tlenu? Może z wody?"],
    ["You are mostly oxygen, the Universe mostly hydrogen", "Each tile is 1 kilogram in 100.", "Do you weigh 30 kilograms? About 20 are oxygen.", "Why so much oxygen in you? Maybe water?"]),
  chart("universeyear", universeYear, [0, 365, 1, "Dzień roku", "Day of the year"], linear(0, 365),
    src("NASA, USGS, NPS, NHM, Smithsonian", "https://science.nasa.gov/universe/overview/", `${PD}; NHM, Smithsonian: ${FACTS}`, "2027-01-02"),
    ["Wszechświat długo czekał na ludzi", "13,8 miliarda lat mieści się tu w jednym roku.", "Ludzie pojawiają się 31 grudnia, 11 minut przed północą.", "Co się stanie w następnej minucie tego kalendarza?"],
    ["The Universe waited a long time for people", "13.8 billion years fit here into one year.", "People appear on 31 December, 11 minutes before midnight.", "What will the next minute of this calendar bring?"]),
  chart("speeds", speeds, [0.8, 9.1, 0.1, "Oddal widok", "Step back"], linear(0.8, 9.1),
    src("NIST, NASA, Wilson et al. 2013, Bohannon 2011", "https://physics.nist.gov/cgi-bin/cuu/Value?c", `${PD}; papers: facts only`, "2027-01-02"),
    ["Światło zostawia wszystkich daleko w tyle", "Oddalamy się, aż pasek światła się zmieści.", "W 1 sekundę światło okrąża Ziemię ponad 7 razy.", "Czym najszybciej wyślesz wiadomość do kolegi?"],
    ["Light leaves everyone far behind", "We step back until the bar of light fits.", "In 1 second light circles the Earth over 7 times.", "What is the fastest way to message a friend?"]),
  chart("temperatures", temperatures, [0.6, 7.25, 0.05, "Oddal termometr", "Zoom the thermometer out"], linear(0.6, 7.25),
    src("NASA fact sheets and WMAP", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/", PD, "2027-01-02"),
    ["Wnętrze Słońca jest niewyobrażalnie gorące", "Paski rosną od najzimniejszej możliwej temperatury.", "Środek Słońca ma ponad 15 milionów stopni.", "Dlaczego na Wenus jest cieplej niż na Ziemi?"],
    ["The middle of the Sun is unimaginably hot", "The bars grow from the coldest possible temperature.", "The middle of the Sun is over 15 million degrees.", "Why is Venus warmer than the Earth?"]),
  chart("stars", stars, [0, STARS.length, 1, "Ile gwiazd pokazać", "How many stars to show"], u => Math.round(STARS.length * clamp(u)),
    src("ESA Hipparcos Catalogue, via NASA HEASARC", "https://heasarc.gsfc.nasa.gov/W3Browse/all/hipparcos.html", "free to use with credit to ESA", "1997"),
    ["Kolor gwiazdy mówi, jak jest gorąca", "Wyżej świecą mocniej, z lewej są gorętsze.", "Rigel świeci mocniej niż 30 tysięcy Słońc.", "Gdzie na tym obrazku jest nasze Słońce?"],
    ["The colour of a star tells how hot", "Higher stars shine more, left ones are hotter.", "Rigel shines more than 30 thousand Suns.", "Where is our Sun in this picture?"]),
  chart("exoplanets", exoplanets, [1992, 2026, 1, "Rok", "Year"], u => Math.round(1992 + 34 * clamp(u)),
    src("NASA Exoplanet Archive", "https://exoplanetarchive.ipac.caltech.edu/", "public; credit the archive", "2027-01-02"),
    ["Dawniej nie znaliśmy takich planet, teraz tysiące", "Każdy słupek to planety znalezione w jednym roku.", "Do 2026 roku znaleziono ponad 6000 takich planet.", "Czy na którejś z nich ktoś patrzy na nas?"],
    ["We once knew none, now we know thousands", "Each bar shows planets found in one year.", "By 2026 over 6000 such planets were found.", "Is someone on one of them looking at us?"]),
  chart("reading", reading, [1820, 2024, 1, "Rok", "Year"], u => Math.round(1820 + 204 * clamp(u)),
    src("Our World in Data, UNESCO and others", "https://ourworldindata.org/grapher/literate-and-illiterate-world-population", "CC BY 4.0", "2024"),
    ["Czytać umie teraz prawie każdy", "Ludzik z otwartą książką umie czytać.", "W 1820 roku czytało tylko 12 osób na 100.", "Kto nauczył czytać twoich dziadków?"],
    ["Almost everyone can read now", "A figure with an open book can read.", "In 1820 only 12 people in 100 could read.", "Who taught your grandparents to read?"]),
  chart("water", water, [0, 2, 0.05, "Zajrzyj do wody", "Look into the water"], linear(0, 2),
    src("USGS Water Science School (Shiklomanov 1993)", "https://www.usgs.gov/special-topics/water-science-school/science/where-earths-water", PD, "2027-01-02"),
    ["Słodkiej wody jest na Ziemi bardzo mało", "Każda kratka u góry to tysięczna część wody.", "Gdyby cała woda była w wannie, rzeki to kilka kropel.", "Gdzie schowała się reszta słodkiej wody?"],
    ["There is very little fresh water on Earth", "Each top square is a thousandth of all water.", "If all water filled a bathtub, rivers are a few drops.", "Where is the rest of the fresh water hiding?"]),
  chart("waves", waves, [0, 6, 1, "Długość fali", "Wavelength"], u => Math.min(6, Math.floor(u * 7)),
    src("NASA Imagine the Universe", "https://imagine.gsfc.nasa.gov/science/toolbox/spectrum_chart.html", PD, "2027-01-02"),
    ["Twoje oczy widzą tylko cieniutki paseczek światła", "Od lewej do prawej fale są coraz krótsze.", "Na pasku z 15 kroków oczy widzą mniej niż jeden.", "Co byś zobaczył, mając oczy na radio?"],
    ["Your eyes see only a very thin slice", "From left to right the waves get shorter.", "Of 15 steps, your eyes see less than one.", "What would radio eyes show you?"]),
  chart("hearing", hearing, [1, 110, 1, "Jak wysoki pisk", "How high is the beep"], u => Math.round(1 + 109 * clamp(u)),
    src("Louisiana State University (G. M. Strain), after Fay 1988", "https://web.archive.org/web/2023/https://www.lsu.edu/deafness/HearingRange.html", FACTS, "2027-01-02"),
    ["Zwierzęta słyszą to, czego my nie słyszymy", "Pasek pokazuje, jakie dźwięki kto słyszy.", "Mysz słyszy dźwięki prawie 4 razy wyższe niż ty.", "Po co nietoperzowi takie wysokie dźwięki?"],
    ["Animals hear what we cannot hear", "Each bar shows which sounds someone can hear.", "A mouse hears sounds almost 4 times higher than you.", "Why would a bat need such high sounds?"]),
];

export function drawChart(p, t, id, v, lang) {
  const c = CHARTS.find(x => x.id === id);
  if (!c) return;
  const held = Number.isFinite(v), u = held ? 1 : clamp(t / STORY), l = (pl, en) => lang === "pl" ? pl : en;
  p.clear();
  c.draw(p, clamp(held ? v : c.story(u), c.slider.min, c.slider.max), t, l, u);
}
