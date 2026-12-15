import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/dropdown/features/search.js
var r = e`
  [part='search'] {
    inline-size: 100%;
    box-sizing: border-box;
    font: inherit;
    color: inherit;
    background: transparent;
    padding: var(--war-space-xs);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
  }
`;
async function i(e, t) {
	e.query = t;
	let n = e.feature("remote");
	n && n.schedule(e, t), await e.updateComplete;
	let r = e.visibleItems().length;
	e.active = e.visibleItems()[0]?.id ?? "", e.fire("search", {
		query: t,
		count: r
	});
}
function a(e) {
	let t = e.query.trim();
	e.fire("create", { label: t });
	let n = {
		id: t,
		label: t
	};
	e.items = [...e.source, n], e.loaded_ = void 0, e.query = "", e.activateItem(n);
}
function o(e) {
	return e.searchable ? t`<input
        part="search"
        type="search"
        role="combobox"
        aria-expanded="true"
        aria-label=${e.label_()}
        placeholder=${e.searchPlaceholder || n}
        .value=${e.query}
        @input=${(t) => void i(e, t.target.value)}
        @change=${(e) => e.stopPropagation()}
      />` : n;
}
function s(e, r) {
	return e.allowCreate && e.query.trim() && !r.some((t) => t.label.toLowerCase() === e.query.toLowerCase()) ? t`<button
        type="button"
        part="item create"
        @click=${() => a(e)}
      >
        ${e.createLabel || "+"} “${e.query.trim()}”
      </button>` : n;
}
export { a as create, s as createRow, o as input, i as search, r as styles };
