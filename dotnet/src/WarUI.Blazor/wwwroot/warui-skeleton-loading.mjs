var e = Date.now();
function t(e, t = 0) {
	let n = typeof e == "string" && e.trim() !== "" ? Number(e) : e;
	return typeof n == "number" && Number.isFinite(n) && n >= 0 ? Math.floor(n) : t;
}
function n(e, t, n = 1) {
	let r = typeof e == "string" && e.trim() !== "" ? Number(e) : e;
	return typeof r != "number" || !Number.isFinite(r) ? n : Math.min(t, Math.max(1, Math.floor(r)));
}
var r = /^\d*\.?\d+(px|rem|em|%|ch|vw|vh|vmin|vmax)$/, i = /^\d*\.?\d+(\s*\/\s*\d*\.?\d+)?$/;
function a(e) {
	if (typeof e == "number") return Number.isFinite(e) && e >= 0 ? `${e}px` : void 0;
	if (typeof e != "string") return;
	let t = e.trim();
	return /^\d*\.?\d+$/.test(t) ? `${t}px` : t.toLowerCase() === "auto" ? "auto" : r.test(t) ? t : void 0;
}
function o(e) {
	if (typeof e == "number") return Number.isFinite(e) && e > 0 ? String(e) : void 0;
	if (typeof e != "string") return;
	let t = e.trim();
	if (i.test(t)) return t.split("/").map((e) => Number(e)).every((e) => e > 0) ? t : void 0;
}
var s = [
	"base",
	"sm",
	"md",
	"lg",
	"xl"
], c = {
	base: 0,
	sm: 480,
	md: 768,
	lg: 1024,
	xl: 1280
};
function l(e) {
	let t = "base";
	for (let n of s) Number.isFinite(e) && e >= c[n] && (t = n);
	return t;
}
function u(e) {
	let t = e;
	if (typeof e == "string") try {
		t = JSON.parse(e);
	} catch {
		return;
	}
	if (!t || typeof t != "object" || Array.isArray(t)) return;
	let n = {};
	for (let e of s) {
		let r = t[e], i = typeof r == "string" && r.trim() !== "" ? Number(r) : r;
		typeof i == "number" && Number.isFinite(i) && (n[e] = Math.min(20, Math.max(1, Math.floor(i))));
	}
	return Object.keys(n).length ? n : void 0;
}
function d(e, t, n) {
	let r = s.indexOf(l(t));
	for (let t = r; t >= 0; --t) {
		let n = e[s[t]];
		if (n !== void 0) return n;
	}
	return n;
}
function f(e, t = !1) {
	if (typeof e == "string" && e.trim().toLowerCase() === "none") return t ? "none" : void 0;
	let n = a(e);
	return n === "auto" ? void 0 : n;
}
var p = {
	none: "0px",
	sm: "var(--war-space-sm, 0.5rem)",
	md: "var(--war-space-md, 1rem)",
	lg: "var(--war-space-lg, 1.5rem)",
	xl: "var(--war-space-xl, 2rem)"
};
function m(e) {
	if (typeof e == "string") {
		let t = p[e.trim().toLowerCase()];
		if (t) return t;
	}
	let t = a(e);
	return t === "auto" ? void 0 : t;
}
function h(e) {
	let t = e;
	if (typeof e == "string") {
		let n = e.trim();
		try {
			t = n.startsWith("[") ? JSON.parse(n) : n.split(",");
		} catch {
			t = [];
		}
	}
	return Array.isArray(t) ? t.map((e) => a(e) ?? "") : [];
}
function g(t = Date.now()) {
	return `-${(t - e) % 1600}ms`;
}
var _ = "a[href], area[href], button, input, select, textarea, summary, iframe, [contenteditable]:not([contenteditable=\"false\"]), [tabindex]:not([tabindex^=\"-\"])";
function v(e) {
	let t = [];
	for (let n of e) n instanceof Element && (n.matches("a[href], area[href], button, input, select, textarea, summary, iframe, [contenteditable]:not([contenteditable=\"false\"]), [tabindex]:not([tabindex^=\"-\"])") && t.push(n), t.push(...n.querySelectorAll(_)));
	return t;
}
function y() {
	let e = globalThis.process?.env?.NODE_ENV;
	return e !== void 0 && e !== "production";
}
var b = /* @__PURE__ */ new Map();
function x(e, t) {
	let n = b.get(e);
	n || b.set(e, n = /* @__PURE__ */ new Set()), n.add(t);
}
function S(e, t) {
	let n = b.get(e);
	n && (n.delete(t), n.size || b.delete(e));
}
function C(e, t) {
	return [...b.get(e) ?? []].filter((e) => e !== t);
}
export { h as a, d as c, m as d, a as f, g as h, S as i, f as l, o as m, y as n, u as o, t as p, x as r, C as s, v as t, n as u };
