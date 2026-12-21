// packages/components/dist/components/bar-chart/bar-chart-data-values.js
var e = (e) => e == null || e === "";
function t(t, n) {
	if (e(t)) return { value: null };
	if (typeof n == "function") {
		let e = n(t);
		return e !== null && Number.isFinite(e) ? { value: e } : {
			value: null,
			reason: "not-numeric"
		};
	}
	if (typeof t == "string") {
		if (n === "strict") return {
			value: null,
			reason: "string-rejected"
		};
		let e = n === "number" ? t.replace(/[,\s_]/g, "") : t;
		if (!e.trim()) return {
			value: null,
			reason: "not-numeric"
		};
		let r = Number(e);
		return Number.isNaN(r) ? {
			value: null,
			reason: "not-numeric"
		} : Number.isFinite(r) ? { value: r } : {
			value: null,
			reason: "infinite"
		};
	}
	let r = Number(t);
	return Number.isNaN(r) ? {
		value: null,
		reason: "not-a-number"
	} : Number.isFinite(r) ? { value: r } : {
		value: null,
		reason: "infinite"
	};
}
var n = (e) => e instanceof Date ? e.toISOString().slice(0, 10) : typeof e == "string" || typeof e == "number" ? `${e}` : "", r = (e, t) => e.localeCompare(t, void 0, { numeric: !0 }), i = (e) => e.values.reduce((e, t) => e + (t ?? 0), 0);
function a(e, t) {
	if (t === "count") return e.length;
	if (t === "min") return Math.min(...e);
	if (t === "max") return Math.max(...e);
	let n = e.reduce((e, t) => e + t, 0);
	return t === "mean" ? n / e.length : n;
}
export { t as a, n as i, r as n, i as r, a as t };
