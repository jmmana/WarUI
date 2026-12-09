import { t as e } from "./warui-rolldown-runtime.mjs";
// packages/components/dist/components/icon-button/icon-button-theme.js
var t = [
	"light",
	"dark",
	"auto",
	"high-contrast"
], n = [
	"base",
	"icon",
	"label",
	"badge",
	"tip",
	"ring",
	"indicator",
	"state",
	"caret",
	"menu",
	"status"
], r = [
	"hovered",
	"selected",
	"focused",
	"disabled",
	"loading",
	"empty"
], i = [
	"--war-icon-button-fill",
	"--war-icon-button-text",
	"--war-icon-button-stroke",
	"--war-icon-button-background",
	"--war-icon-button-foreground",
	"--war-icon-button-radius",
	"--war-icon-button-icon-size",
	"--war-icon-button-icon-color",
	"--war-icon-button-padding",
	"--war-icon-button-font-scale",
	"--war-icon-button-animation-duration",
	"--war-color-primary",
	"--war-color-on-primary",
	"--war-color-focus-ring",
	"--war-radius-md",
	"--war-border-width",
	"--war-font-size-md",
	"--war-font-family"
];
function a(e) {
	let t = [];
	return e.hovered && t.push("hovered"), e.toggle && e.active && t.push("selected"), e.focused && t.push("focused"), e.disabled && t.push("disabled"), e.loading && t.push("loading"), !e.hasIcon && !e.hasLabel && t.push("empty"), t;
}
function o(e) {
	let t = e.trim().toLowerCase();
	if (t.startsWith("#")) {
		let e = t.slice(1);
		return e.length === 3 && (e = [...e].map((e) => e + e).join("")), /^[\da-f]{6}$/.test(e) ? [
			parseInt(e.slice(0, 2), 16),
			parseInt(e.slice(2, 4), 16),
			parseInt(e.slice(4, 6), 16)
		] : void 0;
	}
	let n = t.startsWith("rgb(") ? t.slice(4, t.indexOf(")")).split(/[\s,/]+/).filter(Boolean) : [];
	if (n.length >= 3) {
		let e = n.slice(0, 3).map(Number);
		if (e.every((e) => Number.isFinite(e) && e >= 0 && e <= 255)) return [
			e[0] ?? 0,
			e[1] ?? 0,
			e[2] ?? 0
		];
	}
}
function s(e) {
	let [t, n, r] = e.map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function c(e, t) {
	let [n, r] = [s(e), s(t)].sort((e, t) => t - e);
	return (n + .05) / (r + .05);
}
var l = [
	255,
	255,
	255
], u = [
	0,
	0,
	0
];
function d(e) {
	let t = o(e.color), n = t ? c(t, l) : void 0, r = t ? c(t, u) : void 0, i = n === void 0 || r === void 0 || n >= r ? "Canvas" : "CanvasText", a = {
		"--war-color-primary": e.color,
		"--war-color-on-primary": i,
		"--war-icon-button-fill": "var(--war-color-primary)",
		"--war-icon-button-text": "var(--war-color-on-primary)",
		"--war-icon-button-stroke": "var(--war-color-primary)",
		"--war-color-focus-ring": e.color
	};
	e.radius && (a["--war-radius-md"] = e.radius), e.font && (a["--war-font-family"] = e.font);
	let s = t ? Math.max(n ?? 0, r ?? 0) : void 0;
	return {
		tokens: a,
		contrast: [
			"default",
			"hover",
			"active",
			"disabled",
			"focus"
		].map((e) => {
			let t = s === void 0 ? void 0 : e === "disabled" ? s : Math.round(s * 100) / 100;
			return {
				state: e,
				ratio: t,
				pass: t !== void 0 && t >= (e === "disabled" ? 3 : 4.5)
			};
		}),
		css: `war-icon-button {\n${Object.entries(a).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}`
	};
}
var f = [
	"default",
	"sequential",
	"diverging",
	"categorical"
], p = {
	default: ["var(--war-color-primary)"],
	sequential: [
		20,
		40,
		60,
		80,
		100
	].map((e) => `color-mix(in srgb, var(--war-color-primary) ${e}%, var(--war-color-surface, Canvas))`),
	diverging: [
		"var(--war-color-info)",
		"color-mix(in srgb, var(--war-color-info) 40%, Canvas)",
		"Canvas",
		"color-mix(in srgb, var(--war-color-warning) 40%, Canvas)",
		"var(--war-color-warning)"
	],
	categorical: [
		"var(--war-color-primary)",
		"var(--war-color-warning)",
		"var(--war-color-info)",
		"var(--war-color-success)",
		"var(--war-color-danger)"
	]
};
function m(e, t = 5) {
	let n = typeof e == "string" ? p[e] ?? p.default ?? [] : [...e];
	return n.length ? Array.from({ length: Math.max(0, t) }, (e, t) => n[t % n.length]) : [];
}
function h(e, t, n = {}) {
	let r = t === "dark" || t === "light" ? t : "", i = { ...n };
	r && (i["color-scheme"] = r), t === "high-contrast" && (i["--war-icon-button-stroke"] = "CanvasText", i["--war-color-focus-ring"] = "Highlight", i["--war-border-width"] = "3px");
	let a = [];
	for (let [t, n] of Object.entries(i)) e.style.getPropertyValue(t) !== n && (e.style.setProperty(t, n), a.push(t));
	return e.dataset && (e.dataset.theme = t), () => {
		for (let t of a) e.style.removeProperty(t);
		e.dataset && delete e.dataset.theme;
	};
}
function g(e, t = "css", n = i) {
	let r = e.ownerDocument.defaultView?.getComputedStyle(e), a = n.map((e) => [e, r?.getPropertyValue(e).trim() ?? ""]);
	if (t === "json") return JSON.stringify(Object.fromEntries(a), null, 2);
	let o = a.map(([e, t]) => `${e}: ${t};`);
	return t === "css" ? `:root {\n  ${o.join("\n  ")}\n}` : o.join("\n");
}
function _(e) {
	return e.nonce || (e.ownerDocument.querySelector("meta[name=\"csp-nonce\"]")?.content ?? "");
}
// packages/components/dist/components/pin-input/pin-input-theme.js
var v = /* @__PURE__ */ e({
	PIN_INPUT_PARTS: () => b,
	PIN_INPUT_STATES: () => x,
	PIN_INPUT_TOKENS: () => y,
	applyPinInputTheme: () => C,
	createPinInputTheme: () => S,
	exportPinInputTokens: () => w
}), y = [
	"--war-pin-input-cell-size",
	"--war-pin-input-gap",
	"--war-pin-input-radius",
	"--war-pin-input-background",
	"--war-pin-input-color",
	"--war-pin-input-border-color",
	"--war-pin-input-font-family",
	"--war-pin-input-font-scale",
	"--war-pin-input-group-1",
	"--war-pin-input-group-2"
], b = [
	"base",
	"group",
	"cell",
	"separator",
	"toggle",
	"message",
	"resend",
	"alternative",
	"text",
	"tooltip",
	"paste",
	"clear"
], x = [
	"empty",
	"partial",
	"complete",
	"verifying",
	"success",
	"error"
];
function S(e) {
	let t = o(e.color), n = t ? Math.max(c(t, [
		255,
		255,
		255
	]), c(t, [
		0,
		0,
		0
	])) : void 0, r = {
		"--war-pin-input-border-color": e.color,
		"--war-color-focus-ring": e.color
	};
	e.radius && (r["--war-pin-input-radius"] = e.radius), e.font && (r["--war-pin-input-font-family"] = e.font);
	let i = `war-pin-input {\n${Object.entries(r).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}`;
	return {
		tokens: r,
		contrast: n,
		pass: (n ?? 0) >= 4.5,
		css: i
	};
}
function C(e, t) {
	for (let [n, r] of Object.entries(t)) e.style.setProperty(n, r);
	return () => {
		for (let n of Object.keys(t)) e.style.removeProperty(n);
	};
}
function w(e, t = "css") {
	let n = e.ownerDocument.defaultView?.getComputedStyle(e), r = y.map((e) => [e, n?.getPropertyValue(e).trim() ?? ""]);
	return t === "json" ? JSON.stringify(Object.fromEntries(r)) : `war-pin-input {\n${r.map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}`;
}
export { g as _, S as a, _ as b, f as c, t as d, i as f, d as g, c as h, C as i, n as l, m, x as n, w as o, h as p, y as r, v as s, b as t, r as u, a as v, o as y };
