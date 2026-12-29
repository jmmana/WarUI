/** What the axis options change in the scene: the room at the ends and the clip of the plot. */
import { html, nothing, svg } from 'lit';
import type { LineScene } from '../line-chart-scene.js';
import { getBandPadding } from './band-padding.js';
import { handleAxisMotion } from './value-axis-motion.js';
import { applyPosition, getPositionRules } from './value-axis-position.js';

const LABEL_CHAR = 6.4;

/** Places the categories with `xAxis.bandPadding` slots left free at each end. */
function applyBandPadding(scene: LineScene, padding: number): void {
  const count = scene.cats.length;
  const span = count - 1 + 2 * padding;
  const slot = span ? scene.pw / span : 0;
  const { left, pw } = scene;
  scene.xAt = (index) =>
    span ? left + (padding + index) * slot : left + pw / 2;
  // Labels are skipped by the width of an even slot; a narrower one needs more.
  const even = pw / count;
  if (slot && slot < even)
    scene.xLen =
      ((scene.xLen * LABEL_CHAR + 8) * (even / slot) - 8) / LABEL_CHAR;
}

/** Applies the axis options that move what the scene already placed. */
export function applyScene(scene: LineScene): void {
  applyPosition(scene);
  handleAxisMotion(scene);
  const padding = getBandPadding(scene.chart.xAxis?.bandPadding);
  if (padding !== undefined && !scene.time && scene.cats.length)
    applyBandPadding(scene, padding);
}

/** Under `overflow: 'clip'`, cuts the series at the edges of the plot. */
export function renderPlotClip(scene: LineScene) {
  const { chart, left, top, pw, ph } = scene;
  if (![chart.yAxis, chart.y2Axis].some((axis) => axis?.overflow === 'clip'))
    return nothing;
  return svg`<clipPath id=${`${chart.uid}-plot`}><rect x=${left} y=${top} width=${pw} height=${ph}></rect></clipPath>`;
}

/** The rules of the clip and the axis sides; in HTML, where a style takes a binding. */
export function renderSceneStyle(chart: LineScene['chart']) {
  const isClipped = [chart.yAxis, chart.y2Axis].some(
    (axis) => axis?.overflow === 'clip',
  );
  const clip = isClipped
    ? `.series,.fill-group{clip-path:url(#${chart.uid}-plot)}`
    : '';
  // Read right to left, SVG would anchor the labels on the side of the plot.
  const writing = chart.direction === 'rtl' ? '.axis text{direction:ltr}' : '';
  const isFocusable = [chart.xAxis, chart.yAxis, chart.y2Axis].some(
    (axis) => axis?.focusable,
  );
  // A stroke follows the shape in every engine; an outline does not in SVG.
  const focus = isFocusable
    ? '.axis-focus{fill:none;outline:none;pointer-events:none}.axis-focus:focus-visible{stroke:currentColor;stroke-width:2}.axis-panel{font-size:.75rem}'
    : '';
  const rules = clip + writing + focus + getPositionRules(chart);
  return rules
    ? html`<style>
        ${rules}
      </style>`
    : nothing;
}
