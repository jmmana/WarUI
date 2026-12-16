import { t as e } from "./warui-set-base-styles.mjs";
import { t } from "./warui-parse-css-length.mjs";
// packages/components/dist/components/button/features/icon-size.js
function n(e) {
	let n = t(e);
	return n.isNegative ? void 0 : n.value;
}
function r(t) {
	return { updated() {
		e(t, "iconSize", { "--war-button-icon-size": n(t.iconSize) });
	} };
}
export { r as createController, n as getPositiveLength };
