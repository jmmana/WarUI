import { mergeRanges, type TextRange } from './highlight.js';

export interface FuzzyOptions {
  /** Maximum typos. Default 1. Each substitution, missing query character or transposition is one. */
  maxTypos?: number | undefined;
  /** Bonus for every matched character directly after the previous matched one. Default 8. */
  contiguityBonus?: number | undefined;
  /** Bonus for every matched character that starts a word. Default 10. */
  wordStartBonus?: number | undefined;
  /** Queries shorter than this many characters get no typo tolerance. Default 3. */
  minTypoQueryLength?: number | undefined;
}

export const FUZZY_DEFAULTS = Object.freeze({
  maxTypos: 1,
  contiguityBonus: 8,
  wordStartBonus: 10,
  minTypoQueryLength: 3,
});

/** Score for each matched character. */
export const FUZZY_CHAR_SCORE = 10;
/** Score removed for each typo. */
export const FUZZY_TYPO_PENALTY = 15;
/** Score removed for each text character skipped between two matched characters. */
export const FUZZY_GAP_PENALTY = 0.25;

export interface FuzzyMatch {
  /** Always at least 1 for a match. Higher is better. */
  score: number;
  typos: number;
  /** Matched characters as merged `[start, end)` UTF-16 ranges of the searched text. */
  ranges: TextRange[];
}

const NEG = -Infinity;
const WORD_CHAR = /^[\p{L}\p{N}]$/u;
const START = 0;
const MATCH = 1;
const SUBSTITUTE = 2;
const TRANSPOSE = 3;
const DELETE = 4;
const GAP = 5;

/**
 * Fuzzy-matches `needle` against `text` (both already normalized). Characters match in order
 * with gaps allowed. With typo tolerance, a query character may also be wrong (substitution),
 * missing from the text, or swapped with its neighbour (transposition, one typo).
 *
 * Operates on code points, so a surrogate pair is never matched by half. Cost is
 * `O(queryLength * textLength * (typos + 1))`.
 */
