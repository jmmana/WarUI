import { i as e } from "./warui-features.mjs";
import { t } from "./warui-get-button-live-region.mjs";
import { n, t as r } from "./warui-get-button-string.mjs";
// packages/components/dist/components/button/features/announce-loaded.js
function i(e) {
	let i = t(e.ownerDocument, "polite");
	i.lang = n(e) ?? "", i.textContent = r(e, "loaded") ?? "";
}
function a(t) {
	return e(t, "loading"), {};
}
export { a as createController, i as emitLoadedAnnouncement };
