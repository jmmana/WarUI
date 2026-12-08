/** Pure rules of value editing: bounds, snapping, stacks and bulk edits. */
import type { WarBarChartEditing } from './bar-chart-edit-types.js';

export function limitsOf(
  options: WarBarChartEditing,
  datum: unknown,
  series: string,
): { min: number; max: number } {
  const own = options.bounds?.(datum, series) ?? {};
  const floor = options.allowNegative === false ? 0 : -Infinity;
  return {
    min: Math.max(floor, own.min ?? options.min ?? -Infinity),
    max: own.max ?? options.max ?? Infinity,
  };
}

export const round = (value: number, precision = 6): number =>
  Number(value.toFixed(precision));

export const toStep = (value: number, step: number | undefined): number =>
  step ? round(Math.round(value / step) * step) : value;

/** Closest target within the threshold, measured on screen. */
export function magnet(
  value: number,
  targets: readonly number[],
  scale: (v: number) => number,
  threshold: number,
): number | undefined {
  let best: number | undefined;
  let distance = threshold;
  for (const target of targets) {
    const gap = Math.abs(scale(target) - scale(value));
    if (gap <= distance) {
      best = target;
      distance = gap;
    }
  }
  return best;
}

/**
 * New values of a stack after segment `at` moves to `value`.
 * `redistribute` shares the change, `neighbor` gives it to the next one.
 */
export function editStack(
  values: readonly number[],
  at: number,
  value: number,
  mode: 'grow' | 'redistribute' | 'neighbor',
  floor = 0,
): number[] {
  const next = [...values];
  const others = values.map((_, i) => i).filter((i) => i !== at);
  const wanted = Math.max(floor, value);
  if (mode === 'grow' || !others.length) {
    next[at] = wanted;
    return next;
  }
  const targets =
    mode === 'neighbor' ? [at + 1 < values.length ? at + 1 : at - 1] : others;
  const room = targets.reduce((sum, i) => sum + (values[i]! - floor), 0);
  const delta = Math.min(wanted - values[at]!, room);
  next[at] = round(values[at]! + delta);
  const whole = targets.reduce((sum, i) => sum + values[i]!, 0);
  for (const i of targets) {
    const share =
      delta > 0
        ? (values[i]! - floor) / (room || 1)
        : whole
          ? values[i]! / whole
          : 1 / targets.length;
    next[i] = round(values[i]! - delta * share);
  }
  return next;
}

/** Value of another selected bar when one of them is dragged. */
export function bulkValue(
  current: number,
  from: number,
  to: number,
  mode: 'delta' | 'percent',
): number {
  return round(
    mode === 'percent' && from ? current * (to / from) : current + (to - from),
  );
}

/** `list` with the item at `from` moved to `to`. */
export function moved<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
