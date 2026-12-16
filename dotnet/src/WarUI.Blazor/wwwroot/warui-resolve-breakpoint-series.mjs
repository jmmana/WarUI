import { t as e } from "./warui-is-plain-object.mjs";
import { g as t, t as n } from "./warui-button-layout.mjs";
// packages/components/dist/functions/layout/is-breakpoint-map.js
function r(r) {
	if (!e(r)) return !1;
	let i = Object.keys(r);
	return i.length === 0 || i.some((e) => t.has(e)) ? !1 : i.some((e) => n.has(e)) || i.length > 0;
}
// packages/components/dist/functions/layout/is-custom-size-object.js
function i(n) {
	if (!e(n)) return !1;
	let r = Object.keys(n);
	return r.length > 0 && r.every((e) => t.has(e));
}
// packages/components/dist/functions/layout/resolve-breakpoint-series.js
function a(t, n, r) {
	if (!e(t) || i(t)) {
		let e = r(t) ?? n;
		return {
			base: e,
			sm: e,
			md: e,
			lg: e,
			xl: e
		};
	}
	let a = t, o = a.base === void 0 ? n : r(a.base) ?? n, s = a.sm === void 0 ? o : r(a.sm) ?? o, c = a.md === void 0 ? s : r(a.md) ?? s, l = a.lg === void 0 ? c : r(a.lg) ?? c;
	return {
		base: o,
		sm: s,
		md: c,
		lg: l,
		xl: a.xl === void 0 ? l : r(a.xl) ?? l
	};
}
export { i as n, r, a as t };
