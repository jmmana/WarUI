// packages/components/dist/components/data-list/paging.js
function e(e, t) {
	return !(t > 0) || !(e > 0) ? 1 : Math.max(1, Math.ceil(e / t));
}
function t(t, n, r) {
	let i = e(n, r);
	return Number.isFinite(t) ? Math.min(i, Math.max(1, Math.trunc(t))) : 1;
}
function n(e, n, r) {
	if (!(r > 0)) return [...e];
	let i = t(n, e.length, r);
	return e.slice((i - 1) * r, i * r);
}
function r(e, t, n = 7) {
	let r = Math.max(5, Math.trunc(n)), i = (t) => ({
		type: "page",
		page: t,
		current: t === e
	});
	if (t <= r) return Array.from({ length: t }, (e, t) => i(t + 1));
	let a = r - 4, o = t - 1 - a, s = Math.min(o, Math.max(3, e - Math.floor(a / 2))), c = s + a - 1, l = [i(1)];
	l.push(s > 3 ? { type: "ellipsis" } : i(2));
	for (let e = s; e <= c; e++) l.push(i(e));
	return l.push(c < t - 2 ? { type: "ellipsis" } : i(t - 1)), l.push(i(t)), l;
}
function i(e, t, n) {
	return n > 0 ? {
		from: (e - 1) * t + 1,
		to: Math.min(n, e * t),
		total: n
	} : {
		from: 0,
		to: 0,
		total: 0
	};
}
function a(e, t = "{from}-{to} of {total}", n) {
	let r = new Intl.NumberFormat(n);
	return t.replace("{from}", r.format(e.from)).replace("{to}", r.format(e.to)).replace("{total}", r.format(e.total));
}
function o(e, t) {
	return t > 0 ? Math.floor(Math.max(0, e) / t) + 1 : 1;
}
function s(e) {
	return JSON.stringify({
		version: 1,
		...e
	});
}
function c(e) {
	if (e) try {
		let t = JSON.parse(e);
		return t?.version !== 1 || typeof t.scrollTop != "number" ? void 0 : {
			version: 1,
			anchorKey: t.anchorKey,
			anchorIndex: Number(t.anchorIndex) || 0,
			anchorOffset: Number(t.anchorOffset) || 0,
			scrollTop: t.scrollTop,
			page: typeof t.page == "number" ? t.page : void 0
		};
	} catch {
		return;
	}
}
function l(e, t = {}) {
	let n = new URLSearchParams();
	return e.page !== void 0 && e.page > 1 && n.set(t.page ?? "page", String(e.page)), e.pageSize !== void 0 && n.set(t.pageSize ?? "pageSize", String(e.pageSize)), e.cursor && n.set(t.cursor ?? "cursor", e.cursor), n.toString();
}
function u(e, t = {}, n = {}) {
	let r = new URLSearchParams(e.startsWith("?") ? e.slice(1) : e), i = {}, a = Number(r.get(t.page ?? "page"));
	Number.isInteger(a) && a >= 1 && (i.page = a);
	let o = Number(r.get(t.pageSize ?? "pageSize"));
	Number.isInteger(o) && o >= 1 && (!n.maxPageSize || o <= n.maxPageSize) && (!n.pageSizes || n.pageSizes.includes(o)) && (i.pageSize = o);
	let s = r.get(t.cursor ?? "cursor");
	return s && (i.cursor = s), i;
}
export { n as a, c, s as d, o as i, i as l, a as n, r as o, e as r, u as s, t, l as u };
