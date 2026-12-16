// packages/components/dist/components/switch/features/conflict.js
var e = /* @__PURE__ */ new WeakMap(), t = (e) => e;
function n(n, r) {
	let i = t(n);
	return !(i.dirty && i.checked !== r) || i.conflict === "server" ? (i.setChecked(r), "applied") : (i.emit("conflict", {
		local: i.checked,
		remote: r
	}), i.conflict === "ask" ? (e.set(n, r), n.toggleAttribute("data-conflict", !0), "pending") : "kept");
}
function r(n, r) {
	let i = e.get(n);
	e.delete(n), n.toggleAttribute("data-conflict", !1), r && i !== void 0 && t(n).setChecked(i);
}
export { n as applyRemote, r as resolveConflict };
