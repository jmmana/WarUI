import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/pagination/features/size.js
function n(n) {
	let r = [.../* @__PURE__ */ new Set([...n.pageSizeOptions, n.pageSize])].filter((e) => Number.isInteger(e) && e > 0 && e <= (n.maxPageSize ?? 1e400)).sort((e, t) => e - t), i = n.showAllOption && (n.totalItems ?? 0) > 0 && n.totalItems <= (n.allOptionMaxItems ?? 1e400);
	return n.sizeSelectorStyle === "buttons" ? e`<slot name="size-selector"
      ><span
        part="size"
        role="group"
        aria-label=${n.pageSizeLabel ?? n.text("paginationPageSize")}
        >${r.map((t) => e`<button
              type="button"
              aria-pressed=${String(!n.allSelected && t === n.pageSize)}
              ?disabled=${n.disabled || n.loading}
              @click=${() => n.setPageSize(t, n.pageSizeStrategy, "size-selector")}
            >
              ${n.formatPageSizeOption?.(t) ?? n.number(t)}
            </button>`)}</span
      ></slot
    >` : e`<slot name="size-selector"
    ><label part="size"
      ><span>${n.pageSizeLabel ?? n.text("paginationPageSize")}</span
      ><select
        ?disabled=${n.disabled || n.loading}
        @change=${(e) => {
		let t = e.target, r = t.value;
		n.setPageSize(r === "all" ? "all" : Number(r), n.pageSizeStrategy, "size-selector"), t.value = n.allSelected ? "all" : String(n.pageSize);
	}}
      >
        ${r.map((t) => e`<option
              value=${t}
              .selected=${!n.allSelected && t === n.pageSize}
            >
              ${n.formatPageSizeOption?.(t) ?? n.number(t)}
            </option>`)}
        ${i ? e`<option value="all" .selected=${n.allSelected}>
                ${n.allOptionLabel ?? n.text("paginationAll")}
              </option>` : t}
      </select></label
    ></slot
  >`;
}
export { n as render };
