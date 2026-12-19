import { n as e, t } from "./warui-chart-fields.mjs";
// packages/components/dist/components/candlestick-chart/candle-data.js
var n = {
	t: "time",
	o: "open",
	h: "high",
	l: "low",
	c: "close",
	v: "volume"
};
function r(n, r, i) {
	let a = [];
	return n.forEach((n, o) => {
		let s = (e, i) => Array.isArray(n) ? n[i] : t(n, r[e]), c = s("t", 0), l = typeof c == "number" ? c : Date.parse(String(c)), [u, d, f, p] = [
			"o",
			"h",
			"l",
			"c"
		].map((t, n) => e(s(t, n + 1)));
		!Number.isFinite(l) || u === null || d === null || f === null || p === null || u === void 0 || d === void 0 || f === void 0 || p === void 0 ? i.push(`record ${o + 1}: missing time or price`) : a.push({
			t: l,
			o: u,
			h: d,
			l: f,
			c: p,
			v: e(s("v", 5)) ?? 0
		});
	}), a;
}
function i(e, t, n) {
	let r = [...e].sort((e, t) => e.t - t.t), i = [];
	for (let e of r) {
		if (i.at(-1)?.t === e.t) {
			n.push(`${new Date(e.t).toISOString()}: duplicate time`);
			continue;
		}
		let r = Math.max(e.o, e.c, e.h, e.l), a = Math.min(e.o, e.c, e.h, e.l);
		if (r !== e.h || a !== e.l) {
			if (n.push(`${new Date(e.t).toISOString()}: high or low does not contain open and close`), !t) continue;
			i.push({
				...e,
				h: r,
				l: a
			});
		} else if (e.v < 0) {
			if (n.push(`${new Date(e.t).toISOString()}: negative volume`), !t) continue;
			i.push({
				...e,
				v: 0
			});
		} else i.push(e);
	}
	return i;
}
var a = {
	"1m": 6e4,
	"5m": 3e5,
	"15m": 9e5,
	"1h": 36e5,
	"4h": 144e5,
	"1d": 864e5
};
function o(e, t) {
	let n = a[t.frame];
	if (n) return Math.floor(e / n) * n;
	let r = new Date(e);
	if (t.frame === "week") {
		let n = Math.floor(e / 864e5) * 864e5;
		return n - (new Date(n).getUTCDay() - t.weekStart + 7) % 7 * 864e5;
	}
	let i = r.getUTCMonth();
	if (t.frame === "month") return Date.UTC(r.getUTCFullYear(), i, 1);
	let o = i - (i - (t.fiscalStart - 1) + 12) % 12 % 3;
	return Date.UTC(r.getUTCFullYear(), o, 1);
}
function s(e, t) {
	if (t.frame === "raw" || !t.frame) return e;
	let n = [];
	for (let r of e) {
		let e = o(r.t, t), i = n.at(-1);
		i?.t === e ? (i.h = Math.max(i.h, r.h), i.l = Math.min(i.l, r.l), i.c = r.c, i.v += r.v) : n.push({
			...r,
			t: e
		});
	}
	return n;
}
function c(e, t) {
	let n = [];
	for (let r = 0; r < e.length; r += t) {
		let i = e.slice(r, r + t);
		n.push({
			t: i[0].t,
			o: i[0].o,
			h: Math.max(...i.map((e) => e.h)),
			l: Math.min(...i.map((e) => e.l)),
			c: i.at(-1).c,
			v: i.reduce((e, t) => e + t.v, 0)
		});
	}
	return n;
}
function l(e, t) {
	let n = t.map((e) => ({
		...e,
		at: typeof e.time == "number" ? e.time : Date.parse(e.time)
	})).sort((e, t) => t.at - e.at);
	return e.map((e) => {
		let t = 1, r = 0;
		for (let i of n) e.t >= i.at || (t /= i.split ?? 1, r += (i.dividend ?? 0) * t);
		let i = (e) => e * t - r;
		return {
			...e,
			o: i(e.o),
			h: i(e.h),
			l: i(e.l),
			c: i(e.c),
			v: e.v / t
		};
	});
}
function u(e, t) {
	let n = e.map((e) => ({
		t: typeof e.time == "number" ? e.time : Date.parse(e.time),
		price: e.price,
		size: e.size ?? 1
	})).sort((e, t) => e.t - t.t), r = [], i = a[t] ?? 6e4;
	for (let e of n) {
		let t = Math.floor(e.t / i) * i, n = r.at(-1);
		n?.t === t ? (n.h = Math.max(n.h, e.price), n.l = Math.min(n.l, e.price), n.c = e.price, n.v += e.size) : r.push({
			t,
			o: e.price,
			h: e.price,
			l: e.price,
			c: e.price,
			v: e.size
		});
	}
	return r;
}
// packages/components/dist/components/candlestick-chart/candle-indicators.js
var d = (e) => Array(e).fill(null);
function f(e, t) {
	let n = d(e.length), r = 0;
	return e.forEach((i, a) => {
		r += i, a >= t && (r -= e[a - t]), a >= t - 1 && (n[a] = r / t);
	}), n;
}
function p(e, t) {
	let n = d(e.length), r = 2 / (t + 1), i = null;
	return e.forEach((a, o) => {
		o < t - 1 || (i = i === null ? e.slice(0, t).reduce((e, t) => e + t, 0) / t : a * r + i * (1 - r), n[o] = i);
	}), n;
}
var m = (e, t, n) => Math.max(...e.slice(Math.max(0, t - n + 1), t + 1)), h = (e, t, n) => Math.min(...e.slice(Math.max(0, t - n + 1), t + 1));
function g(e) {
	return e.map((t, n) => n ? Math.max(t.h - t.l, Math.abs(t.h - e[n - 1].c), Math.abs(t.l - e[n - 1].c)) : t.h - t.l);
}
function _(e, t, n, r) {
	let i = r ?? 20, a = f(n, i), o = n.map((e, t) => {
		if (t < i - 1) return null;
		let r = a[t];
		return Math.sqrt(n.slice(t - i + 1, t + 1).reduce((e, t) => e + (t - r) ** 2, 0) / i);
	}), s = e.deviations ?? 2, c = (e) => a.map((t, n) => t === null ? null : t + e * s * o[n]);
	return {
		pane: "price",
		lines: [
			{
				name: "Upper",
				values: c(1)
			},
			{
				name: "Middle",
				values: a
			},
			{
				name: "Lower",
				values: c(-1)
			}
		],
		cloud: {
			a: c(1),
			b: c(-1)
		}
	};
}
function v(e, t) {
	let n = 0, r = 0;
	return {
		pane: "price",
		lines: [{
			name: "VWAP",
			values: t.map((e) => (n += (e.h + e.l + e.c) / 3 * e.v, r += e.v, r ? n / r : null))
		}]
	};
}
function y(e, t, n, r) {
	let i = r ?? 14, a = d(t.length), o = 0, s = 0;
	return n.forEach((e, t) => {
		if (!t) return;
		let r = e - n[t - 1];
		t <= i ? (o += Math.max(r, 0) / i, s += Math.max(-r, 0) / i) : (o = (o * (i - 1) + Math.max(r, 0)) / i, s = (s * (i - 1) + Math.max(-r, 0)) / i), t >= i && (a[t] = s ? 100 - 100 / (1 + o / s) : 100);
	}), {
		pane: "own",
		range: [0, 100],
		guides: [30, 70],
		lines: [{
			name: `RSI ${i}`,
			values: a
		}]
	};
}
function b(e, t, n) {
	let r = p(n, 12), i = p(n, 26), a = r.map((e, t) => e === null || i[t] === null ? null : e - i[t]), o = a.findIndex((e) => e !== null), s = d(t.length);
	return p(a.slice(Math.max(o, 0)).map((e) => e ?? 0), 9).forEach((e, t) => s[t + Math.max(o, 0)] = e), {
		pane: "own",
		guides: [0],
		lines: [
			{
				name: "Histogram",
				style: "bars",
				values: a.map((e, t) => e === null || s[t] === null ? null : e - s[t])
			},
			{
				name: "MACD",
				values: a
			},
			{
				name: "Signal",
				values: s,
				color: 3
			}
		]
	};
}
function x(e, t, n, r) {
	let i = r ?? 14, a = t.map((e) => e.h), o = t.map((e) => e.l), s = n.map((e, t) => t < i - 1 ? null : (e - h(o, t, i)) / (m(a, t, i) - h(o, t, i) || 1) * 100);
	return {
		pane: "own",
		range: [0, 100],
		guides: [20, 80],
		lines: [{
			name: "%K",
			values: s
		}, {
			name: "%D",
			values: f(s.map((e) => e ?? 0), 3).map((e, t) => s[t] === null ? null : e),
			color: 3
		}]
	};
}
function S(e, t) {
	let n = t.map((e) => e.h), r = t.map((e) => e.l), i = (e) => t.map((t, i) => i < e - 1 ? null : (m(n, i, e) + h(r, i, e)) / 2), a = i(9), o = i(26), s = a.map((e, t) => e === null || o[t] === null ? null : (e + o[t]) / 2), c = i(52);
	return {
		pane: "price",
		lines: [{
			name: "Tenkan",
			values: a
		}, {
			name: "Kijun",
			values: o,
			color: 3
		}],
		cloud: {
			a: s,
			b: c
		}
	};
}
function C(e, t, n, r) {
	let i = Math.min(...t.map((e) => e.l)), a = Math.max(...t.map((e) => e.h)), o = r ?? 16, s = (a - i) / o || 1, c = Array(o).fill(0);
	for (let e of t) c[Math.min(o - 1, Math.floor(((e.h + e.l) / 2 - i) / s))] += e.v;
	return {
		pane: "price",
		lines: [],
		profile: c.map((e, t) => ({
			price: i + (t + .5) * s,
			volume: e
		}))
	};
}
function w(e, t) {
	let n = t.map((e) => e.c), r = e.period;
	if (e.type === "sma") return {
		pane: "price",
		lines: [{
			name: `SMA ${r ?? 20}`,
			values: f(n, r ?? 20)
		}]
	};
	if (e.type === "ema") return {
		pane: "price",
		lines: [{
			name: `EMA ${r ?? 20}`,
			values: p(n, r ?? 20)
		}]
	};
	if (e.type === "bollinger") return _(e, t, n, r);
	if (e.type === "vwap") return v(e, t);
	if (e.type === "rsi") return y(e, t, n, r);
	if (e.type === "macd") return b(e, t, n);
	if (e.type === "stochastic") return x(e, t, n, r);
	if (e.type === "atr") {
		let e = r ?? 14;
		return {
			pane: "own",
			lines: [{
				name: `ATR ${e}`,
				values: f(g(t), e)
			}]
		};
	}
	return e.type === "ichimoku" ? S(e, t) : e.type === "profile" ? C(e, t, n, r) : {
		pane: "own",
		lines: [{
			name: e.label ?? "Custom",
			values: e.compute?.(t) ?? d(t.length)
		}]
	};
}
export { n as a, r as c, l as i, s as l, p as n, u as o, f as r, c as s, w as t, i as u };
