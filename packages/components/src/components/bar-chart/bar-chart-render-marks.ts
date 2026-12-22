// Zero marks, stack totals, guides, patterns and brushes.
import { nothing, svg } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { renderPattern } from './bar-chart-encoding.js';
import { color } from './bar-chart-conditional.js';
import { renderGrid } from './bar-chart-annotations.js';
import { type BarShape } from './bar-chart-layout.js';
import { handleBarPress } from './bar-chart-bar-events.js';
import { getDirection, formatValue, getSeriesList, getSeriesColor, getShapeColor } from './bar-chart-series-style.js';
import { getRawCategory, formatCategory, getTongue } from './bar-chart-series-text.js';
import { getUid } from './bar-chart-feature-load.js';
import { setHoveredBar } from './bar-chart-selection.js';
import type { BarChartView } from './bar-chart-view-types.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Band shade and axis labels under the pointer. */
export function renderPointer(chart: BarChartHost, shape: BarShape | undefined, under: boolean) {
  const options = chart.tooltipOptions;
  const geometry = chart.notes.geometry;
  if (!shape || !geometry) return nothing;
  const { plot, band, bandStart } = geometry;
  const horizontal = getDirection(chart) === 'horizontal';
  const start = bandStart(shape.category);
  if (under)
    return options?.band
      ? svg`<rect class="band-highlight"
          x=${horizontal ? plot.x : start} y=${horizontal ? start : plot.y}
          width=${horizontal ? plot.width : band}
          height=${horizontal ? band : plot.height}></rect>`
      : nothing;
  if (!options?.axisLabels) return nothing;
  const middle = start + band / 2;
  const end = horizontal
    ? shape.x + (shape.value < 0 ? 0 : shape.width)
    : shape.y + (shape.value < 0 ? shape.height : 0);
  const tag = (text: string, x: number, y: number) => {
    const wide = text.length * 7 + 10;
    return svg`<g class="axis-pointer">
      <rect x=${x - wide / 2} y=${y - 9} width=${wide} height="18" rx="3"></rect>
      <text x=${x} y=${y} text-anchor="middle" dominant-baseline="middle">${text}</text>
    </g>`;
  };
  return svg`${tag(
    formatCategory(chart, shape.category),
    horizontal ? plot.x - 24 : middle,
    horizontal ? middle : plot.y + plot.height + 12,
  )}${tag(
    formatValue(chart, shape.value),
    horizontal ? end : plot.x - 20,
    horizontal ? plot.y + plot.height + 12 : end,
  )}`;
}

/** Returns the pattern keys of the chart. */
export function getPatternKeys(chart: BarChartHost): string[] {
  return [
    ...new Set(
      [...chart.styles_.keys()].flatMap((id) => {
        const style = chart.styles_.get(id)!;
        if (!style.pattern) return [];
        const shape = chart.shapes.find((s) => s.id === id)!;
        return [`${style.pattern} ${getShapeColor(chart, shape)}`];
      }),
    ),
  ];
}

/** Draws the grid lines of the chart. */
export function renderGridLines(chart: BarChartHost, layer: 'below' | 'above') {
  if (chart.adapt?.hides('grid')) return nothing;
  const options = chart.gridLines;
  if (!options || (options.layer ?? 'below') !== layer) return nothing;
  return renderGrid(chart.notes.geometry, options);
}

/** Draws the patterns of the chart. */
export function renderPatterns(chart: BarChartHost) {
  return svg`<defs>${getSeriesList(chart).map((item, i) =>
    item.pattern
      ? renderPattern(`${getUid(chart)}-p${i}`, item.pattern, getSeriesColor(chart, i))
      : nothing,
  )}${getPatternKeys(chart).map((key, i) => {
    const [kind, ...color] = key.split(' ');
    return renderPattern(
      `${getUid(chart)}-e${i}`,
      kind as 'dots',
      color.join(' '),
    );
  })}</defs>`;
}

/** Returns the encoding lines of the chart. */
export function getEncodingLines(chart: BarChartHost): number[] {
  const { lines, threshold, bands } = chart.encoding ?? {};
  if (!lines) return [];
  const edges = (bands ?? []).flatMap((b) => [b.from, b.to]);
  return [...new Set([threshold?.value, ...edges])].filter(
    (v): v is number => v !== undefined,
  );
}

