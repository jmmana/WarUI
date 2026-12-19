import { t as e } from "./warui-chart-fields.mjs";
// packages/components/dist/components/org-chart/org-tree.js
function t(n, r, i, a, o, s, c) {
	let l = c.n++, u = i.keyFn?.(n, l) ?? e(n, i.idField) ?? e(n, i.labelField);
	if (u == null || u === "") {
		s.push({
			key: `#${l}`,
			kind: "invalid",
			message: `Record ${l + 1} has no id and no name, it is ignored`
		});
		return;
	}
	let d = String(u);
	if (a.has(d)) {
		s.push({
			key: d,
			kind: "duplicate",
			message: `${d}: id used twice, the second one is ignored`
		});
		return;
	}
	let f = e(n, i.parentField), p = {
		key: d,
		parent: r ?? (f == null || f === "" ? void 0 : String(f)),
		raw: n,
		children: [],
		depth: 0,
		count: 1,
		vacant: !!e(n, i.vacantField)
	};
	a.set(d, p), o.push(p);
	let m = e(n, i.childrenField);
	if (Array.isArray(m)) for (let e of m) t(e, d, i, a, o, s, c);
}
function n(e, t, n) {
	let r = [];
	for (let i of e) {
		i.parent === i.key && (n.push({
			key: i.key,
			kind: "self-parent",
			message: `${i.key}: reports to itself`
		}), i.parent = void 0);
		let e = i.parent === void 0 ? void 0 : t.get(i.parent);
		e ? e.children.push(i) : (i.parent !== void 0 && n.push({
			key: i.key,
			kind: "missing-parent",
			message: `${i.key}: manager "${i.parent}" does not exist`
		}), i.parent = void 0, r.push(i));
	}
	return r;
}
function r(e, t, n, r) {
	let i = (e, t) => {
		e.depth = t, e.count = +!e.vacant;
		for (let n of e.children) i(n, t + 1), e.count += n.count;
	}, a = /* @__PURE__ */ new Set(), o = (e) => {
		a.add(e.key), e.children.forEach(o);
	};
	for (let t of e) i(t, 0), o(t);
	for (let e of t) a.has(e.key) || (r.push({
		key: e.key,
		kind: "cycle",
		message: `${e.key}: part of a reporting loop, not drawn`
	}), n.delete(e.key));
}
function i(e, t, n, r) {
	if (e.virtualRoot) {
		let i = {
			key: "__root__",
			parent: void 0,
			raw: {
				[e.labelField]: e.virtualRoot,
				[e.idField]: "__root__"
			},
			children: t,
			depth: 0,
			count: 0,
			vacant: !1
		}, a = (e) => {
			e.depth += 1, e.children.forEach(a);
		};
		t.forEach(a), i.count = t.reduce((e, t) => e + t.count, 0);
		for (let e of t) e.parent = i.key;
		return n.set(i.key, i), {
			roots: [i],
			nodes: n,
			issues: r
		};
	}
	return {
		roots: t,
		nodes: n,
		issues: r
	};
}
function a(e, a) {
	let o = /* @__PURE__ */ new Map(), s = [], c = [], l = { n: 0 };
	for (let n of e) t(n, void 0, a, o, c, s, l);
	for (let [e, n] of a.extra) if (o.has(e)) for (let r of n) t(r, e, a, o, c, s, l);
	let u = n(c, o, s);
	return r(u, c, o, s), i(a, u, o, s);
}
function o(e, t) {
	let n = [];
	for (let r = e.nodes.get(t); r; r = r.parent === void 0 ? void 0 : e.nodes.get(r.parent)) n.push(r.key);
	return n;
}
function s(e, t, n) {
	let r = o(e, t), i = o(e, n), a = r.find((e) => i.includes(e));
	return a === void 0 ? [] : [...r.slice(0, r.indexOf(a) + 1), ...i.slice(0, i.indexOf(a)).reverse()];
}
// packages/components/dist/components/org-chart/org-layout-tree.js
var c = 24, l = 10;
function u(e, t, n, r, i) {
	if (i) {
		for (let t of e.kids) t.stacked = !0;
		e.span = Math.max(e.span, c + Math.max(...e.kids.map((e) => e.span)));
	} else if (e.kids.length) {
		let i = 0;
		for (let n of e.kids) n.offset = i, i += n.span + t.siblingGap;
		let a = i - t.siblingGap, o = e.kids[0], s = e.kids.at(-1), c = t.parentAlign === "start" ? o.offset + o.centre : (o.offset + o.centre + s.offset + s.centre) / 2, l = c - r(n) / 2, u = l < 0 ? -l : 0;
		for (let t of e.kids) t.offset += u;
		e.centre = c + u, e.span = Math.max(a + u, e.centre + r(n) / 2);
	}
}
function d(e, t, n, r, i, a, o, s) {
	let c = n.size(e), l = n.kids(e), f = n.overrides[e.key] ?? n.childLayout, p = a && f === "stack" && l.length > 0 && l.every((e) => n.kids(e).length === 0), m = {
		node: e,
		cross: 0,
		depth: 0,
		span: o(c),
		centre: o(c) / 2,
		size: c,
		kids: [],
		offset: 0,
		stacked: !1,
		level: t
	};
	return r.push(m), i[t] = Math.max(i[t] ?? 0, s(c)), m.kids = l.map((e) => d(e, t + 1, n, r, i, a, o, s)), u(m, n, c, o, p), m;
}
function f(e, t, n, r, i) {
	if (e.cross = e.stacked ? t + c : t + e.centre - r(e.size) / 2, e.depth = n[e.level], !e.stacked) {
		if (e.kids[0]?.stacked) {
			let n = e.depth + i(e.size) + l;
			for (let r of e.kids) r.cross = t + c, r.depth = n, n += i(r.size) + l;
		} else for (let a of e.kids) f(a, t + a.offset, n, r, i);
	}
}
function p(e, t, n, r, i, a) {
	let o = a ? n.rtl : n.orientation === "end-start" !== n.rtl, s = n.orientation === "bottom-up", c = e.map((e) => {
		let t = e.size.width, c = e.size.height, l = n.padding + (a ? e.cross : e.depth), u = n.padding + (a ? e.depth : e.cross);
		return o && (l = r - l - t), s && (u = i - u - c), {
			node: e.node,
			x: l,
			y: u,
			width: t,
			height: c,
			stacked: e.stacked
		};
	});
	return n.radial ? h(c, e, t, n) : {
		placed: c,
		width: r,
		height: i
	};
}
function m(e, t) {
	let n = t.orientation === "top-down" || t.orientation === "bottom-up", r = (e) => n ? e.width : e.height, i = (e) => n ? e.height : e.width, a = [], o = [], s = e.map((e) => d(e, 0, t, o, a, n, r, i)), c = [], l = 0;
	for (let e of s) e.offset = l, l += e.span + t.siblingGap;
	let u = Math.max(0, l - t.siblingGap);
	a.forEach((e, n) => {
		c[n] = n === 0 ? 0 : c[n - 1] + a[n - 1] + t.levelGap;
	});
	for (let e of s) f(e, e.offset, c, r, i);
	let m = 0;
	for (let e of o) m = Math.max(m, e.depth + i(e.size));
	return p(o, a, t, (n ? u : m) + t.padding * 2, (n ? m : u) + t.padding * 2, n);
}
function h(e, t, n, r) {
	let i = r.orientation === "top-down" || r.orientation === "bottom-up", a = (e) => i ? e.x + e.width / 2 : e.y + e.height / 2, o = Math.min(...e.map(a)), s = Math.max(...e.map(a)), c = Math.max(1, s - o), l = Math.max(...e.map((e) => Math.max(e.width, e.height))) + r.levelGap, u = n.length - 1, d = (Math.max(0, u) * l + l / 2) * 2 + r.padding * 2, f = d / 2;
	return {
		placed: e.map((n, r) => {
			let i = t[r].level, s = (a(n) - o) / c * (Math.PI * 2 * (1 - 1 / (e.length + 1))), u = i * l;
			return {
				...n,
				stacked: !1,
				x: f + u * Math.cos(s) - n.width / 2,
				y: f + u * Math.sin(s) - n.height / 2
			};
		}),
		width: d,
		height: d
	};
}
// packages/components/dist/components/org-chart/org-layout-print.js
function g(e, t, n, r, i) {
	let a = r === "top-down" || r === "bottom-up", o = (e) => Math.round(e * 10) / 10;
	if (t.stacked) {
		let n = i ? e.x + e.width - 12 : e.x + 12, r = i ? t.x + t.width : t.x, a = t.y + t.height / 2;
		return `M${o(n)} ${o(e.y + e.height)}V${o(a)}H${o(r)}`;
	}
	let s, c;
	if (a) {
		let n = t.y > e.y;
		s = [e.x + e.width / 2, n ? e.y + e.height : e.y], c = [t.x + t.width / 2, n ? t.y : t.y + t.height];
	} else {
		let n = t.x > e.x;
		s = [n ? e.x + e.width : e.x, e.y + e.height / 2], c = [n ? t.x : t.x + t.width, t.y + t.height / 2];
	}
	let [l, u] = s.map(o), [d, f] = c.map(o);
	if (n === "straight") return `M${l} ${u}L${d} ${f}`;
	if (a) {
		let e = o((u + f) / 2);
		return n === "curve" ? `M${l} ${u}C${l} ${e} ${d} ${e} ${d} ${f}` : `M${l} ${u}V${e}H${d}V${f}`;
	}
	let p = o((l + d) / 2);
	return n === "curve" ? `M${l} ${u}C${p} ${u} ${p} ${f} ${d} ${f}` : `M${l} ${u}H${p}V${f}H${d}`;
}
var _ = {
	a4: [794, 1123],
	a3: [1123, 1587],
	letter: [816, 1056],
	legal: [816, 1344]
};
function v(e, t = {}) {
	let [n, r] = _[t.paper ?? "a4"], i = t.margin ?? 24, a = t.overlap ?? 16, o = (t.landscape === !1 ? n : r) - i * 2, s = (t.landscape === !1 ? r : n) - i * 2;
	if (t.fit) return [{
		column: 0,
		row: 0,
		x: 0,
		y: 0,
		width: e.width,
		height: e.height
	}];
	let c = Math.max(1, o - a), l = Math.max(1, s - a), u = Math.max(1, Math.ceil((e.width - a) / c)), d = Math.max(1, Math.ceil((e.height - a) / l)), f = [];
	for (let t = 0; t < d; t += 1) for (let n = 0; n < u; n += 1) f.push({
		column: n,
		row: t,
		x: n * c,
		y: t * l,
		width: Math.min(o, e.width - n * c),
		height: Math.min(s, e.height - t * l)
	});
	return f;
}
function y(e, t, n, r, i = 4) {
	let a = Math.max(1, n), o = Math.max(1, Math.min(e.length, i)), s = Math.max(...e.slice(0, o).map((e) => e.length), 1);
	return t === "vertical" ? {
		width: Math.max(Math.min(r.width, 80), o * 14 * a + 22),
		height: Math.min(260, Math.max(r.height, s * 7 + 24))
	} : {
		width: r.width,
		height: Math.max(r.height, o * 14 * a + 20)
	};
}
// packages/components/dist/components/org-chart/org-chart-integration.js
function b(e) {
	let t = () => void 0, n = () => void 0, r = !1, i = () => {
		r || t(e.selected[0] ?? null);
	}, a = () => n();
	return e.addEventListener("selection-change", i), e.addEventListener("focusout", a), {
		writeValue(t) {
			r = !0, e.selected = t ? [t] : [], r = !1;
		},
		registerOnChange(e) {
			t = e;
		},
		registerOnTouched(e) {
			n = e;
		},
		setDisabledState(t) {
			e.toggleAttribute("inert", t), e.setAttribute("aria-disabled", String(t));
		},
		setInput(t, n) {
			e[t] = n;
		},
		destroy() {
			e.removeEventListener("selection-change", i), e.removeEventListener("focusout", a);
		}
	};
}
function x(e, t) {
	let n = !1, r = () => {
		n || t(e.selected[0] ?? "");
	};
	return e.addEventListener("selection-change", r), {
		setValue(t) {
			n = !0, e.selected = t ? [t] : [], n = !1;
		},
		setDataJson(t) {
			try {
				let n = JSON.parse(t);
				return Array.isArray(n) ? (e.data = n, !0) : !1;
			} catch {
				return !1;
			}
		},
		async streamData(t, n = 500) {
			let r = Math.max(1, Math.floor(n)), i = [];
			for (let n = 0; n < t.length; n += r) i = i.concat(t.slice(n, n + r)), e.data = i, await e.updateComplete;
			return i.length;
		},
		setCulture(t) {
			e.locale = t;
		},
		destroy() {
			e.removeEventListener("selection-change", r);
		}
	};
}
var S = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function C(t, n = {}) {
	let r = n.idField ?? "id", i = n.labelField ?? "name", o = n.nodeWidth ?? 168, s = n.nodeHeight ?? 64, c = m(a(t, {
		idField: r,
		parentField: n.parentField ?? "parent",
		childrenField: "children",
		labelField: i,
		vacantField: "",
		keyFn: void 0,
		virtualRoot: "",
		extra: /* @__PURE__ */ new Map()
	}).roots, {
		orientation: "top-down",
		rtl: !1,
		siblingGap: 20,
		levelGap: 44,
		childLayout: "row",
		overrides: {},
		parentAlign: "center",
		size: () => ({
			width: o,
			height: s
		}),
		kids: (e) => e.children,
		padding: 24
	}), l = new Map(c.placed.map((e) => [e.node.key, e])), u = c.placed.flatMap((e) => e.node.children.flatMap((t) => {
		let n = l.get(t.key);
		return n ? [`<path d="${g(e, n, "elbow", "top-down", !1)}" class="edge" fill="none"/>`] : [];
	})), d = c.placed.map((t) => {
		let n = E(e(t.node.raw, i)) || t.node.key;
		return `<g class="mark" data-key="${S(t.node.key)}" role="img" aria-label="${S(n)}" transform="translate(${t.x} ${t.y})"><rect width="${t.width}" height="${t.height}" rx="8"/><text x="${t.width / 2}" y="${t.height / 2}" text-anchor="middle">${S(n)}</text></g>`;
	});
	return `<svg xmlns="http://www.w3.org/2000/svg" role="group" aria-label="${S(n.label ?? "Organisation chart")}" viewBox="0 0 ${c.width} ${c.height}">${u.join("")}${d.join("")}</svg>`;
}
function w(e, t) {
	let n = [...e.matchAll(/data-key="([^"]*)"/g)].map((e) => e[1].replace(/&quot;/g, "\"").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&")).sort(), r = [...t.shadowRoot?.querySelectorAll(".mark") ?? []].map((e) => e.dataset.key ?? "").sort();
	return n.length === r.length && n.every((e, t) => e === r[t]);
}
function T(e, t = {}) {
	let n = "idle", r, i = /* @__PURE__ */ new Set(), a = (e) => {
		n = e;
		for (let t of i) t(e);
	};
	return {
		get state() {
			return n;
		},
		load() {
			return r ??= (async () => {
				a("loading");
				try {
					let t = await e();
					return a("ready"), t;
				} catch {
					return a("failed"), r = void 0, t.fallback;
				}
			})(), r;
		},
		onState(e) {
			return i.add(e), () => i.delete(e);
		}
	};
}
function E(e) {
	return typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : "";
}
export { C as a, v as c, a as d, o as f, T as i, y as l, x as n, E as o, s as p, w as r, g as s, b as t, m as u };
