import { a as e, i as t, n, t as r } from "./warui-icon-button-actions.mjs";
// packages/components/dist/components/icon-button/features/shortcut.js
var i = /* @__PURE__ */ new WeakMap(), a = (e) => {
	let t = i.get(e);
	return t || i.set(e, t = {}), t;
};
function o(e) {
	let t = a(e);
	t.release?.(), t.release = void 0, t.owners = void 0;
}
function s(n, i, s = !1) {
	let c = a(n);
	if (!s && i.shortcut === c.synced) return;
	o(n), c.synced = i.shortcut;
	let l = t(i.shortcut);
	if (i.shortcut && !l) {
		i.report({
			shortcut: i.shortcut,
			reason: "invalid"
		});
		return;
	}
	if (!l) return;
	let u = r(i.ownerDocument, e(l), n);
	c.owners = u.owners, c.release = u.release, u.owners.length > 1 && i.report({
		shortcut: i.shortcut,
		reason: "duplicate"
	});
}
function c(e, r, i) {
	let o = t(r.shortcut);
	if (!o || !n(i, o)) return;
	let s = a(e).owners;
	s && s[0] !== e || i.target?.closest?.("input,textarea,select,[contenteditable=\"\"],[contenteditable=\"true\"]") && !(o.ctrl || o.meta || o.alt) || r.blocked() || (i.preventDefault(), r.press());
}
export { c as handle, o as release, s as sync };
