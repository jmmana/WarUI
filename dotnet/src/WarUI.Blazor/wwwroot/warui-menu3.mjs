import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/tabs/tabs-menu-actions.js
function n(e, t) {
	let n = e.find(t);
	if (!n) return [];
	let r = e.indexIn(e.raw(), t), i = (t) => {
		for (let n of t) e.close(n.value);
	};
	return [
		[e.text("tabsDuplicate"), () => e.duplicate(t)],
		[e.text("tabsMoveLeft"), () => e.move(t, r - 1)],
		[e.text("tabsMoveRight"), () => e.move(t, r + 1)],
		[e.text(n.pinned ? "tabsUnpin" : "tabsPin"), () => e.pin(t, !n.pinned)],
		...e.renamable ? [[e.text("tabsRename"), () => e.editing = t]] : [],
		...e.detachable ? [[e.text("tabsDetach"), () => e.detach(t)]] : [],
		[e.text("tabsCloseTab"), () => void e.close(t)],
		[e.text("tabsCloseOthers"), () => i(e.tabs().filter((e) => e.value !== t))],
		[e.text("tabsCloseAfter"), () => {
			let n = e.tabs();
			i(n.slice(n.findIndex((e) => e.value === t) + 1));
		}]
	];
}
function r(e) {
	if (e.menu?.type !== "actions") return;
	let t = e.renderRoot.querySelector(".menu"), n = e.button(e.menu.value);
	if (!t || !n) return;
	t.style.left = t.style.top = "0px";
	let r = t.getBoundingClientRect(), i = n.getBoundingClientRect(), a = e.getBoundingClientRect(), o = Math.max(a.left, Math.min(i.left, a.right - r.width));
	t.style.left = `${o - r.left}px`, t.style.top = `${i.bottom - r.top}px`;
}
// packages/components/dist/components/tabs/features/menu.js
function i(n, r) {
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
export { n as getMenuActions, i as render, r as setMenuPosition };
