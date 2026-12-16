import { t as e } from "./warui-attributes.mjs";
import { i as t } from "./warui-features.mjs";
import { t as n } from "./warui-get-button-base.mjs";
// packages/components/dist/components/button/features/read-only.js
function r(r) {
	return t(r, "state"), { updated() {
		e(n(r), "data-readonly", r.readOnly);
	} };
}
export { r as createController };
