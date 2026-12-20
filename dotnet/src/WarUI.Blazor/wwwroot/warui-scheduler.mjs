// packages/components/dist/components/alert/scheduler.js
var e = [], t = /* @__PURE__ */ new Set();
function n(n, r, i) {
	return !(r > 0) || t.has(n) ? !0 : t.size < r ? (t.add(n), !0) : (e.some((e) => e.key === n) || e.push({
		key: n,
		run: i
	}), !1);
}
function r(n) {
	let r = e.findIndex((e) => e.key === n);
	if (r >= 0 && e.splice(r, 1), !t.delete(n)) return;
	let i = e.shift();
	i && (t.add(i.key), i.run());
}
var i = /* @__PURE__ */ new Set();
function a(e) {
	i.has(e) || (i.add(e), console.warn(`war-alert: ${e} is unavailable; using a fallback.`));
}
export { a as n, n as r, r as t };
