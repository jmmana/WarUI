import { t as e } from "./warui-brand.mjs";
// packages/components/dist/components/tabs/features/brand.js
function t(t) {
	try {
		for (let [n, r] of Object.entries(e(t.brand).tokens)) t.style.setProperty(n, r);
	} catch (e) {
		t.report("brand", e);
	}
}
export { t as applyBrand };
