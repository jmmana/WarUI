/** Tooltip body of `war-bar-chart`. */
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarBarChartTooltip } from './bar-chart-types.js';

export interface TooltipRow {
  label: string;
  value: number | null;
  text: string;
  color: string;
}

export function tooltipRows(
  rows: readonly TooltipRow[],
  options: WarBarChartTooltip,
): TooltipRow[] {
  const sign = options.sort === 'asc' ? 1 : options.sort === 'desc' ? -1 : 0;
  return sign
    ? [...rows].sort((a, b) => sign * ((a.value ?? 0) - (b.value ?? 0)))
    : [...rows];
}

export function renderTooltipBody(
  heading: string,
  rows: readonly TooltipRow[],
  all: readonly TooltipRow[],
  options: WarBarChartTooltip,
  format: (value: number) => string,
) {
  const total = all.reduce((sum, row) => sum + (row.value ?? 0), 0);
  const size = all.reduce((sum, row) => sum + Math.abs(row.value ?? 0), 0);
  return html`<strong>${heading}</strong> ${tooltipRows(rows, options).map(
      (row) =>
        html`<div class="tooltip-row">
          ${
            options.showMarkers === false
              ? nothing
              : html`<span
                  class="swatch"
                  style=${styleMap({ background: row.color })}
                ></span>`
          }
          ${row.label}:
          ${row.text}${
            options.showPercent && size
              ? ` (${Math.round(((row.value ?? 0) / size) * 100)}%)`
              : ''
          }
        </div>`,
    )}
    ${
      options.showTotal
        ? html`<div class="tooltip-total">
            ${options.totalLabel ?? 'Total'}: ${format(total)}
          </div>`
        : nothing
    }`;
}
