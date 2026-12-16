import { i as e, n as t, r as n, t as r } from "./warui-popover-theme.mjs";
// packages/components/dist/components/popover/features/theme.js
var i = /* @__PURE__ */ new WeakMap();
function a(a) {
	let o = i.get(a);
	o || i.set(a, o = {
		tokens: [],
		key: ""
	});
	let s = `${a.brand}|${a.accentPalette}`;
	if (s === o.key) return;
	o.key = s;
	for (let e of o.tokens) a.style.removeProperty(e);
	o.tokens = [], o.brand = void 0, o.palette = void 0;
	let c = o, l = (e) => {
		for (let [t, n] of Object.entries(e)) a.style.setProperty(t, n), c.tokens.push(t);
	}, u = e(a.accentPalette);
	if (u) {
		let e = n(u);
		l(e.tokens), o.palette = e.report;
	}
	if (a.brand) try {
		let e = t(a.brand);
		if (!e) throw TypeError("Invalid brand");
		let n = r(e);
		l(n.tokens), o.brand = {
			ok: n.ok,
			contrast: n.contrast
		};
	} catch (e) {
		o.brand = {
			ok: !1,
			contrast: [],
			error: e.message
		};
	}
}
function o(e) {
	return a(e), i.get(e)?.brand;
}
function s(e) {
	return a(e), i.get(e)?.palette;
}
function c(e) {
	let n = t(e.brand);
	return n ? r(n).css(":root") : "";
}
export { a as applyTheme, o as brandReport, c as brandTokensCss, s as paletteReport };
