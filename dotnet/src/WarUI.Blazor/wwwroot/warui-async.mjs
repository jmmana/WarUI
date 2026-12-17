import { a as e, r as t } from "./warui-text-normalizer.mjs";
import { r as n } from "./warui-autocomplete-features.mjs";
import "./warui-autocomplete-feature-lists.mjs";
// ../gemini-lote3/packages/core/dist/listbox/filter-mode.js
function r(e, n = {}) {
	return t(e, {
		caseSensitive: n.ignoreCase === !1,
		ignoreDiacritics: n.ignoreDiacritics === !0,
		trim: !1,
		collapseWhitespace: !1
	}).text;
}
// ../gemini-lote3/packages/core/dist/listbox/adapter.js
function i(e, t = {}) {
	return (n) => {
		let { sort: r, extraParams: i } = typeof t == "function" ? t() : t, a = {
			query: n.query,
			offset: n.offset,
			signal: n.signal
		};
		return e.capabilities.paging && (n.cursor !== void 0 && (a.cursor = n.cursor), n.pageSize !== void 0 && (a.pageSize = n.pageSize)), e.capabilities.sort && r && (a.sort = r), i && (a.extraParams = i), e.fetch(a);
	};
}
// ../gemini-lote3/packages/core/dist/listbox/interceptors.js
function a(e, t) {
	let n = {
		capabilities: e.capabilities,
		fetch: async (n) => {
			let r = await t.beforeRequest?.(n) ?? n, i = await e.fetch(r);
			return i = await t.afterResponse?.(i, r) ?? i, t.transformItems && (i = {
				...i,
				items: await t.transformItems(i.items)
			}), i;
		}
	}, r = e.resolve?.bind(e);
	return r && (n.resolve = r), n;
}
// ../gemini-lote3/packages/core/dist/listbox/history-store.js
var o = class {
	config;
	memory = [];
	loaded = !1;
	broken = !1;
	stopWatching;
	listeners = /* @__PURE__ */ new Set();
	constructor(e = {}) {
		this.config = e;
	}
	get key() {
		let e = this.config.namespace ?? "warui";
		return this.config.context ? `${e}:history:${this.config.context}` : `${e}:history`;
	}
	get persistent() {
		return !!this.config.storage && !this.broken && this.consented();
	}
	shouldRecord(e) {
		return (this.config.recordOn ?? ["select", "enter"]).includes(e);
	}
	onChange(e) {
		return this.listeners.add(e), this.watch(), () => {
			this.listeners.delete(e), this.listeners.size === 0 && (this.stopWatching?.(), this.stopWatching = void 0);
		};
	}
	entries() {
		return this.ensureLoaded(), this.expire(), [...this.memory].sort((e, t) => Number(!!t.pinned) - Number(!!e.pinned) || t.at - e.at);
	}
	recents(e = "") {
		let t = r(e.trim(), { ignoreDiacritics: !0 });
		return this.entries().filter((e) => !e.pinned && (t === "" || r(e.text, { ignoreDiacritics: !0 }).includes(t)));
	}
	pinned() {
		return this.entries().filter((e) => e.pinned);
	}
	record(e, t = "select", n) {
		let r = e.trim();
		if (r === "" || this.config.private || !this.shouldRecord(t) || this.config.isSensitive?.(r)) return !1;
		this.ensureLoaded();
		let i = this.memory.find((e) => e.text.toLowerCase() === r.toLowerCase()), a = {
			...i ?? {},
			text: r,
			at: this.now(),
			...n === void 0 ? {} : { data: n }
		};
		return this.memory = [a, ...this.memory.filter((e) => e !== i)], this.trim(), this.save(), this.emit({
			type: "record",
			text: r
		}), !0;
	}
	remove(e) {
		this.ensureLoaded();
		let t = this.memory.length;
		return this.memory = this.memory.filter((t) => t.text.toLowerCase() !== e.trim().toLowerCase()), this.memory.length !== t && (this.save(), this.emit({
			type: "remove",
			text: e
		}), !0);
	}
	clear(e = !1) {
		this.ensureLoaded(), this.memory = e ? this.memory.filter((e) => e.pinned) : [], this.save(), this.emit({ type: "clear" });
	}
	pin(e, t = !0) {
		this.ensureLoaded();
		let n = this.memory.find((t) => t.text.toLowerCase() === e.trim().toLowerCase());
		return n ? (t ? n.pinned = !0 : delete n.pinned, this.save(), this.emit({
			type: "pin",
			text: n.text,
			pinned: t
		}), !0) : !1;
	}
	export() {
		return this.ensureLoaded(), JSON.stringify({
			v: this.version,
			items: this.memory
		});
	}
	import(e, t = "merge") {
		let n = this.parse(e);
		if (!n) return !1;
		this.ensureLoaded();
		let r = n.filter((e) => !this.config.isSensitive?.(e.text));
		if (t === "replace") this.memory = r;
		else {
			let e = new Map(this.memory.map((e) => [e.text.toLowerCase(), e]));
			for (let t of r) {
				let n = t.text.toLowerCase(), r = e.get(n);
				(!r || r.at < t.at) && e.set(n, {
					...r,
					...t
				});
			}
			this.memory = [...e.values()];
		}
		return this.trim(), this.save(), this.emit({ type: "sync" }), !0;
	}
	reload() {
		this.loaded = !1, this.ensureLoaded(), this.emit({ type: "sync" });
	}
	dispose() {
		this.stopWatching?.(), this.stopWatching = void 0, this.listeners.clear();
	}
	get version() {
		return this.config.version ?? 1;
	}
	now() {
		return (this.config.now ?? Date.now)();
	}
	consented() {
		return !this.config.hasConsent || this.config.hasConsent();
	}
	max() {
		return Math.max(1, this.config.maxItems ?? 10);
	}
	trim() {
		let e = [...this.memory].sort((e, t) => t.at - e.at), t = e.filter((e) => e.pinned), n = e.filter((e) => !e.pinned).slice(0, Math.max(0, this.max() - t.length));
		this.memory = [...t, ...n];
	}
	expire() {
		let e = this.config.ttlMs;
		if (!e || e <= 0) return;
		let t = this.now() - e, n = this.memory.filter((e) => e.pinned || e.at >= t);
		if (n.length !== this.memory.length) {
			let e = this.memory.length - n.length;
			this.memory = n, this.save(), this.emit({
				type: "expire",
				count: e
			});
		}
	}
	ensureLoaded() {
		if (!this.loaded && (this.loaded = !0, this.persistent && this.config.storage)) try {
			let e = this.config.storage.getItem(this.key);
			e && (this.memory = this.parse(e) ?? []);
		} catch (e) {
			this.fail(e);
		}
	}
	parse(e) {
		let t;
		try {
			t = JSON.parse(e);
		} catch {
			return;
		}
		if (typeof t != "object" || !t) return;
		let n = t, r = typeof n.v == "number" ? n.v : 0, i = r === this.version ? n.items : this.config.migrate?.(n.items, r);
		if (Array.isArray(i)) return i.filter((e) => typeof e == "object" && !!e && typeof e.text == "string" && typeof e.at == "number");
	}
	save() {
		if (this.persistent && this.config.storage) try {
			this.config.storage.setItem(this.key, this.export());
		} catch (e) {
			this.fail(e);
		}
	}
	fail(e) {
		this.broken = !0, this.emit({
			type: "storageError",
			error: e
		});
	}
	watch() {
		!this.stopWatching && this.config.storage?.subscribe && this.persistent && (this.stopWatching = this.config.storage.subscribe(this.key, () => this.reload()));
	}
	emit(e) {
		this.config.onEvent?.(e);
		for (let e of this.listeners) e();
	}
};
// ../gemini-lote3/packages/core/dist/listbox/suggestion-sections.js
function s(e, t = "Recent", n = 5) {
	return {
		id: "recent",
		label: t,
		when: "always",
		limit: n,
		items: ({ query: t }) => e.recents(t).map((e) => ({
			text: e.text,
			section: "recent",
			value: e.data
		}))
	};
}
// packages/components/dist/components/autocomplete/autocomplete-feature-async.js
n("history", {
	HistoryStore: o,
	SectionComposer: class {
		config;
		providers = [];
		cache = /* @__PURE__ */ new Map();
		controller;
		runId = 0;
		constructor(e = {}) {
			this.config = e;
		}
		register(e) {
			return this.providers = [...this.providers.filter((t) => t.id !== e.id), e], this;
		}
		unregister(e) {
			this.providers = this.providers.filter((t) => t.id !== e);
		}
		clearCache() {
			this.cache.clear();
		}
		cancel() {
			this.controller?.abort(), this.runId++;
		}
		async compose(e, t) {
			this.controller?.abort();
			let n = new AbortController();
			this.controller = n;
			let r = ++this.runId, i = e.trim() !== "", a = this.providers.map((e, t) => ({
				provider: e,
				index: t
			})).filter(({ provider: e }) => {
				let n = e.when ?? "empty";
				return n === "empty" && i || n === "typing" && !i ? !1 : !e.contexts || t !== void 0 && e.contexts.includes(t);
			}).sort((e, t) => (e.provider.priority ?? e.index) - (t.provider.priority ?? t.index) || e.index - t.index), o = await Promise.all(a.map(({ provider: r }) => this.load(r, {
				query: e,
				signal: n.signal,
				...t === void 0 ? {} : { context: t }
			})));
			if (r !== this.runId || n.signal.aborted) return null;
			let s = /* @__PURE__ */ new Set(), c = this.config.totalLimit ?? 1e400, l = [];
			a.forEach(({ provider: e }, t) => {
				let n = [...o[t] ?? []];
				this.config.dedupe !== !1 && (n = n.filter((e) => {
					let t = e.text.toLowerCase();
					return !s.has(t) && (s.add(t), !0);
				})), n = n.slice(0, Math.min(e.limit ?? n.length, c)), c -= n.length, n.length > 0 && l.push({
					id: e.id,
					label: e.label,
					items: n.map((t) => ({
						...t,
						section: e.id
					}))
				});
			});
			let u = l.reduce((e, t) => e + t.items.length, 0);
			return u > 0 && this.config.onAnnounce?.(`${u} ${u === 1 ? "suggestion" : "suggestions"} in ${l.length} ${l.length === 1 ? "section" : "sections"}`), l;
		}
		async load(e, t) {
			let n = e.cacheMs ?? 0, r = `${e.id}\u0000${t.context ?? ""}\u0000${t.query.trim().toLowerCase()}`, i = (this.config.now ?? Date.now)();
			if (n > 0) {
				let e = this.cache.get(r);
				if (e && i - e.at < n) return e.items;
			}
			try {
				let a = await e.items(t);
				return n > 0 && !t.signal.aborted && this.cache.set(r, {
					at: i,
					items: a
				}), a;
			} catch (n) {
				return t.signal.aborted || this.config.onProviderError?.({
					id: e.id,
					error: n
				}), [];
			}
		}
	},
	recentsProvider: s
}), n("async", {
	AsyncSource: e,
	adapterDataSource: i,
	withHooks: a
});
