import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/pivot-grid/pivot-value-dialog.js
var r = {
	none: "No calculation",
	percentOfGrandTotal: "% of grand total",
	percentOfRowTotal: "% of row total",
	percentOfColumnTotal: "% of column total",
	percentOfParentRowTotal: "% of parent row total",
	percentOfParentColumnTotal: "% of parent column total",
	percentOfParentTotal: "% of parent total",
	differenceFrom: "Difference from",
	percentDifferenceFrom: "% difference from",
	runningTotal: "Running total",
	percentRunningTotal: "% running total",
	rankAscending: "Rank, smallest to largest",
	rankDescending: "Rank, largest to smallest",
	index: "Index"
};
function i(e, t) {
	if (t.key === "Escape") t.stopPropagation(), e.onCancel();
	else if (t.key === "Tab") {
		let e = t.currentTarget.querySelectorAll("select,input,button"), n = e[0], r = e[e.length - 1], i = t.currentTarget.getRootNode();
		t.shiftKey && i.activeElement === n ? (t.preventDefault(), r?.focus()) : !t.shiftKey && i.activeElement === r && (t.preventDefault(), n?.focus());
	}
}
function a(e, n) {
	return t`<label
      >Aggregate
      <select
        data-field="aggregate"
        @change=${(t) => e.onChange({ aggregate: t.target.value })}
      >
        ${e.aggregates.map((n) => t`<option
              value=${n.name}
              ?selected=${(e.config.aggregate ?? "sum") === n.name}
            >
              ${n.label}
            </option>`)}
      </select></label
    >
    <label
      >Show values as
      <select
        data-field="showValuesAs"
        @change=${(t) => e.onChange({ showValuesAs: {
		...e.config.showValuesAs,
		mode: t.target.value
	} })}
      >
        ${e.modes.map((e) => t`<option value=${e} ?selected=${e === n}>
              ${r[e] ?? e}
            </option>`)}
      </select></label
    >`;
}
function o(e, n) {
	return t`<label
      >Caption
      <input
        data-field="caption"
        type="text"
        .value=${e.config.caption ?? ""}
        @input=${(t) => e.onChange({ caption: t.target.value })}
    /></label>
    <label
      >Decimals
      <input
        data-field="decimals"
        type="number"
        min="0"
        max="10"
        .value=${String(e.config.showValuesAs?.format?.decimals ?? "")}
        @input=${(t) => e.onChange({ showValuesAs: {
		mode: n,
		...e.config.showValuesAs,
		format: { decimals: Number(t.target.value) }
	} })}
    /></label>`;
}
function s(e) {
	let r = e.config.showValuesAs?.mode ?? "none";
	return t`<div
    class="value-dialog"
    part="value-dialog"
    role="dialog"
    aria-modal="true"
    aria-labelledby="vd-title"
    data-id=${e.id}
    @keydown=${(t) => i(e, t)}
  >
    <h2 id="vd-title">${e.title}</h2>
    ${a(e, r)}
    ${o(e, r)}
    ${e.error ? t`<p class="error" role="alert" aria-live="assertive">
            ${e.error}
          </p>` : n}
    <div class="actions">
      <button type="button" data-action="apply" @click=${() => e.onApply()}>
        Apply
      </button>
      <button type="button" data-action="cancel" @click=${() => e.onCancel()}>
        Cancel
      </button>
    </div>
  </div>`;
}
// packages/components/dist/components/pivot-grid/features/value-dialog.js
function c(e, t) {
	let r = e.dialog;
	if (!r) return n;
	let i = e.getValueField(r.id);
	if (!i) return n;
	let a = {
		...i,
		...r.draft
	};
	return s({
		id: r.id,
		title: `Value field settings: ${i.caption ?? i.field}`,
		config: a,
		aggregates: t,
		modes: [
			"none",
			"percentOfGrandTotal",
			"percentOfRowTotal",
			"percentOfColumnTotal",
			"percentOfParentRowTotal",
			"percentOfParentColumnTotal",
			"percentOfParentTotal",
			"differenceFrom",
			"percentDifferenceFrom",
			"runningTotal",
			"percentRunningTotal",
			"rankAscending",
			"rankDescending",
			"index"
		],
		error: r.error,
		onChange: (t) => {
			e.dialog = {
				...r,
				draft: {
					...r.draft,
					...t
				}
			};
		},
		onApply: () => {
			e.setValueField(r.id, r.draft) ? e.closeValueFieldDialog() : e.dialog = {
				...r,
				error: "The change was rejected"
			};
		},
		onCancel: () => e.closeValueFieldDialog()
	});
}
var l = e`
  .value-dialog {
    position: fixed;
    inset-block-start: 20%;
    inset-inline: 0;
    margin-inline: auto;
    inline-size: min(24rem, 90vw);
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 1rem;
    background: var(--_surface);
    color: var(--_text);
    border: 1px solid var(--_border);
    border-radius: 0.5rem;
    z-index: 10;
  }
  .value-dialog label {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
  }
`;
export { c as render, l as styles };
