import {
  read,
  str,
  type Item,
  type WarSelectAccessor,
} from './select-model.js';
import type { SearchSettings } from './select-search.js';

/** A searched field and how much its matches count. */
export interface WarSelectSearchField {
  key: WarSelectAccessor;
  weight: number;
}

/** Scores an option for a query; `null` leaves it out. */
export type WarSelectScorer = (option: unknown, query: string) => number | null;

export type WarSelectTieBreaker =
  'source' | 'label' | 'shorter' | ((a: unknown, b: unknown) => number);

export interface WarSelectBoost {
  pinned?: number;
  recent?: number;
  /** Lets a boost lift an option over a better kind of match. */
  crossTier?: boolean;
}

export interface RankSettings {
  search: SearchSettings;
  fields: readonly (WarSelectAccessor | WarSelectSearchField)[];
  scorer: WarSelectScorer | undefined;
  minScore: number;
  tieBreaker: WarSelectTieBreaker;
  boost: WarSelectBoost | undefined;
  pinned: (value: unknown) => boolean;
  recent: (value: unknown) => boolean;
}

export const weighted = (
  field: WarSelectAccessor | WarSelectSearchField,
): WarSelectSearchField =>
  typeof field === 'object' ? field : { key: field, weight: 1 };

/** 4 exact, 3 prefix, 2 word start, 1 substring, 0 no match. */
export function tier(
  text: string,
  query: string,
  search: SearchSettings,
): number {
  const fold = (value: string) => {
    let out = value;
    if (!search.accentSensitive)
      out = out.normalize('NFD').replace(/\p{M}/gu, '');
    return search.caseSensitive ? out : out.toLocaleLowerCase(search.locale);
  };
  const hay = fold(text);
  const needle = fold(query.trim());
  if (hay === needle) return 4;
  if (hay.startsWith(needle)) return 3;
  let at = hay.indexOf(needle);
  if (at < 0) return 0;
  for (; at >= 0; at = hay.indexOf(needle, at + 1))
    if (!/[\p{L}\p{N}]/u.test(hay[at - 1]!)) return 2;
  return 1;
}

/** Orders matches by quality, then weight, boost and the tie breaker. */
export function rank(
  items: Item[],
  query: string,
  settings: RankSettings,
): Item[] {
  const { scorer, boost, search } = settings;
  const fields = settings.fields.length
    ? settings.fields.map(weighted)
    : undefined;
  const scored = items.flatMap((item) => {
    let level = 0;
    let score = 0;
    if (scorer) {
      const result = scorer(item.option, query);
      if (result === null || result < settings.minScore) return [];
      score = result;
    } else {
      ({ score, level } = computeTextScore(fields, item, query, search, score, level));
    }
    const extra =
      (settings.pinned(item.value) ? (boost?.pinned ?? 0) : 0) +
      (settings.recent(item.value) ? (boost?.recent ?? 0) : 0);
    if (boost?.crossTier) level = 0;
    return [{ item, level, score: score + extra }];
  });
  const by = settings.tieBreaker;
  return scored
    .sort(
      (a, b) =>
        b.level - a.level ||
        b.score - a.score ||
        (typeof by === 'function'
          ? by(a.item.option, b.item.option)
          : by === 'label'
            ? a.item.label.localeCompare(b.item.label, search.locale)
            : by === 'shorter'
              ? a.item.label.length - b.item.label.length
              : 0),
    )
    .map((entry) => ({ ...entry.item, group: '' }));
}

/** Scores the item texts against the query and keeps the best tier. */
function computeTextScore(fields: WarSelectSearchField[] | undefined, item: Item, query: string, search: SearchSettings, score: number, level: number) {
  const texts = fields
    ? fields.map((f) => ({
      text: str(read(item.option, f.key, 0) ?? ''),
      weight: f.weight,
    }))
    : [{ text: item.label, weight: 1 }];
  for (const { text, weight } of texts) {
    const found = tier(text, query, search);
    if (found * weight > score) {
      score = found * weight;
      level = found;
    }
  }
  return { score, level };
}
