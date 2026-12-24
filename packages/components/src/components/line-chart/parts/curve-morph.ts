/** Reports a new curve of a series and moves its line from the old shape to the new one. */
import type { LineCurve } from '../line-chart-core-types.js';
import type { LineChartHost } from '../line-chart-host.js';
import { createBlend } from './area-shapes.js';

const frames = new WeakMap<Element, number>();

/** Whether the reader and the options let the line move. */
function canMove(chart: LineChartHost): boolean {
  return (
    chart.animated &&
    chart.duration > 0 &&
    !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

/** Takes one path from the old shape to the one it has now, in `duration` ms. */
function applyMorph(path: Element, from: string, duration: number): void {
  const target = path.getAttribute('d') ?? '';
  const blend = createBlend(from, target);
  const start = performance.now();
  // The entry animation would draw the line again on top of the morph.
  path.classList.remove('draw');
  const step = () => {
    const share = path.isConnected
      ? Math.min(1, (performance.now() - start) / duration)
      : 1;
    path.setAttribute('d', share < 1 ? blend(share) : target);
    if (share < 1) frames.set(path, requestAnimationFrame(step));
  };
  cancelAnimationFrame(frames.get(path) ?? 0);
  path.setAttribute('d', from);
  frames.set(path, requestAnimationFrame(step));
}

/** Sends `curve-change` for every series whose curve differs from the one drawn before. */
export function applyCurveMorph(
  chart: LineChartHost,
  drawn: readonly Element[],
): void {
  for (const old of drawn) {
    const seriesId = old.getAttribute('data-series')!;
    const series = chart.resolved.series.find((s) => s.id === seriesId);
    const from = old.getAttribute('data-curve') as LineCurve;
    if (!series || series.curve === from) continue;
    chart.emit('curve-change', { seriesId, from, to: series.curve });
    const next = [...chart.renderRoot.querySelectorAll('g[data-curve]')].find(
      (el) => el.getAttribute('data-series') === seriesId,
    );
    const d = old.querySelector('path.line')?.getAttribute('d');
    const path = next?.querySelector('path.line');
    if (d && path && canMove(chart)) applyMorph(path, d, chart.duration);
  }
}
