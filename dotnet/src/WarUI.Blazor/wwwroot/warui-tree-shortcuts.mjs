// packages/components/dist/components/tree-grid/tree-shortcuts.js
var e = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End",
	"PageUp",
	"PageDown",
	"Tab",
	"Enter",
	"Space",
	"Escape",
	"?"
]), t = () => typeof navigator < "u" && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent || "");
function n(e) {
	let t = e.split("+").map((e) => e.trim()).filter(Boolean), n = {
		mod: !1,
		ctrl: !1,
		alt: !1,
		shift: !1,
		meta: !1,
		key: ""
	};
	for (let e of t) {
		let t = e.toLowerCase();
		t === "mod" ? n.mod = !0 : t === "ctrl" || t === "control" ? n.ctrl = !0 : t === "alt" || t === "option" ? n.alt = !0 : t === "shift" ? n.shift = !0 : t === "meta" || t === "cmd" ? n.meta = !0 : n.key = e.length === 1 ? e.toLowerCase() : e;
	}
	return n;
}
function r(e, r) {
	let i = n(e), a = t(), o = i.ctrl || i.mod && !a, s = i.meta || i.mod && a;
	return (r.key.length === 1 ? r.key.toLowerCase() : r.key) === i.key && r.ctrlKey === o && r.metaKey === s && r.altKey === i.alt && (r.key.length > 1 || r.shiftKey === i.shift);
}
function i(e) {
	let n = t();
	return e.split("+").map((e) => e.toLowerCase() === "mod" ? n ? "⌘" : "Ctrl" : e).join("+");
}
function a(e) {
	let n = t();
	return e.split("+").map((e) => {
		let t = e.toLowerCase();
		return t === "mod" ? n ? "Meta" : "Control" : t === "ctrl" ? "Control" : e.length === 1 ? e.toUpperCase() : e;
	}).join("+");
}
export { r as a, i, n, a as r, e as t };
