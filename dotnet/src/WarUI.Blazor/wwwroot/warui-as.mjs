import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
import { i as t, o as n } from "./warui-features.mjs";
import { t as r } from "./warui-is-hard-disabled.mjs";
import { t as i } from "./warui-apply-enum-fallback.mjs";
import { a } from "./warui-button-options.mjs";
import { renderLink as o } from "./warui-href.mjs";
// packages/components/dist/components/button/features/as.js
function s(t, i, a, s) {
	if (t.as === "a") return o(t, i, a, s);
	if (t.as !== "div" && t.as !== "span") return;
	let c = r(t) && !t.focusableWhenDisabled ? -1 : 0, l = n(t, "responsive", []), u = e`${i}${a}`;
	return t.as === "div" ? e`${l}<div part="base" role="button" tabindex=${c} data-variant="solid" data-intent="primary" data-size="md" data-density="comfortable" data-shape="default" data-content-align="center" data-overflow="visible" data-dir="ltr" data-state="idle" data-spinner-placement="start" aria-busy="false" aria-disabled="false">${u}</div>${s}` : e`${l}<span part="base" role="button" tabindex=${c} data-variant="solid" data-intent="primary" data-size="md" data-density="comfortable" data-shape="default" data-content-align="center" data-overflow="visible" data-dir="ltr" data-state="idle" data-spinner-placement="start" aria-busy="false" aria-disabled="false">${u}</span>${s}`;
}
function c(e) {
	return { willUpdate(n) {
		i(e, n, "as", a, void 0), (e.as === "div" || e.as === "span" || e.as === "a") && t(e, "click");
	} };
}
export { c as createController, s as render };
