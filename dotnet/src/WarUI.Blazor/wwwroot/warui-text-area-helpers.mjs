var e = .8, t = /* @__PURE__ */ new Set([
	"vertical",
	"horizontal",
	"both",
	"none"
]), n = /* @__PURE__ */ new Set([
	"soft",
	"hard",
	"off"
]), r = /* @__PURE__ */ new Set([
	"above",
	"inside",
	"floating"
]), i = {
	grapheme: "grapheme",
	graphemes: "grapheme",
	codepoint: "codepoint",
	codepoints: "codepoint",
	utf16: "utf16",
	chars: "utf16",
	characters: "utf16",
	byte: "byte",
	bytes: "byte"
}, a = /* @__PURE__ */ new Set([
	"input",
	"blur",
	"submit",
	"always"
]), o = new TextEncoder();
function s(e, t) {
	if (typeof e != "number" || !Number.isFinite(e)) return t;
	let n = Math.floor(e);
	return n < 1 ? 1 : n > 200 ? 200 : n;
}
function c(e) {
	if (e === void 0 || typeof e != "number" || !Number.isFinite(e)) return;
	let t = Math.floor(e);
	return t < 1 ? 1 : t > 200 ? 200 : t;
}
function l(e) {
	if (e === void 0 || typeof e != "number" || !Number.isFinite(e)) return;
	let t = Math.floor(e);
	return t >= 0 ? t : void 0;
}
function u(e) {
	if (e === void 0 || typeof e != "number" || !Number.isFinite(e)) return;
	let t = Math.floor(e);
	return t >= 1 ? t : void 0;
}
function d(e) {
	if (e === void 0 || typeof e != "number" || !Number.isFinite(e)) return;
	let t = Math.floor(e);
	if (!(t < 1)) return t > 500 ? 500 : t;
}
function f(e, t) {
	let n = s(e, 3), r = c(t);
	return r === void 0 ? n : Math.max(n, r);
}
function p(e, t) {
	let n = c(t);
	if (n !== void 0) return Math.max(e, n);
}
function m(e) {
	return e && t.has(e) ? e : "vertical";
}
function h(e) {
	return e && n.has(e) ? e : "soft";
}
function g(e) {
	return e ? i[e.trim().toLowerCase()] ?? "grapheme" : "grapheme";
}
function _(e) {
	return e === "flag" ? "flag" : "block";
}
function v(e) {
	return e && a.has(e) ? e : "input";
}
function y(t) {
	return typeof t != "number" || !Number.isFinite(t) ? e : t > 1 && t <= 100 ? t / 100 : t <= 0 || t > 1 ? e : t;
}
function b(e, t) {
	return t ? "floating" : e && r.has(e) ? e : "above";
}
function x(e) {
	let t = e?.trim();
	return !t || t === "sans" ? "var(--war-text-area-font-family, var(--war-font-family, system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', 'PingFang SC', 'Hiragino Sans', 'Yu Gothic', 'Malgun Gothic', sans-serif))" : t === "mono" || t === "monospace" ? "var(--war-font-family-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace)" : t === "serif" ? "var(--war-font-family-serif, Georgia, Cambria, Times New Roman, serif)" : t;
}
function S(e) {
	let t = e?.trim();
	return !t || t === "normal" ? "var(--war-line-height-normal, 1.5)" : t === "tight" ? "var(--war-line-height-tight, 1.25)" : t === "relaxed" ? "var(--war-line-height-relaxed, 1.75)" : t;
}
function C(e) {
	let t = e?.trim();
	return !t || t === "md" ? "var(--war-font-size-md, 1rem)" : t === "sm" ? "var(--war-font-size-sm, 0.875rem)" : t === "lg" ? "var(--war-font-size-lg, 1.125rem)" : t;
}
function w(e, t) {
	return Number.isFinite(e) ? Math.max(0, Math.min(t, Math.floor(e))) : 0;
}
function T(e) {
	return typeof e == "string" ? e : void 0;
}
function E(e) {
	if (!e) return;
	let t = e.trim().match(/^(\d+(?:\.\d+)?)(?:px)?$/i);
	if (!t) return;
	let n = Number(t[1]);
	return Number.isFinite(n) && n >= 0 ? n : void 0;
}
function D(e, t, n) {
	let r = e;
	return t !== void 0 && (r = Math.max(t, r)), n !== void 0 && (r = Math.min(n, r)), r;
}
function O(e, t = "en") {
	if (!e) return [];
	let n = Intl.Segmenter;
	if (typeof n == "function") {
		let r = new n(t || "en", { granularity: "grapheme" });
		return Array.from(r.segment(e), (e) => ({
			segment: e.segment,
			index: e.index
		}));
	}
	let r = [], i = 0;
	for (let t of e) r.push({
		segment: t,
		index: i
	}), i += t.length;
	return r;
}
function k(e, t, n = "en") {
	if (!e) return 0;
	switch (t) {
		case "grapheme": return O(e, n).length;
		case "codepoint": return Array.from(e).length;
		case "utf16": return e.length;
		case "byte": return o.encode(e).length;
	}
}
function A(e, t, n, r = "en") {
	if (!e || t <= 0) return {
		sliced: "",
		overflow: e,
		splitIndex: 0
	};
	if (n === "grapheme") {
		let n = O(e, r);
		if (n.length <= t) return {
			sliced: e,
			overflow: "",
			splitIndex: e.length
		};
		let i = n[t].index;
		return {
			sliced: e.slice(0, i),
			overflow: e.slice(i),
			splitIndex: i
		};
	}
	if (n === "codepoint") {
		let n = Array.from(e);
		if (n.length <= t) return {
			sliced: e,
			overflow: "",
			splitIndex: e.length
		};
		let r = n.slice(0, t).join("");
		return {
			sliced: r,
			overflow: e.slice(r.length),
			splitIndex: r.length
		};
	}
	if (n === "utf16") {
		if (e.length <= t) return {
			sliced: e,
			overflow: "",
			splitIndex: e.length
		};
		let n = t, r = e.charCodeAt(n - 1), i = e.charCodeAt(n);
		return r >= 55296 && r <= 56319 && i >= 56320 && i <= 57343 && --n, {
			sliced: e.slice(0, n),
			overflow: e.slice(n),
			splitIndex: n
		};
	}
	let i = O(e, r), a = 0;
	for (let n of i) {
		let r = o.encode(n.segment).length;
		if (a + r > t) {
			let t = n.index;
			return {
				sliced: e.slice(0, t),
				overflow: e.slice(t),
				splitIndex: t
			};
		}
		a += r;
	}
	return {
		sliced: e,
		overflow: "",
		splitIndex: e.length
	};
}
function j(e, t = "en") {
	if (!e.trim()) return 0;
	let n = 0, r = e.replace(/(?:https?:\/\/|www\.)\S+/gi, () => (n += 1, " "));
	if (!r.trim()) return n;
	let i = Intl.Segmenter;
	if (typeof i == "function") {
		let e = new i(t || "en", { granularity: "word" }), a = 0;
		for (let t of e.segment(r)) t.isWordLike && (a += 1);
		return n + a;
	}
	return n + r.trim().split(/\s+/).filter(Boolean).length;
}
function M(e) {
	return e ? e.split(/\r\n|\r|\n/) : [];
}
function N(e) {
	return e.length === 0 ? 0 : M(e).length;
}
function P(e, t = 200) {
	return e <= 0 ? {
		bucket: "zero",
		minutes: 0
	} : e < t ? {
		bucket: "under-one",
		minutes: 1
	} : {
		bucket: "minutes",
		minutes: Math.max(1, Math.ceil(e / t))
	};
}
function F(e, t, n, r, i = "en") {
	if (!e || t === void 0 && n === void 0) return {
		text: e,
		linesTruncated: !1,
		lineLengthTruncated: !1
	};
	let a = e.split(/(\r\n|\r|\n)/), o = [], s = [];
	for (let e = 0; e < a.length; e += 1) e % 2 == 0 ? o.push(a[e] ?? "") : s.push(a[e] ?? "");
	let c = !1, l = !1;
	if (t !== void 0 && o.length > t && (o.length = t, s.length = Math.max(0, t - 1), c = !0), n !== void 0) for (let e = 0; e < o.length; e += 1) {
		let t = o[e];
		k(t, r, i) > n && (o[e] = A(t, n, r, i).sliced, l = !0);
	}
	let u = "";
	for (let e = 0; e < o.length; e += 1) u += o[e], e < s.length && (u += s[e]);
	return {
		text: u,
		linesTruncated: c,
		lineLengthTruncated: l
	};
}
function I(e, t, n, r, i = "en") {
	let a = M(e), o = a.length, s = t !== void 0 && o > t, c;
	if (n !== void 0) {
		for (let e = 0; e < a.length; e += 1) if (k(a[e], r, i) > n) {
			c = e + 1;
			break;
		}
	}
	return {
		lineCount: o,
		exceededLines: s,
		firstOverlongLine: c
	};
}
function L(e) {
	let t = typeof e == "string" ? e.split(",") : Array.isArray(e) ? e : [], n = /* @__PURE__ */ new Set(), r = [];
	for (let e of t) {
		if (typeof e != "string") continue;
		let t = e.trim();
		if (!t) continue;
		let i = R(t);
		i && !n.has(i) && (n.add(i), r.push(t));
	}
	return r;
}
function R(e) {
	return e.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
function z(e) {
	return !!(e && /[\p{L}\p{N}]/u.test(e));
}
function B(e, t = "en") {
	let n = O(e, t), r = "", i = [], a = [];
	for (let e of n) {
		let t = e.index, n = t + e.segment.length, o = R(e.segment);
		for (let e of o) r += e, i.push(t), a.push(n);
	}
	return {
		folded: r,
		starts: i,
		ends: a
	};
}
function V(e, t, n = "en") {
	if (!e || t.length === 0) return [];
	let { folded: r, starts: i, ends: a } = B(e, n);
	if (!r) return [];
	let o = t.map((e) => ({
		term: e,
		foldedTerm: R(e)
	})).filter((e) => e.foldedTerm.length > 0).sort((e, t) => t.foldedTerm.length - e.foldedTerm.length), s = [];
	for (let e of o) {
		let t = e.foldedTerm, n = Array.from(t), o = z(n[0]), c = z(n.at(-1)), l = 0;
		for (; l <= r.length - t.length;) {
			let n = r.indexOf(t, l);
			if (n === -1) break;
			let u = n + t.length, d = !o || !z(r[n - 1]), f = !c || !z(r[u]);
			if (d && f) {
				let t = i[n] ?? 0, r = a[u - 1] ?? t;
				if (r > t && s.push({
					term: e.term,
					start: t,
					end: r
				}), s.length >= 200) break;
			}
			l = n + Math.max(1, t.length);
		}
		if (s.length >= 200) break;
	}
	s.sort((e, t) => e.start - t.start || t.end - e.end);
	let c = [];
	for (let e of s) {
		let t = c.at(-1);
		t && e.start < t.end || c.push(e);
	}
	return c;
}
function H(e, t) {
	if (!e || t.length === 0) return e;
	let n = "", r = 0;
	for (let i of t) i.start > r && (n += e.slice(r, i.start)), r = Math.max(r, i.end);
	return r < e.length && (n += e.slice(r)), n;
}
function U(e, t) {
	try {
		if (e instanceof RegExp) {
			let n = Array.from(new Set(`${e.flags}${t}`.replace(/[^dgimsuvy]/g, "").split(""))).join("");
			return new RegExp(e.source, n);
		}
		return new RegExp(e, t);
	} catch {
		return;
	}
}
function W(e, t) {
	let n = [], r;
	for (; (r = t.exec(e)) !== null;) {
		let e = r.index, i = e + r[0].length;
		if (i > e && n.push({
			start: e,
			end: i
		}), r[0].length === 0 && (t.lastIndex += 1), n.length >= 200) break;
	}
	return n;
}
function G(e, t, n) {
	let r = [], i = [], a = [];
	for (let o of t) if (typeof o == "function") {
		let t = o(e);
		if (t === !0 || t == null) continue;
		if (t === !1) {
			r.push(n);
			continue;
		}
		if (typeof t == "string") {
			t.trim() && r.push(t);
			continue;
		}
		t.valid || (r.push(t.message || n), t.suggestion && i.push(t.suggestion), t.highlights && a.push(...t.highlights));
	} else if (o && typeof o == "object") {
		if (typeof o.validate == "function") {
			let t = o.validate(e);
			if (t === !0) continue;
			if (t === !1) {
				r.push(o.message || n), o.suggestion && i.push(o.suggestion);
				continue;
			}
			t.valid || (r.push(o.message || n), o.suggestion && i.push(o.suggestion), t.highlights && a.push(...t.highlights));
		} else if (o.pattern !== void 0) {
			let t = o.mode ?? "match";
			if (t === "forbid") {
				let t = U(o.pattern, "gu");
				if (!t) continue;
				let s = W(e, t);
				s.length > 0 && (r.push(o.message || n), o.suggestion && i.push(o.suggestion), a.push(...s));
			} else if (t === "require") {
				let t = U(o.pattern, "u");
				if (!t) continue;
				t.test(e) || (r.push(o.message || n), o.suggestion && i.push(o.suggestion));
			} else {
				if (!e) continue;
				let t = U(`^(?:${o.pattern instanceof RegExp ? o.pattern.source : o.pattern})$`, "su");
				t && !t.test(e) && (r.push(o.message || n), o.suggestion && i.push(o.suggestion));
			}
		}
	}
	return {
		messages: r,
		suggestions: i,
		highlights: a
	};
}
function K(e, t) {
	if (!t || !e) return !0;
	let n = U(`^(?:${t})$`, "su");
	return !n || n.test(e);
}
function q(e, t) {
	if (!e) return [];
	let n = t.map((t) => ({
		start: w(t.start, e.length),
		end: w(t.end, e.length),
		kind: t.kind
	})).filter((e) => e.end > e.start).sort((e, t) => e.start - t.start || e.end - t.end);
	if (n.length === 0) return [{ text: e }];
	let r = [], i = 0;
	for (let t of n) {
		let n = Math.max(i, t.start);
		n >= t.end || (n > i && r.push({ text: e.slice(i, n) }), r.push({
			text: e.slice(n, t.end),
			kind: t.kind
		}), i = t.end);
	}
	return i < e.length && r.push({ text: e.slice(i) }), r;
}
export { T as A, E as C, S as D, b as E, A as M, K as N, p as O, h as S, C as T, l as _, w as a, v as b, j as c, G as d, V as f, _ as g, g as h, D as i, H as j, f as k, F as l, d as m, q as n, N as o, L as p, I as r, k as s, e as t, P as u, u as v, x as w, y as x, m as y };
