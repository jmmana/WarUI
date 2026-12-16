import { a as e } from "./warui-variants.mjs";
// packages/components/dist/components/backdrop/backdrop-values.js
var t = {
	base: 0,
	dropdown: 1e3,
	sticky: 1100,
	overlay: 1200,
	modal: 1300,
	popover: 1400,
	toast: 1500,
	tooltip: 1600
}, n = [
	"fade",
	"scale",
	"slide",
	"none"
], r = ["shared", "accumulate"], i = [
	"property",
	"method",
	"escape",
	"outside-click",
	"close-button",
	"swipe",
	"hover",
	"route"
], a = [
	"rect",
	"rounded",
	"circle"
], o = .5, s = "ease-out", c = 5e3, l = 1e4;
function u(e) {
	if (typeof e == "string" && e.trim() === "" || typeof e != "number" && typeof e != "string") return;
	let t = Number(e);
	return Number.isFinite(t) ? t : void 0;
}
function d(t) {
	let n = u(t);
	return n === void 0 ? o : e(n, 0, 1);
}
function f(t, n, r) {
	let i = u(t);
	return i === void 0 ? n : Math.round(e(i, 0, r));
}
function p(t) {
	let n = u(t);
	return n === void 0 ? 0 : e(n, 0, 40);
}
function m(t) {
	let n = u(t);
	return n === void 0 ? void 0 : Math.trunc(e(n, -1e6, 1e6));
}
var h = String.raw`[^;{}<>"'\\]*`, g = new RegExp([
	String.raw`^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$`,
	"^[a-z]+$",
	String.raw`^(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)\(${h}(?:\(${h}\)${h})*\)$`,
	String.raw`^var\(--[\w-]+(?:,[^;{}<>"'\\()]*)?\)$`
].join("|"), "i");
function _(e) {
	if (typeof e != "string") return;
	let t = e.trim();
	return t && t.length <= 200 && g.test(t) ? t : void 0;
}
var v = new RegExp(String.raw`^(?:repeating-)?(?:linear|radial|conic)-gradient\(${h}(?:\(${h}\)${h})*\)$`, "i"), y = /^(?:https?:\/\/|\/(?!\/)|\.{1,2}\/|data:image\/(?:png|jpe?g|gif|webp|avif);base64,)[^\s"'()\\<>]+$/i;
function b(e) {
	if (typeof e != "string") return;
	let t = e.trim();
	if (!(!t || t.length > 4e3)) {
		if (v.test(t)) return {
			kind: "gradient",
			css: t
		};
		if (y.test(t)) return {
			kind: "image",
			url: t
		};
	}
}
var x = /^cubic-bezier\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)$/i, S = [
	"linear",
	"ease",
	"ease-in",
	"ease-out",
	"ease-in-out"
];
function C(e) {
	if (typeof e != "string") return s;
	let t = e.trim().toLowerCase();
	if (S.includes(t)) return t;
	let n = x.exec(t);
	if (n) {
		let e = n.slice(1).map(Number);
		if (e.every(Number.isFinite) && e[0] >= 0 && e[0] <= 1 && e[2] >= 0 && e[2] <= 1) return `cubic-bezier(${e.join(", ")})`;
	}
	return s;
}
function w(t, n, r) {
	let i = (e) => Math.round(e * 100) / 100, { x: a, y: o, width: s, height: c } = t, l = 1e5, u = `M-100000 -100000H${l}V${l}H-100000Z`;
	if (n === "circle") {
		let e = s / 2, t = c / 2;
		return `path(evenodd, "${u}M${i(a + e - e)} ${i(o + t)}a${i(e)} ${i(t)} 0 1 0 ${i(s)} 0a${i(e)} ${i(t)} 0 1 0 ${i(-s)} 0Z")`;
	}
	let d = n === "rounded" ? e(r, 0, Math.min(s, c) / 2) : 0;
	return `path(evenodd, "${u}${d ? `M${i(a + d)} ${i(o)}H${i(a + s - d)}a${i(d)} ${i(d)} 0 0 1 ${i(d)} ${i(d)}V${i(o + c - d)}a${i(d)} ${i(d)} 0 0 1 ${i(-d)} ${i(d)}H${i(a + d)}a${i(d)} ${i(d)} 0 0 1 ${i(-d)} ${i(-d)}V${i(o + d)}a${i(d)} ${i(d)} 0 0 1 ${i(d)} ${i(-d)}Z` : `M${i(a)} ${i(o)}h${i(s)}v${i(c)}h${i(-s)}Z`}")`;
}
export { a, b as c, C as d, f, u as g, w as h, t as i, p as l, m, c as n, r as o, d as p, i as r, n as s, l as t, _ as u };
