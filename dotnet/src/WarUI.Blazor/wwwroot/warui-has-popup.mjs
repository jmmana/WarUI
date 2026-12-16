import { t as e } from "./warui-attributes.mjs";
import { t } from "./warui-get-button-base.mjs";
// packages/components/dist/components/button/features/has-popup.js
function n(n) {
	return { updated() {
		let r = t(n);
		e(r, "aria-haspopup", n.hasPopup), e(r, "aria-expanded", n.expanded === void 0 ? void 0 : String(n.expanded));
	} };
}
export { n as createController };
