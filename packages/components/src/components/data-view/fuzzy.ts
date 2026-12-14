export interface WarDataViewFuzzy {
  enabled?: boolean;
  /** Minimum match quality, 0 to 1 (default 0.6). */
  threshold?: number;
  /** Most single-character edits allowed per token (default 1). */
  maxDistance?: number;
  tokenize?: (text: string) => string[];
  /** Orders results by match quality while no sort is chosen (default true). */
  rankResults?: boolean;
}

export interface FuzzyHit {
  score: number;
  ranges: [number, number][];
}

const fold = (text: string): string =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function distance(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++)
      row[j] = Math.min(
        row[j - 1]! + 1,
        previous[j]! + 1,
        previous[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    previous = row;
  }
  return previous[b.length]!;
}

/** Fuzzy-matches every query token against the words of text; null when any token misses. */
export function fuzzyMatch(
  text: string,
  query: string,
  options: WarDataViewFuzzy,
): FuzzyHit | null {
  const maxDistance = options.maxDistance ?? 1;
  const threshold = options.threshold ?? 0.6;
  const tokens = (options.tokenize ?? ((q) => q.split(/\s+/)))(query)
    .map(fold)
    .filter(Boolean);
  if (!tokens.length) return null;
  const words: { text: string; start: number; end: number }[] = [];
  for (const m of text.matchAll(/[\p{L}\p{N}]+/gu))
    words.push({
      text: fold(m[0]),
      start: m.index,
      end: m.index + m[0].length,
    });
  const ranges: [number, number][] = [];
  let total = 0;
  for (const token of tokens) {
    let best = 0;
    let at: (typeof words)[number] | undefined;
    for (const word of words) {
      let quality = 0;
      if (word.text.startsWith(token)) quality = 1;
      else if (token.length > 2) {
        const limit = Math.min(maxDistance, Math.floor(token.length / 2));
        const d = Math.min(
          distance(token, word.text, limit),
          distance(token, word.text.slice(0, token.length), limit),
        );
        if (d <= limit) quality = 1 - d / token.length;
      }
      if (quality > best) {
        best = quality;
        at = word;
      }
    }
    if (!at || best < threshold) return null;
    ranges.push([at.start, at.end]);
    total += best;
  }
  return { score: total / tokens.length, ranges };
}

import { registerDataViewFeatures } from './features.js';
registerDataViewFeatures({ fuzzyMatch });
