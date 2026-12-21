import { a as e, c as t, d as n, f as r, i, l as a, o, r as s, u as c } from "./warui-bar-chart-state.mjs";
// packages/components/dist/components/bar-chart/bar-chart-state-copy.js
var l = (e) => structuredClone(e), u = (e, t) => Object.fromEntries(Object.entries(e).filter(([e]) => t.includes(e)));
// packages/components/dist/components/bar-chart/bar-chart-state-persist.js
function d(e) {
	let { persistStorage: t } = e.options;
	return t || {
		get: (e) => localStorage.getItem(e),
		set: (e, t) => localStorage.setItem(e, t),
		remove: (e) => localStorage.removeItem(e)
	};
}
function f(e) {
	let t = e.options.urlSync;
	if (t) return {
		sync: t,
		adapter: t.adapter ?? {
			read: () => location.search,
			write: (e, t) => history[t === "push" ? "pushState" : "replaceState"](history.state, "", `${location.pathname}${e}${location.hash}`),
			subscribe: (e) => (addEventListener("popstate", e), () => removeEventListener("popstate", e))
		}
	};
}
function p(e, t) {
	let { persistInclude: n, persistExclude: r } = e.options;
	return Object.entries(t).filter(([e]) => n?.includes(e) !== !1 && !r?.includes(e));
}
function m(e, n) {
	let { persistKey: r, persistDebounceMs: i = 150 } = e.options;
	if (!r) return;
	for (let t of n) e.stamps[t] = e.now();
	clearTimeout(e.saveTimer);
	let a = async () => {
		try {
			let n = t(Object.fromEntries(p(e, e.host.getState())), {
				v: e.options.version,
				chartId: e.options.chartId,
				savedAt: e.now()
			});
			await d(e).set(r, JSON.stringify({
				...JSON.parse(n),
				stamps: e.stamps
			}));
		} catch (t) {
			e.options.onPersistError?.(t);
		}
	};
	e.saveTimer = setTimeout(() => void a(), i);
}
function h(t) {
	let n = f(t);
	if (!n) return;
	let { prefix: r = "bc.", slices: a, encoding: o, maxLength: s = 2e3 } = n.sync;
	clearTimeout(t.urlTimer), t.urlTimer = setTimeout(() => {
		let l = new URLSearchParams(n.adapter.read());
		for (let e of [...l.keys()]) e.startsWith(r) && l.delete(e);
		let d = t.host.getState(), f = u(d, Object.keys(i(t.initial, d))), p = a ? u(f, a) : f, m = c(p, { prefix: r });
		if (o === "compact" || o === "auto" && m.toString().length > s) l.set(`${r}s`, e(p));
		else for (let [e, t] of m) l.append(e, t);
		let h = `?${l}`;
		n.adapter.write(h, n.sync.mode ?? "replace"), n.sync.onSync?.(h);
	}, n.sync.debounceMs ?? 150);
}
// packages/components/dist/components/bar-chart/bar-chart-state-commit.js
function g(e, t, n, r) {
	return {
		state: l(t),
		changed: n,
		events: n.map((e) => ({
			type: `${e}-change`,
			payload: t[e]
		})),
		meta: {
			source: r,
			seq: ++e.seq,
			timestamp: e.now(),
			correlationId: e.pending?.id
		}
	};
}
function _(e, t) {
	e.past.push(l(t)), e.past.splice(0, e.past.length - (e.options.historyLimit ?? 50)), e.future = [];
}
function v(e, t, n) {
	t.reason && e.host.say(t.reason), e.host.emit("state-blocked", {
		changed: t.changed,
		reason: t.reason
	}), e.apply(n);
}
function y(e, t, n) {
	let r = e.pending?.source ?? "user", s = {
		previous: l(t),
		next: l(n),
		changed: Object.keys(i(t, n)),
		source: r,
		prevented: !1,
		reason: ""
	};
	if (e.options.onBeforeStateChange?.(s), s.prevented) {
		v(e, s, t);
		return;
	}
	let c = s.next, d = Object.keys(i(t, c));
	if (!d.length) {
		e.apply(t);
		return;
	}
	let f = g(e, c, d, r);
	e.options.onStateChange?.(f.state, d, f), e.host.emit("state-change", f), e.options.state ? e.apply(t) : (e.last = l(c), o(c, e.host.getState()) || e.apply(c), e.log.push(f), r !== "history" && r !== "replay" && _(e, t), e.options.onHistoryChange?.({
		canUndo: e.canUndo,
		canRedo: e.canRedo,
		size: e.past.length
	}), m(e, d), r !== "url" && h(e), r !== "link" && e.options.store && e.options.store.setState(u(c, e.options.linkSlices ?? a)));
}
// packages/components/dist/components/bar-chart/bar-chart-state-control.js
var b = class {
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
	async start() {
		let { defaultState: e, initialState: t, state: r, store: i } = this.options;
		await this.host.updateComplete, this.initial = l(this.host.getState());
		let o = {
			...e,
			...t,
			...r
		};
		await this.apply(o), this.initial = l(this.host.getState()), this.last = l(this.initial), this.watchControlled(), this.ready = !0;
		let s = f(this);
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
				let n = await d(this).get(e);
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
					let i = p(this, e.state).filter(([e]) => {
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
	async clearPersisted() {
		clearTimeout(this.saveTimer), this.options.persistKey && await d(this).remove(this.options.persistKey);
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
		y(this, e, t);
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
export { b as StateController };
