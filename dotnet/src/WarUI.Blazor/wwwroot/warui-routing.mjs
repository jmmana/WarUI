// packages/components/dist/components/drawer/features/routing.js
var e = (e) => e;
function t(t, n) {
	if (!t.hotkey || n.defaultPrevented) return;
	let r = t.hotkey.toLowerCase().split("+"), i = r.pop(), a = `key${i}`;
	n.key.toLowerCase() !== i && n.code.toLowerCase() !== a || n.altKey !== r.includes("alt") || n.ctrlKey !== r.includes("ctrl") || n.metaKey !== r.includes("meta") || n.shiftKey !== r.includes("shift") || (n.preventDefault(), t.mode === "permanent" ? e(t).panelElement()?.focus() : t.toggle("hotkey"));
}
function n(t) {
	t.closeOnNavigate && t.mode === "temporary" && e(t).target && t.hide("navigation");
}
function r(t) {
	if (!t.hash || t.mode === "permanent") return;
	let n = location.hash === `#${t.hash}`, r = e(t);
	n !== r.target && r.request(n, "navigation", "method");
}
function i(e, t) {
	if (!e.hash) return;
	let n = location.hash === `#${e.hash}`;
	t && !n ? history.pushState(history.state, "", `#${e.hash}`) : !t && n && history.replaceState(history.state, "", location.pathname + location.search);
}
function a(t, n) {
	let r = e(t);
	t.closeOnBack && t.mode === "temporary" && (n && !r.backEntry ? (history.pushState({
		...history.state,
		warDrawer: !0
	}, ""), r.backEntry = !0) : !n && r.backEntry && (r.backEntry = !1, r.skipBack = !0, history.back()));
}
function o(t) {
	let n = e(t);
	n.skipBack ? n.skipBack = !1 : n.backEntry && (n.backEntry = !1, n.target && n.request(!1, "navigation", "user"));
}
export { o as onBack, r as onHash, t as onHotkey, n as onNavigate, a as syncBack, i as writeHash };
