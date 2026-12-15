import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { r as n } from "./warui-mega-menu-extras.mjs";
// packages/components/dist/components/mega-menu/features/bottom.js
function r(r, i) {
	let { main: a, more: o } = n(i, r.moreItems), s = (n) => e`<li>
    <a
      class="item"
      part="item"
      href=${n.href ?? r.linksOf(n)[0]?.href ?? "#"}
      aria-current=${r.isCurrent(n.href) ? "page" : t}
      @click=${(e) => r.onLink({
		id: n.id,
		label: n.label,
		href: n.href
	}, n, e)}
      >${r.textFor(n.label)}${r.badge(n.badge)}</a
    >
  </li>`;
	return e`<div class="drawer" id="mobile-menu" part="drawer" data-mode="bottom">
    ${o.length && r.moreOpen ? e`<ul class="more">${o.map(s)}</ul>` : t}
    <ul class="tabbar">
      ${a.map(s)}
      ${o.length ? e`<li>
              <button
                type="button"
                class="item more-button"
                part="item"
                aria-expanded=${r.moreOpen ? "true" : "false"}
                @click=${() => {
		r.moreOpen = !r.moreOpen, r.requestUpdate();
	}}
              >
                ${r.text("megaMore")}
              </button>
            </li>` : t}
    </ul>
  </div>`;
}
export { r as render };
