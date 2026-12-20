import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { a as n } from "./warui-features.mjs";
import { t as r } from "./warui-get-explicit-name.mjs";
// packages/components/dist/components/button/features/new-tab-indicator.js
function i(e) {
	return e.newTabIndicator && e.target === "_blank";
}
function a(n) {
	return i(n) ? e`<span part="new-tab" aria-hidden="true">↗</span>${r(n) ? t : e`<span class="sr-only">${n.newTabText}</span>`}` : t;
}
function o(e) {
	return n(e, "label"), {};
}
export { o as createController, i as isNewTab, a as render };
