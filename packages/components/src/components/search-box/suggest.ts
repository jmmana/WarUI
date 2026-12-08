/** Pure suggestion helpers: parsing, matching, typo tolerance, synonyms, highlight. */

export interface Suggestion {
  label: string;
  value?: string;
  group?: string;
  detail?: string;
  /** Shown formatted for the locale next to the label. */
  date?: string | number | Date;
  /** Shown as money (`currency`), a unit (`unit`) or a number. */
  amount?: number;
}

export interface Match {
  item: Suggestion;
  ranges: Array<[number, number]>;
  score: number;
}

/** Parses `label|group|detail; label2` or an array of strings or objects. */
export function parseSuggestions(
  input: string | readonly (string | Suggestion)[] | undefined,
): Suggestion[] {
  if (!input) return [];
  const list = typeof input === 'string' ? input.split(';') : input;
  const items: Suggestion[] = [];
  for (const entry of list) {
    if (typeof entry !== 'string') {
      if (entry.label) items.push(entry);
      continue;
    }
    const [label = '', group, detail] = entry
      .split('|')
      .map((part) => part.trim());
    if (label)
      items.push({ label, ...(group && { group }), ...(detail && { detail }) });
  }
  return items;
}

/** Parses `car=auto|vehicle; tv=television` into a lowercase map. */
export function parseSynonyms(
  input: string | undefined,
): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const rule of (input ?? '').split(';')) {
    const [key, values] = rule.split('=');
    const words = (values ?? '')
      .split('|')
      .map((word) => word.trim().toLowerCase());
    if (key?.trim() && words[0])
      map.set(key.trim().toLowerCase(), words.filter(Boolean));
  }
  return map;
}

/** Levenshtein edit distance. */
export function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0] ?? 0;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j] ?? 0;
      row[j] = Math.min(
        above + 1,
        (row[j - 1] ?? 0) + 1,
        previous + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      previous = above;
    }
  }
  return row[b.length] ?? 0;
}

const fold = (text: string): string =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export interface MatchOptions {
  fuzzy?: boolean;
  synonyms?: Map<string, string[]>;
  limit?: number;
}

function scoreOne(
  label: string,
  query: string,
  fuzzy: boolean,
): Pick<Match, 'ranges' | 'score'> | undefined {
  const text = fold(label);
  const at = text.indexOf(query);
  if (at === 0) return { ranges: [[0, query.length]], score: 0 };
  if (at > 0) {
    const wordStart = /[\s\-_/.]/.test(text[at - 1] ?? '');
    return { ranges: [[at, at + query.length]], score: wordStart ? 1 : 2 };
  }
  if (!fuzzy || query.length < 3) return undefined;
  const allowed = query.length > 5 ? 2 : 1;
  const words = text.split(/\s+/);
  let offset = 0;
  for (const word of words) {
    const start = text.indexOf(word, offset);
    offset = start + word.length;
    const head = word.slice(0, query.length);
    const distance = Math.min(
      editDistance(word, query),
      editDistance(head, query),
    );
    if (distance <= allowed)
      return {
        ranges: [[start, start + Math.min(word.length, query.length)]],
        score: 3 + distance,
      };
  }
  return undefined;
}

/** Ranks suggestions for a query: prefix, word start, substring, then typos. */
export function matchSuggestions(
  items: readonly Suggestion[],
  query: string,
  options: MatchOptions = {},
): Match[] {
  const needle = fold(query.trim());
  if (!needle) return [];
  const queries = [needle, ...(options.synonyms?.get(needle) ?? []).map(fold)];
  const found: Match[] = [];
  for (const item of items) {
    let best: Pick<Match, 'ranges' | 'score'> | undefined;
    queries.forEach((candidate, index) => {
      const hit = scoreOne(item.label, candidate, Boolean(options.fuzzy));
      const score = hit && hit.score + (index > 0 ? 0.5 : 0);
      if (hit && score !== undefined && (!best || score < best.score))
        best = { ranges: index > 0 ? [] : hit.ranges, score };
    });
    if (best) found.push({ item, ...best });
  }
  found.sort((a, b) => a.score - b.score);
  return found.slice(0, options.limit ?? 8);
}

export interface Part {
  text: string;
  hit: boolean;
}

/** Splits a label into plain and highlighted parts. */
export function highlightParts(
  label: string,
  ranges: ReadonlyArray<readonly [number, number]>,
): Part[] {
  const parts: Part[] = [];
  let at = 0;
  for (const [start, end] of ranges) {
    if (start > at) parts.push({ text: label.slice(at, start), hit: false });
    parts.push({ text: label.slice(start, end), hit: true });
    at = end;
  }
  if (at < label.length) parts.push({ text: label.slice(at), hit: false });
  return parts;
}

/** The text to complete inline: the first label that starts with the query. */
export function inlineCompletion(
  items: readonly Suggestion[],
  query: string,
): string {
  if (!query) return '';
  const hit = items.find(
    (item) =>
      item.label.length > query.length &&
      item.label.toLowerCase().startsWith(query.toLowerCase()),
  );
  return hit ? query + hit.label.slice(query.length) : '';
}

/** Closest label to a query, for "did you mean". */
export function didYouMean(
  items: readonly Suggestion[],
  query: string,
): string | undefined {
  return matchSuggestions(items, query, { fuzzy: true, limit: 1 })[0]?.item
    .label;
}
