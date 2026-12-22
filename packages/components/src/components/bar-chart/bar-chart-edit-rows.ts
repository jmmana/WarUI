import { readPath } from './bar-chart-layout.js';

import type { EditController } from './bar-chart-edit.js';

/** Uses `defaultData` once when no data was given. */
export function syncEditBaseline(c: EditController): void {
  const rows = c.host.data;
  if (c.seeded || !c.host.defaultData) return;
  c.seeded = true;
  if (!Array.isArray(rows) || !rows.length) c.host.data = c.host.defaultData;
}

/** Resolves a series name or index to its index. */
export function resolveSeriesIndex(
  c: EditController,
  series: string | number | undefined,
): number {
  if (typeof series === 'number') return series;
  return Math.max(0, c.host.seriesNames.indexOf(series ?? ''));
}

/** Resolves a category name to its row index. */
export function resolveRowIndex(c: EditController, category: string): number {
  return c.rows().findIndex((d) => getDatumCategory(c, d) === category);
}

/** Gets the category name of a datum. */
export function getDatumCategory(c: EditController, datum: unknown): string {
  return String(readPath(datum, c.host.categoryKey));
}
