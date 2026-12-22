// Content of the tooltip.
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { rowTotal } from './bar-chart-data.js';
import { renderTooltipBody, type TooltipRow } from './bar-chart-tooltip.js';
import { fillTemplate } from './bar-chart-interaction.js';
import { readPath, type BarShape } from './bar-chart-layout.js';
import { getShareMode, formatSeries, formatValue, getSeriesList, getSeriesLabel, getSeriesColor, getShapeColor } from './bar-chart-series-style.js';
import { getRawCategory, formatCategory, formatTooltipValue, formatHeading, isMirrored } from './bar-chart-series-text.js';
import { getUid, getComboConfig } from './bar-chart-feature-load.js';
import { isSeriesHidden, getSelectionKey } from './bar-chart-selection.js';
import type { TooltipFormat } from './bar-chart-view-types.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Draws the tooltip of the chart. */
export function renderTooltip(chart: BarChartHost) {
  const shape = chart.shapes.find((s) => s.id === chart.hovered);
  if (!shape || chart.tooltipMode === 'none') return nothing;
  const options = chart.tooltipOptions ?? {};
  const sign = options.signDisplay;
  const format = (value: number, series?: number) =>
    sign
      ? new Intl.NumberFormat(chart.locale || undefined, {
          signDisplay: sign,
        }).format(value)
      : formatSeries(chart, series, value);
  const row = (series: number) => getTooltipRow(chart, shape, series, format);
  const { everyRow, rows, extra } = getTooltipRows(chart, shape, row);
  const body = getTooltipBody(chart, shape, rows, everyRow, row, format);
  const portal = options.appendTo && options.appendTo !== 'chart';
  const template = renderTooltipBox(chart, shape, body, extra);
  if (!portal) return template;
  chart.portalContent = template;
  return nothing;
}

/** Returns the tooltip row of the chart. */
export function getTooltipRow(chart: BarChartHost, shape: BarShape, series: number, format: TooltipFormat): TooltipRow {
  const options = chart.tooltipOptions ?? {};
  const sign = options.signDisplay;
  const found = chart.shapes.find(
    (s) => s.category === shape.category && s.series === series,
  );
  const value =
    found?.value ?? chart.rows[shape.category]!.values[series] ?? null;
  const raw =
    options.showRaw && getShareMode(chart) !== 'none' && !chart.seriesField
      ? Number(
          readPath(
            chart.rows[shape.category]!.datum,
            getSeriesList(chart)[series]!.key,
          ),
        )
      : NaN;
  const own = found
    ? sign
      ? format(found.value, series)
      : formatTooltipValue(chart, found)
    : value === null
      ? '–'
      : format(value);
  return {
    label: getSeriesLabel(chart, series),
    value,
    text: Number.isFinite(raw)
      ? `${own} (${new Intl.NumberFormat(chart.locale || undefined).format(raw)})`
      : own,
    color: found ? getShapeColor(chart, found) : getSeriesColor(chart, series),
  };
}

/** Returns the tooltip rows of the chart. */
export function getTooltipRows(chart: BarChartHost, shape: BarShape, row: (series: number) => TooltipRow) {
  const options = chart.tooltipOptions ?? {};
  const everyRow = getSeriesList(chart)
    .map((_, i) => i)
    .filter((i) => options.includeHidden || !isSeriesHidden(chart, i))
    .map(row)
    .filter((r) => r.value !== null || options.nullDisplay !== 'omit')
    .map((r) =>
      r.value === null ? { ...r, text: options.nullText ?? r.text } : r,
    );
  let rows = chart.tooltipMode === 'shared' ? everyRow : [row(shape.series)];
  if (chart.tooltipMode === 'shared' && getComboConfig(chart) && chart.overlays) {
    const at = chart.rows[shape.category]!;
    rows = [
      ...rows,
      ...chart.overlays.rows(getComboConfig(chart)!, at, rowTotal(at), (v) =>
        formatValue(chart, v),
      ),
    ];
  }
  if (chart.tooltipKeys.length) {
    const picked = chart.tooltipKeys.flatMap((key) => {
      const found = chart.shapes.find((s) => getSelectionKey(chart, s) === key);
      return found ? [found] : [];
    });
    const spread = new Set(picked.map((s) => s.category)).size > 1;
    rows = picked.map((s) => ({
      label: spread
        ? `${formatCategory(chart, s.category)} · ${getSeriesLabel(chart, s.series)}`
        : getSeriesLabel(chart, s.series),
      value: s.value,
      text: formatTooltipValue(chart, s),
      color: getShapeColor(chart, s),
    }));
  }
  const extra = options.maxRows ? rows.length - options.maxRows : 0;
  if (extra > 0) rows = rows.slice(0, options.maxRows);
  return { everyRow, rows, extra };
}

/** Returns the tooltip body of the chart. */
export function getTooltipBody(chart: BarChartHost, shape: BarShape, rows: TooltipRow[], everyRow: TooltipRow[], row: (series: number) => TooltipRow, format: TooltipFormat): unknown {
  const options = chart.tooltipOptions ?? {};
  const own = row(shape.series);
  let body: unknown;
  if (options.render)
    body = options.render({
      category: getRawCategory(chart, shape.category),
      series: own.label,
      value: shape.value,
      datum: shape.datum,
      rows,
    });
  else if (options.template)
    body = fillTemplate(
      options.template.slice(0, chart.limits?.maxTemplateLength ?? Infinity),
      {
        category: formatHeading(chart, shape.category),
        series: own.label,
        value: own.text,
        rows: rows
          .map((r) => `${r.label}: ${r.text}`.replace(/[<&]/g, ''))
          .join('<br>'),
      },
    );
  else
    body = renderTooltipBody(
      formatHeading(chart, shape.category),
      rows,
      everyRow,
      options,
      format,
    );
  return body;
}

/** Draws the tooltip box of the chart. */
export function renderTooltipBox(chart: BarChartHost, shape: BarShape, body: unknown, extra: number) {
  const options = chart.tooltipOptions ?? {};
  return html`<div
    class="tooltip ${options.transition === 'fade' ? 'fade' : ''} ${
      chart.pinned && options.pinnable ? 'pinned' : ''
    } ${options.className ?? ''}"
    part="tooltip"
    role="tooltip"
    id="${getUid(chart)}-tip"
    dir=${isMirrored(chart) ? 'rtl' : nothing}
    style=${styleMap({
      left: `${shape.x + shape.width / 2}px`,
      top: `${shape.y}px`,
      ...(options.zIndex === undefined
        ? {}
        : { 'z-index': String(options.zIndex) }),
    })}
  >
    ${body}
    ${
      extra > 0
        ? html`<div class="tooltip-more">
            ${options.moreLabel?.(extra) ?? `+${extra} more`}
          </div>`
        : nothing
    }
    ${
      chart.pinned && options.pinnable
        ? html`<button
            type="button"
            class="tooltip-close"
            aria-label="Close"
            @click=${() => chart.hideTooltip()}
          >
            ×
          </button>`
        : nothing
    }
  </div>`;
}
