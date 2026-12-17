import { r as e, t } from "./warui-element-server.mjs";
// ../gemini-lote3/packages/core/dist/grid/element-server-blocks.js
function n(n, r, i) {
	let { data: a } = i, o = a.mode === "window", s = Math.max(1, Math.floor(a.blockSize ?? 100)), c = Math.max(1, Math.floor(a.maxCachedBlocks ?? 20)), l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Set(), p = [], m = 0, h = !1, g, _, v = !1, y = [], b = /* @__PURE__ */ new Map(), x = /* @__PURE__ */ new WeakSet(), S = r.element, C = r.gridElement, w = S.ownerDocument, T = w.createElement("div");
	T.className = "wg-block-status";
	let E = w.createElement("span"), D = w.createElement("button");
	D.type = "button", D.className = "wg-btn", T.append(E, D), S.append(T);
	let O = () => {
		if (!o) return p.length;
		let e = 0;
		for (let t of d.values()) e += t.length;
		return e;
	}, k = () => ({
		loading: u.size > 0,
		error: _,
		pageIndex: 0,
		pageSize: s,
		totalCount: g ?? O(),
		loadedCount: O()
	}), A = () => {
		let e = k(), t = _ !== void 0, n = i.texts();
		T.hidden = !e.loading && !t, T.setAttribute("role", t ? "alert" : "status"), E.textContent = t ? n.serverError : e.loadedCount ? n.serverMore : n.serverLoading, D.textContent = n.retry, D.hidden = !t, S.setAttribute("aria-busy", String(e.loading)), i.changed(e);
		for (let e of [...l]) e();
	}, j = (e) => {
		let t = b.get(e);
		return t || (t = {}, b.set(e, t), x.add(t)), t;
	}, M = () => {
		let e = p;
		o && (y = Array.from({ length: g ?? 0 }, (e, t) => d.get(Math.floor(t / s))?.[t % s] ?? j(t)), e = [...d.keys()].sort((e, t) => e - t).flatMap((e) => [...d.get(e)])), n.setRows(e), n.flush();
	}, N = () => {
		let e = C.querySelector("[data-row]")?.offsetHeight || 36, t = Math.floor(C.scrollTop / e);
		return [t, t + Math.ceil((C.clientHeight || i.height()) / e)];
	}, P = () => {
		let [e, t] = N();
		if (!o) return !h && t >= p.length - s / 2 ? [m] : [];
		if (g === void 0) return [0];
		let n = Math.floor(e / s), r = Math.floor(Math.max(e, Math.min(t, g - 1)) / s);
		return Array.from({ length: r - n + 1 }, (e, t) => n + t).filter((e) => e * s < g);
	}, F = (e) => {
		let t = e[0] ?? 0, n = [...d.keys()].filter((t) => !e.includes(t)).sort((e, n) => Math.abs(n - t) - Math.abs(e - t));
		for (; d.size > c && n.length;) d.delete(n.shift());
	}, I = async (e) => {
		let t = new AbortController();
		u.set(e, t), A();
		try {
			let r = await a.load({
				sort: n.getSortModel(),
				...i.filters(),
				pageIndex: e,
				pageSize: s,
				signal: t.signal
			});
			if (t.signal.aborted || v || n.isDisposed()) return;
			if (u.delete(e), f.delete(e), g = Number.isFinite(r.totalCount) ? r.totalCount : void 0, o) g ??= e * s + r.rows.length, d.set(e, r.rows), F(P());
			else {
				let t = new Set(p.map((e) => i.idOf(e)));
				p = p.concat(r.rows.filter((e) => {
					let n = i.idOf(e);
					return n === void 0 || !t.has(n);
				})), m = e + 1, h = r.rows.length < s || g !== void 0 && p.length >= g;
			}
			M(), A(), L();
		} catch (n) {
			if (t.signal.aborted || v) return;
			u.delete(e), _ = n, A();
		}
	};
	function L() {
		if (v || n.isDisposed() || _ !== void 0) return;
		let e = P();
		if (o) for (let [t, n] of u) e.includes(t) || (n.abort(), u.delete(t), A());
		for (let t of e) u.has(t) || d.has(t) && !f.has(t) || I(t);
	}
	let R = () => {
		for (let e of u.values()) e.abort();
		u.clear();
	}, z = () => {
		R(), d.clear(), f.clear(), p = [], m = 0, h = !1, g = void 0, _ = void 0, C.scrollTop = 0, M(), L(), A();
	}, B = (e) => {
		if (!(v || n.isDisposed())) {
			if (o) {
				let n = !1, r = !1;
				for (let [a, o] of d) {
					let s = t(o, e, i.idOf);
					n ||= s.shifted, r ||= s.updated, s.updated && d.set(a, s.rows);
				}
				if (n ||= e.some((e) => e.add?.length || e.remove?.length || e.refresh), r && M(), n) {
					for (let e of d.keys()) f.add(e);
					R(), L();
				}
			} else {
				let n = p.length;
				for (let r of e) {
					p = t(p, [r], i.idOf).rows;
					let e = new Set((r.remove ?? []).map(String));
					p = p.filter((t) => !e.has(i.idOf(t) ?? ""));
					let o = r.add ?? [], s = new Set(o.map((e) => i.idOf(e)));
					s.delete(void 0), p = p.filter((e) => !s.has(i.idOf(e))), p = a.addAt === "end" ? [...p, ...o] : [...o, ...p], g !== void 0 && (g += p.length - n), n = p.length;
				}
				let r = a.rollingBuffer;
				if (r !== void 0 && p.length > r) {
					let e = p.length - r;
					p = a.addAt === "end" ? p.slice(e) : p.slice(0, r), g !== void 0 && (g -= e);
				}
				M(), e.some((e) => e.refresh) && z();
			}
			A();
		}
	}, V, H = () => {
		clearTimeout(V), V = setTimeout(L, 60);
	};
	C.addEventListener("scroll", H), D.addEventListener("click", () => {
		_ = void 0, L(), A();
	});
	let U = n.subscribe((e) => e.query.sort, z), W = e(a, B), G = () => {
		v = !0, clearTimeout(V), clearTimeout(J), R(), W(), U(), C.removeEventListener("scroll", H), l.clear();
	}, K = () => JSON.stringify(i.filters()), q = K(), J;
	return n.onDispose(G), queueMicrotask(z), T.hidden = !0, {
		query: {
			getState: k,
			refresh() {
				return z(), Promise.resolve();
			},
			setPageSize: () => {},
			goToPage: () => {},
			getPageIndex: () => 0,
			getPageCount: () => 1,
			getPager: () => ({
				rangeLabel: "",
				pageLabel: "",
				canFirst: !1,
				canPrevious: !1,
				canNext: !1,
				canLast: !1
			}),
			subscribe(e) {
				return l.add(e), () => l.delete(e);
			},
			dispose: G
		},
		filtersChanged() {
			let e = K();
			e !== q && (q = e, clearTimeout(J), J = setTimeout(z, a.debounceMs ?? 250));
		},
		destroy() {
			G(), T.remove(), S.removeAttribute("aria-busy");
		},
		...o && {
			rows: () => y,
			isPlaceholder: (e) => x.has(e)
		}
	};
}
export { n as mountElementServerBlocks };
