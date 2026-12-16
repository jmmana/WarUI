import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/checkbox/features/feedback.js
function n(n) {
	let r = n;
	return r.showValid && r.validationAttempted && r.computeValidity().valid && r.validMessage ? e`<span part="valid">${r.validMessage}</span>` : t;
}
function r(e) {
	let t = e, n = t.validationSummary;
	if (!n) return;
	let r = t.displayedErrorMessage();
	!t.invalid && !r ? n.dataset.warCheckboxSummary === t.labelId && (n.textContent = "", delete n.dataset.warCheckboxSummary, n.removeAttribute("aria-live")) : (n.dataset.warCheckboxSummary = t.labelId, n.setAttribute("aria-live", "polite"), n.tabIndex = 0, n.textContent = `${t.label || t.localize.message("checkboxLabel")}: ${r}`, n.onclick = () => t.focus());
}
export { n as render, r as summary };
