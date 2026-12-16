import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/pivot-grid/features/tooltip.js
var r = /* @__PURE__ */ new WeakMap();
function i(e) {
	let t = r.get(e);
	return t || (t = {}, r.set(e, t)), t;
}
function a(e, t, n, r, a) {
	let o = e.tooltip;
	if (!o?.enabled) return;
	let s = i(e);
	clearTimeout(s.timer), s.timer = setTimeout(() => {
		let i = o.template ? o.template(t) : `${t.formatted ?? ""}`;
		o.showRecordCount && (t.area === "data" || t.area === "total") && (i += ` (${e.getCellRecords(t.rowPath, t.colPath).length} records)`);
		let c = {
			target: t,
			text: i
		};
		a(c) && (s.tip = {
			text: c.text,
			x: n,
			y: r
		}, e.requestUpdate());
	}, o.showDelay ?? 0);
}
function o(e) {
	let t = i(e);
	clearTimeout(t.timer), t.tip && (t.timer = setTimeout(() => {
		t.tip = void 0, e.requestUpdate();
	}, e.tooltip?.hideDelay ?? 0));
}
function s(e) {
	let t = i(e);
	t.tip && (t.tip = void 0, e.requestUpdate());
}
function c(e) {
	let i = r.get(e)?.tip;
	return i ? t`<div class="tip" role="tooltip" data-x=${i.x} data-y=${i.y}>${i.text}</div>` : n;
}
var l = e`
  .tip {
    position: fixed;
    z-index: 30;
    padding: 0.25rem 0.5rem;
    background: var(--_text);
    color: var(--_surface);
    border-radius: 0.25rem;
    inset-block-end: 1rem;
    inset-inline-start: 1rem;
  }
`;
export { s as clear, o as hide, c as render, a as show, l as styles };
