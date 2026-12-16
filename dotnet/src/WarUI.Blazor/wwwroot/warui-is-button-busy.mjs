import { t as e } from "./warui-get-button-state.mjs";
// packages/components/dist/functions/dom/is-button-busy.js
function t(t) {
	return t.loading || e(t).isPending;
}
export { t };
