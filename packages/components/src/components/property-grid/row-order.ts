/** The order of the rows that share a parent. */
import { devWarn } from '../../base/dev-warn.js';
import type { PropertyRow, RowOptions } from './property-row.js';

/** Missing and unreadable numbers go last. */
function getRank({ descriptor, label }: PropertyRow): number {
  const { order } = descriptor;
  if (order === undefined) return Number.MAX_VALUE;
  if (typeof order === 'number' && !Number.isNaN(order)) return order;
  devWarn('war-property-grid', `The order of "${label}" is not a number.`);
  return Number.MAX_VALUE;
}

/** `discovery.order` wins over the view, and the view over `sortMode`. */
export function getSortedRows(
  options: RowOptions,
  rows: PropertyRow[],
): PropertyRow[] {
  const { host, locale } = options;
  const chosen = host.discovery?.order;
  if (chosen && chosen !== 'custom' && chosen !== 'alphabetical') return rows;
  const mode = host.sortMode ?? 'order';
  const byName =
    chosen === 'alphabetical' ||
    (!chosen && (host.view === 'alphabetical' || mode === 'alphabetical'));
  if (byName) {
    const collator = new Intl.Collator(locale, { numeric: true });
    return rows.sort((a, b) => collator.compare(a.label, b.label));
  }
  if (mode === 'declaration' && !chosen) return rows;
  return rows.sort((a, b) => getRank(a) - getRank(b) || 0);
}
