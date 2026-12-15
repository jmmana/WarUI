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
function _(e, t) {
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
	if (e.type === "bollinger") {
		let t = r ?? 20, i = f(n, t), a = n.map((e, r) => {
			if (r < t - 1) return null;
			let a = i[r];
			return Math.sqrt(n.slice(r - t + 1, r + 1).reduce((e, t) => e + (t - a) ** 2, 0) / t);
		}), o = e.deviations ?? 2, s = (e) => i.map((t, n) => t === null ? null : t + e * o * a[n]);
		return {
			pane: "price",
			lines: [
				{
					name: "Upper",
					values: s(1)
				},
				{
					name: "Middle",
					values: i
				},
				{
					name: "Lower",
					values: s(-1)
				}
			],
			cloud: {
				a: s(1),
				b: s(-1)
			}
		};
	}
	if (e.type === "vwap") {
		let e = 0, n = 0;
		return {
			pane: "price",
			lines: [{
				name: "VWAP",
				values: t.map((t) => (e += (t.h + t.l + t.c) / 3 * t.v, n += t.v, n ? e / n : null))
			}]
		};
	}
	if (e.type === "rsi") {
		let e = r ?? 14, i = d(t.length), a = 0, o = 0;
		return n.forEach((t, r) => {
			if (!r) return;
			let s = t - n[r - 1];
			r <= e ? (a += Math.max(s, 0) / e, o += Math.max(-s, 0) / e) : (a = (a * (e - 1) + Math.max(s, 0)) / e, o = (o * (e - 1) + Math.max(-s, 0)) / e), r >= e && (i[r] = o ? 100 - 100 / (1 + a / o) : 100);
		}), {
			pane: "own",
			range: [0, 100],
			guides: [30, 70],
			lines: [{
				name: `RSI ${e}`,
				values: i
			}]
		};
	}
	if (e.type === "macd") {
		let e = p(n, 12), r = p(n, 26), i = e.map((e, t) => e === null || r[t] === null ? null : e - r[t]), a = i.findIndex((e) => e !== null), o = d(t.length);
		return p(i.slice(Math.max(a, 0)).map((e) => e ?? 0), 9).forEach((e, t) => o[t + Math.max(a, 0)] = e), {
			pane: "own",
			guides: [0],
			lines: [
				{
					name: "Histogram",
					style: "bars",
					values: i.map((e, t) => e === null || o[t] === null ? null : e - o[t])
				},
				{
					name: "MACD",
					values: i
				},
				{
					name: "Signal",
					values: o,
					color: 3
				}
			]
		};
	}
	if (e.type === "stochastic") {
		let e = r ?? 14, i = t.map((e) => e.h), a = t.map((e) => e.l), o = n.map((t, n) => n < e - 1 ? null : (t - h(a, n, e)) / (m(i, n, e) - h(a, n, e) || 1) * 100);
		return {
			pane: "own",
			range: [0, 100],
			guides: [20, 80],
			lines: [{
				name: "%K",
				values: o
			}, {
				name: "%D",
				values: f(o.map((e) => e ?? 0), 3).map((e, t) => o[t] === null ? null : e),
				color: 3
			}]
		};
	}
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
	if (e.type === "ichimoku") {
		let e = t.map((e) => e.h), n = t.map((e) => e.l), r = (r) => t.map((t, i) => i < r - 1 ? null : (m(e, i, r) + h(n, i, r)) / 2), i = r(9), a = r(26), o = i.map((e, t) => e === null || a[t] === null ? null : (e + a[t]) / 2), s = r(52);
		return {
			pane: "price",
			lines: [{
				name: "Tenkan",
				values: i
			}, {
				name: "Kijun",
				values: a,
				color: 3
			}],
			cloud: {
				a: o,
				b: s
			}
		};
	}
	if (e.type === "profile") {
		let e = Math.min(...t.map((e) => e.l)), n = Math.max(...t.map((e) => e.h)), i = r ?? 16, a = (n - e) / i || 1, o = Array(i).fill(0);
		for (let n of t) o[Math.min(i - 1, Math.floor(((n.h + n.l) / 2 - e) / a))] += n.v;
		return {
			pane: "price",
			lines: [],
			profile: o.map((t, n) => ({
				price: e + (n + .5) * a,
				volume: t
			}))
		};
	}
	return {
		pane: "own",
		lines: [{
			name: e.label ?? "Custom",
			values: e.compute?.(t) ?? d(t.length)
		}]
	};
}
export { n as a, r as c, l as i, s as l, p as n, u as o, f as r, c as s, _ as t, i as u };
