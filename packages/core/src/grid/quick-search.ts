export interface WarGridQuickSearchOptions {
  readonly mode?: 'all' | 'any' | 'phrase';
  readonly searchHiddenColumns?: boolean;
  readonly hiddenColumns?: readonly string[];
}

/** Quick search over rows: terms split on spaces, quoted phrases kept; modes all/any/phrase. */
export function parseGridSearchTerms(text: string): string[] {
  return [...text.matchAll(/"([^"]+)"|(\S+)/g)].map((m) =>
    (m[1] ?? m[2] ?? '').toLowerCase(),
  );
}

export function quickSearchGridRows<T extends Record<string, unknown>>(
  rows: readonly T[],
  query: string,
  options: WarGridQuickSearchOptions = {},
): T[] {
  const terms =
    options.mode === 'phrase'
      ? [query.trim().toLowerCase()]
      : parseGridSearchTerms(query);
  if (!terms.filter(Boolean).length) return [...rows];
  return rows.filter((r) => {
    const hay = Object.entries(r)
      .filter(
        ([k]) =>
          options.searchHiddenColumns || !options.hiddenColumns?.includes(k),
      )
      .map(([, v]) => String(v).toLowerCase())
      .join('\u0000');
    return options.mode === 'any'
      ? terms.some((t) => hay.includes(t))
      : terms.every((t) => hay.includes(t));
  });
}
