import {
  transferPath,
  transferText,
  type TransferEntry,
} from './transfer-model.js';

export type TransferMatchMode =
  'contains' | 'startsWith' | 'wordStart' | 'exact';
export type TransferSensitivity = 'base' | 'accent' | 'case' | 'variant';

export interface TransferSearchOptions {
  enabled?: boolean;
  placeholder?: string;
  clearable?: boolean;
  caseSensitive?: boolean;
  ignoreDiacritics?: boolean;
  locale?: string;
  sensitivity?: TransferSensitivity;
  matchStrategy?: 'normalize' | 'collator';
  matchMode?: TransferMatchMode;
  multiTerm?: 'all' | 'any' | 'off';
  termSeparator?: string | RegExp;
  fields?: ReadonlyArray<string | ((item: unknown) => string)>;
  debounce?: number;
  normalizeText?: (text: string) => string;
  getSearchText?: (item: unknown) => string | readonly string[];
}

export type TransferRange = [start: number, end: number];

const MARKS = /[̀-ͯ]/g;

/** Text prepared for matching, with each character's original offsets. */
export function transferNormalizeText(
  text: string,
  o: TransferSearchOptions = {},
): { text: string; starts: number[]; ends: number[] } {
  const starts: number[] = [];
  const ends: number[] = [];
  let out = '';
  let at = 0;
  for (const ch of text) {
    let n = ch;
    if (!o.caseSensitive) n = n.toLocaleLowerCase(o.locale);
    if (o.ignoreDiacritics !== false) n = n.normalize('NFD').replace(MARKS, '');
    for (let i = 0; i < n.length; i++) {
      starts.push(at);
      ends.push(at + ch.length);
    }
    out += n;
    at += ch.length;
  }
  if (o.normalizeText) {
    const custom = o.normalizeText(out);
    if (custom.length !== out.length) {
      const last = text.length;
      return {
        text: custom,
        starts: Array.from({ length: custom.length }, (_, i) =>
          Math.min(i, last),
        ),
        ends: Array.from({ length: custom.length }, (_, i) =>
          Math.min(i + 1, last),
        ),
      };
    }
    out = custom;
  }
  return { text: out, starts, ends };
}

const collators = new Map<string, Intl.Collator>();
/** One cached collator per locale and options. */
export function transferCollator(
  locale: string | undefined,
  options: Intl.CollatorOptions = {},
): Intl.Collator {
  const id = `${locale ?? ''}|${JSON.stringify(options)}`;
  let c = collators.get(id);
  if (!c) {
    c = new Intl.Collator(locale, options);
    collators.set(id, c);
  }
  return c;
}

