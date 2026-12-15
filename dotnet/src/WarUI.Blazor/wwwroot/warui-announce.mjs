import { t as e } from "./warui-dev-warn.mjs";
// packages/components/dist/components/checkbox-group/features/announce.js
function t(t, n) {
	let r = t;
	r.announce && r.announceLevel !== "off" && (r.pendingAnnouncement = n, r.announcementTimer && clearTimeout(r.announcementTimer), r.announcementTimer = setTimeout(() => {
		r.announcementTimer = void 0, r.requestUpdate();
	}, e.instantTransitions ? 0 : 80));
}
export { t as queue };
