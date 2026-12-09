/** Framework-free conversion metrics of `war-funnel-chart`. */

export interface WarFunnelChartStageMetric {
  key: string;
  label: string;
  value: number;
  /** Percent of the first stage. */
  ofFirst: number;
  /** Percent of the previous stage. */
  step: number;
  /** Lost since the previous stage. */
  lost: number;
}

export function funnelMetrics(
  stages: readonly { key: string; label: string; value: number }[],
): WarFunnelChartStageMetric[] {
  const first = stages[0]?.value ?? 0;
  return stages.map(({ key, label, value }, i) => {
    const before = i ? stages[i - 1]!.value : value;
    return {
      key,
      label,
      value,
      ofFirst: first ? (value / first) * 100 : 0,
      step: before ? (value / before) * 100 : 0,
      lost: Math.max(0, before - value),
    };
  });
}

/** Counts the users who reached each step after having reached the ones before it. */
export function funnelFromEvents(
  events: readonly { user: string; step: string; time: number }[],
  steps: readonly string[],
): { label: string; value: number }[] {
  const byUser = new Map<string, (typeof events)[number][]>();
  for (const event of events)
    byUser.set(event.user, [...(byUser.get(event.user) ?? []), event]);
  const counts = steps.map(() => 0);
  for (const own of byUser.values()) {
    let next = 0;
    for (const event of [...own].sort((a, b) => a.time - b.time))
      if (event.step === steps[next]) counts[next++]!++;
  }
  return steps.map((label, i) => ({ label, value: counts[i]! }));
}

/**
 * Two-sided p-value of the difference between two conversion rates
 * (pooled two-proportion z-test, normal approximation).
 */
export function conversionPValue(
  converted: number,
  entered: number,
  convertedBefore: number,
  enteredBefore: number,
): number {
  const pooled = (converted + convertedBefore) / (entered + enteredBefore);
  const error = Math.sqrt(
    pooled * (1 - pooled) * (1 / entered + 1 / enteredBefore),
  );
  if (!error) return 1;
  const z = Math.abs(
    (converted / entered - convertedBefore / enteredBefore) / error,
  );
  const t = 1 / (1 + 0.2316419 * z);
  const tail =
    0.39894228 *
    Math.exp((-z * z) / 2) *
    t *
    (0.31938153 +
      t *
        (-0.356563782 +
          t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return Math.min(1, 2 * tail);
}

export type FunnelOverflow = 'shrink' | 'truncate' | 'outside' | 'tooltip';

export interface FittedLabel {
  text: string;
  /** Font scale; 1 is the normal size. */
  scale: number;
  /** The label moved outside the stage, joined by a leader line. */
  outside: boolean;
  /** The label is not drawn; the full text stays in the tooltip. */
  hidden: boolean;
  /** The strategy that made it fit, or '' when it already fitted. */
  by: FunnelOverflow | '';
}

const average = 0.6;

/**
 * Fits a label into `available` pixels by trying the strategies in order.
 * Text width is estimated from the font size, so it is pure and testable.
 */
export function fitLabel(
  text: string,
  available: number,
  strategies: readonly FunnelOverflow[],
  fontSize = 12,
  minScale = 0.65,
): FittedLabel {
  const width = (chars: number, scale = 1) =>
    chars * fontSize * average * scale;
  const plain: FittedLabel = {
    text,
    scale: 1,
    outside: false,
    hidden: false,
    by: '',
  };
  if (width(text.length) <= available) return plain;
  for (const strategy of strategies) {
    if (strategy === 'shrink') {
      const scale = available / width(text.length);
      if (scale >= minScale) return { ...plain, scale, by: 'shrink' };
    } else if (strategy === 'truncate') {
      const chars = Math.floor(available / width(1));
      if (chars >= 3)
        return {
          ...plain,
          text: `${text.slice(0, chars - 1)}…`,
          by: 'truncate',
        };
    } else if (strategy === 'outside')
      return { ...plain, outside: true, by: 'outside' };
    else return { ...plain, hidden: true, by: 'tooltip' };
  }
  return plain;
}
