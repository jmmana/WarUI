import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n } from "./warui-input-group-model.mjs";
// packages/components/dist/components/input-group/features/extra.js
function r(r) {
	let i = r.values;
	if (r.pattern === "password") {
		let t = r.rules ?? n, a = i.password ?? "", o = t.filter((e) => e.test(a));
		return e`<meter
        min="0"
        max=${t.length}
        low=${t.length / 2}
        optimum=${t.length}
        value=${o.length}
        aria-label=${r.text("inputGroupStrength", {
			score: o.length,
			max: t.length
		})}
      ></meter>
      <ul>
        ${t.map((t) => e`<li data-rule=${t.id}>
              ${o.includes(t) ? "✓" : "✗"} ${t.label}
            </li>`)}
      </ul>`;
	}
	return r.pattern === "search" && r.filters ? e`<div part="chips">
      ${r.filters.map((t) => e`<button
            type="button"
            part="chip"
            data-filter=${t}
            aria-pressed=${r.activeFilters.includes(t)}
            @click=${() => {
		r.activeFilters = r.activeFilters.includes(t) ? r.activeFilters.filter((e) => e !== t) : [...r.activeFilters, t], r.fire("change", r.detail("query", "user"));
	}}
          >
            ${t}
          </button>`)}
    </div>` : r.pattern === "tags" ? e`<div part="chips">
      ${r.tags.map((t, n) => e`<button
            type="button"
            part="chip"
            aria-label=${r.text("inputGroupRemove", { name: t })}
            ?disabled=${r.disabled || r.readOnly}
            @click=${() => r.removeTag(n)}
          >
            ${t} ✕
          </button>`)}
      ${r.tags.length ? t : e`<slot name="empty"
              >${r.emptyContent || r.text("inputGroupEmpty")}</slot
            >`}
    </div>` : r.pattern === "currency" && i.amount ? e`<output>${r.formatted(Number(i.amount))}</output>` : r.pattern === "date" && i.picker ? e`<output
      >${r.formatted(/* @__PURE__ */ new Date(`${i.picker}T12:00:00Z`))}</output
    >` : r.unit && i.value ? e`<output>${r.formatted(Number(i.value))}</output>` : t;
}
export { r as render };
