import { n as e, t } from "./warui-chart-fields.mjs";
// packages/components/dist/components/heatmap/heatmap-data-stats.js
function n(n) {
	let i = Object.entries(n[0] ?? {}).filter(([, e]) => typeof e == "number").map(([e]) => e), a = i.map((r) => n.map((n) => e(t(n, r)) ?? 0));
	return {
		rows: i,
		columns: i,
		values: a.map((e) => a.map((t) => r(e, t))),
		second: [],
		warnings: []
	};
}
function r(e, t) {
	let n = (e) => e.reduce((e, t) => e + t, 0) / e.length, r = n(e), i = n(t), a = 0, o = 0, s = 0;
	return e.forEach((e, n) => {
		a += (e - r) * (t[n] - i), o += (e - r) ** 2, s += (t[n] - i) ** 2;
	}), o && s ? a / Math.sqrt(o * s) : null;
}
function i(n, r, i, a, o, s = 30) {
	let c = Array.from({ length: s }, (c, l) => Array.from({ length: s }, (c, u) => {
		let d = (u + .5) / s * 100, f = (l + .5) / s * 100, p = n.reduce((n, s) => {
			let c = (e(t(s, r)) ?? 0) - d, l = (e(t(s, i)) ?? 0) - f;
			return n + (a ? e(t(s, a)) ?? 0 : 1) * Math.exp(-(c * c + l * l) / (2 * o * o));
		}, 0);
		return p < .05 ? null : Math.round(p * 100) / 100;
	})), l = Array.from({ length: s }, (e, t) => String(Math.round(t / s * 100)));
	return {
		rows: l,
		columns: l,
		values: c,
		second: [],
		warnings: []
	};
}
function a(e, t, n) {
	let i = e.map((e) => e.map((e) => e ?? 0)), a = (e, t) => n === "correlation" ? 1 - (r(i[e], i[t]) ?? 0) : Math.hypot(...i[e].map((e, n) => e - i[t][n])), o = i.map((e, t) => ({
		id: t,
		leaves: [t]
	})), s = [];
	for (; o.length > 1;) {
		let e = {
			i: 0,
			j: 1,
			d: 1e400
		};
		for (let n = 0; n < o.length; n++) for (let r = n + 1; r < o.length; r++) {
			let i = o[n].leaves.flatMap((e) => o[r].leaves.map((t) => a(e, t))), s = t === "single" ? Math.min(...i) : t === "complete" ? Math.max(...i) : i.reduce((e, t) => e + t, 0) / i.length;
			s < e.d && (e = {
				i: n,
				j: r,
				d: s
			});
		}
		let n = o[e.i], r = o[e.j];
		s.push({
			a: n.id,
			b: r.id,
			distance: e.d
		}), o.splice(e.j, 1), o[e.i] = {
			id: i.length + s.length - 1,
			leaves: [...n.leaves, ...r.leaves]
		};
	}
	return {
		order: o[0]?.leaves ?? [],
		merges: s
	};
}
function o(e, t) {
	let n = Math.max(1, Math.floor(t));
	if (n === 1) return e;
	let r = [], i = [];
	for (let t = 0; t < e.rows.length; t += n) r.push(e.rows[t]);
	for (let t = 0; t < e.columns.length; t += n) i.push(e.columns[t]);
	let a = (e, t, r) => {
		let i = 0, a = 0;
		for (let o = t; o < Math.min(e.length, t + n); o++) for (let t = r; t < Math.min(e[o]?.length ?? 0, r + n); t++) {
			let n = e[o][t];
			n != null && (i += n, a++);
		}
		return a ? i / a : null;
	}, o = r.map((t, r) => i.map((t, i) => a(e.values, r * n, i * n)));
	return {
		...e,
		rows: r,
		columns: i,
		values: o,
		second: []
	};
}
export { i, o as n, n as r, a as t };
