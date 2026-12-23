/** The mark and the message for values a log axis cannot place. */
import { html, nothing, svg } from 'lit';
import type { LineChartHost } from '../line-chart-host.js';
import type { LineScene } from '../line-chart-scene.js';

const SIZE = 5;

/** The series of one side whose values at or below 0 follow `policy`. */
function getAffected(
  chart: LineChartHost,
  policy: 'clamp' | 'error',
): { series: LineChartHost['resolved']['series'][number]; index: number[] }[] {
  return chart.resolved.series.flatMap((series) => {
    const axis = series.axis === 'y2' ? chart.y2Axis : chart.yAxis;
    if (!series.visible || axis?.type !== 'log' || axis.nonPositive !== policy)
      return [];
    const index = series.points.flatMap((p, i) =>
      p && p.value !== null && !(p.value > 0) ? [i] : [],
    );
    return index.length ? [{ series, index }] : [];
  });
}

/** A triangle under each point that was clamped to the axis minimum. */
export function renderClampedMarks(scene: LineScene) {
  const y = scene.top + scene.ph;
  return getAffected(scene.chart, 'clamp').map(({ series, index }) =>
    index.map((i) => {
      const x = scene.xAt(i);
      return svg`<path class="clamped-mark" aria-hidden="true" d=${`M${x - SIZE} ${y + 2}H${x + SIZE}L${x} ${y + 2 + SIZE}Z`} fill=${series.color}></path>`;
    }),
  );
}

/** The inline message of `nonPositive: 'error'`. */
export function renderAxisError(chart: LineChartHost) {
  if (!getAffected(chart, 'error').length) return nothing;
  return html`<div class="axis-error" part="status" role="alert">
    ${chart.localize.message('lineChartLogNonPositive')}
  </div>`;
}
