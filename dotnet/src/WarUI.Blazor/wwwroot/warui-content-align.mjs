import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { o as n } from "./warui-variants.mjs";
import { t as r } from "./warui-apply-listeners.mjs";
import { t as i } from "./warui-get-button-base.mjs";
import { t as a } from "./warui-get-button-runtime.mjs";
import { r as o } from "./warui-button-layout.mjs";
import { t as s } from "./warui-apply-layout-fallback.mjs";
import { t as c } from "./warui-get-base-layout-value.mjs";
import { t as l } from "./warui-get-layout-value.mjs";
// packages/components/dist/components/button/features/content-align.js
var u = e`
  @layer war.components {
    [part='base'][data-content-align='start'] {
      justify-content: flex-start;
    }

    [part='base'][data-content-align='center'] {
      justify-content: center;
    }

    [part='base'][data-content-align='end'] {
      justify-content: flex-end;
    }

    [part='base'][data-content-align='space-between'] {
      justify-content: flex-start;
    }

    [part='base'][data-content-align='space-between'][data-has-end]:not(
        [data-shape='circle']
      )
      [part='end'] {
      display: inline-flex;
      align-items: center;
      margin-inline-start: auto;
      flex-shrink: 0;
    }
  }
`;
function d(e) {
	return e.assignedNodes().some((e) => e.nodeType === Node.ELEMENT_NODE || !!e.textContent?.trim());
}
function f(e) {
	let u = a(e);
	return {
		willUpdate(t) {
			s(e, t, "contentAlign", o, "center");
		},
		updated() {
			let a = i(e), s = e.renderRoot?.querySelector("slot[name=end]");
			r(s, "end", { slotchange: () => e.requestUpdate() }), u.hasEndSlot = !!(s && d(s)), t(a, "data-content-align", c(e, l(e, "contentAlign"), "center", (e) => n(e, o, void 0))), t(a, "data-has-end", !!u.hasEndSlot);
		}
	};
}
export { f as createController, d as hasSlotContent, u as styles };
