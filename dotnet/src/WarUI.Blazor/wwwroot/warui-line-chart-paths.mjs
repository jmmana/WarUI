// packages/components/dist/components/line-chart/line-chart-fields.js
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
var n = (t, n) => t.some((t) => e(t, n) !== void 0);
// packages/components/dist/components/line-chart/line-chart-scale.js
function r(e) {
	let t = 10 ** Math.floor(Math.log10(e)), n = e / t;
	return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * t;
}
function i(e, t = {}) {
	let n = e.filter((e) => Number.isFinite(e)), i = n.length ? Math.min(...n) : 0, a = n.length ? Math.max(...n) : 1;
	t.includeZero && (i = Math.min(i, 0), a = Math.max(a, 0));
	let o = t.min !== void 0 && Number.isFinite(t.min), s = t.max !== void 0 && Number.isFinite(t.max);
	if (o && (i = t.min), s && (a = t.max), a <= i) {
		let e = i === 0 ? 1 : Math.abs(i) * .1;
		o || (i -= e), s || (a += e), a <= i && (a = i + 1);
	}
	let c = Math.max(2, t.tickCount ?? 5), l = r((a - i) / c), u = o ? i : Math.floor(i / l + 1e-9) * l, d = s ? a : Math.ceil(a / l - 1e-9) * l, f = [], p = Math.ceil(u / l - 1e-9);
	for (let e = p; e * l <= d + l * 1e-9; e++) f.push(Number((e * l).toPrecision(12)));
	return {
		min: u,
		max: d,
		step: l,
		ticks: f
	};
}
function a(e, t) {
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
function o(e, t, n, r, i, a = {}) {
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
function s(e, t) {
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
// packages/components/dist/components/line-chart/line-chart-paths.js
var c = (e) => String(Math.round(e * 100) / 100);
function l(e, t) {
	let n = [], r = [];
	for (let i of e) i ? r.push(i) : !t && r.length && (n.push(r), r = []);
	return r.length && n.push(r), n;
}
function u(e) {
	return e.map((e, t) => `${t ? "L" : "M"}${c(e.x)} ${c(e.y)}`).join("");
}
function d(e) {
	let t = e.length;
	if (t < 3) return u(e);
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
	let a = `M${c(e[0].x)} ${c(e[0].y)}`;
	for (let r = 0; r < t - 1; r++) {
		let t = e[r], o = e[r + 1], s = n[r] / 3;
		a += `C${c(t.x + s)} ${c(t.y + i[r] * s)} ${c(o.x - s)} ${c(o.y - i[r + 1] * s)} ${c(o.x)} ${c(o.y)}`;
	}
	return a;
}
var f = {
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
function p(e) {
	return (Array.isArray(e) ? e : f[e ?? "solid"] ?? []).join(" ");
}
function m(e, t = 0, n = !1) {
	if (e.length < 3) return u(e);
	let r = Math.min(...e.map((e) => e.y)), i = Math.max(...e.map((e) => e.y)), a = (e) => n ? Math.min(i, Math.max(r, e)) : e, o = (1 - t) / 6, s = `M${c(e[0].x)} ${c(e[0].y)}`;
	for (let t = 0; t < e.length - 1; t++) {
		let n = e[Math.max(0, t - 1)], r = e[t], i = e[t + 1], l = e[Math.min(e.length - 1, t + 2)];
		s += `C${c(r.x + (i.x - n.x) * o)} ${c(a(r.y + (i.y - n.y) * o))} ${c(i.x - (l.x - r.x) * o)} ${c(a(i.y - (l.y - r.y) * o))} ${c(i.x)} ${c(i.y)}`;
	}
	return s;
}
function h(e, t = !1) {
	let n = e.length;
	if (n < 3) return u(e);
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
	}, [i, a] = r((e) => e.x), [o, s] = r((e) => e.y), l = Math.min(...e.map((e) => e.y)), d = Math.max(...e.map((e) => e.y)), f = (e) => t ? Math.min(d, Math.max(l, e)) : e, p = `M${c(e[0].x)} ${c(e[0].y)}`;
	for (let t = 0; t < n - 1; t++) p += `C${c(i[t])} ${c(f(o[t]))} ${c(a[t])} ${c(f(s[t]))} ${c(e[t + 1].x)} ${c(e[t + 1].y)}`;
	return p;
}
function g(e, t) {
	let n = `M${c(e[0].x)} ${c(e[0].y)}`;
	for (let r = 1; r < e.length; r++) {
		let i = e[r - 1], a = e[r];
		if (t === "stepAfter") n += `H${c(a.x)}V${c(a.y)}`;
		else if (t === "stepBefore") n += `V${c(a.y)}H${c(a.x)}`;
		else {
			let e = (i.x + a.x) / 2;
			n += `H${c(e)}V${c(a.y)}H${c(a.x)}`;
		}
	}
	return n;
}
function _(e, t, n = {}) {
	return e.map((e) => e.length === 1 ? `M${c(e[0].x)} ${c(e[0].y)}` : t === "monotoneX" ? d(e) : t === "cardinal" ? m(e, n.tension, n.clamp) : t === "natural" ? h(e, n.clamp) : t === "stepBefore" || t === "stepAfter" || t === "stepMiddle" ? g(e, t) : u(e)).join("");
}
function v(e, t, n, r) {
	return e === "cross" ? `M${c(t - r)} ${c(n - r)}L${c(t + r)} ${c(n + r)}M${c(t - r)} ${c(n + r)}L${c(t + r)} ${c(n - r)}` : e === "triangleDown" ? `M${c(t)} ${c(n + r * 1.2)}L${c(t + r * 1.1)} ${c(n - r * .9)}L${c(t - r * 1.1)} ${c(n - r * .9)}z` : e === "square" ? `M${c(t - r)} ${c(n - r)}h${c(2 * r)}v${c(2 * r)}h${c(-2 * r)}z` : e === "diamond" ? `M${c(t)} ${c(n - r * 1.3)}L${c(t + r * 1.3)} ${c(n)}L${c(t)} ${c(n + r * 1.3)}L${c(t - r * 1.3)} ${c(n)}z` : `M${c(t)} ${c(n - r * 1.2)}L${c(t + r * 1.1)} ${c(n + r * .9)}L${c(t - r * 1.1)} ${c(n + r * .9)}z`;
}
export { o as a, s as c, t as d, _ as i, e as l, v as n, i as o, l as r, a as s, p as t, n as u };
