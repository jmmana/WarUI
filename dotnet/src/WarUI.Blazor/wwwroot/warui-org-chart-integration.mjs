import { t as e } from "./warui-chart-fields.mjs";
// packages/components/dist/components/org-chart/org-tree.js
function t(t, n) {
	let r = /* @__PURE__ */ new Map(), i = [], a = [], o = 0, s = (t, c) => {
		let l = o++, u = n.keyFn?.(t, l) ?? e(t, n.idField) ?? e(t, n.labelField);
		if (u == null || u === "") {
			i.push({
				key: `#${l}`,
				kind: "invalid",
				message: `Record ${l + 1} has no id and no name, it is ignored`
			});
			return;
		}
		let d = String(u);
		if (r.has(d)) {
			i.push({
				key: d,
				kind: "duplicate",
				message: `${d}: id used twice, the second one is ignored`
			});
			return;
		}
		let f = e(t, n.parentField), p = {
			key: d,
			parent: c ?? (f == null || f === "" ? void 0 : String(f)),
			raw: t,
			children: [],
			depth: 0,
			count: 1,
			vacant: !!e(t, n.vacantField)
		};
		r.set(d, p), a.push(p);
		let m = e(t, n.childrenField);
		if (Array.isArray(m)) for (let e of m) s(e, d);
	};
	for (let e of t) s(e, void 0);
	for (let [e, t] of n.extra) if (r.has(e)) for (let n of t) s(n, e);
	let c = [];
	for (let e of a) {
		e.parent === e.key && (i.push({
			key: e.key,
			kind: "self-parent",
			message: `${e.key}: reports to itself`
		}), e.parent = void 0);
		let t = e.parent === void 0 ? void 0 : r.get(e.parent);
		t ? t.children.push(e) : (e.parent !== void 0 && i.push({
			key: e.key,
			kind: "missing-parent",
			message: `${e.key}: manager "${e.parent}" does not exist`
		}), e.parent = void 0, c.push(e));
	}
	let l = (e, t) => {
		e.depth = t, e.count = +!e.vacant;
		for (let n of e.children) l(n, t + 1), e.count += n.count;
	}, u = /* @__PURE__ */ new Set(), d = (e) => {
		u.add(e.key), e.children.forEach(d);
	};
	for (let e of c) l(e, 0), d(e);
	for (let e of a) u.has(e.key) || (i.push({
		key: e.key,
		kind: "cycle",
		message: `${e.key}: part of a reporting loop, not drawn`
	}), r.delete(e.key));
	if (n.virtualRoot) {
		let e = {
			key: "__root__",
			parent: void 0,
			raw: {
				[n.labelField]: n.virtualRoot,
				[n.idField]: "__root__"
			},
			children: c,
			depth: 0,
			count: 0,
			vacant: !1
		}, t = (e) => {
			e.depth += 1, e.children.forEach(t);
		};
		c.forEach(t), e.count = c.reduce((e, t) => e + t.count, 0);
		for (let t of c) t.parent = e.key;
		return r.set(e.key, e), {
			roots: [e],
			nodes: r,
			issues: i
		};
	}
	return {
		roots: c,
		nodes: r,
		issues: i
	};
}
function n(e, t) {
	let n = [];
	for (let r = e.nodes.get(t); r; r = r.parent === void 0 ? void 0 : e.nodes.get(r.parent)) n.push(r.key);
	return n;
}
function r(e, t, r) {
	let i = n(e, t), a = n(e, r), o = i.find((e) => a.includes(e));
	return o === void 0 ? [] : [...i.slice(0, i.indexOf(o) + 1), ...a.slice(0, a.indexOf(o)).reverse()];
}
// packages/components/dist/components/org-chart/org-layout.js
var i = 24, a = 10;
function o(e, t) {
	let n = t.orientation === "top-down" || t.orientation === "bottom-up", r = (e) => n ? e.width : e.height, o = (e) => n ? e.height : e.width, c = [], l = [], u = (e, a) => {
		let s = t.size(e), d = t.kids(e), f = t.overrides[e.key] ?? t.childLayout, p = n && f === "stack" && d.length > 0 && d.every((e) => t.kids(e).length === 0), m = {
			node: e,
			cross: 0,
			depth: 0,
			span: r(s),
			centre: r(s) / 2,
			size: s,
			kids: [],
			offset: 0,
			stacked: !1,
			level: a
		};
		if (l.push(m), c[a] = Math.max(c[a] ?? 0, o(s)), m.kids = d.map((e) => u(e, a + 1)), p) {
			for (let e of m.kids) e.stacked = !0;
			m.span = Math.max(m.span, i + Math.max(...m.kids.map((e) => e.span)));
		} else if (m.kids.length) {
			let e = 0;
			for (let n of m.kids) n.offset = e, e += n.span + t.siblingGap;
			let n = e - t.siblingGap, i = m.kids[0], a = m.kids.at(-1), o = t.parentAlign === "start" ? i.offset + i.centre : (i.offset + i.centre + a.offset + a.centre) / 2, c = o - r(s) / 2, l = c < 0 ? -c : 0;
			for (let e of m.kids) e.offset += l;
			m.centre = o + l, m.span = Math.max(n + l, m.centre + r(s) / 2);
		}
		return m;
	}, d = e.map((e) => u(e, 0)), f = [], p = 0;
	for (let e of d) e.offset = p, p += e.span + t.siblingGap;
	let m = Math.max(0, p - t.siblingGap);
	c.forEach((e, n) => {
		f[n] = n === 0 ? 0 : f[n - 1] + c[n - 1] + t.levelGap;
	});
	let h = (e, t) => {
		if (e.cross = e.stacked ? t + i : t + e.centre - r(e.size) / 2, e.depth = f[e.level], !e.stacked) {
			if (e.kids[0]?.stacked) {
				let n = e.depth + o(e.size) + a;
				for (let r of e.kids) r.cross = t + i, r.depth = n, n += o(r.size) + a;
			} else for (let n of e.kids) h(n, t + n.offset);
		}
	};
	for (let e of d) h(e, e.offset);
	let g = 0;
	for (let e of l) g = Math.max(g, e.depth + o(e.size));
	let _ = (n ? m : g) + t.padding * 2, v = (n ? g : m) + t.padding * 2, y = n ? t.rtl : t.orientation === "end-start" !== t.rtl, b = t.orientation === "bottom-up", x = l.map((e) => {
		let r = e.size.width, i = e.size.height, a = t.padding + (n ? e.cross : e.depth), o = t.padding + (n ? e.depth : e.cross);
		return y && (a = _ - a - r), b && (o = v - o - i), {
			node: e.node,
			x: a,
			y: o,
			width: r,
			height: i,
			stacked: e.stacked
		};
	});
	return t.radial ? s(x, l, c, t) : {
		placed: x,
		width: _,
		height: v
	};
}
function s(e, t, n, r) {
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
function c(e, t, n, r, i) {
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
var l = {
	a4: [794, 1123],
	a3: [1123, 1587],
	letter: [816, 1056],
	legal: [816, 1344]
};
function u(e, t = {}) {
	let [n, r] = l[t.paper ?? "a4"], i = t.margin ?? 24, a = t.overlap ?? 16, o = (t.landscape === !1 ? n : r) - i * 2, s = (t.landscape === !1 ? r : n) - i * 2;
	if (t.fit) return [{
		column: 0,
		row: 0,
		x: 0,
		y: 0,
		width: e.width,
		height: e.height
	}];
	let c = Math.max(1, o - a), u = Math.max(1, s - a), d = Math.max(1, Math.ceil((e.width - a) / c)), f = Math.max(1, Math.ceil((e.height - a) / u)), p = [];
	for (let t = 0; t < f; t += 1) for (let n = 0; n < d; n += 1) p.push({
		column: n,
		row: t,
		x: n * c,
		y: t * u,
		width: Math.min(o, e.width - n * c),
		height: Math.min(s, e.height - t * u)
	});
	return p;
}
function d(e, t, n, r, i = 4) {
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
function f(e) {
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
function p(e, t) {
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
var m = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function h(n, r = {}) {
	let i = r.idField ?? "id", a = r.labelField ?? "name", s = r.nodeWidth ?? 168, l = r.nodeHeight ?? 64, u = o(t(n, {
		idField: i,
		parentField: r.parentField ?? "parent",
		childrenField: "children",
		labelField: a,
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
			width: s,
			height: l
		}),
		kids: (e) => e.children,
		padding: 24
	}), d = new Map(u.placed.map((e) => [e.node.key, e])), f = u.placed.flatMap((e) => e.node.children.flatMap((t) => {
		let n = d.get(t.key);
		return n ? [`<path d="${c(e, n, "elbow", "top-down", !1)}" class="edge" fill="none"/>`] : [];
	})), p = u.placed.map((t) => {
		let n = v(e(t.node.raw, a)) || t.node.key;
		return `<g class="mark" data-key="${m(t.node.key)}" role="img" aria-label="${m(n)}" transform="translate(${t.x} ${t.y})"><rect width="${t.width}" height="${t.height}" rx="8"/><text x="${t.width / 2}" y="${t.height / 2}" text-anchor="middle">${m(n)}</text></g>`;
	});
	return `<svg xmlns="http://www.w3.org/2000/svg" role="group" aria-label="${m(r.label ?? "Organisation chart")}" viewBox="0 0 ${u.width} ${u.height}">${f.join("")}${p.join("")}</svg>`;
}
function g(e, t) {
	let n = [...e.matchAll(/data-key="([^"]*)"/g)].map((e) => e[1].replace(/&quot;/g, "\"").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&")).sort(), r = [...t.shadowRoot?.querySelectorAll(".mark") ?? []].map((e) => e.dataset.key ?? "").sort();
	return n.length === r.length && n.every((e, t) => e === r[t]);
}
function _(e, t = {}) {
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
function v(e) {
	return typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : "";
}
export { h as a, o as c, t as d, n as f, _ as i, u as l, p as n, v as o, r as p, g as r, c as s, f as t, d as u };
