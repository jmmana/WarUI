import { t as e } from "./warui-is-button-development.mjs";
import { a as t, n } from "./warui-features.mjs";
// packages/components/dist/functions/dom/emit-dev-warning.js
function r(r, i, a) {
	if (!e(r)) return;
	let o = (e) => e?.emitWarning(r, i, a), s = n(r, "development");
	s ? o(s) : t(r, "development").then(o);
}
export { r as t };
