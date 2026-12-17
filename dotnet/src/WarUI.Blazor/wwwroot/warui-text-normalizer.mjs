import { t as e } from "./warui-dev.mjs";
// ../gemini-lote3/packages/core/dist/listbox/result-cache.js
var t = class {
	entries = /* @__PURE__ */ new Map();
	maxEntries;
	ttlMs;
	now;
	constructor(e = {}) {
		this.maxEntries = Math.max(1, e.maxEntries ?? 100), this.ttlMs = e.ttlMs ?? 0, this.now = e.now ?? Date.now;
	}
	get size() {
		return this.entries.size;
	}
	get(e) {
		let t = this.entries.get(e);
		if (t) {
			if (t.expires !== 0 && t.expires <= this.now()) this.entries.delete(e);
			else return this.entries.delete(e), this.entries.set(e, t), t.value;
		}
	}
	set(e, t) {
		for (this.entries.delete(e), this.entries.set(e, {
			value: t,
			expires: this.ttlMs > 0 ? this.now() + this.ttlMs : 0
		}); this.entries.size > this.maxEntries;) {
			let e = this.entries.keys().next();
			if (e.done) break;
			this.entries.delete(e.value);
		}
	}
	delete(e) {
		this.entries.delete(e);
	}
	clear() {
		this.entries.clear();
	}
}, n = class extends Error {
	constructor() {
		super("The network is unavailable."), this.name = "OfflineError";
	}
}, r = class extends Error {
	timeoutMs;
	constructor(e) {
		super(`The request timed out after ${e} ms.`), this.timeoutMs = e, this.name = "RequestTimeoutError";
	}
};
function i(e) {
	return typeof e == "object" && !!e && typeof e.subscribe == "function";
}
function a(e) {
	return typeof e == "object" && !!e && typeof e[Symbol.asyncIterator] == "function";
}
function o(e) {
	return typeof e == "object" && !!e && Array.isArray(e.items);
}
var s = class {
	options;
	store;
	listeners = /* @__PURE__ */ new Set();
	timer;
	controller;
	teardown;
	requestId = 0;
	lastQuery = "";
	composing = !1;
	currentState = "idle";
	currentResults = [];
	currentError;
	cursor;
	more = !1;
	totalCount;
	loadingMore = !1;
	lastPageError;
	streaming = !1;
	pageWarnings = [];
	pendingReason = "input";
	lastRunAt = -1e400;
	indicator = !1;
	indicatorTimer;
	inflightKey;
	lastAnnouncement = "";
	staleStore = new t({ maxEntries: 100 });
	revalidatingNow = !1;
	offlineFallbackNow = !1;
	lastComplete;
	latencyAverage;
	startedAt = 0;
	prefetching = /* @__PURE__ */ new Set();
	constructor(e) {
		this.options = e;
		let n = e.cache;
		if (n) {
			let e = n === !0 ? {} : n;
			this.store = e.store ?? new t(e);
		}
	}
	get state() {
		return this.currentState;
	}
	get results() {
		return this.currentResults;
	}
	get loading() {
		return this.currentState === "loading";
	}
	get error() {
		return this.currentError;
	}
	get message() {
		return this.currentState === "short" ? this.options.minLengthMessage ?? "" : "";
	}
	get hasMore() {
		return this.more;
	}
	get total() {
		return this.totalCount;
	}
	get loadingMoreItems() {
		return this.loadingMore;
	}
	get pageError() {
		return this.lastPageError;
	}
	get warnings() {
		return this.pageWarnings;
	}
	get partialLoading() {
		return this.streaming;
	}
	get revalidating() {
		return this.revalidatingNow;
	}
	get offlineFallback() {
		return this.offlineFallbackNow;
	}
	get effectiveDebounceMs() {
		let e = Math.max(0, this.options.debounceMs ?? 250), t = this.options.adaptiveDebounce;
		if (!t || this.latencyAverage === void 0) return e;
		let n = this.latencyAverage * (t.factor ?? .5);
		return Math.min(t.maxMs, Math.max(t.minMs, n));
	}
	prefetch(e) {
		let t = e.trim(), n = this.defaultKey(t);
		if (!this.store || this.store.get(n) || this.prefetching.has(n)) return;
		this.prefetching.add(n);
		let r = new AbortController(), i = this.context(t, r.signal, "focus");
		this.call(i).then((e) => {
			let t = this.toPage(e);
			t && this.store?.set(n, t);
		}, () => void 0).finally(() => this.prefetching.delete(n));
	}
	get showLoading() {
		return this.indicator;
	}
	get announcement() {
		return this.textFor(this.currentState);
	}
	flushPending() {
		return this.timer !== void 0 && (this.clearTimer(), this.lastRunAt = Date.now(), this.run(this.lastQuery, this.pendingReason, !1), !0);
	}
	subscribe(e) {
		return this.listeners.add(e), () => this.listeners.delete(e);
	}
	input(e, t = !1) {
		this.composing = t, t || this.schedule(e, "input", !1);
	}
	focus() {
		this.options.fetchOnFocus && this.schedule(this.lastQuery, "focus", !0);
	}
	setParams(e) {
		JSON.stringify(e) !== JSON.stringify(this.options.params) && (this.options = {
			...this.options,
			params: e
		}, this.lastComplete = void 0, this.currentState !== "idle" && this.run(this.lastQuery, "retry", !1));
	}
	retry() {
		this.clearTimer(), this.run(this.lastQuery, "retry", !0);
	}
	loadMore() {
		if (!this.more || this.loadingMore || this.currentState === "loading") return;
		this.loadingMore = !0, this.lastPageError = void 0, this.notify();
		let e = this.lastQuery.trim(), t = new AbortController();
		this.controller = t;
		let n = ++this.requestId, r = this.context(e, t.signal, "loadMore");
		this.call(r).then((e) => {
			if (n !== this.requestId) return;
			let t = this.toPage(e);
			this.loadingMore = !1, t ? (this.currentResults = this.appendUnique(t.items), this.applyPaging(t)) : this.lastPageError = /* @__PURE__ */ TypeError("A paged dataSource must resolve to an array or a page."), this.notify();
		}, (r) => {
			n !== this.requestId || t.signal.aborted || (this.loadingMore = !1, this.lastPageError = r, this.options.onRequestError?.({
				query: e,
				error: r
			}), this.notify());
		});
	}
	clearCache() {
		this.store?.clear();
	}
	invalidate() {
		this.clearCache();
	}
	refresh() {
		this.clearTimer(), this.run(this.lastQuery, "retry", !0);
	}
	setDataSource(e) {
		this.stop(), this.options = {
			...this.options,
			dataSource: e
		}, this.currentState !== "idle" && this.run(this.lastQuery, "retry", !0);
	}
	cancel() {
		this.clearTimer(), this.stop(), this.requestId++, this.setState("idle");
	}
	dispose() {
		this.cancel(), this.stopIndicator(), this.listeners.clear();
	}
	context(e, t, n) {
		let r = {
			query: e,
			signal: t,
			reason: n,
			offset: n === "loadMore" ? this.currentResults.length : 0
		};
		return n === "loadMore" && this.cursor !== void 0 && (r.cursor = this.cursor), this.options.pageSize !== void 0 && (r.pageSize = this.options.pageSize), this.options.params !== void 0 && (r.params = this.options.params), r;
	}
	async call(e) {
		let t = this.options.retry, n = 1 + Math.max(0, Math.floor(t?.attempts ?? 0));
		for (let r = 1;; r++) try {
			return await this.attempt(e);
		} catch (i) {
			if (e.signal.aborted || r >= n || t?.shouldRetry?.(i, r) === !1) throw i;
			let a = Math.min(t?.maxMs ?? 5e3, (t?.baseMs ?? 200) * (t?.factor ?? 2) ** (r - 1));
			if (this.options.onRetryAttempt?.({
				query: e.query,
				attempt: r,
				delayMs: a,
				error: i
			}), await this.pause(a, e.signal), e.signal.aborted) throw i;
		}
	}
	pause(e, t) {
		return new Promise((n) => {
			let r = () => {
				clearTimeout(i), t.removeEventListener("abort", r), n();
			}, i = setTimeout(r, e);
			t.addEventListener("abort", r, { once: !0 });
		});
	}
	async attempt(e) {
		let { dataSource: t, timeoutMs: n } = this.options, i = new AbortController(), a = () => i.abort();
		e.signal.addEventListener("abort", a, { once: !0 });
		let o;
		try {
			let a = (async () => typeof t == "function" ? t({
				...e,
				signal: i.signal
			}) : t)();
			if (!n || n <= 0) return await a;
			a.catch(() => void 0);
			let s = new Promise((e, t) => {
				o = setTimeout(() => {
					i.abort(), t(new r(n));
				}, n);
			});
			return await Promise.race([a, s]);
		} finally {
			clearTimeout(o), e.signal.removeEventListener("abort", a);
		}
	}
	schedule(e, t, n) {
		this.lastQuery = e;
		let r = e.trim();
		if (this.options.inputRateMode !== "throttle" && this.clearTimer(), r.length < (this.options.minLength ?? 0)) {
			this.clearTimer(), this.stop(), this.requestId++, this.currentResults = [], this.currentError = void 0, this.resetPaging(), this.setState("short");
			return;
		}
		let i = this.effectiveDebounceMs;
		this.pendingReason = t, n || i <= 0 ? (this.lastRunAt = Date.now(), this.run(e, t, !1)) : this.options.inputRateMode === "throttle" ? this.throttle(e, t, i) : this.startTimer(e, t, i);
	}
	startTimer(e, t, n) {
		this.options.onQueryScheduled?.({
			query: e.trim(),
			scheduledAt: Date.now() + n
		}), this.timer = setTimeout(() => {
			this.timer = void 0, this.composing || (this.lastRunAt = Date.now(), this.run(this.lastQuery, t, !1));
		}, n);
	}
	throttle(e, t, n) {
		let r = Date.now() - this.lastRunAt;
		if (this.timer === void 0) {
			if (r >= n) {
				if (this.options.throttleLeading !== !1) {
					this.lastRunAt = Date.now(), this.run(e, t, !1);
					return;
				}
				this.options.throttleTrailing !== !1 && this.startTimer(e, t, n);
			} else this.options.throttleTrailing !== !1 && this.startTimer(e, t, n - r);
		}
	}
	run(e, t, r) {
		let o = e.trim(), s = this.context(o, new AbortController().signal, t), c = this.options.cacheKey ? this.options.cacheKey(o, s) : this.defaultKey(o);
		if (!r && this.options.dedupe !== !1 && this.inflightKey === c && (this.currentState === "loading" || this.revalidatingNow) && this.controller) return;
		this.stop();
		let l = new AbortController();
		this.controller = l;
		let u = ++this.requestId, d = this.context(o, l.signal, t);
		this.inflightKey = c, this.offlineFallbackNow = !1, this.startedAt = Date.now();
		let f = this.lastComplete;
		if (!r && this.options.refine && f && o !== "" && o.toLowerCase().startsWith(f.query.toLowerCase()) && o.length > f.query.length) {
			this.inflightKey = void 0, this.resetPaging(), this.replaceResults(this.options.refine(f.items, o)), this.currentError = void 0, this.setState(this.currentResults.length > 0 ? "ready" : "empty");
			return;
		}
		if (this.resetPaging(), this.store && !r) {
			let e = this.store.get(c);
			if (e) {
				this.offlineFallbackNow = this.isOffline(), this.replaceResults(e.items), this.applyPaging(e), this.currentError = void 0, this.setState(e.items.length > 0 ? "ready" : "empty");
				return;
			}
		}
		if (this.currentError = void 0, this.isOffline()) {
			this.inflightKey = void 0;
			let e = this.store?.get(c) ?? this.staleStore.get(c);
			e ? (this.offlineFallbackNow = !0, this.replaceResults(e.items), this.applyPaging(e), this.setState(e.items.length > 0 ? "ready" : "empty")) : this.fail(u, o, new n());
			return;
		}
		let p = this.options.staleWhileRevalidate ? this.staleStore.get(c) : void 0;
		p ? (this.revalidatingNow = !0, this.replaceResults(p.items), this.applyPaging(p), this.setState(p.items.length > 0 ? "ready" : "empty")) : this.setState("loading"), this.options.onRequestStart?.({ query: o }), this.call(d).then((e) => {
			if (u === this.requestId) {
				if (i(e)) this.subscribeTo(e, u, o);
				else if (a(e)) this.stream(e, u, o);
				else {
					let t = this.toPage(e);
					if (!t) {
						this.fail(u, o, /* @__PURE__ */ TypeError("dataSource must resolve to an array or a page."));
						return;
					}
					this.inflightKey = void 0, this.revalidatingNow = !1, this.store?.set(c, t), this.staleStore.set(c, t), this.recordLatency(), this.lastComplete = t.nextCursor ? void 0 : {
						query: o,
						items: t.items
					}, this.options.onRequestEnd?.({
						query: o,
						ok: !0
					}), this.replaceResults(t.items), this.applyPaging(t), this.currentError = void 0, this.setState(t.items.length > 0 ? "ready" : "empty");
				}
			}
		}, (e) => {
			u !== this.requestId || l.signal.aborted || this.fail(u, o, e);
		});
	}
	appendUnique(e) {
		let t = this.options.dedupeKey;
		if (!t) return [...this.currentResults, ...e];
		let n = new Set(this.currentResults.map(t));
		return [...this.currentResults, ...e.filter((e) => !n.has(t(e)))];
	}
	toPage(e) {
		if (Array.isArray(e)) return { items: e };
		if (o(e)) return e;
	}
	applyPaging(e) {
		this.cursor = e.nextCursor === null || e.nextCursor === void 0 ? void 0 : e.nextCursor, this.more = this.cursor !== void 0, this.totalCount = e.total, this.pageWarnings = e.warnings ?? [];
	}
	replaceResults(e) {
		let t = this.currentResults;
		this.currentResults = e, t === e || t.length === e.length && t.every((t, n) => Object.is(t, e[n])) || this.options.onDataChange?.(e);
	}
	resetPaging() {
		this.cursor = void 0, this.more = !1, this.totalCount = void 0, this.loadingMore = !1, this.lastPageError = void 0, this.streaming = !1, this.pageWarnings = [];
	}
	subscribeTo(e, t, n) {
		this.streaming = !0;
		let r = !1, i = {}, a = () => {
			if (r) return;
			r = !0;
			let { handle: e } = i;
			typeof e == "function" ? e() : e?.unsubscribe();
		};
		if (this.teardown = a, i.handle = e.subscribe({
			next: (e) => {
				if (t !== this.requestId) return a();
				let r = this.toPage(e);
				if (!r) return this.fail(t, n, /* @__PURE__ */ TypeError("A subscribable must emit arrays or pages.")), a();
				this.currentResults = r.items, this.applyPaging(r), this.setState(r.items.length > 0 ? "ready" : "empty");
			},
			error: (e) => {
				t === this.requestId && (this.streaming = !1, this.fail(t, n, e), a());
			},
			complete: () => {
				t === this.requestId && (this.streaming = !1, this.options.onRequestEnd?.({
					query: n,
					ok: !0
				}), this.currentState === "loading" ? this.setState("empty") : this.notify(), this.options.onSourceComplete?.());
			}
		}), r) {
			let { handle: e } = i;
			typeof e == "function" ? e() : e?.unsubscribe();
		}
	}
	async stream(e, t, n) {
		let r = e[Symbol.asyncIterator](), i = !1, a = () => {
			i || (i = !0, Promise.resolve(r.return?.()).catch(() => void 0));
		};
		this.teardown = a, this.streaming = !0, this.currentResults = [];
		let o = this.options.streamMode === "replace";
		try {
			for (;;) {
				let e = await r.next();
				if (t !== this.requestId) return a();
				if (e.done) break;
				let n = e.value;
				this.currentResults = o ? n : [...this.currentResults, ...n], this.options.onBatchReceived?.({
					batch: n,
					count: this.currentResults.length
				}), this.setState(this.currentResults.length > 0 ? "ready" : "loading");
			}
			i = !0, this.streaming = !1, this.options.onRequestEnd?.({
				query: n,
				ok: !0
			}), this.setState(this.currentResults.length > 0 ? "ready" : "empty"), this.options.onSourceComplete?.();
		} catch (e) {
			if (t !== this.requestId) return;
			this.streaming = !1, this.fail(t, n, e);
		}
	}
	fail(e, t, n) {
		e === this.requestId && (this.inflightKey = void 0, this.revalidatingNow = !1, this.currentError = n, this.options.onRequestEnd?.({
			query: t,
			ok: !1
		}), this.options.onRequestError?.({
			query: t,
			error: n
		}), this.setState("error"));
	}
	stop() {
		this.controller?.abort(), this.controller = void 0, this.inflightKey = void 0, this.revalidatingNow = !1;
		let e = this.teardown;
		this.teardown = void 0, e?.(), this.streaming = !1;
	}
	defaultKey(e) {
		let t = e.toLowerCase();
		return this.options.params === void 0 ? t : `${t}\u0000${JSON.stringify(this.options.params)}`;
	}
	isOffline() {
		return this.options.isOffline ? this.options.isOffline() : globalThis.navigator?.onLine === !1;
	}
	recordLatency() {
		let e = Date.now() - this.startedAt;
		this.latencyAverage = this.latencyAverage === void 0 ? e : (this.latencyAverage + e) / 2;
	}
	clearTimer() {
		this.timer !== void 0 && clearTimeout(this.timer), this.timer = void 0;
	}
	setState(e) {
		let t = this.currentState;
		this.currentState = e, e === "loading" && t !== "loading" ? (this.startIndicator(), this.options.onLoadingChange?.(!0)) : e !== "loading" && t === "loading" && (this.stopIndicator(), this.options.onLoadingChange?.(!1)), this.notify(), e !== t && e !== "loading" && this.announce(e);
	}
	startIndicator() {
		let e = this.options.loadingDelayMs, t = typeof e == "number" && Number.isFinite(e) ? e : 0;
		this.indicator = !1, t <= 0 ? (this.indicator = !0, this.announce("loading")) : this.indicatorTimer = setTimeout(() => {
			this.indicatorTimer = void 0, this.indicator = !0, this.announce("loading"), this.notify();
		}, t);
	}
	stopIndicator() {
		this.indicatorTimer !== void 0 && clearTimeout(this.indicatorTimer), this.indicatorTimer = void 0, this.indicator = !1;
	}
	textFor(e) {
		let t = this.options.messages;
		switch (e) {
			case "loading": return t?.loading ?? "Loading…";
			case "empty": return t?.empty ?? "No results";
			case "error": return t?.error ?? "Results could not be loaded";
			case "short": return this.options.minLengthMessage ?? "";
			case "ready": {
				let e = this.currentResults.length;
				return t?.results ? t.results(e) : `${e} ${e === 1 ? "result" : "results"} available`;
			}
			default: return "";
		}
	}
	announce(e) {
		let t = this.textFor(e);
		t !== "" && t !== this.lastAnnouncement && (this.lastAnnouncement = t, this.options.onAnnounce?.(t));
	}
	notify() {
		for (let e of this.listeners) e();
	}
}, c = /^\p{White_Space}$/u, l = /^\p{M}$/u;
function u(e) {
	return e === 12288 || e >= 65281 && e <= 65374 || e >= 65377 && e <= 65439;
}
function d(e) {
	return e === 65438 || e === 65439;
}
function f(t, n) {
	let r = globalThis.document?.documentElement?.lang, i = t ?? (r || "en");
	try {
		return Intl.getCanonicalLocales(i)[0] ?? "en";
	} catch {
		return e() && (n ?? ((e) => console.warn(`[warui] ${e}`)))(`Invalid locale "${i}"; falling back to "en".`), "en";
	}
}
function p(e) {
	return e ? typeof e == "function" ? [e] : e : [];
}
function m(e, t) {
	return t.reduce((e, t) => t(e), e);
}
function h(e, t, n) {
	let r = e;
	return t.ignoreWidth && Array.from(r, (e) => e.codePointAt(0) ?? 0).every((e) => u(e) || l.test(String.fromCodePoint(e))) && (r = r.normalize("NFKC")), r = t.ignoreDiacritics ? r.normalize("NFD").replace(/\p{M}+/gu, "") : r.normalize("NFC"), t.caseSensitive || (r = r.toLocaleUpperCase(n).toLocaleLowerCase(n)), r;
}
function g(e, t = {}, n = "en") {
	let r = p(t.normalizer), i = t.normalizerPosition === "before", a = e, o = !0;
	i && r.length > 0 && (a = m(e, r), o = a.length === e.length);
	let s = [], u = 0;
	for (let e of a) {
		let t = e.codePointAt(0) ?? 0, n = s[s.length - 1];
		n && (l.test(e) || d(t)) ? (n.value += e, n.end = u + e.length) : s.push({
			value: e,
			start: u,
			end: u + e.length
		}), u += e.length;
	}
	let f = t.collapseWhitespace !== !1, g = "", _ = [], v = [];
	for (let e of s) {
		if (c.test(e.value)) {
			if (f && g.endsWith(" ") && v.length > 0) {
				v[v.length - 1] = e.end;
				continue;
			}
			g += " ", _.push(e.start), v.push(e.end);
			continue;
		}
		let r = h(e.value, t, n);
		for (let t = 0; t < r.length; t++) _.push(e.start), v.push(e.end);
		g += r;
	}
	if (t.trim !== !1) {
		let e = 0;
		for (; e < g.length && g[e] === " ";) e++;
		let t = g.length;
		for (; t > e && g[t - 1] === " ";) t--;
		g = g.slice(e, t), _.splice(t), v.splice(t), _.splice(0, e), v.splice(0, e);
	}
	if (!i && r.length > 0) {
		let e = m(g, r);
		e.length !== g.length && (o = !1), g = e;
	}
	return o ? {
		text: g,
		starts: _,
		ends: v,
		exact: o
	} : {
		text: g,
		starts: [],
		ends: [],
		exact: !1
	};
}
function _(e, t, n) {
	if (!e.exact || n <= t) return;
	let r = e.starts[t], i = e.ends[n - 1];
	return r === void 0 || i === void 0 ? void 0 : [r, i];
}
function v(e) {
	let t = Intl.Segmenter;
	if (!t) return Array.from(e).length;
	let n = 0;
	for (let r of new t(void 0, { granularity: "grapheme" }).segment(e)) n++;
	return n;
}
export { s as a, f as i, _ as n, t as o, g as r, v as t };
