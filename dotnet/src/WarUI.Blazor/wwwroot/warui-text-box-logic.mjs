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
function r(e, t, n) {
	let r = t, i = "";
	for (; r < e.length && e[r]?.literal !== void 0;) i += e[r]?.literal, r++;
	let a = e[r];
	for (; a?.optional && a.token && !a.token.test(n);) {
		let t = a.optional, n = r;
		for (; e[n]?.optional === t;) n++;
		for (i = ""; e[n] && e[n]?.literal !== void 0;) i += e[n++]?.literal;
		r = n, a = e[r];
	}
	return {
		target: r,
		literals: i,
		slot: a
	};
}
function i(e, t, i = {}) {
	let a = n(t, i.tokens), o = 0, s = "", c = "", l = 0, u = i.caretRaw === 0 ? 0 : -1, d = 0;
	for (let t of e) {
		let { target: e, literals: n, slot: f } = r(a, o, t);
		f?.token ? n && t === n[d] ? d++ : f.token.test(t) ? (s += n + t, c += t, d = 0, o = e + 1, i.caretRaw === Array.from(c).length && (u = s.length)) : l++ : l++;
	}
	return {
		display: s,
		raw: c,
		complete: !a.slice(o).some((e) => e.token && !e.optional),
		rejected: l,
		caret: u < 0 ? s.length : u
	};
}
function a(e, t, r = "_", i) {
	let a = 0, o = "";
	for (let s of n(e, i)) s.optional || (s.token && a++, a <= t && s.token || (o += s.token ? r : s.literal ?? ""));
	return o;
}
function o(e, t) {
	let n;
	try {
		n = RegExp(`^(?:${t})$`, "u");
	} catch {
		return e;
	}
	return Array.from(e).filter((e) => n.test(e)).join("");
}
function s(e, t) {
	return t === "upper" ? e.toLocaleUpperCase() : t === "lower" ? e.toLocaleLowerCase() : e;
}
function c(e, t) {
	return t === "word" ? Array.from(new Intl.Segmenter(void 0, { granularity: "word" }).segment(e)).filter((e) => e.isWordLike).length : t === "byte" ? new TextEncoder().encode(e).length : t === "utf16" ? e.length : t === "codepoint" ? Array.from(e).length : Array.from(new Intl.Segmenter().segment(e)).length;
}
function l(e) {
	return e.replace(/\r\n?/g, "\n");
}
function u(e, t) {
	return t === void 0 ? "ok" : e > t ? "over" : e >= t * .9 ? "warning" : "ok";
}
export { a, o as i, c as n, l as o, u as r, s, i as t };
