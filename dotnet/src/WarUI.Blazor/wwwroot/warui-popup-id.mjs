import { a as e } from "./warui-features.mjs";
// packages/components/dist/components/button/features/popup-id.js
var t = /* @__PURE__ */ new WeakMap();
async function n(e, t) {
	e.expanded || e.click(), await new Promise((e) => setTimeout(e));
	let n = e.ownerDocument.getElementById(e.popupId ?? "")?.querySelectorAll("[role^=menuitem],[role=option],button,a[href]");
	n?.[t === "first" ? 0 : n.length - 1]?.focus();
}
function r(e, n) {
	let r = e.popupId && e.expanded ? e.ownerDocument.getElementById(e.popupId) ?? void 0 : void 0, i = e.control;
	r ? i?.setAttribute("aria-controls", r.id) : i?.removeAttribute("aria-controls"), i && "ariaControlsElements" in i && (i.ariaControlsElements = r ? [r] : null);
	let a = t.get(e);
	r !== a && (a?.removeEventListener("keydown", n), r?.addEventListener("keydown", n), r ? t.set(e, r) : t.delete(e));
}
function i(n) {
	e(n, "click");
	let i = (e) => {
		let { key: t } = e;
		(t === "Escape" || t === "Tab") && (n.control?.focus(), n.click());
	};
	return {
		updated() {
			r(n, i);
		},
		hostDisconnected() {
			t.get(n)?.removeEventListener("keydown", i), t.delete(n);
		}
	};
}
export { i as createController, n as openPopup, r as syncPopup };
