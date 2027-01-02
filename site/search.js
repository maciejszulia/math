// Finds the entries that answer a question such as "jak działa myszka". It forgives missing Polish letters, word endings and typos.
const SMALL = new Set(("jak dziala dzialaja co to jest sa dlaczego czemu skad gdzie kiedy kto po w na do z ze i a o u od ten ta te sie czy mi moj moja robi robia mozna " +
  "how does do did what is are why where when who the an of work works my me it in on to for and make makes made you your can").split(" "));
export const plain = text => (text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("ł", "l").match(/[a-z0-9]+/g) || []);

function typos(a, b) { // the smallest number of changed, added, missing or swapped letters
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

function close(asked, known) { // 10 the same word, 7 another ending, 5 a typo, 0 another word
  if (asked === known) return 10;
  const short = Math.min(asked.length, known.length);
  let same = 0;
  while (same < short && asked[same] === known[same]) same++;
  if (same >= 3 && same >= short - 2 && Math.abs(asked.length - known.length) <= 4) return 7;
  return short >= 4 && typos(asked, known) <= (short >= 7 ? 2 : 1) ? 5 : 0;
}

// list: [{id, ask, find, story}]. Returns [{id, score, sure}], the best first. sure: one entry is clearly the answer.
export function search(query, list) {
  const asked = plain(query).filter(w => !SMALL.has(w));
  const hits = list.map(e => {
    const near = plain(e.find + " " + e.ask).filter(w => !SMALL.has(w)), far = plain(e.story).filter(w => w.length > 3 && !SMALL.has(w));
    const score = asked.reduce((sum, w) => sum + Math.max(0, ...near.map(k => close(w, k)), ...far.map(k => 0.3 * close(w, k))), 0);
    return { id: e.id, score: asked.length ? score / asked.length : 0 };
  }).filter(h => h.score >= 2).sort((a, b) => b.score - a.score);
  if (hits.length) hits[0].sure = hits[0].score >= 5 && hits[0].score >= 1.25 * (hits[1]?.score || 0);
  return hits;
}
