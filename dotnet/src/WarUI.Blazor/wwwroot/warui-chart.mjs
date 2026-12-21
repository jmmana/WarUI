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
	let n = e.host, r = n.chartPoints, i = Array.isArray(r) ? r : [], o = t(n.maxPoints, 1e4), { features: s, requested: c } = l(n, i, o, e), d = !!s, f = n.windowing === !0, p = a.get(e);
	if (p && p.raw === r && p.length === i.length && p.max === o && p.method === c && p.ready === d && p.windowing === f) return p;
	let { shown: m, valid: h, method: g } = u(i, o, c, s), _ = {
		raw: r,
		length: i.length,
		max: o,
		method: c,
		ready: d,
		windowing: f,
		shown: m,
		sorted: f ? [...m].sort((e, t) => e.x - t.x) : [],
		summary: {
			total: i.length,
			shown: m.length,
			hidden: i.length - m.length,
			invalid: i.length - h.length,
			method: g
		}
	};
	return a.set(e, _), _;
}
function l(e, t, n, r) {
	let i = [
		"head",
		"stride",
		"extremes"
	].includes(e.sampling) ? e.sampling : "stride";
	return {
		features: i === "extremes" && t.length > n ? r.feature("extremes", !0) : void 0,
		requested: i
	};
}
function u(e, t, i, a) {
	let o = e.filter(n), s = o, c = "none";
	return o.length > t && (c = i === "head" ? "head" : "stride", s = i === "head" ? o.slice(0, t) : r(o, t), i === "extremes" && a?.extremes && (c = "extremes", s = a.extremes(o, t))), {
		shown: s,
		valid: o,
		method: c
	};
}
function d(t, n, r, a) {
	let o = c(t);
	return t.host.windowing ? i(o.sorted, n, r, a) : e(o.shown, n, r, a);
}
export { c as createChartPointSet, o as drop, s as getChartPoints, d as getNearestPoint };
