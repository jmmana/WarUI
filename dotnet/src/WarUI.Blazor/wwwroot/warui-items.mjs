import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/popover/features/items.js
function n(n) {
	if (!n.items) return t;
	if (!n.items.length) return e`<div part="empty">
      <slot name="empty">${n.text("popoverEmpty")}</slot>
    </div>`;
	let r = n.pattern === "listbox", i = n.items, a = n.maxItems > 0 ? i.slice(0, n.maxItems) : i, o = i.length - a.length;
	return e`<ul
      role=${r ? "listbox" : "menu"}
      aria-label=${n.accessibleName()}
      @keydown=${n.onItemKey}
    >
      ${a.map((a, o) => e`<li role="none">
            <button
              part="item"
              type="button"
              role=${r ? "option" : "menuitem"}
              aria-selected=${r ? String(n.value === a.id) : t}
              aria-posinset=${o + 1}
              aria-setsize=${i.length}
              ?disabled=${a.disabled}
              @click=${() => n.choose(a)}
            >
              ${a.label}
            </button>
          </li>`)}
    </ul>
    ${o > 0 ? e`<p part="summary" role="status">
            ${n.text("popoverSummary", {
		shown: a.length,
		total: i.length
	})}
          </p>` : t}`;
}
export { n as render };
