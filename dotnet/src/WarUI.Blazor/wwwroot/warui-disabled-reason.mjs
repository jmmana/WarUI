import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n, t as r } from "./warui-sync-described-by.mjs";
import { t as i } from "./warui-get-button-runtime.mjs";
import { t as a } from "./warui-is-soft-disabled.mjs";
import { n as o, t as s } from "./warui-button-tooltip.mjs";
// packages/components/dist/components/button/features/disabled-reason.js
var c = s;
function l(r) {
	let o = i(r);
	return !a(r) || !r.disabledReason ? t : e`<span
    part="tooltip"
    id=${`${n(r)}-reason`}
    role="tooltip"
    data-describes="3"
    ?hidden=${!o.tooltipOpen}
    >${r.disabledReason}</span
  >`;
}
function u(e) {
	return { updated() {
		o(e), r(e);
	} };
}
export { u as createController, l as render, c as styles };
