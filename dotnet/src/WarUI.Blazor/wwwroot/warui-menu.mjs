import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { b as n, r, t as i, v as a } from "./warui-breadcrumb-menu.mjs";
// packages/components/dist/components/breadcrumb/features/menu.js
function o(n, r, o) {
	let l = n, u = l.menu;
	if (!u) return t;
	let d = a(i(r, u.query), l.effectiveLocale, n.numericSort, n.collation), f = n.virtualizeMenu ? l.getMenuWindow(d.length) : {
		start: 0,
		end: d.length
	}, p = d.slice(f.start, f.end), m = Math.max(1, n.menuItemHeight);
	return e`<div
    part="menu"
    role="menu"
    data-virtual=${n.virtualizeMenu ? "true" : t}
    data-total=${n.virtualizeMenu ? String(d.length) : t}
    style=${n.virtualizeMenu ? `max-block-size:${m * 8}px;overflow:auto;padding-block-start:${f.start * m}px;padding-block-end:${(d.length - f.end) * m}px` : t}
    @scroll=${n.virtualizeMenu ? (e) => {
		l.menuScroll = e.target.scrollTop;
	} : t}
    @keydown=${(e) => l.handleMenuKeydown(e)}
  >
    ${s(n, l, u)}
    ${c(u, l, p, o)}
  </div>`;
}
function s(n, r, i) {
	return n.menuSearch ? e`<input
            part="menu-search"
            type="search"
            aria-label=${r.getMessage("breadcrumbSearch")}
            placeholder=${n.searchPlaceholder || r.getMessage("breadcrumbSearch")}
            .value=${i.query}
            @input=${(e) => {
		r.menu = {
			...i,
			query: e.target.value
		}, r.requestUpdate();
	}}
          />` : t;
}
function c(t, i, a, o) {
	return t.loading ? e`<div part="menu-status" role="status">
            ${i.getMessage("breadcrumbLoading")}
          </div>` : t.error ? e`<div part="menu-status" role="alert">
              ${i.getMessage("breadcrumbLoadError")}
            </div>` : a.length ? a.map((a) => e`<a
                    part="menu-item"
                    role="menuitem"
                    href=${n(a.href) ?? "#"}
                    @click=${(e) => i.handleEntryChoice(e, a, o)}
                    >${r(a.label, t.query)}</a
                  >`) : e`<div part="menu-status">
                ${i.getMessage("breadcrumbNoResults")}
              </div>`;
}
export { o as render };
