/** Tick marks and titles of the axes, over the gridlines. */
import { nothing, svg } from 'lit';
import type { LineScene } from '../line-chart-scene.js';
import { getDrawnAxes } from './value-axis-axes.js';
import { renderCategoryMarks, renderValueMarks } from './value-axis-marks.js';
import { getTitle, getTitleName } from './value-axis-title-text.js';
import { renderCategoryTitle, renderValueTitle } from './value-axis-titles.js';

/** One axis group, named by its title when it has one. */
function renderGroup(name: string | undefined, content: unknown) {
  return svg`<g class="axis" part="axis" role=${name ? 'group' : nothing} aria-label=${name ?? nothing} aria-hidden=${name ? nothing : 'true'}>${content}</g>`;
}

/** Tick marks and axis titles. */
export function renderAxisOver(scene: LineScene) {
  const values = getDrawnAxes(scene).map((axis) => {
    const title = getTitle(axis.options.title);
    const marks = svg`<g aria-hidden="true">${renderValueMarks(scene, axis)}</g>`;
    return renderGroup(
      title && getTitleName(title),
      svg`${marks}${title ? renderValueTitle(scene, title, axis.isEnd) : nothing}`,
    );
  });
  const title = getTitle(scene.chart.xAxis?.title);
  const marks = svg`<g aria-hidden="true">${renderCategoryMarks(scene)}</g>`;
  return [
    values,
    renderGroup(
      title && getTitleName(title),
      svg`${marks}${renderCategoryTitle(scene)}`,
    ),
  ];
}
