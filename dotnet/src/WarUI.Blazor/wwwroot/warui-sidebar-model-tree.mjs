// packages/components/dist/components/sidebar/sidebar-model-tree.js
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
export { o as a, n as i, a as n, r as o, i as r, c as s, s as t };
