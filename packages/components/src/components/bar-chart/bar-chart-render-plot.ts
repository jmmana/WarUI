// The SVG element of the chart and its layers.
import { renderSvgTitle } from '../../base/svg-title.js';
import { html, nothing, svg } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { waterfallConnectors } from './bar-chart-waterfall.js';
import { handlePlotWheel, handlePlotDown, handlePlotMove, handlePlotUp, handlePlotCancel, handlePlotKey, handlePlotDoubleClick, handlePlotLeave, handlePlotClick } from './bar-chart-plot-events.js';
import { renderAxisLayer } from './bar-chart-render-axis.js';
import { renderBars } from './bar-chart-render-bars.js';
import { renderValueMarks, renderHitColumns, renderBrushes, renderPointer, renderGridLines, renderPatterns } from './bar-chart-render-marks.js';
import { renderValueLabels, renderNullLabels } from './bar-chart-render-labels.js';
import { renderControlsBelow, renderTables, renderSummaries, renderZoomButtons, renderExportTools } from './bar-chart-render-footer.js';
import { getSeriesList, getSeriesColor } from './bar-chart-series-style.js';
import { formatSummary, formatText } from './bar-chart-series-text.js';
import { getUid } from './bar-chart-feature-load.js';
import type { BarChartView } from './bar-chart-view-types.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Draws the chart of the chart. */
export function renderChart(chart: BarChartHost, view: BarChartView) {
  const { rail, width, height } = view;
  return html`${chart.driller.render((key) => formatText(chart, key))}
    ${
      chart.adapt?.hides('toolbar')
        ? nothing
        : (chart.tools?.render(width + rail) ?? nothing)
    }
    ${renderZoomButtons(chart)} ${renderExportTools(chart)}
    ${chart.live.controls()} ${chart.perf.controls()}
    <svg
      part="svg"
      role=${
        chart.accessibility?.roleStructure === 'graphics'
          ? 'graphics-document'
          : 'group'
      }
      aria-labelledby="${getUid(chart)}-title"
      aria-describedby="${getUid(chart)}-desc"
      style=${getPlotStyle(chart)}
      width=${width}
      height=${height}
      viewBox="0 0 ${width} ${height}"
      class="${chart.zoomer.enabled ? 'zoomable' : ''} ${
        chart.appearance?.classNames?.plot ?? ''
      }"
      @animationstart=${chart.motionStart}
      @animationend=${chart.motionEnd}
      @animationcancel=${chart.motionEnd}
      @wheel=${{
        handleEvent: (event: WheelEvent) => handlePlotWheel(chart, event),
        passive: false,
      }}
      @pointerdown=${(event: PointerEvent) => handlePlotDown(chart, event)}
      @pointermove=${(event: PointerEvent) => handlePlotMove(chart, event)}
      @pointerup=${(event: PointerEvent) => handlePlotUp(chart, event)}
      @pointercancel=${(event: PointerEvent) => handlePlotCancel(chart, event)}
      @keydown=${(event: KeyboardEvent) => handlePlotKey(chart, event)}
      @dblclick=${(event: Event) => handlePlotDoubleClick(chart, event)}
      @pointerenter=${() => chart.live.hold('hover', true)}
      @focusin=${() => chart.live.hold('focus', true)}
      @focusout=${() => chart.live.hold('focus', false)}
      @pointerleave=${() => handlePlotLeave(chart)}
      @click=${(event: MouseEvent) => handlePlotClick(chart, event)}
    >
      ${renderPlotContent(chart, view)}
    </svg>
    ${renderControlsBelow(chart)} ${renderTables(chart)}
    ${renderSummaries(chart, view)}`;
}

/** Returns the plot style of the chart. */
export function getPlotStyle(chart: BarChartHost) {
  return styleMap({
        '--war-barchart-dim-opacity':
          chart.hover?.dimOpacity?.toString() ?? '',
        '--war-bar-hover-fill': chart.hover?.fill ?? '',
        '--war-bar-hover-stroke': chart.hover?.stroke ?? '',
        cursor: chart.interaction?.cursor?.plot ?? '',
      });
}

/** Draws the plot content of the chart. */
export function renderPlotContent(chart: BarChartHost, view: BarChartView) {
  const { horizontal, plot, overlay, hoveredShape, valueAxis, base, bandStart, band } = view;
  return svg`
      ${renderSvgTitle(chart.ariaLabel ?? chart.label, `${getUid(chart)}-title`)}
      <desc id="${getUid(chart)}-desc">${chart.description} ${formatSummary(chart)}</desc>
      ${renderPatterns(chart)}
      ${chart.look?.defs(
        getUid(chart),
        getSeriesList(chart).length,
        (i) => getSeriesColor(chart, i),
        horizontal,
        plot,
      )}
      ${renderPointer(chart, hoveredShape, true)}
      ${renderGridLines(chart, 'below')} ${overlay('below')}
      ${chart.notes.under()}
      ${renderAxisLayer(chart, view)}
      ${chart.perf.canvas()} ${renderBars(chart, view)}
      ${renderValueMarks(chart, view)}
      ${
        chart.layout === 'waterfall' && chart.waterfall?.connectors
          ? svg`<g class="connectors" aria-hidden="true">${waterfallConnectors(
              chart.shapes,
              horizontal,
            ).map(
              (l) =>
                svg`<line x1=${l.x1} y1=${l.y1} x2=${l.x2} y2=${l.y2}
                  stroke="var(--war-color-text-muted, currentColor)"
                  stroke-width="1"
                  stroke-dasharray=${chart.waterfall?.connectorDash ?? nothing}></line>`,
            )}</g>`
          : nothing
      }
      ${overlay('above')}
      ${
        chart.adapt?.hides('dataLabels')
          ? nothing
          : renderValueLabels(chart, plot, Boolean(valueAxis.reverse))
      }
      <g aria-hidden="true">${renderNullLabels(chart, base, bandStart, band)}</g>
      ${renderGridLines(chart, 'above')} ${chart.notes.over()}
      ${renderPointer(chart, hoveredShape, false)}
      ${renderHitColumns(chart, view)}
      <g class="plugin-layer"></g>
      ${chart.editor.overlay()} ${chart.live.overlay()}
      ${renderBrushes(chart, view)}`;
}
