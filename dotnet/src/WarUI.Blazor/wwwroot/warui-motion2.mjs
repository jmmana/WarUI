import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-dev-warn.mjs";
import { t as n } from "./warui-attributes.mjs";
// packages/components/dist/components/button/features/motion.js
var r = e`
  @layer war.components {
    :host([motion='reduce']) *,
    :host([motion='reduce']) *::before,
    :host([motion='reduce']) *::after {
      animation: none !important;
      transition: none !important;
    }
  }
`;
function i(e) {
	let r, i = () => n(e, "data-reduced-motion", !!r?.matches || !!t.instantTransitions);
	return {
		hostConnected() {
			r = e.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)"), r?.addEventListener?.("change", i), i();
		},
		hostDisconnected() {
			r?.removeEventListener?.("change", i), r = void 0;
		}
	};
}
export { i as createController, r as styles };
