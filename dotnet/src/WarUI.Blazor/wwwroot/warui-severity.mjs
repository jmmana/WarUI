import { i as e, o as t } from "./warui-variants.mjs";
// packages/components/dist/components/alert/severity.js
var n = [
	"polite",
	"assertive",
	"off"
], r = {
	info: {
		tone: "info",
		icon: "info",
		politeness: "polite"
	},
	success: {
		tone: "success",
		icon: "check",
		politeness: "polite"
	},
	warning: {
		tone: "warning",
		icon: "warning",
		politeness: "assertive"
	},
	error: {
		tone: "danger",
		icon: "error",
		politeness: "assertive"
	},
	neutral: {
		tone: "neutral",
		icon: "neutral",
		politeness: "polite"
	}
}, i = new Map(Object.entries(r).map(([e, t]) => [e, Object.freeze(t)])), a = new EventTarget();
function o() {
	return new Map(i);
}
function s(e) {
	return i.get(e) ?? r.info;
}
function c(e) {
	return e && i.has(e) ? e : "info";
}
function l(r, o) {
	if (typeof r != "string" || !/^[a-z][a-z0-9-]*$/.test(r) || i.has(r) || !o || typeof o != "object") return !1;
	let s = t(o.tone, e, void 0), c = t(o.politeness, n, void 0), l = typeof o.icon == "string" ? o.icon.trim() : "";
	if (!s || !c || !l) return !1;
	let u = typeof o.label == "string" ? o.label.trim() : "";
	return i.set(r, Object.freeze({
		tone: s,
		icon: l,
		politeness: c,
		...u ? { label: u } : {}
	})), a.dispatchEvent(new CustomEvent("change", { detail: r })), !0;
}
var u = /* @__PURE__ */ new Map([
	["info", "M12 10v6m0-8h.01 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"],
	["check", "m7 12 3 3 7-7 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"],
	["warning", "M12 3 2.5 20h19L12 3Zm0 6v5m0 3h.01"],
	["error", "m9 9 6 6m0-6-6 6 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"],
	["neutral", "M8 12h8 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"]
]);
export { c as a, o as i, n, a as o, l as r, s, u as t };
