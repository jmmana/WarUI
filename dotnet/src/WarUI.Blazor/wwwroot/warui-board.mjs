import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
import { t } from "./warui-repeat.mjs";
import { t as n } from "./warui-style-map.mjs";
// packages/components/dist/components/kanban/kanban-layout.js
function r(e, t) {
	return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : t;
}
// packages/components/dist/components/kanban/features/board.js
function i(e) {
	return e.constructor.development;
}
function a(e, t, n) {
	try {
		return e?.(t) ?? null;
	} catch (e) {
		return console.error(`WarKanban: column ${n} template failed`, t.column.id, e), null;
	}
}
function o(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.columns) t.has(n.id) || t.set(n.id, {
		column: n,
		cards: []
	});
	for (let n of e.cards) {
		let r = Object.hasOwn(n, e.columnKeyField) ? n[e.columnKeyField] : void 0, a = typeof r == "string" ? t.get(r) : void 0;
		a ? a.cards.push(n) : i(e) && console.warn("WarKanban: card has no matching column", n.id);
	}
	return t;
}
function s(e) {
	let t = /* @__PURE__ */ new Map(), n = 0;
	for (let [r, i] of e) t.set(r, i.cards.length), n += i.cards.length;
	return { totals: {
		perColumn: t,
		totalCards: n
	} };
}
function c(e, t, n, a) {
	let o = n ? r(t.width, 0) : 0, s = r(t.minWidth, r(e.columnMinWidth, 0)), c = r(t.maxWidth, r(e.columnMaxWidth, 1e400)), l = n && !o;
	return l && s > c && i(e) && console.warn("WarKanban: minimum width exceeds maximum width", t.id), {
		flex: l ? `${r(t.flex, 1)} 1 0px` : `0 0 ${o || r(e.columnWidth, a)}px`,
		minInlineSize: l && s ? `${s}px` : void 0,
		maxInlineSize: l && Number.isFinite(c) ? `${Math.max(s, c)}px` : void 0
	};
}
function l(t, { column: r, cards: i }, o, s, l) {
	let u = `column-heading-${o}`, d = {
		column: r,
		cardCount: i.length,
		isCollapsed: !1
	}, f = a(r.headerTemplate ?? t.columnHeaderTemplate, d, "header"), p = a(r.footerTemplate ?? t.columnFooterTemplate, d, "footer"), m = t.showColumnCount ? `${r.title}, ${i.length} ${i.length === 1 ? "card" : "cards"}` : r.title;
	return e`
    <section
      class="war-kanban-column"
      part="column"
      role="group"
      aria-labelledby=${u}
      tabindex=${o === 0 ? "0" : "-1"}
      style=${n(c(t, r, s, l))}
    >
      <span id=${u} hidden>${m}</span>
      <header class="war-kanban-column-header" part="column-header">
        ${f ?? e`<h2>${m}</h2>`}
      </header>
      <ul class="war-kanban-cards">
        ${i.map((n) => e`<li part="card">${t.cardTemplate ? t.cardTemplate(n) : n.title}</li>`)}
      </ul>
      ${p === null ? null : e`<footer class="war-kanban-column-footer" part="column-footer">${p}</footer>`}
    </section>
  `;
}
function u(n, r, i) {
	let a = o(n);
	if (r === "columns") {
		let e = n.columnWidthMode === "fluid";
		return t(a.values(), (e) => e.column.id, (t, r) => l(n, t, r, e, i));
	}
	let c = s(a);
	if (r === "header") {
		let t = n.showHeader ? n.headerTemplate?.(c) : null;
		return t == null ? null : e`<header class=${n.headerSticky ? "war-kanban-header sticky" : "war-kanban-header"} part="header">${t}</header>`;
	}
	let u = n.showFooter ? n.footerTemplate?.(c) : null;
	return u == null ? null : e`<footer class=${n.footerSticky ? "war-kanban-footer sticky" : "war-kanban-footer"} part="footer" aria-live=${n.announceFooter ? "polite" : "off"}>${u}</footer>`;
}
function d(e, t) {
	if (t.key !== "ArrowLeft" && t.key !== "ArrowRight") return;
	let n = Array.from(e.renderRoot.querySelectorAll(".war-kanban-column")), r = n.findIndex((e) => e === t.target);
	if (r < 0) return;
	let i = e.direction === "rtl" ? "ArrowLeft" : "ArrowRight", a = n[r + (t.key === i ? 1 : -1)];
	a && (t.preventDefault(), a.focus());
}
function f(e) {
	let t = (t) => d(e, t);
	return {
		hostConnected: () => e.renderRoot.addEventListener("keydown", t),
		hostDisconnected: () => e.renderRoot.removeEventListener("keydown", t)
	};
}
export { f as createController, u as render };
