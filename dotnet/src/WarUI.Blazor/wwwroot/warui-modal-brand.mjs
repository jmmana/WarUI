import { t as e } from "./warui-brand.mjs";
// packages/components/dist/components/modal/modal-brand.js
function t(t, n) {
	let r = e(n);
	for (let [e, n] of Object.entries(r.tokens)) t.style.setProperty(e, n);
	return r.contrast;
}
export { t };
