// Reads a formula that a child has typed, for example G*M*m/r^2 + k*r. It never runs the text as a program.
// parse(text) gives {letters: ["G", "M", "m", "r", "k"], run: values => number} or throws a Mistake with a key for a kind sentence.

export const LONGEST = 120, MOST_LETTERS = 10;
const FUNCTIONS = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs, exp: Math.exp, ln: Math.log, log: Math.log10 };
const NUMBERS = { pi: Math.PI, "π": Math.PI };

export class Mistake extends Error { // key: long, sign, empty, bracket, end, many; what: the piece that the reader does not know
  constructor(key, what = "") { super(`${key}: ${what}`); this.key = key; this.what = what; }
}

function pieces(text) {
  const out = [], rule = /\s*(?:(\d+(?:[.,]\d+)?(?:e[+-]?\d+)?|[.,]\d+)|([a-zA-Zα-ωΑ-Ω]+\d?)|(\*\*|[-+*/^()·×−:²³]))/uy;
  let at = 0;
  while (at < text.trimEnd().length) {
    rule.lastIndex = at;
    const m = rule.exec(text);
    if (!m) throw new Mistake("sign", [...text.slice(at).trim()][0]);
    at = rule.lastIndex;
    if (m[1]) out.push({ number: +m[1].replace(",", ".") });
    else if (m[2]) {
      if (m[2] in FUNCTIONS || m[2] in NUMBERS) out.push({ word: m[2] });
      else for (const letter of m[2].match(/\p{L}\d?/gu)) out.push({ word: letter }); // Mm is M times m
    } else if (m[3] === "²" || m[3] === "³") out.push({ sign: "^" }, { number: m[3] === "²" ? 2 : 3 });
    else out.push({ sign: { "**": "^", "·": "*", "×": "*", "−": "-", ":": "/" }[m[3]] ?? m[3] });
  }
  return out;
}

export function parse(source) {
  const text = String(source).replace(/^\s*(?:[a-zA-Z]\w*\s*(?:\(\s*\w\s*\))?)\s*=/, ""); // "F = ..." and "f(x) = ..." are welcome
  if (text.length > LONGEST) throw new Mistake("long");
  const list = pieces(text), letters = [];
  let i = 0;
  const is = sign => list[i]?.sign === sign, take = sign => is(sign) && (i++, true);
  const sum = () => {
    let a = product();
    while (is("+") || is("-")) { const plus = list[i++].sign === "+", x = a, y = product(); a = plus ? v => x(v) + y(v) : v => x(v) - y(v); }
    return a;
  };
  const starts = () => list[i] && (list[i].number !== undefined || list[i].word || is("("));
  const product = () => {
    let a = signed();
    while (is("*") || is("/") || starts()) { // 2x and G M need no sign between them
      const divide = is("/");
      if (is("*") || is("/")) i++;
      const x = a, y = signed();
      a = divide ? v => x(v) / y(v) : v => x(v) * y(v);
    }
    return a;
  };
  const signed = () => { if (take("-")) { const x = signed(); return v => -x(v); } take("+"); return power(); };
  const power = () => {
    const x = atom();
    if (!take("^")) return x;
    const y = signed(); // 2^3^2 is 2^(3^2), and r^-2 works
    return v => x(v) ** y(v);
  };
  const atom = () => {
    const p = list[i++];
    if (!p) throw new Mistake("end");
    if (p.number !== undefined) return () => p.number;
    if (p.sign === "(") { const x = sum(); if (!take(")")) throw new Mistake("bracket"); return x; }
    if (p.sign) throw new Mistake("end", p.sign);
    if (Object.hasOwn(NUMBERS, p.word)) return () => NUMBERS[p.word];
    if (Object.hasOwn(FUNCTIONS, p.word)) {
      if (!is("(")) throw new Mistake("bracket", p.word);
      const x = atom(), f = FUNCTIONS[p.word];
      return v => f(x(v));
    }
    if (!letters.includes(p.word)) letters.push(p.word);
    if (letters.length > MOST_LETTERS) throw new Mistake("many");
    return v => v[p.word];
  };
  if (!list.length) throw new Mistake("empty");
  const run = sum();
  if (i < list.length) throw new Mistake("bracket", list[i].sign ?? "");
  return { letters, run };
}
