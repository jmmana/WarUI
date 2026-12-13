/** Pure matching helpers for WarMultiSelect search. */

export type MultiSelectMatchTier = 0 | 1 | 2 | 3 | 4;

/** Lower-cases with an optional locale (Turkish dotted i and similar). */
export function multiSelectFold(text: string, locale?: string): string {
  return locale ? text.toLocaleLowerCase(locale) : text.toLowerCase();
}

/** Tier: 0 exact, 1 prefix, 2 word start, 3 substring, 4 none. */
export function multiSelectTier(
  query: string,
  text: string,
  locale?: string,
): MultiSelectMatchTier {
  const q = multiSelectFold(query, locale);
  const t = multiSelectFold(text, locale);
  if (q === '') return 3;
  if (t === q) return 0;
  if (t.startsWith(q)) return 1;
  if (t.split(/[\s\-_/.,]+/).some((w) => w.startsWith(q))) return 2;
  return t.includes(q) ? 3 : 4;
}

/** Best tier across several fields. */
export function multiSelectBestTier(
  query: string,
  texts: readonly string[],
  locale?: string,
): MultiSelectMatchTier {
  let best: MultiSelectMatchTier = 4;
  for (const t of texts) {
    const k = multiSelectTier(query, t, locale);
    if (k < best) best = k;
  }
  return best;
}

/** Stable sort by tier, best first. */
export function multiSelectRank<T>(
  items: readonly T[],
  tierOf: (item: T) => MultiSelectMatchTier,
): readonly T[] {
  return items
    .map((item, index) => ({ item, index, tier: tierOf(item) }))
    .sort((a, b) => a.tier - b.tier || a.index - b.index)
    .map((e) => e.item);
}
