// packages/components/dist/components/tree-grid/tree-model.js
var e = /* @__PURE__ */ new WeakMap(), t = (t) => e.get(t), n = class {
	constructor(t, n) {
		e.set(this, {
			id: t,
			row: n,
			parent: void 0,
			children: [],
			filler: !1,
			loadState: "idle",
			loadedAt: 0,
			error: void 0,
			version: 0,
			leafHint: void 0,
			hasArray: !1,
			nextCursor: void 0,
			total: void 0,
			attempts: 0,
			synthetic: !1,
			loader: void 0,
			rangeTotal: void 0,
			slots: void 0
		}), Object.freeze(this);
	}
	get id() {
		return t(this).id;
	}
	get row() {
		return t(this).row;
	}
	get parent() {
		return t(this).parent;
	}
	get children() {
		return t(this).children;
	}
	get level() {
		let e = 0;
		for (let n = t(this).parent; n; n = t(n).parent) e++;
		return e;
	}
	get path() {
		let e = [];
		for (let n = t(this).parent; n; n = t(n).parent) e.unshift(t(n).id);
		return e;
	}
	get filler() {
		return t(this).filler;
	}
	get loadState() {
		return t(this).loadState;
	}
	get childrenLoaded() {
		return t(this).loadState === "loaded";
	}
	get version() {
		return t(this).version;
	}
}, r = (e, t) => {
	if (typeof e != "object" || !e) return;
	let n = e[t];
	if (n !== void 0 || !t.includes(".")) return n;
	let r = e;
	for (let e of t.split(".")) {
		if (typeof r != "object" || !r) return;
		r = r[e];
	}
	return r;
}, i = r, a = (e) => typeof e == "string" ? e : typeof e == "object" && e ? JSON.stringify(e) : String(e), o = (e) => typeof e == "object" && !!e && typeof e[Symbol.iterator] == "function", s = class extends Set {
	ver = 0;
	add(e) {
		return this.has(e) || this.ver++, super.add(e);
	}
	delete(e) {
		let t = super.delete(e);
		return t && this.ver++, t;
	}
	clear() {
		this.size && this.ver++, super.clear();
	}
}, c = class {
	host;
	roots = [];
	nodes = /* @__PURE__ */ new Map();
	expanded = new s();
	ver = 0;
	viewVersion;
	viewIdentity;
	flatStats = {
		strategy: "full",
		rowsTouched: 0,
		ms: 0,
		rebuilds: 0,
		last: void 0
	};
	flatCache;
	flatPending;
	dirtyAggregates = /* @__PURE__ */ new Set();
	opt = {};
	rev = 0;
	view;
	recalcCount = 0;
	childrenCalls = /* @__PURE__ */ new Map();
	source = [];
	bound = !1;
	token = 0;
	asyncQueue = [];
	asyncTimer;
	queued = [];
	dispatching = !1;
	destroyed = !1;
	cacheOrder = [];
	constructor(e) {
		this.host = e;
	}
	mode() {
		let e = this.opt;
		return e.dataMode && e.dataMode !== "auto" ? e.dataMode : e.getDataPath || e.pathField ? "path" : e.parentIdField ? "flat" : "nested";
	}
	keyOf(e, t, n) {
		let i = this.opt, o = (i.getRowId ?? i.getNodeId)?.(e, t);
		if (o != null) return a(o);
		let s = r(e, i.idField ?? "id");
		return s == null ? (this.fallbackIds.add(n), !this.warnedFallback && i.expansionReconcile !== "identity" && (this.warnedFallback = !0, this.host.warn("rows have no id; set getRowId or idField so expansion survives data updates (falling back to object identity).")), n) : a(s);
	}
	bind(e) {
		this.rev++;
		let r = Array.isArray(e) ? e : [];
		this.identityOpen = new Set([...this.expanded].map((e) => this.nodes.get(e)?.row).filter((e) => typeof e == "object" && !!e)), this.fallbackIds = /* @__PURE__ */ new Set();
		let i = this.mode(), a = new Map(this.nodes), o = {
			orphans: [],
			cycles: [],
			duplicates: []
		}, s = /* @__PURE__ */ new Map(), c = [], l = [];
		this.childrenCalls = /* @__PURE__ */ new Map();
		let u = (e, r, i) => {
			let c = e;
			if (s.has(c)) {
				o.duplicates.push(e);
				let t = s.get(e);
				this.host.emit("duplicate-row-id", {
					id: e,
					rows: [t.row, r]
				}), this.host.warn(`duplicate row id "${e}"; the second row gets a suffix.`);
				let n = 2;
				for (; s.has(`${e}~${n}`);) n++;
				c = `${e}~${n}`;
			}
			let u = a.get(c);
			if (u) {
				let e = t(u);
				e.row !== r && !e.synthetic && (l.push({
					node: u,
					previous: e.row
				}), e.version++), e.row = r, e.children = [], e.filler = !1, e.hasArray = !1, e.leafHint = void 0, e.loadState !== "loading" && !e.loader && (e.loadState = "idle");
			} else u = new n(c, r);
			return t(u).parent = i, s.set(c, u), u;
		};
		c = i === "nested" ? this.buildNested(r, u) : i === "flat" ? this.buildFlat(r, u, s, o) : this.buildPath(r, u, o), this.nodes.clear();
		for (let [e, t] of s) this.nodes.set(e, t);
		this.roots = c, this.source = r;
		for (let [e, n] of a) {
			let r = t(n);
			s.has(e) || r.synthetic;
		}
		let d = [];
		for (let e of [...this.expanded]) this.nodes.has(e) || (this.expanded.delete(e), d.push(e));
		if (this.fallbackIds.size && this.identityOpen.size) for (let e of this.nodes.values()) this.fallbackIds.has(e.id) && this.identityOpen.has(t(e).row) && this.expanded.add(e.id);
		let f = !this.bound;
		!f && d.length && this.host.emit("expansion-state-change", {
			reason: "data",
			expanded: [],
			collapsed: [],
			removed: d
		}), this.bound = !0, this.applyDefaultExpansion(f);
		for (let { node: e, previous: t } of l) this.markDirty(e), this.host.emit("row-data-changed", {
			id: e.id,
			row: e.row,
			previous: t
		});
		this.recalcCount++;
		let p = 0;
		for (let e of this.nodes.values()) p = Math.max(p, e.level);
		let m = {
			count: this.nodes.size,
			maxDepth: this.nodes.size ? p + 1 : 0
		};
		return this.host.emit("data-integrity-report", o), this.host.emit("data-bound", m), this.roots.length || this.host.emit("data-empty", {}), this.touch(), m;
	}
	buildNested(e, n) {
		let i = this.opt, a = [];
		i.getChildren && i.childrenField && this.host.warn("getChildren and childrenField are both set; getChildren wins.");
		let s = /* @__PURE__ */ new Set(), c = i.childrenField ?? "children", l = i.maxChildren ?? 1e5, u = [{
			rows: e,
			parent: void 0,
			into: a,
			idx: 0
		}];
		for (; u.length;) {
			let e = u[u.length - 1];
			if (e.idx >= e.rows.length) {
				u.pop();
				continue;
			}
			let a = e.idx++, d = e.rows[a], f = e.parent ? `${e.parent.id}/${a}` : String(a), p = !1;
			typeof d == "object" && d && (s.has(d) && (p = !0, this.host.warn("the same object appears twice in the tree; identity falls back to the path.")), s.add(d));
			let m = p ? f : this.keyOf(d, e.parent, f), h = n(m, d, e.parent);
			e.into.push(h);
			let g = t(h), _;
			try {
				let e;
				if (i.getChildren) {
					if (this.childrenCalls.set(d, (this.childrenCalls.get(d) ?? 0) + 1), e = i.getChildren(d), e && typeof e.then == "function") throw Error("getChildren returned a Promise; use loadChildren for asynchronous children.");
				} else e = r(d, c);
				if (e == null) _ = void 0;
				else if (Array.isArray(e)) _ = e, g.hasArray = !0;
				else if (o(e) && typeof e != "string") {
					_ = [];
					for (let t of e) {
						if (_.length >= l) {
							this.host.warn(`maxChildren (${l}) reached; the rest is ignored.`);
							break;
						}
						_.push(t);
					}
					g.hasArray = !0;
				} else this.host.warn(`"${c}" of row "${m}" is not an array; the row is a leaf.`);
			} catch (e) {
				g.loadState = "error", g.error = e, this.host.emit("data-error", {
					id: m,
					error: e
				});
			}
			_ && _.length && u.push({
				rows: _,
				parent: h,
				into: g.children,
				idx: 0
			});
		}
		return a;
	}
	buildFlat(e, n, i, o) {
		let s = this.opt, c = s.idField ?? "id", u = s.parentIdField ?? "parentId", d = (e) => (s.idNormalization ?? "string") === "string" && e != null ? a(e) : e, f = s.rootParentValue === void 0 || s.rootParentValue === null ? void 0 : d(s.rootParentValue), p = [], m = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
		e.forEach((e, t) => {
			let i = r(e, c), a = n(this.keyOf(e, void 0, String(t)), e, void 0);
			p.push(a);
			let o = d(i ?? a.id);
			m.has(o) || m.set(o, a), h.set(a, d(r(e, u)));
		});
		let g = (e) => f === void 0 ? e == null : e === f, _ = /* @__PURE__ */ new Map(), v = [];
		for (let e of p) {
			let t = h.get(e);
			if (g(t)) _.set(e, void 0);
			else {
				let n = m.get(t);
				n ? _.set(e, n) : (v.push(e), _.set(e, void 0));
			}
		}
		let y = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Set();
		for (let e of p) {
			if (y.get(e)) continue;
			let t = [], n = e;
			for (; n && !y.get(n);) y.set(n, 1), t.push(n), n = _.get(n);
			if (n && y.get(n) === 1) {
				let e = t.slice(t.indexOf(n));
				if (o.cycles.push(e.map((e) => e.id)), s.cyclePolicy === "throw") throw Object.assign(/* @__PURE__ */ Error(`cycle: ${e.map((e) => e.id).join(" > ")}`), {
					name: "TreeCycleError",
					cycle: e.map((e) => e.id)
				});
				s.cyclePolicy === "drop" ? e.forEach((e) => b.add(e)) : _.set(e[0], void 0);
			}
			for (let e of t) y.set(e, 2);
		}
		if (v.length) {
			for (let e of v) o.orphans.push(e.id);
			if (s.orphanPolicy === "throw") throw Object.assign(/* @__PURE__ */ Error(`orphans: ${o.orphans.join(", ")}`), {
				name: "TreeOrphanError",
				orphans: o.orphans
			});
			if (s.orphanPolicy === "drop") v.forEach((e) => b.add(e));
			else if (s.orphanPolicy === "group") {
				let e = n(l, { name: s.orphanGroupLabel ?? "Orphans" }, void 0);
				t(e).synthetic = !0;
				for (let t of v) _.set(t, e);
				p.unshift(e), p.push(p.shift());
			}
		}
		for (let e of b) i.delete(e.id);
		let x = [];
		for (let e of p) {
			if (b.has(e)) continue;
			let n = _.get(e);
			n && !b.has(n) ? (t(e).parent = n, t(n).children.push(e)) : (t(e).parent = void 0, x.push(e));
		}
		if (s.siblingOrder === "idAscending") {
			let e = (e, t) => e.id.localeCompare(t.id, void 0, { numeric: !0 });
			x.sort(e);
			for (let n of p) t(n).children.sort(e);
		}
		return x;
	}
	buildPath(e, n, i) {
		let a = this.opt, o = a.pathSeparator ?? "/", s = a.caseSensitivePaths !== !1, c = [], l = /* @__PURE__ */ new Map(), u = (e) => {
			let t = a.getDataPath ? a.getDataPath(e) : r(e, a.pathField ?? "path");
			return (Array.isArray(t) ? t.map(String) : typeof t == "string" ? t.split(o) : []).filter((e) => e !== "");
		}, d = (e) => JSON.stringify(s ? e : e.map((e) => e.toLowerCase())), f = (e, r) => {
			let i = e.slice(0, r), s = d(i), u = l.get(s);
			if (u) return u;
			let p = r > 1 ? f(e, r - 1) : void 0, m = i.join(o), h = a.fillerRowFactory ? a.fillerRowFactory(i, m) : {
				name: i[i.length - 1],
				path: m
			};
			u = n(`path:${m}`, h, p);
			let g = t(u);
			return g.filler = !0, g.synthetic = !1, l.set(s, u), (p ? t(p).children : c).push(u), u;
		};
		for (let r of e) {
			let e = u(r);
			if (!e.length) {
				let e = n(this.keyOf(r, void 0, `row:${c.length}`), r, void 0);
				c.push(e);
				continue;
			}
			let i = d(e), a = l.get(i);
			if (a && t(a).filler) {
				let e = t(a), n = e.id, i = this.keyOf(r, e.parent, n);
				e.row = r, e.filler = !1, i !== n && this.renameNode(a, i);
				continue;
			}
			let s = e.length > 1 ? f(e, e.length - 1) : void 0;
			a && this.host.warn(`two records have the path "${e.join(o)}".`);
			let p = `path:${e.join(o)}`, m = n(this.keyOf(r, s, p), r, s);
			a || l.set(i, m), (s ? t(s).children : c).push(m);
		}
		return c;
	}
	renameNode(e, n) {
		let r = t(e);
		this.nodes.delete(r.id), this.expanded.delete(r.id) && this.expanded.add(n), r.id = n, this.nodes.set(n, e);
	}
	applyDefaultExpansion(e) {
		let n = this.opt, i = n.defaultExpandDepth ?? 0, a = new Set(n.initialExpandedRowIds ?? []), o = n.expandedField, s = [], c = (c) => {
			let l = t(c);
			if (this.isLeafNode(c) || this.known.has(l.id)) return;
			let u;
			u = a.size ? a.has(l.id) : n.persistedExpanded && e ? n.persistedExpanded.includes(l.id) : o && r(l.row, o) !== void 0 ? !!r(l.row, o) : i === -1 ? !this.isLazy(c) : c.level < i && (!this.isLazy(c) || !!n.autoLoadOnDefaultExpand), u && (this.expanded.add(l.id), s.push(l.id));
		};
		for (let e of this.nodes.values()) c(e);
		for (let e of this.nodes.values()) this.known.add(t(e).id);
		if (e && this.host.emit("expansion-state-change", {
			reason: "init",
			expanded: s,
			collapsed: [],
			removed: []
		}), n.autoLoadOnDefaultExpand) for (let e of s) {
			let t = this.nodes.get(e);
			t && this.isLazy(t) && this.loadNode(t);
		}
	}
	known = /* @__PURE__ */ new Set();
	identityOpen = /* @__PURE__ */ new Set();
	fallbackIds = /* @__PURE__ */ new Set();
	warnedFallback = !1;
	isLazy(e) {
		let n = t(e);
		return !!this.opt.loadChildren && n.loadState !== "loaded" && !n.children.length;
	}
	isLeafNode(e) {
		let n = this.opt, i = t(e);
		if (i.synthetic && i.children.length) return !1;
		if (n.isLeaf) return !!n.isLeaf(i.row, e.level);
		if (n.loadChildren && i.loadState === "loaded" && !i.children.length && !i.slots) return !0;
		if (n.loadChildrenRange && n.childCountField) return !(Number(r(i.row, n.childCountField)) > 0);
		if (n.hasChildren) {
			let e = n.hasChildren(i.row);
			if (typeof e == "boolean" || (e !== void 0 && this.host.warn("hasChildren returned a non-boolean value; it is coerced."), e !== void 0)) return !e;
		}
		if (n.hasChildrenField) {
			let e = r(i.row, n.hasChildrenField);
			if (e !== void 0) return !e;
		}
		return i.children.length ? !1 : n.loadChildren ? i.loadState === "loaded" ? i.children.length === 0 : i.loadState === "error" || i.loadState === "loading" ? !1 : n.childCountField && typeof r(i.row, n.childCountField) == "number" ? r(i.row, n.childCountField) <= 0 : !1 : !(i.hasArray && n.emptyChildrenAsLeaf === !1);
	}
	isExpandable(e) {
		return !this.isLeafNode(e);
	}
	getNode(e) {
		return this.nodes.get(String(e));
	}
	forEachNode(e) {
		for (let t of this.roots) this.walkSubtree(t, (t) => (e(t), !0));
	}
	walkSubtree(e, n) {
		let r = [e];
		for (; r.length;) {
			let e = r.pop();
			if (n(e) === !1) return;
			let i = t(e).children;
			for (let e = i.length - 1; e >= 0; e--) r.push(i[e]);
		}
	}
	findNodes(e) {
		let t = [];
		return this.forEachNode((n) => {
			e(n) && t.push(n);
		}), t;
	}
	getAncestors(e) {
		let t = [];
		for (let n = this.nodes.get(String(e))?.parent; n; n = n.parent) t.unshift(n);
		return t;
	}
	markDirty(e) {
		for (let n = e; n; n = t(n).parent) this.dirtyAggregates.add(t(n).id);
	}
	touch() {
		this.ver++, this.host.changed();
	}
	flatKey() {
		return `${this.rev}|${this.expanded.ver}|${this.viewVersion?.() ?? ""}|${+!!this.view}`;
	}
	rows() {
		let e = typeof performance > "u" ? 0 : performance.now(), t = this.flatKey(), n = this.flatCache;
		if (n && n.key === t && n.ver === this.ver) return n.rows;
		let r = this.flatPending;
		this.flatPending = void 0;
		let i = this.opt.flattenStrategy ?? "incremental", a;
		return r && n && r.cache === n && i === "incremental" && (!this.view || this.viewIdentity?.()) && !(this.opt.loadChildrenRange && this.opt.childCountField) && n.rev === this.rev && n.ev + 1 === this.expanded.ver && (a = this.spliceRows(n.rows, r.id, r.open)), a ? this.flatStats.strategy = "incremental" : (a = this.flatten(this.view ? this.view.list(this.roots, void 0) : this.roots, 1), this.flatStats.rowsTouched = a.length, this.flatStats.strategy = "full", this.flatStats.rebuilds++), this.flatStats.ms = (typeof performance > "u" ? 0 : performance.now()) - e, this.flatCache = {
			key: t,
			rows: a,
			ver: this.ver,
			ev: this.expanded.ver,
			rev: this.rev
		}, a;
	}
	spliceRows(e, t, n) {
		let r = e.findIndex((e) => e.key === t && e.kind === "node");
		if (r < 0) return;
		let i = e[r].node, a = e[r].level, o = e.slice();
		if (n) {
			let e = this.flatten([i], a).slice(1);
			o.splice(r + 1, 0, ...e), this.flatStats.rowsTouched = e.length;
		} else {
			let e = r + 1;
			for (; e < o.length && o[e].level > a;) e++;
			o.splice(r + 1, e - r - 1), this.flatStats.rowsTouched = e - r - 1;
		}
		return this.flatStats.last = {
			id: t,
			open: n
		}, o;
	}
	flatten(e, n) {
		let i = [];
		this.opt;
		let a = [{
			list: e,
			i: 0,
			level: n
		}];
		for (; a.length;) {
			let e = a[a.length - 1];
			if (e.i >= e.list.length) {
				a.pop(), e.parent && this.tailRows(e.parent, e.level, i);
				continue;
			}
			let n = e.list[e.i], o = t(n);
			if (i.push({
				kind: "node",
				node: n,
				level: e.level,
				posinset: e.i + 1,
				setsize: e.parent ? t(e.parent).total ?? e.list.length : e.list.length,
				key: o.id
			}), e.i++, this.expanded.has(o.id) && !this.isLeafNode(n)) {
				if (this.opt.loadChildrenRange && this.opt.childCountField) {
					let a = Number(r(o.row, this.opt.childCountField)) || 0;
					o.rangeTotal = a, o.slots ??= [];
					for (let r = 0; r < a; r++) {
						let s = o.slots[r];
						i.push(s ? {
							kind: "node",
							node: s,
							level: e.level + 1,
							posinset: r + 1,
							setsize: a,
							key: t(s).id
						} : {
							kind: "placeholder",
							node: n,
							level: e.level + 1,
							posinset: r + 1,
							setsize: a,
							key: `${o.id}#placeholder${r}`
						});
					}
				} else o.children.length ? a.push({
					list: this.view ? this.view.list(o.children, n) : o.children,
					i: 0,
					level: e.level + 1,
					parent: n
				}) : this.tailRows(n, e.level + 1, i);
			}
		}
		return i;
	}
	tailRows(e, n, r) {
		let i = t(e), a = (t) => ({
			kind: t,
			node: e,
			level: n,
			posinset: 1,
			setsize: 1,
			key: `${i.id}#${t}`
		});
		i.loadState === "loading" && !i.children.length ? r.push(a("loading")) : i.loadState === "error" && !i.loader ? r.push(a("error")) : !i.children.length && (i.loadState === "loaded" || i.hasArray || this.opt.hasChildren || this.opt.hasChildrenField) && r.push(a("empty")), i.nextCursor !== void 0 && i.loadState === "loaded" && r.push(a("loadMore"));
	}
	isExpanded(e) {
		return this.expanded.has(String(e));
	}
	setExpanded(e, t, n = "api") {
		let r = this.nodes.get(String(e));
		if (!r) return this.host.warn(`no row with id "${e}".`), !1;
		if (this.dispatching) return this.queued.push(() => void this.setExpanded(e, t, n)), this.expanded.has(r.id);
		if (t && this.isLeafNode(r)) return !1;
		if (this.expanded.has(r.id) === t) return t;
		let i = {
			rowId: r.id,
			row: r.row,
			level: r.level,
			source: n
		}, a = t ? "before-row-expand" : "before-row-collapse";
		this.dispatching = !0;
		try {
			if (!this.host.emit(a, i, !0)) return this.expanded.has(r.id);
		} finally {
			this.endDispatch();
		}
		let o = this.opt[t ? "beforeRowExpand" : "beforeRowCollapse"], s = (0, this.opt.guard)?.(t ? "expand" : "collapse", i, r.id), c = o?.(i), l = s === void 0 || s === !0 ? c : s !== !1 && Promise.resolve(s).then((e) => e !== !1 && c);
		return l && typeof l.then == "function" ? l.then((e) => e === !1 ? this.expanded.has(r.id) : this.commitExpand(r, t, i)) : l === !1 ? this.expanded.has(r.id) : this.commitExpand(r, t, i);
	}
	endDispatch() {
		this.dispatching = !1;
	}
	commitExpand(e, n, r) {
		if (this.expanded.has(e.id) === n) return n;
		let i = this.flatCache && this.flatCache.key === this.flatKey() && this.flatCache.ver === this.ver ? this.flatCache : void 0;
		if (n) this.expanded.add(e.id);
		else {
			this.expanded.delete(e.id);
			let n = t(e);
			n.loadState === "loading" && n.loader && this.opt.abortOnCollapse && this.abortLoad(e, "collapsed");
		}
		this.dispatching = !0;
		try {
			this.host.emit(n ? "row-expand" : "row-collapse", r), this.host.emit("expansion-state-change", {
				reason: n ? "expand" : "collapse",
				expanded: n ? [e.id] : [],
				collapsed: n ? [] : [e.id],
				source: r.source
			});
		} finally {
			this.endDispatch();
		}
		this.flatPending = i ? {
			cache: i,
			id: e.id,
			open: n
		} : void 0, this.touch(), n && this.isLazy(e) && t(e).loadState === "idle" ? this.loadNode(e) : n && t(e).loadState === "error" ? this.retryNodeLoad(e.id) : n && this.needsRefetch(e) && this.loadNode(e, { force: !0 });
		let a = this.queued.splice(0);
		for (let e of a) e();
		return n;
	}
	setMany(e, t, n, r) {
		let i = [];
		for (let e of n) {
			let n = this.nodes.get(e);
			if (n && !this.isLeafNode(n)) {
				if (t) {
					if (this.isLazy(n) && !this.opt.loadChildren) continue;
					this.expanded.has(e) || i.push(e), this.expanded.add(e);
				} else this.expanded.delete(e) && i.push(e);
			}
		}
		return this.host.emit("expansion-state-change", {
			reason: e,
			expanded: t ? i : [],
			collapsed: t ? [] : i,
			ids: i,
			...r ? { source: r } : {}
		}), this.touch(), i;
	}
	applyTransaction(e) {
		let i = this.opt, o = {
			added: [],
			updated: [],
			removed: [],
			moved: [],
			notFound: [],
			rejected: []
		}, s = (e) => typeof e == "string" || typeof e == "number" ? String(e) : this.keyOf(e, void 0, "");
		for (let t of e.remove ?? []) {
			let e = s(t), n = this.nodes.get(e);
			n ? this.removeNode(n, o) : o.notFound.push(e);
		}
		for (let n of e.update ?? []) {
			let e = s(n), r = this.nodes.get(e);
			if (!r) {
				o.notFound.push(e);
				continue;
			}
			let i = t(r), a = i.row;
			i.row = n, i.version++, this.markDirty(r), o.updated.push(r), this.host.emit("row-data-changed", {
				id: e,
				row: n,
				previous: a
			});
		}
		let c = this.mode();
		(e.add ?? []).forEach((s, l) => {
			let u;
			if (e.parentId !== void 0 && e.parentId !== null) u = this.nodes.get(String(e.parentId));
			else if (c === "flat") {
				let e = r(s, i.parentIdField ?? "parentId");
				e != null && (u = this.nodes.get(a(e)));
			} else if (c === "path") {
				let e = this.pathOf(s);
				for (let t = e.length - 1; t > 0 && !u; t--) u = this.nodes.get(`path:${e.slice(0, t).join(i.pathSeparator ?? "/")}`);
			}
			let d = this.keyOf(s, u, `row:${this.nodes.size + l}`), f = this.nodes.has(d) ? `${d}~2` : d;
			this.nodes.has(d) && (this.host.emit("duplicate-row-id", {
				id: d,
				rows: [this.nodes.get(d).row, s]
			}), this.host.warn(`duplicate row id "${d}".`));
			let p = new n(f, s);
			this.nodes.set(f, p);
			let m = u ? t(u).children : this.roots;
			t(p).parent = u;
			let h = e.addIndex === void 0 ? m.length : Math.min(e.addIndex + l, m.length);
			m.splice(h, 0, p), this.writeBackAdd(p, u), this.markDirty(p), o.added.push(p);
		});
		for (let t of e.move ?? []) this.moveNode(t, o);
		return this.finishTransaction(o), o;
	}
	pathOf(e) {
		let t = this.opt, n = t.getDataPath ? t.getDataPath(e) : r(e, t.pathField ?? "path");
		return (Array.isArray(n) ? n.map(String) : typeof n == "string" ? n.split(t.pathSeparator ?? "/") : []).filter((e) => e !== "");
	}
	writeBackAdd(e, n) {
		let r = e.row;
		if (this.mode() === "nested" && n && !this.opt.getChildren) {
			let e = this.opt.childrenField ?? "children", i = t(n).row;
			if (i && typeof i == "object") {
				let a = i[e];
				Array.isArray(a) ? a.includes(r) || a.push(r) : i[e] = [r], t(n).hasArray = !0;
			}
		}
		this.mode() === "flat" && this.source.push(r);
	}
	removeNode(e, n) {
		let r = t(e);
		r.loader && this.abortLoad(e, "removed"), this.walkSubtree(e, (r) => {
			this.nodes.delete(t(r).id), this.expanded.delete(t(r).id), r !== e && n.removed.push(r);
		}), n.removed.unshift(e);
		let i = r.parent ? t(r.parent).children : this.roots, a = i.indexOf(e);
		if (a >= 0 && i.splice(a, 1), r.parent) {
			let e = t(r.parent).row, i = this.opt.childrenField ?? "children";
			this.mode() === "nested" && e && Array.isArray(e[i]) && (e[i] = e[i].filter((e) => e !== r.row)), this.markDirty(r.parent), t(r.parent).filler && !t(r.parent).children.length && this.removeNode(r.parent, n);
		}
		let o = this.source.indexOf(r.row);
		o >= 0 && this.mode() !== "nested" && this.source.splice(o, 1);
	}
	moveNode(e, n) {
		let r = this.nodes.get(String(e.id));
		if (!r) {
			n.rejected.push({
				id: String(e.id),
				reason: "notFound"
			}), n.notFound.push(String(e.id));
			return;
		}
		let i = e.newParentId === null || e.newParentId === void 0 ? void 0 : this.nodes.get(String(e.newParentId));
		if (e.newParentId !== null && e.newParentId !== void 0 && !i) {
			n.rejected.push({
				id: r.id,
				reason: "notFound"
			});
			return;
		}
		for (let e = i; e; e = t(e).parent) if (e === r) {
			n.rejected.push({
				id: r.id,
				reason: "cycle"
			});
			return;
		}
		if (this.opt.canMove && !this.opt.canMove(r, i)) {
			n.rejected.push({
				id: r.id,
				reason: "vetoed"
			});
			return;
		}
		let a = t(r), o = a.parent, s = a.parent ? t(a.parent).children : this.roots;
		s.splice(s.indexOf(r), 1), a.parent && this.markDirty(a.parent);
		let c = i ? t(i).children : this.roots, l = Math.max(0, Math.min(e.index ?? c.length, c.length));
		c.splice(l, 0, r), a.parent = i, this.markDirty(r), this.mirrorChildren(s, o), this.mirrorChildren(c, i);
		let u = a.row;
		this.mode() === "flat" && u && typeof u == "object" && (u[this.opt.parentIdField ?? "parentId"] = i ? i.id : this.opt.rootParentValue ?? null), n.moved.push(r), this.host.emit("row-moved", {
			id: r.id,
			newParentId: i?.id ?? null,
			index: l
		});
	}
	mirrorChildren(e, n) {
		if (this.mode() !== "nested" || this.opt.getChildren) return;
		let r = e.map((e) => t(e).row);
		if (e === this.roots) {
			this.source.length = 0, this.source.push(...r);
			return;
		}
		let i = n, a = i ? t(i).row : void 0;
		a && typeof a == "object" && (a[this.opt.childrenField ?? "children"] = r, t(i).hasArray = !0);
	}
	finishTransaction(e) {
		this.rev++, this.recalcCount++, this.host.emit("transaction-applied", {
			added: e.added.map((e) => e.id),
			updated: e.updated.map((e) => e.id),
			removed: e.removed.map((e) => e.id),
			moved: e.moved.map((e) => e.id),
			notFound: e.notFound
		}), (e.added.length || e.removed.length || e.moved.length) && this.host.emit("data-integrity-report", {
			orphans: [],
			cycles: [],
			duplicates: []
		}), this.touch();
	}
	applyTransactionAsync(e) {
		return new Promise((t, n) => {
			this.asyncQueue.push({
				tx: e,
				resolve: t,
				reject: n
			}), this.asyncTimer === void 0 && (this.asyncTimer = setTimeout(() => this.flushAsyncTransactions(), this.waitMs()));
		});
	}
	waitMs() {
		let e = this.opt.asyncTransactionWaitMs;
		return e === "frame" ? 16 : this.opt.asyncTransactionWaitMillis ?? (typeof e == "number" ? e : 50);
	}
	flushAsyncTransactions() {
		clearTimeout(this.asyncTimer), this.asyncTimer = void 0;
		let e = this.asyncQueue.splice(0);
		if (!e.length) return;
		let t = /* @__PURE__ */ new Map();
		for (let { tx: n } of e) for (let e of n.update ?? []) t.set(this.keyOf(e, void 0, ""), e);
		let n = /* @__PURE__ */ new Set(), r = this.recalcCount, i = [];
		this.host.changed.bind(this.host);
		for (let { tx: r } of e) {
			let e = (r.update ?? []).filter((e) => {
				let r = this.keyOf(e, void 0, "");
				return t.get(r) !== e || n.has(r) ? !1 : (n.add(r), !0);
			});
			i.push(this.applyTransaction({
				...r,
				update: e
			}));
		}
		this.recalcCount = r + 1, e.forEach((e, t) => e.resolve(i[t])), this.host.emit("async-transactions-flushed", { count: e.length });
	}
	needsRefetch(e) {
		let n = this.opt, r = t(e);
		return r.loadState !== "loaded" || !n.loadChildren || n.childCacheTtlMs === void 0 ? !1 : Date.now() - r.loadedAt >= n.childCacheTtlMs;
	}
	retryDelay(e) {
		let t = this.opt.childLoadRetry ?? {}, n = t.baseMs ?? 100, r = t.backoff === "fixed" ? n : n * 2 ** (e - 1);
		return Math.min(r, t.maxMs ?? 3e4);
	}
	retryDelayFor(e) {
		return this.retryDelay(e);
	}
	abortLoad(e, n) {
		let r = t(e);
		r.loader && (r.loader.abort.abort(), r.loader = void 0, this.inflight.delete(r.id), r.loadState === "loading" && (r.loadState = r.children.length ? "loaded" : "idle"), this.host.emit("children-load-aborted", {
			id: r.id,
			reason: n
		}));
	}
	inflight = /* @__PURE__ */ new Map();
	loadNode(e, n = {}) {
		let r = this.opt, i = t(e);
		if (!r.loadChildren) return Promise.resolve();
		let a = this.inflight.get(i.id);
		if (a && !n.supersede) return a;
		if (i.loadState === "loaded" && !n.force && !n.more && !this.needsRefetch(e)) return Promise.resolve();
		a && this.abortLoad(e, "superseded");
		let o = new AbortController(), s = ++this.token;
		i.loader = {
			token: s,
			abort: o
		};
		let c = i.children.length > 0;
		i.loadState = "loading", i.attempts = 0, this.host.emit("children-load-start", { id: i.id }), this.touch();
		let l = n.more ? i.nextCursor : void 0, u = (async () => {
			let t = r.childLoadRetry, a;
			for (;;) {
				i.attempts++;
				try {
					let t = await r.loadChildren(e, {
						signal: o.signal,
						cursor: l,
						pageSize: r.childPageSize
					});
					if (!i.loader || i.loader.token !== s || this.destroyed) return;
					let a = Array.isArray(t) ? { rows: t } : t;
					this.acceptChildren(e, a, !!n.more, c);
					return;
				} catch (e) {
					if (o.signal.aborted || !i.loader || i.loader.token !== s) return;
					a = e;
					let n = !t?.isRetryable || t.isRetryable(e);
					if (!t || !n || i.attempts > (t.count ?? 0)) break;
					if (await new Promise((e) => setTimeout(e, this.retryDelay(i.attempts))), !i.loader || i.loader.token !== s) return;
				}
			}
			i.loader = void 0, i.loadState = "error", i.error = a, this.host.emit("children-load-error", {
				id: i.id,
				rowId: i.id,
				error: a,
				attempts: i.attempts,
				attempt: i.attempts
			}), this.touch();
		})().finally(() => {
			this.inflight.get(i.id) === u && this.inflight.delete(i.id);
		});
		return this.inflight.set(i.id, u), u;
	}
	acceptChildren(e, i, a, o) {
		this.rev++;
		let s = t(e);
		s.loader = void 0;
		let c = new Map(s.children.map((e) => [e.id, e])), l = [];
		i.rows.forEach((i, u) => {
			let d = this.keyOf(i, e, `${s.id}/${(a ? s.children.length : 0) + u}`), f = c.get(d) ?? this.nodes.get(d), p;
			if (f && (o || a) && t(f).parent === e) {
				p = f;
				let e = t(p);
				e.row !== i && e.version++, e.row = i;
			} else {
				let e = d;
				if (this.nodes.has(e)) {
					this.host.emit("duplicate-row-id", {
						id: e,
						rows: [this.nodes.get(e).row, i]
					}), this.host.warn(`duplicate row id "${e}".`);
					let t = 2;
					for (; this.nodes.has(`${e}~${t}`);) t++;
					e = `${e}~${t}`;
				}
				p = new n(e, i), this.nodes.set(e, p);
			}
			let m = t(p);
			m.parent = e;
			let h = this.opt.getChildren ? this.opt.getChildren(i) : r(i, this.opt.childrenField ?? "children");
			m.hasArray = Array.isArray(h), l.push(p);
		});
		let u = a ? s.children : [];
		if (!a) for (let [e, t] of c) l.includes(t) || this.dropSubtree(t, e);
		if (!a && this.opt.preserveExpansionOnReload === !1) for (let e of l) this.walkSubtree(e, (e) => {
			this.expanded.delete(t(e).id);
		});
		s.children = [...u, ...l], s.nextCursor = i.nextCursor ?? void 0, s.total = i.totalCount, s.loadState = "loaded", s.loadedAt = Date.now(), s.error = void 0, this.touchCache(s.id), this.markDirty(e), this.host.emit("children-loaded", {
			id: s.id,
			count: l.length,
			total: i.totalCount
		}), this.touch(), this.evict();
	}
	dropSubtree(e, n) {
		this.walkSubtree(e, (e) => {
			this.nodes.delete(t(e).id), this.expanded.delete(t(e).id);
		});
	}
	touchCache(e) {
		this.cacheOrder = this.cacheOrder.filter((t) => t !== e), this.cacheOrder.push(e);
	}
	evict() {
		let e = this.opt.maxCachedNodes;
		if (!e) return;
		let n = new Set(this.rows().map((e) => e.node.id));
		for (let r of [...this.cacheOrder]) {
			if (this.cacheOrder.length <= e) break;
			let i = this.nodes.get(r);
			i ? this.expanded.has(r) || t(i).children.some((e) => n.has(e.id)) || (this.invalidateNode(r), this.cacheOrder = this.cacheOrder.filter((e) => e !== r), this.host.emit("cache-evict", { id: r })) : this.cacheOrder = this.cacheOrder.filter((e) => e !== r);
		}
	}
	acceptRange(e, r, i) {
		this.rev++;
		let a = t(e);
		a.slots ??= [], i.forEach((i, o) => {
			let s = this.keyOf(i, e, `${a.id}/${r + o}`), c = this.nodes.get(s) ?? new n(s, i);
			t(c).parent = e, this.nodes.set(s, c), a.slots[r + o] = c;
		}), this.host.emit("range-loaded", {
			id: a.id,
			start: r,
			end: r + i.length
		}), this.touch();
	}
	invalidateNode(e) {
		this.rev++;
		let n = this.nodes.get(String(e));
		if (!n) return;
		let r = t(n);
		if (r.slots) {
			for (let e of r.slots) e && this.nodes.delete(t(e).id);
			r.slots = [];
		}
		for (let e of r.children) this.dropSubtree(e, e.id);
		r.children = [], r.loadState = "idle", r.nextCursor = void 0, r.total = void 0, this.touch();
	}
	invalidateAll() {
		for (let e of [...this.nodes.values()]) t(e).loadState === "loaded" && this.invalidateNode(e.id);
	}
	refreshNode(e) {
		let t = this.nodes.get(String(e));
		return t ? this.loadNode(t, {
			force: !0,
			supersede: !0
		}) : Promise.resolve();
	}
	retryNodeLoad(e) {
		let n = this.nodes.get(String(e));
		return n ? (t(n).loadState = "idle", t(n).attempts = 0, this.loadNode(n, { force: !0 })) : Promise.resolve();
	}
	loadMoreChildren(e) {
		let n = this.nodes.get(String(e));
		return !n || t(n).nextCursor === void 0 ? Promise.resolve() : this.loadNode(n, { more: !0 });
	}
	getExpansionState(e) {
		let t = [...this.expanded], n = {
			version: 1,
			expanded: t,
			routes: t.map((e) => {
				let t = this.nodes.get(e);
				return t ? [...t.path, e] : [e];
			})
		};
		return e !== void 0 && (n.focused = e), n;
	}
	async restoreExpansion(e) {
		let n = this.opt, r = [], i = [], a = [], o = n.maxRestoreDepth ?? 1e400, s = e.routes ?? (e.expanded ?? []).map((e) => [e]);
		return await Promise.all(s.map(async (e) => {
			for (let s = 0; s < e.length; s++) {
				let c = e[s], l = this.nodes.get(c);
				if (!l) {
					i.push(c);
					return;
				}
				if (s >= o || this.touched.has(c)) return;
				let u = s === e.length - 1 || !0;
				if (!this.isLeafNode(l) && u) {
					if (this.isLazy(l) && n.restoreLazyExpansion !== !1 && (await this.loadNode(l), l = this.nodes.get(c), l && t(l).loadState === "error")) {
						a.push(c);
						return;
					}
					this.expanded.has(c) || (this.expanded.add(c), r.push(c));
				}
			}
		})), this.touch(), this.host.emit("expansion-restored", {
			restored: r,
			missing: i,
			failed: a
		}), {
			restored: r,
			missing: i,
			failed: a
		};
	}
	touched = /* @__PURE__ */ new Set();
	destroy() {
		this.destroyed = !0;
		for (let e of this.nodes.values()) this.abortLoad(e, "destroyed");
		clearTimeout(this.asyncTimer);
		for (let e of this.asyncQueue.splice(0)) e.reject(Object.assign(/* @__PURE__ */ Error("destroyed"), { reason: "destroyed" }));
	}
}, l = "__orphans__";
export { a, i, n, t as r, c as t };
