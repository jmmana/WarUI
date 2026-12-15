// packages/themes/dist/tokens/color.js
function e(e) {
	let t = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(e.trim())?.[1];
	if (!t) return;
	let n = t.length === 3 ? [...t].map((e) => e + e).join("") : t;
	return [
		0,
		2,
		4
	].map((e) => Number.parseInt(n.slice(e, e + 2), 16));
}
function t([e, t, n]) {
	return `#${[
		e,
		t,
		n
	].map((e) => Math.round(Math.min(255, Math.max(0, e))).toString(16).padStart(2, "0")).join("")}`;
}
function n([e, t, n]) {
	let [r = 0, i = 0, a = 0] = [
		e,
		t,
		n
	].map((e) => {
		let t = e / 255;
		return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * r + .7152 * i + .0722 * a;
}
function r(t, r) {
	let i = e(t), a = e(r);
	if (!i || !a) return;
	let [o = 0, s = 0] = [n(i), n(a)].sort((e, t) => t - e);
	return (o + .05) / (s + .05);
}
function i(n, r, i) {
	let a = e(n), o = e(r);
	if (!a || !o) throw TypeError(`Invalid colour: ${n} / ${r}`);
	let s = Math.min(1, Math.max(0, i));
	return t([
		0,
		1,
		2
	].map((e) => (a[e] ?? 0) * (1 - s) + (o[e] ?? 0) * s));
}
function a(e) {
	return (r(e, "#ffffff") ?? 0) >= (r(e, "#000000") ?? 0) ? "#ffffff" : "#000000";
}
// packages/themes/dist/tokens/palettes.js
var o = {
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
function s(t, n, r = !1) {
	if (n.length === 0) throw RangeError("A palette needs colours.");
	for (let t of n) if (!e(t)) throw TypeError(`Invalid palette colour: ${t}`);
	return {
		kind: t,
		colorBlindSafe: r,
		colors: [...n]
	};
}
function c(e, t) {
	let n = typeof e == "string" ? o[e] : e;
	if (!n) throw RangeError(`Unknown palette: ${typeof e == "string" ? e : "custom"}`);
	let r = Math.max(0, Math.floor(t)), { colors: a } = n;
	return n.kind === "categorical" || a.length === 1 ? Array.from({ length: r }, (e, t) => a[t % a.length] ?? "") : r === 1 ? [a[Math.floor((a.length - 1) / 2)] ?? ""] : Array.from({ length: r }, (e, t) => {
		let n = t / (r - 1) * (a.length - 1), o = Math.floor(n), s = a[o] ?? "";
		return i(s, a[Math.min(o + 1, a.length - 1)] ?? s, n - o);
	});
}
function l(e, t) {
	return Object.fromEntries(c(e, t).map((e, t) => [`--war-palette-${t + 1}`, e]));
}
export { r as a, a as c, o as i, s as n, i as o, l as r, e as s, c as t };
