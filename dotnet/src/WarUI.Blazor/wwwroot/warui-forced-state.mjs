import { t as e } from "./warui-attributes.mjs";
import { a as t } from "./warui-features.mjs";
import { o as n } from "./warui-variants.mjs";
import { t as r } from "./warui-get-button-base.mjs";
import { o as i } from "./warui-button-options.mjs";
// packages/components/dist/components/button/features/forced-state.js
function a(a) {
	return t(a, "state"), {
		willUpdate(e) {
			e.has("forcedState") && a.forcedState !== void 0 && (a.forcedState = n(a.forcedState, i, void 0));
		},
		updated() {
			let t = a.forcedState;
			e(r(a), "data-forced-state", t && t !== "rest" ? t : void 0);
		}
	};
}
export { a as createController };
