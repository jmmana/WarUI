import { t as e } from "./warui-get-button-state.mjs";
// packages/components/dist/functions/dom/is-hard-disabled.js
function t(t) {
	return t.disabled || e(t).isDisabledByForm;
}
export { t };
