function e(e, t, n, r = n?.format ?? "csv") {
	if (typeof e != "string" || t.sanitizeFormulas === !1 || t.formulaGuard === "off") return e;
	let i = t.formulaTriggerChars ?? "=+-@	\r", a = (e) => {
		let t = e.normalize("NFKC");
		return t.length === 1 && i.includes(t);
	}, o = 0;
	for (; o < e.length;) {
		let t = e.charAt(o);
		if (a(t)) break;
		if (!/\s/u.test(t)) return e;
		o++;
	}
	if (o >= e.length || (n && t.onExportCellGuarded?.({
		...n,
		value: e
	}), r === "xlsx" && (t.formulaGuard ?? (t.formulaEscapeStrategy ? "prefix" : "typed-text")) === "typed-text")) return e;
	switch (t.formulaEscapeStrategy) {
		case "prefixSpace": return ` ${e}`;
		case "strip": {
			let t = o;
			for (; t < e.length && (a(e.charAt(t)) || /\s/u.test(e.charAt(t)));) t++;
			return e.slice(t);
		}
		default: return `'${e}`;
	}
}
export { e as t };
