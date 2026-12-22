// Value and category axes.
import { nothing, svg } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { glyphPath } from './bar-chart-breaks.js';
import { renderCategoryAxis } from './bar-chart-axis.js';
import { getDirection, formatFor, getSeriesList, getSeriesColor } from './bar-chart-series-style.js';
import { getRawCategory } from './bar-chart-series-text.js';
import { emitLabelEvent, handleLabelKey } from './bar-chart-hosts-drill.js';
import { createBarEvent } from './bar-chart-selection.js';
import type { BarChartView } from './bar-chart-view-types.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Draws the axis titles of the chart. */
export function renderAxisTitles(chart: BarChartHost, plot: { x: number; y: number; width: number; height: number }, width: number, height: number, labelEnd: boolean) {
  const horizontal = getDirection(chart) === 'horizontal';
  const category = chart.adapt?.hides('categoryTitle')
    ? undefined
    : chart.categoryAxis?.title;
  const value = chart.adapt?.hides('valueTitle')
    ? undefined
    : chart.valueAxis?.title;
  const side = horizontal ? category : value;
  const bottom = horizontal ? value : category;
  const sideX = (horizontal ? labelEnd : chart.valueAxis?.position === 'end')
    ? width - 10
    : 10;
  const middle = plot.y + plot.height / 2;
  return svg`${
    side
      ? svg`<text class="axis-title" part="axis-title" x=${sideX} y=${middle}
          transform="rotate(-90 ${sideX} ${middle})" text-anchor="middle">${side}</text>`
      : nothing
  }${
    bottom
      ? svg`<text class="axis-title" part="axis-title" x=${plot.x + plot.width / 2}
          y=${!horizontal && labelEnd ? 12 : height - 4} text-anchor="middle">${bottom}</text>`
      : nothing
  }`;
}

/** Draws the axis layer of the chart. */
export function renderAxisLayer(chart: BarChartHost, view: BarChartView) {
  const { categoryAxis, levels } = view;
  return svg`
      <g
        aria-hidden=${
          chart.editing?.reorderable ||
          categoryAxis.interactive ||
          levels.some((l) => l.collapsible)
            ? nothing
            : 'true'
        }
        @pointerleave=${() => (chart.hoveredLabel = undefined)}
      >
        ${renderTickMarks(chart, view)} ${renderExtraAxes(chart, view)}
        ${renderScaleMarks(chart, view)} ${renderCategoryLabels(chart, view)}
        ${renderBaseline(chart, view)}
      </g>`;
}

/** Draws the tick marks of the chart. */
export function renderTickMarks(chart: BarChartHost, view: BarChartView) {
  const { ticks, scale, horizontal, plot, tickPlan, valueSide } = view;
  return ticks.map((tick, tickIndex) => {
          const at = scale(tick);
          return svg`${
            chart.grid
              ? svg`<line class="grid-line" part="grid-line"
                  x1=${horizontal ? at : plot.x} x2=${horizontal ? at : plot.x + plot.width}
                  y1=${horizontal ? plot.y : at} y2=${horizontal ? plot.y + plot.height : at}></line>`
              : nothing
          }${
            tickPlan.hidden.has(tickIndex) || chart.valueAxis?.hidden
              ? nothing
              : svg`<text class="value-tick" part="tick"
            x=${horizontal ? at : valueSide ? plot.x + plot.width + 6 : plot.x - 6} y=${horizontal ? plot.y + plot.height + 16 : at}
            text-anchor=${tickPlan.rotation ? 'end' : horizontal ? 'middle' : valueSide ? 'start' : 'end'}
            transform=${tickPlan.rotation ? `rotate(${tickPlan.rotation} ${horizontal ? at : valueSide ? plot.x + plot.width + 6 : plot.x - 6} ${horizontal ? plot.y + plot.height + 16 : at})` : nothing}
            dominant-baseline=${horizontal ? 'auto' : 'middle'}>${tickPlan.texts[tickIndex]}</text>`
          }`;
        });
}

