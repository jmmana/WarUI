/** Value axis domains, zero sync and tick alignment of `war-bar-chart`. */
import type { WarBarChartValueAxisRef } from './bar-chart-annotation-types.js';
import { alignDomain, syncZero, ticksAt } from './bar-chart-axes.js';
import { computeValueTicks } from './bar-chart-layout-ticks.js';
import type { LayoutSpans } from './bar-chart-layout-spans.js';
import type { BarLayoutInput } from './bar-chart-layout.js';
import type { WarBarChartValueAxis } from './bar-chart-types.js';

export interface SecondAxis {
  index: number;
  spec: WarBarChartValueAxisRef;
  low: number;
  high: number;
  ticks: number[];
}

export interface ValueDomains {
  low: number;
  high: number;
  ticks: number[];
  second: SecondAxis[];
  warnings: { code: string; axes: string[] }[];
  specs: WarBarChartValueAxisRef[];
}

/** Tells whether a scale type is linear. */
const isLinear = (type: string | undefined) => !type || type === 'linear';

/** Reads the step between the first two ticks. */
const getStep = (list: number[]) =>
  list.length > 1 ? Math.abs(list[1]! - list[0]!) : 0;

/** Groups the value extents of every series by the axis it is bound to. */
function computeExtents(input: BarLayoutInput, acc: LayoutSpans) {
  const extents = new Map<number, number[]>();
  acc.ranges.forEach((range, i) => {
    const k = input.axisIndex?.[acc.spans[i]!.series] ?? -1;
    extents.set(k, [...(extents.get(k) ?? []), ...range]);
  });
  return extents;
}

/** Computes the domain and ticks of one axis from its values. */
function computeAxisView(
  values: number[],
  count: number,
  axis: WarBarChartValueAxis,
) {
  return computeValueTicks(
    values.length ? Math.min(...values) : 0,
    values.length ? Math.max(...values) : 0,
    count,
    axis,
  );
}

/** Registers an axis index in a zero-sync group. */
function computeGroup(
  groups: Map<string, number[]>,
  group: string | undefined,
  k: number,
): void {
  if (group) groups.set(group, [...(groups.get(group) ?? []), k]);
}

/** Collects the axes that share the position of zero, by group. */
function computeSyncGroups(
  input: BarLayoutInput,
  valueAxis: WarBarChartValueAxis,
  domains: ValueDomains,
): Map<string, number[]> {
  const groups = new Map<string, number[]>();
  if (isLinear(valueAxis.type)) {
    if (input.syncZero) computeGroup(groups, '*', -1);
    computeGroup(groups, valueAxis.syncGroup, -1);
  }
  for (const a of domains.second) {
    if (!isLinear(a.spec.type)) continue;
    if (input.syncZero) computeGroup(groups, '*', a.index);
    computeGroup(groups, a.spec.syncGroup, a.index);
  }
  return groups;
}

/** Describes the domain of the primary (-1) or a secondary axis. */
function computeDescribeDomain(
  valueAxis: WarBarChartValueAxis,
  domains: ValueDomains,
  k: number,
) {
  if (k === -1)
    return {
      low: domains.low,
      high: domains.high,
      fixedLow: valueAxis.min !== undefined,
      fixedHigh: valueAxis.max !== undefined,
    };
  const a = domains.second.find((x) => x.index === k)!;
  return {
    low: a.low,
    high: a.high,
    fixedLow: a.spec.min !== undefined,
    fixedHigh: a.spec.max !== undefined,
  };
}

/** Moves the zero of every axis of each group to the same position. */
function syncAxisZeros(
  input: BarLayoutInput,
  valueAxis: WarBarChartValueAxis,
  domains: ValueDomains,
): void {
  const groups = computeSyncGroups(input, valueAxis, domains);
  for (const [, members] of groups) {
    if (members.length < 2) continue;
    const result = syncZero(
      members.map((k) => computeDescribeDomain(valueAxis, domains, k)),
    );
    if (result.conflict)
      domains.warnings.push({
        code: 'zero-sync-conflict',
        axes: members.map((k) => (k === -1 ? 'primary' : domains.specs[k]!.id)),
      });
    members.forEach((k, i) => {
      const d = result.domains[i]!;
      const target =
        k === -1 ? domains : domains.second.find((x) => x.index === k)!;
      const step = getStep(target.ticks);
      target.low = d.low;
      target.high = d.high;
      if (step) target.ticks = ticksAt(target.low, target.high, step);
    });
  }
}

/** Puts the ticks of secondary axes on the grid of the primary axis. */
function computeSecondaryTicks(
  input: BarLayoutInput,
  valueAxis: WarBarChartValueAxis,
  domains: ValueDomains,
): void {
  const { second, low, high, ticks } = domains;
  for (const a of second) {
    if (!isLinear(a.spec.type) || !isLinear(valueAxis.type)) continue;
    const target =
      a.spec.alignTo && a.spec.alignTo !== 'primary'
        ? second.find((x) => x.spec.id === a.spec.alignTo)
        : input.alignTicks || a.spec.alignTo === 'primary'
          ? { low, high, ticks }
          : undefined;
    if (!target || target.ticks.length < 2) continue;
    const zero = target.ticks.findIndex((t) => Math.abs(t) < 1e-9);
    const shared =
      input.syncZero ||
      (a.spec.syncGroup && a.spec.syncGroup === valueAxis.syncGroup);
    const aligned = alignDomain(
      {
        low: a.low,
        high: a.high,
        fixedLow: a.spec.min !== undefined,
        fixedHigh: a.spec.max !== undefined,
      },
      target.ticks.length,
      shared && zero > 0 && a.low < 0 ? zero : undefined,
    );
    a.low = aligned.low;
    a.high = aligned.high;
    a.ticks = aligned.ticks;
  }
}

/** Computes the primary and secondary value domains, ticks and sync warnings. */
export function computeValueDomains(
  input: BarLayoutInput,
  acc: LayoutSpans,
): ValueDomains {
  const valueAxis = input.valueAxis ?? {};
  const timed = valueAxis.type === 'time' || valueAxis.type === 'duration';
  const includeZero =
    valueAxis.includeZero ?? (timed ? false : input.lowKeys?.every((k) => !k));
  const extents = computeExtents(input, acc);
  const specs = input.valueAxes ?? [];
  const bound = [...extents.keys()].filter((k) => k >= 0 && specs[k]).sort();
  const own = bound.length ? [...(extents.get(-1) ?? [])] : acc.values;
  if (includeZero !== false) own.push(acc.base);
  const primary = computeAxisView(own, input.tickCount, valueAxis);
  const second = bound.map((k) => {
    const spec = specs[k]!;
    const vals = [...(extents.get(k) ?? [])];
    if (includeZero !== false) vals.push(acc.base);
    const view = computeAxisView(vals, input.tickCount, {
      type: spec.type,
      min: spec.min,
      max: spec.max,
    });
    return { index: k, spec, ...view };
  });
  const domains: ValueDomains = { ...primary, second, warnings: [], specs };
  syncAxisZeros(input, valueAxis, domains);
  computeSecondaryTicks(input, valueAxis, domains);
  return domains;
}
