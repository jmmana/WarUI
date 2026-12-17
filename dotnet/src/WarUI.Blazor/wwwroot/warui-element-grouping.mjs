import { n as e, t } from "./warui-popup-menu.mjs";
import { n } from "./warui-create-grid.mjs";
// ../gemini-lote3/packages/core/dist/grid/row-grouping.js
var r = (e) => typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" ? String(e) : e instanceof Date ? e.toISOString() : e == null ? "" : JSON.stringify(e), i = (e) => JSON.stringify(e.map((e) => e instanceof Date ? e.toISOString() : e ?? null)), a = (e, t) => e === t ? 0 : e == null ? 1 : t == null ? -1 : typeof e == "number" && typeof t == "number" ? e - t : e instanceof Date && t instanceof Date ? e.getTime() - t.getTime() : r(e).localeCompare(r(t), void 0, { numeric: !0 }), o = (e) => typeof e == "number" && Number.isFinite(e), s = (e, t = !1) => {
	let n = (e, n, r, i) => {
		let a = t ? r : 1;
		return o(n) && o(a) ? {
			sum: e.sum + i * n * a,
			weight: e.weight + i * a,
			count: e.count + i
		} : e;
	};
	return {
		init: () => ({
			sum: 0,
			weight: 0,
			count: 0
		}),
		add: (e, t, r) => n(e, t, r, 1),
		remove: (e, t, r) => n(e, t, r, -1),
		merge: (e, t) => ({
			sum: e.sum + t.sum,
			weight: e.weight + t.weight,
			count: e.count + t.count
		}),
		result: e
	};
}, c = (e) => ({
	init: () => void 0,
	add: (t, n) => o(n) ? t === void 0 ? n : e(t, n) : t,
	merge: (t, n) => t === void 0 ? n : n === void 0 ? t : e(t, n),
	result: (e) => e
}), l = {
	sum: s((e) => e.count ? e.sum : void 0),
	avg: s((e) => e.count ? e.sum / e.count : void 0),
	min: c(Math.min),
	max: c(Math.max),
	count: {
		init: () => 0,
		add: (e) => e + 1,
		remove: (e) => e - 1,
		merge: (e, t) => e + t,
		result: (e) => e
	},
	first: {
		init: () => void 0,
		add: (e, t) => e === void 0 ? t : e,
		result: (e) => e
	},
	last: {
		init: () => void 0,
		add: (e, t) => t,
		result: (e) => e
	},
	weightedSum: s((e) => e.count ? e.sum : void 0, !0),
	weightedAvg: s((e) => e.weight === 0 ? void 0 : e.sum / e.weight, !0)
};
Object.freeze(Object.keys(l));
function u(e) {
	let t = e.columns, n = new Map(t.map((e) => [e.id, e])), s = new Map(Object.entries(l)), c = e.onWarning ?? ((e) => console.warn(e)), u = /* @__PURE__ */ new Map(), d = (e) => typeof e == "string" ? e : e.id, f = (e, t) => {
		if (l[e]) throw Error(`Aggregator "${e}" is built in; pick another name.`);
		s.set(e, t), I();
	};
	for (let [t, n] of Object.entries(e.aggregators ?? {})) if (l[t]) throw Error(`Aggregator "${t}" is built in; pick another name.`);
	else s.set(t, n);
	let p = [...e.groupBy ?? []];
	for (let e of p) u.set(d(e), e);
	let m = new Map(e.rows.map((t) => [e.getRowId(t), t])), h = [...e.groupSort ?? []], g = [], _, v = "", y = e.displayMode ?? "singleColumn", b = e.locale ?? "en-US", x = e.subtotalPosition ?? "header", S = /* @__PURE__ */ new Set(), C = /* @__PURE__ */ new Set(), w, T = /* @__PURE__ */ new Set(), E = /* @__PURE__ */ new Map(), D, O;
	function k(e, t) {
		for (let n of E.get(e) ?? []) n(t);
	}
	let A = (e, t) => {
		let r = n.get(t);
		return r?.valueGetter ? r.valueGetter(e) : e[t];
	}, j = (e, t) => {
		if (typeof t != "string") return t.groupKeyGetter(e);
		let r = n.get(t);
		return r?.groupKeyGetter ? r.groupKeyGetter(e) : A(e, t);
	}, M = (e, t) => {
		let i = p[t], a = n.get(typeof i == "string" ? i : i?.columnId ?? ""), o = typeof i == "object" ? i.groupKeyFormatter : a?.groupKeyFormatter;
		return o ? o(e) : e == null || e === "" ? "(blank)" : r(e);
	}, N = (e, t, n) => ({
		key: e,
		path: t,
		level: n,
		rows: /* @__PURE__ */ new Map(),
		children: /* @__PURE__ */ new Map(),
		states: /* @__PURE__ */ new Map()
	}), P = (e, t, n) => {
		let r = D;
		r.rows.set(e, t), n?.add(r), p.forEach((a, o) => {
			let s = j(t, a), c = [...r.path, s], l = i([s]), u = r.children.get(l);
			u || r.children.set(l, u = N(s, c, o)), u.rows.set(e, t), n?.add(u), r = u;
		});
	}, F = () => {
		D = N(void 0, [], -1);
		for (let [e, t] of m) P(e, t);
		O = void 0;
	};
	function I() {
		let e = (t) => {
			t.cache = void 0, t.states.clear(), t.children.forEach(e);
		};
		D && e(D), O = void 0;
	}
	let ee = (e) => !v || t.some((t) => r(A(e, t.id)).toLowerCase().includes(v)), te = (t) => e.groupMatchShowsChildren === !0 && v !== "" && t.path.some((e, t) => M(e, t).toLowerCase().includes(v)), L = (t, n) => (!_ || _(t)) && (ee(t) || n !== void 0 && te(n) || e.groupMatchShowsChildren === !0 && v !== "" && p.some((e, n) => M(j(t, e), n).toLowerCase().includes(v))), R = (e) => g.length ? e.sort((e, t) => {
		for (let n of g) {
			let r = A(e, n.columnId), i = A(t, n.columnId), o = a(r, i);
			if (o) return n.direction === "asc" || r == null || i == null ? o : -o;
		}
		return 0;
	}) : e, z = (e) => {
		let t = [];
		for (let n of e.rows.values()) L(n) && t.push(n);
		return t;
	}, B = (e) => {
		if (typeof e == "string") {
			let t = s.get(e);
			return t || c(`Unknown aggregator "${e}".`), t && {
				name: e,
				def: t
			};
		}
		return "type" in e ? {
			name: e.type,
			def: s.get(e.type),
			weight: e.weightField
		} : {
			name: "custom",
			def: e
		};
	}, V = (t, n) => {
		let r = t.states.get(n.id);
		if (r !== void 0) return r;
		let i = B(n.aggregate);
		if (!i) return;
		let { def: a, name: o, weight: s } = i, c = a.init(), l = o === "first" || o === "last", u = e.aggregateScope === "all";
		if (a.merge && t.children.size && !l) for (let e of t.children.values()) c = a.merge(c, V(e, n));
		else {
			let r = u ? [...t.rows.values()] : z(t);
			l && e.firstLastOrder !== "source" && (r = R(r));
			for (let e of r) c = a.add(c, A(e, n.id), s === void 0 ? void 0 : A(e, s));
		}
		return t.states.set(n.id, c), c;
	}, H = (e) => {
		if (e.cache) return e.cache;
		let n = {};
		for (let r of t) {
			if (!r.aggregate) continue;
			let t = B(r.aggregate);
			if (!t) continue;
			let i = V(e, r);
			n[r.id] = i === void 0 ? void 0 : t.def.result(i);
		}
		return e.cache = n;
	}, U = (t, i, a) => {
		let s = n.get(t);
		if (!s?.aggregate) return "";
		let c = B(s.aggregate)?.name ?? "custom", l;
		return i == null || Number.isNaN(i) ? e.emptyAggregateText ?? "" : (l = s.aggregateFormatter ? s.aggregateFormatter(i, c, {
			columnId: t,
			...a
		}, b) : o(i) ? new Intl.NumberFormat(b, { maximumFractionDigits: 2 }).format(i) : r(i), s.aggregateLabel ? `${s.aggregateLabel} ${l}` : l);
	}, W = (t) => {
		let n = i(t.path);
		if (S.has(n)) return !0;
		if (C.has(n)) return !1;
		let r = w ?? e.defaultExpanded ?? !1;
		return typeof r == "number" ? t.level < r : r;
	}, ne = (e, t) => {
		let n = p[t], r = n === void 0 ? "" : d(n), i = h.filter((e) => e.column === r || e.by === "aggregate");
		return e.sort((e, t) => {
			for (let n of i) {
				let r = n.by === "key" ? a(e.key, t.key) : a(H(e)[n.column], H(t)[n.column]);
				if (r) return n.direction === "asc" ? r : -r;
			}
			return i.length ? 0 : a(e.key, t.key);
		});
	}, G = (e) => ({
		path: e.path,
		key: e.key,
		level: e.level,
		label: M(e.key, e.level),
		count: z(e).length,
		aggregates: H(e),
		expanded: W(e)
	}), K = (t) => ne([...t.children.values()].filter((t) => e.hideEmptyGroups === !1 || z(t).length > 0), t.level + 1), q = () => {
		if (O) return O;
		let t = [], n = (r) => {
			if (r.level === p.length - 1) {
				let n = R(z(r));
				n.forEach((i, a) => t.push({
					kind: "leaf",
					id: e.getRowId(i),
					level: r.level + 1,
					row: i,
					posinset: a + 1,
					setsize: n.length
				}));
				return;
			}
			let a = K(r);
			a.forEach((r, o) => {
				let s = G(r), c = {
					posinset: o + 1,
					setsize: a.length
				};
				t.push({
					kind: "group",
					id: `group:${i(r.path)}`,
					...s,
					...c
				}), s.expanded && n(r), (x === "footer" || x === "both") && (s.expanded || e.showFooterWhenCollapsed) && t.push({
					kind: "footer",
					id: `footer:${i(r.path)}`,
					...s,
					...c
				});
			});
		};
		n(D);
		let r = e.grandTotal ?? "none";
		if (r !== "none") {
			let e = {
				kind: "total",
				id: "total",
				level: 0,
				aggregates: H(D),
				count: z(D).length
			};
			r === "top" ? t.unshift(e) : t.push(e);
		}
		return O = t;
	}, J = () => {
		O = void 0, k("changed", void 0);
	}, re = () => ({
		version: 1,
		groupBy: p.map(d),
		expanded: [...S],
		collapsed: [...C],
		groupSort: h,
		displayMode: y
	}), Y = () => k("groupingStateChanged", re()), X = (e) => {
		let t = D;
		for (let n of e) t = t?.children.get(i([n]));
		return t;
	}, Z = (e, t) => {
		let n = X(e);
		if (!n || W(n) === t) return;
		let r = i(n.path);
		(t ? S : C).add(r), (t ? C : S).delete(r), J(), k("groupExpandedChanged", {
			path: n.path,
			expanded: t
		}), Y();
	}, Q = (e) => {
		w = e, S.clear(), C.clear(), J(), k("groupExpandedChanged", {
			path: void 0,
			expanded: typeof e == "number" ? void 0 : e
		}), Y();
	}, $ = (e) => {
		let t = !1;
		if (k("groupingChanged", {
			groupBy: e.map(d),
			previous: p.map(d),
			preventDefault: () => {
				t = !0;
			}
		}), t) return !1;
		p = [...e];
		for (let e of p) u.set(d(e), e);
		return S.clear(), C.clear(), F(), J(), Y(), !0;
	}, ie = (e, t) => {
		let n = X(e);
		return n ? [...n.rows].filter(([, e]) => t || L(e)).map(([e]) => e) : [];
	}, ae = () => {
		k("selectionChanged", { rowIds: [...T] }), J();
	};
	return F(), {
		on(e, t) {
			let n = E.get(e);
			return n || E.set(e, n = /* @__PURE__ */ new Set()), n.add(t), () => void n.delete(t);
		},
		getDisplayRows: q,
		getGroupBy: () => p.map(d),
		getLevels: () => p,
		setGroupBy: $,
		group(e) {
			return n.get(e)?.groupable === !1 || p.some((t) => d(t) === e) ? !1 : $([...p, u.get(e) ?? e]);
		},
		ungroup: (e) => $(p.filter((t) => d(t) !== e)),
		columnMenuItems(e) {
			if (n.get(e)?.groupable === !1) return [];
			let t = p.some((t) => d(t) === e), r = n.get(e)?.header ?? e;
			return [t ? {
				id: "ungroup",
				label: `Ungroup ${r}`,
				run: () => void this.ungroup(e)
			} : {
				id: "groupBy",
				label: `Group by ${r}`,
				run: () => void this.group(e)
			}];
		},
		getColumns() {
			let r = new Set(p.map((e) => typeof e == "string" ? e : e.columnId)), i = t.filter((t) => !(e.hideGroupedColumns && r.has(t.id))), a = e.groupColumnDef?.header ?? "Group", o = e.groupColumnDef?.width ?? 220;
			return [...!p.length || y === "fullWidthRow" ? [] : y === "singleColumn" ? [{
				id: "__group",
				header: a,
				width: o
			}] : p.map((e, t) => ({
				id: `__group${t}`,
				header: typeof e == "string" ? n.get(e)?.header ?? e : e.header ?? e.id,
				width: o
			})), ...i.map((e) => ({
				id: e.id,
				header: e.header ?? e.id,
				width: e.width ?? 130
			}))];
		},
		cellText(i, a) {
			let o = /^__group(\d*)$/u.exec(a);
			if (i.kind === "leaf") {
				if (o) return "";
				let e = A(i.row, a), t = n.get(a);
				return e == null ? "" : t?.valueFormatter?.(e) ?? r(e);
			}
			if (i.kind === "total") {
				if ((o || a === t[0]?.id) && !n.get(a)?.aggregate) return o?.[1] && o[1] !== "0" ? "" : e.grandTotalLabel ?? "Total";
			} else {
				if (o) return o[1] && Number(o[1]) !== i.level ? "" : i.kind === "footer" ? `Total ${i.label}` : `${i.label} (${i.count})`;
				if (!(i.kind === "footer" ? x !== "none" : x === "header" || x === "both")) return "";
			}
			return U(a, i.aggregates[a], {
				level: i.level,
				path: i.kind === "total" ? [] : i.path,
				count: i.count
			});
		},
		getDisplayMode: () => y,
		setDisplayMode(e) {
			y = e, J(), Y();
		},
		setSubtotalPosition(e) {
			x = e, J();
		},
		setLocale(e) {
			b = e, J();
		},
		setSort(e) {
			g = e, t.some((e) => e.aggregate === "first" || e.aggregate === "last") && I(), J();
		},
		setGroupSort(e) {
			h = [...e], J(), Y();
		},
		getGroupSort: () => h,
		setFilter(e) {
			_ = e, I(), J();
		},
		setQuickFilter(e) {
			v = e.trim().toLowerCase(), I(), J();
		},
		expand: (e) => Z(e, !0),
		collapse: (e) => Z(e, !1),
		toggle(e) {
			let t = X(e);
			t && Z(e, !W(t));
		},
		isExpanded(e) {
			let t = X(e);
			return t ? W(t) : !1;
		},
		expandAll: () => Q(!0),
		collapseAll: () => Q(!1),
		expandToLevel: (e) => Q(e),
		getGroupNode(e) {
			let t = X(e);
			return t && t !== D ? G(t) : void 0;
		},
		forEachGroup(e) {
			let t = (n) => {
				for (let r of K(n)) e(G(r), r.level), t(r);
			};
			t(D);
		},
		revealGroup(e, t = !0) {
			if (t) for (let t = 1; t < e.length; t++) Z(e.slice(0, t), !0);
			let n = `group:${i(e)}`;
			return q().findIndex((e) => e.id === n);
		},
		getGrandTotal: () => ({ ...H(D) }),
		formatAggregate: U,
		registerAggregator: f,
		getState: re,
		setState(e) {
			if (e.version !== 1) {
				c("Unsupported grouping state version.");
				return;
			}
			let t = e.groupBy.flatMap((e) => {
				let t = u.get(e) ?? (n.has(e) ? e : void 0);
				return t ? [t] : [];
			});
			t.length !== e.groupBy.length && c("Grouping state names columns that no longer exist."), p = t, h = [...e.groupSort], y = e.displayMode, F(), S.clear(), C.clear();
			let r = (e) => X(JSON.parse(e)) !== void 0;
			e.expanded.filter(r).forEach((e) => S.add(e)), e.collapsed.filter(r).forEach((e) => C.add(e)), J(), Y();
		},
		applyTransaction: (n) => {
			let r = /* @__PURE__ */ new Set(), i = [], a = [], o = (t) => {
				let n = m.get(t);
				if (!n) return;
				a.push([t, n]);
				let i = (n) => {
					if (n.rows.has(t)) {
						n.rows.delete(t), r.add(n);
						for (let [t, r] of n.children) i(r), !r.rows.size && e.hideEmptyGroups !== !1 && n.children.delete(t);
					}
				};
				i(D);
			}, s = (t) => {
				let n = e.getRowId(t);
				m.set(n, t), i.push([n, t]), P(n, t, r);
			};
			for (let e of n.remove ?? []) o(e), m.delete(e), T.delete(e);
			for (let t of n.update ?? []) o(e.getRowId(t)), s(t);
			for (let e of n.add ?? []) s(e);
			if (e.recalcMode === "full") F();
			else for (let e of r) {
				e.cache = void 0;
				for (let n of t) {
					let t = e.states.get(n.id);
					if (t === void 0 || !n.aggregate) continue;
					let r = B(n.aggregate);
					if (!r?.def.remove || _ || v) {
						e.states.delete(n.id);
						continue;
					}
					let { def: o, weight: s } = r, c = (t, r, i) => {
						let a = i;
						for (let [, i] of t) {
							if (!e.path.every((e, t) => Object.is(j(i, p[t]), e))) continue;
							let t = A(i, n.id), c = s === void 0 ? void 0 : A(i, s);
							a = r === "add" ? o.add(a, t, c) : o.remove(a, t, c);
						}
						return a;
					};
					e.states.set(n.id, c(i, "add", c(a, "remove", t)));
				}
			}
			J(), k("aggregatesUpdated", { paths: [...r].map((e) => e.path) });
		},
		getRow: (e) => m.get(e),
		toggleRow(e) {
			T.delete(e) || T.add(e), ae();
		},
		getGroupSelection(e, t = !1) {
			let n = ie(e, t), r = n.filter((e) => T.has(e)).length;
			return r === 0 ? "none" : r === n.length ? "all" : "some";
		},
		toggleGroupSelection(e, t = !1) {
			let n = ie(e, t), r = n.every((e) => T.has(e));
			for (let e of n) r ? T.delete(e) : T.add(e);
			ae();
		},
		isSelected: (e) => T.has(e),
		getSelectedRows: () => [...T].flatMap((e) => {
			let t = m.get(e);
			return t ? [t] : [];
		}),
		toText({ formatted: e = !0 } = {}) {
			let t = this.getColumns();
			return [t.map((e) => e.header).join("	"), ...q().map((n) => t.map((t) => e || t.id.startsWith("__group") ? this.cellText(n, t.id) : r(n.kind === "leaf" ? A(n.row, t.id) : n.aggregates[t.id])).join("	"))].join("\n");
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/element-grouping.js
function d(e) {
	let { columns: t, ...r } = e.options, i = e.getRowId, a = /* @__PURE__ */ new Map();
	e.rows.forEach((e, t) => a.set(e, String(i ? i(e, t) : e.id ?? t)));
	let o = u({
		defaultExpanded: 1,
		...r,
		rows: e.rows,
		columns: t ?? e.columns.map((e) => ({
			id: e.id,
			...e.header !== void 0 && { header: e.header },
			...e.width !== void 0 && { width: e.width },
			...e.aggregate !== void 0 && { aggregate: e.aggregate },
			...e.groupable !== void 0 && { groupable: e.groupable },
			...e.valueGetter && { valueGetter: e.valueGetter },
			...e.field !== void 0 && typeof e.field == "string" && { valueGetter: (t) => t[e.field] },
			...e.valueFormatter && { valueFormatter: (t) => e.valueFormatter?.(t, void 0) ?? "" }
		})),
		getRowId: (e) => {
			let t = a.get(e);
			if (t !== void 0) return t;
			let n = e.id;
			return String(n);
		}
	}), s = "", c = () => o.getColumns().map((e) => ({
		id: e.id,
		header: e.header,
		width: e.width,
		sortable: !0,
		valueGetter: (t) => o.cellText(t, e.id)
	})), l = () => {
		s = JSON.stringify(o.getColumns());
		let e = n({
			batching: "sync",
			rows: o.getDisplayRows(),
			columns: c(),
			getRowId: (e) => e.id,
			manualSorting: !0
		});
		return e.subscribe((e) => e.query.sort, () => o.setSort(e.getSortModel())), e;
	};
	return {
		kit: o,
		grid: l(),
		sync(e) {
			if (JSON.stringify(o.getColumns()) === s) return e.setRows(o.getDisplayRows()), e;
			let t = e.getSortModel(), n = l();
			return n.setSort(t.filter((e) => o.getColumns().some((t) => t.id === e.columnId))), n;
		}
	};
}
function f(n, r, i, a) {
	let o = {
		...e,
		...i.texts
	}, s = () => r.getColumns()[0]?.id, c = (e, t) => t.kind !== "leaf" && t.kind !== "total" && (e === `__group${t.level}` || e === "__group" || r.getDisplayMode() === "fullWidthRow" && e === s()), l = (e) => e.kind === "group" ? `${e.label} (${e.count})` : e.kind === "footer" ? `Total ${e.label}` : "";
	return {
		...a,
		...i.columnMenu && { decorateHeader(e, i, s) {
			a.decorateHeader?.(e, i, s);
			let c = r.columnMenuItems(i);
			if (i.startsWith("__") || !c.length) return;
			let l = n.createElement("button");
			l.type = "button", l.className = "wg-toggle", l.textContent = "⋮", l.setAttribute("aria-label", o.columnMenu(i)), l.addEventListener("click", (e) => {
				e.stopPropagation(), t(l, r.columnMenuItems(i), { label: o.columnMenu(i) });
			}), e.append(l);
		} },
		rowClass: (e) => e.kind === "leaf" ? a.rowClass?.(e) : [`wg-group wg-${e.kind}`, a.rowClass?.(e)].filter(Boolean).join(" "),
		...!a.cellSpan && { cellSpan: (e, t) => {
			let n = r.getDisplayRows()[e];
			return r.getDisplayMode() !== "fullWidthRow" || n?.kind !== "group" ? {
				colSpan: 1,
				rowSpan: 1
			} : t === 0 ? {
				colSpan: r.getColumns().length,
				rowSpan: 1
			} : {
				colSpan: 1,
				rowSpan: 1,
				anchor: {
					row: e,
					col: 0
				}
			};
		} },
		renderCell(e, t, u, d) {
			if (i.renderGroup?.(e, t, u, r) || a.renderCell?.(e, t, u, d) === !0) return !0;
			let f = c(u, t), p = i.checkboxes && (f ? t.kind === "group" : t.kind === "leaf" && u === s());
			if (p) {
				let i = n.createElement("input");
				if (i.type = "checkbox", i.tabIndex = -1, t.kind === "group") {
					let e = r.getGroupSelection(t.path);
					i.checked = e === "all", i.indeterminate = e === "some", i.setAttribute("aria-label", o.selectGroup(t.label)), i.addEventListener("click", (e) => {
						e.stopPropagation(), r.toggleGroupSelection(t.path);
					});
				} else i.checked = r.isSelected(t.id), i.setAttribute("aria-label", o.selectRow(t.id)), i.addEventListener("click", (e) => {
					e.stopPropagation(), r.toggleRow(t.id);
				});
				e.append(i, " ");
			}
			if (!f) return p ? (e.append(r.cellText(t, u)), !0) : !1;
			if (t.kind !== "group" && t.kind !== "footer") return !1;
			let m = n.createElement("span");
			if (m.style.paddingInlineStart = `${t.level * 16}px`, t.kind === "group") {
				let i = n.createElement("button");
				i.type = "button", i.tabIndex = -1, i.className = "wg-toggle", i.textContent = t.expanded ? "▾" : "▸", i.setAttribute("aria-label", t.expanded ? o.collapse(t.label) : o.expand(t.label)), i.addEventListener("click", (e) => {
					e.stopPropagation(), r.toggle(t.path);
				}), m.append(i, " ");
				let a = e.closest("[role=row]");
				a && (a.setAttribute("aria-expanded", String(t.expanded)), a.setAttribute("aria-level", String(t.level + 1)));
			}
			return m.append(l(t)), e.append(m), !0;
		}
	};
}
function p(e, t, n) {
	let r = (e) => {
		let r = n(), i = t.getDisplayRows().find((e) => e.id === r?.rowId);
		if (i?.kind !== "group" || !r || r.columnId !== t.getColumns()[0]?.id) return;
		let a = e.key === "Enter" ? !i.expanded : e.key === "ArrowRight" && !i.expanded ? !0 : e.key === "ArrowLeft" && i.expanded ? !1 : void 0;
		a !== void 0 && (e.preventDefault(), e.stopPropagation(), a ? t.expand(i.path) : t.collapse(i.path));
	};
	return e.addEventListener("keydown", r, !0), () => e.removeEventListener("keydown", r, !0);
}
export { p as attachGroupKeys, d as createGroupedGrid, f as groupingHooks };
