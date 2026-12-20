// packages/components/dist/components/backdrop/backdrop-observers.js
function e(e = 8, t = () => performance.now()) {
	let n = 0, r = 0, i = 0;
	return {
		measure(a) {
			let o = t();
			try {
				return a();
			} finally {
				n = t() - o, r = Math.max(r, n), n > e && (i += 1);
			}
		},
		perf: () => ({
			last: n,
			worst: r,
			over: i,
			budget: e
		})
	};
}
function t(e, t = {}) {
	let n = Math.max(1, Math.floor(t.maxPoints ?? 1e3)), r = t.method ?? "sampling";
	if (r === "none" || e.length <= n) return {
		items: [...e],
		hidden: 0,
		method: "none"
	};
	let i;
	if (r === "windowing") {
		let r = Math.min(Math.max(0, t.start ?? 0), e.length - n);
		i = e.slice(r, r + n);
	} else {
		let t = e.length / n;
		i = Array.from({ length: n }, (n, r) => e[Math.floor(r * t)]);
	}
	return {
		items: i,
		hidden: e.length - i.length,
		method: r
	};
}
function n(e) {
	let t = {}, n = !1, r, i = (n) => {
		let r = {
			added: [],
			removed: [],
			changed: []
		};
		for (let e of Object.keys(n)) e in t ? t[e] !== n[e] && r.changed.push(e) : r.added.push(e);
		for (let e of Object.keys(t)) e in n || r.removed.push(e);
		return t = { ...n }, r.added.length + r.removed.length + r.changed.length && e(r), r;
	};
	return {
		animate: !0,
		update(e) {
			return n ? (r = e, {
				added: [],
				removed: [],
				changed: []
			}) : i(e);
		},
		pause() {
			n = !0;
		},
		resume() {
			if (n = !1, r) {
				let e = r;
				r = void 0, i(e);
			}
		}
	};
}
var r = /* @__PURE__ */ new Map(), i;
function a(e, t) {
	i ??= new ResizeObserver((e) => {
		for (let t of e) {
			let e = r.get(t.target), n = t.contentRect;
			if (e) for (let t of e) t({
				width: n.width,
				height: n.height
			});
		}
	});
	let n = r.get(e);
	return n || (n = /* @__PURE__ */ new Set(), r.set(e, n), i.observe(e)), n.add(t), () => {
		n.delete(t), n.size || (r.delete(e), i?.unobserve(e)), r.size || (i?.disconnect(), i = void 0);
	};
}
var o = () => r.size;
function s(e, t, n = 160) {
	let r = -1, i = -1;
	return a(e, (e) => {
		e.width === 0 && e.height === 0 || e.width === r && e.height === i || (r = e.width, i = e.height, t({
			width: r,
			height: i,
			detail: e.width < n ? "compact" : "full"
		}));
	});
}
// packages/components/dist/components/backdrop/backdrop-diagnostics.js
async function c(e, t = {}) {
	t.placeholder?.();
	try {
		return await e();
	} catch (e) {
		t.fallback?.(e);
		return;
	}
}
function l(e, t = () => void 0) {
	let n, r, i = () => {
		try {
			n = e(), r = void 0;
		} catch (e) {
			r = e, t(e);
		}
		return n;
	};
	return i(), {
		value: () => n,
		error: () => r,
		retry: i,
		errorState: () => r !== void 0
	};
}
function u(e, t = !1) {
	if (t) return {
		state: "loading",
		hint: "Wait a moment while data loads."
	};
	if (e == null) return {
		state: "empty",
		hint: "Add data to see it here."
	};
	if (!Array.isArray(e)) return {
		state: "invalid",
		hint: "Provide a list of values."
	};
	if (e.length === 0) return {
		state: "empty",
		hint: "Add data to see it here."
	};
	let n = e.filter((e) => typeof e != "number" || !Number.isFinite(e) || e < 0).length;
	return n === e.length ? {
		state: "invalid",
		hint: "Use non-negative numbers."
	} : n > 0 ? {
		state: "partial",
		hint: "Some values were skipped; fix them."
	} : {
		state: "ready",
		hint: ""
	};
}
function d(e = 0) {
	let t = e, n = 0, r = /* @__PURE__ */ new Map();
	return {
		now: () => t,
		setTimeout(e, i) {
			return n += 1, r.set(n, {
				at: t + i,
				run: e
			}), n;
		},
		advance(e) {
			let n = t + e;
			for (;;) {
				let e = [...r.entries()].filter(([, e]) => e.at <= n).sort((e, t) => e[1].at - t[1].at)[0];
				if (!e) break;
				r.delete(e[0]), t = e[1].at, e[1].run();
			}
			t = n;
		}
	};
}
var f = (e, t = "en-US") => new Intl.NumberFormat(t, { maximumFractionDigits: 2 }).format(e), p = [
	{
		name: "hidden",
		attributes: {}
	},
	{
		name: "open",
		attributes: { open: !0 }
	},
	{
		name: "modal",
		attributes: {
			open: !0,
			modal: !0
		}
	},
	{
		name: "loading",
		attributes: {
			open: !0,
			loading: !0
		}
	},
	{
		name: "blur",
		attributes: {
			open: !0,
			"blur-radius": "8"
		}
	},
	{
		name: "failed",
		attributes: {
			open: !0,
			failed: !0
		}
	}
];
function m(e, t = !1) {
	let n = e && !t, r = [], i = [];
	return {
		active: n,
		seed: 1,
		timing(e, t) {
			n && r.push([e, t]);
		},
		warn(e) {
			n && i.push(e);
		},
		report: () => ({
			timings: [...r],
			warnings: [...i]
		}),
		replay(e) {
			let t = e >>> 0 || 1;
			return () => (t = Math.imul(t, 1664525) + 0x3c6ef35f >>> 0, t / 4294967296);
		}
	};
}
export { f as a, a as c, t as d, o as f, l as i, n as l, d as n, u as o, s as p, m as r, c as s, p as t, e as u };
