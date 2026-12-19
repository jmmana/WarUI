// packages/components/dist/components/tree-grid/tree-number-format.js
var e = /* @__PURE__ */ new Map();
function t(t, n) {
	let r = `${t}|${JSON.stringify(n)}`, i = e.get(r);
	if (!i) {
		try {
			i = new Intl.NumberFormat(t, n);
		} catch {
			i = new Intl.NumberFormat("en", n);
		}
		e.set(r, i), e.size > 200 && e.delete(e.keys().next().value);
	}
	return i;
}
function n(e, n, r = {}) {
	if (e == null || e === "") return "";
	let i = typeof e == "number" ? e : Number(e);
	if (Number.isNaN(i)) return "";
	let { locale: a, ...o } = r;
	return t(a ?? n, o).format(i);
}
function r(e) {
	return e.replace(/\p{Nd}/gu, (e) => {
		let t = e.codePointAt(0), n = t;
		for (; /\p{Nd}/u.test(String.fromCodePoint(n - 1));) n--;
		return String((t - n) % 10);
	});
}
function i(e, n) {
	let i = r(e).trim();
	if (i === "") return null;
	let a = t(n, {}).formatToParts(12345.6), o = a.find((e) => e.type === "group")?.value ?? ",", s = a.find((e) => e.type === "decimal")?.value ?? ".", c = (e) => e.replace(/[\s   ']/g, " "), l = c(o), u = i.replace(/[−֊‒-―]/g, "-").replace(/[‎‏؜]/g, "").replace(/[^\d,.\s   '٫٬-]/g, "");
	u = c(u.replace(/٫/g, s).replace(/٬/g, o));
	let d = !1;
	if (u.startsWith("-") ? (d = !0, u = u.slice(1)) : /^\(.*\)$/.test(i) && (d = !0), u.includes("-")) return;
	let f = u.split(s);
	if (f.length > 2) return;
	let [p = "", m = ""] = f;
	if (m !== "" && !/^\d+$/.test(m)) return;
	let h = p;
	if (l === " " ? p.includes(" ") : p.includes(l)) {
		let e = p.split(l === " " ? " " : l), t = e[0];
		if (!/^\d{1,3}$/.test(t) || !e.slice(1).every((e) => /^\d{2,3}$/.test(e))) return;
		h = e.join("");
	} else if (!/^\d*$/.test(p)) return;
	if (h === "" && m === "") return;
	let g = Number(`${h || "0"}${m ? `.${m}` : ""}`);
	if (Number.isFinite(g)) return d ? -g : g;
}
export { n, i as r, r as t };
