// packages/components/dist/components/data-list/grouping-build.js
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
function i(e, t, r) {
	let { opts: i } = e, a = /* @__PURE__ */ new Map(), o;
	for (let s of r) {
		let r = n(t, s.item, s.index, i);
		if (r.key !== null && typeof r.key == "object" && !e.warnedObject && (e.warnedObject = !0, i.warn?.("groupBy returned an object key; groups compare by reference")), r.empty) {
			o ??= {
				key: void 0,
				label: e.emptyLabel,
				empty: !0,
				entries: []
			}, o.entries.push(s);
			continue;
		}
		let c = a.get(r.key);
		if (!c) {
			let e = typeof t == "string" ? t : void 0, n = r.label ?? i.labelFor?.(r.key, e) ?? String(r.key);
			c = {
				key: r.key,
				label: n,
				empty: !1,
				entries: []
			}, a.set(r.key, c);
		}
		c.entries.push(s);
	}
	let s = [...a.values()];
	return o && s.push(o), s;
}
function a(e, t) {
	if (t.empty) return "\0empty";
	if (t.key !== null && typeof t.key == "object") {
		let n = t.key;
		return e.objectIds.has(n) || e.objectIds.set(n, e.objectIds.size), `obj#${e.objectIds.get(n)}`;
	}
	return `${typeof t.key}:${String(t.key)}`;
}
function o(e, t) {
	if (!e.itemComparator) return t;
	let n = e.itemComparator;
	return [...t].sort((e, t) => {
		let r = n(e.item, t.item);
		return Number.isNaN(r) ? 0 : r;
	});
}
function s(e, t, n, c) {
	return r(i(e, e.specs[n], t), e.opts, e.collator).map((t) => {
		let r = a(e, t), i = c ? `${c}${r}` : r, l = n === e.specs.length - 1, u = l ? o(e.opts, t.entries) : t.entries;
		return {
			id: i,
			key: t.key,
			label: t.label === "" ? e.emptyLabel : t.label,
			level: n,
			empty: t.empty,
			indexes: l ? u.map((e) => e.index) : [],
			count: t.entries.length,
			children: l ? [] : s(e, t.entries, n + 1, i)
		};
	});
}
function c(e, n) {
	let r = (Array.isArray(n.groupBy) ? n.groupBy : n.groupBy === null || n.groupBy === void 0 ? [] : [n.groupBy]).filter((e) => e !== "" && e != null);
	return r.length ? s({
		specs: r,
		opts: n,
		emptyLabel: n.emptyLabel ?? "Ungrouped",
		collator: t(n.locale, n.collation),
		objectIds: /* @__PURE__ */ new Map(),
		warnedObject: !1
	}, e.map((e, t) => ({
		item: e,
		index: t
	})), 0, "") : [];
}
function l(e, t) {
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
function u(e) {
	let t = [], n = (e) => {
		for (let r of e) t.push(r), n(r.children);
	};
	return n(e), t;
}
// packages/components/dist/components/data-list/grouping-index.js
function d(e, t) {
	let n = /* @__PURE__ */ new Set(), r = u(e);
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
function f(e, t) {
	let n = e.trim();
	if (!n) return "#";
	let r = [...n.normalize("NFD")][0].toLocaleUpperCase(t);
	return /\p{L}/u.test(r) ? r : "#";
}
function p(e, n = {}) {
	let r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = f(t.label, n.locale);
		r.has(e) || r.set(e, t.id);
	}
	let i = (n.alphabet?.length ? n.alphabet : [...r.keys()].sort(t(n.locale).compare)).map((e) => ({
		letter: e,
		groupId: r.get(e),
		disabled: !r.has(e)
	}));
	return n.showEmpty === !1 ? i.filter((e) => !e.disabled) : i;
}
var m = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "#"];
export { u as a, c as i, p as n, e as o, d as r, l as s, m as t };
