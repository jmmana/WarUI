/** Draws the category labels a layout chose. */
import { nothing, svg } from 'lit';
import { renderSvgTitle } from '../../../base/svg-title.js';
import type { LineScene } from '../line-chart-scene.js';
import type { CategoryLayout } from './category-labels.js';

/** True when the category labels are laid out by this part. */
export function isCategoryLaidOut(
  labels: Record<string, unknown> | undefined,
): boolean {
  return ['overflow', 'maxWidth', 'maxLines', 'autoSkip'].some(
    (key) => labels?.[key] !== undefined,
  );
}

/** The labels under the plot; a cut one carries its whole text. */
export function renderCategoryLabels(scene: LineScene, layout: CategoryLayout) {
  const { rotation } = layout;
  const y = scene.top + scene.ph + scene.gaps.x + (rotation ? 10 : 16);
  return layout.items.map(({ index, lines, full }) => {
    const x = scene.xAt(index);
    const anchor = !rotation ? 'middle' : rotation < 0 ? 'end' : 'start';
    return svg`<text x=${x} y=${y} dy=${rotation ? '0.35em' : nothing} text-anchor=${anchor} transform=${rotation ? `rotate(${rotation} ${x} ${y})` : nothing} aria-label=${full ?? nothing}>${full ? renderSvgTitle(full) : nothing}${lines.map(
      (line, i) => svg`<tspan x=${x} dy=${i ? 14 : nothing}>${line}</tspan>`,
    )}</text>`;
  });
}
