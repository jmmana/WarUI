/** The marks of clamped values and the message for values a log axis refuses. */
import { html, nothing, svg } from 'lit';
import type { LineChartHost } from '../line-chart-host.js';
import type { LineScene } from '../line-chart-scene.js';
import { axisStyle } from './value-axis-styles.js';
import { renderAxisPanel } from './value-axis-focus.js';
import { renderDomainStatus } from './value-axis-motion.js';
import { renderSceneStyle } from './value-axis-scene.js';

const SIZE = 5;

type Series = LineChartHost['resolved']['series'][number];

/** The values of one side a log axis cannot place, under `error`. */
function hasRefusedValues(chart: LineChartHost): boolean {
  return chart.resolved.series.some((series) => {
    const axis = series.axis === 'y2' ? chart.y2Axis : chart.yAxis;
    return (
      series.visible &&
      axis?.type === 'log' &&
      axis.nonPositive === 'error' &&
      series.points.some((p) => p && p.value !== null && !(p.value > 0))
    );
  });
}

/** Where a value is drawn when its axis pulls it onto an end; undefined otherwise. */
function getClampedEnd(
  scene: LineScene,
  series: Series,
  value: number,
): number | undefined {
  const isSecond = series.axis === 'y2';
  const axis = isSecond ? scene.chart.y2Axis : scene.chart.yAxis;
  const domain = (isSecond && scene.domain2) || scene.domain;
  const isLog = axis?.type === 'log' && axis.nonPositive === 'clamp';
  if (isLog && !(value > 0)) return domain.min;
  if (!domain.clamp || domain.isGap?.(value)) return undefined;
  if (value > domain.max) return domain.max;
  return value < domain.min ? domain.min : undefined;
}

/** A triangle beyond each point that was drawn on an end of its axis. */
export function renderClampedMarks(scene: LineScene) {
  const { top, ph, yAt, yAt2, tops, xAt } = scene;
  return scene.visible.map((series) =>
    series.points.map((point, i) => {
      const value = tops.get(series.id)?.[i] ?? point?.value;
      if (value === null || value === undefined) return nothing;
      const end = getClampedEnd(scene, series, value);
      if (end === undefined) return nothing;
      const y = (series.axis === 'y2' ? yAt2 : yAt)(end);
      // It points out of the plot, wherever the axis puts that end.
      const out = y > top + ph / 2 ? 1 : -1;
      const x = xAt(i);
      return svg`<path class="clamped-mark" aria-hidden="true" d=${`M${x - SIZE} ${y + 2 * out}H${x + SIZE}L${x} ${y + (2 + SIZE) * out}Z`} fill=${series.color}></path>`;
    }),
  );
}

/** The axis rules and the inline message of `nonPositive: 'error'`. */
export function renderAxisError(chart: LineChartHost) {
  const style = [
    axisStyle,
    renderSceneStyle(chart),
    renderDomainStatus(chart),
    renderAxisPanel(chart),
  ];
  if (!hasRefusedValues(chart)) return style;
  return html`${style}
    <div class="axis-error" part="status" role="alert">
      ${chart.localize.message('lineChartLogNonPositive')}
    </div>`;
}
