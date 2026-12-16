import { t as e } from "./warui-get-button-runtime.mjs";
// packages/components/dist/functions/layout/get-layout-value.js
function t(t, n) {
	if (n === "fullWidth" && t.block) return !0;
	let r = t[n];
	return r === void 0 ? e(t).provider?.[n] : r;
}
export { t };
