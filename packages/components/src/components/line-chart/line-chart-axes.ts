/** The value axes and the category axis, with their labels. */
import { nothing, svg } from 'lit';
import type { Domain } from './line-chart-core-types.js';
import { getYLabel } from './line-chart-label-text.js';
import type { LineChartHost } from './line-chart-host.js';
import { getAxisPart, type LineScene } from './line-chart-scene.js';

/** The colour of the first visible series of an axis, for `colorLink`. */
function getLinkedStyle(chart: LineChartHost, axis: 'y' | 'y2') {
  const options = axis === 'y' ? chart.yAxis : chart.y2Axis;
  const first = chart.resolved.series.find((s) => s.visible && s.axis === axis);
  return options?.colorLink && first ? `fill:${first.color}` : nothing;
}

/** The name of a value axis and its range, as read aloud; nothing for powers, which are read one by one. */
function getAxisName(chart: LineChartHost, domain: Domain, axis: 'y' | 'y2') {
  if (domain.power || !domain.ticks.length) return nothing;
  const options = axis === 'y' ? chart.yAxis : chart.y2Axis;
  const title = options?.title;
  const text = typeof title === 'object' ? title.text : title;
  const side = chart.localize.message(
    axis === 'y' ? 'lineChartAxisY' : 'lineChartAxisY2',
  );
  const write = (value: number) =>
    getYLabel(chart, value, 0, domain, options?.labels);
  const name = chart.localize.message('lineChartAxisRange', {
    axis: text ? `${side}, ${text}` : side,
    min: write(domain.min),
    max: write(domain.max),
  });
  // Said when the chart was asked to start away from zero, and does.
  const isAsked =
    axis === 'y' &&
    (chart.yAxis?.includeZero === false ||
      chart.yAxis?.baseline !== undefined);
  return isAsked && (domain.min > 0 || domain.max < 0)
    ? `${name}. ${chart.localize.message('lineChartNotFromZero')}`
    : name;
}

/** One tick label; a power is read in words. */
function renderTickLabel(
  chart: LineChartHost,
  domain: Domain,
  tick: number,
  text: string,
  place: { x: number; y: number; anchor: string; style: unknown },
) {
  const power = domain.power?.(tick);
  const name = power && chart.localize.message('lineChartPower', power);
  return svg`<text x=${place.x} y=${place.y} dy="0.35em" text-anchor=${place.anchor} style=${place.style} aria-label=${name ?? nothing}>${text}</text>`;
}

/** Left value axis, with its tick labels. */
function renderYAxis(scene: LineScene) {
  const { chart, domain, left, top, ph, yAt, yTexts, gaps } = scene;
  if (scene.isFirstUnused) return nothing;
  const style = getLinkedStyle(chart, 'y');
  // Powers have spoken names, so that axis is not hidden.
  const name = getAxisName(chart, domain, 'y');
  return svg`<g class="axis axis-y" part="axis" role=${name === nothing ? nothing : 'img'} aria-label=${name}>
  ${chart.yAxis?.line === false ? nothing : svg`<line class="axis-line" x1=${left} x2=${left} y1=${top} y2=${top + ph}></line>`}
      ${domain.ticks.map((t, i) => renderTickLabel(chart, domain, t, yTexts[i]!, { x: left - 8 - gaps.y, y: yAt(t), anchor: 'end', style }))}</g>`;
}

/** Right value axis of the series on `y2`. */
function renderSecondYAxis(scene: LineScene) {
  const { chart, domain2, left, top, pw, ph, yAt2, gaps } = scene;
  if (!domain2) return nothing;
  const style = getLinkedStyle(chart, 'y2');
  const x = left + pw + 6 + gaps.y2;
  const name = getAxisName(chart, domain2, 'y2');
  return svg`<g class="axis axis-y2" part="axis" role=${name === nothing ? nothing : 'img'} aria-label=${name} data-axis="y2">
  ${chart.y2Axis?.line === false ? nothing : svg`<line class="axis-line" x1=${left + pw} x2=${left + pw} y1=${top} y2=${top + ph}></line>`}
      ${domain2.ticks.map((t, i) => renderTickLabel(chart, domain2, t, getYLabel(chart, t, i, domain2, chart.y2Axis?.labels), { x, y: yAt2(t), anchor: 'start', style }))}</g>`;
}

/** Bottom category axis, skipping labels that would overlap. */
function renderXAxis(scene: LineScene) {
  const { cats, rot, xLen, xTexts, left, top, pw, ph, xAt } = scene;
  const slot = cats.length ? pw / cats.length : pw;
  const skip = rot === 0 ? Math.max(1, Math.ceil((xLen * 6.4 + 8) / slot)) : 1;
  const base = top + ph;
  const under = base + scene.gaps.x;
  const { layout } = scene;
  const labels =
    layout && getAxisPart(scene.chart)?.renderCategoryLabels(scene, layout);
  return svg`<g class="axis axis-x" part="axis" aria-hidden="true">
  ${scene.chart.xAxis?.line === false ? nothing : svg`<line class="axis-line" x1=${left} x2=${left + pw} y1=${base} y2=${base}></line>`}
      ${
        labels ??
        cats.map((_, i) => {
          if (i % skip) return nothing;
          const x = xAt(i);
          const text = xTexts[i];
          if (!rot)
            return svg`<text x=${x} y=${under + 16} text-anchor="middle">${text}</text>`;
          const anchor = rot < 0 ? 'end' : 'start';
          return svg`<text x=${x} y=${under + 10} dy="0.35em" text-anchor=${anchor} transform=${`rotate(${rot} ${x} ${under + 10})`} data-rotation=${rot}>${text}</text>`;
        })
      }</g>`;
}

/** Both value axes and the category axis. */
export function renderAxes(scene: LineScene) {
  return [renderYAxis(scene), renderSecondYAxis(scene), renderXAxis(scene)];
}
