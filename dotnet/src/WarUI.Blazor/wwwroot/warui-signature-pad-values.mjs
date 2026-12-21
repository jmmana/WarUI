import { i as e, t } from "./warui-signature-model.mjs";
// packages/components/dist/components/signature-pad/signature-extras.js
var n = {
	barrel: "erase",
	eraser: "erase",
	double: "none"
};
function r(e) {
	return e === 2 ? "barrel" : e === 5 ? "eraser" : null;
}
function i(e, t, n = 350, r = 24) {
	return e !== null && t.at - e.at <= n && Math.hypot(t.x - e.x, t.y - e.y) <= r;
}
var a = (e) => e.replace(/[&<>"']/g, (e) => `&#${e.charCodeAt(0)};`), o = {
	smoothing: .8,
	velocity: !1,
	pressure: !0,
	minWidth: 1,
	maxWidth: 5
};
function s(n) {
	let r = n.padWidth ?? 600, i = n.padHeight ?? 200, s = n.label ?? "Signature", c;
	if (n.value.startsWith("data:image/")) c = `<img slot="static" src="${a(n.value)}" alt="${a(s)}" width="${r}" height="${i}">`;
	else {
		let l = "";
		try {
			l = t(n.value || "[]").map((t) => e(t, n.ink ?? o)).join("");
		} catch {
			l = "";
		}
		c = `<svg slot="static" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${a(s)}" viewBox="0 0 ${r} ${i}" width="${r}" height="${i}" style="max-inline-size:100%;block-size:auto">${l}</svg>`;
	}
	return `<war-signature-pad label="${a(s)}" pad-width="${r}" pad-height="${i}" value="${a(n.value)}" style="display:block">${c}</war-signature-pad>`;
}
var c = [
	{},
	{ "signature-line": "" },
	{ ruling: "ruled" },
	{ disabled: "" },
	{
		readonly: "",
		signer: "Ada Lovelace",
		"signed-at": "2026-01-15"
	},
	{
		required: "",
		"min-strokes": "2"
	},
	{
		mode: "type",
		"typed-name": "Ada Lovelace"
	},
	{ "low-vision": "" },
	{ loading: "" }
], l = (e) => `signatureAction${e[0].toUpperCase()}${e.slice(1)}`, u = "http://www.w3.org/2000/svg";
export { c as a, i, l as n, s as o, n as r, r as s, u as t };
