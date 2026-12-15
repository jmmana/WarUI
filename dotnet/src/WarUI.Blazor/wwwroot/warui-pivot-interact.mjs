import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/pivot-grid/pivot-interact.js
var n = (e) => typeof e == "number" && Number.isFinite(e) ? e : void 0, r = (e) => ({
	r1: Math.min(e.r1, e.r2),
	r2: Math.max(e.r1, e.r2),
	c1: Math.min(e.c1, e.c2),
	c2: Math.max(e.c1, e.c2)
});
function i(e) {
	return /[\t\n\r"]/.test(e) ? `"${e.replace(/"/g, "\"\"")}"` : e;
}
function a(e) {
	return e.map((e) => e.map(i).join("	")).join("\n");
}
var o = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function s(e) {
	return `<table>${e.map((e) => `<tr>${e.map((e) => `<td>${o(e)}</td>`).join("")}</tr>`).join("")}</table>`;
}
function c(e, t) {
	let r = e.map(n).filter((e) => e !== void 0), i = {};
	for (let e of t) if (e === "count") i.count = r.length;
	else if (r.length) e === "sum" ? i.sum = r.reduce((e, t) => e + t, 0) : e === "avg" ? i.avg = r.reduce((e, t) => e + t, 0) / r.length : e === "min" ? i.min = Math.min(...r) : e === "max" && (i.max = Math.max(...r));
	else continue;
	return i;
}
function l(e) {
	let t = (e, t) => ({
		id: e,
		label: t
	});
	switch (e.area) {
		case "data":
		case "total": return [t("copy", "Copy"), t("drill-through", "Show details")];
		case "rowHeader":
		case "columnHeader": return [
			t("expand", "Expand"),
			t("collapse", "Collapse"),
			t("expand-all", "Expand all"),
			t("collapse-all", "Collapse all"),
			t("select", "Select members")
		];
		default: return [t("expand-all", "Expand all"), t("collapse-all", "Collapse all")];
	}
}
var u = (e, t, n) => typeof e == "function" ? e(t) : e ?? n;
function d(n, r, i, a) {
	let o = (a, s) => e`<ul role="menu" class="menu" data-level=${s.length}>
      ${a.filter((e) => u(e.visible, n.target, !0)).map((a) => a.separator ? e`<li role="separator"></li>` : e`<li role="none">
                <button
                  role="menuitem"
                  type="button"
                  data-item=${a.id}
                  aria-haspopup=${a.children ? "menu" : t}
                  aria-expanded=${a.children ? String(n.open.join("/") === [...s, a.id].join("/")) : t}
                  ?disabled=${u(a.disabled, n.target, !1)}
                  @click=${() => a.children ? i([...s, a.id]) : r(a)}
                >
                  ${a.label ?? a.id}
                </button>
                ${a.children && n.open.slice(0, s.length + 1).join("/") === [...s, a.id].join("/") ? o(a.children, [...s, a.id]) : t}
              </li>`)}
    </ul>`;
	return e`<div
    class="context-menu"
    data-x=${n.x}
    data-y=${n.y}
    @keydown=${(e) => {
		e.key === "Escape" && (e.stopPropagation(), a());
	}}
  >
    ${o(n.items, [])}
  </div>`;
}
export { s as a, c as i, r as n, a as o, d as r, l as t };
