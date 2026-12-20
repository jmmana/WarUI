// packages/components/dist/components/text-box/text-box-emit.js
var e = class {
	sendDebounced;
	sendThrottled;
	debounceTimer;
	throttleTimer;
	debounced;
	throttled;
	lastDebounced;
	lastThrottled = 0;
	constructor(e, t) {
		this.sendDebounced = e, this.sendThrottled = t;
	}
	get pending() {
		return this.debounced !== void 0 || this.throttled !== void 0;
	}
	push(e, t, n, r) {
		if (t > 0 && (this.debounced = e, clearTimeout(this.debounceTimer), this.debounceTimer = setTimeout(() => this.flushDebounced(), t)), !(n > 0)) return;
		let i = this.lastThrottled + n - Date.now();
		i <= 0 && this.throttleTimer === void 0 ? (this.lastThrottled = Date.now(), this.sendThrottled(e)) : r && (this.throttled = e, this.throttleTimer ??= setTimeout(() => this.flushThrottled(), i));
	}
	flushDebounced() {
		clearTimeout(this.debounceTimer);
		let e = this.debounced;
		this.debounced = void 0, e !== void 0 && e !== this.lastDebounced && (this.lastDebounced = e, this.sendDebounced(e));
	}
	flushThrottled() {
		clearTimeout(this.throttleTimer), this.throttleTimer = void 0;
		let e = this.throttled;
		this.throttled = void 0, e !== void 0 && (this.lastThrottled = Date.now(), this.sendThrottled(e));
	}
	flush() {
		this.flushDebounced(), this.flushThrottled();
	}
	cancel() {
		clearTimeout(this.debounceTimer), clearTimeout(this.throttleTimer), this.throttleTimer = void 0, this.debounced = void 0, this.throttled = void 0;
	}
}, t = /* @__PURE__ */ new WeakMap();
function n(n) {
	let r = t.get(n);
	if (!r) {
		let i = n;
		r = new e((e) => i.emit("debounced-value-change", { value: e }), (e) => i.emit("throttled-value-change", { value: e })), t.set(n, r);
	}
	return r;
}
function r(e, t) {
	let r = e;
	e.testMode ? (e.debounceMs && r.emit("debounced-value-change", { value: t }), e.throttleMs && r.emit("throttled-value-change", { value: t })) : n(e).push(t, e.debounceMs, e.throttleMs, !e.noThrottleTrailing);
}
function i(e) {
	return t.get(e)?.pending ?? !1;
}
function a(e) {
	t.get(e)?.flush();
}
function o(e) {
	t.get(e)?.cancel();
}
export { o as cancel, a as flush, i as pending, r as push };
