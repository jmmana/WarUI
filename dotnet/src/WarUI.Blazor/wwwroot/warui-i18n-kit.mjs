// packages/components/dist/base/i18n-kit.js
var e = {
	a: "ȧ",
	b: "ƀ",
	c: "ƈ",
	d: "ḓ",
	e: "ḗ",
	f: "ƒ",
	g: "ɠ",
	h: "ħ",
	i: "ī",
	j: "ĵ",
	k: "ķ",
	l: "ŀ",
	m: "ḿ",
	n: "ƞ",
	o: "ǿ",
	p: "ƥ",
	q: "ɋ",
	r: "ř",
	s: "ş",
	t: "ŧ",
	u: "ŭ",
	v: "ṽ",
	w: "ẇ",
	x: "ẋ",
	y: "ẏ",
	z: "ẑ",
	A: "Ȧ",
	B: "Ɓ",
	C: "Ƈ",
	D: "Ḓ",
	E: "Ḗ",
	F: "Ƒ",
	G: "Ɠ",
	H: "Ħ",
	I: "Ī",
	J: "Ĵ",
	K: "Ķ",
	L: "Ŀ",
	M: "Ḿ",
	N: "Ƞ",
	O: "Ǿ",
	P: "Ƥ",
	Q: "Ɋ",
	R: "Ř",
	S: "Ş",
	T: "Ŧ",
	U: "Ŭ",
	V: "Ṽ",
	W: "Ẇ",
	X: "Ẋ",
	Y: "Ẏ",
	Z: "Ẑ"
};
function t(t) {
	if (!t) return t;
	let n = [...t].map((t) => e[t] ?? t).join(""), r = Math.max(1, Math.ceil(t.length * .3));
	return `[${n} ${"!".repeat(r)}]`;
}
function n(e, t, n = "en", r) {
	let i;
	try {
		i = new Intl.Collator(n, {
			sensitivity: "base",
			numeric: !0,
			...r
		});
	} catch {
		i = new Intl.Collator("en", {
			sensitivity: "base",
			numeric: !0
		});
	}
	return [...e].sort((e, n) => i.compare(t(e), t(n)));
}
function r(e, t, n) {
	let r = Math.floor(t);
	if (!e || !Number.isFinite(r) || r <= 0) return e;
	let i = n(e);
	return i.length <= r ? e : `${i.slice(0, Math.max(1, r - 1)).join("")}…`;
}
export { n as i, r as n, t as r, e as t };
