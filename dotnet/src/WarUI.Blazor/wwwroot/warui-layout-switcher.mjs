import "./warui-war-data-view.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import "./warui-lit.mjs";
// packages/components/dist/components/data-view/features/layout-switcher.js
function n(n) {
	let r = n.layoutModes;
	return !n.layoutSwitcher || r.length < 2 || n.layoutSwitcherPosition === "none" ? t : e`<div
    role="radiogroup"
    aria-label="Layout"
    part="layout-switcher"
    data-position=${n.layoutSwitcherPosition}
    @keydown=${(e) => {
		let t = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
		if (!t) return;
		e.preventDefault();
		let i = r[(r.indexOf(n.layout) + t + r.length) % r.length];
		n.setLayout(i, "user"), n.updateComplete.then(() => n.renderRoot.querySelector("[role=\"radio\"][aria-checked=\"true\"]")?.focus());
	}}
  >
    ${r.map((t) => e`<button
          type="button"
          role="radio"
          aria-checked=${String(t === n.layout)}
          tabindex=${t === n.layout ? "0" : "-1"}
          @click=${() => n.setLayout(t, "user")}
        >
          ${n.constructor.customLayouts.get(t)?.label ?? t}
        </button>`)}
  </div>`;
}
export { n as render };
