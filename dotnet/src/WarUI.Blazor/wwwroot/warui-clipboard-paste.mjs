// ../gemini-lote3/packages/core/dist/grid/clipboard-paste.js
function e(e) {
	let t = [], n = [], r = "", i = !1, a = !0;
	for (let o = 0; o < e.length; o++) {
		let s = e.charAt(o);
		i ? s === "\"" ? e.charAt(o + 1) === "\"" ? (r += "\"", o++) : i = !1 : r += s : s === "\"" && a ? (i = !0, a = !1) : s === "	" ? (n.push(r), r = "", a = !0) : s === "\n" || s === "\r" ? (s === "\r" && e.charAt(o + 1) === "\n" && o++, n.push(r), t.push(n), n = [], r = "", a = !0) : (r += s, a = !1);
	}
	return (r !== "" || n.length) && (n.push(r), t.push(n)), t;
}
export { e as t };
