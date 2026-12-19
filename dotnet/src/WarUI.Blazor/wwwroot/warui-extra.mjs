import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n } from "./warui-input-group-model.mjs";
// packages/components/dist/components/input-group/features/extra.js
function r(n) {
	let r = n.values;
	return n.pattern === "password" ? i(n, r) : n.pattern === "search" && n.filters ? a(n) : n.pattern === "tags" ? o(n) : n.pattern === "currency" && r.amount ? e`<output>${n.formatted(Number(r.amount))}</output>` : n.pattern === "date" && r.picker ? e`<output
      >${n.formatted(/* @__PURE__ */ new Date(`${r.picker}T12:00:00Z`))}</output
    >` : n.unit && r.value ? e`<output>${n.formatted(Number(r.value))}</output>` : t;
}
function i(t, r) {
	let i = t.rules ?? n, a = r.password ?? "", o = i.filter((e) => e.test(a));
	return e`<meter
      min="0"
      max=${i.length}
      low=${i.length / 2}
      optimum=${i.length}
      value=${o.length}
      aria-label=${t.text("inputGroupStrength", {
		score: o.length,
		max: i.length
	})}
    ></meter>
    <ul>
      ${i.map((t) => e`<li data-rule=${t.id}>
            ${o.includes(t) ? "✓" : "✗"} ${t.label}
          </li>`)}
    </ul>`;
}
function a(t) {
	return e`<div part="chips">
    ${t.filters.map((n) => e`<button
          type="button"
          part="chip"
          data-filter=${n}
          aria-pressed=${t.activeFilters.includes(n)}
          @click=${() => {
		t.activeFilters = t.activeFilters.includes(n) ? t.activeFilters.filter((e) => e !== n) : [...t.activeFilters, n], t.fire("change", t.detail("query", "user"));
	}}
        >
          ${n}
        </button>`)}
  </div>`;
}
function o(n) {
	return e`<div part="chips">
    ${n.tags.map((t, r) => e`<button
          type="button"
          part="chip"
          aria-label=${n.text("inputGroupRemove", { name: t })}
          ?disabled=${n.disabled || n.readOnly}
          @click=${() => n.removeTag(r)}
        >
          ${t} ✕
        </button>`)}
    ${n.tags.length ? t : e`<slot name="empty"
            >${n.emptyContent || n.text("inputGroupEmpty")}</slot
          >`}
  </div>`;
}
export { r as render };
