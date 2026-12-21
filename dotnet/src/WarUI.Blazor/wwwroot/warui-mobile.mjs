import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/mega-menu/features/mobile.js
function n(e, t, n) {
	e.mobileMode === "drilldown" ? (e.drill = t.id, t.load && !e.loaded.has(t.id) && e.fetchPanel(t), e.requestUpdate()) : n ? e.closePanel("click") : e.open(t.id, "click");
}
function r(r, i, a) {
	let o = r.hasPanel(i), s = r.opened === i.id;
	return e`<li role=${a ? "none" : t}>
    ${o ? e`<button
              type="button"
              class="item"
              part="item"
              aria-expanded=${r.mobileMode === "drilldown" ? t : s ? "true" : "false"}
              @click=${() => n(r, i, s)}
            >
              ${r.textFor(i.label)}${r.badge(i.badge)}<span
                aria-hidden="true"
                >${r.mobileMode === "drilldown" ? "›" : s ? "▴" : "▾"}</span
              >
            </button>
            ${s && r.mobileMode !== "drilldown" ? e`<div class="panel-inline">${r.panelBody({
		...i,
		columns: 1
	})}</div>` : t}` : e`<a
            class="item"
            part="item"
            href=${i.href ?? "#"}
            @click=${(e) => r.onLink({
		id: i.id,
		label: i.label,
		href: i.href
	}, i, e)}
            >${r.textFor(i.label)}</a
          >`}
  </li>`;
}
function i(t, n) {
	return e`<button
      type="button"
      class="back"
      @click=${() => {
		t.drill = "", t.requestUpdate();
	}}
    >
      ‹ ${t.text("megaBack")}
    </button>
    <h3>${t.textFor(n.label)}</h3>
    ${t.panelBody({
		...n,
		columns: 1
	})}`;
}
function a(n, a) {
	let o = n.mobileMode === "drawer", s = n.mobileMode === "drilldown" ? a.find((e) => e.id === n.drill) : void 0, c = n.pattern === "menu";
	return e`<div
    class="drawer"
    id="mobile-menu"
    part="drawer"
    data-mode=${n.mobileMode}
    @pointerdown=${(e) => n.swipe(e)}
  >
    ${o ? e`<button
            type="button"
            class="back"
            @click=${() => {
		n.mobileOpen = !1, n.requestUpdate();
	}}
          >
            ${n.text("megaClose")}
          </button>` : t}
    ${n.searchable ? n.searchBox() : t}
    ${s ? i(n, s) : e`<ul role=${c ? "menu" : t}>
            ${a.map((e) => r(n, e, c))}
          </ul>`}
  </div>`;
}
export { a as render };
