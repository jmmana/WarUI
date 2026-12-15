import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { i as r } from "./warui-pivot-interact.mjs";
// packages/components/dist/components/pivot-grid/features/selection-summary.js
function i(e) {
	let i = e.selection;
	if (!i?.showSummary) return n;
	let a = [];
	e.forEachSelectedCell((e) => {
		(e.kind === "value" || i.summaryIncludesTotals) && a.push(e.raw);
	});
	let o = r(a, i.summaryAggregates ?? [
		"count",
		"sum",
		"avg"
	]);
	return t`<div class="selection-summary" role="status" aria-live="polite">
    ${Object.entries(o).map(([n, r]) => t`<span data-agg=${n}>${n}: ${new Intl.NumberFormat(e.locale, { maximumFractionDigits: 2 }).format(r)}</span>`)}
  </div>`;
}
var a = e`
  .selection-summary {
    display: flex;
    gap: 1rem;
    padding: 0.25rem 0.5rem;
    border: 1px solid var(--_border);
  }
`;
export { i as render, a as styles };
