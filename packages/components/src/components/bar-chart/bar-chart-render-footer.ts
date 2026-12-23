// Controls, tables and summaries around the plot.
import { getChartPart, renderPartFailure } from './bar-chart-feature-gate.js';
type EncodingPart = typeof import('./features/encoding.js');
import { html, nothing } from 'lit';
import { rowTotal } from './bar-chart-data.js';
import { type DataIssue } from './bar-chart-pipeline.js';
import { isRtl } from './bar-chart-i18n.js';
import { renderTooltip } from './bar-chart-render-tooltip.js';
import { renderSeriesLegend } from './bar-chart-render-legend.js';
import { formatValue } from './bar-chart-series-style.js';
import { formatSummary, getTongue, isMirrored, formatText, formatAxisSummary } from './bar-chart-series-text.js';
import type { BarChartView } from './bar-chart-view-types.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Draws the export tools of the chart. */
export function renderExportTools(chart: BarChartHost) {
  const items = chart.exportOptions?.toolbar;
  if (!items?.length) return nothing;
  return html`<div class="tools export">
    ${items.map((item) =>
      typeof item === 'string'
        ? html`<button
            type="button"
            data-export=${item}
            @click=${() => chart.exportChart(item)}
          >
            ${formatText(chart, item)}
          </button>`
        : html`<button type="button" @click=${item.run}>
            ${item.label}
          </button>`,
    )}
  </div>`;
}

/** Draws the zoom buttons of the chart. */
export function renderZoomButtons(chart: BarChartHost) {
  if (!chart.zoomer.enabled || !chart.zoom?.buttons) return nothing;
  const button = (key: string, symbol: string, run: () => void) =>
    html`<button
      type="button"
      data-zoom=${key}
      aria-label=${formatText(chart, key)}
      title=${formatText(chart, key)}
      @click=${run}
    >
      ${symbol}
    </button>`;
  return html`<div class="tools">
    ${button('zoomIn', '+', () => chart.zoomBy(0.8))}
    ${button('zoomOut', '−', () => chart.zoomBy(1.25))}
    ${button('previous', '‹', () => chart.zoomBack())}
    ${button('next', '›', () => chart.zoomForward())}
    ${chart.zoomer.changed ? button('reset', '⟲', () => chart.resetZoom()) : nothing}
  </div>`;
}

/** Draws the controls below of the chart. */
export function renderControlsBelow(chart: BarChartHost) {
  return html`      ${chart.zoomer.render(
      chart.allRows.map((row) =>
        row.values.reduce<number>((sum, v) => sum + (v ?? 0), 0),
      ),
      (key) => formatText(chart, key),
    )}
    ${renderTooltip(chart)} ${getChartPart<EncodingPart>(chart, 'encoding')?.renderEncodingLegend(chart) ?? nothing}
    ${
      chart.legend && !chart.adapt?.hides('legend')
        ? renderSeriesLegend(chart)
        : nothing
    }
    ${
      chart.tableToggle
        ? html`<button
            type="button"
            class="table-toggle"
            aria-expanded=${String(chart.showDataTable)}
            @click=${() => (chart.showDataTable = !chart.showDataTable)}
          >
            ${formatText(chart, chart.showDataTable ? 'hideTable' : 'showTable')}
          </button>`
        : nothing
    }`;
}

/** Draws the tables of the chart. */
export function renderTables(chart: BarChartHost) {
  return html`      ${chart.showDataTable ? chart.renderFeature('table') : nothing}
    ${
      chart.accessibleTable && !chart.showDataTable
        ? html`<div
            class="visually-hidden"
            lang=${getTongue(chart) || nothing}
            dir=${isMirrored(chart) || (!chart.textDirection && getTongue(chart) !== '' && isRtl(getTongue(chart))) ? 'rtl' : 'ltr'}
          >
            ${chart.renderFeature('table')}
          </div>`
        : nothing
    }
    ${renderPartFailure(chart)}
    ${chart.notes.below()} ${chart.editor.below()}
    ${chart.tools?.overlay() ?? nothing} ${chart.access?.overlay() ?? nothing}
    ${chart.adapt?.overlay() ?? nothing}`;
}

/** Draws the summaries of the chart. */
export function renderSummaries(chart: BarChartHost, view: BarChartView) {
  const { combo, sums } = view;
  return html`<p class="sr">${formatSummary(chart)}</p>
    <p class="sr plugin-summary"></p>
    ${
      combo && chart.overlays
        ? html`<p class="sr overlay-summary">
            ${chart.overlays.summary(combo, chart.rows, sums, (v) => formatValue(chart, v))}
          </p>`
        : nothing
    }
    <p class="sr axis-summary">${formatAxisSummary(chart)}</p>
    <p class="sr value-axis-summary">${chart.describeValueAxis()}</p>
    <p class="sr data-summary">
      ${chart.perf.summary(chart.rows.map(rowTotal))}
    </p>
    <p class="sr" role="status">${chart.notice}</p>
    ${chart.debugPanel ? renderIssues(chart) : nothing}`;
}

/** Draws the issues of the chart. */
export function renderIssues(chart: BarChartHost) {
  const groups = new Map<string, DataIssue[]>();
  for (const issue of chart.dataIssues)
    groups.set(issue.reason, [...(groups.get(issue.reason) ?? []), issue]);
  return html`<section class="debug-panel" part="debug-panel">
    ${[...groups].map(
      ([reason, list]) =>
        html`<h4>${reason} (${list.length})</h4>
          <ul>
            ${list.map(
              (i) =>
                html`<li>
                  row ${i.rowIndex}, ${i.field}: ${String(i.raw)}
                </li>`,
            )}
          </ul>`,
    )}
  </section>`;
}
