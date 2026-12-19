import { t as e } from "./warui-digits.mjs";
// packages/components/dist/components/slider/slider-value-parsing.js
var t = 864e5, n = Date.UTC(2025, 0, 1), r = Date.UTC(2025, 11, 31);
function i(e, t = "label", n = "value") {
	return !Array.isArray(e) || e.length === 0 ? [] : e.map((e, r) => {
		if (typeof e == "string" || typeof e == "number") return {
			index: r,
			key: e,
			label: String(e)
		};
		let i = e && typeof e == "object" ? e : {}, a = i[n] ?? i.key ?? i.value ?? i[t] ?? r, o = typeof a == "string" || typeof a == "number" ? a : String(r), s = i[t] ?? i.label ?? o;
		return {
			index: r,
			key: o,
			label: String(typeof s == "string" || typeof s == "number" ? s : o)
		};
	});
}
function a(e) {
	if (!Number.isFinite(e)) return 0;
	let t = String(e).toLowerCase(), n = t.indexOf("e");
	if (n !== -1) {
		let e = t.slice(0, n), r = Number(t.slice(n + 1)), i = e.indexOf("."), a = i === -1 ? 0 : e.length - i - 1;
		return Math.max(0, a - r);
	}
	let r = t.indexOf(".");
	return r === -1 ? 0 : t.length - r - 1;
}
function o(t) {
	if (typeof t == "number") return Number.isFinite(t) ? t : null;
	if (typeof t == "string") {
		let n = e(t).replace(/\u2212/g, "-").replace(/\u066B/g, ".").trim();
		if (!n) return null;
		let r = Number(n);
		return Number.isFinite(r) ? r : null;
	}
	return null;
}
function s(t) {
	if (t instanceof Date) {
		let e = t.getTime();
		return Number.isFinite(e) ? e : null;
	}
	if (typeof t == "number") return Number.isFinite(t) ? t : null;
	if (typeof t == "string") {
		let n = e(t).trim();
		if (!n) return null;
		if (/^-?\d+(\.\d+)?$/.test(n)) {
			let e = Number(n);
			return Number.isFinite(e) ? e : null;
		}
		let r = Date.parse(n);
		return Number.isFinite(r) ? r : null;
	}
	return null;
}
function c(t) {
	if (typeof t == "number") return Number.isFinite(t) ? t : null;
	if (t instanceof Date) return t.getUTCHours() * 3600 + t.getUTCMinutes() * 60 + t.getUTCSeconds();
	if (typeof t == "string") {
		let n = e(t).trim();
		if (!n) return null;
		let r = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(n);
		if (r) {
			let e = Number(r[1]), t = Number(r[2]), n = r[3] ? Number(r[3]) : 0;
			return e * 3600 + t * 60 + n;
		}
		let i = Number(n);
		return Number.isFinite(i) ? i : null;
	}
	return null;
}
function l(t) {
	if (typeof t == "number") return Number.isFinite(t) ? t : null;
	if (typeof t == "string") {
		let n = e(t).trim();
		if (!n) return null;
		let r = /^(\d+):(\d{2}):(\d{2})$/.exec(n);
		if (r) return Number(r[1]) * 3600 + Number(r[2]) * 60 + Number(r[3]);
		let i = /^(\d+):(\d{2})$/.exec(n);
		if (i) return Number(i[1]) * 60 + Number(i[2]);
		let a = Number(n);
		return Number.isFinite(a) ? a : null;
	}
	return null;
}
function u(e, t) {
	return e == null ? null : t === "number" ? o(e) : t === "date" ? s(e) : t === "time" ? c(e) : l(e);
}
function d(t, n) {
	let r = e(t).replace(/\u066B/g, ".").replace(/\u066C/g, ",").replace(/\u066A/g, "%").trim();
	if (!r) return null;
	let { group: i, decimal: a } = f(n), o = r.replace(/\u2212/g, "-").replace(/[\s\u00a0\u202f%+$€£¥]/g, "");
	if (!o || o === "-" || o === "." || o === ",") return null;
	let s = i && o.includes(i), c = a && o.includes(a);
	if (a === "," && i === ".") {
		if (c) o = o.split(i).join("").replace(a, ".");
		else if (s) {
			let e = o.split(".");
			e.length === 2 && e[1] && e[1].length !== 3 || (o = e.join(""));
		}
	} else s && (o = o.split(i).join("")), a !== "." && c && (o = o.replace(a, "."));
	if (!/^-?\d+(\.\d+)?$/.test(o)) return null;
	let l = Number(o);
	return Number.isFinite(l) ? l : null;
}
function f(e) {
	let t = ",", n = ".";
	try {
		let r = new Intl.NumberFormat(e).formatToParts(12345.6);
		for (let e of r) e.type === "group" && (t = e.value), e.type === "decimal" && (n = e.value);
	} catch {}
	return {
		group: t,
		decimal: n
	};
}
// packages/components/dist/components/slider/slider-value-scale.js
function p(e, t, i, a) {
	if (a > 0) return {
		min: 0,
		max: Math.max(0, a - 1),
		reversedBounds: !1
	};
	let o = i === "date" ? n : 0, s = i === "date" ? r : i === "time" ? 86400 : i === "duration" ? 3600 : 100, c = u(e, i) ?? o, l = u(t, i) ?? s;
	return c > l ? {
		min: l,
		max: c,
		reversedBounds: !0
	} : {
		min: c,
		max: l,
		reversedBounds: !1
	};
}
function m(e, n, r) {
	return r > 0 ? 1 : typeof e == "number" && Number.isFinite(e) && e > 0 ? e : n === "date" ? t : n === "time" ? 900 : n === "duration" ? 60 : 1;
}
function h(e, t, n, r) {
	return typeof e == "number" && Number.isInteger(e) && e >= 0 ? Math.min(e, 10) : r === "number" ? Math.min(Math.max(a(t), a(n)), 10) : 0;
}
function g(e, t, n, r, i) {
	if (!Number.isFinite(e)) return {
		value: Number.isFinite(t) ? t : 0,
		clamped: !0,
		bound: "min"
	};
	let a = Number.isFinite(t) ? t : 0, o = Number.isFinite(n) && n >= a ? n : a, s = Number.isFinite(r) && r > 0 ? r : 1, c = null, l = e;
	l < a ? (l = a, c = "min") : l > o && (l = o, c = "max");
	let u = a + Math.round((l - a) / s) * s;
	u < a && (u = a), u > o && (u = o);
	let d = Math.min(10, Math.max(0, Math.floor(i))), f = Number(u.toFixed(d));
	return {
		value: Object.is(f, -0) ? 0 : f,
		clamped: c !== null,
		bound: c
	};
}
function _(e, t, n, r = "linear", i = 2, a) {
	let o = n - t;
	if (o <= 0) return 0;
	let s = Math.min(n, Math.max(t, e));
	if (r === "custom" && a && typeof a.toPosition == "function") try {
		let e = a.toPosition(s, t, n);
		if (Number.isFinite(e)) return Math.min(1, Math.max(0, e));
	} catch {}
	if (r === "log") {
		if (t > 0 && n > t) {
			let e = Math.log(s / t) / Math.log(n / t);
			return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : 0;
		}
		let e = Math.log10(1 + o);
		if (e <= 0) return 0;
		let r = Math.log10(1 + (s - t)) / e;
		return Number.isFinite(r) ? Math.min(1, Math.max(0, r)) : 0;
	}
	if (r === "power") {
		let e = Number.isFinite(i) && i > 0 ? i : 2, n = ((s - t) / o) ** (1 / e);
		return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
	}
	return Math.min(1, Math.max(0, (s - t) / o));
}
function v(e, t, n, r = "linear", i = 2, a) {
	let o = n - t;
	if (o <= 0) return t;
	let s = Math.min(1, Math.max(0, e));
	if (r === "custom" && a && typeof a.fromPosition == "function") try {
		let e = a.fromPosition(s, t, n);
		if (Number.isFinite(e)) return Math.min(n, Math.max(t, e));
	} catch {}
	if (r === "log") {
		if (t > 0 && n > t) {
			let e = t * (n / t) ** +s;
			return Number.isFinite(e) ? Math.min(n, Math.max(t, e)) : t;
		}
		let e = t + (10 ** (s * Math.log10(1 + o)) - 1);
		return Number.isFinite(e) ? Math.min(n, Math.max(t, e)) : t;
	}
	if (r === "power") {
		let e = t + s ** +(Number.isFinite(i) && i > 0 ? i : 2) * o;
		return Number.isFinite(e) ? Math.min(n, Math.max(t, e)) : t;
	}
	return t + s * o;
}
function y(e, t, n, r = "linear", i = 2, a) {
	return _(e, t, n, r, i, a) * 100;
}
export { y as a, t as c, d, u as f, m as i, a as l, p as n, g as o, h as r, _ as s, v as t, i as u };
