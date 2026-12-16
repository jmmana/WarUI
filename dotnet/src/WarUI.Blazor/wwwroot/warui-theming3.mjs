import { i as e } from "./warui-tokens.mjs";
import { c as t, d as n, f as r, m as i, p as a, s as o } from "./warui-tooltip-theme.mjs";
// packages/components/dist/components/tooltip/features/theming.js
function s(a, o) {
	let s = {}, c, l, u = r(a.brand);
	if (a.brand) try {
		if (!u) throw TypeError("Invalid brand");
		c = n(u), Object.assign(s, c.tokens);
	} catch (e) {
		l = e.message;
	}
	let d = a.colorScale?.length ? a.colorScale : a.palette;
	if (d) try {
		Object.assign(s, i(d, o));
	} catch {}
	return typeof a.fontScale == "number" && Number.isFinite(a.fontScale) && Object.assign(s, e(a.fontScale)), Object.assign(s, t(a.tokens)), {
		tokens: s,
		brand: c,
		error: l
	};
}
function c(e, t) {
	return a(e, t);
}
function l(e, t, n) {
	return o(e, n, {
		contrast: !0,
		overrides: t
	});
}
export { s as collect, l as exportTokens, c as paletteReport };
