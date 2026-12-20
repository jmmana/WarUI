import { t as e } from "./warui-errors.mjs";
// packages/components/dist/components/data-view/remote-request.js
var t = (e) => {
	try {
		return JSON.stringify(e, Object.keys(e).sort());
	} catch {
		return String(Object.keys(e));
	}
};
function n(e, t, n) {
	let r = n.get(t);
	if (!r) return;
	let i = e.cache?.ttl ?? 1e400, a = Date.now() - r.at < i;
	if (a || e.cache?.staleWhileRevalidate) return e.cancel(), e.accept(r.items, "cache"), e.onCacheHit?.({
		key: t,
		stale: !a
	}), e.emit("cache-hit", {
		key: t,
		stale: !a
	}), a ? "fresh" : "stale";
	n.delete(t);
}
function r(e) {
	return {
		controller: new AbortController(),
		previous: e.state === "loaded" || e.state === "refreshing" ? "loaded" : e.state === "empty" ? "empty" : "idle"
	};
}
function i(e, t) {
	return new Promise((n) => {
		let r = () => {
			clearTimeout(i), e.removeEventListener("abort", r), n();
		}, i = setTimeout(r, t);
		e.addEventListener("abort", r, { once: !0 }), e.aborted && r();
	});
}
function a(e, t, n, r) {
	e.accept(r, "resolved"), n !== void 0 && (t.set(n, {
		items: r,
		at: Date.now()
	}), e.cacheKeys.includes(n) || e.cacheKeys.push(n));
}
function o(t, n, r, i, a) {
	let o = e(n);
	t.onError?.(o), t.emit("error", o);
	let s = t.retryPolicy.shouldRetry?.(o) ?? o.retryable;
	if (r === i || !s || !a) {
		t.fail(o);
		return;
	}
	let c = l.call(t, r, n);
	t.attempt = r + 1;
	let u = {
		attempt: t.attempt,
		delay: c,
		error: o
	};
	return t.onRetry?.(u), t.emit("retry", u), t.requestUpdate(), c;
}
function s(e, t, n, r) {
	e.runs.add(t), e.currentSignal = t.controller.signal, e.lastQuery = n, e.failure = void 0, e.announcement = "";
	let { scrollTop: i, scrollLeft: a } = e;
	return e.setLoadState(r ? "refreshing" : "loading", "request"), {
		scrollTop: i,
		scrollLeft: a
	};
}
async function c(e, c, l, u = !1) {
	let d = this.cache ? t({
		...l,
		...this.remoteQuery()
	}) : void 0, f = this.cache?.store ?? this.localCache, p = d !== void 0 && !c && !u && typeof e == "function" ? n(this, d, f) : void 0;
	if (p === "fresh") return;
	if (p === "stale") return await this.updateComplete, this.request(e, !0, l, !0);
	let m = r(this), h = m.controller.signal, { scrollTop: g, scrollLeft: _ } = s(this, m, l, c), v = Math.max(1, Math.floor(this.retryPolicy.maxAttempts) || 1);
	try {
		for (let t = 1; t <= v; t++) try {
			let t = await (typeof e == "function" ? e({
				signal: h,
				query: l
			}) : e);
			if (h.aborted || !this.isConnected) return;
			a(this, f, d, t), await this.updateComplete, c && this.preserveScroll && (this.scrollTop = g, this.scrollLeft = _);
			return;
		} catch (n) {
			if (h.aborted || !this.isConnected) return;
			let r = o(this, n, t, v, typeof e == "function");
			if (r === void 0 || (await i(h, r), h.aborted)) return;
		}
	} finally {
		this.runs.delete(m), this.schedulePoll();
	}
}
function l(e, t) {
	let n = this.retryPolicy, r = Math.max(0, n.baseDelay ?? 1e3), i = n.backoff === "none" ? 0 : r * (n.backoff === "exponential" ? 2 ** (e - 1) : 1), a = n.jitter === !0 ? .2 : Math.min(1, Math.max(0, n.jitter || 0));
	if (i *= 1 + (Math.random() * 2 - 1) * a, t && typeof t == "object" && "headers" in t && t.headers instanceof Headers) {
		let e = t.headers.get("Retry-After");
		if (e) {
			let t = Number.isFinite(Number(e)) ? Number(e) * 1e3 : Date.parse(e) - Date.now();
			Number.isFinite(t) && (i = Math.max(i, t));
		}
	}
	return Math.round(i);
}
// packages/components/dist/components/data-view/remote-mutations.js
async function u(t, n) {
	let r = Array.isArray(t) ? t : [t], i = r.map((e, t) => this.key(e, this.rows.length + t));
	this.settle("add", i, "pending", void 0, { items: r }), this.optimistic && this.localAdd(r);
	try {
		let e = await Promise.all(r.map((e) => n(e))), t = [];
		if (e.forEach((e, n) => {
			let r = this.key(e, n), a = i[n];
			a !== void 0 && r !== a && t.push([a, r]);
		}), this.optimistic) {
			for (let [n, r] of t) this.swapKey(n, e[i.indexOf(n)], r);
			this.localUpdate(e.filter((e, t) => i[t] === this.key(e, t)));
		} else this.localAdd(e);
		this.settle("add", i, "commit", void 0, { replaced: t });
	} catch (t) {
		this.optimistic && this.localRemove(i), this.settle("add", i, "rollback", e(t));
	}
}
async function d(t, n, r) {
	let i = Array.isArray(t) ? t : [t], a = i.map((e, t) => this.key(e, t));
	this.settle("update", a, "pending", void 0, { items: i }), this.optimistic && this.localUpdate(i, n);
	let o = Promise.all(a.map((e) => this.chains.get(e) ?? Promise.resolve(void 0))).then(() => Promise.all(i.map((e) => r(e)))), s = o.then(() => void 0, () => void 0);
	for (let e of a) this.chains.set(e, s);
	try {
		let e = await o;
		e.forEach((e, t) => {
			let n = a[t];
			n !== void 0 && this.baseline.set(n, e);
		}), this.localUpdate(e.filter((e, t) => (this.pending.get(a[t]) ?? 0) <= 1), !0), this.settle("update", a, "commit");
	} catch (t) {
		if (this.settle("update", a, "rollback", e(t)), this.optimistic) for (let e of a) {
			let t = this.baseline.get(e);
			!this.pending.has(e) && t && this.keyed.has(e) && this.localUpdate(t, !0);
		}
	}
}
async function f(t, n) {
	let r = (Array.isArray(t) ? t : [t]).map((e) => typeof e == "object" ? this.key(e, this.rows.indexOf(e)) : e), i = r.map((e) => this.keyed.get(e)).filter(Boolean);
	this.settle("remove", r, "pending", void 0, { items: i }), this.optimistic && this.localRemove(r);
	try {
		await Promise.all(r.map((e) => n(e))), this.optimistic || this.localRemove(r), this.settle("remove", r, "commit");
	} catch (t) {
		this.optimistic && this.localAdd(i), this.settle("remove", r, "rollback", e(t));
	}
}
function p(e, t, n) {
	let r = () => t === e.generation && e.isConnected && !n.ended;
	return {
		next: (n) => {
			r() && (e.streamMode === "snapshot" ? e.emissions = [n] : e.emissions.push(n), e.frame === void 0 && (e.frame = requestAnimationFrame(() => {
				e.frame = void 0, t === e.generation && e.flushStream();
			})));
		},
		error: (t) => {
			r() && (n.ended = !0, g.call(e, t));
		},
		complete: () => {
			r() && (n.ended = !0, e.streamDone = !0, e.flushStream(), e.onStreamComplete?.());
		}
	};
}
function m(e, t, n, r, i) {
	let a = t.subscribe(n), o = !1, s = () => {
		o || (o = !0, i.ended = !0, typeof a == "function" ? a() : a.unsubscribe());
	};
	r !== e.generation || !e.isConnected ? s() : e.stopStream = s;
}
function h(e) {
	this.detachSource();
	let t = this.generation, n = { ended: !1 };
	this.streamDone = !1, this.setLoadState("loading", "stream");
	let r = p(this, t, n), i = () => t === this.generation && this.isConnected && !n.ended;
	try {
		if ("subscribe" in e) m(this, e, r, t, n);
		else {
			let t = e[Symbol.asyncIterator]();
			this.stopStream = () => {
				n.ended = !0, t.return?.().catch(() => void 0);
			}, _(i, t, r);
		}
	} catch (e) {
		r.error(e);
	}
}
function g(t) {
	this.emissions = [];
	let n = e(t);
	this.onStreamError?.(n), this.onError?.(n), this.fail(n);
}
function _(e, t, n) {
	(async () => {
		try {
			for (; e();) {
				let r = await t.next();
				if (!e()) return;
				if (r.done) {
					n.complete();
					return;
				}
				n.next(r.value);
			}
		} catch (e) {
			n.error(e);
		}
	})();
}
export { h as bindStream, u as remoteAdd, f as remoteRemove, d as remoteUpdate, c as request, l as retryDelay };
