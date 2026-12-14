/** Optional semantic matcher: scores rows with an injected function; errors fall back to plain text search. */
export async function semanticGridSearch<T>(
  rows: readonly T[],
  query: string,
  options: {
    score: (row: T, query: string) => Promise<number>;
    text: (row: T) => string;
    minScore?: number;
    onSemanticSearchError?: (e: unknown) => void;
  },
): Promise<T[]> {
  try {
    const scored = await Promise.all(
      rows.map(async (r) => ({ r, s: await options.score(r, query) })),
    );
    return scored
      .filter((x) => x.s >= (options.minScore ?? 0.5))
      .sort((a, b) => b.s - a.s)
      .map((x) => x.r);
  } catch (e) {
    options.onSemanticSearchError?.(e);
    const q = query.toLowerCase();
    return rows.filter((r) => options.text(r).toLowerCase().includes(q));
  }
}
