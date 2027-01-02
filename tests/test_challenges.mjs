// The endless challenges, with a fixed seed.   node tests/test_challenges.mjs
// The checks live in tools/challenge_harness.mjs: the night run uses them with a random seed.
import assert from "node:assert/strict";
import { KINDS, daily, make, next, pick, right } from "../site/knobs/challenges.js";
import { factors } from "../site/knobs/codes.js";
import { check, checkChildren, checkDaily, checkKinds, stream, words } from "../tools/challenge_harness.mjs";

const { table, failures } = checkKinds({ count: 4, seed: 7 });
assert.deepEqual(failures, []);
assert.ok(KINDS.length >= 14 && table.every(row => row.checked === 80));
checkDaily(7, 30);
for (const { skill, success } of checkChildren(7, 600)) assert.ok(success > 0.74 && success < 0.86, `a child of skill ${skill}: ${success}`);

// the check really works: a broken answer, a broken sentence or a broken condition is an error
const broken = c => {
  const a = c.answer;
  if (a.type === "number") return [{ ...a, value: a.value + 1 }];
  if (a.type === "word") return [{ ...a, value: a.value + "A" }];
  if (a.type === "choice") return [{ ...a, value: (a.value + 1) % 4 }, { ...a, options: a.options.with((a.value + 1) % 4, a.options[a.value]) }];
  if (a.type === "formula") return [{ ...a, points: a.points.map(([x, y], i) => [x, i === 3 ? y + 1 : y]) }];
  return [{ ...a, solved: () => true }, { ...a, solved: () => false }, { ...a, steps: [0, 0, 0, 0, 0] }];
};
const types = new Set();
for (const kind of KINDS) for (const level of [1, 6, 10]) for (const lang of ["pl", "en"]) {
  const c = make(kind, level, stream("broken", kind, level), lang);
  check(c, lang);
  types.add(c.answer.type);
  for (const answer of broken(c)) assert.throws(() => check({ ...c, answer }, lang), `${kind} ${level} ${lang}: a broken answer passes: ${JSON.stringify(answer)}`);
  assert.throws(() => check({ ...c, ask: c.ask + " przegrana" }, lang));
}
assert.deepEqual([...types].sort(), ["choice", "formula", "knobs", "number", "word"]);
for (const text of ["", "x\u00b7y", "NaN cm", "Ala ma 5 razy 2 osób.", "Jeden dwa trzy cztery pięć sześć siedem osiem dziewięć dziesięć jedenaście dwanaście trzynaście."]) assert.throws(() => words(text), `"${text}" passes`);

// any rnd ends and gives a good challenge, and any level lands on the scale
for (const kind of KINDS) for (let level = 1; level <= 10; level++) for (const fixed of [0, 0.5, 0.9999999, 1]) check(make(kind, level, () => fixed, "pl"), "pl");
for (const [given, level] of [[0, 1], [-3, 1], [99, 10], [4.4, 4], [NaN, 1], [undefined, 1]]) assert.equal(make("jump", given, stream(1), "en").level, level);
assert.throws(() => make("constructor", 1, stream(1), "pl"), RangeError);

// what a child may type
const typed = answer => ({ kind: "x", answer });
const half = typed({ type: "number", value: 0.5, unit: "cm" });
for (const given of ["0,5", "0.5", " 0,5 cm ", "0.5CM", ".5", 0.5]) assert.ok(right(half, given), `${given}`);
for (const given of ["0,5 m", "5", "1/2", "0,5 cm i 1", "", null]) assert.ok(!right(half, given), `${given}`);
assert.ok(right(typed({ type: "number", value: 12000, unit: "" }), "12 000 lat"));
assert.ok(right(typed({ type: "number", value: 10, unit: "ms", near: 1 }), "10,9 ms"));
assert.ok(right({ kind: "binary", answer: { type: "word", value: "101" } }, " 0 101 "));
const double = typed({ type: "formula", points: [[1, 2], [2, 4], [3, 6], [4, 8]] });
for (const given of ["2x", "y = x*2", "x + x", "f(x) = 4x/2"]) assert.ok(right(double, given), given);
for (const given of ["x", "2y", "2x + k", "2x +", "alert(1)", "x".repeat(999)]) assert.ok(!right(double, given), given);
assert.equal(right(undefined, "1"), false);
const knobs = make("atomsize", 5, stream(3), "pl");
assert.ok(right(knobs, knobs.answer.steps) && right(knobs, factors(knobs.answer.steps)));

// three good answers in a row go up, one miss goes down, and no kind comes back at once
let state = { level: 4, tries: 0 };
for (const good of [true, true]) state = next(state, good);
assert.deepEqual(state, { level: 4, tries: 2 });
assert.deepEqual(next(state, true), { level: 5, tries: 0 });
assert.deepEqual(next(state, false), { level: 3, tries: 0 });
assert.equal(next({ level: 1, tries: 0 }, false).level, 1);
assert.equal(next({ level: 10, tries: 2 }, true).level, 10);
const r = stream("pick"), seen = [], mine = { level: 1, tries: 0 };
for (let i = 0; i < 500; i++) {
  const kind = pick(mine, r);
  assert.ok(KINDS.includes(kind) && !seen.slice(-8).includes(kind));
  seen.push(kind);
}
assert.equal(new Set(seen).size, KINDS.length);
assert.deepEqual(next(mine, true).recent, mine.recent);
for (const fixed of [0, 1]) assert.ok(KINDS.includes(pick({ level: 1, tries: 0 }, () => fixed)));

// one challenge of a day: the same in both languages, another one the next day
assert.equal(daily("2027-01-02", "pl").id, daily("2027-01-02", "en").id);
assert.notEqual(daily("2027-01-02", "pl").id, daily("2027-01-03", "pl").id);
console.log(`ok   challenges: ${KINDS.length} kinds, every answer found twice`);
