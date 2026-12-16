import { t as e } from "./warui-tooltip-integration.mjs";
// packages/components/dist/components/tooltip/features/chart.js
var t = (e, t) => typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : t, n = (e) => {
	let t = e;
	return !!t && typeof t == "object" && Number.isFinite(t.x) && Number.isFinite(t.y) && t.x >= 0 && t.x <= 1 && t.y >= 0 && t.y <= 1;
};
function r(e, t) {
	if (t <= 1) return e.slice(0, t);
	let n = (e.length - 1) / (t - 1);
	return Array.from({ length: t }, (t, r) => e[Math.round(r * n)]);
}
function i(e, t, n, r) {
	let i = t / r.width, a = 0, o = e.length;
	for (; a < o;) {
		let t = a + o >> 1;
		e[t].x < i ? a = t + 1 : o = t;
	}
	let s, c = 1e400, l = (i) => {
		let a = e[i];
		if (!a || Math.abs(a.x * r.width - t) >= c) return !1;
		let o = Math.hypot(a.x * r.width - t, a.y * r.height - n);
		return o < c && (s = a, c = o), !0;
	};
	for (let t = a - 1, n = a; t >= 0 || n < e.length;) {
		let r = t >= 0 && l(t), i = n < e.length && l(n);
		t = r ? t - 1 : -1, n = i ? n + 1 : e.length;
	}
	return s;
}
var a = /* @__PURE__ */ new WeakMap();
function o(e) {
	a.delete(e);
}
function s(e) {
	return c(e).shown;
}
function c(e) {
	let i = e.host, o = i.chartPoints, s = Array.isArray(o) ? o : [], c = t(i.maxPoints, 1e4), l = [
		"head",
		"stride",
		"extremes"
	].includes(i.sampling) ? i.sampling : "stride", u = l === "extremes" && s.length > c ? e.feature("extremes", !0) : void 0, d = !!u, f = i.windowing === !0, p = a.get(e);
	if (p && p.raw === o && p.length === s.length && p.max === c && p.method === l && p.ready === d && p.windowing === f) return p;
	let m = s.filter(n), h = m, g = "none";
	m.length > c && (g = l === "head" ? "head" : "stride", h = l === "head" ? m.slice(0, c) : r(m, c), l === "extremes" && u?.extremes && (g = "extremes", h = u.extremes(m, c)));
	let _ = {
		raw: o,
		length: s.length,
		max: c,
		method: l,
		ready: d,
		windowing: f,
		shown: h,
		sorted: f ? [...h].sort((e, t) => e.x - t.x) : [],
		summary: {
			total: s.length,
			shown: h.length,
			hidden: s.length - h.length,
			invalid: s.length - m.length,
			method: g
		}
	};
	return a.set(e, _), _;
}
function l(t, n, r, a) {
	let o = c(t);
	return t.host.windowing ? i(o.sorted, n, r, a) : e(o.shown, n, r, a);
}
export { c as build, o as drop, l as nearest, s as points };
