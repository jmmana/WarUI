/** Tells when the domain of a value axis changes. */
import type { LineChartHost } from './line-chart-host.js';
import type { LineScene } from './line-chart-scene.js';
import { isScalePending } from './line-chart-records.js';

/** A scene with what moved its domain, set by the `axis` part. */
export type SourcedScene = LineScene & { source?: 'data' | 'user' | 'api' };

/** The last domain seen of each axis of each chart. */
const seen = new WeakMap<object, Map<string, string>>();

/** Emits `axis-domain-change` once when an axis ends somewhere else than in the draw before. */
export function handleDomainChange(
  chart: LineChartHost,
  scene: SourcedScene,
): void {
  if (!scene.cats.length || chart.isDataPending || isScalePending(chart))
    return;
  let held = seen.get(chart);
  if (!held) seen.set(chart, (held = new Map<string, string>()));
  const axes = [
    ['y', scene.domain],
    ['y2', scene.domain2],
  ] as const;
  for (const [axis, domain] of axes) {
    if (!domain) continue;
    const { min, max } = domain;
    const before = held.get(axis);
    const now = `${min}|${max}`;
    held.set(axis, now);
    if (before !== undefined && before !== now)
      queueMicrotask(() =>
        chart.emit('axis-domain-change', {
          axis,
          min,
          max,
          source: scene.source ?? 'data',
        }),
      );
  }
}
