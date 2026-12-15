// packages/components/dist/base/converters.js
var e = {
	fromAttribute: (e) => e === null || e.trim().toLowerCase() !== "false",
	toAttribute: (e) => e ? null : "false"
}, t = {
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
function n(e, n = {}) {
	if (!e) return e;
	let { expand: r = !0, accent: i = !0, markUntranslated: a = !0, translated: o = !1 } = n, s = e.replace(/(\{[\w-]+\})|([^{]+)/g, (e, n) => {
		if (n) return n;
		if (!i && !r) return e;
		let a = "";
		for (let n of e) i && Object.hasOwn(t, n) ? a += t[n] : a += n;
		if (r) {
			let t = Math.max(2, Math.ceil(e.trim().length * .25));
			e.trim().length > 0 && (a = `${a}${"~".repeat(Math.min(6, t))}`);
		}
		return a;
	});
	return a && !o ? `[!! ${s} !!]` : `[${s}]`;
}
export { e as n, n as t };
