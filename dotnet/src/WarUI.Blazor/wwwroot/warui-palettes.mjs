import { n as e, r as t } from "./warui-color.mjs";
// ../gemini-lote3/packages/themes/dist/tokens/palettes.js
var n = {
	blues: {
		kind: "sequential",
		colorBlindSafe: !0,
		colors: [
			"#eff6ff",
			"#bfdbfe",
			"#60a5fa",
			"#2563eb",
			"#1e3a8a"
		]
	},
	"orange-blue": {
		kind: "diverging",
		colorBlindSafe: !0,
		colors: [
			"#9a3412",
			"#fb923c",
			"#f5f5f5",
			"#60a5fa",
			"#1e40af"
		]
	},
	"okabe-ito": {
		kind: "categorical",
		colorBlindSafe: !0,
		colors: [
			"#e69f00",
			"#56b4e9",
			"#009e73",
			"#f0e442",
			"#0072b2",
			"#d55e00",
			"#cc79a7",
			"#000000"
		]
	},
	brand: {
		kind: "categorical",
		colorBlindSafe: !1,
		colors: [
			"#1d4ed8",
			"#166534",
			"#854d0e",
			"#991b1b",
			"#075985",
			"#6b21a8"
		]
	}
};
function r(e, n, r = !1) {
	if (n.length === 0) throw RangeError("A palette needs colours.");
	for (let e of n) if (!t(e)) throw TypeError(`Invalid palette colour: ${e}`);
	return {
		kind: e,
		colorBlindSafe: r,
		colors: [...n]
	};
}
function i(t, r) {
	let i = typeof t == "string" ? n[t] : t;
	if (!i) throw RangeError(`Unknown palette: ${typeof t == "string" ? t : "custom"}`);
	let a = Math.max(0, Math.floor(r)), { colors: o } = i;
	return i.kind === "categorical" || o.length === 1 ? Array.from({ length: a }, (e, t) => o[t % o.length] ?? "") : a === 1 ? [o[Math.floor((o.length - 1) / 2)] ?? ""] : Array.from({ length: a }, (t, n) => {
		let r = n / (a - 1) * (o.length - 1), i = Math.floor(r), s = o[i] ?? "", c = o[Math.min(i + 1, o.length - 1)] ?? s;
		return e(s, c, r - i);
	});
}
function a(e, t) {
	return Object.fromEntries(i(e, t).map((e, t) => [`--war-palette-${t + 1}`, e]));
}
export { n as i, r as n, a as r, i as t };