export function fuzzyMatch(
  needle: string,
  text: string,
  options: FuzzyOptions = {},
): FuzzyMatch | null {
  const q = Array.from(needle);
  const h = Array.from(text);
  const m = q.length;
  const n = h.length;
  if (m === 0) return { score: 0, typos: 0, ranges: [] };
  if (n === 0) return null;

  const minLength =
    options.minTypoQueryLength ?? FUZZY_DEFAULTS.minTypoQueryLength;
  const requested = Math.max(
    0,
    Math.floor(options.maxTypos ?? FUZZY_DEFAULTS.maxTypos),
  );
  // Never allow more typos than half of the query, so short queries cannot match everything.
  const allowed = m < minLength ? 0 : Math.min(requested, Math.floor(m / 2));
  const contiguity = Math.max(
    0,
    options.contiguityBonus ?? FUZZY_DEFAULTS.contiguityBonus,
  );
  const wordStartBonus = Math.max(
    0,
    options.wordStartBonus ?? FUZZY_DEFAULTS.wordStartBonus,
  );

  // Cheap rejections before the dynamic program.
  if (allowed === 0) {
    let at = 0;
    for (const c of h) {
      if (c === q[at]) at++;
      if (at === m) break;
    }
    if (at < m) return null;
  } else {
    const present = new Set(h);
    let missing = 0;
    for (const c of q) if (!present.has(c)) missing++;
    if (missing > allowed) return null;
  }

  const T1 = allowed + 1;
  const J = n + 1;
  const size = (m + 1) * J * T1;
  // Layer 0: the last consumed text character is directly before position j (adjacent).
  // Layer 1: free position j (a gap was skipped, or nothing is matched yet).
  const scores = [
    new Float64Array(size).fill(NEG),
    new Float64Array(size).fill(NEG),
  ] as const;
  const previous = [
    new Int32Array(size).fill(-1),
    new Int32Array(size).fill(-1),
  ] as const;
  const moves = [new Uint8Array(size), new Uint8Array(size)] as const;
  const index = (i: number, j: number, t: number): number =>
    (i * J + j) * T1 + t;
  const wordStarts = h.map(
    (_, k) => k === 0 || !WORD_CHAR.test(h[k - 1] ?? ''),
  );
  const wordBonus = (k: number): number =>
    wordStarts[k] ? wordStartBonus : 0;

  const relax = (
    layer: 0 | 1,
    to: number,
    value: number,
    from: number,
    how: number,
  ): void => {
    if (value > (scores[layer][to] ?? NEG)) {
      scores[layer][to] = value;
      previous[layer][to] = from;
      moves[layer][to] = how;
    }
  };

  for (let j = 0; j <= n; j++) scores[1][index(0, j, 0)] = 0;

  for (let i = 0; i <= m; i++) {
    for (let j = 0; j <= n; j++) {
      for (let t = 0; t <= allowed; t++) {
        const here = index(i, j, t);
        for (const layer of [0, 1] as const) {
          const s = scores[layer][here] ?? NEG;
          if (s === NEG) continue;
          const source = layer * size + here;
          if (j < n) {
            relax(1, index(i, j + 1, t), s - (i > 0 ? FUZZY_GAP_PENALTY : 0), source, GAP);
          }
          if (i === m) continue;
          const adjacent = layer === 0 && i > 0;
          const adjacency = adjacent ? contiguity : 0;
          const qc = q[i];
          if (j < n) {
            if (h[j] === qc) {
              relax(
                0,
                index(i + 1, j + 1, t),
                s + FUZZY_CHAR_SCORE + adjacency + wordBonus(j),
                source,
                MATCH,
              );
            } else if (t < allowed && (layer === 1) === (i === 0)) {
              relax(
                0,
                index(i + 1, j + 1, t + 1),
                s - FUZZY_TYPO_PENALTY,
                source,
                SUBSTITUTE,
              );
            }
          }
          if (
            t < allowed &&
            j + 1 < n &&
            i + 1 < m &&
            qc !== q[i + 1] &&
            h[j] === q[i + 1] &&
            h[j + 1] === qc
          ) {
            relax(
              0,
              index(i + 2, j + 2, t + 1),
              s +
                2 * FUZZY_CHAR_SCORE +
                adjacency +
                contiguity +
                wordBonus(j) +
                wordBonus(j + 1) -
                FUZZY_TYPO_PENALTY,
              source,
              TRANSPOSE,
            );
          }
          if (t < allowed) {
            relax(
              layer,
              index(i + 1, j, t + 1),
              s - FUZZY_TYPO_PENALTY,
              source,
              DELETE,
            );
          }
        }
      }
    }
  }

  let bestScore = NEG;
  let bestLayer: 0 | 1 = 0;
  let bestIndex = -1;
  for (let j = 0; j <= n; j++) {
    for (let t = 0; t <= allowed; t++) {
      for (const layer of [0, 1] as const) {
        const at = index(m, j, t);
        const s = scores[layer][at] ?? NEG;
        if (s > bestScore) {
          bestScore = s;
          bestLayer = layer;
          bestIndex = at;
        }
      }
    }
  }
  if (bestIndex < 0) return null;

  const typos = bestIndex % T1;
  const matched: number[] = [];
  let layer: 0 | 1 = bestLayer;
  let at = bestIndex;
  for (;;) {
    const how = moves[layer][at] ?? START;
    if (how === START) break;
    const j = Math.floor(at / T1) % J;
    if (how === MATCH) matched.push(j - 1);
    else if (how === TRANSPOSE) matched.push(j - 1, j - 2);
    const from = previous[layer][at] ?? -1;
    if (from < 0) break;
    layer = from >= size ? 1 : 0;
    at = from - layer * size;
  }
  matched.reverse();

  const offsets: number[] = [0];
  for (const c of h) offsets.push((offsets[offsets.length - 1] ?? 0) + c.length);
  const ranges = mergeRanges(
    matched.map((p): TextRange => [offsets[p] ?? 0, offsets[p + 1] ?? 0]),
  );
  return {
    score: Math.max(1, Math.round(bestScore * 100) / 100),
    typos,
    ranges,
  };
}