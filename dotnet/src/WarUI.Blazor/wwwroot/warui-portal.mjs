import { c as e } from "./warui-backdrop-palettes.mjs";
import { a as t } from "./warui-backdrop-integration.mjs";
// packages/components/dist/components/backdrop/features/portal.js
var n = /* @__PURE__ */ new WeakMap();
function r(e) {
	let t = n.get(e);
	return t || n.set(e, t = {
		moving: !1,
		themeSetByPortal: !1
	}), t;
}
function i(e) {
	return n.get(e)?.moving ?? !1;
}
function a(e) {
	return n.get(e)?.themeSetByPortal ?? !1;
}
function o(t) {
	let n = r(t), i = t.ownerDocument.body;
	if (t.parentElement === i || n.marker) return;
	let a = e(t.parentElement);
	a && !t.getAttribute("data-war-theme") && (t.setAttribute("data-war-theme", a), n.themeSetByPortal = !0), n.marker = t.ownerDocument.createComment("war-backdrop"), n.moving = !0;
	try {
		t.parentNode?.insertBefore(n.marker, t), i.append(t);
	} finally {
		n.moving = !1;
	}
}
function s(e) {
	let t = n.get(e), r = t?.marker;
	if (t && r) {
		t.marker = void 0, t.themeSetByPortal && (t.themeSetByPortal = !1, e.removeAttribute("data-war-theme")), t.moving = !0;
		try {
			r.parentNode ? r.replaceWith(e) : r.remove();
		} finally {
			t.moving = !1;
		}
	}
}
function c(e) {
	let n = r(e);
	n.unwatchRoute ||= t(e.ownerDocument, () => {
		e.routeRule === "close" && e.visible && e.hide("route");
	});
}
function l(e) {
	let t = n.get(e);
	t?.unwatchRoute && (t.unwatchRoute(), t.unwatchRoute = void 0);
}
export { a as hasPortalTheme, i as isMoving, s as moveBack, o as moveToBody, c as startRouteWatch, l as stopRouteWatch };
