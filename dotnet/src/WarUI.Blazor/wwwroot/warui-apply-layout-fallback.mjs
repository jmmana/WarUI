import { r as e } from "./warui-resolve-breakpoint-series.mjs";
import { t } from "./warui-emit-breakpoint-key-warnings.mjs";
import { t as n } from "./warui-emit-dev-warning.mjs";
import { t as r } from "./warui-get-closest-option.mjs";
// packages/components/dist/functions/layout/apply-layout-fallback.js
function i(i, a, o, s, c, l = !1) {
	let u = i[o];
	a.has(o) && u !== void 0 && (typeof u == "string" ? s.includes(u) || (i[o] = c, n(i, {
		code: `invalid-${o.replace(/[A-Z]/g, (e) => `-${e.toLowerCase()}`)}`,
		prop: o,
		value: u,
		suggestion: l && r(u, s) || c,
		message: `unknown ${o} "${u}", falling back to "${c}".`
	})) : e(u) && t(i, o, u));
}
export { i as t };
