import { l as e, t } from "./warui-candle-indicators.mjs";
// packages/components/dist/components/candlestick-chart/candle-worker-core.js
var n = (e) => e.type !== "custom" && !e.compute, r = /* @__PURE__ */ new Set([
	"sma",
	"ema",
	"bollinger"
]);
function i(e, t) {
	if (!e.length || t.length !== e.length && t.length !== e.length + 1) return !1;
	let n = e.length - 2;
	if (n >= 0) {
		let r = e[n], i = t[n];
		if (r.t !== i.t || r.o !== i.o || r.h !== i.h || r.l !== i.l || r.c !== i.c) return !1;
	}
	return e[e.length - 1].t === t[e.length - 1].t;
}
function a(e, t) {
	if (e === t) return !0;
	if (e.length !== t.length) return !1;
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = t[n];
		if (r.t !== i.t || r.o !== i.o || r.h !== i.h || r.l !== i.l || r.c !== i.c || r.v !== i.v) return !1;
	}
	return !0;
}
var o = (e, t, n) => {
	let r = 0;
	for (let i = t - n + 1; i <= t; i++) r += e[i].c;
	return r / n;
};
function s(e, t, n, a) {
	if (!r.has(e.type) || e.frame || !i(t, n)) return null;
	let s = n.length - 1, c = e.period ?? 20, l = (e) => {
		let t = e.slice(0, s);
		return t.length = n.length, t;
	}, u = a.lines.map((e) => ({
		...e,
		values: l(e.values)
	})), d = (e, t) => {
		u[e].values[s] = t;
	};
	if (e.type === "sma") d(0, s >= c - 1 ? o(n, s, c) : null);
	else if (e.type === "ema") {
		let e = 2 / (c + 1), t = s > 0 ? a.lines[0].values[s - 1] : null;
		s < c - 1 ? d(0, null) : t == null ? d(0, o(n, c - 1, c)) : d(0, n[s].c * e + t * (1 - e));
	} else if (s < c - 1) d(0, null), d(1, null), d(2, null);
	else {
		let t = o(n, s, c), r = 0;
		for (let e = s - c + 1; e <= s; e++) r += (n[e].c - t) ** 2;
		let i = Math.sqrt(r / c) * (e.deviations ?? 2);
		d(0, t + i), d(1, t), d(2, t - i);
	}
	let f = {
		...a,
		lines: u
	};
	return e.type === "bollinger" && (f.cloud = {
		a: u[0].values,
		b: u[2].values
	}), f;
}
// packages/components/dist/components/candlestick-chart/features/indicators.js
var c = /* @__PURE__ */ new Set([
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
			"/assets/candle-worker-BsKB7eKH.js",
			"" + import.meta.url
		), { type: "module" }));
	} catch {
		this.channel = void 0;
	}
	return this.channel?.addEventListener("message", (e) => d.call(this, e.data)), this.channel;
}
function u(e, t, n) {
	for (let r of this.jobs.values()) if (r.indicator === e && r.key === t && a(r.candles, n)) return !0;
	let r = l.call(this);
	if (!r) return !1;
	let i = ++this.jobIds;
	for (let [t, n] of this.jobs) n.indicator === e && this.jobs.delete(t);
	return this.jobs.set(i, {
		indicator: e,
		key: t,
		candles: n
	}), this.jobs.size === 1 && (this.jobTotal = 0, this.jobDone = 0), this.jobTotal++, r.postMessage({
		id: i,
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
function f(r) {
	let i = this.results.get(r);
	if (i) return i;
	let o = r.frame ? e(this.raw, {
		frame: r.frame,
		weekStart: this.weekStart,
		fiscalStart: this.fiscalStart
	}) : this.series, l = `${r.type}|${r.period}|${r.deviations}|${r.frame}`, d = this.settled.get(r);
	if (d?.key === l && a(d.candles, o)) return this.results.set(r, d.result), d.result;
	let f = this.incremental && d?.key === l ? s(r, d.candles, o, d.result) : null;
	if (f) i = f, this.stats.incremental++, this.stats.lastBars += 1;
	else if (this.worker && !r.frame && n(r) && u.call(this, r, l, o)) return {
		pane: c.has(r.type) ? "own" : "price",
		lines: []
	};
	else i = t(r, o), this.computed++, this.stats.full++;
	if (!r.frame && r.type !== "custom" && this.settled.set(r, {
		key: l,
		candles: o,
		result: i
	}), r.frame) {
		let e = (e) => {
			let t = -1;
			return o.forEach((n, r) => n.t <= e && (t = r)), t;
		}, t = (t) => this.series.map((n) => t[e(n.t)] ?? null);
		i = {
			...i,
			lines: i.lines.map((e) => ({
				...e,
				values: t(e.values)
			}))
		};
	}
	return this.results.set(r, i), i;
}
export { t as computeIndicator, f as indicator, d as jobFinished, l as openChannel, u as startJob };
