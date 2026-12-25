// The two decisions the AI makes, kept separate from the models so they are easy to read and test.
export const SURE = 0.6;        // at or above this the scanner names the machine
export const MAYBE = 0.35;      // between the two it asks, and below this it says it does not know
export const CLEAR = 0.44;      // below this a typed question is not matched to any part
export const MARGIN = 0.05;     // and it must beat the questions no part can answer by this much
const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

/** Compares one photo vector with every description, and with many things the app does not know. */
export function decidePhoto(v, words) {
  const n = Math.hypot(...v), q = Array.from(v, (x) => x / n), scores = [];
  for (const [id, list] of Object.entries(words.known)) list.forEach((w) => scores.push([id, dot(q, w)]));
  words.other.forEach((w, i) => scores.push([`?${words.names[i]}`, dot(q, w)]));
  const top = Math.max(...scores.map((s) => s[1])); let sum = 0; const by = {};
  for (const [id, s] of scores) { const e = Math.exp(100 * (s - top)); sum += e; by[id] = (by[id] || 0) + e; }
  const ranked = Object.entries(by).map(([id, e]) => ({ id, p: e / sum })).sort((a, b) => b.p - a.p);
  const best = ranked.find((r) => r.id[0] !== '?'), guess = ranked.find((r) => r.id[0] === '?');
  return { id: best.p >= SURE ? best.id : null, maybe: best.p >= MAYBE ? best.id : null, p: best.p, best: best.id, guess: guess.id.slice(1), ranked: ranked.slice(0, 3) };
}

/** Finds the closest example questions for this machine. Each action is scored by its two best examples. */
export function decideAsk(v, list, off) {
  const near = (vectors) => { let a = -1, b = -1; for (const w of vectors) { const d = dot(v, w); if (d > a) { b = a; a = d; } else if (d > b) b = d; } return (a + b) / 2; };
  const ranked = list.map((a) => ({ id: a.id, score: near(a.vectors) })).sort((a, b) => b.score - a.score), top = ranked[0], no = near(off);
  return { id: top.score >= CLEAR && top.score > no + MARGIN ? top.id : null, score: top.score, ranked };
}
