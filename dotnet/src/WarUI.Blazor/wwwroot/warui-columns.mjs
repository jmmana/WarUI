import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/multi-select/features/columns.js
function t(t) {
	let n = t;
	return e`<div part="columns" role="presentation">
    ${t.columns(n.columnPath).map((r, i) => e`<div part="column" role="group" data-depth=${i}>
          ${r.map((r) => {
		let a = !!r.children?.length, o = n.model.has(r.id);
		return e`<button
              part=${o ? "column-node column-node-selected" : "column-node"}
              type="button"
              ?disabled=${r.disabled}
              aria-selected=${String(o)}
              @mousedown=${(e) => e.preventDefault()}
              @click=${() => {
			a ? n.columnPath = [...n.columnPath.slice(0, i), r.id] : o ? t.deselect(r.id) : t.select(r.id);
		}}
            >
              ${r.label ?? String(r.id)}${a ? " ›" : ""}
            </button>`;
	})}
        </div>`)}
  </div>`;
}
export { t as render };