/** Draws the value marks of the chart. */
export function renderValueMarks(chart: BarChartHost, view: BarChartView) {
  const { horizontal, scale, plot } = view;
  return svg`        <g aria-hidden="true">
        ${getEncodingLines(chart).map(
          (value) =>
            svg`<line class="threshold-line"
              x1=${horizontal ? scale(value) : plot.x}
              x2=${horizontal ? scale(value) : plot.x + plot.width}
              y1=${horizontal ? plot.y : scale(value)}
              y2=${horizontal ? plot.y + plot.height : scale(value)}></line>`,
        )}
        ${renderZeroMarks(chart, view)} ${renderStackTotals(chart, view)}
      </g>`;
}

/** Draws the zero marks of the chart. */
export function renderZeroMarks(chart: BarChartHost, view: BarChartView) {
  const { horizontal } = view;
  return chart.zeroValueDisplay === 'none'
            ? nothing
            : chart.shapes
                .filter((shape) => shape.value === 0)
                .map((shape) =>
                  chart.zeroValueDisplay === 'label'
                    ? svg`<text class="zero-mark" x=${shape.x + (horizontal ? 4 : shape.width / 2)}
                        y=${horizontal ? shape.y + shape.height / 2 : shape.y - 4}
                        text-anchor=${horizontal ? 'start' : 'middle'}>${formatValue(chart, 0)}</text>`
                    : svg`<rect class="zero-mark" x=${shape.x} y=${horizontal ? shape.y : shape.y - 1}
                        width=${horizontal ? 2 : shape.width} height=${horizontal ? shape.height : 2}
                        style="fill:${getShapeColor(chart, shape)}"></rect>`,
                );
}

/** Draws the stack totals of the chart. */
export function renderStackTotals(chart: BarChartHost, view: BarChartView) {
  const { totals, layout, valueAxis, horizontal } = view;
  return totals
            ? layout.stackTotals.map((total) => {
                const options = chart.stackLabels ?? {};
                const gap = options.offset ?? 4;
                const down = total.value < 0 !== Boolean(valueAxis.reverse);
                const text =
                  options.formatter?.(
                    total.value,
                    getRawCategory(chart, total.category),
                  ) ??
                  (options.format
                    ? new Intl.NumberFormat(
                        getTongue(chart) || undefined,
                        options.format,
                      ).format(total.value)
                    : formatValue(chart, total.value));
                return svg`<text class="stack-total" part="stack-total"
                    style=${styleMap({
                      fill: options.style?.color ?? '',
                      'font-size': options.style?.fontSize ?? '',
                      'font-weight': options.style?.fontWeight ?? '',
                    })}
                    x=${horizontal ? total.end + (down ? -gap : gap) : total.along}
                    y=${horizontal ? total.along : total.end + (down ? gap + 8 : -gap)}
                    text-anchor=${horizontal ? (down ? 'end' : 'start') : 'middle'}
                    dominant-baseline=${horizontal ? 'middle' : 'auto'}>${text}</text>`;
              })
            : nothing;
}

/** Draws the hit columns of the chart. */
export function renderHitColumns(chart: BarChartHost, view: BarChartView) {
  const { horizontal, plot, bandStart, band } = view;
  return chart.interaction?.hit === 'column'
          ? chart.rows.map((_, i) => {
              const target = () => chart.shapes.find((s) => s.category === i);
              return svg`<rect class="hit-column"
                x=${horizontal ? plot.x : bandStart(i)}
                y=${horizontal ? bandStart(i) : plot.y}
                width=${horizontal ? plot.width : band}
                height=${horizontal ? band : plot.height}
                @pointerenter=${() => setHoveredBar(chart, target()?.id)}
                @click=${(event: Event) => {
                  event.stopPropagation();
                  const shape = target();
                  if (shape) handleBarPress(chart, shape, event);
                }}></rect>`;
            })
          : nothing;
}

/** Draws the brushes of the chart. */
export function renderBrushes(chart: BarChartHost, view: BarChartView) {
  const { horizontal, plot } = view;
  return svg`        ${
        chart.brushing
          ? svg`<rect class="brush select-brush" part="brush"
              x=${chart.brushing.x0} y=${chart.brushing.y0}
              width=${chart.brushing.x1 - chart.brushing.x0}
              height=${chart.brushing.y1 - chart.brushing.y0}></rect>`
          : nothing
      }
      ${
        chart.zoomer.brush
          ? svg`<rect class="brush"
              x=${horizontal ? plot.x : plot.x + chart.zoomer.brush[0] * plot.width}
              y=${horizontal ? plot.y + chart.zoomer.brush[0] * plot.height : plot.y}
              width=${horizontal ? plot.width : (chart.zoomer.brush[1] - chart.zoomer.brush[0]) * plot.width}
              height=${horizontal ? (chart.zoomer.brush[1] - chart.zoomer.brush[0]) * plot.height : plot.height}></rect>`
          : nothing
      }`;
}
