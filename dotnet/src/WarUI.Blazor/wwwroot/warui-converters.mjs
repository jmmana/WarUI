// packages/components/dist/base/converters.js
var e = {
	fromAttribute: (e) => e === null || e.trim().toLowerCase() !== "false",
	toAttribute: (e) => e ? null : "false"
}, t = { fromAttribute: (e) => e === null ? void 0 : e !== "false" };
function n(e) {
	let t = e?.trim();
	if (t && /^[[{]/.test(t)) try {
		return JSON.parse(t);
	} catch {
		return;
	}
}
var r = {
	fromAttribute: (e) => e === null ? void 0 : n(e) ?? e,
	toAttribute: (e) => typeof e == "string" ? e : null
};
function i(e = [], t) {
	return {
		fromAttribute: (r) => r === null ? void 0 : r === "false" ? !1 : r === "" || r === "true" ? !0 : e.includes(r) ? r : n(r) ?? (t === void 0 ? r : t),
		toAttribute: (t) => t === !0 ? "" : e.includes(t) ? t : null
	};
}
export { n as a, t as i, e as n, r, i as t };
