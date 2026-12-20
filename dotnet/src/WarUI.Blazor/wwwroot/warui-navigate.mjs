import { a as e } from "./warui-features.mjs";
// packages/components/dist/functions/misc/is-button-route-click.js
function t(e, t, n) {
	return !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && (!t || t === "_self") && n === void 0;
}
// packages/components/dist/components/button/features/navigate.js
function n(e, n) {
	let { href: r, target: i, download: a, navigate: o } = e;
	r && o && t(n, i, a) && (n.preventDefault(), o(r));
}
function r(t) {
	return e(t, "click"), {};
}
export { r as createController, n as handleLinkRouting };
