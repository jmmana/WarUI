import { a as e } from "./warui-variants.mjs";
// packages/components/dist/components/divider/divider-contexts.js
var t = [
	"list",
	"menu",
	"toolbar",
	"section",
	"form",
	"table"
], n = {
	list: { role: "separator" },
	menu: {
		role: "separator",
		spacing: "xs"
	},
	toolbar: {
		role: "separator",
		orientation: "vertical",
		spacing: "xs"
	},
	section: {
		role: "separator",
		spacing: "md"
	},
	form: {
		role: "separator",
		spacing: "lg"
	},
	table: { role: "none" }
}, r = {
	sm: 640,
	md: 768,
	lg: 1024,
	xl: 1280
};
function i(e) {
	return typeof e == "string" && e in r;
}
function a(e) {
	if (typeof e != "string") return [];
	let t = [];
	for (let n of e.trim().split(/\s+/)) {
		let [e, a] = n.split(":"), o = a === void 0 ? e : a;
		(o === "horizontal" || o === "vertical") && (a === void 0 ? t.push({
			min: 0,
			orientation: o
		}) : i(e) && t.push({
			min: r[e],
			orientation: o
		}));
	}
	return t.sort((e, t) => e.min - t.min);
}
function o(e, t) {
	let n;
	for (let r of e) (r.min === 0 || t(r.min)) && (n = r.orientation);
	return n;
}
function s(e, t, n) {
	let r = (e, t) => e === void 0 || e === "" || !Number.isFinite(Number(e)) ? t : Number(e), i = r(e, 0), a = r(t, 100), o = r(n, 1);
	return {
		min: Math.min(i, a),
		max: Math.max(i, a),
		step: o > 0 ? o : 1
	};
}
function c(t, n, r, i, a) {
	let { min: o, max: s, step: c } = r, l;
	switch (t) {
		case "ArrowRight":
			if (!i) return;
			l = n + (a ? -c : c);
			break;
		case "ArrowLeft":
			if (!i) return;
			l = n + (a ? c : -c);
			break;
		case "ArrowDown":
			if (i) return;
			l = n + c;
			break;
		case "ArrowUp":
			if (i) return;
			l = n - c;
			break;
		case "PageUp":
			l = n + c * 10;
			break;
		case "PageDown":
			l = n - c * 10;
			break;
		case "Home":
			l = o;
			break;
		case "End":
			l = s;
			break;
		default: return;
	}
	return e(l, o, s);
}
function l(e) {
	let t;
	return e.map((e) => {
		if (!e.visible) return !1;
		let n = t !== void 0 && t.line === e.line;
		return t = e, n;
	});
}
export { c as a, o as c, i, l, t as n, a as o, n as r, s, r as t };
