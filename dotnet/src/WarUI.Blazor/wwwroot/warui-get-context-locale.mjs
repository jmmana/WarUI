import { t as e } from "./warui-get-canonical-locale.mjs";
// packages/components/dist/functions/intl/get-context-locale.js
function t(t) {
	return e(t.parentElement?.closest("[lang]")?.getAttribute("lang") ?? (t.getAttribute("lang") || void 0));
}
export { t };
