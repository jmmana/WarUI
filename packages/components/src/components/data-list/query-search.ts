import { toText } from './text.js';
import type { WarDataListQueryNormalize, WarDataListQueryFuzzy } from './query-types.js';
import { getField, isNil } from './query-sort.js';

export function normalizeText(
  text: string,
  options: WarDataListQueryNormalize = {},
): string {
  let result = text;
  if (options.custom) result = options.custom(result);
  if (options.ignoreDiacritics)
    result = Array.from(result)
      .map((char) => char.normalize('NFD').replace(/\p{M}/gu, '') || char)
      .join('');
  if (options.caseInsensitive !== false)
    result = options.locale
      ? result.toLocaleLowerCase(options.locale)
      : result.toLowerCase();
  return result;
}

/** Character ranges of every match of the term in the text. */
export function highlightRanges(
  text: string,
  term: string,
  options: WarDataListQueryNormalize = {},
): [number, number][] {
  if (!term) return [];
  const haystack = normalizeText(text, options);
  const needle = normalizeText(term, options);
  if (!needle || haystack.length !== text.length) {
    // Normalization changed the length; fall back to a plain search.
    const plain = text.toLowerCase();
    const n = term.toLowerCase();
    const out: [number, number][] = [];
    for (
      let i = plain.indexOf(n);
      n && i >= 0;
      i = plain.indexOf(n, i + n.length)
    )
      out.push([i, i + n.length]);
    return out;
  }
  const out: [number, number][] = [];
  for (
    let i = haystack.indexOf(needle);
    i >= 0;
    i = haystack.indexOf(needle, i + needle.length)
  )
    out.push([i, i + needle.length]);
  return out;
}

export function levenshtein(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]!;
      row[j] = Math.min(
        row[j]! + 1,
        row[j - 1]! + 1,
        prev + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      prev = tmp;
    }
  }
  return row[b.length]!;
}

/** Best edit distance between the term and any substring-sized window. */
export function fuzzyDistance(text: string, term: string): number {
  if (!term) return 0;
  if (text.includes(term)) return 0;
  let best = levenshtein(text, term);
  for (const word of text.split(/\s+/))
    best = Math.min(best, levenshtein(word, term));
  return best;
}

export function searchItems<T>(
  items: T[],
  term: string,
  fields: string[],
  normalize: WarDataListQueryNormalize = {},
  fuzzy?: WarDataListQueryFuzzy,
): T[] {
  if (!term.trim()) return items;
  const needle = normalizeText(term, normalize);
  const scored: { item: T; score: number; index: number }[] = [];
  items.forEach((item, index) => {
    let best = Infinity;
    for (const field of fields.length ? fields : ['']) {
      const raw = field ? getField(item, field) : item;
      if (isNil(raw)) continue;
      const text = normalizeText(toText(raw), normalize);
      const weight = fuzzy?.fieldWeights?.[field] ?? 1;
      if (fuzzy) {
        const distance = fuzzyDistance(text, needle);
        const limit =
          fuzzy.maxDistance ?? Math.max(1, Math.floor(needle.length / 4));
        if (distance <= limit) best = Math.min(best, distance / weight);
      } else if (text.includes(needle)) best = 0;
    }
    if (best !== Infinity) scored.push({ item, score: best, index });
  });
  if (fuzzy?.rankResults)
    scored.sort((a, b) => a.score - b.score || a.index - b.index);
  return scored.map((entry) => entry.item);
}

/** 1 for a perfect match down to 0 at the tolerance limit. */
export function matchScore(distance: number, limit: number): number {
  return limit <= 0
    ? distance === 0
      ? 1
      : 0
    : Math.max(0, 1 - distance / (limit + 1));
}
