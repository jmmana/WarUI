import { r as e } from "./warui-bar-chart-layout.mjs";
// packages/components/dist/components/bar-chart/bar-chart-data.js
var t = (e) => typeof e == "object" && !!e;
function n(e, n, r) {
	if (Array.isArray(e)) return e;
	let i = typeof n == "function" ? "category" : n, a = typeof r == "function" ? "value" : r;
	if (e instanceof Map) return [...e].map(([e, t]) => ({
		[i]: e,
		[a]: t
	}));
	if (!t(e)) return [];
	let o = Object.entries(e);
	if (o.length && o.every(([, e]) => Array.isArray(e))) {
		let e = Math.max(...o.map(([, e]) => e.length));
		return Array.from({ length: e }, (e, t) => Object.fromEntries(o.map(([e, n]) => [e, n[t]])));
	}
	return o.map(([e, t]) => ({
		[i]: e,
		[a]: t
	}));
}
function r(t, n) {
	let r = e(t, n.field), { op: i, value: a } = n;
	if (i === "eq") return r === a;
	if (i === "neq") return r !== a;
	if (i === "in") return Array.isArray(a) && a.includes(r);
	if (i === "contains") return String(r).includes(String(a));
	let o = Number(r), s = Number(a);
	return i === "gt" ? o > s : i === "gte" ? o >= s : i === "lt" ? o < s : o <= s;
}
var i = (e) => e == null || e === "";
function a(e, t) {
	if (i(e)) return { value: null };
	if (typeof t == "function") {
		let n = t(e);
		return n !== null && Number.isFinite(n) ? { value: n } : {
			value: null,
			reason: "not-numeric"
		};
	}
	if (typeof e == "string") {
		if (t === "strict") return {
			value: null,
			reason: "string-rejected"
		};
		let n = t === "number" ? e.replace(/[,\s_]/g, "") : e;
		if (!n.trim()) return {
			value: null,
			reason: "not-numeric"
		};
		let r = Number(n);
		return Number.isNaN(r) ? {
			value: null,
			reason: "not-numeric"
		} : Number.isFinite(r) ? { value: r } : {
			value: null,
			reason: "infinite"
		};
	}
	let n = Number(e);
	return Number.isNaN(n) ? {
		value: null,
		reason: "not-a-number"
	} : Number.isFinite(n) ? { value: n } : {
		value: null,
		reason: "infinite"
	};
}
var o = (e) => e instanceof Date ? e.toISOString().slice(0, 10) : typeof e == "string" || typeof e == "number" ? `${e}` : "", s = (e, t) => e.localeCompare(t, void 0, { numeric: !0 }), c = (e) => e.values.reduce((e, t) => e + (t ?? 0), 0);
function l(e, t) {
	if (t === "count") return e.length;
	if (t === "min") return Math.min(...e);
	if (t === "max") return Math.max(...e);
	let n = e.reduce((e, t) => e + t, 0);
	return t === "mean" ? n / e.length : n;
}
function u(t, n) {
	let { seriesField: r } = t;
	return r ? (t.series.length ? t.series.map((e) => String(e.key)) : [...new Set(n.map((t) => String(e(t, r))))]).map((e, n) => ({
		...t.series[n],
		key: e
	})) : t.series.length ? [...t.series] : t.valueFields?.length ? t.valueFields.map((e) => ({
		key: e,
		label: e
	})) : [{
		key: t.valueKey,
		label: "Value"
	}];
}
function d(t) {
	let i = [], d = [], f = /* @__PURE__ */ new Set(), p = n(t.data, t.categoryKey, t.valueKey), { filter: m, seriesField: h } = t;
	typeof m == "function" ? p = p.filter(m) : m?.length && (p = p.filter((e) => m.every((t) => r(e, t))));
	let g = u(t, p), _ = (e) => g[e].label ?? String(g[e].key), v = /* @__PURE__ */ new Map();
	p.forEach((n, r) => {
		let i = h || t.aggregate ? o(e(n, t.categoryKey)) : `${r}`, a = v.get(i);
		a || (a = {
			datum: n,
			cells: g.map(() => []),
			at: g.map(() => [])
		}, v.set(i, a));
		let s = a.cells;
		g.forEach((i, o) => {
			h ? String(e(n, h)) === String(i.key) && (s[o].push(e(n, t.valueKey)), a.at[o].push(r)) : (s[o].push(e(n, i.key)), a.at[o].push(r));
		});
	});
	let y = [...v.values()].map(({ datum: n, cells: r, at: s }) => {
		let c = o(e(n, t.categoryKey)), u = !1, p = {
			category: c,
			datum: n,
			values: r.map((e, n) => {
				let r = [];
				return e.forEach((e, o) => {
					let { value: l, reason: f } = a(e, t.coerce);
					if (l !== null) r.push(l);
					else if (f) {
						let a = t.invalidValueMode ?? "gap", l = s[n][o], p = _(n);
						if (i.push({
							category: c,
							series: p,
							value: e
						}), a === "throw") throw TypeError(`Invalid bar value at row ${l}, field "${p}": ${JSON.stringify(String(e))}`);
						d.push({
							rowIndex: l,
							field: p,
							raw: e,
							reason: f,
							action: a
						}), a === "zero" && r.push(0), a === "drop" && (u = !0);
					}
				}), r.length ? l(r, t.aggregate) : t.nullPolicy === "zero" ? 0 : null;
			})
		};
		return u && f.add(p), p;
	});
	if (f.size && (y = y.filter((e) => !f.has(e))), t.nullPolicy === "drop" && (y = y.filter((e) => e.values.every((e) => e !== null))), t.categories?.length) {
		let e = new Map(y.map((e) => [e.category, e]));
		y = t.categories.map((t) => e.get(t) ?? {
			category: t,
			datum: {},
			values: g.map(() => null)
		});
	}
	let b = t.categoryOrder;
	typeof b == "function" ? y.sort((e, t) => b(e.category, t.category)) : b === "asc" || b === "desc" ? y.sort((e, t) => s(e.category, t.category) * (b === "asc" ? 1 : -1)) : b === "reverse" && y.reverse();
	let { sort: x, topN: S } = t;
	if (x) {
		let e = g.findIndex((e, t) => _(t) === x.by), t = (t) => e < 0 ? c(t) : t.values[e] ?? 0;
		y.sort((e, n) => {
			let r = x.by === "category" ? s(e.category, n.category) : t(e) - t(n);
			return x.direction === "desc" ? -r : r;
		});
	}
	if (S && S.count > 0 && y.length > S.count) {
		let e = new Set([...y].sort((e, t) => c(t) - c(e)).slice(0, S.count)), t = y.filter((t) => !e.has(t));
		y = y.filter((t) => e.has(t)), y.push({
			category: S.otherLabel ?? "Other",
			datum: { members: t.map((e) => e.datum) },
			values: g.map((e, n) => {
				let r = t.flatMap((e) => e.values[n] ?? []);
				return r.length ? l(r, S.otherAggregate) : null;
			})
		});
	}
	if (t.normalize && t.normalize !== "none") {
		let e = y.reduce((e, t) => e + c(t), 0);
		y = y.map((n) => {
			let r = t.normalize === "percentOfTotal" ? e : c(n);
			return {
				...n,
				values: n.values.map((e) => e === null || !r ? null : e / r)
			};
		});
	}
	return {
		rows: y,
		series: g,
		warnings: i,
		diagnostics: d
	};
}
export { c as n, d as t };
