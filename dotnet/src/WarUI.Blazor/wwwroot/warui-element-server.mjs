// ../gemini-lote3/packages/core/dist/grid/server-query.js
function e(e, t) {
	let n = /* @__PURE__ */ new Set(), r = {
		loading: !1,
		error: void 0,
		pageIndex: t.pageIndex ?? 0,
		pageSize: t.pageSize ?? 25,
		totalCount: 0
	}, i, a = !1, o = (e) => {
		r = Object.freeze({
			...r,
			...e
		});
		for (let e of [...n]) e();
	}, s = () => Math.ceil(r.totalCount / r.pageSize), c = async () => {
		if (a || e.isDisposed()) return;
		i?.abort();
		let n = new AbortController();
		i = n, o({
			loading: !0,
			error: void 0
		});
		try {
			let i = await t.load({
				sort: e.getSortModel(),
				filter: t.filters?.getModel() ?? {
					quick: "",
					columns: {}
				},
				pageIndex: r.pageIndex,
				pageSize: r.pageSize,
				signal: n.signal
			});
			if (n.signal.aborted || e.isDisposed()) return;
			e.setRows(i.rows), e.flush(), o({
				loading: !1,
				totalCount: i.totalCount
			});
		} catch (e) {
			n.signal.aborted || o({
				loading: !1,
				error: e
			});
		}
	}, l = () => {
		r = {
			...r,
			pageIndex: 0
		}, c();
	}, u = e.subscribe((e) => e.query.sort, l), d = t.filters?.subscribe(l), f = () => {
		a = !0, i?.abort(), u(), d?.(), n.clear();
	};
	return e.onDispose(f), c(), {
		getState: () => r,
		refresh: c,
		setPageSize(e) {
			r = {
				...r,
				pageSize: Math.max(1, Math.floor(e))
			}, l();
		},
		goToPage(e) {
			let t = Math.min(Math.max(e, 0), Math.max(0, s() - 1));
			t !== r.pageIndex && (r = {
				...r,
				pageIndex: t
			}, c());
		},
		getPager() {
			let { pageIndex: e, pageSize: t, totalCount: n } = r, i = n ? e * t + 1 : 0, a = Math.min(n, (e + 1) * t), o = s();
			return {
				rangeLabel: `Rows ${i}–${a} of ${n}`,
				pageLabel: `Page ${o ? e + 1 : 0} of ${o}`,
				canFirst: e > 0,
				canPrevious: e > 0,
				canNext: e < o - 1,
				canLast: e < o - 1
			};
		},
		getPageIndex: () => r.pageIndex,
		getPageCount: s,
		subscribe(e) {
			return n.add(e), () => n.delete(e);
		},
		dispose: f
	};
}
// ../gemini-lote3/packages/core/dist/grid/element-server.js
function t(t, i, a) {
	let { data: o } = a, s = () => JSON.stringify(a.filters()), c = s(), l = () => {}, u, d = e(t, {
		pageSize: a.pageSize ?? o.pageSize ?? 25,
		pageIndex: a.pageIndex,
		filters: {
			getModel: () => ({
				quick: "",
				columns: {}
			}),
			subscribe(e) {
				return l = () => e({
					quick: "",
					columns: {}
				}), () => clearTimeout(u);
			}
		},
		load: ({ sort: e, pageIndex: t, pageSize: n, signal: r }) => o.load({
			sort: e,
			pageIndex: t,
			pageSize: n,
			signal: r,
			...a.filters()
		})
	}), f = i.ownerDocument, p = f.createElement("div");
	p.className = "wg-overlay wg-server-overlay", p.hidden = !0;
	let m = f.createElement("div"), h = f.createElement("button");
	h.type = "button", h.className = "wg-btn", h.addEventListener("click", () => void d.refresh()), p.append(m, h), i.append(p);
	let g = () => {
		let e = d.getState(), t = e.error !== void 0, n = a.texts();
		p.hidden = !e.loading && !t, p.setAttribute("role", t ? "alert" : "status"), m.textContent = t ? n.serverError : n.serverLoading, h.textContent = n.retry, h.hidden = !t, i.setAttribute("aria-busy", String(e.loading));
	}, _ = n(o, (e) => {
		let n = r(t.getState().rows, e, a.idOf);
		n.updated && (t.setRows(n.rows), t.flush()), n.shifted && d.refresh();
	}), v = d.subscribe(() => {
		g(), a.changed(d.getState());
	});
	return g(), {
		query: d,
		filtersChanged() {
			let e = s();
			e !== c && (c = e, clearTimeout(u), u = setTimeout(() => l(), o.debounceMs ?? 250));
		},
		destroy() {
			clearTimeout(u), _(), v(), d.dispose(), p.remove(), i.removeAttribute("aria-busy");
		}
	};
}
function n(e, t) {
	let n = [], r, i = !1, a, o = e.subscribe?.((o) => {
		if (!i) {
			if (o.seq !== void 0) {
				if (a !== void 0 && o.seq <= a) return;
				let e = a !== void 0 && o.seq > a + 1;
				a = o.seq, e && n.push({ refresh: !0 });
			}
			n.push(o), e.maxPending !== void 0 && n.length > e.maxPending && (n = [{ refresh: !0 }]), r ??= setTimeout(() => {
				r = void 0;
				let e = n;
				n = [], t(e);
			}, e.flushMs ?? 100);
		}
	}, { lastSeq: () => a });
	return () => {
		i = !0, clearTimeout(r), o?.();
	};
}
function r(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = !1;
	for (let e of t) {
		for (let t of e.update ?? []) {
			let e = n(t);
			e !== void 0 && r.set(e, t);
		}
		(e.add?.length || e.remove?.length || e.refresh) && (i = !0);
	}
	let a = !1;
	return {
		rows: e.map((e) => {
			let t = r.get(n(e) ?? "");
			return t === void 0 ? e : (a = !0, t);
		}),
		updated: a,
		shifted: i
	};
}
export { t as n, n as r, r as t };
