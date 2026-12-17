import { n as e } from "./warui-options.mjs";
// ../gemini-lote3/packages/core/dist/listbox/group-model.js
var t = "\0fallback", n = class {
	config;
	collapsed = /* @__PURE__ */ new Set();
	expandedMore = /* @__PURE__ */ new Set();
	overrides = /* @__PURE__ */ new Set();
	source = [];
	query = "";
	built = [];
	hasSaved = !1;
	constructor(e) {
		this.config = e;
		let t = e.storage?.load();
		t && (this.collapsed = new Set(t), this.hasSaved = !0);
	}
	get rows() {
		return this.built;
	}
	get options() {
		let e = [];
		for (let t of this.built) t.type === "option" && e.push(t.option);
		return e;
	}
	get collapsedKeys() {
		return [...this.collapsed];
	}
	update(e) {
		this.config = {
			...this.config,
			...e
		}, this.build();
	}
	setItems(e, t = "") {
		return this.source = e, this.query = t.trim(), this.overrides.clear(), this.build(), this.built;
	}
	isCollapsed(e) {
		return this.collapsed.has(e);
	}
	toggle(e) {
		this.collapsed.has(e) ? this.expand(e) : this.collapse(e);
	}
	collapse(e) {
		this.config.collapsible !== !1 && (this.collapsed.add(e), this.overrides.add(e), this.persist(), this.build());
	}
	expand(e) {
		this.collapsed.delete(e), this.overrides.add(e), this.persist(), this.build();
	}
	expandAll() {
		this.collapsed.clear(), this.persist(), this.build();
	}
	collapseAll() {
		if (this.config.collapsible !== !1) {
			for (let e of this.built) e.type === "header" && this.collapsed.add(e.key);
			this.persist(), this.build();
		}
	}
	showMore(e) {
		this.expandedMore.add(e), this.build();
	}
	move(e, t, n = !0) {
		let r = this.built.flatMap((e, t) => e.type === "option" ? [t] : []);
		if (r.length === 0) return;
		let i = e === void 0 ? -1 : r.indexOf(e);
		if (i === -1) return t === 1 ? r[0] : r[r.length - 1];
		let a = i + t;
		return a >= 0 && a < r.length ? r[a] : n ? t === 1 ? r[0] : r[r.length - 1] : e;
	}
	groupAt(e) {
		let t = this.built[e];
		return t && t.type !== "header" ? t.group : void 0;
	}
	keyOf(t) {
		let { groupBy: n } = this.config, r = typeof n == "function" ? n(t) : e(t, n);
		if (r == null || typeof r != "string" && typeof r != "number" && typeof r != "boolean") return;
		let i = String(r);
		return i === "" ? void 0 : i;
	}
	build() {
		let { config: e } = this, n = e.fallbackGroup === void 0 ? "Other" : e.fallbackGroup, r = /* @__PURE__ */ new Map(), i = [], a = (e, t) => {
			let n = r.get(e);
			n || (n = [], r.set(e, n), i.push(e)), t && n.push(t);
		};
		for (let e of this.source) {
			let r = this.keyOf(e.item);
			r === void 0 ? n !== !1 && a(t, e) : a(r, e);
		}
		if (e.showEmptyGroups) for (let t of e.knownGroups ?? []) a(t);
		let o = this.orderKeys(i), s = [];
		for (let i of o) {
			let a = [...r.get(i) ?? []];
			e.sortWithin && a.sort(e.sortWithin);
			let o = i === t, c = a.length === 0;
			if (c && !e.showEmptyGroups) continue;
			this.applyInitial(i);
			let l = this.collapsed.has(i) && !this.shouldAutoExpand(i, a.length), u = e.maxPerGroup, d = u !== void 0 && !this.expandedMore.has(i) && a.length > u, f = d ? a.slice(0, Math.max(0, u)) : a;
			if (s.push({
				type: "header",
				key: i,
				label: o ? String(n) : e.groupLabel?.(i) ?? i,
				count: l ? 0 : f.length,
				total: a.length,
				collapsed: l,
				empty: c,
				fallback: o
			}), !l) {
				for (let e of f) s.push({
					type: "option",
					group: i,
					option: e
				});
				d && s.push({
					type: "more",
					group: i,
					hidden: a.length - f.length
				});
			}
		}
		this.built = s;
	}
	orderKeys(e) {
		let { groupOrder: n } = this.config, r = e.filter((e) => e !== t), i;
		if (typeof n == "function") i = [...r].sort(n);
		else if (n) {
			let e = (e) => {
				let t = n.indexOf(e);
				return t === -1 ? 2 ** 53 - 1 : t;
			};
			i = r.map((e, t) => ({
				key: e,
				index: t
			})).sort((t, n) => e(t.key) - e(n.key) || t.index - n.index).map((e) => e.key);
		} else i = r;
		return e.includes(t) ? [...i, t] : i;
	}
	initialApplied = /* @__PURE__ */ new Set();
	applyInitial(e) {
		if (this.initialApplied.has(e) || (this.initialApplied.add(e), this.hasSaved)) return;
		let t = this.config.initialCollapsed ?? "none";
		(t === "all" || t !== "none" && t.includes(e)) && this.collapsed.add(e);
	}
	shouldAutoExpand(e, t) {
		return this.query !== "" && t > 0 && this.config.autoExpandOnMatch !== !1 && !this.overrides.has(e);
	}
	persist() {
		this.config.storage?.save([...this.collapsed]);
	}
};
export { n as t };
