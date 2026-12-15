// packages/components/dist/components/data-view/features/remote.js
var e = (e) => {
	try {
		return JSON.stringify(e, Object.keys(e).sort());
	} catch {
		return String(Object.keys(e));
	}
}, t = (e) => {
	let t = e && typeof e == "object" ? e : {}, n = typeof t.status == "number" ? t.status : void 0;
	return {
		message: typeof t.message == "string" ? t.message : String(e),
		...n === void 0 ? {} : { status: n },
		...typeof t.code == "string" ? { code: t.code } : {},
		cause: e,
		retryable: n === void 0 || n === 408 || n === 429 || n >= 500
	};
};
async function n(n, i, a, o = !1) {
	let s = this.cache ? e({
		...a,
		...this.remoteQuery()
	}) : void 0, c = this.cache?.store ?? this.localCache;
	if (s !== void 0 && !i && !o && typeof n == "function") {
		let e = c.get(s);
		if (e) {
			let t = this.cache?.ttl ?? 1e400, r = Date.now() - e.at < t;
			if (r || this.cache?.staleWhileRevalidate) return this.cancel(), this.accept(e.items, "cache"), this.onCacheHit?.({
				key: s,
				stale: !r
			}), this.emit("cache-hit", {
				key: s,
				stale: !r
			}), r ? void 0 : (await this.updateComplete, this.request(n, !0, a, !0));
			c.delete(s);
		}
	}
	let l = {
		controller: new AbortController(),
		previous: this.state === "loaded" || this.state === "refreshing" ? "loaded" : this.state === "empty" ? "empty" : "idle"
	}, u = l.controller.signal;
	this.runs.add(l), this.currentSignal = u, this.lastQuery = a, this.failure = void 0, this.announcement = "";
	let d = this.scrollTop, f = this.scrollLeft;
	this.setLoadState(i ? "refreshing" : "loading", "request");
	let p = Math.max(1, Math.floor(this.retryPolicy.maxAttempts) || 1);
	try {
		for (let e = 1; e <= p; e++) try {
			let e = await (typeof n == "function" ? n({
				signal: u,
				query: a
			}) : n);
			if (u.aborted || !this.isConnected) return;
			this.accept(e, "resolved"), s !== void 0 && (c.set(s, {
				items: e,
				at: Date.now()
			}), this.cacheKeys.includes(s) || this.cacheKeys.push(s)), await this.updateComplete, i && this.preserveScroll && (this.scrollTop = d, this.scrollLeft = f);
			return;
		} catch (i) {
			if (u.aborted || !this.isConnected) return;
			let a = t(i);
			this.onError?.(a), this.emit("error", a);
			let o = this.retryPolicy.shouldRetry?.(a) ?? a.retryable;
			if (e === p || !o || typeof n != "function") {
				this.fail(a);
				return;
			}
			let s = r.call(this, e, i);
			this.attempt = e + 1;
			let c = {
				attempt: this.attempt,
				delay: s,
				error: a
			};
			if (this.onRetry?.(c), this.emit("retry", c), this.requestUpdate(), await new Promise((e) => {
				let t = () => {
					clearTimeout(n), u.removeEventListener("abort", t), e();
				}, n = setTimeout(t, s);
				u.addEventListener("abort", t, { once: !0 }), u.aborted && t();
			}), u.aborted) return;
		}
	} finally {
		this.runs.delete(l), this.schedulePoll();
	}
}
function r(e, t) {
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
async function i(e, n) {
	let r = Array.isArray(e) ? e : [e], i = r.map((e, t) => this.key(e, this.rows.length + t));
	this.settle("add", i, "pending", void 0, { items: r }), this.optimistic && this.localAdd(r);
	try {
		let e = await Promise.all(r.map((e) => n(e))), t = [];
		if (e.forEach((e, n) => {
			let r = this.key(e, n);
			r !== i[n] && t.push([i[n], r]);
		}), this.optimistic) {
			for (let [n, r] of t) this.swapKey(n, e[i.indexOf(n)], r);
			this.localUpdate(e.filter((e, t) => i[t] === this.key(e, t)));
		} else this.localAdd(e);
		this.settle("add", i, "commit", void 0, { replaced: t });
	} catch (e) {
		this.optimistic && this.localRemove(i), this.settle("add", i, "rollback", t(e));
	}
}
async function a(e, n, r) {
	let i = Array.isArray(e) ? e : [e], a = i.map((e, t) => this.key(e, t));
	this.settle("update", a, "pending", void 0, { items: i }), this.optimistic && this.localUpdate(i, n);
	let o = Promise.all(a.map((e) => this.chains.get(e) ?? Promise.resolve(void 0))).then(() => Promise.all(i.map((e) => r(e)))), s = o.then(() => void 0, () => void 0);
	for (let e of a) this.chains.set(e, s);
	try {
		let e = await o;
		e.forEach((e, t) => this.baseline.set(a[t], e)), this.localUpdate(e.filter((e, t) => (this.pending.get(a[t]) ?? 0) <= 1), !0), this.settle("update", a, "commit");
	} catch (e) {
		if (this.settle("update", a, "rollback", t(e)), this.optimistic) for (let e of a) {
			let t = this.baseline.get(e);
			!this.pending.has(e) && t && this.keyed.has(e) && this.localUpdate(t, !0);
		}
	}
}
async function o(e, n) {
	let r = (Array.isArray(e) ? e : [e]).map((e) => typeof e == "object" ? this.key(e, this.rows.indexOf(e)) : e), i = r.map((e) => this.keyed.get(e)).filter(Boolean);
	this.settle("remove", r, "pending", void 0, { items: i }), this.optimistic && this.localRemove(r);
	try {
		await Promise.all(r.map((e) => n(e))), this.optimistic || this.localRemove(r), this.settle("remove", r, "commit");
	} catch (e) {
		this.optimistic && this.localAdd(i), this.settle("remove", r, "rollback", t(e));
	}
}
function s(e) {
	this.detachSource();
	let n = this.generation, r = !1;
	this.streamDone = !1, this.setLoadState("loading", "stream");
	let i = () => n === this.generation && this.isConnected && !r, a = {
		next: (e) => {
			i() && (this.streamMode === "snapshot" ? this.emissions = [e] : this.emissions.push(e), this.frame === void 0 && (this.frame = requestAnimationFrame(() => {
				this.frame = void 0, n === this.generation && this.flushStream();
			})));
		},
		error: (e) => {
			if (!i()) return;
			r = !0, this.emissions = [];
			let n = t(e);
			this.onStreamError?.(n), this.onError?.(n), this.fail(n);
		},
		complete: () => {
			i() && (r = !0, this.streamDone = !0, this.flushStream(), this.onStreamComplete?.());
		}
	};
	try {
		if ("subscribe" in e) {
			let t = e.subscribe(a), i = !1, o = () => {
				i || (i = !0, r = !0, typeof t == "function" ? t() : t.unsubscribe());
			};
			n !== this.generation || !this.isConnected ? o() : this.stopStream = o;
		} else {
			let t = e[Symbol.asyncIterator]();
			this.stopStream = () => {
				r = !0, t.return?.().catch(() => void 0);
			}, (async () => {
				try {
					for (; i();) {
						let e = await t.next();
						if (!i()) return;
						if (e.done) {
							a.complete();
							return;
						}
						a.next(e.value);
					}
				} catch (e) {
					a.error(e);
				}
			})();
		}
	} catch (e) {
		a.error(e);
	}
}
export { s as bindStream, i as remoteAdd, o as remoteRemove, a as remoteUpdate, n as request, r as retryDelay };
