/** PIVO-A09-F19: chart type picker. */
import { html, nothing, type TemplateResult } from 'lit';
import type { WarPivotGrid } from '../war-pivot-grid.js';

export function render(host: WarPivotGrid): TemplateResult {
  const status = host.getChartTypeStatus();
  return html`<div class="chart-types" role="group" aria-label="Chart type">
    ${status.map(
      (s) =>
        html`<button
            type="button"
            data-chart-type=${s.type}
            aria-pressed=${String(host.chartType === s.type)}
            ?disabled=${!s.allowed}
            aria-describedby=${s.allowed ? nothing : `chart-type-reason-${s.type}`}
            @click=${() => host.setChartType(s.type)}
          >
            ${s.type}
          </button>
          ${s.allowed ? nothing : html`<span class="sr-only" id="chart-type-reason-${s.type}">${s.reason}</span>`}`,
    )}
  </div>`;
}
