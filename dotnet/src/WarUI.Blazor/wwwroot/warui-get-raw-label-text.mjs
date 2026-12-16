import { t as e } from "./warui-get-slotted-label-text.mjs";
// packages/components/dist/functions/a11y/get-raw-label-text.js
function t(t) {
	return e(t) || t.textContent?.trim() || "";
}
export { t };
