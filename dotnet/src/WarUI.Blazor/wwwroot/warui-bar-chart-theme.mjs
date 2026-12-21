import "./warui-lit.mjs";
import { s as e } from "./warui-lit-html.mjs";
import { t } from "./warui-bar-chart-layout-shape.mjs";
// packages/components/dist/components/bar-chart/bar-chart-breaks.js
function n(e, t, n) {
	let r = (e ?? []).filter((e) => Number.isFinite(e.from) && Number.isFinite(e.to) && e.to > e.from).map((e) => ({
		...e,
		from: Math.max(t, e.from),
		to: Math.min(n, e.to)
	})).filter((e) => e.to > e.from).sort((e, t) => e.from - t.from), i = [], a = !1;
	for (let e of r) {
		let t = i.at(-1);
		t && e.from <= t.to ? (t.to = Math.max(t.to, e.to), a = !0) : i.push({ ...e });
	}
	return {
		breaks: i,
		merged: a
	};
}
function r(e, t) {
	let n = (e) => e.mode === "compress" ? (e.to - e.from) * (e.compressRatio ?? .1) : t;
	return (t) => {
		let r = 0;
		for (let i of e) t >= i.to ? r += i.to - i.from - n(i) : t > i.from && (i.mode === "compress" ? r += (t - i.from) * (1 - (i.compressRatio ?? .1)) : r += t - i.from - (t - i.from) * (n(i) / (i.to - i.from)));
		return t - r;
	};
}
function i(e, t) {
	return e.filter((e) => !t.some((t) => t.mode !== "compress" && e > t.from && e < t.to));
}
function a(e) {
	let t = [...new Set(e.filter(Number.isFinite))].sort((e, t) => e - t);
	if (t.length < 2) return;
	let n = Math.max(t.at(-1), 0) - Math.min(t[0], 0), r;
	for (let e = 1; e < t.length; e++) {
		let n = t[e] - t[e - 1];
		(!r || n > r.to - r.from) && (r = {
			from: t[e - 1],
			to: t[e]
		});
	}
	return r && r.to - r.from > n / 2 ? r : void 0;
}
function o(e, t, n, r, i) {
	let a = Math.max(2, Math.round(r / 8)), o = r / a, s = [`M${t} ${n}`];
	for (let r = 1; r <= a; r++) {
		let a = e === "straight" ? 0 : r % 2 ? 3 : -3;
		s.push(i ? `L${t + a} ${n + r * o}` : `L${t + r * o} ${n + a}`);
	}
	return s.join(" ");
}
// packages/components/dist/components/bar-chart/bar-chart-axes.js
var s = [
	1,
	2,
	2.5,
	5,
	10
];
function c(e) {
	if (!(e > 0)) return 1;
	let t = 10 ** Math.floor(Math.log10(e));
	for (let n of s) if (n * t >= e * (1 - 1e-12)) return n * t;
	return 10 * t;
}
var l = (e) => e.low < 0 && e.high > e.low ? -e.low / (e.high - e.low) : 0;
function u(e) {
	let t = Math.max(0, ...e.map(l));
	if (t <= 0 || t >= .999) return {
		domains: e,
		conflict: !1
	};
	let n = !1;
	return {
		domains: e.map((e) => {
			let r = l(e);
			return Math.abs(r - t) < 1e-9 ? e : e.high <= 0 ? e.fixedHigh ? (n = !0, e) : {
				...e,
				high: -e.low * (1 - t) / t
			} : e.fixedLow ? (n = !0, e) : {
				...e,
				low: -t * e.high / (1 - t)
			};
		}),
		conflict: n
	};
}
function d(e, t, n) {
	let r = Math.max(1, t - 1), i = c(Math.max(e.high - e.low, 1e-12) / r);
	for (let t = 0; t < 40; t++) {
		let t;
		t = n === void 0 ? Math.floor(e.low / i + 1e-9) * i : -n * i;
		let a = t + i * r;
		if (t <= e.low + 1e-9 && a >= e.high - 1e-9) {
			let e = Array.from({ length: r + 1 }, (e, n) => Math.round((t + n * i) / i) * i);
			return {
				low: t,
				high: a,
				step: i,
				ticks: e
			};
		}
		i = c(i * 1.0001 + i * .01);
	}
	let a = e.low;
	return {
		low: a,
		high: e.high,
		step: i,
		ticks: [a, e.high]
	};
}
function f(e, t, n) {
	let r = [], i = Math.ceil(e / n - 1e-9);
	for (let e = i; e * n <= t + 1e-9; e++) r.push(Math.round(e * n * 1e9) / 1e9);
	return r;
}
// packages/components/dist/components/bar-chart/bar-chart-time.js
function p(e) {
	if (e instanceof Date) return e.getTime();
	if (typeof e == "number") return e;
	if (typeof e == "string") {
		let t = e.trim();
		if (/^\d+$/.test(t) && t.length > 8) return Number(t);
		let n = /^\d{4}-\d{2}-\d{2}$/.test(t) ? `${t}T00:00:00Z` : t;
		return Date.parse(n);
	}
	return NaN;
}
var m = /* @__PURE__ */ new Map();
function h(e, t) {
	let n = m.get(t);
	n || (n = new Intl.DateTimeFormat("en-US", {
		timeZone: t === "local" ? void 0 : t,
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric"
	}), m.set(t, n));
	let r = {};
	for (let t of n.formatToParts(e)) t.type !== "literal" && (r[t.type] = Number(t.value));
	return {
		y: r.year,
		m: r.month - 1,
		d: r.day,
		h: r.hour,
		min: r.minute
	};
}
function g(e, t, n, r, i) {
	let a = Date.UTC(e, t, n, r), o = a;
	for (let e = 0; e < 3; e++) {
		let e = h(o, i), t = Date.UTC(e.y, e.m, e.d, e.h, e.min);
		o += a - t;
	}
	return o;
}
var _ = 36e5, v = [
	["hour", _],
	["day", 24 * _],
	["week", 168 * _],
	["month", 720 * _],
	["year", 8760 * _]
];
function y(e, t, n) {
	let r = Math.max(1, t - e);
	for (let [e, t] of v) if (r / t <= n * 1.5) return e;
	return "year";
}
function b(e, t, n, r = "UTC", i = "auto") {
	let a = i === "auto" ? y(e, t, n) : i, o = h(e, r), s = [], c = o.y, l = o.m, u = o.d, d = o.h;
	if (a === "month" && (u = 1), a === "year" && (l = 0, u = 1), a !== "hour" && (d = 0), a === "week") {
		let e = new Date(Date.UTC(c, l, u)).getUTCDay();
		u -= (e + 6) % 7;
	}
	for (let n = 0; n < 2e3; n++) {
		let n = g(c, l, u, d, r);
		if (n > t) break;
		n >= e && s.push(n), a === "hour" ? d += 1 : a === "day" ? u += 1 : a === "week" ? u += 7 : a === "month" ? l += 1 : c += 1;
	}
	return s;
}
function x(e, t = "UTC", n) {
	let r = { timeZone: t === "local" ? void 0 : t };
	return n === "time" ? Object.assign(r, {
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23"
	}) : n === "datetime" ? Object.assign(r, {
		dateStyle: "medium",
		timeStyle: "short"
	}) : Object.assign(r, {
		year: "numeric",
		month: "short",
		day: "numeric"
	}), new Intl.DateTimeFormat("en-US", r).format(e);
}
function S(e) {
	let t = e < 0, n = Math.round(Math.abs(e) / 1e3);
	if (n === 0) return "0s";
	let r = [
		["d", 86400],
		["h", 3600],
		["m", 60],
		["s", 1]
	], i = [];
	for (let [e, t] of r) {
		let r = Math.floor(n / t);
		if (n -= r * t, r && i.push(`${r}${e}`), i.length === 2) break;
	}
	return (t ? "-" : "") + i.join(" ");
}
var C = [
	1,
	5,
	10,
	15,
	30,
	60,
	300,
	600,
	900,
	1800,
	3600,
	10800,
	21600,
	43200,
	86400,
	604800
];
function w(e, t, n) {
	let r = (t - e) / 1e3 / Math.max(1, n), i = (C.find((e) => e >= r) ?? Math.ceil(r / 86400) * 86400) * 1e3, a = [];
	for (let n = Math.ceil(e / i) * i; n <= t; n += i) a.push(n);
	return a;
}
// packages/components/dist/components/bar-chart/bar-chart-scales.js
var T = /* @__PURE__ */ new Map();
function E(e, t) {
	if (e === "linear" || e === "log") throw Error(`war-bar-chart: "${e}" is built in`);
	T.set(e, t);
}
var D = (e) => e ? T.get(e) : void 0, ee = (e) => {
	let t = e.constant && e.constant > 0 ? e.constant : 1;
	return {
		map: (e) => Math.sign(e) * Math.log10(1 + Math.abs(e) / t),
		invert: (e) => Math.sign(e) * t * (10 ** Math.abs(e) - 1),
		ticks(e, n) {
			let r = /* @__PURE__ */ new Set([0]), i = Math.max(Math.abs(e), Math.abs(n));
			for (let a = 0; t * 10 ** a <= i; a++) t * 10 ** a <= n && r.add(t * 10 ** a), -t * 10 ** a >= e && r.add(-t * 10 ** a);
			return [...r].sort((e, t) => e - t);
		}
	};
};
// packages/components/dist/components/bar-chart/bar-chart-layout-ticks.js
function O(e, t, n) {
	let r = (t - e || 1) / Math.max(1, (n || 5) - 1), i = 10 ** Math.floor(Math.log10(r)), a = r / i, o = (a <= 1 ? 1 : a <= 2 ? 2 : a <= 2.5 ? 2.5 : a <= 5 ? 5 : 10) * i, s = Math.floor(e / o), c = Math.ceil((t === e ? e + 1 : t) / o);
	return Array.from({ length: c - s + 1 }, (e, t) => Number(((s + t) * o).toPrecision(12)));
}
function te(e, t, n, r) {
	let i = r.min ?? e, a = r.max ?? (t > i ? t : i + 1);
	return {
		low: i,
		high: a,
		ticks: r.type === "time" ? b(i, a, n, r.timeZone ?? "UTC", r.timeInterval) : w(i, a, n)
	};
}
function ne(e, t) {
	let n = t.min && t.min > 0 ? t.min : 1, r = Math.ceil(Math.log10(Math.max(t.max ?? e, n * 10))), i = Math.floor(Math.log10(n)), a = Array.from({ length: r - i + 1 }, (e, t) => 10 ** (i + t));
	return {
		low: a[0],
		high: a.at(-1),
		ticks: a
	};
}
function re(e, t, n, r) {
	let i = (t - e || 1) * (r.padding ?? 0), a = r.min ?? (e < 0 ? e - i : e), o = r.max ?? (t > 0 ? t + i : t), s = O(a, o, n), c = r.min ?? (r.nice === !1 ? a : s[0]), l = r.max ?? (r.nice === !1 ? o : s.at(-1)), u = r.tickValues, d = r.tickInterval;
	if (!u && d && d > 0) {
		let e = Math.ceil(c / d), t = Math.floor(l / d) - e + 1;
		u = Array.from({ length: Math.min(200, t) }, (t, n) => Number(((e + n) * d).toPrecision(12)));
	}
	return u ??= O(c, l, n), {
		low: c,
		high: l === c ? c + 1 : l,
		ticks: u.filter((e) => e >= c && e <= l)
	};
}
function ie(e, t, n, r) {
	if (r.type === "time" || r.type === "duration") return te(e, t, n, r);
	if (r.type === "log") return ne(t, r);
	let i = D(r.type)?.({
		min: e,
		max: t,
		constant: r.symlogConstant
	});
	if (i) {
		let [a, o] = i.nice?.(e, t) ?? [e, t], s = r.min ?? (r.nice === !1 ? e : a), c = r.max ?? (r.nice === !1 ? t : o);
		return {
			low: s,
			high: c,
			ticks: i.ticks(s, c, n)
		};
	}
	return re(e, t, n, r);
}
// packages/components/dist/components/bar-chart/bar-chart-layout-domain.js
var k = (e) => !e || e === "linear", ae = (e) => e.length > 1 ? Math.abs(e[1] - e[0]) : 0;
function oe(e, t) {
	let n = /* @__PURE__ */ new Map();
	return t.ranges.forEach((r, i) => {
		let a = e.axisIndex?.[t.spans[i].series] ?? -1;
		n.set(a, [...n.get(a) ?? [], ...r]);
	}), n;
}
function A(e, t, n) {
	return ie(e.length ? Math.min(...e) : 0, e.length ? Math.max(...e) : 0, t, n);
}
function j(e, t, n) {
	t && e.set(t, [...e.get(t) ?? [], n]);
}
function se(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	k(t.type) && (e.syncZero && j(r, "*", -1), j(r, t.syncGroup, -1));
	for (let t of n.second) k(t.spec.type) && (e.syncZero && j(r, "*", t.index), j(r, t.spec.syncGroup, t.index));
	return r;
}
function M(e, t, n) {
	if (n === -1) return {
		low: t.low,
		high: t.high,
		fixedLow: e.min !== void 0,
		fixedHigh: e.max !== void 0
	};
	let r = t.second.find((e) => e.index === n);
	return {
		low: r.low,
		high: r.high,
		fixedLow: r.spec.min !== void 0,
		fixedHigh: r.spec.max !== void 0
	};
}
function N(e, t, n) {
	let r = se(e, t, n);
	for (let [, e] of r) {
		if (e.length < 2) continue;
		let r = u(e.map((e) => M(t, n, e)));
		r.conflict && n.warnings.push({
			code: "zero-sync-conflict",
			axes: e.map((e) => e === -1 ? "primary" : n.specs[e].id)
		}), e.forEach((e, t) => {
			let i = r.domains[t], a = e === -1 ? n : n.second.find((t) => t.index === e), o = ae(a.ticks);
			a.low = i.low, a.high = i.high, o && (a.ticks = f(a.low, a.high, o));
		});
	}
}
function P(e, t, n) {
	let { second: r, low: i, high: a, ticks: o } = n;
	for (let n of r) {
		if (!k(n.spec.type) || !k(t.type)) continue;
		let s = n.spec.alignTo && n.spec.alignTo !== "primary" ? r.find((e) => e.spec.id === n.spec.alignTo) : e.alignTicks || n.spec.alignTo === "primary" ? {
			low: i,
			high: a,
			ticks: o
		} : void 0;
		if (!s || s.ticks.length < 2) continue;
		let c = s.ticks.findIndex((e) => Math.abs(e) < 1e-9), l = e.syncZero || n.spec.syncGroup && n.spec.syncGroup === t.syncGroup, u = d({
			low: n.low,
			high: n.high,
			fixedLow: n.spec.min !== void 0,
			fixedHigh: n.spec.max !== void 0
		}, s.ticks.length, l && c > 0 && n.low < 0 ? c : void 0);
		n.low = u.low, n.high = u.high, n.ticks = u.ticks;
	}
}
function F(e, t) {
	let n = e.valueAxis ?? {}, r = n.type === "time" || n.type === "duration", i = n.includeZero ?? (!r && e.lowKeys?.every((e) => !e)), a = oe(e, t), o = e.valueAxes ?? [], s = [...a.keys()].filter((e) => e >= 0 && o[e]).sort(), c = s.length ? [...a.get(-1) ?? []] : t.values;
	i !== !1 && c.push(t.base);
	let l = A(c, e.tickCount, n), u = s.map((n) => {
		let r = o[n], s = [...a.get(n) ?? []];
		return i !== !1 && s.push(t.base), {
			index: n,
			spec: r,
			...A(s, e.tickCount, {
				type: r.type,
				min: r.min,
				max: r.max
			})
		};
	}), d = {
		...l,
		second: u,
		warnings: [],
		specs: o
	};
	return N(e, n, d), P(e, n, d), d;
}
// packages/components/dist/components/bar-chart/bar-chart-layout-place.js
function I(e, t, n) {
	let r = e.barWidth ?? t * (1 - (e.barPadding ?? 0));
	r = Math.min(r, e.maxWidth ?? 1e400), r = Math.max(r, e.minWidth ?? 0);
	let i = e.barWidth === void 0 && e.maxWidth === void 0 ? t * (1 - n) : r * (1 - n) + t * (e.barPadding ?? 0);
	return {
		thickness: r,
		advance: i
	};
}
function L(e, t, n) {
	let { data: r, horizontal: i } = e, a = e.categoryAxis ?? {}, o = i ? n.height : n.width, s = Math.max(1, r.length), c = Math.max(0, a.paddingOuter ?? e.outerRatio ?? 0), l = o / (s + c * 2), u = a.paddingInner ?? e.gapRatio, d = Math.min(1, Math.max(.05, u === void 0 ? e.ratio || .8 : 1 - u)), f = (i ? n.y : n.x) + l * c, p = (e) => f + l * (a.reverse ? r.length - 1 - e : e), m = Math.min(1, Math.max(0, e.overlap ?? 0));
	return {
		band: l,
		bandStart: p,
		place: (n, r) => {
			let i = e.collapse ? [...new Set(t.spans.filter((e) => e.category === n).map((e) => t.slotOf[e.series]))].sort((e, t) => e - t) : t.slots.map((e, t) => t), a = Math.max(1, i.length), { thickness: o, advance: s } = I(e, l * d / (a - (a - 1) * m), m), c = s * (a - 1) + o;
			return {
				offset: p(n) + (l - c) / 2 + s * Math.max(0, i.indexOf(r)),
				thickness: o
			};
		}
	};
}
function R(e, t, n, r) {
	let { horizontal: i } = e, a = e.valueAxis ?? {};
	return t.spans.map((o, s) => {
		let [c, l] = t.ranges[s], u = n(o.series), d = u(c), f = u(l), p = e.minLength ?? 0;
		o.value !== 0 && Math.abs(f - d) < p && (f = d + (l >= c != !!a.reverse === i ? 1 : -1) * p);
		let { offset: m, thickness: h } = r(o.category, t.slotOf[o.series]), g = Math.min(d, f), _ = Math.abs(d - f), v = e.widthRatios?.[o.series], y = h * (v === void 0 ? 1 : Math.max(0, Math.min(1, v))), b = m + (h - y) / 2;
		return i ? {
			...o,
			x: g,
			y: b,
			width: _,
			height: y
		} : {
			...o,
			x: b,
			y: g,
			width: y,
			height: _
		};
	});
}
function z(e, t, n) {
	return e.totals.map((r) => {
		let { offset: i, thickness: a } = t(r.category, r.slot);
		return {
			category: r.category,
			value: r.value,
			along: i + a / 2,
			end: n(e.base + r.value)
		};
	});
}
// packages/components/dist/components/bar-chart/bar-chart-layout-room.js
function B(e) {
	return typeof e.padding == "number" ? {
		top: e.padding,
		right: e.padding,
		bottom: e.padding,
		left: e.padding
	} : e.padding ?? {};
}
function V(e, t) {
	let n = e.categoryAxis ?? {}, r = e.levelRoom ?? 0;
	return Math.min(e.width / 3, Math.min(e.labelLength(t.ticks) * 7, e.horizontal ? n.maxWidth ?? 1e400 : 1e400) + 12) + (e.horizontal ? r : 0);
}
function H(e, t, n) {
	let r = { ...n };
	return {
		placedAxes: t.second.map((t) => {
			let n = t.spec.position ?? "end", i = t.spec.visible === !1 ? 0 : Math.min(e.width / 4, e.labelLength(t.ticks) * 7 + 12) + (t.spec.title ? 18 : 0), a = r[n] ? t.spec.gap ?? 8 : 0, o = r[n] + a + (t.spec.offset ?? 0);
			return r[n] = o + i, {
				...t,
				side: n,
				distance: o,
				size: i
			};
		}),
		room: r
	};
}
function U(e, t) {
	let { horizontal: n } = e, r = e.categoryAxis ?? {}, i = e.valueAxis ?? {}, a = i.title ? 18 : 0, o = r.title ? 18 : 0, s = i.position === "end", c = n && e.categoryEnd;
	return {
		startRoom: n ? c ? 40 : t + o : s ? 8 : t + a,
		endRoom: n ? c ? t + o : 40 : s ? t + a : 8
	};
}
function W(e, t) {
	let { horizontal: n, width: r, height: i } = e, a = e.categoryAxis ?? {}, o = e.valueAxis ?? {}, s = B(e), c = e.levelRoom ?? 0, l = V(e, t), u = o.title ? 18 : 0, d = a.title ? 18 : 0, f = o.position === "end", { startRoom: p, endRoom: m } = U(e, l), h = n ? 24 : (e.categoryRoom ?? 24) + c, g = !n && e.categoryTop, _ = g ? 12 : h + (n ? u : d), v = {
		start: 0,
		end: 0
	};
	n ? v.start = 16 + u : v[f ? "end" : "start"] = l + u;
	let { placedAxes: y, room: b } = H(e, t, v), x = o.position === "end" == !n ? "end" : "start", S = {
		start: b.start - v.start,
		end: b.end - v.end
	}, C = p + (n ? 0 : S.start) + (s.left ?? 0), w = 16 + (s.top ?? 0) + (g ? h + d - 16 : 0) + (n ? S.end : 0), T = m + (n ? 0 : S.end), E = _ + (n ? S.start : 0);
	return {
		plot: {
			x: C,
			y: w,
			width: Math.max(0, r - C - T - (s.right ?? 0)),
			height: Math.max(0, i - w - E - (s.bottom ?? 0))
		},
		placedAxes: y,
		primarySide: x
	};
}
// packages/components/dist/components/bar-chart/bar-chart-layout-scale.js
function G(e, t, n) {
	let { low: i, high: a } = t, o = e.reduce((e, t) => e + t.to - t.from, 0), s = e.reduce((e, t) => e + (t.gapSize ?? 12), 0), c = e.length && n > s ? (a - i - o) * (s / e.length) / (n - s) : 0;
	return e.length ? r(e, c) : void 0;
}
function K(e, t, n) {
	let r = D(e.spec.type)?.({
		min: e.low,
		max: e.high
	}), i = e.spec.type === "log", a = (t) => r ? r.map(t) : i ? Math.log10(Math.max(t, e.low)) : t;
	return (r) => {
		let i = (a(r) - a(e.low)) / (a(e.high) - a(e.low));
		return n ? t.x + i * t.width : t.y + t.height - i * t.height;
	};
}
function ce(e, t, r, i) {
	let { horizontal: a } = e, o = e.valueAxis ?? {}, { low: s, high: c } = t, l = D(o.type)?.({
		min: s,
		max: c,
		constant: o.symlogConstant
	}), u = n(o.breaks, s, c).breaks, d = G(u, t, a ? r.width : r.height), f = (e) => d ? d(e) : l ? l.map(e) : o.type === "log" ? Math.log10(Math.max(e, s)) : e, p = (e) => {
		let t = (f(e) - f(s)) / (f(c) - f(s));
		return o.reverse && (t = 1 - t), a ? r.x + t * r.width : r.y + r.height - t * r.height;
	}, m = i.map((e) => ({
		id: e.spec.id,
		index: e.index,
		side: e.side,
		distance: e.distance,
		size: e.size,
		visible: e.spec.visible !== !1,
		low: e.low,
		high: e.high,
		ticks: e.ticks,
		scale: K(e, r, a)
	}));
	return {
		scale: p,
		axes: m,
		scaleFor: (t) => {
			let n = e.axisIndex?.[t] ?? -1;
			return n < 0 ? p : m.find((e) => e.index === n)?.scale ?? p;
		},
		axisBreaks: u
	};
}
// packages/components/dist/components/bar-chart/bar-chart-layout-spans.js
function q(e, n) {
	let r = t(e, n);
	return r == null || r === "" ? NaN : Number(r);
}
function le(e) {
	let t = [];
	return {
		slots: t,
		slotOf: e.stacks.map((n, r) => {
			let i = e.axisIndex?.[r] ?? -1, a = e.overlays?.[r] ?? n, o = a === void 0 ? `series:${r}` : `stack:${a}@${i}`;
			return t.includes(o) || t.push(o), t.indexOf(o);
		})
	};
}
function ue(e, t, n, r, i) {
	let a = q(r, e.keys[0]);
	if (!Number.isFinite(a)) return;
	let o = e.waterfall(r), s = o === "delta" ? n.running : t.base, c = o === "delta" ? n.running + a : n.running;
	n.running = c, t.values.push(s, c), t.spans.push({
		id: `${i}-0`,
		category: i,
		series: 0,
		datum: r,
		value: o === "delta" ? a : c,
		kind: o === "delta" ? a < 0 ? "decrease" : "increase" : o
	}), t.ranges.push([s, c]);
}
function de(e, t) {
	let n = e.keys.map((e, t) => t);
	if (e.stackOrder === "reverse") n.reverse();
	else if (e.stackOrder && e.stackOrder !== "none") {
		let r = e.stackOrder === "ascending" ? 1 : -1;
		n.sort((n, i) => r * (q(t, e.keys[n]) - q(t, e.keys[i])));
	}
	return n;
}
function fe(e, t, n) {
	let r = e.diverge;
	if (!r) return;
	let i = n.reduce((n, i) => r.sides[i] === "neutral" ? n + (q(t, e.keys[i]) || 0) : n, 0), a = {
		negative: 0,
		positive: 0,
		neutral: 0
	};
	return r.neutralSplit ? (a.negative = -i / 2, a.positive = i / 2, a.neutral = -i / 2) : a.positive = i, a;
}
function pe(e, t, n, r) {
	let { datum: i, category: a, series: o, value: s } = r, c = e.diverge.sides[o] ?? "positive", l = n[c], u = c === "negative" ? l - Math.abs(s) : l + Math.abs(s);
	n[c] = u, t.values.push(l, u), t.spans.push({
		id: `${a}-${o}`,
		category: a,
		series: o,
		datum: i,
		value: s
	}), t.ranges.push([l, u]);
}
function me(e, t, n, r) {
	let i = e.totals.find((e) => e.category === t && e.slot === n);
	i ? i.value += r : e.totals.push({
		category: t,
		slot: n,
		value: r
	});
}
function he(e, t, n, r) {
	let { datum: i, category: a, series: o, value: s } = r, c = t.slotOf[o], l = e.stacks[o] !== void 0 && e.overlays?.[o] === void 0, u = e.lowKeys?.[o], d = t.base, f = s, p;
	if (u !== void 0) {
		if (p = q(i, u), !Number.isFinite(p)) return;
		d = p;
	} else if (l) {
		let e = s < 0 ? n.down : n.up;
		d = e[c] ?? t.base, f = d + s, e[c] = f, me(t, a, c, s);
	}
	t.values.push(d, f), t.spans.push({
		id: `${a}-${o}`,
		category: a,
		series: o,
		datum: i,
		value: s,
		...p === void 0 ? {} : { low: p }
	}), t.ranges.push([d, f]);
}
function ge(e, t, n, r) {
	let i = {
		up: [],
		down: []
	}, a = de(e, n), o = fe(e, n, a);
	for (let s of a) {
		let a = q(n, e.keys[s]);
		if (!Number.isFinite(a)) continue;
		let c = {
			datum: n,
			category: r,
			series: s,
			value: a
		};
		o ? pe(e, t, o, c) : he(e, t, i, c);
	}
}
function _e(e) {
	let { slots: t, slotOf: n } = le(e), r = {
		slots: t,
		slotOf: n,
		base: e.baseline ?? 0,
		spans: [],
		ranges: [],
		values: [],
		totals: []
	}, i = { running: r.base };
	return e.data.forEach((t, n) => {
		e.waterfall ? ue(e, r, i, t, n) : ge(e, r, t, n);
	}), r;
}
// packages/components/dist/components/bar-chart/bar-chart-layout.js
function J(e) {
	let t = _e(e), n = F(e, t), { plot: r, placedAxes: a, primarySide: o } = W(e, n), { scale: s, axes: c, scaleFor: l, axisBreaks: u } = ce(e, n, r, a), { band: d, bandStart: f, place: p } = L(e, t, r), m = R(e, t, l, p), h = z(t, p, s);
	return {
		shapes: m,
		ticks: u.length ? i(n.ticks, u) : n.ticks,
		breaks: u,
		axes: c,
		primarySide: o,
		warnings: n.warnings,
		scale: s,
		plot: r,
		band: d,
		bandStart: f,
		stackTotals: h,
		low: n.low,
		high: n.high
	};
}
// packages/components/dist/components/bar-chart/bar-chart-encoding.js
var Y = (e) => `var(--war-color-${e})`, ve = (e, t) => `color-mix(in srgb, ${Y(e)} ${t}%, ${Y("surface")})`, ye = {
	default: [
		"primary",
		"success",
		"warning",
		"danger",
		"info",
		"secondary"
	].map(Y),
	status: [
		"success",
		"warning",
		"danger",
		"info"
	].map(Y),
	cool: [
		"primary",
		"info",
		"success",
		"secondary"
	].map(Y),
	mono: [
		100,
		72,
		50,
		32
	].map((e) => ve("primary", e))
};
function be(e, t) {
	return t.find((t) => {
		let [n, r] = Array.isArray(t.value) ? t.value : [t.value, t.value];
		return t.op === "lt" ? e < n : t.op === "lte" ? e <= n : t.op === "gt" ? e > n : t.op === "gte" ? e >= n : t.op === "eq" ? e === n : e >= n && e <= r;
	});
}
function xe(t, n, r) {
	let i = {
		diagonal: 45,
		backslash: -45,
		vertical: 90
	}[n];
	return e`<pattern id=${t} width="8" height="8" patternUnits="userSpaceOnUse"
    patternTransform="rotate(${i ?? 0})">
    <rect width="8" height="8" style="fill:${r}"></rect>
    ${n === "dots" ? e`<circle class="pattern-ink" cx="4" cy="4" r="2"></circle>` : e`<rect class="pattern-ink" width="8" height="3"></rect>${n === "grid" ? e`<rect class="pattern-ink" width="3" height="8"></rect>` : ""}`}
  </pattern>`;
}
// packages/components/dist/components/bar-chart/bar-chart-theme.js
var X = /* @__PURE__ */ new Map(), Z = /* @__PURE__ */ new Map();
function Q(e) {
	for (let t of Object.keys(e.tokens)) if (!t.startsWith("--")) throw Error(`Theme token "${t}" must start with --`);
	return e;
}
function Se(e) {
	X.set(e.name, Q(e));
}
function Ce(e) {
	let t = [], n = e;
	for (; n && X.has(n);) {
		let e = X.get(n);
		if (t.includes(e)) break;
		t.unshift(e), n = e.extends;
	}
	return {
		base: n ?? "light",
		tokens: Object.assign({}, ...t.map((e) => e.tokens))
	};
}
function $(e, t) {
	let n = Array.isArray(t) ? { light: t } : t;
	if (!n.light.length) throw Error("A palette needs a color");
	Z.set(e, n);
}
function we(e, n) {
	let { data: r, series: i } = n, a = (e) => `${t(r[e], n.categoryKey) ?? ""}`;
	return e.shapes.map((e) => ({
		category: a(e.category),
		series: i[e.series].label ?? i[e.series].key,
		value: e.value,
		x: e.x,
		y: e.y,
		width: e.width,
		height: e.height,
		fill: i[e.series].color ?? `var(--war-bar-chart-color-${e.series % 6 + 1}, var(--war-color-primary))`
	}));
}
function Te(e) {
	let { data: t, series: n, width: r, height: i, horizontal: a = !1 } = e, o = J({
		data: t,
		keys: n.map((e) => e.key),
		stacks: n.map(() => e.stacked ? "" : void 0),
		horizontal: a,
		width: r,
		height: i,
		ratio: .8,
		tickCount: 5,
		labelLength: (e) => Math.max(0, ...e.map((e) => String(e).length))
	}), s = we(o, e);
	return {
		bars: s,
		ticks: o.ticks.map((e) => ({
			value: e,
			position: o.scale(e)
		})),
		plot: o.plot,
		getRootProps: () => ({
			width: r,
			height: i,
			role: "group",
			"aria-label": `Bar chart, ${t.length} categories`
		}),
		getBarProps: (e) => {
			let t = s[e];
			return {
				x: t.x,
				y: t.y,
				width: t.width,
				height: t.height,
				fill: t.fill,
				tabindex: e ? -1 : 0,
				"aria-label": `${t.category}, ${t.series}: ${t.value}`
			};
		}
	};
}
export { p as _, Ce as a, ye as c, J as d, O as f, x as g, S as h, Q as i, xe as l, ee as m, X as n, $ as o, E as p, Te as r, Se as s, Z as t, be as u, o as v, a as y };
