// packages/components/dist/base/pseudo-localize.js
var e = {
	a: "äá",
	e: "ëé",
	i: "ïí",
	o: "öó",
	u: "üú",
	A: "Ä",
	E: "Ë",
	I: "Ï",
	O: "Ö",
	U: "Ü",
	c: "ç",
	n: "ñ",
	s: "š",
	y: "ÿ",
	z: "ž"
};
function t(t, n = {}) {
	if (!t) return t;
	let { expand: r = !0, accent: i = !0, markUntranslated: a = !0, translated: o = !1 } = n, s = t.replace(/(\{[\w-]+\})|([^{]+)/g, (t, n) => {
		if (n) return n;
		if (!i && !r) return t;
		let a = "";
		for (let n of t) i && Object.hasOwn(e, n) ? a += e[n] : a += n;
		if (r) {
			let e = Math.max(2, Math.ceil(t.trim().length * .25));
			t.trim().length > 0 && (a = `${a}${"~".repeat(Math.min(6, e))}`);
		}
		return a;
	});
	return a && !o ? `[!! ${s} !!]` : `[${s}]`;
}
export { t };
