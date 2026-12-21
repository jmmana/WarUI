/** Performance, loading and teardown helpers for the range picker (DATE-A24). */

/** F01: human size plus a budget verdict for the live badge. */
export function formatRangeSizeBadge(bytes: number, budget: number): string {
  const kb = (bytes / 1024).toFixed(1);
  return `${kb} KB ${bytes <= budget ? 'within' : 'over'} budget`;
}


/** F02/F23: summed size of the feature modules you import. */
export function getRangeBundleCost(
  sizes: Record<string, number>,
  imports: readonly string[],
): { total: number; parts: { name: string; share: number }[] } {
  const total = imports.reduce((s, n) => s + (sizes[n] ?? 0), 0);
  return {
    total,
    parts: imports
      .map((name) => ({ name, share: total ? (sizes[name] ?? 0) / total : 0 }))
      .sort((a, b) => b.share - a.share),
  };
}


/** F23: finds the first history entry that crossed the budget. */
export function getFirstOverBudget(
  history: { version: string; bytes: number }[],
  budget: number,
): string | undefined {
  return history.find((h) => h.bytes > budget)?.version;
}


/** F03/F05: chunk file for a locale pack or calendar system. */
export const getRangePackChunk = (
  kind: 'locale' | 'calendar',
  id: string,
): string => `${kind}-${id.toLowerCase()}.js`;


/** F04: locale loading never blocks; the fallback shows until the pack is ready. */
export function createLocaleState(
  fallback: string,
  load: (locale: string) => Promise<void>,
) {
  let active = fallback;
  let isLoading = false;
  return {
    async request(locale: string) {
      isLoading = true;
      try {
        await load(locale);
        active = locale;
      } catch {
        active = fallback;
      } finally {
        isLoading = false;
      }
    },
    get state() {
      return { active, loading: isLoading };
    },
  };
}
