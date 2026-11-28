// Pure bracket logic, shared by the page and the tests. 16 entrants in fixed order; 15 picks, 'a' keeps the first of a pair, 'b' the second.
export const N = 16, PICKS = 15;
export const ROUND_NAMES = ['Round of 16', 'Quarterfinal', 'Semifinal', 'Final'];
export const valid = (s) => typeof s === 'string' && /^[ab]{0,15}$/.test(s);
export const parseHash = (h) => { const m = /^#r=([ab]{15})$/.exec(h || ''); return m ? m[1] : null; };
// Returns rounds: [{ pairs: [[i,j],...], winners: [k,...] }] for as many picks as given, plus the next pair to decide (or null) and the champion.
export function resolve(picks) {
  if (!valid(picks)) throw new Error('bad picks');
  let field = Array.from({ length: N }, (_, i) => i), k = 0; const rounds = [];
  while (field.length > 1) {
    const pairs = [], winners = [];
    for (let i = 0; i < field.length; i += 2) pairs.push([field[i], field[i + 1]]);
    for (const [x, y] of pairs) { if (k >= picks.length) break; winners.push(picks[k++] === 'a' ? x : y); }
    rounds.push({ pairs, winners });
    if (winners.length < pairs.length) return { rounds, next: { round: rounds.length - 1, match: winners.length, of: pairs.length, pair: pairs[winners.length] }, champion: null };
    field = winners;
  }
  return { rounds, next: null, champion: field[0] };
}
// The four works the champion beat, in order.
export function path(res) {
  const out = []; let c = res.champion;
  for (const r of res.rounds) { const p = r.pairs.find((q) => q.includes(c)); out.push(p[0] === c ? p[1] : p[0]); }
  return out;
}
// Mat shape for a pair (stack = two landscapes, shown one above the other on phones): the mean of the two aspect ratios, clamped per layout so neither painting floats in a big empty mat.
export function mats(p, q) { const m = (p.w / p.h + q.w / q.h) / 2; const c = (lo, hi) => Math.min(hi, Math.max(lo, m)).toFixed(3); return { phone: c(0.8, 1.0), desk: c(0.75, 1.35), stack: m >= 1.05 }; }
