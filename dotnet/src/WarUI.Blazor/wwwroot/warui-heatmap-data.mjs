import { n as e, t } from "./warui-chart-fields.mjs";
// packages/components/dist/components/heatmap/heatmap-data.js
function n(e, t) {
	if (typeof t == "function") return t(e);
	if (t === "count") return e.length;
	if (!e.length) return null;
	let n = e.reduce((e, t) => e + t, 0);
	if (t === "sum") return n;
	if (t === "mean") return n / e.length;
	if (t === "min") return Math.min(...e);
	if (t === "max") return Math.max(...e);
	let r = [...e].sort((e, t) => e - t), i = Math.floor(r.length / 2);
	return r.length % 2 ? r[i] : (r[i - 1] + r[i]) / 2;
}
function r(t, n, r) {
	let i = Math.max(0, ...t.map((e) => e.length)), a = [], o = t.map((t, n) => (t.length !== i && a.push(`row ${n + 1}: ${t.length} of ${i} values`), Array.from({ length: i }, (r, i) => {
		let o = t[i], s = e(o);
		return s === null && o != null && a.push(`row ${n + 1}, column ${i + 1}: "${JSON.stringify(o)}" is not a number`), s;
	})));
	return {
		rows: o.map((e, t) => n?.[t] ?? String(t + 1)),
		columns: Array.from({ length: i }, (e, t) => r?.[t] ?? String(t + 1)),
		values: o,
		second: [],
		warnings: a
	};
}
function i(r, i) {
	let a = [...i.rows ?? []], o = [...i.columns ?? []], s = /* @__PURE__ */ new Map(), c = [], l = 0;
	for (let n of r) {
		let r = t(n, i.x), c = t(n, i.y);
		if (r === void 0 || c === void 0) {
			l++;
			continue;
		}
		let u = String(r), d = String(c);
		o.includes(u) || o.push(u), a.includes(d) || a.push(d);
		let f = `${d}\n${u}`, p = s.get(f) ?? [[], []], m = e(t(n, i.value));
		m !== null && p[0].push(m);
		let h = i.second ? e(t(n, i.second)) : null;
		h !== null && p[1].push(h), s.set(f, p);
	}
	l && c.push(`${l} records have no "${i.x}" or "${i.y}" field`);
	let u = (e) => a.map((t) => o.map((r) => {
		let a = s.get(`${t}\n${r}`);
		return a?.[e].length ? n(a[e], i.combine) : null;
	}));
	return {
		rows: a,
		columns: o,
		values: u(0),
		second: i.second ? u(1) : [],
		warnings: c
	};
}
function a(n, r, i, a, o) {
	let s = n.map((n) => [e(t(n, r)), e(t(n, i))]).filter((e) => e[0] !== null && e[1] !== null), c = (e, t) => {
		if (Array.isArray(t)) return t;
		let n = Math.min(...e), r = (Math.max(...e) - n) / t || 1;
		return Array.from({ length: t + 1 }, (e, t) => n + t * r);
	}, l = c(s.map((e) => e[0]), a), u = c(s.map((e) => e[1]), o), d = (e, t) => t === e.at(-1) ? e.length - 2 : e.findIndex((n, r) => t >= n && t < e[r + 1]), f = u.slice(1).map(() => l.slice(1).map(() => 0));
	for (let [e, t] of s) {
		let n = d(l, e), r = d(u, t);
		n >= 0 && r >= 0 && f[r][n]++;
	}
	let p = (e) => e.slice(1).map((t, n) => `${Math.round(e[n])}–${Math.round(t)}`);
	return {
		rows: p(u),
		columns: p(l),
		values: f,
		second: [],
		warnings: []
	};
}
function o(e, t) {
	let n = new Intl.DateTimeFormat("en-US", {
		timeZone: t,
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		hourCycle: "h23"
	}).formatToParts(e), r = (e) => Number(n.find((t) => t.type === e)?.value), [i, a, o] = [
		r("year"),
		r("month"),
		r("day")
	];
	return {
		year: i,
		month: a,
		day: o,
		hour: r("hour"),
		weekday: new Date(Date.UTC(i, a - 1, o)).getUTCDay()
	};
}
function s(e, n) {
	let r = n.calendar && n.calendar !== "gregory" ? n.calendar : "", a = r ? `${n.locale}-u-ca-${r}` : n.locale, s = (e, t) => new Intl.DateTimeFormat(a, {
		timeZone: "UTC",
		...e
	}).format(t), c = Array.from({ length: 7 }, (e, t) => s({ weekday: "short" }, new Date(Date.UTC(2023, 0, 1 + (n.weekStart + t) % 7)))), l = 0, u = e.flatMap((e) => {
		let i = t(e, n.field), u = new Date(i);
		if (Number.isNaN(u.getTime())) return l++, [];
		let d = o(u, n.zone), f = new Date(Date.UTC(d.year, d.month - 1, d.day)), p = c[(d.weekday - n.weekStart + 7) % 7], m = n.value ? t(e, n.value) : 1;
		if (n.bucket === "weekday-hour") return [{
			x: d.hour,
			y: p,
			value: m,
			order: d.hour
		}];
		if (n.bucket === "month") {
			if (r) {
				let e = new Intl.DateTimeFormat(a, {
					timeZone: "UTC",
					year: "numeric",
					month: "numeric",
					era: "short"
				}).formatToParts(f), t = (t) => e.find((e) => e.type === t)?.value ?? "", n = Number(t("relatedYear") || t("year")), r = Number(t("month"));
				return [{
					x: s({ month: "long" }, f),
					y: `${t("year")} ${t("era")}`.trim(),
					value: m,
					order: n * 100 + (Number.isFinite(r) ? r : 0)
				}];
			}
			return [{
				x: s({ month: "short" }, f),
				y: String(d.year),
				value: m,
				order: d.month
			}];
		}
		let h = /* @__PURE__ */ new Date(f.getTime() - (d.weekday - n.weekStart + 7) % 7 * 864e5);
		return [{
			x: s({
				month: "short",
				day: "numeric"
			}, h),
			y: p,
			value: m,
			order: h.getTime()
		}];
	});
	u.sort((e, t) => e.order - t.order);
	let d = n.bucket === "weekday-hour" ? Array.from({ length: 24 }, (e, t) => t) : void 0, f = i(u, {
		x: "x",
		y: "y",
		value: "value",
		second: "",
		combine: n.combine,
		rows: n.bucket === "month" ? void 0 : c,
		columns: d?.map(String)
	});
	return d && (f.columns = d.map((e) => s({
		hour: "numeric",
		hour12: n.hour12
	}, new Date(Date.UTC(2023, 0, 1, e))))), l && f.warnings.push(`${l} records have an invalid date`), f;
}
function c(n) {
	let r = Object.entries(n[0] ?? {}).filter(([, e]) => typeof e == "number").map(([e]) => e), i = r.map((r) => n.map((n) => e(t(n, r)) ?? 0));
	return {
		rows: r,
		columns: r,
		values: i.map((e) => i.map((t) => l(e, t))),
		second: [],
		warnings: []
	};
}
function l(e, t) {
	let n = (e) => e.reduce((e, t) => e + t, 0) / e.length, r = n(e), i = n(t), a = 0, o = 0, s = 0;
	return e.forEach((e, n) => {
		a += (e - r) * (t[n] - i), o += (e - r) ** 2, s += (t[n] - i) ** 2;
	}), o && s ? a / Math.sqrt(o * s) : null;
}
function u(n, r, i, a, o, s = 30) {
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
function d(e, t, n) {
	let r = e.map((e) => e.map((e) => e ?? 0)), i = (e, t) => n === "correlation" ? 1 - (l(r[e], r[t]) ?? 0) : Math.hypot(...r[e].map((e, n) => e - r[t][n])), a = r.map((e, t) => ({
		id: t,
		leaves: [t]
	})), o = [];
	for (; a.length > 1;) {
		let e = {
			i: 0,
			j: 1,
			d: 1e400
		};
		for (let n = 0; n < a.length; n++) for (let r = n + 1; r < a.length; r++) {
			let o = a[n].leaves.flatMap((e) => a[r].leaves.map((t) => i(e, t))), s = t === "single" ? Math.min(...o) : t === "complete" ? Math.max(...o) : o.reduce((e, t) => e + t, 0) / o.length;
			s < e.d && (e = {
				i: n,
				j: r,
				d: s
			});
		}
		let n = a[e.i], s = a[e.j];
		o.push({
			a: n.id,
			b: s.id,
			distance: e.d
		}), a.splice(e.j, 1), a[e.i] = {
			id: r.length + o.length - 1,
			leaves: [...n.leaves, ...s.leaves]
		};
	}
	return {
		order: a[0]?.leaves ?? [],
		merges: o
	};
}
function f(e, t) {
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
export { c as a, i as c, n as i, s as l, d as n, u as o, f as r, r as s, a as t };
