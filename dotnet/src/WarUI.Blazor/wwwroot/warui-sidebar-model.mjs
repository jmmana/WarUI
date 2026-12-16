// packages/components/dist/components/sidebar/sidebar-model.js
var e = (e) => Array.isArray(e) ? e.filter((e) => typeof e == "string") : void 0, t = (e, t) => e && typeof e == "object" ? Object.fromEntries(Object.entries(e).filter(([, e]) => typeof e === t)) : void 0;
function n(n) {
	let r;
	try {
		r = JSON.parse(n ?? "{}");
	} catch {
		return {};
	}
	if (!r || typeof r != "object") return {};
	let i = {};
	for (let t of [
		"expanded",
		"closedGroups",
		"favorites",
		"recent",
		"order",
		"hidden",
		"read"
	]) {
		let n = e(r[t]);
		n && (i[t] = n);
	}
	for (let e of [
		"collapsed",
		"pinned",
		"promoDismissed",
		"tourSeen"
	]) {
		let t = r[e];
		typeof t == "boolean" && (i[e] = t);
	}
	for (let e of ["width", "version"]) {
		let t = r[e];
		typeof t == "number" && (i[e] = t);
	}
	let a = t(r.usage, "number");
	a && (i.usage = a);
	let o = t(r.renamed, "string");
	return o && (i.renamed = o), i;
}
function r(e, t = []) {
	let n = /* @__PURE__ */ new Set(), r = (e) => {
		if (!Array.isArray(e)) return e !== void 0 && t.push("Items must be an array"), [];
		let i = [];
		for (let a of e) {
			let e = a?.type === "divider" || a?.type === "spacer";
			if (!a || !e && (typeof a.id != "string" || typeof a.label != "string")) {
				t.push("Skipped an item without id or label");
				continue;
			}
			let o = a.id ?? `${a.type}-${n.size}`;
			n.has(o) ? t.push(`Skipped duplicate or cyclic item ${o}`) : (n.add(o), i.push({
				...a,
				id: o,
				label: a.label ?? "",
				...a.children ? { children: r(a.children) } : {}
			}));
		}
		return i;
	};
	return r(e);
}
function i(e, t) {
	return e.flatMap((e) => {
		let n = t(e.children ? {
			...e,
			children: i(e.children, t)
		} : e);
		return n ? [n] : [];
	});
}
function a(e) {
	return e.flatMap((e) => [e, ...a(e.children ?? [])]);
}
function o(e, t) {
	for (let n of e) {
		if (t(n)) return [n];
		let e = o(n.children ?? [], t);
		if (e.length) return [n, ...e];
	}
	return [];
}
function s(e, t) {
	return e.flatMap((e) => {
		if (e.type) return [];
		if (t(e)) return [e];
		let n = s(e.children ?? [], t);
		return n.length ? [{
			...e,
			children: n
		}] : [];
	});
}
function c(e, t) {
	return [...new Set(e.map((e) => e.group ?? ""))].flatMap((n) => e.filter((e) => (e.group ?? "") === n).sort(t).map((e) => e.children ? {
		...e,
		children: c(e.children, t)
	} : e));
}
function l(e, t = "") {
	return e.filter((e) => !e.hidden && !e.path.includes(":")).map((e) => {
		let n = `${t}/${e.path}`.replace(/\/{2,}/g, "/").replace(/(.)\/$/, "$1"), r = e.path.split("/").filter(Boolean).at(-1) ?? "home";
		return {
			id: n,
			href: n,
			label: e.label ?? r.charAt(0).toUpperCase() + r.slice(1).replace(/-/g, " "),
			...e.icon ? { icon: e.icon } : {},
			...e.group ? { group: e.group } : {},
			...e.requires ? { requires: e.requires } : {},
			...e.children ? { children: l(e.children, n) } : {}
		};
	});
}
function u(e, t) {
	let n = e.map(t), r = (e) => n.filter((t) => t.parentId === e).map((e) => {
		let t = { ...e };
		delete t.parentId;
		let n = r(t.id);
		return n.length ? {
			...t,
			children: n
		} : t;
	});
	return r(void 0);
}
function d(e, t, n) {
	if (t.version === n) return t;
	let r = new Set(a(e).map((e) => e.id)), i = (e) => (e ?? []).filter((e) => r.has(e));
	return {
		...t,
		version: n,
		expanded: i(t.expanded),
		favorites: i(t.favorites),
		recent: i(t.recent),
		order: i(t.order),
		hidden: i(t.hidden)
	};
}
function f(e, t) {
	let n = t.map(() => !1), r = t.reduce((e, t) => e + t.width, 0), i = t.map((e, t) => t).sort((e, n) => (t[e]?.priority ?? 0) - (t[n]?.priority ?? 0));
	for (let a of i) {
		let i = t[a];
		if (r <= e || !i) break;
		n[a] = !0, r -= i.width - i.collapsed;
	}
	return n;
}
var p = {
	a: "á",
	e: "é",
	i: "í",
	o: "ó",
	u: "ú",
	c: "ç",
	n: "ñ"
};
function m(e) {
	return `[${e.replace(/[aeioucn]/g, (e) => p[e] ?? e)}${"~".repeat(Math.ceil(e.length * .4))}]`;
}
function h(e, t, n) {
	let r = [...new Intl.Segmenter(n).segment(e)].map((e) => e.segment);
	return t > 0 && r.length > t ? `${r.slice(0, Math.max(1, t - 1)).join("")}…` : e;
}
export { l as a, d as c, m as d, r as f, a as i, n as l, s as n, u as o, c as p, f as r, i as s, h as t, o as u };
