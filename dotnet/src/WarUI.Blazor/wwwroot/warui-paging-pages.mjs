// packages/components/dist/components/data-list/paging-pages.js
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
export { n as a, o as i, a as n, r as o, e as r, i as s, t };
