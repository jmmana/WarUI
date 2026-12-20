import { type WarCollapseFrameReport } from './reliability-part-1.js';
import { type WarCollapseReferenceState, seededRandom, collapseReferenceStates } from './reliability-part-2.js';


/** Picks `count` reference states for a seed. The same seed always gives the same list. */
export function seededStates(
  seed: number,
  count = 4,
): WarCollapseReferenceState[] {
  const random = seededRandom(seed);
  return Array.from(
    { length: Math.min(Math.max(Math.floor(count), 0), 50) },
    () =>
      collapseReferenceStates[
        Math.floor(random() * collapseReferenceStates.length)
      ] as WarCollapseReferenceState,
  );
}


export interface WarCollapseDiagnostics {
  enabled: boolean;
  renders: number;
  updateMs: WarCollapseFrameReport;
  warnings: string[];
  events: number;
}


/** Plain text summary of the diagnostics; shown only in the local panel. */
export function formatDiagnostics(report: WarCollapseDiagnostics): string {
  if (!report.enabled) return 'Diagnostics are off.';
  return [
    `renders: ${report.renders}`,
    `update p95: ${report.updateMs.p95.toFixed(2)} ms (budget ${report.updateMs.budget} ms)`,
    `events: ${report.events}`,
    ...report.warnings.map((warning) => `warning: ${warning}`),
  ].join('\n');
}
