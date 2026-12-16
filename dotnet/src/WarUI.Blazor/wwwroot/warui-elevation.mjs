import { a as e } from "./warui-variants.mjs";
// packages/components/dist/components/button/features/elevation.js
function t(t) {
	return { willUpdate(n) {
		n.has("elevation") && (t.elevation = Math.round(e(t.elevation, 0, 3, 1)));
	} };
}
export { t as createController };
