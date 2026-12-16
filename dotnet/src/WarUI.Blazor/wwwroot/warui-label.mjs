import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
import { t } from "./warui-attributes.mjs";
import { n } from "./warui-features.mjs";
import { t as r } from "./warui-get-button-base.mjs";
import { t as i } from "./warui-get-button-runtime.mjs";
import { n as a, t as o } from "./warui-get-explicit-name.mjs";
// packages/components/dist/components/button/features/label.js
function s(t) {
	let r = i(t), o = a(t) === "replace" && t.loadingText ? t.loadingText : r.armed ? t.confirmText : r.feedbackText || e`<slot name="label"><slot></slot></slot>`;
	return n(t, "stableWidth")?.renderCandidates(t, o) ?? o;
}
function c(e) {
	let t = o(e);
	if (t) return [
		t,
		n(e, "badge")?.getBadgeText(e)?.spoken,
		e.dot ? e.dotLabel : void 0,
		e.descriptionPlacement && !e.describeDescription ? e.description : void 0,
		n(e, "newTabIndicator")?.isNewTab(e) ? e.newTabText : void 0
	].filter(Boolean).join(", ");
}
function l(e) {
	return { updated() {
		t(r(e), "aria-label", c(e));
	} };
}
export { l as createController, c as getAccessibleLabel, s as renderBody };
