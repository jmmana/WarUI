import { c as e, o as t, s as n } from "./warui-button-colors-base.mjs";
import { t as r } from "./warui-palette.mjs";
// packages/components/dist/functions/theme/format-rgb-hex.js
function i(e, t, r) {
	return "#" + [
		e,
		t,
		r
	].map((e) => n(e).toString(16).padStart(2, "0")).join("");
}
// packages/components/dist/functions/theme/compute-composite-color.js
function a(e, t) {
	let n = Math.min(1, Math.max(0, e.a)), r = (e, t) => Math.round(Math.min(255, Math.max(0, e * n + t * (1 - n))));
	return [
		r(e.r, t[0]),
		r(e.g, t[1]),
		r(e.b, t[2])
	];
}
// packages/components/dist/functions/theme/compute-linear-channel.js
function o(e) {
	let t = e / 255;
	return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
}
// packages/components/dist/functions/theme/compute-oklch-from-rgb.js
function s(e) {
	let t = o(e[0]), n = o(e[1]), r = o(e[2]), i = Math.cbrt(.4122214708 * t + .5363325363 * n + .0514459929 * r), a = Math.cbrt(.2119034982 * t + .6806995451 * n + .1073969566 * r), s = Math.cbrt(.0883024619 * t + .2817188376 * n + .6299787005 * r), c = .2104542553 * i + .793617785 * a - .0040720468 * s, l = 1.9779984951 * i - 2.428592205 * a + .4505937099 * s, u = .0259040371 * i + .7827717662 * a - .808675766 * s, d = Math.hypot(l, u);
	return [
		c,
		d,
		d < 1e-6 ? 0 : (Math.atan2(u, l) * 180 / Math.PI + 360) % 360
	];
}
// packages/components/dist/functions/theme/compute-srgb-channel.js
function c(e) {
	let t = Math.min(1, Math.max(0, e)), n = t <= .0031308 ? 12.92 * t : 1.055 * t ** (1 / 2.4) - .055;
	return Math.round(Math.min(255, Math.max(0, n * 255)));
}
// packages/components/dist/functions/theme/compute-rgb-from-oklch.js
function l(e, t, n) {
	let r = n * Math.PI / 180, i = t * Math.cos(r), a = t * Math.sin(r), o = e + .3963377774 * i + .2158037573 * a, s = e - .1055613458 * i - .0638541728 * a, l = e - .0894841775 * i - 1.291485548 * a, u = o * o * o, d = s * s * s, f = l * l * l, p = 4.0767416621 * u - 3.3077115913 * d + .2309699292 * f, m = -1.2684380046 * u + 2.6097574011 * d - .3413193965 * f, h = -.0041960863 * u - .7034186147 * d + 1.707614701 * f;
	return [
		c(p),
		c(m),
		c(h)
	];
}
// packages/components/dist/functions/theme/compute-relative-luminance.js
function u(e) {
	return .2126 * o(e[0]) + .7152 * o(e[1]) + .0722 * o(e[2]);
}
// packages/components/dist/functions/theme/compute-wcag-contrast.js
function d(e, t) {
	let n = u(e), r = u(t), i = Math.max(n, r), a = Math.min(n, r);
	return (i + .05) / (a + .05);
}
// packages/components/dist/functions/theme/resolve-contrast-label.js
var f = [
	255,
	255,
	255
], p = [
	0,
	0,
	0
], m = [
	17,
	24,
	39
], h = 4.5;
function g(e) {
	let t = d(f, e), n = d(m, e), r = d(p, e);
	return t >= r && t >= n ? {
		rgb: [...f],
		ratio: t
	} : n >= h ? {
		rgb: [...m],
		ratio: n
	} : {
		rgb: [...p],
		ratio: r
	};
}
// packages/components/dist/functions/theme/resolve-non-text-border.js
var _ = [
	255,
	255,
	255
], v = [
	17,
	24,
	39
], y = 3;
function b(e, t, n, r) {
	let i = l(e, t, n);
	if (d(i, r) >= y) return i;
	let a = u(r) > .4 ? -1 : 1, o = e;
	for (let e = 0; e < 20; e++) {
		o = Math.min(1, Math.max(0, o + a * .05));
		let e = l(o, t, n);
		if (d(e, r) >= y) return e;
	}
	return a < 0 ? [...v] : [..._];
}
// packages/components/dist/components/button/button-intent-palette.js
var x = [
	255,
	255,
	255
], S = [
	0,
	0,
	0
], C = [
	17,
	24,
	39
], w = 4.5;
function T(e, n) {
	let i = e || n ? r.dark : r.light, a = t(i.surface);
	return a ? [
		a.r,
		a.g,
		a.b
	] : e || n ? [
		17,
		24,
		39
	] : [
		255,
		255,
		255
	];
}
function E(e, t, n) {
	let r = l(n ? .24 : .94, Math.min(e, .06), t), i = l(n ? .9 : .28, Math.min(e, .12), t);
	return {
		softBgRgb: r,
		softFgRgb: d(i, r) >= 4.5 ? i : g(r).rgb
	};
}
function D(e, n) {
	let r = n.contrastMode ?? "auto", o = g(e), s = n.labelColor ? t(n.labelColor) : void 0, c = (s ? a(s, e) : void 0) ?? o.rgb, l = d(c, e), u;
	if (l < 4.5) {
		let t = i(c[0], c[1], c[2]), a = i(e[0], e[1], e[2]);
		r === "enforce" && (c = o.rgb, l = o.ratio), u = {
			ratio: Number(l.toFixed(2)),
			required: w,
			foreground: t,
			background: a,
			tokens: ["--war-button-foreground", "--war-button-background"],
			variant: n.variant ?? "solid",
			intent: n.intent ?? "custom"
		};
	}
	return {
		chosenRgb: c,
		ratio: l,
		warning: u
	};
}
function O(n, r = {}) {
	let o = t(n);
	if (!o) return;
	let c = !!r.dark, u = !!r.inverse, d = r.surfaceColor ? t(r.surfaceColor) : void 0, f = d ? [
		d.r,
		d.g,
		d.b
	] : T(c, u), p = a(o, f), [m, h, g] = s(p), _ = e(m > .35 ? m - .06 : m + .08), v = e(m > .35 ? m - .12 : m + .14), y = l(_, h, g), x = l(v, h, g), { softBgRgb: S, softFgRgb: C } = E(h, g, c || u), w = b(m, h, g, f), O = l(e(m + .05), h, g), k = l(e(m - .07), h, g), { chosenRgb: A, ratio: j, warning: M } = D(p, r);
	return {
		base: i(p[0], p[1], p[2]),
		onBase: i(A[0], A[1], A[2]),
		hover: i(y[0], y[1], y[2]),
		active: i(x[0], x[1], x[2]),
		softBg: i(S[0], S[1], S[2]),
		softFg: i(C[0], C[1], C[2]),
		border: i(w[0], w[1], w[2]),
		gradientFrom: i(O[0], O[1], O[2]),
		gradientTo: i(k[0], k[1], k[2]),
		contrastRatio: Number(j.toFixed(2)),
		...M ? { contrastWarning: M } : {}
	};
}
var k = O;
// packages/components/dist/components/button/button-gradient-contrast.js
function A(e, t) {
	let n = Math.min(d(x, e), d(x, t)), r = Math.min(d(C, e), d(C, t)), i = Math.min(d(S, e), d(S, t)), a = [...x];
	return r > n && r >= 4.5 ? a = [...C] : i > n && (a = [...S]), a;
}
function j(e, n, r) {
	let o = A(e, n), s = r.labelColor ? t(r.labelColor) : void 0, c = (s ? a(s, e) : void 0) ?? o, l = d(c, e), u = d(c, n), f = Math.min(l, u), p = r.contrastMode ?? "auto", m;
	if (f < 4.5) {
		let t = i(c[0], c[1], c[2]), a = l <= u ? e : n;
		p === "enforce" && (c = o, l = d(c, e), u = d(c, n), f = Math.min(l, u)), m = {
			ratio: Number(f.toFixed(2)),
			required: w,
			foreground: t,
			background: i(a[0], a[1], a[2]),
			tokens: [
				"--war-button-foreground",
				"--war-button-gradient-from",
				"--war-button-gradient-to"
			],
			variant: "gradient",
			intent: r.intent ?? "primary"
		};
	}
	return {
		chosenRgb: c,
		fromRatio: l,
		toRatio: u,
		worstRatio: f,
		warning: m
	};
}
function M(e, n, r = {}) {
	let o = t(e), s = t(n);
	if (!o || !s) return;
	let c = T(!!r.dark, !!r.inverse), l = a(o, c), u = a(s, c), { chosenRgb: d, fromRatio: f, toRatio: p, worstRatio: m, warning: h } = j(l, u, r);
	return {
		fromHex: i(l[0], l[1], l[2]),
		toHex: i(u[0], u[1], u[2]),
		labelHex: i(d[0], d[1], d[2]),
		fromRatio: Number(f.toFixed(2)),
		toRatio: Number(p.toFixed(2)),
		worstRatio: Number(m.toFixed(2)),
		...h ? { warning: h } : {}
	};
}
var N = M;
export { d as a, k as i, N as n, O as r, M as t };
