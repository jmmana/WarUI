import { t as e } from "./warui-get-button-runtime.mjs";
// packages/components/dist/components/button/features/test-id.js
var t = [
	["[part=\"base\"]", ""],
	["[part=\"icon\"]", "-icon"],
	["[part=\"spinner\"]", "-spinner"],
	["[part=\"label\"]", "-label"]
], n = /* @__PURE__ */ new WeakMap();
function r(r) {
	let i = e(r).provider?.testIdAttribute ?? "data-testid", a = n.get(r);
	for (let [e, n] of t) {
		let t = r.renderRoot?.querySelector(e);
		a && t?.removeAttribute(a), r.testId && t?.setAttribute(i, `${r.testId}${n}`);
	}
	r.testId ? n.set(r, i) : n.delete(r);
}
function i(e) {
	return { updated: () => r(e) };
}
export { i as createController, r as syncTestId };
