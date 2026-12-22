import { isDevelopment } from '../listbox/dev.js';

/**
 * GRID-A20-F42: groups what was dropped, logs it in development builds and can
 * abort with `failOnDrop`. Kept apart from the workbook scanner so a grid does
 * not load the ZIP reader.
 */

export interface DroppedFeature {
  /** Kind of feature, for example `chart`, `pivot table`, `macro`. */
  readonly feature: string;
  /** Sheet, part or column where it was found. */
  readonly location: string;
  readonly reason: string;
}

export interface DroppedGroup {
  readonly feature: string;
  readonly count: number;
  readonly locations: readonly string[];
}

export interface DroppedReport {
  readonly operation: 'import' | 'export';
  readonly items: readonly DroppedFeature[];
  readonly groups: readonly DroppedGroup[];
  readonly total: number;
  /** "3 features were not carried over: 2 chart, 1 macro." or "Nothing was dropped." */
  readonly summary: string;
}

export interface DroppedReportOptions {
  /** Throw `DroppedFeaturesError` when anything was dropped. Default false. */
  readonly failOnDrop?: boolean;
  /** Console warnings; default: on in development builds. */
  readonly warn?: boolean | ((message: string) => void);
}

export class DroppedFeaturesError extends Error {
  constructor(readonly report: DroppedReport) {
    super(`${report.operation} aborted: ${report.summary}`);
    this.name = 'DroppedFeaturesError';
  }
}

export function buildDroppedReport(
  operation: 'import' | 'export',
  items: readonly DroppedFeature[],
  options: DroppedReportOptions = {},
): DroppedReport {
  const byFeature = new Map<string, string[]>();
  for (const item of items) {
    const locations = byFeature.get(item.feature) ?? [];
    locations.push(item.location);
    byFeature.set(item.feature, locations);
  }
  const groups = [...byFeature].map(([feature, locations]) => ({
    feature,
    count: locations.length,
    locations: [...new Set(locations)],
  }));
  const summary = items.length
    ? `${items.length} ${items.length === 1 ? 'feature was' : 'features were'} not carried over: ${groups
        .map(({ feature, count }) => `${count} ${feature}`)
        .join(', ')}.`
    : 'Nothing was dropped.';
  const report: DroppedReport = {
    operation,
    items: [...items],
    groups,
    total: items.length,
    summary,
  };
  const warn =
    typeof options.warn === 'function'
      ? options.warn
      : (options.warn ?? isDevelopment())
        ? (message: string) => console.warn(message)
        : undefined;
  if (warn && items.length) {
    // Very many items are logged per type, not one line each.
    if (items.length > 20)
      for (const group of groups)
        warn(
          `[warui grid] ${operation}: ${group.count} ${group.feature} not carried over (${group.locations.slice(0, 3).join(', ')}${group.locations.length > 3 ? ', ...' : ''}).`,
        );
    else
      for (const item of items)
        warn(
          `[warui grid] ${operation}: ${item.feature} at ${item.location} not carried over: ${item.reason}`,
        );
  }
  if (options.failOnDrop && items.length) throw new DroppedFeaturesError(report);
  return report;
}
