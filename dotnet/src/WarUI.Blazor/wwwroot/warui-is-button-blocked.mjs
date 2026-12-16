import { t as e } from "./warui-get-button-state.mjs";
import { t } from "./warui-is-hard-disabled.mjs";
import { t as n } from "./warui-is-soft-disabled.mjs";
import { t as r } from "./warui-get-button-runtime.mjs";
// packages/components/dist/functions/dom/is-button-blocked.js
function i(i) {
	let { isPending: a } = e(i);
	return t(i) || n(i) || i.loading || !!r(i).cooling || a && i.pendingPolicy === "ignore" || i.forcedState === "disabled";
}
export { i as t };
