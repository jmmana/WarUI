// ../gemini-lote3/packages/core/dist/grid/type-inference.js
var e = .9, t = {
	"true/false": {
		t: ["true"],
		f: ["false"]
	},
	"yes/no": {
		t: ["yes"],
		f: ["no"]
	},
	"y/n": {
		t: ["y"],
		f: ["n"]
	},
	"si/no": {
		t: ["si", "sí"],
		f: ["no"]
	},
	"ja/nein": {
		t: ["ja"],
		f: ["nein"]
	},
	"oui/non": {
		t: ["oui"],
		f: ["non"]
	}
}, n = [
	"YYYY-MM-DD",
	"DD/MM/YYYY",
	"MM/DD/YYYY",
	"DD.MM.YYYY",
	"DD-MM-YYYY",
	"MM-DD-YYYY",
	"YYYY/MM/DD",
	"YYYY-MM-DDTHH:mm:ss",
	"YYYY-MM-DDTHH:mm"
], r = (e) => e.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"), i = (e) => e == null || typeof e == "string" && e.trim() === "";
function a(e) {
	try {
		let t = new Intl.NumberFormat(e).formatToParts(12345.6);
		return {
			decimal: t.find((e) => e.type === "decimal")?.value ?? ".",
			group: t.find((e) => e.type === "group")?.value ?? ","
		};
	} catch {
		return {
			decimal: ".",
			group: ","
		};
	}
}
var o = /* @__PURE__ */ new Map();
function s(e, t) {
	let n = `${e}|${t}`, i = o.get(n);
	if (!i) {
		let a = r(e), s = t ? /^[\s  ]$/u.test(t) ? "[\\s\\u00a0\\u202f]" : r(t) : void 0, c = s ? `(?:\\d{1,3}(?:${s}\\d{3})+|\\d+)` : "\\d+";
		i = RegExp(`^[+-]?${c}(?:${a}\\d+)?$|^[+-]?${a}\\d+$`, "u"), o.set(n, i);
	}
	return i;
}
function c(e, t = ".", n = ",") {
	let r = e.trim();
	if (!s(t, n).test(r)) return;
	let i = r;
	n && (i = i.split(/[\s  ]/u.test(n) ? /[\s  ]/u : n).join("")), i = i.replace(t, ".");
	let a = Number(i);
	return Number.isFinite(a) ? a : void 0;
}
function l(e, t) {
	return `#${t || ""}##0${e}00`.replace(/\s/gu, " ");
}
var u = /* @__PURE__ */ new Map();
function d(e) {
	let t = u.get(e);
	if (!t) {
		let n = [], i = "";
		for (let t of e.split(/(YYYY|MM|DD|HH|mm|ss)/u)) t && (t === "YYYY" ? (i += "(\\d{4})", n.push(t)) : /^(MM|DD|HH|mm|ss)$/u.test(t) ? (i += "(\\d{2})", n.push(t)) : i += r(t));
		let a = "(?:\\.\\d+)?(Z|[+-]\\d{2}:?\\d{2})?", o = /ss/u.test(e), s = /HH/u.test(e) ? o ? a : `(?::(\\d{2}))?${a}` : "";
		s && !o && n.push("ss"), t = {
			regex: RegExp(`^${i}${s}$`, "u"),
			order: n
		}, u.set(e, t);
	}
	return t;
}
function f(e, t) {
	let { regex: n, order: r } = d(t), i = n.exec(e.trim());
	if (!i) return;
	let a = {};
	r.forEach((e, t) => {
		let n = i[t + 1];
		n !== void 0 && (a[e] = Number(n));
	});
	let o = /HH/u.test(t) ? i[r.length + 1] : void 0, { YYYY: s, MM: c, DD: l } = a;
	if (s === void 0 || c === void 0 || l === void 0) return;
	let u = a.HH ?? 0, f = a.mm ?? 0, p = a.ss ?? 0;
	if (c < 1 || c > 12 || u > 23 || f > 59 || p > 59) return;
	let m = Date.UTC(s, c - 1, l, u, f, p), h = new Date(m);
	if (h.getUTCMonth() !== c - 1 || h.getUTCDate() !== l) return;
	let g = 0, _ = o && o !== "Z" ? /^([+-])(\d{2}):?(\d{2})$/u.exec(o) : null;
	return _ && (g = (_[1] === "-" ? -1 : 1) * (Number(_[2]) * 60 + Number(_[3]))), /* @__PURE__ */ new Date(m - g * 6e4);
}
function p(e) {
	try {
		let t = new Intl.DateTimeFormat(e).formatToParts(new Date(Date.UTC(2026, 10, 25))), n = t.findIndex((e) => e.type === "month"), r = t.findIndex((e) => e.type === "day");
		return n >= 0 && n < r;
	} catch {
		return !1;
	}
}
function m(e) {
	let n = e.trim().toLowerCase();
	for (let [e, { t: r, f: i }] of Object.entries(t)) if (r.includes(n) || i.includes(n)) return e;
}
function h(e) {
	let n = e.trim().toLowerCase();
	for (let { t: e, f: r } of Object.values(t)) {
		if (e.includes(n)) return !0;
		if (r.includes(n)) return !1;
	}
}
var g = (e) => e >= .85 ? "high" : e >= .6 ? "medium" : "low";
function _(e, t, n, r, i = {}) {
	let a = t - n, o = Math.round(Math.max(0, Math.min(1, r)) * 100) / 100;
	return {
		type: e,
		confidence: o,
		confidenceLabel: g(o),
		sampleCount: t,
		mismatches: a,
		mismatchRatio: t ? Math.round(a / t * 100) / 100 : 0,
		ambiguous: !1,
		...i
	};
}
function v(t, r) {
	let o = t.filter((e) => !i(e)), s = o.length;
	if (s === 0) return _("string", 0, 0, .1, { note: "No values to analyse." });
	let u = o.map((e) => typeof e == "string" ? e.trim() : e), d = u.filter((e) => typeof e == "string"), h = s < 3, g = (e) => h ? Math.min(e, .6) : e;
	if (u.every((e) => e === 0 || e === 1 || e === "0" || e === "1") && new Set(u.map(String)).size === 2) return _("boolean", s, s, g(.8), {
		format: "1/0",
		note: "Column holds only 0 and 1."
	});
	let v = /* @__PURE__ */ new Map(), y = 0;
	for (let e of u) if (typeof e == "boolean") y++, v.set("true/false", (v.get("true/false") ?? 0) + 1);
	else if (typeof e == "string") {
		let t = m(e);
		t && (y++, v.set(t, (v.get(t) ?? 0) + 1));
	}
	let b = y / s, x = [...v.entries()].sort((e, t) => t[1] - e[1])[0]?.[0], S = d.some((e) => /^[+-]?0\d/u.test(e)), C = d.some((e) => /^\d{16,}$/u.test(e)), w;
	if (!S && !C) for (let e of r) {
		let t = a(e), n = 0;
		for (let e of u) typeof e == "number" ? n += +!!Number.isFinite(e) : typeof e == "string" && c(e, t.decimal, t.group) !== void 0 && n++;
		(!w || n > w.matches) && (w = {
			matches: n,
			locale: e,
			sep: t
		});
	}
	let T = w ? w.matches / s : 0, E = p(r[0] ?? "en-US"), D = [...n].sort((e, t) => {
		let n = (e) => e === "MM/DD/YYYY" ? +!E : e === "DD/MM/YYYY" ? +!!E : 2;
		return n(e) - n(t);
	}).map((e) => {
		let t = 0;
		for (let n of u) n instanceof Date ? t += +!!Number.isFinite(n.getTime()) : typeof n == "string" && f(n, e) && t++;
		return {
			format: e,
			matches: t
		};
	}), O = D.reduce((e, t) => t.matches > e.matches ? t : e), k = O.matches / s, A = D.filter((e) => e.matches === O.matches && e.format !== O.format), j = O.matches > 0 && A.length > 0;
	if (b >= e) return _("boolean", s, y, g(b), { format: x });
	if (w && T >= e) {
		let { sep: e, locale: t } = w;
		return _("number", s, w.matches, g(T), {
			decimalSeparator: e.decimal,
			groupingSeparator: e.group,
			locale: t,
			format: l(e.decimal, e.group)
		});
	}
	if (k >= e) {
		let e = j;
		return _("date", s, O.matches, g(e ? Math.min(k, .7) : k), {
			format: O.format,
			ambiguous: e,
			...e && { note: `Also fits ${A.map((e) => e.format).join(", ")}; ${O.format} chosen by locale.` }
		});
	}
	let M = Math.max(b, T, k);
	if (M >= .3) {
		let e = Math.round(M * s);
		return _("string", s, e, 1 - M, { note: `Mixed values: ${s - e} of ${s} do not fit the closest type.` });
	}
	return _("string", s, 0, g(.9), {
		...S && { note: "Leading zeros kept as text." },
		...C && { note: "Long digit strings kept as text." }
	});
}
function y(e) {
	return e ?? null;
}
function b(e, t, n) {
	if (e.length === 0 || e.some((e) => typeof e != "string" || e.trim() === "")) return !1;
	let r = e;
	if (new Set(r.map((e) => e.trim().toLowerCase())).size !== r.length) return !1;
	let i = (e) => v([e], n).type;
	if (r.some((e) => ["number", "date"].includes(i(e)))) return !1;
	if (t.length === 0) return !0;
	let a = Math.max(...t.map((e) => e.length), e.length), o = !1;
	for (let e = 0; e < a; e++) v(t.map((t) => t[e] ?? null), n).type !== "string" && (o = !0);
	return o || r.every((e) => e.length <= 60);
}
function x(e, t = {}) {
	let n = t.locales?.length ? t.locales : ["en-US"], r = Math.max(1, Math.floor(Number.isFinite(t.sampleSize) ? t.sampleSize : 200)), a, o, s;
	if (Array.isArray(e)) {
		let c = e, l = c[0] ?? [];
		s = t.hasHeader ?? b(l, c.slice(1, r + 1), n), a = s ? l.map((e, t) => i(e) ? `Column ${t + 1}` : String(e).trim()) : l.map((e, t) => `Column ${t + 1}`), o = s ? c.slice(1) : c;
	} else {
		let n = e;
		a = n.headers, o = n.rows, s = t.hasHeader ?? !0;
	}
	let c = o.slice(0, r), l = Math.max(a.length, ...c.map((e) => e.length), 0), u = Array.from({ length: l }, (e, t) => ({
		index: t,
		header: a[t] ?? `Column ${t + 1}`,
		...v(c.map((e) => y(e[t])), n)
	}));
	return {
		hasHeader: s,
		sampleSize: c.length,
		columns: u
	};
}
export { c as a, f as i, a as n, h as r, x as t };
