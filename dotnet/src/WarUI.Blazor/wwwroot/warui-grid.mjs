import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/combo-box/features/grid.js
var n = (e) => String(e), r = (e, t) => t && e && typeof e == "object" ? e[t] : void 0;
function i(i, a, o) {
	let s = i.columns ?? [];
	return a.map((c) => {
		let l = o?.id === c.id, u = i.optionDomId(c);
		return e`<div
      part=${l ? "option option-active" : "option"}
      role="row"
      id=${u}
      aria-selected=${String(i.isSelected(c))}
      aria-disabled=${c.disabled ? "true" : t}
      @mousedown=${(e) => e.preventDefault()}
      @mousemove=${() => {
			!l && !c.disabled && (i.tracker.setActiveIndex(a.indexOf(c)), i.requestUpdate());
		}}
    >
      ${s.map((t, a) => e`<span
            part=${l && a === i.activeCell ? "cell cell-active" : "cell"}
            role="gridcell"
            id="${u}-c${a}"
            @click=${() => {
			i.activeCell = a, t.action ? i.activateCell(c, t) : i.choose(c);
		}}
            >${i.renderCell?.(c.item, t) ?? (t.action ? t.header : n(r(c.item, t.field) ?? ""))}</span
          >`)}
    </div>`;
	});
}
export { i as render };
