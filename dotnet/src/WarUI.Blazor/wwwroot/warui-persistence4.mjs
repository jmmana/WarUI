// packages/components/dist/components/switch/features/persistence.js
var e = (e) => e;
function t(t) {
	let n = e(t);
	if (n.persistKey) try {
		let e = localStorage.getItem(n.persistKey);
		if (e === null) return;
		let t = JSON.parse(e);
		if (typeof t.c != "boolean") throw Error("bad state");
		return {
			c: t.c,
			i: t.i === !0,
			t: Number(t.t) || 0
		};
	} catch {
		n.failSafe && (n.checked = n.failSafe === "on", n.emit("failsafe", { state: n.state }));
		return;
	}
}
function n(n) {
	let r = e(n), i = t(n);
	i && r.conflictRule !== "default" && (r.conflictRule !== "newest" || i.t >= r.updatedAt) && (r.restoring = !0, r.checked = i.c, r.indeterminate = i.i, r.restoring = !1);
}
function r(t) {
	let n = e(t);
	if (n.persistKey && !n.restoring) try {
		localStorage.setItem(n.persistKey, JSON.stringify({
			c: n.checked,
			i: n.indeterminate,
			t: n.now()
		}));
	} catch {}
}
function i(t, r) {
	let i = e(t);
	i.syncTabs && i.persistKey && r.key === i.persistKey && (n(t), i.emit("tab-sync", { state: i.state }));
}
export { i as onStorage, r as persist, n as restore };
