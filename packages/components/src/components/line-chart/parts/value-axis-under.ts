/** Stripes, minor grid, zero line and emphasised lines of the value axes. */
import { nothing, svg } from 'lit';
import type { LineScene } from '../line-chart-scene.js';
import type { WarLineChartLineStyle } from '../line-chart-types.js';
import { getDrawnAxes, type DrawnAxis } from './value-axis-axes.js';
import { getSpacedMinor } from './value-axis-marks.js';
import { renderStripes } from './value-axis-stripes.js';
import { renderPlotClip } from './value-axis-scene.js';

/** Minor gridlines closer than this are left out. */
const MIN_GRID_GAP = 4;

/** A horizontal line across the plot in the asked style. */
function renderRule(
  scene: LineScene,
  name: string,
  y: number,
  style: WarLineChartLineStyle | boolean | undefined,
) {
  const look = typeof style === 'object' ? style : {};
  return svg`<line class=${name} x1=${scene.left} x2=${scene.left + scene.pw} y1=${y} y2=${y} style=${getRuleStyle(look)}></line>`;
}

/** Inline style, which wins over the stylesheet. */
function getRuleStyle(look: WarLineChartLineStyle): string {
  return [
    look.color && `stroke:${look.color}`,
    look.width !== undefined && `stroke-width:${look.width}`,
    look.dash && `stroke-dasharray:${look.dash}`,
    look.opacity !== undefined && `opacity:${look.opacity}`,
  ]
    .filter(Boolean)
    .join(';');
}

/** What lies under the gridlines: stripes and the minor grid. */
export function renderAxisUnder(scene: LineScene) {
  const under = getDrawnAxes(scene).map((axis) => {
    const { minorGrid } = axis.options;
    const minor = minorGrid
      ? getSpacedMinor(axis, MIN_GRID_GAP).map((v) =>
          renderRule(scene, 'minor-grid', axis.at(v), minorGrid),
        )
      : nothing;
    return svg`<g aria-hidden="true">${renderStripes(scene, axis)}${minor}</g>`;
  });
  return [renderPlotClip(scene), under];
}

/** The emphasised values of one axis inside its domain, once each. */
function renderEmphasis(scene: LineScene, axis: DrawnAxis) {
  const { grid } = axis.options;
  const { min, max } = axis.domain;
  const entries = new Map(
    (grid?.emphasize ?? []).map((entry) =>
      typeof entry === 'number'
        ? [entry, undefined]
        : [entry.value, entry.label],
    ),
  );
  return [...entries]
    .filter(([value]) => value >= min && value <= max)
    .map(([value, label]) => {
      const y = axis.at(value);
      const x = axis.isEnd ? scene.left + scene.pw - 4 : scene.left + 4;
      return svg`${renderRule(scene, 'emphasis-line', y, grid!.emphasizeStyle)}${
        label
          ? svg`<text class="emphasis-label" x=${x} y=${y - 4} text-anchor=${axis.isEnd ? 'end' : 'start'}>${label}</text>`
          : nothing
      }`;
    });
}

/** What lies over the gridlines and under the series: the zero line and emphasised values. */
export function renderAxisRules(scene: LineScene) {
  return getDrawnAxes(scene).map((axis) => {
    const { zeroLine } = axis.options;
    const { min, max } = axis.domain;
    const zero =
      zeroLine && min <= 0 && max >= 0
        ? renderRule(scene, 'zero-line', axis.at(0), zeroLine)
        : nothing;
    return svg`<g class="rules">${zero}${renderEmphasis(scene, axis)}</g>`;
  });
}
