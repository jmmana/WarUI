import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/pivot-grid/pivot-rule-editor-numbers.js
function r(e, t) {
	let n = new Intl.NumberFormat(t).formatToParts(12345.6), r = n.find((e) => e.type === "group")?.value ?? ",", i = n.find((e) => e.type === "decimal")?.value ?? ".", a = e.trim().split(r).join("").split(i).join(".").replace(/\s/g, "");
	if (a !== "" && /^[+-]?(\d+\.?\d*|\.\d+)$/.test(a)) return Number(a);
}
function i(e, t) {
	return e === void 0 ? "" : new Intl.NumberFormat(t, { maximumFractionDigits: 10 }).format(e);
}
// packages/components/dist/components/pivot-grid/pivot-rule-editor-types.js
var a = [
	"gt",
	"gte",
	"lt",
	"lte",
	"eq",
	"neq",
	"between",
	"notBetween",
	"topN",
	"bottomN",
	"aboveAverage",
	"belowAverage",
	"isEmpty"
];
// packages/components/dist/components/pivot-grid/pivot-rule-editor-render.js
function o(e, t) {
	if (t.key === "Escape") t.stopPropagation(), e.onCancel();
	else if (t.key === "Tab") {
		let e = t.currentTarget, n = e.querySelectorAll("select,input,button"), r = n[0], i = n[n.length - 1], a = e.getRootNode().activeElement;
		t.shiftKey && a === r ? (t.preventDefault(), i?.focus()) : !t.shiftKey && a === i && (t.preventDefault(), r?.focus());
	}
}
function s(e, n, a, o) {
	return t`<input
    data-field=${a}
    type="text"
    inputmode="decimal"
    aria-label=${a}
    .value=${i(o, e.locale)}
    @change=${(t) => {
		let i = r(t.target.value, e.locale);
		e.onChange(n, { [a]: i });
	}}
  />`;
}
function c(e, r, i) {
	return t`<select
      data-field="operator"
      aria-label="Operator"
      @change=${(t) => e.onChange(i, { operator: t.target.value })}
    >
      ${a.map((e) => t`<option value=${e} ?selected=${e === r.operator}>${e}</option>`)}
    </select>
    ${s(e, i, "value", r.value)}${r.operator === "between" || r.operator === "notBetween" ? s(e, i, "value2", r.value2) : n}${r.operator === "topN" || r.operator === "bottomN" ? s(e, i, "n", r.n) : n}`;
}
function l(e, n, r) {
	return t`<input
      data-field="fields"
      aria-label="Fields"
      placeholder="fields"
      .value=${(n.scope?.fields ?? []).join(",")}
      @change=${(t) => {
		let i = t.target.value.split(",").map((e) => e.trim()).filter(Boolean);
		e.onChange(r, { scope: {
			...n.scope,
			...i.length ? { fields: i } : { fields: void 0 }
		} });
	}}
    />
    <select
      data-field="domain"
      aria-label="Domain"
      @change=${(t) => e.onChange(r, { scope: {
		...n.scope,
		domain: t.target.value
	} })}
    >
      ${[
		"table",
		"row",
		"column"
	].map((e) => t`<option
            value=${e}
            ?selected=${(n.scope?.domain ?? "table") === e}
          >
            ${e}
          </option>`)}
    </select>`;
}
function u(e, n, a) {
	return t`<input
    data-field="priority"
    type="text"
    inputmode="decimal"
    aria-label="Priority"
    .value=${i(n.priority, e.locale)}
    @change=${(t) => e.onChange(a, { priority: r(t.target.value, e.locale) })}
  />`;
}
function d(e, n, r) {
	return t`<button
      type="button"
      data-action="up"
      aria-label="Move up"
      @click=${() => e.onMove(n, -1)}
    >
      ↑
    </button>
    <button
      type="button"
      data-action="down"
      aria-label="Move down"
      @click=${() => e.onMove(n, 1)}
    >
      ↓
    </button>
    <button type="button" data-action="remove" @click=${() => e.onRemove(n)}>
      ${r.remove ?? "Remove"}
    </button>`;
}
function f(e, n, r) {
	return t`<label
    ><input
      type="checkbox"
      data-field="stopIfTrue"
      .checked=${!!n.stopIfTrue}
      @change=${(t) => e.onChange(r, { stopIfTrue: t.target.checked })}
    />
    stop</label
  >
  <input
    data-field="description"
    aria-label="Description"
    placeholder="description"
    ?required=${e.requireDescription}
    .value=${n.description ?? ""}
    @change=${(t) => e.onChange(r, { description: t.target.value })}
  />`;
}
function p(e, r, i, a, o) {
	let s = !!r.predicate && !r.predicateId;
	return t`<li class="rule" data-index=${i} data-type=${r.type}>
    <label
      ><input
        type="checkbox"
        data-field="enabled"
        .checked=${r.enabled !== !1}
        @change=${(t) => e.onChange(i, { enabled: t.target.checked })}
      />
      ${r.id ?? `rule-${i}`}</label
    >
    <select
      data-field="type"
      aria-label="Rule type"
      @change=${(t) => e.onChange(i, { type: t.target.value })}
    >
      ${a.map((e) => t`<option value=${e} ?selected=${e === r.type}>${e}</option>`)}
    </select>
    ${r.type === "threshold" ? c(e, r, i) : n}
    ${l(e, r, i)}${u(e, r, i)}
    ${f(e, r, i)}
    ${s ? t`<span class="readonly" data-field="predicate"
            >${o.readOnly ?? "Custom predicate (read only)"}</span
          >` : n}
    ${d(e, i, o)}
  </li>`;
}
function m(e) {
	let r = e.options.labels ?? {}, i = e.options.allowedRuleTypes ?? [
		"threshold",
		"colorScale",
		"dataBar",
		"iconSet"
	];
	return t`<div
    class="rule-editor"
    part="rule-editor"
    role="dialog"
    aria-modal="true"
    aria-labelledby="re-title"
    @keydown=${(t) => o(e, t)}
  >
    <h2 id="re-title">${r.title ?? "Conditional formatting"}</h2>
    <ol class="rules">
      ${e.draft.map((t, n) => p(e, t, n, i, r))}
    </ol>
    ${e.error ? t`<p class="error" role="alert">${e.error}</p>` : n}
    <div class="actions">
      <button type="button" data-action="add" @click=${() => e.onAdd()}>
        ${r.add ?? "Add rule"}
      </button>
      <button type="button" data-action="apply" @click=${() => e.onApply()}>
        ${r.apply ?? "Apply"}
      </button>
      <button type="button" data-action="cancel" @click=${() => e.onCancel()}>
        ${r.cancel ?? "Cancel"}
      </button>
    </div>
  </div>`;
}
// packages/components/dist/components/pivot-grid/features/rule-editor.js
function h(e, t, r) {
	return t ? m({
		draft: t.rules,
		options: e.ruleEditor ?? {},
		locale: e.locale,
		error: t.error,
		requireDescription: !!e.conditionalA11y?.enabled,
		onChange: (n, r) => {
			let i = t.rules[n];
			i && (t.rules[n] = {
				...i,
				...r
			}), t.error = void 0, e.requestUpdate();
		},
		onAdd: () => {
			t.rules.push({
				id: `rule-${t.rules.length}`,
				type: "threshold",
				operator: "gt",
				value: 0
			}), e.requestUpdate();
		},
		onRemove: (n) => {
			t.rules.splice(n, 1), e.requestUpdate();
		},
		onMove: (n, r) => {
			let i = n + r;
			if (i < 0 || i >= t.rules.length) return;
			let [a] = t.rules.splice(n, 1);
			a && t.rules.splice(i, 0, a), t.rules.forEach((e, n) => e.priority = t.rules.length - n), e.requestUpdate();
		},
		onApply: () => r(),
		onCancel: () => e.closeRuleEditor()
	}) : n;
}
var g = e`
  .rule-editor {
    position: fixed;
    inset-block-start: 10%;
    inset-inline: 0;
    margin-inline: auto;
    inline-size: min(48rem, 94vw);
    max-block-size: 80vh;
    overflow: auto;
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
  .rule-editor .rules {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .rule-editor .rule {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    align-items: center;
  }
`;
export { h as render, g as styles };
