import { f as e, o as t, s as n, t as r } from "./warui-slider-value-scale.mjs";
// packages/components/dist/components/range-slider/range-slider-move-rules.js
function i(e, t, n, r) {
	let i = r.minGap, a = r.min + i * t, o = r.max - i * (e.length - 1 - t), s = Math.min(o, Math.max(a, n));
	e[t] = s;
	for (let n = t + 1; n < e.length; n += 1) e[n] = Math.max(e[n], e[n - 1] + i);
	for (let n = t - 1; n >= 0; --n) e[n] = Math.min(e[n], e[n + 1] - i);
	return s !== n;
}
function a(e, t, n, r) {
	let i = r.minGap, a = t > 0 ? e[t - 1] + i : r.min, o = t < e.length - 1 ? e[t + 1] - i : r.max, s = Math.max(a, Math.min(o, n));
	return e[t] = s, s !== n;
}
function o(e, t, n) {
	let r = e.length - 1;
	if (n.maxSpan === null || r <= 0 || e[r] - e[0] <= n.maxSpan) return !1;
	if (n.pullAlong) {
		if (t === 0) for (let t = 1; t <= r; t += 1) e[t] = Math.min(e[t], e[0] + n.maxSpan);
		else for (let t = 0; t < r; t += 1) e[t] = Math.max(e[t], e[r] - n.maxSpan);
	} else t === 0 ? e[0] = e[r] - n.maxSpan : e[t] = e[0] + n.maxSpan;
	return !0;
}
// packages/components/dist/components/range-slider/range-slider-model.js
function s(e) {
	if (e === null) return null;
	let t = e.trim();
	if (!t) return [];
	if (t.startsWith("[")) try {
		let e = JSON.parse(t);
		return Array.isArray(e) ? e : [];
	} catch {
		return [];
	}
	return t.split(",").map((e) => e.trim() || null);
}
function c(t, n) {
	return e(t ?? null, n);
}
function l(e, t) {
	if (t === "date") return new Date(e).toISOString().slice(0, 10);
	if (t === "time") {
		let t = Math.round(e);
		return `${String(Math.floor(t / 3600)).padStart(2, "0")}:${String(Math.floor(t % 3600 / 60)).padStart(2, "0")}`;
	}
	return e;
}
function u(e, n) {
	return t(e, n.min, n.max, n.step, n.precision).value;
}
function d(e, t) {
	let n = e.map((e) => u(e, t)).sort((e, t) => e - t), r = t.max - t.min, i = Math.min(t.minGap, r / Math.max(1, n.length - 1));
	for (let e = 1; e < n.length; e += 1) n[e] = Math.max(n[e], n[e - 1] + i);
	for (let e = n.length - 1; e >= 0; --e) n[e] = Math.min(n[e], t.max - i * (n.length - 1 - e));
	if (t.maxSpan !== null && n.length > 1) {
		let e = Math.max(t.maxSpan, i * (n.length - 1));
		for (let t = 1; t < n.length; t += 1) n[t] = Math.min(n[t], n[0] + e);
	}
	return n;
}
function f(e, t, n) {
	for (let r of n.blocked) if (e > r.from && e < r.to) return t <= r.from ? r.from : r.to;
	return e;
}
function p(e, t, n, r) {
	let s = [...e], c = Math.max(0, Math.min(t, s.length - 1)), l = n < r.min ? "min" : n > r.max ? "max" : null, d = u(n, r), p = f(d, s[c], r);
	if (p !== d && (d = p, l = "blocked"), r.crossing === "swap") {
		s.splice(c, 1);
		let e = s.findIndex((e) => e > d);
		return e === -1 && (e = s.length), s.splice(e, 0, d), {
			points: s,
			index: e,
			limit: l
		};
	}
	(r.crossing === "push" || r.gapMode === "push" ? i(s, c, d, r) : a(s, c, d, r)) && (l = "gap"), o(s, c, r) && (l = "span");
	let m = s.length - 1;
	return c = Math.min(c, m), {
		points: s.map((e) => u(e, r)),
		index: c,
		limit: l
	};
}
function m(e, t, n) {
	if (!e.length) return [];
	let r = Math.max(n.min - e[0], Math.min(n.max - e[e.length - 1], t));
	return e.map((e) => u(e + r, n));
}
function h(e, t, r, i, a, o) {
	return n(e, t, r, i, a, o);
}
function g(e, t, n, i, a, o) {
	return r(e, t, n, i, a, o);
}
function _(e, t, n, r, i = 1e5) {
	let a = Math.max(1, Math.min(200, Math.floor(t))), o = Array(a).fill(0), s = Math.max(1, Math.ceil(e.length / Math.max(1, i))), c = r - n || 1;
	for (let t = 0; t < e.length; t += s) {
		let i = e[t];
		if (!Number.isFinite(i) || i < n || i > r) continue;
		let l = Math.min(a - 1, Math.floor((i - n) / c * a));
		o[l] = o[l] + s;
	}
	return {
		counts: o,
		sampled: s > 1,
		total: e.length
	};
}
var v = {
	toModel: (e) => [e.from, e.to],
	fromModel: (e) => ({
		from: e[0] ?? null,
		to: e[e.length - 1] ?? null
	})
};
function y(e) {
	let t = (e) => e.replace(/[&<>"]/g, (e) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;"
	})[e] ?? e), n = e.value.map((e) => e === null ? "" : String(e)).join(",");
	return `<war-range-slider label="${t(e.label)}" value="${t(n)}" min="${e.min ?? 0}" max="${e.max ?? 100}"><span data-ssr>${t(e.label)}: ${t(n.replace(",", " – "))}</span></war-range-slider>`;
}
export { s as a, m as c, v as d, d as i, c as l, l as n, h as o, p as r, y as s, _ as t, g as u };
