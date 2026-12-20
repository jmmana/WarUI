import { a as e } from "./warui-features.mjs";
import { t } from "./warui-get-button-runtime.mjs";
// packages/components/dist/components/button/features/cooldown-ms.js
var n = /* @__PURE__ */ new WeakMap();
function r(e) {
	if (e.cooldownMs <= 0) return;
	clearTimeout(n.get(e));
	let r = t(e);
	r.cooling = !0, e.requestUpdate(), n.set(e, setTimeout(() => {
		r.cooling = !1, n.delete(e), e.requestUpdate();
	}, e.cooldownMs));
}
function i(r) {
	return e(r, "state"), { hostDisconnected() {
		clearTimeout(n.get(r)), n.delete(r), t(r).cooling = !1;
	} };
}
export { r as applyCooldown, i as createController };
