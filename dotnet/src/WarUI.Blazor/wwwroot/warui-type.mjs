import { i as e } from "./warui-features.mjs";
import { t } from "./warui-get-button-runtime.mjs";
// packages/components/dist/components/button/features/type.js
function n(e) {
	let t = e.getAttribute("form"), n = t ? e.ownerDocument.getElementById(t) : e.closest("form");
	return n instanceof HTMLFormElement ? n : null;
}
function r(e) {
	let n = e.form;
	if (!n || (e.type === "reset" && n.reset(), e.type !== "submit")) return;
	let r = e.ownerDocument.createElement("button");
	r.hidden = !0, r.type = "submit", r.name = e.name, r.value = e.value;
	for (let [t, n] of [
		["formaction", e.formAction],
		["formmethod", e.formMethod],
		["formenctype", e.formEnctype],
		["formtarget", e.formTarget]
	]) n && r.setAttribute(t, n);
	r.formNoValidate = e.formNoValidate, n.append(r);
	let i = t(e);
	i.submitting = !0;
	try {
		n.requestSubmit(r);
	} finally {
		i.submitting = !1, r.remove();
	}
}
var i = /* @__PURE__ */ new WeakMap();
function a(e, t, n) {
	let r = e.isConnected && e.type === "submit" ? e.form ?? void 0 : void 0, a = i.get(e);
	a || i.set(e, a = /* @__PURE__ */ new Map());
	let o = a.get(t) ?? {};
	o.form !== r && (o.stop?.(), r?.addEventListener("submit", n.submit), r?.addEventListener("reset", n.reset), o.form = r, o.stop = () => {
		r?.removeEventListener("submit", n.submit), r?.removeEventListener("reset", n.reset);
	}, a.set(t, o));
}
function o(t) {
	return e(t, "click"), {};
}
export { o as createController, n as getForm, r as handleFormAction, a as syncFormListeners };
