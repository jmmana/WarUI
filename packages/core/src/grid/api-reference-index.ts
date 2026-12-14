export interface WarGridApiEntry {
  readonly name: string;
  readonly summary: string;
  readonly since?: string;
  readonly deprecated?: string;
  readonly defaultValue?: string;
}

/** Builds a searchable API index from doc comment tags. */
export function createGridApiIndex(entries: readonly WarGridApiEntry[]) {
  return {
    entries,
    search(query: string): WarGridApiEntry[] {
      const q = query.trim().toLowerCase();
      if (!q) return [...entries];
      const score = (e: WarGridApiEntry) =>
        e.name.toLowerCase() === q
          ? 3
          : e.name.toLowerCase().includes(q)
            ? 2
            : e.summary.toLowerCase().includes(q)
              ? 1
              : 0;
      return entries
        .filter((e) => score(e) > 0)
        .sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
    },
    deprecated: () => entries.filter((e) => e.deprecated !== undefined),
  };
}

/** Parses @since, @deprecated and @default tags from a doc comment body. */
export function parseGridDocTags(
  comment: string,
): Pick<WarGridApiEntry, 'since' | 'deprecated' | 'defaultValue'> {
  const tag = (n: string) =>
    new RegExp(`@${n}\\s+([^\\n@]*)`).exec(comment)?.[1]?.trim();
  return {
    since: tag('since'),
    deprecated: tag('deprecated'),
    defaultValue: tag('default'),
  };
}
