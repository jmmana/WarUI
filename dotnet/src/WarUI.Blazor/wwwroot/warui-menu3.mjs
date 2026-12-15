import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/tabs/features/menu.js
function n(n, r) {
	if (!n.menu) return t;
	let { type: i, value: a } = n.menu, o = i === "more" ? r.map((e) => [e.label, () => n.choose(e.value, "pointer")]) : n.actions(a);
	return e`<div
    class="popup menu"
    part="menu"
    role="menu"
    @keydown=${(e) => {
		let t = [...n.renderRoot.querySelectorAll(".menu button")], r = t.indexOf(e.target);
		if (e.key === "Escape") n.menu = null, n.focusTab(a || n.current());
		else if (e.key === "ArrowDown") t[(r + 1) % t.length]?.focus();
		else if (e.key === "ArrowUp") t.at(r - 1)?.focus();
		else return;
		e.preventDefault();
	}}
  >
    ${o.map(([t, r]) => e`<button
          type="button"
          role="menuitem"
          @click=${() => {
		n.menu = null, r();
	}}
        >
          ${t}
        </button>`)}
  </div>`;
}
export { n as render };
