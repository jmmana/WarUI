import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/pivot-grid/pivot-rule-editor.js
var n = [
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
function r(e, t) {
	let n = new Intl.NumberFormat(t).formatToParts(12345.6), r = n.find((e) => e.type === "group")?.value ?? ",", i = n.find((e) => e.type === "decimal")?.value ?? ".", a = e.trim().split(r).join("").split(i).join(".").replace(/\s/g, "");
	if (a !== "" && /^[+-]?(\d+\.?\d*|\.\d+)$/.test(a)) return Number(a);
}
function i(e, t) {
	return e === void 0 ? "" : new Intl.NumberFormat(t, { maximumFractionDigits: 10 }).format(e);
}
function a(e, t) {
	let n = (e, t) => e.id ?? `rule-${t}`, r = new Map(e.map((e, t) => [n(e, t), JSON.stringify(e)])), i = new Map(t.map((e, t) => [n(e, t), JSON.stringify(e)]));
	return {
		added: [...i.keys()].filter((e) => !r.has(e)),
		removed: [...r.keys()].filter((e) => !i.has(e)),
		changed: [...i.keys()].filter((e) => r.has(e) && r.get(e) !== i.get(e))
	};
}
function o(a) {
	let o = a.options.labels ?? {}, s = a.options.allowedRuleTypes ?? [
		"threshold",
		"colorScale",
		"dataBar",
		"iconSet"
	], c = (e) => {
		if (e.key === "Escape") e.stopPropagation(), a.onCancel();
		else if (e.key === "Tab") {
			let t = e.currentTarget, n = t.querySelectorAll("select,input,button"), r = n[0], i = n[n.length - 1], a = t.getRootNode().activeElement;
			e.shiftKey && a === r ? (e.preventDefault(), i?.focus()) : !e.shiftKey && a === i && (e.preventDefault(), r?.focus());
		}
	}, l = (t, n, o) => e`<input
      data-field=${n}
      type="text"
      inputmode="decimal"
      aria-label=${n}
      .value=${i(o, a.locale)}
      @change=${(e) => {
		let i = r(e.target.value, a.locale);
		a.onChange(t, { [n]: i });
	}}
    />`;
	return e`<div
    class="rule-editor"
    part="rule-editor"
    role="dialog"
    aria-modal="true"
    aria-labelledby="re-title"
    @keydown=${c}
  >
    <h2 id="re-title">${o.title ?? "Conditional formatting"}</h2>
    <ol class="rules">
      ${a.draft.map((c, u) => {
		let d = !!c.predicate && !c.predicateId;
		return e`<li class="rule" data-index=${u} data-type=${c.type}>
          <label
            ><input
              type="checkbox"
              data-field="enabled"
              .checked=${c.enabled !== !1}
              @change=${(e) => a.onChange(u, { enabled: e.target.checked })}
            />
            ${c.id ?? `rule-${u}`}</label
          >
          <select
            data-field="type"
            aria-label="Rule type"
            @change=${(e) => a.onChange(u, { type: e.target.value })}
          >
            ${s.map((t) => e`<option value=${t} ?selected=${t === c.type}>${t}</option>`)}
          </select>
          ${c.type === "threshold" ? e`<select
                    data-field="operator"
                    aria-label="Operator"
                    @change=${(e) => a.onChange(u, { operator: e.target.value })}
                  >
                    ${n.map((t) => e`<option value=${t} ?selected=${t === c.operator}>${t}</option>`)}
                  </select>
                  ${l(u, "value", c.value)}${c.operator === "between" || c.operator === "notBetween" ? l(u, "value2", c.value2) : t}${c.operator === "topN" || c.operator === "bottomN" ? l(u, "n", c.n) : t}` : t}
          <input
            data-field="fields"
            aria-label="Fields"
            placeholder="fields"
            .value=${(c.scope?.fields ?? []).join(",")}
            @change=${(e) => {
			let t = e.target.value.split(",").map((e) => e.trim()).filter(Boolean);
			a.onChange(u, { scope: {
				...c.scope,
				...t.length ? { fields: t } : { fields: void 0 }
			} });
		}}
          />
          <select
            data-field="domain"
            aria-label="Domain"
            @change=${(e) => a.onChange(u, { scope: {
			...c.scope,
			domain: e.target.value
		} })}
          >
            ${[
			"table",
			"row",
			"column"
		].map((t) => e`<option
                  value=${t}
                  ?selected=${(c.scope?.domain ?? "table") === t}
                >
                  ${t}
                </option>`)}
          </select>
          <input
            data-field="priority"
            type="text"
            inputmode="decimal"
            aria-label="Priority"
            .value=${i(c.priority, a.locale)}
            @change=${(e) => a.onChange(u, { priority: r(e.target.value, a.locale) })}
          />
          <label
            ><input
              type="checkbox"
              data-field="stopIfTrue"
              .checked=${!!c.stopIfTrue}
              @change=${(e) => a.onChange(u, { stopIfTrue: e.target.checked })}
            />
            stop</label
          >
          <input
            data-field="description"
            aria-label="Description"
            placeholder="description"
            ?required=${a.requireDescription}
            .value=${c.description ?? ""}
            @change=${(e) => a.onChange(u, { description: e.target.value })}
          />
          ${d ? e`<span class="readonly" data-field="predicate"
                  >${o.readOnly ?? "Custom predicate (read only)"}</span
                >` : t}
          <button
            type="button"
            data-action="up"
            aria-label="Move up"
            @click=${() => a.onMove(u, -1)}
          >
            ↑
          </button>
          <button
            type="button"
            data-action="down"
            aria-label="Move down"
            @click=${() => a.onMove(u, 1)}
          >
            ↓
          </button>
          <button
            type="button"
            data-action="remove"
            @click=${() => a.onRemove(u)}
          >
            ${o.remove ?? "Remove"}
          </button>
        </li>`;
	})}
    </ol>
    ${a.error ? e`<p class="error" role="alert">${a.error}</p>` : t}
    <div class="actions">
      <button type="button" data-action="add" @click=${() => a.onAdd()}>
        ${o.add ?? "Add rule"}
      </button>
      <button type="button" data-action="apply" @click=${() => a.onApply()}>
        ${o.apply ?? "Apply"}
      </button>
      <button type="button" data-action="cancel" @click=${() => a.onCancel()}>
        ${o.cancel ?? "Cancel"}
      </button>
    </div>
  </div>`;
}
export { o as n, a as t };
