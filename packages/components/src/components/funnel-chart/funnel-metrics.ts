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

/** Stage values if the step conversion into `key` were `percent`. */
export function computeForecast(
  metrics: readonly WarFunnelChartStageMetric[],
  key: string,
  percent: number,
): { key: string; label: string; value: number }[] {
    const at = metrics.findIndex((m) => m.key === key);
    let previous = 0;
    return metrics.map((m, i) => {
      const rate = i === at ? percent : m.step;
      previous = i === 0 || i < at ? m.value : (previous * rate) / 100;
      return { key: m.key, label: m.label, value: Math.round(previous) };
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

export {
  fitLabel,
  type FittedLabel,
  type FunnelOverflow,
} from './funnel-label-fit.js';
