/**
 * Published size manifest of the color-picker entry points. The numbers come
 * from tools/bundle-budget/measure.mjs (gzip bytes of the minified entry); a
 * test keeps the budget in step with tools/bundle-budget/budgets.json.
 */
export interface SizeEntry {
  entry: string;
  gzip: number;
  budget: number;
}
export const COLOR_PICKER_SIZE_MANIFEST: readonly SizeEntry[] = [
  {
    entry: 'war-color-picker (core + inline picker)',
    gzip: 15939,
    budget: 16736,
  },
];
export function sizeReport(
  manifest: readonly SizeEntry[],
  threshold?: number,
): {
  total: number;
  budget: number;
  over: boolean;
  entries: (SizeEntry & { over: boolean; ratio: number })[];
} {
  const entries = manifest.map((e) => ({
    ...e,
    over: e.gzip > (threshold ?? e.budget),
    ratio: e.gzip / (threshold ?? e.budget),
  }));
  const total = entries.reduce((n, e) => n + e.gzip, 0);
  const budget = threshold ?? entries.reduce((n, e) => n + e.budget, 0);
  return { total, budget, over: total > budget, entries };
}
