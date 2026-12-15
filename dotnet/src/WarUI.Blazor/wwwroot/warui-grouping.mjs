function e(e) {
	return e == null || e === "";
}
function t(e, t) {
	return new Intl.Collator(e, {
		numeric: !0,
		sensitivity: "base",
		...t
	});
}
function n(t, n, r, i) {
	let a;
	try {
		a = typeof t == "function" ? t(n, r) : i.field(n, t, r);
	} catch (e) {
		return i.warn?.(`groupBy function threw: ${String(e)}`), {
			key: void 0,
			empty: !0
		};
	}
	let o;
	if (typeof a == "object" && a && "key" in a) {
		let e = a;
		a = e.key, typeof e.label == "string" && e.label !== "" && (o = e.label);
	}
	return e(a) ? {
		key: void 0,
		empty: !0
	} : {
		key: a,
		label: o,
		empty: !1
	};
}
function r(e, t, n) {
	let r = e.filter((e) => !e.empty), i = e.filter((e) => e.empty), a = t.comparator, o = t.order ?? "none", s = (e, r) => {
		if (a) {
			let n = a({
				key: e.key,
				label: e.label
			}, {
				key: r.key,
				label: r.label
			});
			return Number.isNaN(n) ? (t.warn?.("groupComparator returned NaN; treated as 0"), 0) : n;
		}
		let i = e.key, o = r.key;
		return typeof i == "number" && typeof o == "number" ? i - o : n.compare(String(i), String(o));
	};
	if (a || o !== "none") {
		let e = !a && o === "desc" ? -1 : 1;
		r.sort((t, n) => e * s(t, n));
	}
	let c = t.emptyPosition ?? "last";
	if (c === "first") return [...i, ...r];
	if (c === "sorted" && i.length) {
		let e = [...r];
		for (let t of i) {
			let r = e.findIndex((e) => n.compare(e.label, t.label) > 0);
			e.splice(r === -1 ? e.length : r, 0, t);
		}
		return e;
	}
	return [...r, ...i];
}
function i(e, i) {
	let a = (Array.isArray(i.groupBy) ? i.groupBy : i.groupBy === null || i.groupBy === void 0 ? [] : [i.groupBy]).filter((e) => e !== "" && e != null);
	if (!a.length) return [];
	let o = i.emptyLabel ?? "Ungrouped", s = t(i.locale, i.collation), c = /* @__PURE__ */ new Map(), l = !1, u = (e, t, d) => {
		let f = a[t], p = /* @__PURE__ */ new Map(), m;
		for (let t of e) {
			let e = n(f, t.item, t.index, i);
			if (e.key !== null && typeof e.key == "object" && !l && (l = !0, i.warn?.("groupBy returned an object key; groups compare by reference")), e.empty) {
				m ??= {
					key: void 0,
					label: o,
					empty: !0,
					entries: []
				}, m.entries.push(t);
				continue;
			}
			let r = p.get(e.key);
			if (!r) {
				let t = typeof f == "string" ? f : void 0, n = e.label ?? i.labelFor?.(e.key, t) ?? String(e.key);
				r = {
					key: e.key,
					label: n,
					empty: !1,
					entries: []
				}, p.set(e.key, r);
			}
			r.entries.push(t);
		}
		let h = [...p.values()];
		return m && h.push(m), r(h, i, s).map((e) => {
			let n;
			if (e.empty) n = "\0empty";
			else if (e.key !== null && typeof e.key == "object") {
				let t = e.key;
				c.has(t) || c.set(t, c.size), n = `obj#${c.get(t)}`;
			} else n = `${typeof e.key}:${String(e.key)}`;
			let r = d ? `${d}${n}` : n, s = t === a.length - 1, l = e.entries;
			if (s && i.itemComparator) {
				let e = i.itemComparator;
				l = [...l].sort((t, n) => {
					let r = e(t.item, n.item);
					return Number.isNaN(r) ? 0 : r;
				});
			}
			return {
				id: r,
				key: e.key,
				label: e.label === "" ? o : e.label,
				level: t,
				empty: e.empty,
				indexes: s ? l.map((e) => e.index) : [],
				count: e.entries.length,
				children: s ? [] : u(e.entries, t + 1, r)
			};
		});
	};
	return u(e.map((e, t) => ({
		item: e,
		index: t
	})), 0, "");
}
function a(e, t) {
	let n = [], r = (e) => {
		for (let i of e) {
			let e = t.has(i.id);
			if (n.push({
				type: "header",
				group: i,
				collapsed: e
			}), !e) {
				for (let e of i.indexes) n.push({
					type: "item",
					index: e,
					level: i.level + 1
				});
				r(i.children);
			}
		}
	};
	return r(e), n;
}
function o(e) {
	let t = [], n = (e) => {
		for (let r of e) t.push(r), n(r.children);
	};
	return n(e), t;
}
function s(e, t) {
	let n = /* @__PURE__ */ new Set(), r = o(e);
	if (!t || t === "none") return n;
	if (t === "all") r.forEach((e) => n.add(e.id));
	else if (t === "except-first") r.forEach((e, t) => {
		e !== r[0] && n.add(e.id);
	});
	else for (let e of r) try {
		t(e) && n.add(e.id);
	} catch {}
	return n;
}
function c(e, t) {
	let n = e.trim();
	if (!n) return "#";
	let r = [...n.normalize("NFD")][0].toLocaleUpperCase(t);
	return /\p{L}/u.test(r) ? r : "#";
}
function l(e, n = {}) {
	let r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = c(t.label, n.locale);
		r.has(e) || r.set(e, t.id);
	}
	let i = (n.alphabet?.length ? n.alphabet : [...r.keys()].sort(t(n.locale).compare)).map((e) => ({
		letter: e,
		groupId: r.get(e),
		disabled: !r.has(e)
	}));
	return n.showEmpty === !1 ? i.filter((e) => !e.disabled) : i;
}
var u = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "#"];
function d(e, t) {
	let n = t.maxDepth ?? 64, r = (e, i, a, o, s) => {
		let c = t.getKey(e, i), l = {
			key: c,
			item: e,
			level: a,
			parentKey: o,
			hasChildren: !1,
			lazy: !1,
			children: []
		}, u = t.loaded?.get(c) ?? t.childrenOf?.(e);
		if (u && a < n && !s.has(c)) {
			let e = new Set(s).add(c);
			l.children = u.map((t, n) => r(t, n, a + 1, c, e));
		} else u && s.has(c) && t.warn?.(`Tree cycle at key ${String(c)}`);
		return l.hasChildren = l.children.length > 0, !l.hasChildren && !u && t.hasChildren?.(e) && (l.hasChildren = !0, l.lazy = !0), l;
	};
	if (!t.parentOf) return e.map((e, t) => r(e, t, 0, void 0, /* @__PURE__ */ new Set()));
	let i = t.parentOf, a = /* @__PURE__ */ new Map(), o = e.map((e, t) => {
		let n = r(e, t, 0, void 0, /* @__PURE__ */ new Set());
		return a.set(n.key, n), n;
	}), s = [];
	for (let e of o) {
		let n = i(e.item), r = n == null ? void 0 : a.get(n);
		if (r && r !== e) {
			let n = r, o = !1;
			for (; n;) {
				if (n === e) {
					o = !0;
					break;
				}
				let t = i(n.item);
				n = t == null ? void 0 : a.get(t);
			}
			if (o) {
				t.warn?.(`Tree cycle at key ${String(e.key)}; promoted to root`), s.push(e);
				continue;
			}
			e.parentKey = r.key, r.children.push(e), r.hasChildren = !0;
		} else n != null && !r && t.warn?.(`Orphan node ${String(e.key)}; promoted to root`), s.push(e);
	}
	let c = (e, t) => {
		for (let n of e) n.level = t, c(n.children, t + 1);
	};
	return c(s, 0), s;
}
function f(e, t) {
	let n = [], r = (e) => {
		for (let i of e) n.push(i), t.has(i.key) && r(i.children);
	};
	return r(e), n;
}
function p(e, t = !0) {
	let n = [], r = (e) => {
		for (let i of e) (!t || i.hasChildren) && n.push(i.key), r(i.children);
	};
	return r(e), n;
}
function m(e, t) {
	let n = /* @__PURE__ */ new Set(), r = (e) => {
		for (let i of e) i.hasChildren && i.level < t && (n.add(i.key), r(i.children));
	};
	return r(e), n;
}
function h(e, t) {
	let n = [], r = (e) => {
		for (let i of e) {
			if (i.key === t || (n.push(i.key), r(i.children))) return !0;
			n.pop();
		}
		return !1;
	};
	return r(e) ? n : [];
}
function g(e, t, n = !1) {
	let r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = (e, o) => {
		let s = t(e.item);
		s && r.add(e.key);
		let c = o || s, l = e.children.map((e) => a(e, n && c)).filter((e) => !!e);
		if (c || l.length) return c ? l.length && !s && i.add(e.key) : i.add(e.key), {
			...e,
			children: l,
			hasChildren: l.length > 0 || e.lazy
		};
	};
	return {
		nodes: e.map((e) => a(e, !1)).filter((e) => !!e),
		matched: r,
		ancestors: i
	};
}
function _(e, t) {
	if (!e.length) return "unchecked";
	let n = 0;
	for (let r of e) t.has(r) && n++;
	return n === 0 ? "unchecked" : n === e.length ? "checked" : "indeterminate";
}
function v(e, t = !1) {
	let n = [], r = (e) => {
		for (let i of e) t && i.children.length || n.push(i.key), r(i.children);
	};
	return r(e.children), n.length || !t ? n : [];
}
function y(e) {
	return JSON.stringify({
		version: 1,
		...e
	});
}
function b(e, t) {
	if (e) try {
		let n = JSON.parse(e);
		if (!n || n.version !== 1) {
			t?.("Unsupported grouping state version");
			return;
		}
		return {
			version: 1,
			groupBy: Array.isArray(n.groupBy) ? n.groupBy.filter((e) => typeof e == "string") : void 0,
			collapsed: Array.isArray(n.collapsed) ? n.collapsed.filter((e) => typeof e == "string") : [],
			expanded: Array.isArray(n.expanded) ? n.expanded.filter((e) => typeof e == "string" || typeof e == "number") : [],
			groupOrder: n.groupOrder
		};
	} catch {
		t?.("Could not parse grouping state");
		return;
	}
}
export { _, l as a, b as c, o as d, f, y as g, a as h, i, m as l, e as m, p as n, d as o, s as p, h as r, v as s, u as t, g as u };
