import { type WarDividerFrameReport, type WarDividerDataState } from './reliability-part-1.js';
import { type WarDividerReferenceState, seededRandom, dividerReferenceStates } from './reliability-part-2.js';


/** Picks `count` reference states for a seed. The same seed always gives the same list. */
export function seededStates(
  seed: number,
  count = 4,
): WarDividerReferenceState[] {
  const random = seededRandom(seed);
  return Array.from(
    { length: Math.min(Math.max(Math.floor(count), 0), 50) },
    () =>
      dividerReferenceStates[
        Math.floor(random() * dividerReferenceStates.length)
      ] as WarDividerReferenceState,
  );
}


export interface WarDividerDiagnostics {
  enabled: boolean;
  renders: number;
  updateMs: WarDividerFrameReport;
  warnings: string[];
  events: number;
}


/** Plain text summary of the diagnostics; shown only in the local panel. */
export function formatDiagnostics(report: WarDividerDiagnostics): string {
  if (!report.enabled) return 'Diagnostics are off.';
  return [
    `renders: ${report.renders}`,
    `update p95: ${report.updateMs.p95.toFixed(2)} ms (budget ${report.updateMs.budget} ms)`,
    `events: ${report.events}`,
    ...report.warnings.map((warning) => `warning: ${warning}`),
  ].join('\n');
}


// ------------------------------------------------------------ item data state

export interface WarDividerItemReport {
  state: WarDividerDataState;
  valid: number;
  invalid: number;
  next: string;
}


/** Classifies the divider items without ever throwing. Nulls, NaN, negative numbers and entries without a text label are invalid. */
export function classifyItems(
  items: unknown,
  {
    loading = false,
    invalid = false,
  }: { loading?: boolean; invalid?: boolean } = {},
): WarDividerItemReport {
  if (loading)
    return {
      state: 'loading',
      valid: 0,
      invalid: 0,
      next: 'Wait for the data to load.',
    };
  if (invalid)
    return {
      state: 'invalid',
      valid: 0,
      invalid: 0,
      next: 'Correct the values and try again.',
    };
  if (!Array.isArray(items) || items.length === 0)
    return {
      state: 'empty',
      valid: 0,
      invalid: 0,
      next: 'Add data or change the filter.',
    };
  const good = items.filter((item) => {
    if (typeof item === 'string') return true;
    return (
      typeof item === 'object' &&
      item !== null &&
      ['undefined', 'string'].includes(
        typeof (item as { label?: unknown }).label,
      )
    );
  }).length;
  const bad = items.length - good;
  if (!good)
    return {
      state: 'invalid',
      valid: 0,
      invalid: bad,
      next: 'Correct the values and try again.',
    };
  if (bad)
    return {
      state: 'partial',
      valid: good,
      invalid: bad,
      next: 'Review the entries marked invalid.',
    };
  return { state: 'ready', valid: good, invalid: 0, next: 'Nothing to do.' };
}
