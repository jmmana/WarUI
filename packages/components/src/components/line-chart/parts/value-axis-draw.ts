/** Stripes, minor grid, zero line, tick marks and titles of the axes. */
import { nothing, svg } from 'lit';
import type { Domain } from '../line-chart-core-types.js';
import type { LineScene } from '../line-chart-scene.js';
import type { WarLineChartYAxis } from '../line-chart-types.js';

/** One value axis as drawn: its options, domain, mapping and side. */
interface DrawnAxis {
  options: WarLineChartYAxis;
  domain: Domain;
  at: (value: number) => number;
  isEnd: boolean;
}

/** The value axes on screen. */
function getDrawnAxes(scene: LineScene): DrawnAxis[] {
  const { chart, domain, domain2, yAt, yAt2 } = scene;
  const out: DrawnAxis[] = [
    { options: chart.yAxis ?? {}, domain, at: yAt, isEnd: false },
  ];
  if (domain2)
    out.push({
      options: chart.y2Axis ?? {},
      domain: domain2,
      at: yAt2,
      isEnd: true,
    });
  return out;
}

/** Every other interval between ticks, shaded. */
function renderStripes(scene: LineScene, axis: DrawnAxis) {
  const { stripes } = axis.options;
  if (!stripes) return nothing;
  const color = typeof stripes === 'object' ? stripes.color : undefined;
  const { left, pw } = scene;
  return axis.domain.ticks.slice(1).map((tick, i) => {
    if (i % 2) return nothing;
    const a = axis.at(tick);
    const b = axis.at(axis.domain.ticks[i]!);
    return svg`<rect class="axis-stripe" x=${left} y=${Math.min(a, b)} width=${pw} height=${Math.abs(a - b)} fill=${color ?? nothing}></rect>`;
  });
}

/** What lies under the series: stripes, minor grid and the zero line. */
export function renderAxisUnder(scene: LineScene) {
  const { left, pw } = scene;
  const rule = (name: string, y: number) =>
    svg`<line class=${name} x1=${left} x2=${left + pw} y1=${y} y2=${y}></line>`;
  return getDrawnAxes(scene).map((axis) => {
    const { options, domain, at } = axis;
    const minor = options.minorGrid
      ? (domain.minor ?? []).map((v) => rule('minor-grid', at(v)))
      : nothing;
    const zero =
      options.zeroLine && domain.min <= 0 && domain.max >= 0
        ? rule('zero-line', at(0))
        : nothing;
    return svg`<g aria-hidden="true">${renderStripes(scene, axis)}${minor}${zero}</g>`;
  });
}

/** Major and minor tick marks outside the plot. */
function renderTickMarks(scene: LineScene, axis: DrawnAxis) {
  const size = axis.options.tickSize ?? (axis.options.minorTicks ? 5 : 0);
  if (!size) return nothing;
  const x = axis.isEnd ? scene.left + scene.pw : scene.left;
  const mark = (name: string, v: number, length: number) =>
    svg`<line class=${name} x1=${x} x2=${axis.isEnd ? x + length : x - length} y1=${axis.at(v)} y2=${axis.at(v)}></line>`;
  return [
    ...axis.domain.ticks.map((v) => mark('tick-mark', v, size)),
    ...(axis.domain.minor ?? []).map((v) => mark('minor-tick', v, size * 0.6)),
  ];
}

/** Tick marks and axis titles. */
export function renderAxisOver(scene: LineScene) {
  const { chart, left, top, pw, ph, width, height } = scene;
  const marks = getDrawnAxes(scene).map((axis) => {
    const { title } = axis.options;
    const x = axis.isEnd ? width - 6 : 10;
    const y = top + ph / 2;
    const turn = `rotate(${axis.isEnd ? 90 : -90} ${x} ${y})`;
    return svg`<g class="axis" part="axis" aria-hidden="true">${renderTickMarks(scene, axis)}${
      title
        ? svg`<text class="axis-title" x=${x} y=${y} transform=${turn} text-anchor="middle">${title}</text>`
        : nothing
    }</g>`;
  });
  const title = chart.xAxis?.title;
  return [
    marks,
    title
      ? svg`<text class="axis-title axis-title-x" part="axis" aria-hidden="true" x=${left + pw / 2} y=${height - 4} text-anchor="middle">${title}</text>`
      : nothing,
  ];
}
