import { t as e } from "./warui-palette.mjs";
// packages/components/dist/components/button/button-colors-base.js
var t = [
	"primary",
	"secondary",
	"neutral",
	"success",
	"warning",
	"danger",
	"info"
], n = /* @__PURE__ */ new Map(), r = new EventTarget();
function i(e) {
	return Math.round(Math.min(255, Math.max(0, e)));
}
function a(e) {
	return Math.min(1, Math.max(0, e));
}
function o(e, t, n) {
	return "#" + [
		e,
		t,
		n
	].map((e) => i(e).toString(16).padStart(2, "0")).join("");
}
function s(e) {
	return Number.parseInt(e, 16);
}
function c(e) {
	if (e === void 0) return 1;
	let t = e.trim();
	if (!t) return;
	if (t.endsWith("%")) {
		let e = Number(t.slice(0, -1));
		return Number.isFinite(e) ? a(e / 100) : void 0;
	}
	let n = Number(t);
	return Number.isFinite(n) ? a(n) : void 0;
}
function l(e) {
	let t = e.trim();
	if (!t) return;
	if (t.endsWith("%")) {
		let e = Number(t.slice(0, -1));
		return Number.isFinite(e) ? i(e / 100 * 255) : void 0;
	}
	let n = Number(t);
	return Number.isFinite(n) ? i(n) : void 0;
}
function u(e) {
	let t = e.trim().toLowerCase();
	if (!t) return;
	let n;
	if (n = t.endsWith("deg") ? Number(t.slice(0, -3)) : t.endsWith("rad") ? Number(t.slice(0, -3)) * 180 / Math.PI : t.endsWith("grad") ? Number(t.slice(0, -4)) * .9 : t.endsWith("turn") ? Number(t.slice(0, -4)) * 360 : Number(t), Number.isFinite(n)) return (n % 360 + 360) % 360;
}
function d(e) {
	let t = e.trim();
	if (!t.endsWith("%")) return;
	let n = Number(t.slice(0, -1));
	return Number.isFinite(n) ? a(n / 100) : void 0;
}
function f(e, t, n) {
	let r = (1 - Math.abs(2 * n - 1)) * t, a = r * (1 - Math.abs(e / 60 % 2 - 1)), o = n - r / 2, s = 0, c = 0, l = 0;
	return e < 60 ? [s, c, l] = [
		r,
		a,
		0
	] : e < 120 ? [s, c, l] = [
		a,
		r,
		0
	] : e < 180 ? [s, c, l] = [
		0,
		r,
		a
	] : e < 240 ? [s, c, l] = [
		0,
		a,
		r
	] : e < 300 ? [s, c, l] = [
		a,
		0,
		r
	] : [s, c, l] = [
		r,
		0,
		a
	], [
		i((s + o) * 255),
		i((c + o) * 255),
		i((l + o) * 255)
	];
}
function p(e) {
	let t = e.indexOf("/"), n = t >= 0 ? e.slice(0, t).trim() : e.trim(), r = t >= 0 ? e.slice(t + 1).trim() : void 0, i = n.includes(",") ? n.split(",").map((e) => e.trim()) : n.split(/\s+/).map((e) => e.trim());
	if (!(t >= 0 && i.length !== 3)) {
		if (t < 0 && i.length === 4) return {
			parts: i.slice(0, 3),
			alpha: i[3]
		};
		if (i.length === 3) return {
			parts: i,
			alpha: r
		};
	}
}
function m(e) {
	if (typeof e != "string") return;
	let t = e.trim();
	if (!t) return;
	if (t.charCodeAt(0) === 35) {
		let e = t.slice(1);
		return /^[0-9a-f]+$/i.test(e) ? e.length === 3 || e.length === 4 ? {
			r: s(e[0] + e[0]),
			g: s(e[1] + e[1]),
			b: s(e[2] + e[2]),
			a: e.length === 4 ? s(e[3] + e[3]) / 255 : 1
		} : e.length === 6 || e.length === 8 ? {
			r: s(e.slice(0, 2)),
			g: s(e.slice(2, 4)),
			b: s(e.slice(4, 6)),
			a: e.length === 8 ? s(e.slice(6, 8)) / 255 : 1
		} : void 0 : void 0;
	}
	let n = t.toLowerCase(), r = n.indexOf("("), i = n.lastIndexOf(")");
	if (r <= 0 || i !== n.length - 1) return;
	let a = n.slice(0, r).trim(), o = p(n.slice(r + 1, i));
	if (!o) return;
	let m = c(o.alpha);
	if (m !== void 0) {
		if (a === "rgb" || a === "rgba") {
			let e = l(o.parts[0]), t = l(o.parts[1]), n = l(o.parts[2]);
			return e === void 0 || t === void 0 || n === void 0 ? void 0 : {
				r: e,
				g: t,
				b: n,
				a: m
			};
		}
		if (a === "hsl" || a === "hsla") {
			let e = u(o.parts[0]), t = d(o.parts[1]), n = d(o.parts[2]);
			if (e === void 0 || t === void 0 || n === void 0) return;
			let [r, i, a] = f(e, t, n);
			return {
				r,
				g: i,
				b: a,
				a: m
			};
		}
	}
}
function h(e, i) {
	if (typeof e != "string") return !1;
	let a = e.trim();
	return !a || !/^[a-z][a-z0-9-]*$/.test(a) || a === "custom" || t.includes(a) || !m(i) ? !1 : (n.set(a, i.trim()), r.dispatchEvent(new CustomEvent("change", { detail: a })), !0);
}
function g(e) {
	return n.get(e);
}
function _() {
	n.clear(), r.dispatchEvent(new CustomEvent("change", { detail: "" }));
}
function v(e, t) {
	let n = e.length + 1, r = t.length + 1, i = Array.from({ length: n }, () => Array(r).fill(0));
	for (let e = 0; e < n; e++) i[e][0] = e;
	for (let e = 0; e < r; e++) i[0][e] = e;
	for (let a = 1; a < n; a++) for (let n = 1; n < r; n++) {
		let r = e[a - 1] === t[n - 1] ? 0 : 1;
		i[a][n] = Math.min(i[a - 1][n] + 1, i[a][n - 1] + 1, i[a - 1][n - 1] + r);
	}
	return i[e.length][t.length];
}
function y(e, t) {
	let n = e.trim().toLowerCase();
	if (!n) return;
	let r, i = 1e400;
	for (let e of t) {
		if (e === n) return e;
		let t = v(n, e.toLowerCase());
		t < i && (i = t, r = e);
	}
	let a = Math.max(2, Math.floor(n.length / 2));
	return i <= a ? r : void 0;
}
// packages/components/dist/components/button/features/contrast.js
var b = [
	255,
	255,
	255
], x = [
	0,
	0,
	0
], S = [
	17,
	24,
	39
], C = 4.5, w = 3;
function T(e, t) {
	let n = a(e.a);
	return [
		i(e.r * n + t[0] * (1 - n)),
		i(e.g * n + t[1] * (1 - n)),
		i(e.b * n + t[2] * (1 - n))
	];
}
function E(e) {
	let t = e / 255;
	return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
}
function D(e) {
	let t = Math.min(1, Math.max(0, e));
	return i((t <= .0031308 ? 12.92 * t : 1.055 * t ** (1 / 2.4) - .055) * 255);
}
function O(e) {
	return .2126 * E(e[0]) + .7152 * E(e[1]) + .0722 * E(e[2]);
}
function k(e, t) {
	let n = O(e), r = O(t), i = Math.max(n, r), a = Math.min(n, r);
	return (i + .05) / (a + .05);
}
function A(e) {
	let t = E(e[0]), n = E(e[1]), r = E(e[2]), i = Math.cbrt(.4122214708 * t + .5363325363 * n + .0514459929 * r), a = Math.cbrt(.2119034982 * t + .6806995451 * n + .1073969566 * r), o = Math.cbrt(.0883024619 * t + .2817188376 * n + .6299787005 * r), s = .2104542553 * i + .793617785 * a - .0040720468 * o, c = 1.9779984951 * i - 2.428592205 * a + .4505937099 * o, l = .0259040371 * i + .7827717662 * a - .808675766 * o, u = Math.hypot(c, l);
	return [
		s,
		u,
		u < 1e-6 ? 0 : (Math.atan2(l, c) * 180 / Math.PI + 360) % 360
	];
}
function j(e, t, n) {
	let r = n * Math.PI / 180, i = t * Math.cos(r), a = t * Math.sin(r), o = e + .3963377774 * i + .2158037573 * a, s = e - .1055613458 * i - .0638541728 * a, c = e - .0894841775 * i - 1.291485548 * a, l = o * o * o, u = s * s * s, d = c * c * c, f = 4.0767416621 * l - 3.3077115913 * u + .2309699292 * d, p = -1.2684380046 * l + 2.6097574011 * u - .3413193965 * d, m = -.0041960863 * l - .7034186147 * u + 1.707614701 * d;
	return [
		D(f),
		D(p),
		D(m)
	];
}
function M(e) {
	let t = k(b, e), n = k(S, e), r = k(x, e);
	return t >= r && t >= n ? {
		rgb: [...b],
		ratio: t
	} : n >= C ? {
		rgb: [...S],
		ratio: n
	} : {
		rgb: [...x],
		ratio: r
	};
}
function N(e, t, n, r) {
	let i = j(e, t, n);
	if (k(i, r) >= w) return i;
	let o = O(r) > .4 ? -1 : 1, s = e;
	for (let e = 0; e < 20; e++) {
		s = a(s + o * .05);
		let e = j(s, t, n);
		if (k(e, r) >= w) return e;
	}
	return o < 0 ? [...S] : [...b];
}
function P(t, n) {
	let r = m((t || n ? e.dark : e.light).surface);
	return r ? [
		r.r,
		r.g,
		r.b
	] : t || n ? [
		17,
		24,
		39
	] : [
		255,
		255,
		255
	];
}
function F(e, t = {}) {
	let n = m(e);
	if (!n) return;
	let r = !!t.dark, i = !!t.inverse, s = t.surfaceColor ? m(t.surfaceColor) : void 0, c = s ? [
		s.r,
		s.g,
		s.b
	] : P(r, i), l = T(n, c), [u, d, f] = A(l), p = a(u > .35 ? u - .06 : u + .08), h = a(u > .35 ? u - .12 : u + .14), g = j(p, d, f), _ = j(h, d, f), v = j(r || i ? .24 : .94, Math.min(d, .06), f), y = j(r || i ? .9 : .28, Math.min(d, .12), f), b = k(y, v) >= C ? y : M(v).rgb, x = N(u, d, f, c), S = j(a(u + .05), d, f), w = j(a(u - .07), d, f), E = t.contrastMode ?? "auto", D = M(l), O = t.labelColor ? m(t.labelColor) : void 0, F = (O ? T(O, l) : void 0) ?? D.rgb, I = k(F, l), L;
	if (I < C) {
		let e = o(F[0], F[1], F[2]), n = o(l[0], l[1], l[2]);
		E === "enforce" && (F = D.rgb, I = D.ratio), L = {
			ratio: Number(I.toFixed(2)),
			required: C,
			foreground: e,
			background: n,
			tokens: ["--war-button-foreground", "--war-button-background"],
			variant: t.variant ?? "solid",
			intent: t.intent ?? "custom"
		};
	}
	return {
		base: o(l[0], l[1], l[2]),
		onBase: o(F[0], F[1], F[2]),
		hover: o(g[0], g[1], g[2]),
		active: o(_[0], _[1], _[2]),
		softBg: o(v[0], v[1], v[2]),
		softFg: o(b[0], b[1], b[2]),
		border: o(x[0], x[1], x[2]),
		gradientFrom: o(S[0], S[1], S[2]),
		gradientTo: o(w[0], w[1], w[2]),
		contrastRatio: Number(I.toFixed(2)),
		...L ? { contrastWarning: L } : {}
	};
}
function I(e, t, n = {}) {
	let r = m(e), i = m(t);
	if (!r || !i) return;
	let a = P(!!n.dark, !!n.inverse), s = T(r, a), c = T(i, a), l = Math.min(k(b, s), k(b, c)), u = Math.min(k(S, s), k(S, c)), d = Math.min(k(x, s), k(x, c)), f = [...b];
	u > l && u >= C ? f = [...S] : d > l && (f = [...x]);
	let p = n.labelColor ? m(n.labelColor) : void 0, h = (p ? T(p, s) : void 0) ?? f, g = k(h, s), _ = k(h, c), v = Math.min(g, _), y = n.contrastMode ?? "auto", w;
	if (v < C) {
		let e = o(h[0], h[1], h[2]), t = g <= _ ? s : c;
		y === "enforce" && (h = f, g = k(h, s), _ = k(h, c), v = Math.min(g, _)), w = {
			ratio: Number(v.toFixed(2)),
			required: C,
			foreground: e,
			background: o(t[0], t[1], t[2]),
			tokens: [
				"--war-button-foreground",
				"--war-button-gradient-from",
				"--war-button-gradient-to"
			],
			variant: "gradient",
			intent: n.intent ?? "primary"
		};
	}
	return {
		fromHex: o(s[0], s[1], s[2]),
		toHex: o(c[0], c[1], c[2]),
		labelHex: o(h[0], h[1], h[2]),
		fromRatio: Number(g.toFixed(2)),
		toRatio: Number(_.toFixed(2)),
		worstRatio: Number(v.toFixed(2)),
		...w ? { warning: w } : {}
	};
}
export { _ as a, r as c, t as i, m as l, I as n, y as o, k as r, g as s, F as t, h as u };
