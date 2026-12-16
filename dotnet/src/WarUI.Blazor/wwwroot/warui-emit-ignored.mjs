import { t as e } from "./warui-emit-button-event.mjs";
// packages/components/dist/functions/events/emit-ignored.js
function t(t, n) {
	t.onActivateIgnored?.({ reason: n }), e(t, "activate-ignored", { reason: n });
}
export { t };
