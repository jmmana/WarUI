import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/dock-manager/features/menu.js
function n(n, r) {
	let i = n, a = i.menuOpen === r.id;
	return i.tabPosition === "left" || i.tabPosition, e`<button
      type="button"
      class="tool"
      part="overflow"
      aria-haspopup="menu"
      aria-expanded=${a ? "true" : "false"}
      aria-label=${i.text("dockManagerOverflow")}
      @click=${() => {
		i.menuOpen = a ? "" : r.id ?? "";
	}}
      @keydown=${(e) => {
		e.key === "Escape" && (i.menuOpen = "");
	}}
    >
      ▾
    </button>
    ${a ? e`<ul class="menu" role="menu" part="menu">
            ${(r.panes ?? []).map((t) => e`<li role="none">
                  <button
                    type="button"
                    role="menuitem"
                    aria-current=${r.activePaneId === t.id ? "true" : "false"}
                    @click=${() => {
		i.menuOpen = "", i.activatePane(t.id), i.updateComplete.then(() => i.focusTab(t.id));
	}}
                  >
                    ${String(t.title ?? t.id)}
                  </button>
                </li>`)}
          </ul>` : t}`;
}
export { n as render };
