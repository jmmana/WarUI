import { a as e } from "./warui-features.mjs";
import { t } from "./warui-get-button-runtime.mjs";
import { syncFormListeners as n } from "./warui-type.mjs";
// packages/components/dist/components/button/features/pending-on-submit.js
function r(r) {
	e(r, "click");
	let i = {
		submit: () => {
			r.pendingOnSubmit && t(r).submitting && r.setState("loading");
		},
		reset: () => {
			r.pendingOnSubmit && r.setState("idle");
		}
	};
	return {
		updated() {
			r.pendingOnSubmit && n(r, "pendingOnSubmit", i);
		},
		hostDisconnected() {
			n(r, "pendingOnSubmit", i);
		}
	};
}
export { r as createController };
