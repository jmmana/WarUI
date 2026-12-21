/** State copy helpers of `war-bar-chart`. */
import type { WarBarChartState } from './bar-chart-types.js';

/** Deep-copies a value. */
export const copy = <T>(value: T): T => structuredClone(value);

/** Keeps only the listed slices of a state. */
export const pick = (
  state: WarBarChartState,
  slices: readonly string[],
): WarBarChartState =>
  Object.fromEntries(
    Object.entries(state).filter(([key]) => slices.includes(key)),
  );
