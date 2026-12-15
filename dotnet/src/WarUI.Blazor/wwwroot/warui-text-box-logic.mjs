// packages/components/dist/components/text-box/text-box-logic.js
var e = {
	9: /\p{Nd}/u,
	a: /\p{L}/u,
	"*": /[\p{L}\p{Nd}]/u
}, t = /* @__PURE__ */ new Map();
function n(n, r) {
	let i = r ? void 0 : t.get(n);
	if (i) return i;
	let a = {
		...e,
		...r
	}, o = [], s = 0, c;
	for (let e = 0; e < n.length; e++) {
		let t = n[e];
		t === "[" ? c = ++s : t === "]" ? c = void 0 : t === "\\" && e + 1 < n.length ? o.push({
			literal: n[++e],
			optional: c
		}) : a[t] ? o.push({
			token: a[t],
			optional: c
		}) : o.push({
			literal: t,
			optional: c
		});
	}
	return r || t.set(n, o), o;
}
function r(e, t, r = {}) {
	let i = n(t, r.tokens), a = 0, o = "", s = "", c = 0, l = r.caretRaw === 0 ? 0 : -1, u = 0;
	for (let t of e) {
		let e = a, n = "";
		for (; e < i.length && i[e]?.literal !== void 0;) n += i[e]?.literal, e++;
		let d = i[e];
		for (; d?.optional && d.token && !d.token.test(t);) {
			let t = d.optional, r = e;
			for (; i[r]?.optional === t;) r++;
			for (n = ""; i[r] && i[r]?.literal !== void 0;) n += i[r++]?.literal;
			e = r, d = i[e];
		}
		d?.token ? n && t === n[u] ? u++ : d.token.test(t) ? (o += n + t, s += t, u = 0, a = e + 1, r.caretRaw === Array.from(s).length && (l = o.length)) : c++ : c++;
	}
	return {
		display: o,
		raw: s,
		complete: !i.slice(a).some((e) => e.token && !e.optional),
		rejected: c,
		caret: l < 0 ? o.length : l
	};
}
function i(e, t, r = "_", i) {
	let a = 0, o = "";
	for (let s of n(e, i)) s.optional || (s.token && a++, a <= t && s.token || (o += s.token ? r : s.literal ?? ""));
	return o;
}
function a(e, t) {
	let n;
	try {
		n = RegExp(`^(?:${t})$`, "u");
	} catch {
		return e;
	}
	return Array.from(e).filter((e) => n.test(e)).join("");
}
function o(e, t) {
	return t === "upper" ? e.toLocaleUpperCase() : t === "lower" ? e.toLocaleLowerCase() : e;
}
function s(e, t) {
	return t === "word" ? Array.from(new Intl.Segmenter(void 0, { granularity: "word" }).segment(e)).filter((e) => e.isWordLike).length : t === "byte" ? new TextEncoder().encode(e).length : t === "utf16" ? e.length : t === "codepoint" ? Array.from(e).length : Array.from(new Intl.Segmenter().segment(e)).length;
}
function c(e) {
	return e.replace(/\r\n?/g, "\n");
}
function l(e, t) {
	return t === void 0 ? "ok" : e > t ? "over" : e >= t * .9 ? "warning" : "ok";
}
export { i as a, a as i, s as n, c as o, l as r, o as s, r as t };
