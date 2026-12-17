import { n as e } from "./warui-create-grid.mjs";
import { t } from "./warui-local-data.mjs";
// ../gemini-lote3/packages/core/dist/grid/tree-grid.js
var n = (e, t) => e === t ? 0 : e == null ? 1 : t == null ? -1 : typeof e == "number" && typeof t == "number" ? e - t : r(e).localeCompare(r(t), void 0, { numeric: !0 }), r = (e) => typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : JSON.stringify(e), i = (e) => {
	let t = r(e);
	return /^[=+\-@\t\r]/u.test(t) && typeof e != "number" && (t = `'${t}`), /[",\n\r]/u.test(t) ? `"${t.replace(/"/gu, "\"\"")}"` : t;
};
function a(e) {
	let t = e.pathSeparator ?? "/", a = e.getRowId ?? ((e) => r(e.id)), o = e.getValue ?? ((e, t) => e[t]), s = e.columns ?? [], c = /* @__PURE__ */ new Map(), l = [], u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Map(), m = [], h = "", g, _, v = /* @__PURE__ */ new Map(), y, b;
	function x(e, t) {
		for (let n of p.get(e) ?? []) n(t);
	}
	let S = () => {
		y = void 0, x("changed", void 0);
	}, C = (e) => {
		let t = 1;
		for (let n = e.parent; n; n = n.parent) t++;
		return t;
	}, w = (e, t) => {
		e.parent = t, (t ? t.children : l).push(e);
	}, T = (e) => {
		e.parent ? e.parent.children = e.parent.children.filter((t) => t !== e) : l = l.filter((t) => t !== e);
	}, E = (e, t) => {
		let n = {
			id: e,
			data: t,
			parent: void 0,
			children: [],
			filler: t === void 0,
			label: e
		};
		return c.set(e, n), n;
	}, D = (n) => {
		let r = e.getDataPath(n), i = (typeof r == "string" ? r.split(t) : [...r]).filter((e) => e !== ""), a;
		i.forEach((e, r) => {
			let o = `path:${i.slice(0, r + 1).join(t)}`, s = c.get(o);
			s || (s = E(o, void 0), s.label = e, w(s, a)), r === i.length - 1 && (s.data = n, s.filler = !1), a = s;
		});
	}, O = (t, n) => {
		if (e.getDataPath) return t.forEach(D);
		let r = t.map((e) => [E(a(e), e), e]);
		for (let [t, i] of r) {
			let r = e.getParentId?.(i), a = n ?? (r == null ? void 0 : c.get(r));
			for (let e = a; e; e = e.parent) e === t && (a = void 0);
			w(t, a);
		}
	};
	O(e.rows);
	let k = (e) => g && (!e.data || !g(e.data)) ? !1 : !h || (e.data ? [
		e.label,
		...Object.values(e.data),
		...s.map((t) => o(e.data, t.id))
	] : [e.label]).some((e) => r(e).toLowerCase().includes(h)), A = () => h !== "" || g !== void 0, j = () => {
		if (!A()) return;
		let t = e.treeFilterMode ?? "ancestors", n = /* @__PURE__ */ new Map(), r = (e, i) => {
			let a = k(e) && (t !== "leavesOnly" || !e.children.length);
			if (t === "strict") return a ? (n.set(e.id, !1), e.children.forEach((e) => r(e, !1)), !0) : !1;
			let o = i || a && t === "ancestorsAndDescendants", s = !1;
			for (let t of e.children) s = r(t, o) || s;
			return (a || s || i) && n.set(e.id, !a && !i), a || s;
		};
		return l.forEach((e) => r(e, !1)), n;
	}, M = (t) => t.children.length > 0 || e.loadChildren !== void 0 && t.load !== "done" && t.data !== void 0 && (e.isRowExpandable?.(t.data) ?? !0), N = (t) => u.has(t.id) ? !0 : !d.has(t.id) && C(t) < (e.defaultExpandedLevel ?? 1), P = (t) => !m.length && !e.groupsFirst ? t : [...t].sort((t, r) => {
		if (e.groupsFirst) {
			let e = Number(M(r)) - Number(M(t));
			if (e) return e;
		}
		for (let e of m) {
			let i = s.find((t) => t.id === e.columnId), a = (t) => i?.aggFunc && t.children.length ? I(t)[e.columnId] : t.data ? o(t.data, e.columnId) : t.label, c = (i?.comparator ?? n)(a(t), a(r));
			if (c) return e.direction === "asc" ? c : -c;
		}
		return 0;
	}), F = (e, t) => e.children.filter((e) => !t || t.has(e.id)).flatMap((e) => e.children.length ? F(e, t) : e.data ? [e] : []);
	function I(t) {
		let n = v.get(t.id);
		if (n) return n;
		let r = e.aggregateOnlyFiltered ? j() : void 0, i = {};
		for (let n of s) {
			let a = n.aggFunc;
			if (!a) continue;
			let s = t.children.filter((e) => !r || r.has(e.id)), c = e.aggregateLeavesOnly !== !1 || a === "avg" ? F(t, r) : s, l = c.map((e) => e.children.length ? I(e)[n.id] : o(e.data, n.id));
			if (typeof a == "function") {
				i[n.id] = a(l, c.flatMap((e) => e.data ? [e.data] : []));
				continue;
			}
			let u = l.filter((e) => typeof e == "number" && Number.isFinite(e)), d = u.reduce((e, t) => e + t, 0);
			i[n.id] = a === "count" ? c.length : u.length ? a === "sum" ? d : a === "avg" ? d / u.length : a === "min" ? Math.min(...u) : Math.max(...u) : void 0;
		}
		return v.set(t.id, i), i;
	}
	let L = (e) => {
		for (let t = e; t; t = t.parent) v.delete(t.id);
	}, R = () => {
		if (y) return y;
		let e = j(), t = [], n = (r, i, a) => {
			let o = P(r.filter((t) => !e || e.has(t.id))), s = !e && a?.total ? a.total : o.length;
			if (o.forEach((r, o) => {
				let c = M(r), l = c && N(r);
				t.push({
					kind: "row",
					id: r.id,
					data: r.data,
					level: i,
					parentId: a?.id,
					expandable: c,
					expanded: l,
					posinset: o + 1,
					setsize: s,
					context: e?.get(r.id) === !0,
					filler: r.filler
				}), l && n(r.children, i + 1, r);
			}), !a) return;
			let c = a.load === "loading" ? "loading" : a.load === "error" ? "error" : a.total !== void 0 && a.children.length < a.total ? "loadMore" : void 0;
			c && t.push({
				kind: c,
				id: `${c}:${a.id}`,
				data: void 0,
				level: i,
				parentId: a.id,
				expandable: !1,
				expanded: !1,
				posinset: o.length + 1,
				setsize: o.length + 1,
				context: !1,
				filler: !1
			});
		};
		return n(l, 1), y = t;
	}, z = async (t) => {
		let n = c.get(t);
		if (!n?.data || !e.loadChildren || n.load === "loading") return;
		let r = n.children.length;
		n.load = "loading", S();
		let i = `${JSON.stringify(m)}|${h}`;
		try {
			let o = await e.loadChildren(n.data, {
				offset: r,
				limit: e.childPageSize ?? 1e400,
				sort: m,
				filter: h
			});
			if (i !== `${JSON.stringify(m)}|${h}`) return;
			let s = "rows" in o ? o.rows : o;
			if (n.total = "rows" in o ? o.total : void 0, O(s, n), n.load = "done", f.has(t) && (e.treeSelectionMode ?? "cascade") === "cascade") for (let e of s) f.add(a(e));
			L(n), x("childrenLoaded", {
				rowId: t,
				count: s.length
			});
		} catch (e) {
			n.load = "error", x("childrenLoadError", {
				rowId: t,
				error: e
			});
		}
		S();
	}, B = () => {
		let t = {
			version: 1,
			expanded: [...c.values()].filter((e) => M(e) && N(e)).map((e) => e.id)
		};
		x("expansionStateChanged", t);
		let n = e.persistence;
		n && (clearTimeout(b), b = setTimeout(() => n.adapter.set(n.key, JSON.stringify(t)), n.debounceMs ?? 200));
	}, V = (t) => {
		u.add(t.id), d.delete(t.id), e.loadChildren && t.load === void 0 && !t.children.length && z(t.id);
	}, H = (t, n, r = "api") => {
		let i = c.get(t);
		if (!i || !M(i) || N(i) === n) return !1;
		let a = {
			rowId: t,
			level: C(i),
			source: r
		};
		if (n) {
			let t = !1;
			if (x("rowExpanding", {
				...a,
				preventDefault: () => {
					t = !0;
				}
			}), t) return !1;
			if (e.expandParents !== !1) for (let e = i.parent; e; e = e.parent) V(e);
			V(i);
		} else d.add(t), u.delete(t);
		return S(), x(n ? "rowExpanded" : "rowCollapsed", a), B(), !0;
	}, U = (e) => {
		u.clear(), d.clear();
		for (let t of c.values()) t.children.length && (e(t) ? u : d).add(t.id);
		S(), B();
	}, W = () => {
		if (v = /* @__PURE__ */ new Map(), A() && e.autoExpandFilteredPaths !== !1) {
			_ ??= [[...u], [...d]];
			for (let [e] of j() ?? []) c.get(e).children.length && (u.add(e), d.delete(e));
		} else _ &&= (u.clear(), d.clear(), _[0].forEach((e) => u.add(e)), _[1].forEach((e) => d.add(e)), void 0);
		S();
	}, G = () => {
		if (e.loadChildren && e.childPageSize) for (let e of [...c.values()]) {
			if (e.total === void 0) continue;
			let t = (e) => {
				e.children.forEach(t), c.delete(e.id);
			};
			e.children.forEach(t), e.children = [], e.total = void 0, delete e.load, N(e) && z(e.id);
		}
	}, K = (e) => e.children.flatMap((e) => [e, ...K(e)]), q = (t) => {
		let n = c.get(t);
		if (!n) return "none";
		if ((e.treeSelectionMode ?? "cascade") === "independent" || !n.children.length) return f.has(t) ? "all" : "none";
		let r = n.children.map((e) => q(e.id));
		return r.every((e) => e === "all") ? "all" : r.some((e) => e !== "none") ? "some" : "none";
	}, J = () => {
		S(), x("selectionChanged", { rowIds: Y() });
	}, Y = () => {
		let t = e.treeSelectionMode ?? "cascade";
		return t === "independent" ? [...f] : [...c.values()].filter((e) => t === "leavesOnly" ? !e.children.length && f.has(e.id) : q(e.id) === "all").map((e) => e.id);
	}, X = (t, n) => {
		let r = c.get(t);
		if (!r) return;
		let i = e.treeSelectionMode ?? "cascade", a = i === "independent" ? [r] : [r, ...K(r)];
		for (let e of a) n ? f.add(e.id) : f.delete(e.id);
		if (i !== "independent") for (let e = r.parent; e; e = e.parent) e.children.every((e) => f.has(e.id)) ? f.add(e.id) : f.delete(e.id);
		J();
	}, Z = (t, n) => {
		let r = c.get(t), i = n === void 0 ? void 0 : c.get(n);
		if (!r?.data || n !== void 0 && !i) return !1;
		for (let e = i; e; e = e.parent) if (e === r) return !1;
		return e.isValidDropTarget?.(r.data, i?.data) ?? !0;
	}, Q = (e, t, n = 1e400) => {
		if (!Z(e, t)) return !1;
		let r = !1, i = {
			rowId: e,
			parentId: t,
			index: n
		};
		if (x("rowDropping", {
			...i,
			preventDefault: () => {
				r = !0;
			}
		}), r) return !1;
		let a = c.get(e), o = t === void 0 ? void 0 : c.get(t);
		L(a.parent), T(a), a.parent = o;
		let s = o ? o.children : l;
		return s.splice(Math.min(n, s.length), 0, a), o && V(o), L(o), S(), x("rowDropped", i), !0;
	};
	return {
		on(e, t) {
			let n = p.get(e);
			return n || p.set(e, n = /* @__PURE__ */ new Set()), n.add(t), () => void n.delete(t);
		},
		getRows: R,
		getRow: (e) => c.get(e)?.data,
		getLabel: (e) => c.get(e)?.label ?? e,
		getAggregates(e) {
			let t = c.get(e);
			return t?.children.length ? I(t) : {};
		},
		getGrandTotal() {
			let e = E("__total__", void 0);
			c.delete(e.id), e.children = l, v.delete(e.id);
			let t = I(e);
			return v.delete(e.id), t;
		},
		expandRow: (e, t) => H(e, !0, t),
		collapseRow: (e, t) => H(e, !1, t),
		toggleRow(e, t) {
			let n = c.get(e);
			return n ? H(e, !N(n), t) : !1;
		},
		isRowExpanded(e) {
			let t = c.get(e);
			return t ? M(t) && N(t) : !1;
		},
		expandAll: () => U(() => !0),
		collapseAll: () => U(() => !1),
		expandToLevel: (e) => U((t) => C(t) < e),
		load: z,
		reloadChildren(e) {
			let t = c.get(e);
			if (!t) return Promise.resolve();
			let n = (e) => {
				e.children.forEach(n), c.delete(e.id);
			};
			return t.children.forEach(n), t.children = [], t.total = void 0, delete t.load, z(e);
		},
		setSort(e) {
			m = e, G(), S();
		},
		setQuickFilter(e) {
			h = e.trim().toLowerCase(), G(), W();
		},
		setFilter(e) {
			g = e, W();
		},
		getFilterText: () => h,
		applyTransaction(t) {
			for (let e of t.remove ?? []) {
				let t = c.get(e);
				if (t) {
					L(t.parent), T(t);
					for (let e of [t, ...K(t)]) c.delete(e.id), u.delete(e.id), d.delete(e.id), f.delete(e.id);
				}
			}
			for (let e of t.update ?? []) {
				let t = c.get(a(e));
				t && (t.data = e, L(t.parent));
			}
			for (let n of t.add ?? []) O([n]), L(c.get(a(n))?.parent), e.getDataPath && (v = /* @__PURE__ */ new Map());
			S();
		},
		setRows(e) {
			c.clear(), l = [], v = /* @__PURE__ */ new Map(), O(e);
			for (let e of [
				u,
				d,
				f
			]) for (let t of e) c.has(t) || e.delete(t);
			S();
		},
		selectRow: X,
		toggleSelection: (e) => X(e, q(e) !== "all"),
		getSelectionState: q,
		getSelectedIds: Y,
		getSelectedRows: () => Y().flatMap((e) => {
			let t = c.get(e)?.data;
			return t ? [t] : [];
		}),
		getSelectedLeafRows: () => [...c.values()].flatMap((e) => !e.children.length && f.has(e.id) && e.data ? [e.data] : []),
		selectAll({ filteredOnly: e = !0 } = {}) {
			let t = e ? j() : void 0;
			for (let e of c.values()) t && t.get(e.id) !== !1 || f.add(e.id);
			J();
		},
		clearSelection() {
			f.clear(), J();
		},
		getExpansionState() {
			return {
				version: 1,
				expanded: [...c.values()].filter((e) => M(e) && N(e)).map((e) => e.id)
			};
		},
		async setExpansionState(t) {
			if (t.version !== 1) return;
			u.clear(), d.clear();
			for (let e of c.values()) e.children.length && !t.expanded.includes(e.id) && d.add(e.id);
			let n = [...t.expanded];
			for (let t = !0; t;) {
				t = !1;
				for (let r of [...n]) {
					let i = c.get(r);
					i && (n = n.filter((e) => e !== r), t = !0, u.add(r), d.delete(r), e.loadChildren && !i.load && !i.children.length && await z(r));
				}
			}
			S();
		},
		async restore() {
			let t = e.persistence?.adapter.get(e.persistence.key);
			if (t) try {
				await this.setExpansionState(JSON.parse(t));
			} catch {}
		},
		handleKey(e, t) {
			let n = c.get(e);
			if (!n) return;
			let r = M(n) && N(n);
			if (t === "ArrowRight") {
				if (!M(n)) return;
				if (!r) H(e, !0, "user");
				else return n.children[0] ? P(n.children)[0].id : e;
				return e;
			}
			if (t === "ArrowLeft") return r ? (H(e, !1, "user"), e) : n.parent?.id;
		},
		exportData(e) {
			let n = (t, n) => t.children.length && s.find((e) => e.id === n)?.aggFunc ? e.includeAggregates === !1 ? "" : I(t)[n] : t.data ? o(t.data, n) : "", r = (t) => e.onlyExpanded && !N(t) ? [] : P(t.children);
			if (e.format === "nested") {
				let e = (t) => ({
					...t.data ?? { id: t.id },
					...r(t).length && { children: r(t).map(e) }
				});
				return JSON.stringify(P(l).map(e), null, 2);
			}
			let a = s.map((e) => e.header ?? e.id), c = [e.format === "levelColumn" ? [
				"Level",
				"Name",
				...a
			] : e.format === "pathColumn" ? ["Path", ...a] : ["Name", ...a]], u = (i, a) => {
				let o = [...a, i.label], l = s.map((e) => n(i, e.id));
				c.push(e.format === "levelColumn" ? [
					o.length,
					i.label,
					...l
				] : e.format === "pathColumn" ? [o.join(t), ...l] : [`${"  ".repeat(a.length)}${i.label}`, ...l]), r(i).forEach((e) => u(e, o));
			};
			return P(l).forEach((e) => u(e, [])), c.map((e) => e.map(i).join(",")).join("\r\n");
		},
		setLabel(e, t) {
			let n = c.get(e);
			n && (n.label = t);
		},
		canMove: Z,
		moveRow: Q,
		moveByKey(e, t) {
			let n = c.get(e);
			if (!n) return !1;
			let r = n.parent ? n.parent.children : l, i = r.indexOf(n);
			if (t === "ArrowUp") return i > 0 && Q(e, n.parent?.id, i - 1);
			if (t === "ArrowDown") return i < r.length - 1 && Q(e, n.parent?.id, i + 1);
			if (t === "ArrowRight") return i > 0 && Q(e, r[i - 1].id);
			if (t === "ArrowLeft" && n.parent) {
				let t = n.parent.parent, r = t ? t.children : l;
				return Q(e, t?.id, r.indexOf(n.parent) + 1);
			}
			return !1;
		},
		dispose() {
			clearTimeout(b), p.clear();
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/detail-panels.js
function o(e) {
	let t = e.document ?? document, n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = e.estimatedHeight ?? 120, s = () => e.onChange?.(), c = (t) => Math.min(t, e.maxHeight ?? 1e400), l = (t) => {
		let n = r.get(t)?.element.firstElementChild;
		if (!n || e.height !== void 0 && e.height !== "auto") return;
		let i = Math.ceil(n.offsetHeight);
		i > 0 && c(i) !== a.get(t) && (a.set(t, c(i)), s());
	}, u = (n, r, a) => {
		r.content?.destroy?.(), r.content = void 0;
		let c = t.createElement("div");
		if (c.style.padding = "8px 12px", r.element.replaceChildren(c), r.observer?.disconnect(), a.status === "loading") {
			c.setAttribute("role", "status"), c.setAttribute("aria-label", "Loading details"), c.style.boxSizing = "border-box", c.style.height = `${o}px`;
			for (let e = 0; e < 3; e++) {
				let e = t.createElement("div");
				e.style.cssText = "height:12px;margin:10px 0;border-radius:6px;background:var(--war-color-border,currentColor);opacity:.35", c.append(e);
			}
		} else if (a.status === "error") {
			c.setAttribute("role", "alert");
			let e = t.createElement("button");
			e.type = "button", e.textContent = "Retry", e.addEventListener("click", () => void d(n, !0)), c.append(`${a.message ?? "Could not load."} `, e);
		} else {
			r.content = e.render(c, {
				rowId: n,
				data: i.get(n),
				resized: () => l(n)
			});
			let a = t.defaultView?.ResizeObserver;
			a && (r.observer = new a(() => l(n)), r.observer.observe(c));
		}
		s();
	}, d = async (t, n = !1) => {
		let a = r.get(t);
		if (a) {
			if (!e.load || !n && i.has(t) && e.cachePolicy !== "refetch") return u(t, a, { status: "ready" });
			u(t, a, { status: "loading" });
			try {
				let n = await e.load(t);
				i.set(t, n), e.onDataLoaded?.(t, n);
				let a = r.get(t);
				a && u(t, a, { status: "ready" });
			} catch (e) {
				let n = r.get(t);
				n && u(t, n, {
					status: "error",
					message: e instanceof Error ? e.message : String(e)
				});
			}
		}
	}, f = (e) => {
		let t = r.get(e);
		t && (t.observer?.disconnect(), t.content?.destroy?.(), t.element.remove(), r.delete(e));
	}, p = (n) => {
		let i = r.get(n);
		if (i) return i.element;
		let a = t.createElement("div");
		a.setAttribute("role", "region"), a.setAttribute("aria-label", e.label?.(n) ?? `Details of row ${n}`), a.tabIndex = -1, a.style.cssText = "width:100%;height:100%;overflow:auto;overscroll-behavior:auto;text-align:start;white-space:normal", a.addEventListener("keydown", (t) => {
			t.stopPropagation(), t.key === "Escape" && (t.preventDefault(), e.returnFocus?.(n));
		});
		for (let e of [
			"click",
			"dblclick",
			"mousedown",
			"pointerdown"
		]) a.addEventListener(e, (e) => e.stopPropagation());
		return i = { element: a }, r.set(n, i), d(n), a;
	}, m = (i) => {
		if (!n.delete(i)) return !1;
		let a = r.get(i)?.element.contains(t.activeElement);
		return e.keepDetailAlive || f(i), s(), a && e.returnFocus?.(i), !0;
	}, h = (e) => {
		let t = r.get(e)?.element;
		return t ? ((t.querySelector("[tabindex=\"0\"],button,input,select,textarea,a[href]") ?? t).focus(), !0) : !1;
	}, g = (t) => !n.has(t) && (n.add(t), p(t), s(), e.focusMode === "autoFocusOnOpen" && queueMicrotask(() => h(t)), !0);
	return {
		expand: g,
		collapse: m,
		toggle: (e) => n.has(e) ? m(e) : g(e),
		isOpen: (e) => n.has(e),
		getOpenIds: () => [...n],
		element: p,
		focus: h,
		getHeight(t) {
			let n = e.height;
			return typeof n == "number" ? c(n) : typeof n == "function" ? c(n(t)) : a.get(t) ?? c(o);
		},
		refreshHeight(e) {
			a.delete(e), l(e), s();
		},
		refresh: (e) => d(e, !0),
		dispose() {
			[...r.keys()].forEach(f), n.clear();
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/element-tree.js
var s = {
	expand: (e) => `Expand ${e}`,
	collapse: (e) => `Collapse ${e}`,
	openDetail: (e) => `Details of ${e}`,
	select: (e) => `Select ${e}`,
	loading: "Loading…",
	loadError: "Could not load.",
	retry: "Retry",
	loadMore: "Load more"
}, c = (e) => t(e), l = /* @__PURE__ */ new Set([
	"sum",
	"avg",
	"min",
	"max",
	"count"
]);
function u(t) {
	let { checkboxes: n, texts: r, columns: i, ...u } = t.tree ?? {}, d = t.getRowId, f = () => void 0, p = t.columns[0]?.id ?? "id", m = i ?? t.columns.map((e) => {
		let t = e.aggregate;
		return {
			id: e.id,
			...e.header !== void 0 && { header: e.header },
			...typeof t == "string" && l.has(t) && { aggFunc: t }
		};
	}), h = (e, n) => {
		let r = t.columns.find((e) => e.id === n);
		return r?.valueGetter ? r.valueGetter(e) : e[typeof r?.field == "string" ? r.field : n];
	}, g = a({
		defaultExpandedLevel: 2,
		getValue: h,
		...d && { getRowId: (e) => String(d(e, t.rows.indexOf(e))) },
		...u,
		rows: t.rows,
		columns: m
	}), _ = {}, v = t.detail ? o({
		...t.detail,
		document: t.doc,
		returnFocus: (e) => f(e, p),
		onChange: () => _.binding?.refresh()
	}) : void 0, y = () => g.getRows().flatMap((e) => v?.isOpen(e.id) ? [e, {
		kind: "detail",
		id: `detail:${e.id}`
	}] : [e]), b = y(), x = () => ({
		...s,
		...t.tree?.texts
	}), S = (e, t) => {
		if (e.kind === "detail") return "";
		if (t === p) {
			if (e.kind === "loading") return x().loading;
			if (e.kind === "error") return x().loadError;
			if (e.kind === "loadMore") return x().loadMore;
			let t = e.data === void 0 ? void 0 : h(e.data, p);
			return t == null ? g.getLabel(e.id) : c(t);
		}
		if (e.kind !== "row") return "";
		let n = g.getAggregates(e.id)[t] ?? (e.data === void 0 ? void 0 : h(e.data, t));
		return n == null ? "" : c(n);
	}, C = e({
		batching: "sync",
		rows: b,
		columns: t.columns.map((e) => ({
			id: e.id,
			...e.header !== void 0 && { header: e.header },
			...e.width !== void 0 && { width: e.width },
			sortable: !0,
			valueGetter: (t) => S(t, e.id)
		})),
		getRowId: (e) => e.id,
		manualSorting: !0
	});
	C.subscribe((e) => e.query.sort, () => g.setSort(C.getSortModel()));
	let w = !1, T = {
		kit: g,
		details: v,
		grid: C,
		lines: () => b,
		refresh() {
			b = y(), C.isDisposed() || C.setRows([...b]);
		},
		bind(e) {
			f = e, w || (w = !0, g.on("changed", () => T.refresh()));
		}
	};
	return _.binding = T, T;
}
var d = (e, t, n, r) => {
	let i = e.createElement("button");
	return i.type = "button", i.tabIndex = -1, i.className = "wg-toggle", i.textContent = t, i.setAttribute("aria-label", n), i.addEventListener("click", (e) => {
		e.stopPropagation(), r();
	}), i;
};
function f(e, t, n, r, i, a) {
	let { kit: o, details: c } = t, l = {
		...s,
		...n?.texts
	}, u = r[0]?.id ?? "id", f = (t, n) => {
		let r = o.getFilterText(), i = r ? n.toLowerCase().indexOf(r) : -1;
		if (i < 0) return void t.append(n);
		let a = e.createElement("mark");
		a.textContent = n.slice(i, i + r.length), t.append(n.slice(0, i), a, n.slice(i + r.length));
	};
	return {
		...i,
		...a && { gridRole: "treegrid" },
		...c && {
			rowHeight: (e, t) => e.kind === "detail" ? c.getHeight(e.id.slice(7)) : i.rowHeight?.(e, t) ?? 34,
			cellSpan: (e, n) => t.lines()[e]?.kind === "detail" ? n === 0 ? {
				colSpan: r.length,
				rowSpan: 1
			} : {
				colSpan: 1,
				rowSpan: 1,
				anchor: {
					row: e,
					col: 0
				}
			} : {
				colSpan: 1,
				rowSpan: 1
			}
		},
		rowClass: (e) => e.kind === "detail" ? "wg-detail" : e.context ? "wg-context" : i.rowClass?.(e),
		rowAttributes: (e) => e.kind === "detail" || !a ? e.kind === "detail" ? {
			"aria-level": void 0,
			"aria-expanded": void 0,
			"aria-setsize": void 0,
			"aria-posinset": void 0
		} : {} : {
			"aria-level": e.level,
			"aria-setsize": e.setsize,
			"aria-posinset": e.posinset,
			"aria-expanded": e.expandable ? String(e.expanded) : void 0
		},
		renderCell(t, r, s, p) {
			if (r.kind === "detail") return s !== u || !c || (t.style.cssText = "width:100%;height:100%;display:block", t.append(c.element(r.id.slice(7)))), !0;
			if (i.renderCell?.(t, r, s, p) === !0) return !0;
			if (s !== u) return !1;
			let m = e.createElement("span");
			if (a && (m.style.paddingInlineStart = `${(r.level - 1) * 18}px`), r.kind === "loadMore" || r.kind === "error") {
				let n = r.parentId, i = r.kind === "error" ? l.retry : l.loadMore;
				return m.append(d(e, i, i, () => void o.load(n))), r.kind === "error" && m.prepend(`${l.loadError} `), t.append(m), !0;
			}
			if (r.expandable && m.append(d(e, r.expanded ? "▾" : "▸", (r.expanded ? l.collapse : l.expand)(String(p)), () => o.toggleRow(r.id, "user")), " "), c && r.kind === "row" && m.append(d(e, c.isOpen(r.id) ? "⊖" : "⊕", l.openDetail(String(p)), () => c.toggle(r.id)), " "), n?.checkboxes && r.kind === "row") {
				let t = e.createElement("input");
				t.type = "checkbox", t.tabIndex = -1;
				let n = o.getSelectionState(r.id);
				t.checked = n === "all", t.indeterminate = n === "some", t.setAttribute("aria-label", l.select(String(p))), t.addEventListener("click", (e) => {
					e.stopPropagation(), o.toggleSelection(r.id);
				}), m.append(t, " ");
			}
			return f(m, String(p)), t.append(m), !0;
		}
	};
}
function p(e, t, n, r) {
	let { kit: i, details: a } = t, o = (e) => {
		let o = r.getActiveCell(), s = t.lines().find((e) => e.id === o?.rowId);
		if (!o || !s || s.kind === "detail" || e.target.closest("[role=region]")) return;
		let c = () => {
			e.preventDefault(), e.stopPropagation();
		};
		if (e.key === "Enter") {
			s.kind === "row" ? a && (c(), a.isOpen(s.id) ? a.focus(s.id) : a.expand(s.id)) : (c(), i.load(s.parentId));
			return;
		}
		if (e.key === "Escape" && a?.isOpen(s.id)) {
			c(), a.collapse(s.id);
			return;
		}
		if (o.columnId !== n || s.kind !== "row") return;
		let l = i.handleKey(s.id, e.key);
		l !== void 0 && (c(), r.focusRow(l, n));
	};
	return e.addEventListener("keydown", o, !0), () => e.removeEventListener("keydown", o, !0);
}
export { p as attachTreeKeys, u as createTreeBinding, s as defaultTreeTexts, f as treeHooks };
