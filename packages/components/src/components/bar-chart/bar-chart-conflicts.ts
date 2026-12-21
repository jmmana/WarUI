/** Contradictory or ineffective option combinations of `war-bar-chart`. */
import { createWarning as make } from './bar-chart-warning-factory.js';
import type { WarWarning } from './bar-chart-warnings.js';

export interface ConflictInput {
  layout?: string;
  stacked?: boolean;
  valueAxis?: {
    type?: string;
    max?: number;
    min?: number;
    breaks?: { from: number; to: number }[];
  };
  barPadding?: number;
  breaks?: { from: number; to: number }[];
  label?: string;
  ariaLabelledby?: string;
  /** Axis binding and stack group of each series. */
  seriesAxes?: { label: string; stack?: string; axis?: string }[];
  axisIds?: string[];
  /** Conflicts found while laying out the axes. */
  layoutIssues?: { code: string; axes: string[] }[];
}

/** Finds the percent, log, padding and break conflicts. */
function findScaleConflicts(o: ConflictInput): WarWarning[] {
  const out: WarWarning[] = [];
  const stacked = o.stacked || o.layout === 'stacked' || o.layout === 'percent';
  if (o.layout === 'percent' && o.valueAxis?.max !== undefined)
    out.push(
      make(
        'BARC-W001',
        'layout="percent" and valueAxis.max conflict: the percent scale wins, valueAxis.max is ignored.',
        { wins: 'layout', ignored: 'valueAxis.max' },
      ),
    );
  if (o.valueAxis?.type === 'log' && stacked)
    out.push(
      make(
        'BARC-W002',
        'valueAxis.type="log" with a stacked layout: segments cannot be compared on a log scale. The log scale is applied and stacks are summed first.',
        { wins: 'valueAxis.type' },
      ),
    );
  if (o.barPadding !== undefined && (o.barPadding < 0 || o.barPadding > 1))
    out.push(
      make(
        'BARC-W003',
        `barPadding ${o.barPadding} is outside 0 to 1 and was clamped.`,
        {
          value: o.barPadding,
          clamped: Math.min(1, Math.max(0, o.barPadding)),
        },
      ),
    );
  const sorted = [...(o.valueAxis?.breaks ?? [])].sort(
    (a, b) => a.from - b.from,
  );
  if (sorted.some((b, i) => i > 0 && b.from <= sorted[i - 1]!.to))
    out.push(
      make('BARC-W005', 'valueAxis.breaks overlap and were merged.', {
        breaks: sorted,
      }),
    );
  return out;
}

/** Finds the series-to-axis binding and stack group conflicts. */
function findAxisConflicts(o: ConflictInput): WarWarning[] {
  const out: WarWarning[] = [];
  for (const a of o.seriesAxes ?? [])
    if (a.axis !== undefined && !(o.axisIds ?? []).includes(a.axis))
      out.push(
        make(
          'BARC-W006',
          `Series ${a.label} uses unknown valueAxisId "${a.axis}"; it falls back to the primary axis.`,
          { series: a.label, axis: a.axis },
        ),
      );
  const stackAxes = new Map<string, Set<string>>();
  for (const a of o.seriesAxes ?? [])
    if (a.stack !== undefined)
      stackAxes.set(
        a.stack,
        (stackAxes.get(a.stack) ?? new Set()).add(a.axis ?? 'primary'),
      );
  for (const [stack, axes] of stackAxes)
    if (axes.size > 1)
      out.push(
        make(
          'BARC-W008',
          `Stack group "${stack}" spans several value axes and was split per axis.`,
          { stack, axes: [...axes] },
        ),
      );
  return out;
}

/** Contradictory or ineffective option combinations, each naming both options. */
export function conflicts(o: ConflictInput): WarWarning[] {
  const out = [...findScaleConflicts(o), ...findAxisConflicts(o)];
  for (const issue of o.layoutIssues ?? [])
    out.push(
      make(
        'BARC-W007',
        `Fixed min or max on ${issue.axes.join(', ')} conflicts with syncZero; the fixed values win.`,
        { axes: issue.axes },
      ),
    );
  if (!o.label && !o.ariaLabelledby)
    out.push(
      make(
        'BARC-W004',
        'The chart has no accessible name: set label or ariaLabelledby.',
        {},
        'error',
      ),
    );
  return out;
}
