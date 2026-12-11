// packages/components/dist/components/heatmap/heatmap-tiles.js
var e = class {
	loader;
	size;
	extent;
	events;
	states = /* @__PURE__ */ new Map();
	controllers = /* @__PURE__ */ new Map();
	constructor(e, t, n, r) {
		this.loader = e, this.size = t, this.extent = n, this.events = r;
	}
	key(e, t) {
		return `${e}:${t}`;
	}
	counts() {
		let e = {
			loading: 0,
			loaded: 0,
			failed: 0
		};
		for (let t of this.states.values()) e[t]++;
		return e;
	}
	view(e, t) {
		let { size: n } = this, r = Math.floor((this.extent.rows - 1) / n), i = Math.floor((this.extent.columns - 1) / n), a = /* @__PURE__ */ new Set(), [o, s] = [Math.floor(e[0] / n), Math.floor(e[1] / n)], [c, l] = [Math.floor(t[0] / n), Math.floor(t[1] / n)];
		for (let e = Math.max(0, o - 1); e <= Math.min(r, s + 1); e++) for (let t = Math.max(0, c - 1); t <= Math.min(i, l + 1); t++) a.add(this.key(e, t));
		for (let [e, t] of this.controllers) a.has(e) || (t.abort(), this.controllers.delete(e), this.states.delete(e));
		for (let [e, t] of this.states) t === "failed" && !a.has(e) && this.states.delete(e);
		for (let e of a) this.states.has(e) || this.load(e);
		this.events.change(this.counts());
	}
	retryFailed() {
		for (let [e, t] of this.states) t === "failed" && this.load(e);
		this.events.change(this.counts());
	}
	load(e) {
		let [t, n] = e.split(":").map(Number), { size: r } = this, i = {
			row0: t * r,
			row1: Math.min(this.extent.rows, (t + 1) * r) - 1,
			column0: n * r,
			column1: Math.min(this.extent.columns, (n + 1) * r) - 1,
			signal: void 0
		}, a = new AbortController();
		i.signal = a.signal, this.controllers.set(e, a), this.states.set(e, "loading"), this.loader(i).then((t) => {
			a.signal.aborted || (this.states.set(e, "loaded"), this.controllers.delete(e), this.events.loaded(i, t), this.events.change(this.counts()));
		}, (t) => {
			a.signal.aborted || (this.states.set(e, "failed"), this.controllers.delete(e), this.events.failed(i, t), this.events.change(this.counts()));
		});
	}
	destroy() {
		for (let e of this.controllers.values()) e.abort();
		this.controllers.clear(), this.states.clear();
	}
};
export { e as TileManager };
