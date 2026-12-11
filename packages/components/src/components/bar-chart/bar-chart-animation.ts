/** Enter and update motion of `war-bar-chart`, expressed as CSS. */
import type { WarBarChartAnimation } from './bar-chart-types.js';

const easings: Record<string, string> = {
  linear: 'linear',
  easeIn: 'cubic-bezier(0.55, 0, 1, 0.45)',
  easeOut: 'cubic-bezier(0, 0.55, 0.45, 1)',
  easeInOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  backOut: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  elasticOut:
    'linear(0, 0.65 12%, 1.25 22%, 0.9 36%, 1.05 52%, 0.98 70%, 1.01 85%, 1)',
};

export function easing(name = 'easeOut'): string {
  if (easings[name]) return easings[name];
  if (/^(cubic-bezier|linear|steps)\([\d\s.,%-]+\)$/.test(name)) return name;
  console.warn(`war-bar-chart: unknown easing "${name}"`);
  return easings.easeOut!;
}

const duration = (value: number | undefined, fallback: number) => {
  if (value === undefined) return fallback;
  if (value >= 0) return value;
  console.warn(`war-bar-chart: invalid duration ${value}`);
  return fallback;
};

/** 0 full motion, 1 no stagger, 2 fade only, 3 no motion. */
export function degradeTier(count: number, threshold = 300): number {
  if (count > threshold * 20) return 3;
  if (count > threshold * 5) return 2;
  return count > threshold ? 1 : 0;
}

/** Position of a bar in the stagger sequence. */
export function staggerRank(
  index: number,
  count: number,
  value: number,
  values: readonly number[],
  order: WarBarChartAnimation['order'] = 'index',
): number {
  if (order === 'reverse') return count - 1 - index;
  if (order === 'center') return Math.abs(index - (count - 1) / 2);
  if (order === 'value') return values.filter((other) => other > value).length;
  return index;
}

/** Custom properties that drive one bar; `none` when motion is off. */
export function barMotion(input: {
  options: WarBarChartAnimation | false | undefined;
  series?: WarBarChartAnimation;
  horizontal: boolean;
  tier: number;
  rank: number;
  /** Index of the series inside its stack, for sequential segments. */
  segment?: number;
  stacked?: boolean;
}): string {
  const { options, horizontal, tier, rank } = input;
  if (options === false || options?.enabled === false || tier >= 3)
    return '--war-bar-motion:none;--war-bar-update:none;';
  const own: WarBarChartAnimation = { ...options, ...input.series };
  const time = duration(own.duration, 400);
  const curve = easing(own.easing);
  const type = tier >= 2 ? 'fade' : (own.enter ?? 'grow');
  const name =
    type === 'grow'
      ? `war-grow-${horizontal ? 'x' : 'y'}`
      : type === 'slide'
        ? `war-slide-${horizontal ? 'x' : 'y'}`
        : 'war-bar-in';
  const sequential = input.stacked && own.stack?.mode === 'sequential';
  const delay =
    (own.delay ?? 0) +
    (tier ? 0 : Math.round(rank * (own.stagger ?? 0))) +
    (sequential && !tier
      ? (input.segment ?? 0) * (own.stack?.segmentDelay ?? time / 2)
      : 0);
  const update = duration(own.updateDuration, time);
  const moves =
    own.update === false || tier >= 2
      ? 'none'
      : `d ${update}ms ${curve}, fill ${update}ms ${curve}, opacity 150ms`;
  const enter =
    type === 'none' || time === 0
      ? 'none'
      : `${name} ${time}ms ${curve} ${delay}ms backwards`;
  return `--war-bar-motion:${enter};--war-bar-update:${moves};`;
}
