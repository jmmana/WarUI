import { o as e } from "./warui-variants.mjs";
import { n as t } from "./warui-resolve-breakpoint-series.mjs";
import { f as n } from "./warui-button-layout.mjs";
// packages/components/dist/functions/layout/parse-button-size.js
function r(r) {
	return typeof r == "string" ? e(r, n, void 0) : t(r) ? r : void 0;
}
export { r as t };
