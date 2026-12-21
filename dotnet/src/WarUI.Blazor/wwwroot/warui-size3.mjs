import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/pagination/features/size.js
function n(e) {
	return [.../* @__PURE__ */ new Set([...e.pageSizeOptions, e.pageSize])].filter((t) => Number.isInteger(t) && t > 0 && t <= (e.maxPageSize ?? 1e400)).sort((e, t) => e - t);
}
function r(t, n) {
	return e`<slot name="size-selector"
      ><span
        part="size"
        role="group"
        aria-label=${t.pageSizeLabel ?? t.text("paginationPageSize")}
        >${n.map((n) => e`<button
              type="button"
              aria-pressed=${String(!t.allSelected && n === t.pageSize)}
              ?disabled=${t.disabled || t.loading}
              @click=${() => t.setPageSize(n, t.pageSizeStrategy, "size-selector")}
            >
              ${t.formatPageSizeOption?.(n) ?? t.number(n)}
            </button>`)}</span
      ></slot
    >`;
}
function i(i) {
	let a = n(i), o = i.showAllOption && (i.totalItems ?? 0) > 0 && i.totalItems <= (i.allOptionMaxItems ?? 1e400);
	return i.sizeSelectorStyle === "buttons" ? r(i, a) : e`<slot name="size-selector"
    ><label part="size"
      ><span>${i.pageSizeLabel ?? i.text("paginationPageSize")}</span
      ><select
        ?disabled=${i.disabled || i.loading}
        @change=${(e) => {
		let t = e.target, n = t.value;
		i.setPageSize(n === "all" ? "all" : Number(n), i.pageSizeStrategy, "size-selector"), t.value = i.allSelected ? "all" : String(i.pageSize);
	}}
      >
        ${a.map((t) => e`<option
              value=${t}
              .selected=${!i.allSelected && t === i.pageSize}
            >
              ${i.formatPageSizeOption?.(t) ?? i.number(t)}
            </option>`)}
        ${o ? e`<option value="all" .selected=${i.allSelected}>
                ${i.allOptionLabel ?? i.text("paginationAll")}
              </option>` : t}
      </select></label
    ></slot
  >`;
}
export { i as render };
