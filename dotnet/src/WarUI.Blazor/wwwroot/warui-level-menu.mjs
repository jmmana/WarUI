import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/pivot-grid/features/level-menu.js
function n(n) {
	let r = n.levelMenu;
	if (!r) return t;
	let i = (e) => {
		e ? n.expandLevel(r.axis, r.level) : n.collapseLevel(r.axis, r.level), n.levelMenu = void 0;
	};
	return e`<div class="menu" role="menu" data-menu="level">
    <button
      type="button"
      role="menuitem"
      data-action="expand-level"
      @click=${() => i(!0)}
    >
      Expand level
    </button>
    <button
      type="button"
      role="menuitem"
      data-action="collapse-level"
      @click=${() => i(!1)}
    >
      Collapse level
    </button>
  </div>`;
}
export { n as render };
