import { a as e } from "./warui-modal-i18n.mjs";
// packages/components/dist/components/modal/features/i18n.js
function t(t, n, r = {}) {
	return e(n, r, {
		locale: t.locale || t.closest("[lang]")?.getAttribute("lang") || "",
		messages: t.messages ?? void 0,
		pseudo: t.pseudoLocale,
		numberingSystem: t.numberingSystem
	});
}
export { t as text };
