import { a as e, o as t } from "./warui-variants.mjs";
// packages/components/dist/components/fab/fab-placement.js
var n = [
	"top-start",
	"top",
	"top-end",
	"start",
	"end",
	"bottom-start",
	"bottom",
	"bottom-end"
], r = ["fixed", "anchored"], i = [
	"edge",
	"corner",
	"none"
], a = [
	"sm",
	"md",
	"lg"
], o = 5e3, s = 0x7fffffff, c = "footer, [role=\"contentinfo\"], [data-war-avoid]", l = 200, u = 50, d = 2e3;
function f(e) {
	return t(e, n, void 0);
}
function p(t, n = {
	x: 16,
	y: 16
}) {
	let r = [];
	return typeof t == "number" ? r = [t] : typeof t == "string" && t.trim() !== "" && (r = t.trim().split(/[\s,]+/).map(Number)), r.length === 0 || r.length > 2 || r.some((e) => typeof e != "number" || !Number.isFinite(e)) ? n : {
		x: e(r[0], 0, 512),
		y: e(r[1] ?? r[0], 0, 512)
	};
}
function m(e) {
	let t = e;
	if (typeof e == "string") try {
		t = JSON.parse(e);
	} catch {
		return [];
	}
	return Array.isArray(t) ? t.slice(0, u).filter((e) => typeof e == "object" && !!e && !Array.isArray(e)) : [];
}
function h(e, n, r) {
	let i = {
		position: e.position,
		offset: p(e.offset),
		size: void 0,
		extended: void 0,
		hidden: !1
	};
	for (let e of n) {
		let n = typeof e.minWidth == "number" ? e.minWidth : -1e400, o = typeof e.maxWidth == "number" ? e.maxWidth : 1e400;
		if (!(r >= n && r <= o)) continue;
		i.position = e.position === "inline" ? void 0 : f(e.position) ?? i.position, e.offset !== void 0 && (i.offset = p(e.offset, i.offset));
		let s = t(e.size, a, void 0);
		s && (i.size = s), typeof e.extended == "boolean" && (i.extended = e.extended), typeof e.hidden == "boolean" && (i.hidden = e.hidden);
	}
	return i;
}
function g(e, t, n) {
	let r = t - e.last;
	if (e.last = t, r === 0 || (Math.sign(r) !== Math.sign(e.travel) && (e.travel = 0), e.travel += r, Math.abs(e.travel) < n)) return;
	let i = e.travel > 0 ? "down" : "up";
	return e.travel = 0, i;
}
function _(e) {
	return (Array.isArray(e) ? e : typeof e == "string" ? e.split(/[\s,]+/) : []).filter((e) => typeof e == "string").map((e) => e.trim()).filter((e) => e !== "" && e.length <= l).slice(0, u);
}
function v(e, t) {
	if (e.length > l || t.length > d) return !1;
	let n = (e) => e.split("/").filter(Boolean), r = n(e), i = n(t.split(/[?#]/)[0] ?? ""), a = /* @__PURE__ */ new Map(), o = (e, t) => {
		let n = e * (i.length + 1) + t, s = a.get(n);
		if (s !== void 0) return s;
		let c, l = r[e];
		return c = l === void 0 ? t === i.length : l === "**" ? o(e + 1, t) || t < i.length && o(e, t + 1) : t >= i.length ? !1 : l === "*" || l.startsWith(":") || l === i[t] ? o(e + 1, t + 1) : !1, a.set(n, c), c;
	};
	return o(0, 0);
}
function y(e, t) {
	let n = (e) => e.startsWith("/") ? v(e, t.path) : t.section(e), r = e.filter((e) => !e.startsWith("!"));
	return e.filter((e) => e.startsWith("!") && e.length > 1).map((e) => e.slice(1)).some(n) ? !1 : r.length === 0 || r.some(n);
}
function b(e) {
	if (typeof e != "string") return "all";
	let t = e.trim().toLowerCase();
	return t === "false" || t === "none" ? "none" : t === "print" ? "print" : "all";
}
function x(e) {
	try {
		return e.self !== e.top;
	} catch {
		return !0;
	}
}
function S(e, t) {
	if (!t || t.scale > 1.01) return 0;
	let n = e.innerHeight - t.height - t.offsetTop;
	return Number.isFinite(n) && n >= 100 ? Math.round(n) : 0;
}
function C(e, t, n, r, i) {
	let a = 0;
	for (let o of t) {
		let t = o.right <= o.left && o.bottom <= o.top, s = o.left < e.right && o.right > e.left, c = o.bottom > n - r - (e.bottom - e.top);
		t || !s || !c || o.top >= n || (a = Math.max(a, n - o.top + i - r));
	}
	return Math.max(0, Math.round(a));
}
function w(e, t) {
	let n = [], r = 0;
	for (let i of e) n.push(r), r += i.height + t;
	return n;
}
function T(t, n, r) {
	let i = Math.max(n.margin.x, n.width - n.margin.x), a = Math.max(n.margin.y, n.height - n.margin.y), o = e(t.x, n.margin.x, i), s = e(t.y, n.margin.y, a);
	if (r === "none") return {
		x: o,
		y: s
	};
	let c = o - n.margin.x < i - o ? n.margin.x : i;
	return r === "edge" ? {
		x: c,
		y: s
	} : {
		x: c,
		y: s - n.margin.y < a - s ? n.margin.y : a
	};
}
function E(e) {
	if (typeof e == "string") try {
		let { x: t, y: n } = JSON.parse(e);
		if (typeof t == "number" && typeof n == "number" && t >= 0 && t <= 1 && n >= 0 && n <= 1) return {
			x: t,
			y: n
		};
	} catch {}
}
function D(t) {
	let n = typeof t == "string" ? Number(t) : t;
	if (typeof n == "number" && Number.isFinite(n)) return Math.round(e(n, 0, s));
}
export { g as _, o as a, x as c, b as d, m as f, h as g, D as h, i, S as l, E as m, r as n, C as o, _ as p, n as r, y as s, c as t, f as u, T as v, w as y };
