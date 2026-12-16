import { t as e } from "./warui-get-raw-label-text.mjs";
import { t } from "./warui-is-button-busy.mjs";
import { o as n } from "./warui-variants.mjs";
import { c as r } from "./warui-button-options.mjs";
// packages/components/dist/functions/a11y/get-labelled-by-text.js
function i(e) {
	return (e.getAttribute("aria-labelledby")?.split(/\s+/u) ?? []).map((t) => e.ownerDocument.getElementById(t)?.textContent?.trim()).filter(Boolean).join(" ");
}
// packages/components/dist/functions/a11y/get-loading-mode.js
function a(e) {
	return t(e) ? n(e.labelWhileLoading, r, "keep") : "keep";
}
// packages/components/dist/functions/a11y/get-explicit-name.js
function o(t) {
	let n = e(t);
	return t.label.trim() || t.getAttribute("aria-label")?.trim() || i(t) || (a(t) === "hide" ? n : "") || (t.imageSrc && !n ? t.imageAlt ?? "" : "");
}
export { a as n, o as t };
