import { r as e, t } from "./warui-resolve-breakpoint-series.mjs";
import { i as n } from "./warui-features.mjs";
// packages/components/dist/functions/layout/get-base-layout-value.js
function r(r, i, a, o) {
	return e(i) ? (n(r, "responsive"), t(i, a, o).base) : o(i) ?? a;
}
export { r as t };
