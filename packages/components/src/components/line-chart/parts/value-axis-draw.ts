/** Tick marks and titles of the axes, over the gridlines. */
import { nothing, svg } from 'lit';
import type { LineScene } from '../line-chart-scene.js';
import { getYLabel } from '../line-chart-label-text.js';
import { getDrawnAxes, type DrawnAxis } from './value-axis-axes.js';
import { renderCategoryMarks, renderValueMarks } from './value-axis-marks.js';
import { getTitle, getTitleName } from './value-axis-title-text.js';
import { renderCategoryTitle, renderValueTitle } from './value-axis-titles.js';

/** One axis group, named by its title when it has one. */
function renderGroup(name: string | undefined, content: unknown) {
  return svg`<g class="axis" part="axis" role=${name ? 'group' : nothing} aria-label=${name ?? nothing} aria-hidden=${name ? nothing : 'true'}>${content}</g>`;
}

/** The labels of the minor ticks a log axis names. */
function renderMinorLabels(scene: LineScene, axis: DrawnAxis) {
  const x = axis.isEnd ? scene.left + scene.pw + 6 : scene.left - 8;
  const gap = axis.isEnd ? scene.gaps.y2 : -scene.gaps.y;
  return (axis.domain.labelled ?? []).map(
    (value) =>
      svg`<text class="minor-label" x=${x + gap} y=${axis.at(value)} dy="0.35em" text-anchor=${axis.isEnd ? 'start' : 'end'}>${getYLabel(scene.chart, value, 0, { ...axis.domain, step: value, ticks: [value] }, axis.options.labels)}</text>`,
  );
}

/** Tick marks and axis titles. */
export function renderAxisOver(scene: LineScene) {
  const values = getDrawnAxes(scene).map((axis) => {
    const title = getTitle(axis.options.title);
    const marks = svg`<g aria-hidden="true">${renderValueMarks(scene, axis)}${renderMinorLabels(scene, axis)}</g>`;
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
