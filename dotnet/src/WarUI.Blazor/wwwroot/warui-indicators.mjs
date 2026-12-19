import { l as e, t } from "./warui-candle-indicators.mjs";
// packages/components/dist/components/candlestick-chart/candle-incremental.js
var n = /* @__PURE__ */ new Set([
	"sma",
	"ema",
	"bollinger"
]);
function r(e, t) {
	if (!e.length || t.length !== e.length && t.length !== e.length + 1) return !1;
	let n = e.length - 2;
	if (n >= 0) {
		let r = e[n], i = t[n];
		if (r.t !== i.t || r.o !== i.o || r.h !== i.h || r.l !== i.l || r.c !== i.c) return !1;
	}
	return e[e.length - 1].t === t[e.length - 1].t;
}
function i(e, t) {
	if (e === t) return !0;
	if (e.length !== t.length) return !1;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = t[n];
		if (r.t !== i.t || r.o !== i.o || r.h !== i.h || r.l !== i.l || r.c !== i.c || r.v !== i.v) return !1;
	}
	return !0;
}
var a = (e, t, n) => {
	let r = 0;
	for (let i = t - n + 1; i <= t; i++) r += e[i].c;
	return r / n;
};
function o(e, t, i, o) {
	if (!n.has(e.type) || e.frame || !r(t, i)) return null;
	let s = i.length - 1, c = e.period ?? 20, l = (e) => {
		let t = e.slice(0, s);
		return t.length = i.length, t;
	}, u = o.lines.map((e) => ({
		...e,
		values: l(e.values)
	})), d = (e, t) => {
		u[e].values[s] = t;
	};
	if (e.type === "sma") d(0, s >= c - 1 ? a(i, s, c) : null);
	else if (e.type === "ema") {
		let e = 2 / (c + 1), t = s > 0 ? o.lines[0].values[s - 1] : null;
		s < c - 1 ? d(0, null) : t == null ? d(0, a(i, c - 1, c)) : d(0, i[s].c * e + t * (1 - e));
	} else if (s < c - 1) d(0, null), d(1, null), d(2, null);
	else {
		let t = a(i, s, c), n = 0;
		for (let e = s - c + 1; e <= s; e++) n += (i[e].c - t) ** 2;
		let r = Math.sqrt(n / c) * (e.deviations ?? 2);
		d(0, t + r), d(1, t), d(2, t - r);
	}
	let f = {
		...o,
		lines: u
	};
	return e.type === "bollinger" && (f.cloud = {
		a: u[0].values,
		b: u[2].values
	}), f;
}
// packages/components/dist/components/candlestick-chart/candle-worker-core.js
var s = (e) => e.type !== "custom" && !e.compute, c = /* @__PURE__ */ new Set([
	"rsi",
	"macd",
	"stochastic",
	"atr"
]);
function l() {
	if (this.channel) return this.channel;
	try {
		this.channel = this.workerFactory?.() ?? (typeof Worker > "u" ? void 0 : new Worker(new URL(
			/* @vite-ignore */
			"/assets/candle-worker-ImXH7snq.js",
			"" + import.meta.url
		), { type: "module" }));
	} catch {
		this.channel = void 0;
	}
	return this.channel?.addEventListener("message", (e) => d.call(this, e.data)), this.channel;
}
function u(e, t, n) {
	for (let r of this.jobs.values()) if (r.indicator === e && r.key === t && i(r.candles, n)) return !0;
	let r = l.call(this);
	if (!r) return !1;
	let a = ++this.jobIds;
	for (let [t, n] of this.jobs) n.indicator === e && this.jobs.delete(t);
	return this.jobs.set(a, {
		indicator: e,
		key: t,
		candles: n
	}), this.jobs.size === 1 && (this.jobTotal = 0, this.jobDone = 0), this.jobTotal++, r.postMessage({
		id: a,
		indicator: e,
		candles: n
	}), !0;
}
function d(e) {
	let t = this.jobs.get(e.id);
	t && (this.jobs.delete(e.id), this.jobDone++, "result" in e ? (this.settled.set(t.indicator, {
		key: t.key,
		candles: t.candles,
		result: e.result
	}), this.stats.worker++, this.computed++, this.requestUpdate()) : this.emit("data-error", { message: e.error }), this.emit("progress", {
		done: this.jobDone,
		total: this.jobTotal
	}));
}
function f(e, t, n) {
	let r = (e) => {
		let n = -1;
		return t.forEach((t, r) => t.t <= e && (n = r)), n;
	}, i = (t) => e.map((e) => t[r(e.t)] ?? null);
	return {
		...n,
		lines: n.lines.map((e) => ({
			...e,
			values: i(e.values)
		}))
	};
}
function p(n) {
	let r = this.results.get(n);
	if (r) return r;
	let a = n.frame ? e(this.raw, {
		frame: n.frame,
		weekStart: this.weekStart,
		fiscalStart: this.fiscalStart
	}) : this.series, l = `${n.type}|${n.period}|${n.deviations}|${n.frame}`, d = this.settled.get(n);
	if (d?.key === l && i(d.candles, a)) return this.results.set(n, d.result), d.result;
	let p = this.incremental && d?.key === l ? o(n, d.candles, a, d.result) : null;
	if (p) r = p, this.stats.incremental++, this.stats.lastBars += 1;
	else if (this.worker && !n.frame && s(n) && u.call(this, n, l, a)) return {
		pane: c.has(n.type) ? "own" : "price",
		lines: []
	};
	else r = t(n, a), this.computed++, this.stats.full++;
	return !n.frame && n.type !== "custom" && this.settled.set(n, {
		key: l,
		candles: a,
		result: r
	}), n.frame && (r = f(this.series, a, r)), this.results.set(n, r), r;
}
export { t as computeIndicator, p as indicator, d as jobFinished, l as openChannel, u as startJob };
