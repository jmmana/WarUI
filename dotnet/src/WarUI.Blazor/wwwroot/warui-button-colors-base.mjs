import { t as e } from "./warui-rolldown-runtime.mjs";
// packages/components/dist/functions/theme/parse-hex-channel.js
function t(e) {
	return Number.parseInt(e, 16);
}
// packages/components/dist/functions/theme/parse-color-args.js
function n(e) {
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
// packages/components/dist/functions/theme/compute-clamped-unit.js
function r(e) {
	return Math.min(1, Math.max(0, e));
}
// packages/components/dist/functions/theme/parse-numeric-alpha.js
function i(e) {
	if (e === void 0) return 1;
	let t = e.trim();
	if (!t) return;
	if (t.endsWith("%")) {
		let e = Number(t.slice(0, -1));
		return Number.isFinite(e) ? r(e / 100) : void 0;
	}
	let n = Number(t);
	return Number.isFinite(n) ? r(n) : void 0;
}
// packages/components/dist/functions/theme/compute-clamped-byte.js
function a(e) {
	return Math.round(Math.min(255, Math.max(0, e)));
}
// packages/components/dist/functions/theme/parse-rgb-component.js
function o(e) {
	let t = e.trim();
	if (!t) return;
	if (t.endsWith("%")) {
		let e = Number(t.slice(0, -1));
		return Number.isFinite(e) ? a(e / 100 * 255) : void 0;
	}
	let n = Number(t);
	return Number.isFinite(n) ? a(n) : void 0;
}
// packages/components/dist/functions/theme/parse-hue-degrees.js
function s(e) {
	let t = e.trim().toLowerCase();
	if (!t) return;
	let n;
	if (n = t.endsWith("deg") ? Number(t.slice(0, -3)) : t.endsWith("rad") ? Number(t.slice(0, -3)) * 180 / Math.PI : t.endsWith("grad") ? Number(t.slice(0, -4)) * .9 : t.endsWith("turn") ? Number(t.slice(0, -4)) * 360 : Number(t), Number.isFinite(n)) return (n % 360 + 360) % 360;
}
// packages/components/dist/functions/theme/parse-percent.js
function c(e) {
	let t = e.trim();
	if (!t.endsWith("%")) return;
	let n = Number(t.slice(0, -1));
	return Number.isFinite(n) ? r(n / 100) : void 0;
}
// packages/components/dist/functions/theme/compute-rgb-from-hsl.js
function l(e, t, n) {
	let r = (1 - Math.abs(2 * n - 1)) * t, i = r * (1 - Math.abs(e / 60 % 2 - 1)), o = n - r / 2, s = 0, c = 0, l = 0;
	return e < 60 ? [s, c, l] = [
		r,
		i,
		0
	] : e < 120 ? [s, c, l] = [
		i,
		r,
		0
	] : e < 180 ? [s, c, l] = [
		0,
		r,
		i
	] : e < 240 ? [s, c, l] = [
		0,
		i,
		r
	] : e < 300 ? [s, c, l] = [
		i,
		0,
		r
	] : [s, c, l] = [
		r,
		0,
		i
	], [
		a((s + o) * 255),
		a((c + o) * 255),
		a((l + o) * 255)
	];
}
// packages/components/dist/functions/theme/parse-button-color.js
function u(e) {
	if (typeof e != "string") return;
	let r = e.trim();
	if (!r) return;
	if (r.charCodeAt(0) === 35) {
		let e = r.slice(1);
		return /^[0-9a-f]+$/i.test(e) ? e.length === 3 || e.length === 4 ? {
			r: t(e[0] + e[0]),
			g: t(e[1] + e[1]),
			b: t(e[2] + e[2]),
			a: e.length === 4 ? t(e[3] + e[3]) / 255 : 1
		} : e.length === 6 || e.length === 8 ? {
			r: t(e.slice(0, 2)),
			g: t(e.slice(2, 4)),
			b: t(e.slice(4, 6)),
			a: e.length === 8 ? t(e.slice(6, 8)) / 255 : 1
		} : void 0 : void 0;
	}
	let a = r.toLowerCase(), u = a.indexOf("("), d = a.lastIndexOf(")");
	if (u <= 0 || d !== a.length - 1) return;
	let f = a.slice(0, u).trim(), p = n(a.slice(u + 1, d));
	if (!p) return;
	let m = i(p.alpha);
	if (m !== void 0) {
		if (f === "rgb" || f === "rgba") {
			let e = o(p.parts[0]), t = o(p.parts[1]), n = o(p.parts[2]);
			return e === void 0 || t === void 0 || n === void 0 ? void 0 : {
				r: e,
				g: t,
				b: n,
				a: m
			};
		}
		if (f === "hsl" || f === "hsla") {
			let e = s(p.parts[0]), t = c(p.parts[1]), n = c(p.parts[2]);
			if (e === void 0 || t === void 0 || n === void 0) return;
			let [r, i, a] = l(e, t, n);
			return {
				r,
				g: i,
				b: a,
				a: m
			};
		}
	}
}
// packages/components/dist/functions/theme/set-registered-intent.js
var d = /* @__PURE__ */ e({ setRegisteredIntent: () => f });
function f(e, t) {
	if (typeof e != "string") return !1;
	let n = e.trim();
	return !n || !/^[a-z][a-z0-9-]*$/.test(n) || n === "custom" || m.includes(n) || !u(t) ? !1 : (h.set(n, t.trim()), g.dispatchEvent(new CustomEvent("change", { detail: n })), !0);
}
// packages/components/dist/components/button/button-colors-base.js
var p = f, m = [
	"primary",
	"secondary",
	"neutral",
	"success",
	"warning",
	"danger",
	"info"
], h = /* @__PURE__ */ new Map(), g = new EventTarget();
export { d as a, r as c, h as i, g as n, u as o, p as r, a as s, m as t };
