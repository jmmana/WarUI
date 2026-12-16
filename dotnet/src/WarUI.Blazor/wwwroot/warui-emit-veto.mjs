import { t as e } from "./warui-emit-button-event.mjs";
// packages/components/dist/functions/events/emit-veto.js
function t(t, n, r) {
	t.onActivateVetoed?.({
		reason: n,
		error: r
	}), e(t, "activate-vetoed", {
		reason: n,
		error: r
	});
}
export { t };
