// packages/components/dist/components/modal/features/route.js
var e = (e) => e;
function t(t) {
	let n = t.ownerDocument.defaultView;
	if (!n || !t.route && !t.closeOnBack) return;
	let r = t.route ? `#${t.route}` : n.location.hash;
	t.route && n.location.hash === r || (n.history.pushState({ warModal: !0 }, "", r || n.location.href), e(t).routed = !0);
}
function n(t) {
	let n = e(t), r = t.ownerDocument.defaultView;
	r && (n.routed ? (n.routed = !1, r.history.back()) : t.route && r.location.hash === `#${t.route}` && r.history.replaceState(null, "", r.location.pathname));
}
function r(n) {
	let r = e(n), i = n.ownerDocument.defaultView;
	i && (n.route || n.closeOnBack) && (n.route && i.location.hash === `#${n.route}` ? n.show() : n.open && r.unlock && (r.routed = !1, r.dismiss("back"), n.open && t(n)));
}
export { t as enterRoute, n as leaveRoute, r as onHistory };