const wordChar = /[\p{L}\p{N}]/u;
function wordStarts(text: string): Set<number> {
  const out = new Set<number>();
  const Segmenter = (Intl as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  if (Segmenter) {
    for (const s of new Segmenter(undefined, { granularity: 'word' }).segment(
      text,
    ))
      if (s.isWordLike) out.add(s.index);
    return out;
  }
  for (let i = 0; i < text.length; i++)
    if (
      wordChar.test(text.charAt(i)) &&
      (i === 0 || !wordChar.test(text.charAt(i - 1)))
    )
      out.add(i);
  return out;
}

/** Splits a query into the terms that must match. */
export function transferTerms(
  query: string,
  o: TransferSearchOptions = {},
): string[] {
  const q = query.trim();
  if (!q) return [];
  if (o.multiTerm === 'off') return [q];
  return q.split(o.termSeparator ?? /\s+/).filter(Boolean);
}

/** Character ranges of one text that match one term. */
export function transferTermRanges(
  text: string,
  term: string,
  o: TransferSearchOptions = {},
): TransferRange[] {
  const mode = o.matchMode ?? 'contains';
  const out: TransferRange[] = [];
  if (!term) return out;
  if (o.matchStrategy === 'collator') {
    const collator = transferCollator(o.locale, {
      sensitivity: o.sensitivity ?? 'base',
    });
    const len = term.length;
    const words = mode === 'wordStart' ? wordStarts(text) : undefined;
    for (let i = 0; i + len <= text.length; i++) {
      if (mode === 'startsWith' && i > 0) break;
      if (mode === 'exact' && (i > 0 || text.length !== len)) break;
      if (words && !words.has(i)) continue;
      if (collator.compare(text.slice(i, i + len), term) === 0)
        out.push([i, i + len]);
    }
    return out;
  }
  const hay = transferNormalizeText(text, o);
  const needle = transferNormalizeText(term, o).text;
  if (!needle) return out;
  const words = mode === 'wordStart' ? wordStarts(hay.text) : undefined;
  const push = (i: number): void => {
    const end = hay.ends[i + needle.length - 1];
    const start = hay.starts[i];
    if (start !== undefined && end !== undefined) out.push([start, end]);
  };
  if (mode === 'exact') {
    if (hay.text === needle) push(0);
    return out;
  }
  let i = hay.text.indexOf(needle);
  while (i >= 0) {
    if (mode === 'startsWith') {
      if (i === 0) push(i);
      break;
    }
    if (mode === 'contains' || words?.has(i)) push(i);
    i = hay.text.indexOf(needle, i + 1);
  }
  return out;
}

/** The searchable texts of one entry. */
export function transferSearchTexts(
  entry: TransferEntry,
  o: TransferSearchOptions = {},
): string[] {
  if (o.getSearchText) {
    const t = o.getSearchText(entry.item);
    return typeof t === 'string' ? [t] : [...t];
  }
  const fields = o.fields ?? ['label'];
  const out: string[] = [];
  for (const f of fields) {
    const v =
      typeof f === 'function'
        ? f(entry.item)
        : f === 'label'
          ? entry.label
          : transferPath(entry.item, f);
    if (v === undefined || v === null) continue;
    out.push(transferText(v));
  }
  return out;
}

/** True when the entry matches every (or any) term of the query. */
export function transferMatchEntry(
  entry: TransferEntry,
  query: string,
  o: TransferSearchOptions = {},
): boolean {
  const terms = transferTerms(query, o);
  if (!terms.length) return true;
  const texts = transferSearchTexts(entry, o);
  const hit = (term: string): boolean =>
    texts.some((t) => transferTermRanges(t, term, o).length > 0);
  return o.multiTerm === 'any' ? terms.some(hit) : terms.every(hit);
}

/** Merged ranges of the label that match the query, for highlighting. */
export function transferMatchRanges(
  text: string,
  query: string,
  o: TransferSearchOptions = {},
): TransferRange[] {
  const all: TransferRange[] = [];
  for (const term of transferTerms(query, o))
    all.push(...transferTermRanges(text, term, o));
  all.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: TransferRange[] = [];
  for (const r of all) {
    const last = merged.at(-1);
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  return merged;
}

export interface TransferSortKey {
  field?: string;
  direction?: 'asc' | 'desc';
  type?: 'string' | 'number' | 'date' | 'natural';
  comparator?: (a: TransferEntry, b: TransferEntry) => number;
}

export interface TransferSortOptions {
  locale?: string;
  collation?: Intl.CollatorOptions;
  nullsPosition?: 'first' | 'last';
  comparator?: (a: TransferEntry, b: TransferEntry) => number;
}

function sortValue(e: TransferEntry, field: string | undefined): unknown {
  if (!field || field === 'label') return e.label;
  return transferPath(e.item, field);
}

/** A stable sorted copy of the entries. */
export function transferSortEntries(
  entries: readonly TransferEntry[],
  keys: readonly TransferSortKey[],
  o: TransferSortOptions = {},
): TransferEntry[] {
  if (!keys.length && !o.comparator) return [...entries];
  const list = keys.length ? keys : [{}];
  const compare = (a: TransferEntry, b: TransferEntry): number => {
    for (const key of list) {
      const sign = key.direction === 'desc' ? -1 : 1;
      const cmp =
        key.comparator ??
        (key.field === undefined && o.comparator ? o.comparator : undefined);
      if (cmp) {
        const r = cmp(a, b) * sign;
        if (r) return r;
        continue;
      }
      const va = sortValue(a, key.field);
      const vb = sortValue(b, key.field);
      const na = va === undefined || va === null || va === '';
      const nb = vb === undefined || vb === null || vb === '';
      if (na || nb) {
        if (na && nb) continue;
        const first = o.nullsPosition === 'first';
        return na === first ? -1 : 1;
      }
      let r = 0;
      if (key.type === 'number') r = Number(va) - Number(vb);
      else if (key.type === 'date')
        r =
          new Date(va as string | number).getTime() -
          new Date(vb as string | number).getTime();
      else {
        const options: Intl.CollatorOptions = {
          ...o.collation,
          ...(key.type === 'natural' ? { numeric: true } : {}),
        };
        r = transferCollator(o.locale, options).compare(
          transferText(va),
          transferText(vb),
        );
      }
      if (r) return r * sign;
    }
    return 0;
  };
  return entries
    .map((e, i) => [e, i] as const)
    .sort((x, y) => compare(x[0], y[0]) || x[1] - y[1])
    .map((x) => x[0]);
}
