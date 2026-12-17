// ../gemini-lote3/packages/core/dist/grid/element-server-extras.js
var e = {
	en: {
		sort: "Sorting applies to the rows loaded, not to the whole data set.",
		filter: "Filters apply to the rows loaded, not to the whole data set.",
		requests: "Requests",
		running: "Running",
		failed: "Failed",
		cancelled: "Cancelled",
		last: "Last request"
	},
	es: {
		sort: "El orden se aplica a las filas cargadas, no a todos los datos.",
		filter: "Los filtros se aplican a las filas cargadas, no a todos los datos.",
		requests: "Solicitudes",
		running: "En curso",
		failed: "Fallidas",
		cancelled: "Canceladas",
		last: "Última solicitud"
	}
};
function t(t, n, r) {
	let i = n.ownerDocument, a = () => r().startsWith("es") ? e.es : e.en, o = [], s = {
		requests: 0,
		running: 0,
		failed: 0,
		cancelled: 0,
		last: void 0
	}, c = t.operations;
	if (c && (c.sort === !1 || c.filter === !1)) {
		let e = i.createElement("p");
		e.className = "wg-server-note", e.setAttribute("role", "note"), e.textContent = [c.sort === !1 ? t.notes?.sort ?? a().sort : "", c.filter === !1 ? t.notes?.filter ?? a().filter : ""].filter(Boolean).join(" "), n.append(e), o.push(() => e.remove());
	}
	let l, u = () => {
		if (!l) return;
		let e = a(), t = [
			[e.requests, String(s.requests)],
			[e.running, String(s.running)],
			[e.failed, String(s.failed)],
			[e.cancelled, String(s.cancelled)],
			[e.last, s.last === void 0 ? "-" : `${s.last} ms`]
		];
		l.replaceChildren(...t.flatMap(([e, t]) => {
			let n = i.createElement("dt");
			n.textContent = e;
			let r = i.createElement("dd");
			return r.textContent = t, [n, r];
		}));
	};
	t.diagnostics && (l = i.createElement("dl"), l.className = "wg-server-diagnostics", l.setAttribute("role", "status"), n.append(l), o.push(() => l?.remove()), u());
	let d = !1, f = (e) => {
		t.retainRows && (n.classList.toggle("wg-retain", d), n.classList.toggle("wg-stale", e && d));
	};
	o.push(() => n.classList.remove("wg-retain", "wg-stale"));
	let p = t.maxConcurrent, m = 0, h = [], g = (e) => new Promise((t, n) => {
		let r = () => {
			m++, t();
		};
		if (p === void 0 || m < p) return r();
		let i = () => {
			e.removeEventListener("abort", a), r();
		}, a = () => {
			h.splice(h.indexOf(i), 1), n(new DOMException("Aborted", "AbortError"));
		};
		e.addEventListener("abort", a, { once: !0 }), h.push(i);
	}), _ = async (e) => {
		let n = {
			...e,
			...c?.sort === !1 && { sort: [] },
			...c?.filter === !1 && {
				filterModel: {},
				quickFilter: ""
			}
		};
		s.requests++, await g(e.signal).catch((e) => {
			throw s.cancelled++, u(), e;
		}), s.running++, f(!0), u();
		let r = Date.now();
		try {
			let r = await t.load(n);
			return e.signal.aborted ? s.cancelled++ : d = !0, r;
		} catch (t) {
			throw e.signal.aborted ? s.cancelled++ : s.failed++, t;
		} finally {
			s.running--, s.last = Date.now() - r, m--, h.shift()?.(), f(s.running > 0), u();
		}
	};
	return {
		data: {
			...t,
			load: _
		},
		destroy: () => {
			for (let e of o.splice(0)) e();
		}
	};
}
export { t as wrapServerData };
