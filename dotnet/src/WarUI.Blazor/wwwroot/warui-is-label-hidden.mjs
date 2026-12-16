import { t as e } from "./warui-is-button-busy.mjs";
import { t } from "./warui-get-button-base.mjs";
// packages/components/dist/functions/dom/is-label-hidden.js
function n(n) {
	return e(n) && n.labelWhileLoading === "hide" || t(n)?.dataset.shape === "circle";
}
export { n as t };
