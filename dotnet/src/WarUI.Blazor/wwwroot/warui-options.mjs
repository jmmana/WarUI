import { t as e } from "./warui-dev.mjs";
// ../gemini-lote3/packages/core/dist/listbox/options.js
function t(e) {
	let t = [], n = "";
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		i === "\\" && r + 1 < e.length ? n += e[++r] : i === "." ? (t.push(n), n = "") : n += i;
	}
	return t.push(n), t;
}
function n(e, n) {
	let r = e;
	for (let e of t(n)) {
		if (r == null || typeof r != "object" && typeof r != "function") return;
		r = r[e];
	}
	return r;
}
function r(e) {
	return typeof e == "object" && !!e || typeof e == "function";
}
var i = class {
	config;
	data;
	list = [];
	memo = /* @__PURE__ */ new WeakMap();
	warned = /* @__PURE__ */ new Set();
	constructor(e = [], t = {}) {
		this.data = e, this.config = t, this.checkConfig(), this.rebuild();
	}
	get options() {
		return this.list;
	}
	update(e, t) {
		t && ([
			"textField",
			"valueField",
			"disabledField",
			"descriptionField",
			"textAccessor",
			"valueAccessor",
			"disabledAccessor",
			"descriptionAccessor",
			"itemToString"
		].some((e) => e in t && t[e] !== this.config[e]) && (this.memo = /* @__PURE__ */ new WeakMap()), this.config = {
			...this.config,
			...t
		}, this.checkConfig()), e && (this.data = e), this.rebuild();
	}
	find(e) {
		return this.list.find((t) => this.same(this.committedOf(t), e));
	}
	selectedItem(e) {
		return this.find(e)?.item;
	}
	committedOf(e) {
		return this.config.valuePrimitive === !1 ? e.item : e.value;
	}
	sameOption(e, t) {
		return this.same(this.committedOf(e), this.committedOf(t));
	}
	isSelected(e, t) {
		return t != null && this.same(this.committedOf(e), t);
	}
	isSelectionDisabled(e) {
		return this.find(e)?.disabled === !0;
	}
	isSelectable(e) {
		return !e.disabled;
	}
	get allDisabled() {
		return this.list.every((e) => e.disabled);
	}
	nextIndex(e, t, n = {}) {
		let { skipDisabled: r = !0, wrap: i = !1 } = n, a = this.list.length;
		for (let n = 1; n <= a; n++) {
			let o = e + t * n;
			if (o < 0 || o >= a) {
				if (!i) return -1;
				o = (o % a + a) % a;
			}
			let s = this.list[o];
			if (s && (!r || !s.disabled)) return o;
		}
		return -1;
	}
	searchTexts(e) {
		return (this.config.filterFields ?? ["label"]).map((t) => t === "label" ? e.label : t === "description" ? e.description : this.text(e.value));
	}
	same(e, t) {
		let { compareWith: r, trackBy: i, valuePrimitive: a } = this.config;
		try {
			if (r) return r(e, t);
			if (i && a === !1) {
				let r = (e) => typeof i == "function" ? i(e) : n(e, i);
				return Object.is(r(e), r(t));
			}
		} catch {
			return this.warn("compare-throw", "compareWith or trackBy threw an error; items were treated as different."), !1;
		}
		return Object.is(e, t);
	}
	rebuild() {
		let e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set(), n = this.config.idPrefix ?? "war-option", r = [];
		this.data.forEach((i, a) => {
			if (i == null) {
				this.warn("nullish", "null and undefined entries are skipped and never rendered as options.");
				return;
			}
			if (typeof i == "symbol") {
				this.warn("symbol", "Symbol entries are not supported and were skipped.");
				return;
			}
			if (this.config.dedupe) {
				if (e.has(i)) return;
				e.add(i);
			}
			let o = this.partsOf(i, a);
			(this.config.valueField || this.config.valueAccessor) && (t.has(o.value) && this.warn("duplicate-key", "Duplicate option values were found; selection may be ambiguous."), t.add(o.value)), r.push({
				id: `${n}-${a}`,
				index: a,
				item: i,
				...o
			});
		}), this.list = r;
	}
	partsOf(e, t) {
		if (r(e)) {
			let t = this.memo.get(e);
			if (t) return t;
		}
		let i = this.config, a = (r, i, a) => {
			try {
				if (r) return r(e, t);
				if (i !== void 0) return n(e, i);
			} catch {
				this.warn("accessor-throw", "An accessor threw an error; a fallback value was used.");
				return;
			}
			return a();
		}, o = a(i.textAccessor, i.textField, () => i.itemToString ? i.itemToString(e) : r(e) ? void 0 : e);
		o === void 0 && r(e) && !i.textAccessor && this.warn("missing-text", "An object item has no text: set textField, textAccessor or itemToString. An empty label was used.");
		let s = {
			label: this.text(o),
			value: a(i.valueAccessor, i.valueField, () => e),
			description: this.text(a(i.descriptionAccessor, i.descriptionField, () => "")),
			disabled: !!a(i.disabledAccessor, i.disabledField, () => !1)
		};
		return r(e) && this.memo.set(e, s), s;
	}
	text(e) {
		return typeof e == "string" ? e : e == null ? "" : (typeof e == "number" || typeof e == "boolean" || typeof e == "bigint" || this.warn("text-type", "A label was not a string, number or boolean; it was coerced with String()."), String(e));
	}
	checkConfig() {
		let e = this.config, t = [
			[
				e.textAccessor,
				e.textField,
				"text"
			],
			[
				e.valueAccessor,
				e.valueField,
				"value"
			],
			[
				e.disabledAccessor,
				e.disabledField,
				"disabled"
			],
			[
				e.descriptionAccessor,
				e.descriptionField,
				"description"
			]
		];
		for (let [e, n, r] of t) e && n !== void 0 && this.warn(`both-${r}`, `Both ${r}Accessor and ${r}Field are set; the accessor wins.`);
	}
	warn(t, n) {
		e() && !this.warned.has(t) && (this.warned.add(t), (this.config.onWarn ?? ((e) => console.warn(`[warui] ${e}`)))(n));
	}
};
export { n, i as t };
