import { W as e, it as t, st as n, z as r } from "./warui-slider-model.mjs";
// packages/components/dist/components/range-slider/range-slider-model.js
function i(e) {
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
function a(e, t) {
	return r(e ?? null, t);
}
function o(e, t) {
	if (t === "date") return new Date(e).toISOString().slice(0, 10);
	if (t === "time") {
		let t = Math.round(e);
		return `${String(Math.floor(t / 3600)).padStart(2, "0")}:${String(Math.floor(t % 3600 / 60)).padStart(2, "0")}`;
	}
	return e;
}
function s(e, n) {
	return t(e, n.min, n.max, n.step, n.precision).value;
}
function c(e, t) {
	let n = e.map((e) => s(e, t)).sort((e, t) => e - t), r = t.max - t.min, i = Math.min(t.minGap, r / Math.max(1, n.length - 1));
	for (let e = 1; e < n.length; e += 1) n[e] = Math.max(n[e], n[e - 1] + i);
	for (let e = n.length - 1; e >= 0; --e) n[e] = Math.min(n[e], t.max - i * (n.length - 1 - e));
	if (t.maxSpan !== null && n.length > 1) {
		let e = Math.max(t.maxSpan, i * (n.length - 1));
		for (let t = 1; t < n.length; t += 1) n[t] = Math.min(n[t], n[0] + e);
	}
	return n;
}
function l(e, t, n) {
	for (let r of n.blocked) if (e > r.from && e < r.to) return t <= r.from ? r.from : r.to;
	return e;
}
function u(e, t, n, r) {
	let i = [...e], a = Math.max(0, Math.min(t, i.length - 1)), o = n < r.min ? "min" : n > r.max ? "max" : null, c = s(n, r), u = l(c, i[a], r);
	if (u !== c && (c = u, o = "blocked"), r.crossing === "swap") {
		i.splice(a, 1);
		let e = i.findIndex((e) => e > c);
		return e === -1 && (e = i.length), i.splice(e, 0, c), {
			points: i,
			index: e,
			limit: o
		};
	}
	let d = r.minGap;
	if (r.crossing === "push" || r.gapMode === "push") {
		let e = r.min + d * a, t = r.max - d * (i.length - 1 - a), n = Math.min(t, Math.max(e, c));
		n !== c && (o = "gap"), i[a] = n;
		for (let e = a + 1; e < i.length; e += 1) i[e] = Math.max(i[e], i[e - 1] + d);
		for (let e = a - 1; e >= 0; --e) i[e] = Math.min(i[e], i[e + 1] - d);
	} else {
		let e = a > 0 ? i[a - 1] + d : r.min, t = a < i.length - 1 ? i[a + 1] - d : r.max, n = Math.max(e, Math.min(t, c));
		n !== c && (o = "gap"), i[a] = n;
	}
	let f = i.length - 1;
	if (r.maxSpan !== null && f > 0 && i[f] - i[0] > r.maxSpan) {
		if (o = "span", r.pullAlong) {
			if (a === 0) for (let e = 1; e <= f; e += 1) i[e] = Math.min(i[e], i[0] + r.maxSpan);
			else for (let e = 0; e < f; e += 1) i[e] = Math.max(i[e], i[f] - r.maxSpan);
		} else a === 0 ? i[0] = i[f] - r.maxSpan : i[a] = i[0] + r.maxSpan;
	}
	return a = Math.min(a, f), {
		points: i.map((e) => s(e, r)),
		index: a,
		limit: o
	};
}
function d(e, t, n) {
	if (!e.length) return [];
	let r = Math.max(n.min - e[0], Math.min(n.max - e[e.length - 1], t));
	return e.map((e) => s(e + r, n));
}
function f(e, t, r, i, a, o) {
	return n(e, t, r, i, a, o);
}
function p(t, n, r, i, a, o) {
	return e(t, n, r, i, a, o);
}
function m(e, t, n, r, i = 1e5) {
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
var h = {
	toModel: (e) => [e.from, e.to],
	fromModel: (e) => ({
		from: e[0] ?? null,
		to: e[e.length - 1] ?? null
	})
};
function g(e) {
	let t = (e) => e.replace(/[&<>"]/g, (e) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;"
	})[e] ?? e), n = e.value.map((e) => e === null ? "" : String(e)).join(",");
	return `<war-range-slider label="${t(e.label)}" value="${t(n)}" min="${e.min ?? 0}" max="${e.max ?? 100}"><span data-ssr>${t(e.label)}: ${t(n.replace(",", " – "))}</span></war-range-slider>`;
}
export { i as a, d as c, h as d, c as i, a as l, o as n, f as o, u as r, g as s, m as t, p as u };
