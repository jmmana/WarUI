import "./warui-lit.mjs";
// packages/components/dist/components/alert/alert-internals.js
var e = /* @__PURE__ */ new WeakMap();
function t(t) {
	let n = e.get(t);
	return n || (n = r(), e.set(t, n)), n;
}
function n() {
	return {
		timer: void 0,
		exitTimer: void 0,
		remaining: 0,
		startedAt: 0,
		armed: !1,
		hover: !1,
		focus: !1,
		ready: !1,
		queueName: ""
	};
}
function r() {
	return { ...n() };
}
// packages/components/dist/components/alert/alert-host.js
function i(e) {
	return e;
}
// packages/components/dist/components/alert/alert-shared-state.js
var a = /* @__PURE__ */ new Map(), o = [], s = { limit: 10 };
function c(e) {
	let t = a.get(e);
	if (!t) return;
	let n = [...t].filter((e) => e.open);
	n.sort((e, t) => t.queuePriority - e.queuePriority), n.forEach((e, t) => {
		i(e).waiting = t > 0;
	});
	for (let e of t) e.open || (i(e).waiting = !1);
}
export { i as a, c as i, o as n, t as o, a as r, s as t };
