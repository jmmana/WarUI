// packages/components/dist/components/bar-chart/bar-chart-breaks.js
function e(e, t, n) {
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
function t(e, t) {
	let n = (e) => e.mode === "compress" ? (e.to - e.from) * (e.compressRatio ?? .1) : t;
	return (t) => {
		let r = 0;
		for (let i of e) t >= i.to ? r += i.to - i.from - n(i) : t > i.from && (i.mode === "compress" ? r += (t - i.from) * (1 - (i.compressRatio ?? .1)) : r += t - i.from - (t - i.from) * (n(i) / (i.to - i.from)));
		return t - r;
	};
}
function n(e, t) {
	return e.filter((e) => !t.some((t) => t.mode !== "compress" && e > t.from && e < t.to));
}
function r(e) {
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
function i(e, t, n, r, i) {
	let a = Math.max(2, Math.round(r / 8)), o = r / a, s = [`M${t} ${n}`];
	for (let r = 1; r <= a; r++) {
		let a = e === "straight" ? 0 : r % 2 ? 3 : -3;
		s.push(i ? `L${t + a} ${n + r * o}` : `L${t + r * o} ${n + a}`);
	}
	return s.join(" ");
}
// packages/components/dist/components/bar-chart/bar-chart-time.js
function a(e) {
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
var o = /* @__PURE__ */ new Map();
function s(e, t) {
	let n = o.get(t);
	n || (n = new Intl.DateTimeFormat("en-US", {
		timeZone: t === "local" ? void 0 : t,
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric"
	}), o.set(t, n));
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
function c(e, t, n, r, i) {
	let a = Date.UTC(e, t, n, r), o = a;
	for (let e = 0; e < 3; e++) {
		let e = s(o, i), t = Date.UTC(e.y, e.m, e.d, e.h, e.min);
		o += a - t;
	}
	return o;
}
var l = 36e5, u = [
	["hour", l],
	["day", 24 * l],
	["week", 168 * l],
	["month", 720 * l],
	["year", 8760 * l]
];
function d(e, t, n) {
	let r = Math.max(1, t - e);
	for (let [e, t] of u) if (r / t <= n * 1.5) return e;
	return "year";
}
function f(e, t, n, r = "UTC", i = "auto") {
	let a = i === "auto" ? d(e, t, n) : i, o = s(e, r), l = [], u = o.y, f = o.m, p = o.d, m = o.h;
	if (a === "month" && (p = 1), a === "year" && (f = 0, p = 1), a !== "hour" && (m = 0), a === "week") {
		let e = new Date(Date.UTC(u, f, p)).getUTCDay();
		p -= (e + 6) % 7;
	}
	for (let n = 0; n < 2e3; n++) {
		let n = c(u, f, p, m, r);
		if (n > t) break;
		n >= e && l.push(n), a === "hour" ? m += 1 : a === "day" ? p += 1 : a === "week" ? p += 7 : a === "month" ? f += 1 : u += 1;
	}
	return l;
}
function p(e, t = "UTC", n) {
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
function m(e) {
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
var h = [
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
function g(e, t, n) {
	let r = (t - e) / 1e3 / Math.max(1, n), i = (h.find((e) => e >= r) ?? Math.ceil(r / 86400) * 86400) * 1e3, a = [];
	for (let n = Math.ceil(e / i) * i; n <= t; n += i) a.push(n);
	return a;
}
// packages/components/dist/components/bar-chart/bar-chart-axes.js
var _ = [
	1,
	2,
	2.5,
	5,
	10
];
function v(e) {
	if (!(e > 0)) return 1;
	let t = 10 ** Math.floor(Math.log10(e));
	for (let n of _) if (n * t >= e * (1 - 1e-12)) return n * t;
	return 10 * t;
}
var y = (e) => e.low < 0 && e.high > e.low ? -e.low / (e.high - e.low) : 0;
function b(e) {
	let t = Math.max(0, ...e.map(y));
	if (t <= 0 || t >= .999) return {
		domains: e,
		conflict: !1
	};
	let n = !1;
	return {
		domains: e.map((e) => {
			let r = y(e);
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
function x(e, t, n) {
	let r = Math.max(1, t - 1), i = v(Math.max(e.high - e.low, 1e-12) / r);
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
		i = v(i * 1.0001 + i * .01);
	}
	let a = e.low;
	return {
		low: a,
		high: e.high,
		step: i,
		ticks: [a, e.high]
	};
}
function S(e, t, n) {
	let r = [], i = Math.ceil(e / n - 1e-9);
	for (let e = i; e * n <= t + 1e-9; e++) r.push(Math.round(e * n * 1e9) / 1e9);
	return r;
}
// packages/components/dist/components/bar-chart/bar-chart-scales.js
var C = /* @__PURE__ */ new Map();
function w(e, t) {
	if (e === "linear" || e === "log") throw Error(`war-bar-chart: "${e}" is built in`);
	C.set(e, t);
}
var T = (e) => e ? C.get(e) : void 0, ee = (e) => {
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
// packages/components/dist/components/bar-chart/bar-chart-layout.js
function te(e, t) {
	return typeof t == "function" ? t(e) : String(t).split(".").reduce((e, t) => e?.[t], e);
}
function E(e, t, n) {
	let r = (t - e || 1) / Math.max(1, (n || 5) - 1), i = 10 ** Math.floor(Math.log10(r)), a = r / i, o = (a <= 1 ? 1 : a <= 2 ? 2 : a <= 2.5 ? 2.5 : a <= 5 ? 5 : 10) * i, s = Math.floor(e / o), c = Math.ceil((t === e ? e + 1 : t) / o);
	return Array.from({ length: c - s + 1 }, (e, t) => Number(((s + t) * o).toPrecision(12)));
}
function ne(e, t, n, r) {
	if (r.type === "time" || r.type === "duration") {
		let i = r.min ?? e, a = r.max ?? (t > i ? t : i + 1);
		return {
			low: i,
			high: a,
			ticks: r.type === "time" ? f(i, a, n, r.timeZone ?? "UTC", r.timeInterval) : g(i, a, n)
		};
	}
	if (r.type === "log") {
		let e = r.min && r.min > 0 ? r.min : 1, n = Math.ceil(Math.log10(Math.max(r.max ?? t, e * 10))), i = Math.floor(Math.log10(e)), a = Array.from({ length: n - i + 1 }, (e, t) => 10 ** (i + t));
		return {
			low: a[0],
			high: a.at(-1),
			ticks: a
		};
	}
	let i = T(r.type)?.({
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
	let a = (t - e || 1) * (r.padding ?? 0), o = r.min ?? (e < 0 ? e - a : e), s = r.max ?? (t > 0 ? t + a : t), c = E(o, s, n), l = r.min ?? (r.nice === !1 ? o : c[0]), u = r.max ?? (r.nice === !1 ? s : c.at(-1)), d = r.tickValues, p = r.tickInterval;
	if (!d && p && p > 0) {
		let e = Math.ceil(l / p), t = Math.floor(u / p) - e + 1;
		d = Array.from({ length: Math.min(200, t) }, (t, n) => Number(((e + n) * p).toPrecision(12)));
	}
	return d ??= E(l, u, n), {
		low: l,
		high: u === l ? l + 1 : u,
		ticks: d.filter((e) => e >= l && e <= u)
	};
}
function D(r) {
	let { data: i, keys: a, stacks: o, horizontal: s, width: c, height: l } = r, u = r.categoryAxis ?? {}, d = r.valueAxis ?? {}, f = d.type === "log", p = [], m = o.map((e, t) => {
		let n = r.axisIndex?.[t] ?? -1, i = r.overlays?.[t] ?? e, a = i === void 0 ? `series:${t}` : `stack:${i}@${n}`;
		return p.includes(a) || p.push(a), p.indexOf(a);
	}), h = r.baseline ?? 0, g = [], _ = [], v = [], y = [], C = (e, t) => {
		let n = te(e, t);
		return n == null || n === "" ? NaN : Number(n);
	}, w = h;
	i.forEach((e, t) => {
		if (r.waterfall) {
			let n = C(e, a[0]);
			if (!Number.isFinite(n)) return;
			let i = r.waterfall(e), o = i === "delta" ? w : h, s = i === "delta" ? w + n : w;
			w = s, v.push(o, s), g.push({
				id: `${t}-0`,
				category: t,
				series: 0,
				datum: e,
				value: i === "delta" ? n : s,
				kind: i === "delta" ? n < 0 ? "decrease" : "increase" : i
			}), _.push([o, s]);
			return;
		}
		let n = [], i = [], s = a.map((e, t) => t);
		if (r.stackOrder === "reverse") s.reverse();
		else if (r.stackOrder && r.stackOrder !== "none") {
			let t = r.stackOrder === "ascending" ? 1 : -1;
			s.sort((n, r) => t * (C(e, a[n]) - C(e, a[r])));
		}
		let c = r.diverge, l = c ? s.reduce((t, n) => c.sides[n] === "neutral" ? t + (C(e, a[n]) || 0) : t, 0) : 0, u = {
			negative: 0,
			positive: 0,
			neutral: 0
		};
		c?.neutralSplit ? (u.negative = -l / 2, u.positive = l / 2, u.neutral = -l / 2) : u.positive = l;
		for (let l of s) {
			let s = C(e, a[l]);
			if (!Number.isFinite(s)) continue;
			let d = m[l];
			if (c) {
				let n = c.sides[l] ?? "positive", r = u[n], i = n === "negative" ? r - Math.abs(s) : r + Math.abs(s);
				u[n] = i, v.push(r, i), g.push({
					id: `${t}-${l}`,
					category: t,
					series: l,
					datum: e,
					value: s
				}), _.push([r, i]);
				continue;
			}
			let f = o[l] !== void 0 && r.overlays?.[l] === void 0, p = r.lowKeys?.[l], b = h, x = s, S;
			if (p !== void 0) {
				if (S = C(e, p), !Number.isFinite(S)) continue;
				b = S;
			} else if (f) {
				let e = s < 0 ? i : n;
				b = e[d] ?? h, x = b + s, e[d] = x;
				let r = y.find((e) => e.category === t && e.slot === d);
				r ? r.value += s : y.push({
					category: t,
					slot: d,
					value: s
				});
			}
			v.push(b, x), g.push({
				id: `${t}-${l}`,
				category: t,
				series: l,
				datum: e,
				value: s,
				...S === void 0 ? {} : { low: S }
			}), _.push([b, x]);
		}
	});
	let ee = d.type === "time" || d.type === "duration", E = d.includeZero ?? (!ee && r.lowKeys?.every((e) => !e)), D = (e) => r.axisIndex?.[e] ?? -1, O = /* @__PURE__ */ new Map();
	_.forEach((e, t) => {
		let n = D(g[t].series);
		O.set(n, [...O.get(n) ?? [], ...e]);
	});
	let k = r.valueAxes ?? [], re = [...O.keys()].filter((e) => e >= 0 && k[e]).sort(), A = re.length ? [...O.get(-1) ?? []] : v;
	E !== !1 && A.push(h);
	let { low: j, high: M, ticks: N } = ne(A.length ? Math.min(...A) : 0, A.length ? Math.max(...A) : 0, r.tickCount, d), P = (e) => !e || e === "linear", F = re.map((e) => {
		let t = k[e], n = [...O.get(e) ?? []];
		return E !== !1 && n.push(h), {
			index: e,
			spec: t,
			...ne(n.length ? Math.min(...n) : 0, n.length ? Math.max(...n) : 0, r.tickCount, {
				type: t.type,
				min: t.min,
				max: t.max
			})
		};
	}), I = [], L = /* @__PURE__ */ new Map(), R = (e, t) => {
		e && L.set(e, [...L.get(e) ?? [], t]);
	};
	P(d.type) && (r.syncZero && R("*", -1), R(d.syncGroup, -1));
	for (let e of F) P(e.spec.type) && (r.syncZero && R("*", e.index), R(e.spec.syncGroup, e.index));
	let ie = (e) => e.length > 1 ? Math.abs(e[1] - e[0]) : 0;
	for (let [, e] of L) {
		if (e.length < 2) continue;
		let t = b(e.map((e) => e === -1 ? {
			low: j,
			high: M,
			fixedLow: d.min !== void 0,
			fixedHigh: d.max !== void 0
		} : (() => {
			let t = F.find((t) => t.index === e);
			return {
				low: t.low,
				high: t.high,
				fixedLow: t.spec.min !== void 0,
				fixedHigh: t.spec.max !== void 0
			};
		})()));
		t.conflict && I.push({
			code: "zero-sync-conflict",
			axes: e.map((e) => e === -1 ? "primary" : k[e].id)
		}), e.forEach((e, n) => {
			let r = t.domains[n];
			if (e === -1) {
				let e = ie(N);
				j = r.low, M = r.high, e && (N = S(j, M, e));
			} else {
				let t = F.find((t) => t.index === e), n = ie(t.ticks);
				t.low = r.low, t.high = r.high, n && (t.ticks = S(t.low, t.high, n));
			}
		});
	}
	for (let e of F) {
		if (!P(e.spec.type) || !P(d.type)) continue;
		let t = e.spec.alignTo && e.spec.alignTo !== "primary" ? F.find((t) => t.spec.id === e.spec.alignTo) : r.alignTicks || e.spec.alignTo === "primary" ? {
			low: j,
			high: M,
			ticks: N
		} : void 0;
		if (!t || t.ticks.length < 2) continue;
		let n = t.ticks.findIndex((e) => Math.abs(e) < 1e-9), i = r.syncZero || e.spec.syncGroup && e.spec.syncGroup === d.syncGroup, a = x({
			low: e.low,
			high: e.high,
			fixedLow: e.spec.min !== void 0,
			fixedHigh: e.spec.max !== void 0
		}, t.ticks.length, i && n > 0 && e.low < 0 ? n : void 0);
		e.low = a.low, e.high = a.high, e.ticks = a.ticks;
	}
	let z = typeof r.padding == "number" ? {
		top: r.padding,
		right: r.padding,
		bottom: r.padding,
		left: r.padding
	} : r.padding ?? {}, ae = r.levelRoom ?? 0, B = Math.min(c / 3, Math.min(r.labelLength(N) * 7, s ? u.maxWidth ?? 1e400 : 1e400) + 12) + (s ? ae : 0), V = d.title ? 18 : 0, H = u.title ? 18 : 0, U = d.position === "end", oe = s && r.categoryEnd, se = s ? oe ? 40 : B + H : U ? 8 : B + V, ce = s ? oe ? B + H : 40 : U ? B + V : 8, le = s ? 24 : (r.categoryRoom ?? 24) + ae, ue = !s && r.categoryTop, de = ue ? 12 : le + (s ? V : H), W = {
		start: 0,
		end: 0
	};
	s ? W.start = 16 + V : W[U ? "end" : "start"] = B + V;
	let G = { ...W }, fe = F.map((e) => {
		let t = e.spec.position ?? "end", n = e.spec.visible === !1 ? 0 : Math.min(c / 4, r.labelLength(e.ticks) * 7 + 12) + (e.spec.title ? 18 : 0), i = G[t] ? e.spec.gap ?? 8 : 0, a = G[t] + i + (e.spec.offset ?? 0);
		return G[t] = a + n, {
			...e,
			side: t,
			distance: a,
			size: n
		};
	}), pe = d.position === "end" == !s ? "end" : "start", K = {
		start: G.start - W.start,
		end: G.end - W.end
	}, me = se + (s ? 0 : K.start) + (z.left ?? 0), he = 16 + (z.top ?? 0) + (ue ? le + H - 16 : 0) + (s ? K.end : 0), ge = ce + (s ? 0 : K.end), _e = de + (s ? K.start : 0), q = {
		x: me,
		y: he,
		width: Math.max(0, c - me - ge - (z.right ?? 0)),
		height: Math.max(0, l - he - _e - (z.bottom ?? 0))
	}, ve = T(d.type)?.({
		min: j,
		max: M,
		constant: d.symlogConstant
	}), J = e(d.breaks, j, M).breaks, ye = s ? q.width : q.height, be = J.reduce((e, t) => e + t.to - t.from, 0), Y = J.reduce((e, t) => e + (t.gapSize ?? 12), 0), xe = J.length && ye > Y ? (M - j - be) * (Y / J.length) / (ye - Y) : 0, Se = J.length ? t(J, xe) : void 0, X = (e) => Se ? Se(e) : ve ? ve.map(e) : f ? Math.log10(Math.max(e, j)) : e, Z = (e) => {
		let t = (X(e) - X(j)) / (X(M) - X(j));
		return d.reverse && (t = 1 - t), s ? q.x + t * q.width : q.y + q.height - t * q.height;
	}, Ce = (e) => {
		let t = T(e.spec.type)?.({
			min: e.low,
			max: e.high
		}), n = e.spec.type === "log", r = (r) => t ? t.map(r) : n ? Math.log10(Math.max(r, e.low)) : r;
		return (t) => {
			let n = (r(t) - r(e.low)) / (r(e.high) - r(e.low));
			return s ? q.x + n * q.width : q.y + q.height - n * q.height;
		};
	}, we = fe.map((e) => ({
		id: e.spec.id,
		index: e.index,
		side: e.side,
		distance: e.distance,
		size: e.size,
		visible: e.spec.visible !== !1,
		low: e.low,
		high: e.high,
		ticks: e.ticks,
		scale: Ce(e)
	})), Te = (e) => {
		let t = D(e);
		return t < 0 ? Z : we.find((e) => e.index === t)?.scale ?? Z;
	}, Ee = s ? q.height : q.width, De = Math.max(1, i.length), Oe = Math.max(0, u.paddingOuter ?? r.outerRatio ?? 0), Q = Ee / (De + Oe * 2), ke = u.paddingInner ?? r.gapRatio, Ae = Math.min(1, Math.max(.05, ke === void 0 ? r.ratio || .8 : 1 - ke)), je = (s ? q.y : q.x) + Q * Oe, Me = (e) => je + Q * (u.reverse ? i.length - 1 - e : e), $ = Math.min(1, Math.max(0, r.overlap ?? 0)), Ne = (e, t) => {
		let n = r.collapse ? [...new Set(g.filter((t) => t.category === e).map((e) => m[e.series]))].sort((e, t) => e - t) : p.map((e, t) => t), i = Math.max(1, n.length), a = Q * Ae / (i - (i - 1) * $), o = r.barWidth ?? a * (1 - (r.barPadding ?? 0));
		o = Math.min(o, r.maxWidth ?? 1e400), o = Math.max(o, r.minWidth ?? 0);
		let s = r.barWidth === void 0 && r.maxWidth === void 0 ? a * (1 - $) : o * (1 - $) + a * (r.barPadding ?? 0), c = s * (i - 1) + o;
		return {
			offset: Me(e) + (Q - c) / 2 + s * Math.max(0, n.indexOf(t)),
			thickness: o
		};
	}, Pe = g.map((e, t) => {
		let [n, i] = _[t], a = Te(e.series), o = a(n), c = a(i), l = r.minLength ?? 0;
		e.value !== 0 && Math.abs(c - o) < l && (c = o + (i >= n != !!d.reverse === s ? 1 : -1) * l);
		let { offset: u, thickness: f } = Ne(e.category, m[e.series]), p = Math.min(o, c), h = Math.abs(o - c), g = r.widthRatios?.[e.series], v = f * (g === void 0 ? 1 : Math.max(0, Math.min(1, g))), y = u + (f - v) / 2;
		return s ? {
			...e,
			x: p,
			y,
			width: h,
			height: v
		} : {
			...e,
			x: y,
			y: p,
			width: v,
			height: h
		};
	}), Fe = y.map((e) => {
		let { offset: t, thickness: n } = Ne(e.category, e.slot);
		return {
			category: e.category,
			value: e.value,
			along: t + n / 2,
			end: Z(h + e.value)
		};
	});
	return {
		shapes: Pe,
		ticks: J.length ? n(N, J) : N,
		breaks: J,
		axes: we,
		primarySide: pe,
		warnings: I,
		scale: Z,
		plot: q,
		band: Q,
		bandStart: Me,
		stackTotals: Fe,
		low: j,
		high: M
	};
}
export { ee as a, a as c, w as i, i as l, E as n, m as o, te as r, p as s, D as t, r as u };
