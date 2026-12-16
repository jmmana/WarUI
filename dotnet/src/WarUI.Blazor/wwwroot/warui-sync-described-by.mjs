import { t as e } from "./warui-get-button-runtime.mjs";
import { t } from "./warui-get-button-base.mjs";
import { i as n } from "./warui-button-host.mjs";
// packages/components/dist/functions/dom/get-button-id.js
function r(t) {
	return e(t).id ??= `war-btn-tip-${++n.next}`;
}
// packages/components/dist/functions/dom/sync-described-by.js
function i(e) {
	let n = [...e.renderRoot?.querySelectorAll("[data-describes]") ?? []].sort((e, t) => +e.dataset.describes - t.dataset.describes).map((e) => e.id).join(" "), r = t(e);
	r && (n ? r.setAttribute("aria-describedby", n) : r.removeAttribute("aria-describedby"));
}
export { r as n, i as t };
