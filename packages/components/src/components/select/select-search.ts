import {
  read,
  str,
  type Item,
  type WarSelectAccessor,
} from './select-model.js';

/** Replaces the built-in matching: return `true` to keep the option. */
export type WarSelectFilter = (option: unknown, query: string) => boolean;

export interface SearchSettings {
  mode: 'contains' | 'starts-with' | 'word-start' | 'fuzzy';
  caseSensitive: boolean;
  accentSensitive: boolean;
  locale: string | undefined;
  fields: readonly WarSelectAccessor[];
  threshold: number;
  filter: WarSelectFilter | undefined;
}

/** Folded text plus, for each folded character, its index in the original. */
function fold(
  text: string,
  settings: SearchSettings,
): { text: string; map: number[] } {
  let out = '';
  const map: number[] = [];
  let index = 0;
  for (const char of text) {
    let next = char;
    if (!settings.accentSensitive)
      next = next.normalize('NFD').replace(/\p{M}/gu, '');
    if (!settings.caseSensitive) next = next.toLocaleLowerCase(settings.locale);
    for (let i = 0; i < next.length; i++) map.push(index);
    out += next;
    index += char.length;
  }
  return { text: out, map };
}

/** Matched positions of one token in a folded text, with a score from 0 to 1. */
function matchToken(
  text: string,
  token: string,
  settings: SearchSettings,
): { score: number; at: number[] } | null {
  const span = (from: number) =>
    Array.from({ length: token.length }, (_, i) => from + i);
  let from = text.indexOf(token);
  if (settings.mode === 'starts-with' && from !== 0) return null;
  if (settings.mode === 'word-start') {
    while (from > 0 && /[\p{L}\p{N}]/u.test(text[from - 1]!))
      from = text.indexOf(token, from + 1);
    return from < 0 ? null : { score: 1, at: span(from) };
  }
  if (from >= 0) return { score: 1, at: span(from) };
  if (settings.mode !== 'fuzzy') return null;
  const at: number[] = [];
  let cursor = 0;
  for (const char of token) {
    const found = text.indexOf(char, cursor);
    if (found < 0) return null;
    at.push(found);
    cursor = found + 1;
  }
  const score = token.length / (at[at.length - 1]! - at[0]! + 1);
  return score >= settings.threshold ? { score: score * 0.9, at } : null;
}

const tokens = (query: string, settings: SearchSettings): string[] =>
  fold(query, settings).text.split(/\s+/).filter(Boolean);

/** Ranges `[start, end)` of `label` that match the query. */
export function highlight(
  label: string,
  query: string,
  settings: SearchSettings,
): [number, number][] {
  const folded = fold(label, settings);
  const marked = new Set<number>();
  for (const token of tokens(query, settings))
    for (const i of matchToken(folded.text, token, settings)?.at ?? [])
      marked.add(folded.map[i]!);
  const ranges: [number, number][] = [];
  for (const i of [...marked].sort((a, b) => a - b)) {
    const end = i + String.fromCodePoint(label.codePointAt(i)!).length;
    const last = ranges[ranges.length - 1];
    if (last && last[1] === i) last[1] = end;
    else ranges.push([i, end]);
  }
  return ranges;
}

/** Items matching every token of the query; fuzzy and multi-field rank them. */
export function filterItems(
  items: readonly Item[],
  query: string,
  settings: SearchSettings,
): Item[] {
  if (!query.trim()) return [...items];
  if (settings.filter)
    return items.filter((item) => settings.filter!(item.option, query));
  const wanted = tokens(query, settings);
  const scored: { item: Item; score: number; order: number }[] = [];
  items.forEach((item, order) => {
    const texts = settings.fields.length
      ? settings.fields.map((field) =>
          str(read(item.option, field, order) ?? ''),
        )
      : [item.label];
    let total = 0;
    for (const token of wanted) {
      // Earlier fields weigh more.
      const best = Math.max(
        0,
        ...texts.map((text, field) => {
          const found = matchToken(fold(text, settings).text, token, settings);
          return found ? found.score / (1 + field * 0.25) : 0;
        }),
      );
      if (!best) return;
      total += best;
    }
    scored.push({ item, score: total, order });
  });
  if (settings.mode === 'fuzzy' || settings.fields.length > 1) {
    const groups = [...new Set(items.map((item) => item.group))];
    scored.sort(
      (a, b) =>
        groups.indexOf(a.item.group) - groups.indexOf(b.item.group) ||
        b.score - a.score ||
        a.order - b.order,
    );
  }
  return scored.map((entry) => entry.item);
}

/** A label cut into matching and other pieces, safe to render as text. */
export function segments(
  label: string,
  ranges: readonly (readonly [number, number])[],
): { text: string; match: boolean }[] {
  const parts: { text: string; match: boolean }[] = [];
  let from = 0;
  for (const [start, end] of ranges) {
    if (start > from)
      parts.push({ text: label.slice(from, start), match: false });
    parts.push({ text: label.slice(start, end), match: true });
    from = end;
  }
  if (from < label.length)
    parts.push({ text: label.slice(from), match: false });
  return parts;
}

/** Normalized text of one option, built once and reused for every query. */
export type SearchIndex = Map<unknown, string>;

/** Items whose precomputed key contains every token; the key is built on first use. */
export function indexedFilter(
  items: readonly Item[],
  query: string,
  settings: SearchSettings,
  index: SearchIndex,
  normalize?: (text: string) => string,
): { found: Item[]; built: number } {
  const clean = (text: string) =>
    normalize ? normalize(text) : fold(text, settings).text;
  let built = 0;
  const wanted = clean(query).split(/\s+/).filter(Boolean);
  const found = items.filter((item, order) => {
    let key = index.get(item.key);
    if (key === undefined) {
      const texts = settings.fields.length
        ? settings.fields.map((field) =>
            str(read(item.option, field, order) ?? ''),
          )
        : [item.label];
      key = clean(texts.join('\u0000'));
      index.set(item.key, key);
      built++;
    }
    return wanted.every((token) => key.includes(token));
  });
  return { found, built };
}
