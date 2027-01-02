// "Sky and Earth": the physics, the words and the pictures.   node tests/test_sky.mjs
import assert from "node:assert/strict";
import * as s from "../site/knobs/sky.js";
import { checkCards } from "./cards.mjs";

const near = (got, want, off, what) => assert.ok(Math.abs(got - want) <= off, `${what}: ${got}, not ${want}`);

// the Sun above Poland
near(s.noon(172), 61.4, 0.1, "the June noon");
near(s.noon(355), 14.6, 0.1, "the December noon");
near(s.daylight(172) + s.daylight(354.6), 24, 0.05, "the longest and the shortest day make 24 hours");
near(s.daylight(172, 0), 12, 1e-9, "at the equator every day has 12 hours");
assert.equal(s.daylight(172, 80), 24, "the polar day");
{ // the length of the day a second way: count the minutes when the Sun is above the horizon
  const r = a => a * Math.PI / 180, d = s.declination(130);
  let up = 0;
  for (let m = 0; m < 1440; m++) if (Math.sin(r(52)) * Math.sin(r(d)) + Math.cos(r(52)) * Math.cos(r(d)) * Math.cos(r(m / 4)) > 0) up++;
  near(s.daylight(130), up / 60, 0.05, "the day of 10 May");
}

// the Moon
near(s.lit(0), 0, 1e-12, "new moon"); near(s.lit(90), 0.5, 1e-12, "the first quarter"); near(s.lit(180), 1, 1e-12, "full moon");
near(s.tide(384.4), 0.535, 0.002, "the tide of an ocean without shores");
near(s.tide(192.2), 8 * s.tide(384.4), 1e-9, "twice as near, eight times higher");
{ // the height of the bulges a second way: the work of the tidal pull from the side to the top, divided by g
  const G = 6.6743e-11, R = 6.371e6, d = 3.844e8, M = 5.972e24, m = 0.0123 * M;
  near(1.5 * G * m * R ** 2 / d ** 3 / (G * M / R ** 2), s.tide(384.4), 1e-6, "work and height");
}

// the thrown ball
near(s.circle(), 7.67, 0.01, "the speed of the space station");
near(s.orbit(s.circle()).time / 60, 92.4, 0.2, "minutes for one turn");
near(s.escape(), Math.SQRT2 * s.circle(), 1e-12, "escape");
for (const v of [4, 6, 7.4, 7.7, 9, 10.5, 11.5]) { // step by step with plain Newton
  const f = s.flight(v), dt = 0.5;
  let [x, y, vx, vy] = [0, s.START, v, 0], time = 0;
  const end = f.points[Math.floor(f.points.length * 0.6)];
  for (; time + dt <= end[2]; time += dt) { const k = -s.GM / Math.hypot(x, y) ** 3; vx += k * x * dt; vy += k * y * dt; x += vx * dt; y += vy * dt; }
  near(Math.hypot(x, y) / end[1], 1, 0.01, `the distance at v=${v}`);
  assert.equal(f.lands, s.orbit(v).low < s.EARTH_R, `does it land at v=${v}`);
}

// light in the air
near(s.airMass(90), 1, 0.001, "straight up"); near(s.airMass(0), 38, 0.2, "at the horizon");
near(s.airDepth(0.45) / s.airDepth(0.65), (0.65 / 0.45) ** 4, 0.15, "one over the fourth power");
for (let h = 0; h <= 90; h += 5) assert.ok(s.through(0.45, h) < s.through(0.55, h) && s.through(0.55, h) < s.through(0.65, h), `red wins at ${h}`);
near(s.storm(3), 1029, 1e-9, "three seconds are about a kilometre");

checkCards(s, s.drawSky, ["season", "moon", "tide", "orbit", "blue", "thunder"]);
console.log(`ok   sky: ${s.CARDS.length} cards`);
