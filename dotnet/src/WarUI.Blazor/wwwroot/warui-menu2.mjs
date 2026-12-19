import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/dock-manager/features/menu.js
function n(n, i) {
	let a = n, o = a.menuOpen === i.id;
	return a.tabPosition === "left" || a.tabPosition, e`<button
      type="button"
      class="tool"
      part="overflow"
      aria-haspopup="menu"
      aria-expanded=${o ? "true" : "false"}
      aria-label=${a.text("dockManagerOverflow")}
      @click=${() => {
		a.menuOpen = o ? "" : i.id ?? "";
	}}
      @keydown=${(e) => {
		e.key === "Escape" && (a.menuOpen = "");
	}}
    >
      ▾
    </button>
    ${o ? e`<ul class="menu" role="menu" part="menu">
            ${(i.panes ?? []).map((e) => r(a, i, e))}
          </ul>` : t}`;
}
function r(t, n, r) {
	return e`<li role="none">
    <button
      type="button"
      role="menuitem"
      aria-current=${n.activePaneId === r.id ? "true" : "false"}
      @click=${() => {
		t.menuOpen = "", t.activatePane(r.id), t.updateComplete.then(() => t.focusTab(r.id));
	}}
    >
      ${String(r.title ?? r.id)}
    </button>
  </li>`;
}
export { n as render };
