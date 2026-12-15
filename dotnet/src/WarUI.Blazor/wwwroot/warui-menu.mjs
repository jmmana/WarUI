import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { g as n, m as r, x as i, y as a } from "./warui-breadcrumb-extras.mjs";
// packages/components/dist/components/breadcrumb/features/menu.js
function o(o, s, c) {
	let l = o, u = l.menu;
	if (!u) return t;
	let d = r(a(s, u.query), l.effectiveLocale, o.numericSort, o.collation), f = o.virtualizeMenu ? l.menuWindow(d.length) : {
		start: 0,
		end: d.length
	}, p = d.slice(f.start, f.end), m = Math.max(1, o.menuItemHeight);
	return e`<div
    part="menu"
    role="menu"
    data-virtual=${o.virtualizeMenu ? "true" : t}
    data-total=${o.virtualizeMenu ? String(d.length) : t}
    style=${o.virtualizeMenu ? `max-block-size:${m * 8}px;overflow:auto;padding-block-start:${f.start * m}px;padding-block-end:${(d.length - f.end) * m}px` : t}
    @scroll=${o.virtualizeMenu ? (e) => {
		l.menuScroll = e.target.scrollTop;
	} : t}
    @keydown=${(e) => l.onMenuKey(e)}
  >
    ${o.menuSearch ? e`<input
            part="menu-search"
            type="search"
            aria-label=${l.msg("breadcrumbSearch")}
            placeholder=${o.searchPlaceholder || l.msg("breadcrumbSearch")}
            .value=${u.query}
            @input=${(e) => {
		l.menu = {
			...u,
			query: e.target.value
		}, l.requestUpdate();
	}}
          />` : t}
    ${u.loading ? e`<div part="menu-status" role="status">
            ${l.msg("breadcrumbLoading")}
          </div>` : u.error ? e`<div part="menu-status" role="alert">
              ${l.msg("breadcrumbLoadError")}
            </div>` : p.length ? p.map((t) => e`<a
                    part="menu-item"
                    role="menuitem"
                    href=${n(t.href) ?? "#"}
                    @click=${(e) => l.chooseEntry(e, t, c)}
                    >${i(t.label, u.query)}</a
                  >`) : e`<div part="menu-status">
                ${l.msg("breadcrumbNoResults")}
              </div>`}
  </div>`;
}
export { o as render };
