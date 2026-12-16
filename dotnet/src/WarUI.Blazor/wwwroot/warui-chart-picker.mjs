import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/pivot-grid/features/chart-picker.js
function n(n) {
	let r = n.getChartTypeStatus();
	return e`<div class="chart-types" role="group" aria-label="Chart type">
    ${r.map((r) => e`<button
            type="button"
            data-chart-type=${r.type}
            aria-pressed=${String(n.chartType === r.type)}
            ?disabled=${!r.allowed}
            aria-describedby=${r.allowed ? t : `chart-type-reason-${r.type}`}
            @click=${() => n.setChartType(r.type)}
          >
            ${r.type}
          </button>
          ${r.allowed ? t : e`<span class="sr-only" id="chart-type-reason-${r.type}">${r.reason}</span>`}`)}
  </div>`;
}
export { n as render };
