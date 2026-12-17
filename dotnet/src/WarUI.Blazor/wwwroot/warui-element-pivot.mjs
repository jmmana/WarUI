import { D as e } from "./warui-xlsx-export.mjs";
import { n as t, t as n } from "./warui-create-grid.mjs";
import { t as r } from "./warui-local-data.mjs";
// ../gemini-lote3/packages/core/dist/grid/pivot-rows.js
function i(t, i = {}) {
	let a = new Set(t.getColumns().map((e) => e.id)), o = /* @__PURE__ */ new Map();
	(i.columns ?? []).forEach((e, t) => {
		if (!a.has(e.id)) throw new n(`columns[${t}].id`, `unknown column "${e.id}"`);
		o.set(e.id, e);
	});
	let s = i.onWarning ?? ((e) => console.warn(e)), c = (e, t) => {
		let r = /* @__PURE__ */ new Set();
		e.forEach((e, i) => {
			if (!a.has(e)) throw new n(`${t}[${i}]`, `unknown column "${e}"`);
			if (o.get(e)?.enableRowGroup !== !0) throw new n(`${t}[${i}]`, `column "${e}" does not allow enableRowGroup`);
			if (r.has(e)) throw new n(`${t}[${i}]`, `duplicate field "${e}"`);
			r.add(e);
		});
	}, l = i.pivot ?? {}, u = [...l.rows ?? []];
	c(u, "pivot.rows");
	let d = [...l.valueFields ?? []];
	d.forEach((e, t) => {
		if (!a.has(e.columnId)) throw new n(`pivot.valueFields[${t}]`, `unknown column "${e.columnId}"`);
		if (o.get(e.columnId)?.enableValue !== !0) throw new n(`pivot.valueFields[${t}]`, `column "${e.columnId}" does not allow enableValue`);
	});
	let f = l.rowGroupDisplay ?? "singleColumn", p = (e) => {
		if (e !== "singleColumn" && e !== "multipleColumns") throw new n("rowGroupDisplay", "expected \"singleColumn\" or \"multipleColumns\"");
	};
	p(f);
	let m = l.defaultExpandedDepth ?? 1, h = (e) => {
		if (!Number.isSafeInteger(e) || e < 0) throw new n("defaultExpandedDepth", "expected a non-negative integer");
	};
	h(m);
	let g = l.blankLabel ?? "(blank)", _, v = /* @__PURE__ */ new Set();
	i.onPivotRowsChange && v.add(i.onPivotRowsChange);
	let y = () => {
		let e = (n, i, a) => {
			let o = u[i - 1];
			if (o === void 0) return [];
			let s = /* @__PURE__ */ new Map();
			for (let e of n) {
				let n = t.getCellValue(e, o), i = n == null || n === "" ? g : r(n), a = s.get(i);
				a ? a.push(e) : s.set(i, [e]);
			}
			return [...s].map(([t, n]) => {
				let r = [...a, t];
				return {
					key: JSON.stringify(r),
					path: r,
					level: i,
					rows: n,
					children: e(n, i + 1, r)
				};
			});
		};
		return e([...t.getState().rows], 1, []);
	}, b = (e, t) => {
		for (let n of e) t(n), b(n.children, t);
	}, x = (e) => (_ || (_ = /* @__PURE__ */ new Set(), b(e, (e) => {
		e.children.length && e.level <= m && _?.add(e.key);
	})), _), S = (e) => {
		let t = {
			previous: Object.freeze(e),
			rows: Object.freeze([...u])
		};
		for (let e of [...v]) try {
			e(t);
		} catch (e) {
			console.error(e);
		}
	}, C = (e) => {
		if (e.length === u.length && e.every((e, t) => e === u[t])) return;
		let t = u;
		u = e, _ = void 0, S(t);
	}, w = () => {
		let n = y(), r = x(n), i = [], a = (n, o) => {
			n.forEach((s, c) => {
				let l = {};
				for (let n of d) l[n.columnId] = e(s.rows, n.aggregate ?? "sum", (e) => t.getCellValue(e, n.columnId));
				let u = s.children.length > 0, f = u && r.has(s.key);
				i.push({
					key: s.key,
					path: s.path,
					level: s.level,
					label: s.path[s.path.length - 1] ?? "",
					parentKey: o,
					hasChildren: u,
					expanded: f,
					setSize: n.length,
					posInSet: c + 1,
					count: s.rows.length,
					values: l
				}), f && a(s.children, s.key);
			});
		};
		return a(n, void 0), i;
	}, T = (e, t) => {
		let n = y(), r = x(n), i = [];
		b(n, (t) => {
			t.key === e && i.push(t);
		});
		let a = i[0];
		a && a.children.length && (t ? r.add(e) : r.delete(e));
	}, E = {
		get rows() {
			return u;
		},
		getRowGroupDisplay: () => f,
		setRowGroupDisplay(e) {
			p(e), f = e;
		},
		setPivotRows(e) {
			c(e, "pivotRows"), C([...e]);
		},
		addPivotRow(e, t) {
			if (u.includes(e)) return s(`Pivot row field "${e}" is already in the row zone and was ignored.`), !1;
			let n = [...u], r = t === void 0 ? n.length : Math.min(Math.max(Math.trunc(t), 0), n.length);
			return n.splice(r, 0, e), c(n, "pivotRows"), C(n), !0;
		},
		removePivotRow(e) {
			return u.includes(e) ? (C(u.filter((t) => t !== e)), !0) : !1;
		},
		setDefaultExpandedDepth(e) {
			h(e), m = e, _ = void 0;
		},
		getPivotRowNodes: w,
		getPivotRowColumns() {
			let e = d.map((e) => ({
				id: e.columnId,
				header: `${e.columnId} (${e.aggregate ?? "sum"})`
			}));
			return f === "singleColumn" ? [{
				id: "group",
				header: u.join(" / ") || "Group"
			}, ...e] : [...u.map((e) => ({
				id: `level:${e}`,
				header: e
			})), ...e];
		},
		expandPivotRow: (e) => T(e, !0),
		collapsePivotRow: (e) => T(e, !1),
		expandAllPivotRows() {
			let e = y(), t = /* @__PURE__ */ new Set();
			b(e, (e) => {
				e.children.length && t.add(e.key);
			}), _ = t;
		},
		collapseAllPivotRows() {
			_ = /* @__PURE__ */ new Set();
		},
		handleKey(e, t) {
			let n = w(), r = n.findIndex((e) => e.key === t), i = n[r];
			if (!i) return { handled: !1 };
			if (e === "ArrowRight") {
				if (!i.hasChildren) return { handled: !0 };
				if (!i.expanded) return T(t, !0), {
					handled: !0,
					focusKey: t
				};
				let e = n[r + 1];
				return {
					handled: !0,
					focusKey: e ? e.key : t
				};
			}
			return e === "ArrowLeft" ? i.expanded ? (T(t, !1), {
				handled: !0,
				focusKey: t
			}) : {
				handled: !0,
				focusKey: i.parentKey ?? t
			} : e === "Enter" ? (i.hasChildren && T(t, !i.expanded), {
				handled: !0,
				focusKey: t
			}) : { handled: !1 };
		},
		onPivotRowsChange(e) {
			return v.add(e), () => {
				v.delete(e);
			};
		},
		dispose() {
			v.clear();
		}
	};
	return t.onDispose(() => E.dispose()), E;
}
// ../gemini-lote3/packages/core/dist/grid/pivot-columns.js
var a = (e) => encodeURIComponent(e).replace(/\./g, "%2E"), o = (e) => e.charAt(0).toUpperCase() + e.slice(1);
function s(e) {
	return (t, n) => {
		if (t === n) return 0;
		if (t === e) return 1;
		if (n === e) return -1;
		let r = Number(t), i = Number(n);
		return t.trim() !== "" && n.trim() !== "" && Number.isFinite(r) && Number.isFinite(i) && r !== i ? r - i : t < n ? -1 : +(t > n);
	};
}
function c(t, i = {}) {
	let c = new Set(t.getColumns().map((e) => e.id)), l = /* @__PURE__ */ new Map();
	(i.columns ?? []).forEach((e, t) => {
		if (!c.has(e.id)) throw new n(`columns[${t}].id`, `unknown column "${e.id}"`);
		l.set(e.id, e);
	});
	let u = (e, t) => {
		let r = /* @__PURE__ */ new Set();
		e.forEach((e, i) => {
			if (!c.has(e)) throw new n(`${t}[${i}]`, `unknown column "${e}"`);
			if (l.get(e)?.enablePivot !== !0) throw new n(`${t}[${i}]`, `column "${e}" does not allow enablePivot`);
			if (r.has(e)) throw new n(`${t}[${i}]`, `duplicate field "${e}"`);
			r.add(e);
		});
	}, d = i.pivot ?? {}, f = [...d.columns ?? []];
	u(f, "pivot.columns");
	let p = [...d.valueFields ?? []];
	p.forEach((e, t) => {
		if (!c.has(e.columnId)) throw new n(`pivot.valueFields[${t}]`, `unknown column "${e.columnId}"`);
		if (l.get(e.columnId)?.enableValue !== !0) throw new n(`pivot.valueFields[${t}]`, `column "${e.columnId}" does not allow enableValue`);
	});
	let m = d.blankLabel ?? "(blank)", h = d.columnKeyComparator ?? s(m);
	if (typeof h != "function") throw new n("pivot.columnKeyComparator", "expected a function");
	let g = d.columnHeaderLabel, _ = /* @__PURE__ */ new Set();
	i.onPivotResultColumnsChange && _.add(i.onPivotResultColumnsChange);
	let v = (e) => f.map((n) => {
		let i = t.getCellValue(e, n);
		return i == null || i === "" ? m : r(i);
	}), y = [], b = /* @__PURE__ */ new Map(), x = () => {
		let e = /* @__PURE__ */ new Map();
		for (let n of t.getState().rows) {
			let t = v(n), r = JSON.stringify(t);
			e.has(r) || e.set(r, t);
		}
		let n = [...e.values()].sort((e, t) => {
			for (let n = 0; n < e.length; n++) {
				let r = h(e[n], t[n], n);
				if (r) return r;
			}
			return 0;
		}), r = [];
		for (let e of n) for (let t of p) {
			let n = t.aggregate ?? "sum", i = `${t.label ?? t.columnId} (${o(n)})`, s = [...e, i].join(", "), c = s;
			if (g) try {
				let r = g({
					keyPath: e,
					valueField: t.columnId,
					aggregate: n,
					valueLabel: i
				});
				typeof r == "string" && r && (c = r);
			} catch (e) {
				console.error(e);
			}
			r.push(Object.freeze({
				id: `pivot:${e.map(a).join("|")}:${a(t.columnId)}`,
				keyPath: Object.freeze([...e]),
				valueField: t.columnId,
				aggregate: n,
				valueLabel: i,
				header: c,
				ariaLabel: s
			}));
		}
		return r;
	}, S = (e) => {
		let t = x(), n = y.map((e) => e.id), r = t.map((e) => e.id);
		if (y = Object.freeze(t), b = new Map(t.map((e) => [e.id, e])), !e || n.length === r.length && n.every((e, t) => e === r[t])) return;
		let i = {
			previous: Object.freeze(n),
			columns: y,
			added: Object.freeze(r.filter((e) => !n.includes(e))),
			removed: Object.freeze(n.filter((e) => !r.includes(e)))
		};
		for (let e of [..._]) try {
			e(i);
		} catch (e) {
			console.error(e);
		}
	};
	S(!1);
	let C = t.subscribe((e) => e.rows, () => S(!0)), w = {
		getPivotColumns: () => f,
		setPivotColumns(e) {
			u(e, "pivotColumns"), f = [...e], S(!0);
		},
		setColumnKeyComparator(e) {
			h = e ?? s(m), S(!0);
		},
		getPivotResultColumns: () => y,
		getPivotHeaderGroups() {
			let e = [];
			for (let t = 0; t < f.length; t++) {
				let n = [], r = 0;
				for (; r < y.length;) {
					let e = JSON.stringify(y[r].keyPath.slice(0, t + 1)), i = r;
					for (; i + 1 < y.length && JSON.stringify(y[i + 1].keyPath.slice(0, t + 1)) === e;) i++;
					n.push({
						label: y[r].keyPath[t] ?? "",
						colSpan: i - r + 1,
						colIndex: r + 1
					}), r = i + 1;
				}
				e.push(n);
			}
			return {
				groups: e,
				leaf: y.map((e, t) => ({
					label: e.header,
					colSpan: 1,
					colIndex: t + 1
				}))
			};
		},
		getColumnValue(r, i) {
			let a = b.get(i);
			if (!a) throw new n("columnId", `unknown result column "${i}"`);
			let o = JSON.stringify(a.keyPath), s = r.filter((e) => JSON.stringify(v(e)) === o);
			return e(s, a.aggregate, (e) => t.getCellValue(e, a.valueField));
		},
		refresh: () => S(!0),
		onPivotResultColumnsChange(e) {
			return _.add(e), () => {
				_.delete(e);
			};
		},
		dispose() {
			C(), _.clear();
		}
	};
	return t.onDispose(() => w.dispose()), w;
}
// ../gemini-lote3/packages/core/dist/grid/element-pivot.js
var l = "__pivot";
function u(n, a, o) {
	let s = n.values.map((e) => e.columnId);
	if (new Set(s).size !== s.length) throw Error("pivot.values: a column can appear once");
	let u = new Map(a.map((e) => [e.id, e])), d = t({
		columns: a.map(({ id: e, field: t, valueGetter: n, header: r }) => ({
			id: e,
			...t !== void 0 && { field: t },
			...n && { valueGetter: n },
			...r !== void 0 && { header: r }
		})),
		rows: o
	}), f = n.blankLabel ?? "(blank)", p = n.columns ?? [], m = n.values.map((e) => ({
		...e,
		label: u.get(e.columnId)?.header ?? e.columnId
	})), h = a.map(({ id: e }) => ({
		id: e,
		enableRowGroup: n.rows.includes(e),
		enablePivot: p.includes(e),
		enableValue: s.includes(e)
	})), g = i(d, {
		columns: h,
		pivot: {
			rows: n.rows,
			blankLabel: f,
			...n.expandedDepth !== void 0 && { defaultExpandedDepth: n.expandedDepth }
		}
	}), _ = c(d, {
		columns: h,
		pivot: {
			columns: p,
			valueFields: m,
			blankLabel: f
		}
	}), v = _.getPivotResultColumns(), y = /* @__PURE__ */ new Map();
	for (let e of o) {
		let t = [];
		for (let i of n.rows) {
			let n = d.getCellValue(e, i);
			t.push(n == null || n === "" ? f : r(n));
			let a = JSON.stringify(t), o = y.get(a);
			o ? o.push(e) : y.set(a, [e]);
		}
	}
	let b = /* @__PURE__ */ new Map(), x = (t, n) => {
		let r = b.get(t);
		if (!r) {
			r = {};
			for (let t of v) r[t.id] = p.length ? _.getColumnValue(n, t.id) : e(n, t.aggregate, (e) => d.getCellValue(e, t.valueField));
			b.set(t, r);
		}
		return r;
	}, S, C = (e) => S?.columnId === "__pivot" ? e.label : e.values[S?.columnId ?? ""], w = (e, t) => {
		let n = C(e), i = C(t), a = (e) => e == null;
		if (a(n) || a(i)) return a(n) === a(i) ? 0 : a(n) ? 1 : -1;
		let o = typeof n == "number" && typeof i == "number" ? n - i : r(n).localeCompare(r(i), void 0, { numeric: !0 });
		return S?.direction === "desc" ? -o : o;
	}, T = (e) => {
		if (!S) return e;
		let t = [], n = [];
		for (let r of e) {
			let e = {
				row: r,
				kids: []
			};
			for (; n.length && n[n.length - 1].row.level >= r.level;) n.pop();
			(n.length ? n[n.length - 1].kids : t).push(e), n.push(e);
		}
		let r = (e) => [...e].sort((e, t) => w(e.row, t.row)).flatMap((e) => [e.row, ...r(e.kids)]);
		return r(t);
	}, E = () => {
		let e = T(g.getPivotRowNodes().map((e) => ({
			id: e.key,
			label: e.label,
			level: e.level,
			expanded: e.hasChildren ? e.expanded : void 0,
			values: x(e.key, y.get(e.key) ?? [])
		})));
		return n.grandTotal && o.length && e.push({
			id: "total",
			label: n.grandTotalLabel ?? "Grand total",
			level: 1,
			expanded: void 0,
			values: x("total", o)
		}), e;
	};
	return {
		columns: [{
			id: l,
			field: "label",
			header: n.rows.map((e) => u.get(e)?.header ?? e).join(" / "),
			width: 220,
			pinned: "left",
			sortable: !0
		}, ...v.map((e) => {
			let t = u.get(e.valueField), n = p.length > 0 && m.length === 1, r = n ? e.keyPath.slice(0, -1) : e.keyPath, i = e.aggregate !== "count";
			return {
				id: e.id,
				header: n ? e.keyPath.at(-1) : e.valueLabel,
				...r.length > 0 && { group: r },
				width: t?.width ?? 140,
				sortable: !0,
				valueGetter: (t) => t.values[e.id],
				...i && t?.format !== void 0 && { format: t.format },
				...i && t?.valueFormatter && { valueFormatter: t.valueFormatter }
			};
		})],
		rows: E,
		toggle(e, t) {
			let n = g.getPivotRowNodes().find((t) => t.key === e);
			if (!n?.hasChildren) return !1;
			let r = t ?? !n.expanded;
			return r !== n.expanded && (r ? g.expandPivotRow(e) : g.collapsePivotRow(e), !0);
		},
		setSort(e) {
			S = e;
		},
		expandAll: () => g.expandAllPivotRows(),
		collapseAll: () => g.collapseAllPivotRows(),
		dispose: () => d.dispose()
	};
}
function d(e, t, n, r) {
	return {
		...t,
		rowClass: (e) => [e.id === "total" ? "wg-group wg-total" : e.expanded !== void 0 && "wg-group", t.rowClass?.(e)].filter(Boolean).join(" "),
		renderCell(i, a, o, s) {
			if (t.renderCell?.(i, a, o, s) === !0) return !0;
			if (o !== "__pivot") return !1;
			let c = e.createElement("span");
			if (c.style.paddingInlineStart = `${(a.level - 1) * 16}px`, a.expanded !== void 0) {
				let t = e.createElement("button");
				t.type = "button", t.tabIndex = -1, t.className = "wg-toggle", t.textContent = a.expanded ? "▾" : "▸", t.setAttribute("aria-label", a.expanded ? r.collapse(a.label) : r.expand(a.label)), t.addEventListener("click", (e) => {
					e.stopPropagation(), n(a.id);
				}), c.append(t, " ");
			}
			return c.append(a.label), i.append(c), !0;
		}
	};
}
function f(e, t, n) {
	let r = (e) => {
		let r = t();
		r?.columnId === "__pivot" && [
			"Enter",
			"ArrowRight",
			"ArrowLeft"
		].includes(e.key) && (e.preventDefault(), e.stopPropagation(), n(r.rowId, e.key === "Enter" ? void 0 : e.key === "ArrowRight"));
	};
	return e.addEventListener("keydown", r, !0), () => e.removeEventListener("keydown", r, !0);
}
export { f as attachPivotKeys, u as createElementPivot, d as pivotHooks, l as pivotLabelColumn };
