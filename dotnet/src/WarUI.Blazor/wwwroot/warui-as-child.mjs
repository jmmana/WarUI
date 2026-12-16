import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
import { i as t, n } from "./warui-features.mjs";
import { t as r } from "./warui-is-button-blocked.mjs";
// packages/components/dist/components/button/features/as-child.js
function i(e) {
	return e.asChild ? e.firstElementChild : null;
}
function a(t) {
	return t.asChild ? e`<slot @slotchange=${() => t.requestUpdate()}></slot>` : void 0;
}
function o(e) {
	let t = i(e);
	t && (t.classList.add(...e.classList), t.matches("a[href],button") || (t.setAttribute("role", t.getAttribute("role") ?? "button"), t.setAttribute("tabindex", t.getAttribute("tabindex") ?? "0")), t.toggleAttribute("data-war-button", !0), r(e) ? t.setAttribute("aria-disabled", "true") : t.removeAttribute("aria-disabled"));
}
function s(e) {
	t(e, "click");
	let r = (t) => {
		e.asChild && t.target === e.firstElementChild && n(e, "click")?.handleClick(e, t);
	};
	return {
		hostConnected() {
			e.addEventListener("click", r);
		},
		hostDisconnected() {
			e.removeEventListener("click", r);
		},
		updated() {
			o(e);
		}
	};
}
export { s as createController, i as getControl, a as render, o as syncChild };
