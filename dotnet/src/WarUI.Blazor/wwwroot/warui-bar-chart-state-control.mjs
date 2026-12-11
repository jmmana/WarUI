import { a as e, c as t, d as n, f as r, i, l as a, o, r as s, u as c } from "./warui-bar-chart-state.mjs";
// packages/components/dist/components/bar-chart/bar-chart-state-control.js
var l = (e) => structuredClone(e), u = (e, t) => Object.fromEntries(Object.entries(e).filter(([e]) => t.includes(e))), d = class {
	host;
	last = {};
	initial = {};
	past = [];
	future = [];
	log = [];
	seq = 0;
	ready = !1;
	busy = !1;
	pending;
	saveTimer;
	urlTimer;
	off = [];
	controlled = /* @__PURE__ */ new Set();
	stamps = {};
	constructor(e) {
		this.host = e;
	}
	get options() {
		return this.host.stateOptions ?? {};
	}
	now() {
		return this.options.now?.() ?? Date.now();
	}
	storage() {
		let { persistStorage: e } = this.options;
		return e || {
			get: (e) => localStorage.getItem(e),
			set: (e, t) => localStorage.setItem(e, t),
			remove: (e) => localStorage.removeItem(e)
		};
	}
	url() {
		let e = this.options.urlSync;
		if (e) return {
			sync: e,
			adapter: e.adapter ?? {
				read: () => location.search,
				write: (e, t) => history[t === "push" ? "pushState" : "replaceState"](history.state, "", `${location.pathname}${e}${location.hash}`),
				subscribe: (e) => (addEventListener("popstate", e), () => removeEventListener("popstate", e))
			}
		};
	}
	async start() {
		let { defaultState: e, initialState: t, state: r, store: i } = this.options;
		await this.host.updateComplete, this.initial = l(this.host.getState());
		let o = {
			...e,
			...t,
			...r
		};
		await this.apply(o), this.initial = l(this.host.getState()), this.last = l(this.initial), this.watchControlled(), this.ready = !0;
		let s = this.url();
		if (s) {
			let e = () => n(s.adapter.read(), { prefix: s.sync.prefix });
			await this.set(e(), { source: "url" });
			let t = s.adapter.subscribe?.(() => void this.set({
				...this.initial,
				...e()
			}, { source: "url" }));
			t && this.off.push(t);
		}
		if (await this.restore(), i) {
			let e = this.options.linkSlices ?? a, t = (t) => void this.set(u(t, e), { source: "link" });
			t(i.getState()), this.off.push(i.subscribe(t));
		}
	}
	stop() {
		clearTimeout(this.saveTimer), clearTimeout(this.urlTimer);
		for (let e of this.off.splice(0)) e();
	}
	async restore() {
		let { persistKey: e, onRestore: t, onPersistError: n } = this.options;
		if (e) {
			this.host.toggleAttribute("data-restoring", !0);
			try {
				let n = await this.storage().get(e);
				if (n) {
					let e = s(n, {
						chartId: this.options.chartId,
						migrations: this.options.stateMigrations,
						strict: this.options.strictRestore,
						onMigrate: this.options.onMigrate
					});
					e.dropped.length && this.options.onStateSanitized?.(e);
					let r = JSON.parse(n);
					this.stamps = { ...r.stamps };
					let i = this.persisted(e.state).filter(([e]) => {
						let t = this.options.persistTtl?.[e], n = this.stamps[e];
						return !t || !n || this.now() - n <= t;
					}), a = Object.fromEntries(i);
					await this.set(a, { source: "storage" }), t?.(a);
				} else t?.(void 0);
			} catch (e) {
				n?.(e), this.host.emit("state-error", { error: String(e) });
			}
			this.host.toggleAttribute("data-restoring", !1);
		}
	}
	persisted(e) {
		let { persistInclude: t, persistExclude: n } = this.options;
		return Object.entries(e).filter(([e]) => t?.includes(e) !== !1 && !n?.includes(e));
	}
	save(e) {
		let { persistKey: n, persistDebounceMs: r = 150 } = this.options;
		if (!n) return;
		for (let t of e) this.stamps[t] = this.now();
		clearTimeout(this.saveTimer);
		let i = async () => {
			try {
				let e = t(Object.fromEntries(this.persisted(this.host.getState())), {
					v: this.options.version,
					chartId: this.options.chartId,
					savedAt: this.now()
				});
				await this.storage().set(n, JSON.stringify({
					...JSON.parse(e),
					stamps: this.stamps
				}));
			} catch (e) {
				this.options.onPersistError?.(e);
			}
		};
		this.saveTimer = setTimeout(() => void i(), r);
	}
	async clearPersisted() {
		clearTimeout(this.saveTimer), this.options.persistKey && await this.storage().remove(this.options.persistKey);
	}
	writeUrl() {
		let t = this.url();
		if (!t) return;
		let { prefix: n = "bc.", slices: r, encoding: a, maxLength: o = 2e3 } = t.sync;
		clearTimeout(this.urlTimer), this.urlTimer = setTimeout(() => {
			let s = new URLSearchParams(t.adapter.read());
			for (let e of [...s.keys()]) e.startsWith(n) && s.delete(e);
			let l = this.host.getState(), d = u(l, Object.keys(i(this.initial, l))), f = r ? u(d, r) : d, p = c(f, { prefix: n });
			if (a === "compact" || a === "auto" && p.toString().length > o) s.set(`${n}s`, e(f));
			else for (let [e, t] of p) s.append(e, t);
			let m = `?${s}`;
			t.adapter.write(m, t.sync.mode ?? "replace"), t.sync.onSync?.(m);
		}, t.sync.debounceMs ?? 150);
	}
	watchControlled() {
		this.controlled = new Set(Object.keys(this.options.state ?? {}));
	}
	async optionsChanged() {
		if (!this.ready) return;
		let e = this.options.state, t = new Set(Object.keys(e ?? {}));
		for (let e of a) {
			let n = this.controlled.has(e);
			if (n === t.has(e)) continue;
			let r = n ? "controlled to uncontrolled" : "uncontrolled to controlled", i = `war-bar-chart: "${e}" changed from ${r}`;
			this.options.devWarnings !== !1 && console.warn(i), this.host.emit("state-warning", {
				slice: e,
				direction: r,
				message: i
			});
		}
		this.watchControlled(), e && (await this.apply(e), this.last = l(this.host.getState()));
	}
	async apply(e) {
		let t = { ...e };
		for (let e of [
			"hidden",
			"selected",
			"drill"
		]) t[e] === null && (t[e] = []);
		this.busy = !0, await this.host.setState(t), await this.host.updateComplete, this.busy = !1;
	}
	async set(e, t = {}) {
		let n = r(e).state, i = {
			...this.host.getState(),
			...n
		};
		o(this.host.getState(), i) || (this.pending = {
			source: t.source ?? "api",
			id: t.correlationId
		}, this.options.state ? (this.commit(this.last, i), this.pending = void 0) : (await this.host.setState(n), await this.host.updateComplete, this.check()));
	}
	check() {
		if (!this.ready || this.busy) return;
		let e = this.host.getState();
		o(this.last, e) || (this.commit(this.last, l(e)), this.pending = void 0);
	}
	commit(e, t) {
		let n = this.pending?.source ?? "user", r = {
			previous: l(e),
			next: l(t),
			changed: Object.keys(i(e, t)),
			source: n,
			prevented: !1,
			reason: ""
		};
		if (this.options.onBeforeStateChange?.(r), r.prevented) {
			r.reason && this.host.say(r.reason), this.host.emit("state-blocked", {
				changed: r.changed,
				reason: r.reason
			}), this.apply(e);
			return;
		}
		let s = r.next, c = Object.keys(i(e, s));
		if (!c.length) {
			this.apply(e);
			return;
		}
		let d = {
			state: l(s),
			changed: c,
			events: c.map((e) => ({
				type: `${e}-change`,
				payload: s[e]
			})),
			meta: {
				source: n,
				seq: ++this.seq,
				timestamp: this.now(),
				correlationId: this.pending?.id
			}
		};
		this.options.onStateChange?.(d.state, c, d), this.host.emit("state-change", d), this.options.state ? this.apply(e) : (this.last = l(s), o(s, this.host.getState()) || this.apply(s), this.log.push(d), n !== "history" && n !== "replay" && (this.past.push(l(e)), this.past.splice(0, this.past.length - (this.options.historyLimit ?? 50)), this.future = []), this.options.onHistoryChange?.({
			canUndo: this.canUndo,
			canRedo: this.canRedo,
			size: this.past.length
		}), this.save(c), n !== "url" && this.writeUrl(), n !== "link" && this.options.store && this.options.store.setState(u(s, this.options.linkSlices ?? a)));
	}
	get canUndo() {
		return this.past.length > 0;
	}
	get canRedo() {
		return this.future.length > 0;
	}
	async undo() {
		let e = this.past.pop();
		return e ? (this.future.push(l(this.last)), await this.set(e, { source: "history" }), !0) : !1;
	}
	async redo() {
		let e = this.future.pop();
		return e ? (this.past.push(l(this.last)), await this.set(e, { source: "history" }), !0) : !1;
	}
	reset(e = a) {
		return this.set(u(this.initial, e), { source: "api" });
	}
	eventLog() {
		return l({
			start: this.initial,
			changes: this.log
		});
	}
	async replay(e, t = {}) {
		let { start: n, changes: r } = l(e), i = Math.min(r.length, t.stopAt ?? r.length);
		await this.set(n, { source: "replay" });
		for (let e = 0; e < i; e += 1) {
			let n = 400 / (t.speed ?? 1);
			Number.isFinite(n) && n > 0 && await new Promise((e) => setTimeout(e, n)), await this.set(r[e].state, { source: "replay" }), t.onProgress?.(e + 1, i);
		}
	}
};
export { d as StateController };
