import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { i as n } from "./warui-features.mjs";
import { n as r, t as i } from "./warui-sync-described-by.mjs";
import { t as a } from "./warui-get-button-runtime.mjs";
import { t as o } from "./warui-get-slotted-label-text.mjs";
import { n as s, t as c } from "./warui-button-tooltip.mjs";
// packages/components/dist/components/button/features/truncate-tooltip.js
var l = c;
function u(n) {
	let i = a(n), s = n.label.trim() || o(n);
	return !n.truncateTooltip || !i.isLabelTruncated || !s ? t : e`<span
    part="tooltip"
    id=${r(n)}
    role="tooltip"
    data-describes="1"
    ?hidden=${!i.tooltipOpen}
    >${s}</span
  >`;
}
function d(e) {
	return n(e, "overflow"), { updated() {
		s(e), i(e);
	} };
}
export { d as createController, u as render, l as styles };
