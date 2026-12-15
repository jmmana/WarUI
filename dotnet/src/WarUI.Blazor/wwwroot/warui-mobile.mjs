import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/mega-menu/features/mobile.js
function n(n, r) {
	let i = n.mobileMode === "drawer", a = n.mobileMode === "drilldown" ? r.find((e) => e.id === n.drill) : void 0, o = n.pattern === "menu";
	return e`<div
    class="drawer"
    id="mobile-menu"
    part="drawer"
    data-mode=${n.mobileMode}
    @pointerdown=${(e) => n.swipe(e)}
  >
    ${i ? e`<button
            type="button"
            class="back"
            @click=${() => {
		n.mobileOpen = !1, n.requestUpdate();
	}}
          >
            ${n.text("megaClose")}
          </button>` : t}
    ${n.searchable ? n.searchBox() : t}
    ${a ? e`<button
              type="button"
              class="back"
              @click=${() => {
		n.drill = "", n.requestUpdate();
	}}
            >
              ‹ ${n.text("megaBack")}
            </button>
            <h3>${n.textFor(a.label)}</h3>
            ${n.panelBody({
		...a,
		columns: 1
	})}` : e`<ul role=${o ? "menu" : t}>
            ${r.map((r) => {
		let i = n.hasPanel(r), a = n.opened === r.id;
		return e`<li role=${o ? "none" : t}>
                ${i ? e`<button
                          type="button"
                          class="item"
                          part="item"
                          aria-expanded=${n.mobileMode === "drilldown" ? t : a ? "true" : "false"}
                          @click=${() => {
			n.mobileMode === "drilldown" ? (n.drill = r.id, r.load && !n.loaded.has(r.id) && n.fetchPanel(r), n.requestUpdate()) : a ? n.closePanel("click") : n.open(r.id, "click");
		}}
                        >
                          ${n.textFor(r.label)}${n.badge(r.badge)}<span
                            aria-hidden="true"
                            >${n.mobileMode === "drilldown" ? "›" : a ? "▴" : "▾"}</span
                          >
                        </button>
                        ${a && n.mobileMode !== "drilldown" ? e`<div class="panel-inline">${n.panelBody({
			...r,
			columns: 1
		})}</div>` : t}` : e`<a
                        class="item"
                        part="item"
                        href=${r.href ?? "#"}
                        @click=${(e) => n.onLink({
			id: r.id,
			label: r.label,
			href: r.href
		}, r, e)}
                        >${n.textFor(r.label)}</a
                      >`}
              </li>`;
	})}
          </ul>`}
  </div>`;
}
export { n as render };
