// "Motion, forces and heat": the physics, the words and the pictures.   node tests/test_motion.mjs
import assert from "node:assert/strict";
import { Pen } from "../site/kit.js";
import { checkCards } from "./cards.mjs";
import * as m from "../site/knobs/motion.js";

const near = (got, want, off, what) => assert.ok(Math.abs(got - want) <= off, `${what}: ${got}, not ${want}`);

// known values
near(m.fall(m.EARTH, 1).h, 4.905, 1e-9, "a fall of one second on the Earth");
near(m.fall(m.MOON, 1).v, 1.62, 1e-9, "the speed after one second on the Moon");
near(m.toss(10, 45).far, 10.19, 0.01, "a throw at 45 degrees");
near(m.toss(10, 30).far, m.toss(10, 60).far, 1e-9, "30 and 60 degrees fly equally far");
for (let a = 15; a <= 75; a++) assert.ok(m.toss(9, a).far <= m.toss(9, 45).far + 1e-9, `${a} degrees`);
near(m.slide(2, 0.05).far, 4.077, 0.001, "sliding on ice");
near(m.slide(2, 0.5).far, m.slide(2, 0.05).far / 10, 1e-9, "ten times rougher, ten times shorter");
near(m.boost(1, 5), 1, 1e-9, "one throw of 5 kg");
{ // the momentum of the rocket and of everything thrown stays zero
  let ship = 0, thrown = 0;
  for (let k = 1; k <= 7; k++) { const V = m.boost(k, 10); thrown += (V - m.JET) * 10; ship = (m.SHIP - 10 * k) * V; near(ship + thrown, 0, 1e-9, `momentum after ${k}`); }
}
assert.equal(m.turn(60, 1, 30, 2), 0, "twice as far, half the mass: balance");
near(m.period(1), 2.006, 0.001, "a pendulum of one metre");
near(m.period(4), 2 * m.period(1), 1e-9, "four times longer, twice slower");

// the coaster keeps its energy: what was height is motion
for (const h of [2, 5, 8]) {
  near(m.ride(h, 0).z, h, 1e-9, "it starts at the height h");
  const { way } = m.ride(h, 0);
  near(m.ride(h, way).z, h, 0.01, "it climbs to the same height on the other side");
  near(m.ride(h, 2 * way).x, -6, 0.01, "and comes back");
  for (let t = 0; t < 2 * way; t += way / 37) {
    const c = m.ride(h, t);
    near(m.EARTH * c.z + c.v ** 2 / 2, m.EARTH * h, 1e-9, `energy, h=${h}, t=${t}`);
    assert.ok(c.z >= 0 && c.z <= h + 1e-9);
  }
}
near(m.cube(0.6, 7.9).z, 1.6 - 0.6, 0.01, "a floating cube: 0.6 of it under water");
near(m.cube(0.1, 7.9).wet, m.under(0.1), 0.01, "a light cube");
near(m.cube(1.5, 7.9).z, 0, 1e-9, "a heavy cube lies on the bottom");
near(m.lift(1), 9810, 1e-9, "one cubic metre of water");
assert.deepEqual(m.press(100, 4, 0.8), { force: 400, rise: 0.2 });
near(m.press(100, 7, 0.8).force * m.press(100, 7, 0.8).rise, 100 * 0.8, 1e-9, "the press gives no free work");
near(m.warming(0.2) * 0.2 * m.HEAT_OF_WATER, m.POWER, 1e-9, "the radiator gives back what the boiler gave");
assert.ok(m.RETURN + m.warming(0.05) < 100, "the water never boils");
near(m.molecules(20), 511, 1, "nitrogen at 20 degrees");
assert.ok(m.swingSize(1) > 5 * m.swingSize(0.5) && m.swingSize(1) > 5 * m.swingSize(1.5), "pushing in rhythm wins");
{
  let most = 0;
  for (let t = 40; t < 43; t += 0.05) most = Math.max(most, Math.abs(m.swing(1, t)));
  near(most, m.swingSize(1), 0.02, "the swing reaches the counted size");
}

checkCards(m, m.drawMotion, ["fall", "throw", "push", "rocket", "lever", "pendulum", "coaster", "float", "press", "boiler", "gas", "resonance"]);
assert.throws(() => m.drawMotion(new Pen({}), 0, "constructor", 0));

console.log(`ok   motion: ${m.CARDS.length} cards`);
