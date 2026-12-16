import { n as e } from "./warui-features.mjs";
import { t } from "./warui-get-button-live-region.mjs";
// packages/components/dist/components/button/features/announce-changes.js
var n = /* @__PURE__ */ new WeakMap();
function r(r) {
	n.has(r) || n.set(r, setTimeout(() => {
		n.delete(r);
		let i = [e(r, "badge")?.getBadgeText(r)?.spoken, r.dot ? r.dotLabel : void 0].filter(Boolean).join(", ");
		i && (t(r.ownerDocument, r.announcePoliteness).textContent = i);
	}, r.announceThrottleMs));
}
function i(e) {
	return {
		willUpdate(t) {
			e.hasUpdated && e.announceChanges && (t.has("badge") || t.has("dot") || t.has("dotLabel")) && r(e);
		},
		hostDisconnected() {
			clearTimeout(n.get(e)), n.delete(e);
		}
	};
}
export { i as createController, r as emitChangeAnnouncement };
