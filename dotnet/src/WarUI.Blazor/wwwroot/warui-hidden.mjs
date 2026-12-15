import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/dashboard-layout/features/hidden.js
function n(n, r, i) {
	let a = n;
	return e`${a.hiddenPanelAccess && r.hidden.length ? e`<nav
          class="hidden-menu"
          part="hidden-menu"
          aria-label=${a.text("dashHidden")}
        >
          ${r.hidden.map((t) => e`<button
                type="button"
                @click=${() => n.openHiddenPanel(t.id)}
              >
                ${t.title ?? t.id}
              </button>`)}
        </nav>` : t}${i ? e`<section
          role="dialog"
          aria-label=${i.title ?? i.id}
          class="hidden-open"
          part="hidden-open"
        >
          <button type="button" @click=${() => n.closeHiddenPanel()}>
            Close
          </button>
          <slot name=${`slot-${i.id}`}>${i.content ?? ""}</slot>
        </section>` : t}`;
}
export { n as render };
