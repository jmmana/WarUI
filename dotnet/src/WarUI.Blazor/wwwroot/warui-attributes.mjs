// packages/components/dist/base/attributes.js
function e(e, t, n) {
	e && (n === !0 ? n = "" : (n === "" || n === !1) && (n = void 0), n === void 0 ? e.removeAttribute(t) : e.getAttribute(t) !== n && e.setAttribute(t, n));
}
export { e as t };
