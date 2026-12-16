import { t as e } from "./warui-apply-listeners.mjs";
import { t } from "./warui-emit-button-event.mjs";
import { i as n } from "./warui-button-strings.mjs";
// packages/components/dist/components/button/features/sanitize-bidi.js
function r(e, r) {
	let i = e.sanitizeBidi;
	if (i === "off") return;
	let a = 0, o = /* @__PURE__ */ new Set();
	for (let e of r.assignedNodes({ flatten: !0 })) {
		if (e.nodeType !== Node.TEXT_NODE || !e.textContent) continue;
		let t = n(e.textContent, i);
		if (t.text !== e.textContent) {
			e.textContent = t.text, a += t.removed;
			for (let e of t.kinds) o.add(e);
		}
	}
	(a > 0 || o.size > 0) && t(e, "bidisanitize", {
		removed: a,
		kinds: [...o]
	});
}
function i(t) {
	return { updated(n) {
		let i = t.renderRoot?.querySelector("[part=label] slot:not([name])");
		i && (e(i, "sanitizeBidi", { slotchange: () => r(t, i) }), n.has("sanitizeBidi") && r(t, i));
	} };
}
export { r as applyBidiSanitizing, i as createController };