/** Draws the extra axes of the chart. */
export function renderExtraAxes(chart: BarChartHost, view: BarChartView) {
  const { layout, horizontal, plot } = view;
  return layout.axes.map((axis) => {
          if (!axis.visible) return nothing;
          const spec = (chart.valueAxes ?? [])[axis.index];
          const tinted = spec?.colorMatch
            ? getSeriesColor(chart, getSeriesList(chart).findIndex((i) => i.valueAxisId === spec.id),
              )
            : undefined;
          const say = (value: number) =>
            `${spec?.prefix ?? ''}${formatFor(chart, spec, value)}${spec?.suffix ?? ''}`;
          const fixed = horizontal
            ? axis.side === 'end'
              ? plot.y - axis.distance - 6
              : plot.y + plot.height + 16 + axis.distance
            : axis.side === 'end'
              ? plot.x + plot.width + axis.distance + 6
              : plot.x - axis.distance - 6;
          return svg`<g class="second-axis-group" data-axis=${axis.id} aria-hidden="true">
            ${axis.ticks.map((tick) => {
              const at = axis.scale(tick);
              return svg`<text class="value-tick second-axis" part="tick"
                fill=${tinted ?? nothing}
                x=${horizontal ? at : fixed} y=${horizontal ? fixed : at}
                text-anchor=${horizontal ? 'middle' : axis.side === 'end' ? 'start' : 'end'}
                dominant-baseline=${horizontal ? 'auto' : 'middle'}>${say(tick)}</text>`;
            })}
            ${
              spec?.title
                ? svg`<text class="axis-title second-axis-title" fill=${tinted ?? nothing}
                    x=${horizontal ? plot.x + plot.width / 2 : fixed + (axis.side === 'end' ? axis.size - 12 : -(axis.size - 12))}
                    y=${horizontal ? fixed + (axis.side === 'end' ? -12 : 12) : plot.y + plot.height / 2}
                    text-anchor="middle">${spec.title}</text>`
                : nothing
            }
          </g>`;
        });
}

/** Draws the scale marks of the chart. */
export function renderScaleMarks(chart: BarChartHost, view: BarChartView) {
  const { breaks, horizontal, scale, plot, minor } = view;
  return svg`          ${breaks.flatMap((b) =>
          [b.from, b.to].map(
            (value) =>
              svg`<path class="axis-break" part="axis-break" fill="none" d=${glyphPath(
                b.style,
                horizontal ? scale(value) : plot.x,
                horizontal ? plot.y : scale(value),
                horizontal ? plot.height : plot.width,
                horizontal,
              )}></path>`,
          ),
        )}
        ${minor.map((tick) => {
          const at = scale(tick);
          const edge = horizontal ? plot.y + plot.height : plot.x;
          return svg`<line class="axis minor-tick"
            x1=${horizontal ? at : edge - 3} x2=${horizontal ? at : edge}
            y1=${horizontal ? edge : at} y2=${horizontal ? edge + 3 : at}></line>`;
        })}`;
}

/** Draws the category labels of the chart. */
export function renderCategoryLabels(chart: BarChartHost, view: BarChartView) {
  const { categoryOptions, plan, texts, horizontal, labelEnd, plot, band, bandStart, groups, hoveredShape, every, labelled } = view;
  return renderCategoryAxis({
          axis: categoryOptions,
          plan,
          names: chart.rows.map((_, i) => getRawCategory(chart, i)),
          texts,
          horizontal,
          end: labelEnd,
          plot,
          band,
          bandStart,
          groups,
          collapsed: chart.collapsedGroups,
          hovered: hoveredShape?.category ?? chart.hoveredLabel,
          selected: new Set(
            chart.shapes
              .filter((s) => chart.selectedKeys.includes(createBarEvent(chart, s).key))
              .map((s) => s.category),
          ),
          focused: Math.min(chart.focusedLabel, chart.rows.length - 1),
          skip: (i) => Boolean(i % every) || labelled?.has(i) === false,
          movable: Boolean(chart.editing?.reorderable),
          picked: chart.editor.picked?.category,
          emit: (type, i) => emitLabelEvent(chart, type, i),
          toggle: (path) => chart.toggleGroup(path),
          drag: (name, e) => chart.editor.dragLabel(name, e),
          key: (i, e) => handleLabelKey(chart, i, e),
        });
}

/** Draws the baseline of the chart. */
export function renderBaseline(chart: BarChartHost, view: BarChartView) {
  const { horizontal, base, plot, width, height, labelEnd, hoveredShape, bandStart, band } = view;
  return svg`          ${
          chart.baselineLine?.visible === false
            ? nothing
            : svg`<line class="axis baseline"
                style=${styleMap({
                  stroke: chart.baselineLine?.color ?? '',
                  'stroke-width': `${chart.baselineLine?.width ?? 1}`,
                  'stroke-dasharray': chart.baselineLine?.dash ?? '',
                })}
                x1=${horizontal ? base : plot.x}
                x2=${horizontal ? base : plot.x + plot.width}
                y1=${horizontal ? plot.y : base}
                y2=${horizontal ? plot.y + plot.height : base}></line>`
        }
        ${renderAxisTitles(chart, plot, width, height, labelEnd)}
        ${
          chart.tooltipOptions?.crosshair && hoveredShape
            ? (() => {
                const at = bandStart(hoveredShape.category) + band / 2;
                return svg`<line class="crosshair"
                  x1=${horizontal ? plot.x : at} x2=${horizontal ? plot.x + plot.width : at}
                  y1=${horizontal ? at : plot.y} y2=${horizontal ? at : plot.y + plot.height}></line>`;
              })()
            : nothing
        }`;
}
