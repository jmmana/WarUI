import { t as e } from "./warui-dev.mjs";
import { n as t } from "./warui-options.mjs";
// ../gemini-lote3/packages/core/dist/listbox/multi-value-model.js
var n = Object.freeze([]), r = class {
	config;
	controlled;
	internal;
	incoming;
	cached = n;
	cachedSource;
	ids = /* @__PURE__ */ new WeakMap();
	counter = 0;
	warned = /* @__PURE__ */ new Set();
	labels = /* @__PURE__ */ new Map();
	reported = /* @__PURE__ */ new Set();
	orphanSet = /* @__PURE__ */ new Set();
	lastRawControlled;
	constructor(e = {}) {
		this.config = e, this.controlled = e.value !== void 0;
		let t = this.controlled ? e.value : e.defaultValue;
		this.internal = this.normalize(t ?? []), this.lastRawControlled = e.value, this.controlled && this.limitExceeded(this.internal) && this.warn("over-max", "The controlled value exceeds maxSelected; it is rendered as is.");
	}
	get isControlled() {
		return this.controlled;
	}
	get values() {
		let e = this.controlled ? this.incoming ?? this.internal : this.internal;
		return e === this.cachedSource || (this.cachedSource = e, this.cached = Object.freeze(this.normalize(e))), this.cached;
	}
	get output() {
		let e = this.values;
		return e.length === 0 && this.config.emptyValue === "null" ? null : e;
	}
	get maxSelected() {
		return this.config.maxSelected;
	}
	get size() {
		return this.values.length;
	}
	get instances() {
		return this.values.map((e, t) => ({
			id: this.instanceId(e, t),
			value: e
		}));
	}
	update(e) {
		if ("value" in e) {
			let t = this.controlled, n = e.value !== void 0;
			if (t !== n) {
				this.warn("mode-switch", "The component switched between controlled and uncontrolled; it keeps its last value.");
				let { value: t, ...n } = e;
				this.config = {
					...this.config,
					...n
				};
				return;
			}
			n && (this.incoming = this.normalize(e.value ?? []), this.lastRawControlled = e.value, this.limitExceeded(this.incoming) && this.warn("over-max", "The controlled value exceeds maxSelected; it is rendered as is."));
		}
		this.config = {
			...this.config,
			...e
		};
	}
	has(e) {
		return this.values.some((t) => this.same(t, e));
	}
	isLocked(e) {
		let { locked: t } = this.config;
		return t ? typeof t == "function" ? t(e) : t.some((t) => this.same(t, e)) : !1;
	}
	get atMax() {
		let e = this.config.maxSelected;
		return e !== void 0 && this.values.length >= e;
	}
	select(e, t = "select") {
		return this.has(e) && this.config.duplicates !== "allow" ? !1 : this.commit([...this.values, e], t, !0);
	}
	selectMany(e, t = "selectAll") {
		let n = [...this.values];
		for (let t of e) n.some((e) => this.same(e, t)) && this.config.duplicates !== "allow" || n.push(t);
		return this.commit(n, t, !0);
	}
	deselect(e, t = "deselect") {
		let n = this.values, r = -1;
		r = typeof e == "string" && this.instances.some((t) => t.id === e) ? this.instances.findIndex((t) => t.id === e) : n.findIndex((t) => this.same(t, e));
		let i = n[r];
		return r === -1 || i === void 0 || this.isLocked(i) ? !1 : this.commit(n.filter((e, t) => t !== r), t, !0);
	}
	toggle(e) {
		return this.has(e) ? this.deselect(e) : this.select(e);
	}
	clear() {
		let e = this.values.filter((e) => this.isLocked(e));
		return this.commit(e, "clear", !0);
	}
	setValue(e, t = {}) {
		let n = [...e];
		return t.force || (n = [...this.values.filter((e) => this.isLocked(e) && !n.some((t) => this.same(t, e))), ...n]), this.commit(n, t.reason ?? "api", !t.force);
	}
	reorder(e, t) {
		if (this.config.selectionOrder === "options") return this.warn("reorder-order", "reorderable is ignored when selectionOrder is 'options'."), !1;
		if (this.config.reorderable === !1) return !1;
		let n = [...this.values];
		if (e === t || e < 0 || t < 0 || e >= n.length || t >= n.length) return !1;
		let [r] = n.splice(e, 1);
		if (r === void 0) return !1;
		n.splice(t, 0, r);
		let i = this.commit(n, "reorder", !1);
		return i && this.config.onReorder?.({
			from: e,
			to: t
		}), i;
	}
	reset() {
		let e = this.normalize(this.config.defaultValue ?? []);
		this.commit(e, "reset", !1), this.config.onReset?.();
	}
	rememberLabel(e, t) {
		this.labels.set(this.keyOf(e), t);
	}
	labelOf(e) {
		return this.labels.get(this.keyOf(e));
	}
	resolveOrphans(e) {
		let t = this.values.filter((t) => !e.some((e) => this.same(e, t)));
		this.orphanSet = new Set(t.map((e) => this.keyOf(e)));
		for (let e of t) {
			let t = this.keyOf(e);
			this.reported.has(t) || (this.reported.add(t), this.config.onUnknownValue?.(e));
		}
		return this.config.orphans === "drop" && t.length > 0 && this.commit(this.values.filter((e) => !t.some((t) => this.same(t, e))), "orphan", !1), t;
	}
	isOrphan(e) {
		return this.orphanSet.has(this.keyOf(e));
	}
	formEntries(e) {
		let t = this.values.map((e) => this.toText(e));
		switch (this.config.serializeMode ?? "multiple") {
			case "delimited": return t.length === 0 ? [] : [[e, t.join(this.config.delimiter ?? ",")]];
			case "json": return [[e, JSON.stringify(t)]];
			default: return t.map((t) => [e, t]);
		}
	}
	get serializedValue() {
		let e = this.formEntries("v");
		return this.config.serializeMode === "multiple" || !this.config.serializeMode ? JSON.stringify(e.map((e) => e[1])) : e[0]?.[1] ?? "";
	}
	parseValue(e) {
		let t = this.config.parse;
		try {
			let n;
			return n = typeof e == "string" ? this.config.serializeMode === "json" ? JSON.parse(e) : this.config.serializeMode === "delimited" ? e === "" ? [] : e.split(this.config.delimiter ?? ",") : [e] : e, n.map((e) => t ? t(e) : e);
		} catch (t) {
			this.config.onParseError?.({
				input: String(e),
				error: t
			});
			return;
		}
	}
	toText(e) {
		if (this.config.serialize) return this.config.serialize(e);
		let t = this.keyOf(e);
		return typeof t == "string" || typeof t == "number" || typeof t == "boolean" ? String(t) : JSON.stringify(t);
	}
	keyOf(e) {
		let { valueKey: n } = this.config;
		return n === void 0 ? e : typeof n == "function" ? n(e) : t(e, n);
	}
	same(e, t) {
		return this.config.compareWith ? this.config.compareWith(e, t) : Object.is(this.keyOf(e), this.keyOf(t));
	}
	normalize(e) {
		let t = [...e];
		if (this.config.duplicates !== "allow") {
			if (this.config.compareWith) t = t.filter((e, n) => t.findIndex((t) => this.same(t, e)) === n);
			else {
				let e = /* @__PURE__ */ new Set();
				t = t.filter((t) => {
					let n = this.keyOf(t);
					return !e.has(n) && (e.add(n), !0);
				});
			}
		}
		if (this.config.selectionOrder === "options" && this.config.optionOrder) {
			let e = this.config.optionOrder;
			t = t.map((t, n) => ({
				v: t,
				i: n,
				o: e(t)
			})).sort((e, t) => (e.o ?? 2 ** 53 - 1) - (t.o ?? 2 ** 53 - 1) || e.i - t.i).map((e) => e.v);
		}
		return t;
	}
	instanceId(e, t) {
		let n = this.keyOf(e), r = typeof n == "string" || typeof n == "number" || typeof n == "boolean" ? String(n) : this.objectId(n), i = this.values.slice(0, t).filter((t) => this.same(t, e)).length;
		return i === 0 ? r : `${r}#${i + 1}`;
	}
	objectId(e) {
		if (typeof e != "object" || !e) return String(e);
		let t = this.ids.get(e);
		return t || (t = `o${++this.counter}`, this.ids.set(e, t)), t;
	}
	limitExceeded(e) {
		let t = this.config.maxSelected;
		return t !== void 0 && e.length > t;
	}
	commit(e, t, n) {
		let r = this.normalize(e), i = this.values, { maxSelected: a, minSelected: o } = this.config;
		if (n && a !== void 0 && r.length > a && r.length > i.length) return this.config.onLimitReached?.({
			kind: "max",
			limit: a,
			attempted: r
		}), !1;
		if (n && o !== void 0 && r.length < o && r.length < i.length && t !== "clear") return this.config.onLimitReached?.({
			kind: "min",
			limit: o,
			attempted: r
		}), !1;
		if (this.sameList(i, r)) return !1;
		let s = this.diff(i, r, t), c = this.config.beforeChange;
		if (c) {
			let e = !1, n;
			try {
				n = c({
					...s,
					preventDefault: () => {
						e = !0;
					}
				});
			} catch {
				return this.warn("veto-throw", "beforeChange threw; the change was cancelled."), !1;
			}
			if (e || n === !1) return !1;
			if (Array.isArray(n)) {
				if (r = this.normalize(n), this.sameList(i, r)) return !1;
				s = this.diff(i, r, t);
			}
		}
		let l = Object.freeze([...r]);
		return this.controlled || (this.internal = l), this.cachedSource = void 0, this.config.onChange?.({
			...s,
			value: this.config.emptyValue === "null" && l.length === 0 ? null : l
		}), !0;
	}
	diff(e, t, n) {
		return {
			value: Object.freeze([...t]),
			previousValue: e,
			added: this.minus(t, e),
			removed: this.minus(e, t),
			reason: n
		};
	}
	minus(e, t) {
		if (this.config.compareWith) return e.filter((e) => !t.some((t) => this.same(t, e)));
		let n = new Set(t.map((e) => this.keyOf(e)));
		return e.filter((e) => !n.has(this.keyOf(e)));
	}
	sameList(e, t) {
		return e.length === t.length && e.every((e, n) => t[n] !== void 0 && this.same(e, t[n]));
	}
	warn(t, n) {
		e() && !this.warned.has(t) && (this.warned.add(t), (this.config.onWarn ?? ((e) => console.warn(`[warui] ${e}`)))(n));
	}
};
// packages/components/dist/components/autocomplete/autocomplete-entry.js
function i(e, t = {}) {
	let n = e;
	return t.trim !== !1 && (n = n.trim()), t.collapseWhitespace && (n = n.replace(/\s+/g, " ")), t.entryCase === "lower" ? n = n.toLowerCase() : t.entryCase === "upper" && (n = n.toUpperCase()), t.normalize ? t.normalize(n) : n;
}
function a(e, t = "case-insensitive") {
	if (typeof t == "function") return t(e);
	if (t === "exact") return e;
	let n = e.toLowerCase();
	return t === "accent-insensitive" ? n.normalize("NFD").replace(/[̀-ͯ]/g, "") : n;
}
var o = {
	"，": ",",
	"；": ";",
	"、": ",",
	"　": " "
};
function s(e, t = [","], n = {}) {
	let r = n.quote ?? "\"", i = [...e].map((e) => o[e] ?? e).join(""), a = (e) => t instanceof RegExp ? new RegExp(t.source).test(e) : t.includes(e), s = [], c = "", l = !1;
	for (let e of i) e === r ? l = !l : !l && (a(e) || e === "\n" || e === "\r") ? (s.push(c), c = "") : c += e;
	s.push(c);
	let u = s.map((e) => e.trim()).filter(Boolean);
	return n.maxEntries ? u.slice(0, n.maxEntries) : u;
}
export { r as i, i as n, s as r, a as t };
