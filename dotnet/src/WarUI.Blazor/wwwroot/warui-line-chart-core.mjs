// packages/components/dist/components/line-chart/line-chart-core.js
function e(e, t) {
	if (typeof e != "object" || !e) return;
	if (Object.prototype.hasOwnProperty.call(e, t)) return e[t];
	let n = e;
	for (let e of t.split(".")) {
		if (typeof n != "object" || !n || !Object.prototype.hasOwnProperty.call(n, e)) return;
		n = n[e];
	}
	return n;
}
function t(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : null;
	if (typeof e == "string" && e.trim() !== "") {
		let t = Number(e);
		return Number.isFinite(t) ? t : null;
	}
	return null;
}
var n = (t, n) => t.some((t) => e(t, n) !== void 0), r = (e) => `var(--war-color-${e})`, i = (e, t, n) => `color-mix(in srgb, ${r(e)} ${t}%, ${r(n)})`, a = {
	default: [
		r("primary"),
		r("danger"),
		r("success"),
		r("warning"),
		r("info"),
		i("danger", 50, "primary"),
		r("secondary"),
		i("warning", 50, "success")
	],
	cool: [
		r("primary"),
		r("info"),
		r("success"),
		r("secondary"),
		i("primary", 50, "success"),
		i("info", 50, "secondary"),
		i("success", 50, "info"),
		i("primary", 50, "secondary")
	],
	mono: [
		100,
		85,
		70,
		55,
		40,
		25,
		10,
		0
	].map((e) => i("primary", e, "on-surface"))
}, o = (e) => {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t >>> 0;
};
function s(e, t, n, r) {
	let i = a[n] ?? a.default, s = i.length, c = (e) => e.replace(/\s+/g, "").toLowerCase(), l = /* @__PURE__ */ new Set();
	for (let e of t) e && i.forEach((t, n) => {
		c(t) === c(e) && l.add(n);
	});
	let u = [...Array(s).keys()].filter((e) => !l.has(e)), d = u.length ? u : [...Array(s).keys()], f = 0;
	return e.map((e, n) => t[n] ? null : r === "byId" ? d[o(e) % d.length] : d[f++ % d.length]);
}
var c = (e) => (typeof e == "string" || typeof e == "number" || typeof e == "boolean") && String(e) || void 0;
function l(r) {
	let i = [], a = r.series.length ? r.series : [{ yField: r.valueKey }], o = [], l = /* @__PURE__ */ new Set();
	a.forEach((e, t) => {
		let n = e.id ?? e.yField ?? e.key ?? `series-${t + 1}`;
		l.has(n) && (i.push({
			code: "duplicate-id",
			series: n,
			message: `Duplicate series id "${n}"`
		}), n = `${n}#${t + 1}`), l.add(n), o.push(n);
	});
	let u = s(o, a.map((e) => e.color), r.palette, r.colorAssignment), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = 0, m = (t, n) => {
		f.has(t) || f.set(t, f.size);
		let r = `${f.get(t)}|${n}`, a = d.get(r);
		if (a) return a;
		p++;
		let o = [];
		return t.forEach((t) => {
			let r = c(e(t, n));
			r === void 0 ? i.push({
				code: "missing-category",
				message: "A record has no category and was skipped"
			}) : o.push({
				category: r,
				datum: t
			});
		}), d.set(r, o), o;
	}, h = a.map((e) => {
		let t = e.yField ?? e.key ?? r.valueKey, a = e.xField ?? r.categoryKey, o = e.data ?? r.data;
		return o.length && !n(o, t) && i.push({
			code: "missing-field",
			series: e.id ?? t,
			message: `No record has the field "${t}"`
		}), {
			def: e,
			yField: t,
			list: m(o, a)
		};
	}), g = [], _ = /* @__PURE__ */ new Set();
	for (let { list: e } of h) for (let { category: t } of e) _.has(t) || (_.add(t), g.push(t));
	let v = g, y = r.categoryOrder;
	if (Array.isArray(y)) v = [...new Set(y.map(String))];
	else if (y === "asc" || y === "desc") {
		let e = new Intl.Collator(void 0, { numeric: !0 });
		v = [...g].sort((t, n) => e.compare(t, n) * (y === "desc" ? -1 : 1));
	}
	let b = new Map(v.map((e, t) => [e, t])), x = h.map(({ def: n, yField: a, list: s }, c) => {
		let l = n.missing ?? r.missing, d = Array.from({ length: v.length }), f = /* @__PURE__ */ new Set();
		for (let { category: n, datum: r } of s) {
			let s = b.get(n);
			d[s] && (f.has(n) || (f.add(n), i.push({
				code: "duplicate-category",
				series: o[c],
				message: `Category "${n}" appears more than once and was merged`
			})));
			let u = t(e(r, a));
			d[s] = {
				category: n,
				index: s,
				datum: r,
				raw: u,
				value: u === null && l === "zero" ? 0 : u
			};
		}
		v.forEach((e, t) => {
			d[t] || (d[t] = {
				category: e,
				index: t,
				datum: void 0,
				raw: null,
				value: l === "zero" ? 0 : null
			});
		});
		let p = u[c], m = o[c];
		return {
			id: m,
			name: n.name ?? n.label ?? (r.series.length ? r.seriesName(c + 1) : r.valueKey),
			visible: n.visible !== !1 && !r.hidden?.has(m),
			curve: n.curve ?? r.curve,
			missing: l,
			markers: {
				visible: (n.markers?.visible ?? r.markers.visible) && n.markers?.mode !== "never",
				size: n.markers?.size ?? r.markers.size,
				...r.markerOptions,
				...n.markers,
				shape: n.markers?.shape ?? r.markerOptions?.cycle?.[c % r.markerOptions.cycle.length] ?? r.markerOptions?.shape ?? "circle",
				mode: n.markers?.mode ?? "always",
				fill: n.markers?.fill ?? r.markerOptions?.fill,
				stroke: n.markers?.stroke ?? r.markerOptions?.stroke
			},
			stroke: n.stroke ?? {},
			tension: n.tension ?? 0,
			clamp: n.clamp === !0,
			zIndex: n.zIndex ?? 0,
			group: n.group,
			axis: n.axis ?? "y",
			stack: n.stack === void 0 || n.stack === !1 ? void 0 : n.stack === !0 ? { id: "stack" } : typeof n.stack == "string" ? { id: n.stack } : {
				id: "stack",
				...n.stack
			},
			area: n.area === !0 ? {} : n.area || void 0,
			bands: n.band ? Array.isArray(n.band) ? n.band : [n.band] : [],
			noLine: n.noLine === !0,
			decimate: n.decimate,
			unit: n.unit,
			precision: n.precision,
			format: n.format,
			explicitColor: n.color,
			slot: p ?? -1,
			color: n.color ?? `var(--war-linechart-series-${(p ?? 0) + 1})`,
			points: d
		};
	});
	return {
		categories: v,
		series: x,
		issues: i,
		parses: p
	};
}
function u(e) {
	let t = 10 ** Math.floor(Math.log10(e)), n = e / t;
	return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * t;
}
function d(e, t = {}) {
	let n = e.filter((e) => Number.isFinite(e)), r = n.length ? Math.min(...n) : 0, i = n.length ? Math.max(...n) : 1;
	t.includeZero && (r = Math.min(r, 0), i = Math.max(i, 0));
	let a = t.min !== void 0 && Number.isFinite(t.min), o = t.max !== void 0 && Number.isFinite(t.max);
	if (a && (r = t.min), o && (i = t.max), i <= r) {
		let e = r === 0 ? 1 : Math.abs(r) * .1;
		a || (r -= e), o || (i += e), i <= r && (i = r + 1);
	}
	let s = Math.max(2, t.tickCount ?? 5), c = u((i - r) / s), l = a ? r : Math.floor(r / c + 1e-9) * c, d = o ? i : Math.ceil(i / c - 1e-9) * c, f = [], p = Math.ceil(l / c - 1e-9);
	for (let e = p; e * c <= d + c * 1e-9; e++) f.push(Number((e * c).toPrecision(12)));
	return {
		min: l,
		max: d,
		step: c,
		ticks: f
	};
}
var f = (e) => String(Math.round(e * 100) / 100);
function p(e, t) {
	let n = [], r = [];
	for (let i of e) i ? r.push(i) : !t && r.length && (n.push(r), r = []);
	return r.length && n.push(r), n;
}
function m(e) {
	return e.map((e, t) => `${t ? "L" : "M"}${f(e.x)} ${f(e.y)}`).join("");
}
function h(e) {
	let t = e.length;
	if (t < 3) return m(e);
	let n = [], r = [];
	for (let i = 0; i < t - 1; i++) n.push(e[i + 1].x - e[i].x), r.push(n[i] === 0 ? 0 : (e[i + 1].y - e[i].y) / n[i]);
	let i = [r[0]];
	for (let e = 1; e < t - 1; e++) {
		let t = r[e - 1], n = r[e];
		i.push(t * n <= 0 ? 0 : 2 * t * n / (t + n));
	}
	i.push(r[t - 2]);
	for (let e = 0; e < t - 1; e++) {
		if (r[e] === 0) {
			i[e] = 0, i[e + 1] = 0;
			continue;
		}
		let t = i[e] / r[e], n = i[e + 1] / r[e], a = Math.hypot(t, n);
		if (a > 3) {
			let o = 3 / a;
			i[e] = o * t * r[e], i[e + 1] = o * n * r[e];
		}
	}
	let a = `M${f(e[0].x)} ${f(e[0].y)}`;
	for (let r = 0; r < t - 1; r++) {
		let t = e[r], o = e[r + 1], s = n[r] / 3;
		a += `C${f(t.x + s)} ${f(t.y + i[r] * s)} ${f(o.x - s)} ${f(o.y - i[r + 1] * s)} ${f(o.x)} ${f(o.y)}`;
	}
	return a;
}
var g = {
	solid: [],
	dashed: [6, 4],
	dotted: [1, 4],
	dashDot: [
		8,
		4,
		1,
		4
	]
};
function _(e) {
	return (Array.isArray(e) ? e : g[e ?? "solid"] ?? []).join(" ");
}
function v(e, t = 0, n = !1) {
	if (e.length < 3) return m(e);
	let r = Math.min(...e.map((e) => e.y)), i = Math.max(...e.map((e) => e.y)), a = (e) => n ? Math.min(i, Math.max(r, e)) : e, o = (1 - t) / 6, s = `M${f(e[0].x)} ${f(e[0].y)}`;
	for (let t = 0; t < e.length - 1; t++) {
		let n = e[Math.max(0, t - 1)], r = e[t], i = e[t + 1], c = e[Math.min(e.length - 1, t + 2)];
		s += `C${f(r.x + (i.x - n.x) * o)} ${f(a(r.y + (i.y - n.y) * o))} ${f(i.x - (c.x - r.x) * o)} ${f(a(i.y - (c.y - r.y) * o))} ${f(i.x)} ${f(i.y)}`;
	}
	return s;
}
function y(e, t = !1) {
	let n = e.length;
	if (n < 3) return m(e);
	let r = (t) => {
		let r = [], i = [], a = [], o = n - 1;
		r[0] = 0, i[0] = 2, a[0] = t(e[0]) + 2 * t(e[1]);
		for (let n = 1; n < o - 1; n++) r[n] = 1, i[n] = 4, a[n] = 4 * t(e[n]) + 2 * t(e[n + 1]);
		r[o - 1] = 2, i[o - 1] = 7, a[o - 1] = 8 * t(e[o - 1]) + t(e[o]);
		for (let e = 1; e < o; e++) {
			let t = r[e] / i[e - 1];
			i[e] = i[e] - t, a[e] = a[e] - t * a[e - 1];
		}
		let s = [];
		s[o - 1] = a[o - 1] / i[o - 1];
		for (let e = o - 2; e >= 0; e--) s[e] = (a[e] - s[e + 1]) / i[e];
		let c = [];
		for (let n = 0; n < o - 1; n++) c[n] = 2 * t(e[n + 1]) - s[n + 1];
		return c[o - 1] = (t(e[o]) + s[o - 1]) / 2, [s, c];
	}, [i, a] = r((e) => e.x), [o, s] = r((e) => e.y), c = Math.min(...e.map((e) => e.y)), l = Math.max(...e.map((e) => e.y)), u = (e) => t ? Math.min(l, Math.max(c, e)) : e, d = `M${f(e[0].x)} ${f(e[0].y)}`;
	for (let t = 0; t < n - 1; t++) d += `C${f(i[t])} ${f(u(o[t]))} ${f(a[t])} ${f(u(s[t]))} ${f(e[t + 1].x)} ${f(e[t + 1].y)}`;
	return d;
}
function b(e, t) {
	let n = `M${f(e[0].x)} ${f(e[0].y)}`;
	for (let r = 1; r < e.length; r++) {
		let i = e[r - 1], a = e[r];
		if (t === "stepAfter") n += `H${f(a.x)}V${f(a.y)}`;
		else if (t === "stepBefore") n += `V${f(a.y)}H${f(a.x)}`;
		else {
			let e = (i.x + a.x) / 2;
			n += `H${f(e)}V${f(a.y)}H${f(a.x)}`;
		}
	}
	return n;
}
function x(e, t, n = {}) {
	return e.map((e) => e.length === 1 ? `M${f(e[0].x)} ${f(e[0].y)}` : t === "monotoneX" ? h(e) : t === "cardinal" ? v(e, n.tension, n.clamp) : t === "natural" ? y(e, n.clamp) : t === "stepBefore" || t === "stepAfter" || t === "stepMiddle" ? b(e, t) : m(e)).join("");
}
function S(e, t, n, r) {
	return e === "cross" ? `M${f(t - r)} ${f(n - r)}L${f(t + r)} ${f(n + r)}M${f(t - r)} ${f(n + r)}L${f(t + r)} ${f(n - r)}` : e === "triangleDown" ? `M${f(t)} ${f(n + r * 1.2)}L${f(t + r * 1.1)} ${f(n - r * .9)}L${f(t - r * 1.1)} ${f(n - r * .9)}z` : e === "square" ? `M${f(t - r)} ${f(n - r)}h${f(2 * r)}v${f(2 * r)}h${f(-2 * r)}z` : e === "diamond" ? `M${f(t)} ${f(n - r * 1.3)}L${f(t + r * 1.3)} ${f(n)}L${f(t)} ${f(n + r * 1.3)}L${f(t - r * 1.3)} ${f(n)}z` : `M${f(t)} ${f(n - r * 1.2)}L${f(t + r * 1.1)} ${f(n + r * .9)}L${f(t - r * 1.1)} ${f(n + r * .9)}z`;
}
function C(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
	for (let t of e) if (t.stack && t.visible) {
		let e = r.get(t.stack.id ?? "stack") ?? [];
		e.push(t), r.set(t.stack.id ?? "stack", e);
	}
	for (let e of r.values()) {
		let r = e[0].stack.mode === "percent", i = e[0].stack.negatives === "together", a = Array.from({ length: t }, () => 0), o = Array.from({ length: t }, () => 0), s = Array.from({ length: t }, (t, n) => e.reduce((e, t) => e + Math.abs(t.points[n]?.value ?? 0), 0));
		for (let t of e) {
			let e = t.points.map((e, t) => {
				let n = e?.value ?? 0, c = r ? s[t] ? n / s[t] * 100 : 0 : n;
				return i || c >= 0 ? a[t] = a[t] + c : o[t] = o[t] + c;
			});
			n.set(t.id, e.map((e, n) => t.points[n]?.value === null && t.missing === "gap" ? null : e));
		}
	}
	return n;
}
function w(e, t, n, r, i, a = {}) {
	let o;
	if (a.formatter) try {
		o = String(a.formatter(e, t, n));
	} catch {
		o = void 0;
	}
	if (o === void 0) {
		let t = a.decimals ?? Math.min(6, Math.max(0, Math.ceil(-Math.log10(r || 1)))), n;
		try {
			n = new Intl.NumberFormat(i, {
				minimumFractionDigits: a.decimals ?? 0,
				maximumFractionDigits: t
			}).format(e);
		} catch {
			n = String(e);
		}
		o = `${a.prefix ?? ""}${n}${a.suffix ?? ""}`;
	}
	return o;
}
function T(e, t) {
	let n = (e) => Math.min(1, Math.max(0, (t.max - e) / (t.max - t.min)));
	if (e.valueGradient?.length) return [...e.valueGradient].sort((e, t) => t.value - e.value).map((e) => ({
		offset: n(e.value),
		color: e.color
	}));
	if (e.threshold) {
		let t = n(e.threshold.value);
		return [
			{
				offset: 0,
				color: e.threshold.above
			},
			{
				offset: t,
				color: e.threshold.above
			},
			{
				offset: t,
				color: e.threshold.below
			},
			{
				offset: 1,
				color: e.threshold.below
			}
		];
	}
	if (e.bands?.length) {
		let r = [];
		return e.bands.forEach((e, i) => {
			let a = n(e.to ?? t.max), o = n(e.from ?? t.min);
			r.push({
				offset: a,
				color: e.color,
				at: i
			}, {
				offset: o,
				color: e.color,
				at: i
			});
		}), r.sort((e, t) => e.offset - t.offset || t.at - e.at).map(({ offset: e, color: t }) => ({
			offset: e,
			color: t
		}));
	}
}
export { d as a, p as c, t as d, T as f, S as i, x as l, _ as n, e as o, w as r, l as s, a as t, C as u };
