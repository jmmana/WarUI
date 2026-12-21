/** Value labels of `war-bar-chart`: placement, fitting and collisions. */
import { nothing, svg } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { BarShape } from './bar-chart-layout.js';

export type {
  LabelBox,
  LabelOptions,
  PlacedLabel,
} from './bar-chart-labels-spot.js';
export { computeSpot as labelSpot } from './bar-chart-labels-spot.js';
export { computeLabels as layoutLabels } from './bar-chart-labels-place.js';
export {
  computeRatio as contrastRatio,
  renderContrast as paintContrast,
  computePercentages as percentages,
} from './bar-chart-labels-contrast.js';
import { measureOf } from './bar-chart-labels-place.js';
import type { PlacedLabel } from './bar-chart-labels-spot.js';

/** Renders the labels. */
export function renderLabels(
  labels: readonly PlacedLabel[],
  actions: {
    click: (shape: BarShape) => void;
    hover: (shape: BarShape) => void;
    emphasised: (shape: BarShape) => boolean;
  },
) {
  return labels.map((label) => {
    if (!label.visible) return nothing;
    const { options, shape, box } = label;
    const style = options.style ?? {};
    const auto = style.color === 'auto';
    const turn = options.rotation;
    // Extra lines grow away from the anchor, so the first one moves up.
    const extra = (label.lines.length - 1) * measureOf(options) * 1.2;
    const y =
      label.y -
      (label.baseline === 'auto'
        ? extra
        : label.baseline === 'middle'
          ? extra / 2
          : 0);
    return svg`<g
      class="label ${options.interactive ? 'interactive' : ''} ${options.interactive && actions.emphasised(shape) ? 'emphasis' : ''}"
      transform=${turn ? `rotate(${turn} ${label.x} ${label.y})` : nothing}
      pointer-events=${options.interactive ? 'auto' : 'none'}
      @click=${options.interactive ? () => actions.click(shape) : undefined}
      @pointerenter=${options.interactive ? () => actions.hover(shape) : undefined}>${
        style.background
          ? svg`<rect class="label-box" x=${box.x - 2} y=${box.y - 1}
              width=${box.width + 4} height=${box.height + 2} rx="3"
              style=${styleMap({ fill: style.background })}></rect>`
          : nothing
      }<text class="value-label ${label.inside && !style.color && !style.background ? 'inside' : ''}"
        part="value-label" x=${label.x} y=${y}
        data-shape=${shape.id} data-value=${shape.value}
        data-auto=${auto ? (label.inside ? shape.id : '') : nothing}
        text-anchor=${label.anchor} dominant-baseline=${label.baseline}
        style=${styleMap({
          fill: auto ? '' : (style.color ?? ''),
          'font-size': style.fontSize ?? '',
          'font-weight': style.fontWeight ?? '',
        })}>${label.lines.map((line, i) =>
          i
            ? svg`<tspan x=${label.x} dy="1.2em">${line}</tspan>`
            : svg`<tspan>${line}</tspan>`,
        )}</text></g>`;
  });
}
