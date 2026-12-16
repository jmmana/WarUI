import { n as e, t } from "./warui-dropdown-theme.mjs";
// packages/components/dist/components/dropdown/features/theming.js
var n = /* @__PURE__ */ new WeakMap();
function r(r) {
	let i = n.get(r);
	i || n.set(r, i = {
		tokens: [],
		seen: ""
	}), i.seen = r.brand;
	for (let e of i.tokens) r.style.removeProperty(e);
	if (i.tokens = [], i.result = void 0, i.seen) try {
		let n = e(i.seen);
		if (!n) throw TypeError("Invalid brand");
		let a = t(n);
		for (let [e, t] of Object.entries(a.tokens)) r.style.setProperty(e, t), i.tokens.push(e);
		i.result = {
			ok: a.ok,
			contrast: a.contrast
		};
	} catch (e) {
		i.result = {
			ok: !1,
			contrast: [],
			error: e.message
		};
	}
}
function i(e) {
	return (n.get(e)?.seen ?? "") !== e.brand && r(e), n.get(e)?.result;
}
function a(n) {
	let r = e(n.brand);
	return r ? t(r).css(":root") : "";
}
export { r as applyBrand, i as brandReport, a as brandTokensCss };
