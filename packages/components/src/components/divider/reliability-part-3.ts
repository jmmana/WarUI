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


/** Tells whether an entry is a string or an object whose label is missing or a string. */
function isValidItem(item: unknown): boolean {
  if (typeof item === 'string') return true;
  return (
    typeof item === 'object' &&
    item !== null &&
    ['undefined', 'string'].includes(typeof (item as { label?: unknown }).label)
  );
}

/** Builds a report with the given state, counts and next step. */
function createItemReport(
  state: WarDividerItemReport['state'],
  valid: number,
  invalid: number,
  next: string,
): WarDividerItemReport {
  return { state, valid, invalid, next };
}

/** Classifies the divider items without ever throwing. Nulls, NaN, negative numbers and entries without a text label are invalid. */
export function getItemReport(
  items: unknown,
  {
    loading = false,
    invalid = false,
  }: { loading?: boolean; invalid?: boolean } = {},
): WarDividerItemReport {
  if (loading)
    return createItemReport('loading', 0, 0, 'Wait for the data to load.');
  if (invalid)
    return createItemReport('invalid', 0, 0, 'Correct the values and try again.');
  if (!Array.isArray(items) || items.length === 0)
    return createItemReport('empty', 0, 0, 'Add data or change the filter.');
  const good = items.filter(isValidItem).length;
  const bad = items.length - good;
  if (!good)
    return createItemReport('invalid', 0, bad, 'Correct the values and try again.');
  if (bad)
    return createItemReport('partial', good, bad, 'Review the entries marked invalid.');
  return createItemReport('ready', good, 0, 'Nothing to do.');
}

export { getItemReport as classifyItems };
