import { t as e } from "./warui-palette.mjs";
import { i as t } from "./warui-lit.mjs";
// packages/components/dist/base/theme-scope.js
function n(e) {
	let t = e;
	return e.parentNode ?? t.host ?? null;
}
function r(e, t) {
	for (let r = n(e); r; r = n(r)) {
		if (r.nodeType !== 1) continue;
		let e = t(r);
		if (e !== void 0) return e;
	}
}
function i(e) {
	return e === "light" || e === "dark" || e === "high-contrast" ? e : void 0;
}
function a(e, t, n) {
	return t === "auto" ? r(e, (e) => i(e.getAttribute("data-war-theme")) ?? i(e.getAttribute("data-theme"))) ?? (n ? "dark" : "light") : t;
}
function o(e, t) {
	return [
		"surface",
		"on-surface",
		"primary",
		"on-primary",
		"secondary",
		"danger",
		"warning",
		"success",
		"info",
		"border",
		"border-subtle",
		"focus-ring",
		"disabled",
		"on-disabled"
	].map((n) => {
		let r = e[n] ?? "";
		return t ? `--war-color-${n}: ${r}; --_theme-${n}: ${r};` : `--_theme-${n}: ${r};`;
	}).join(" ");
}
function s() {
	let n = o(e.light, !1), r = o(e.dark, !1), i = o(e["high-contrast"], !1), a = o(e.light, !0), s = o(e.dark, !0), c = o(e["high-contrast"], !0);
	return t(`
    :host {
      ${n}
    }
    @media (prefers-color-scheme: dark) {
      :host(:not([data-war-theme='light']):not([data-war-theme='high-contrast']):not([data-theme='light']):not([data-theme='high-contrast'])) {
        ${r}
      }
    }
    :host([data-war-theme='light']),
    :host([data-theme='light']) {
      ${a}
    }
    :host([data-war-theme='dark']),
    :host([data-theme='dark']) {
      ${s}
    }
    :host([data-war-theme='high-contrast']),
    :host([data-theme='high-contrast']) {
      ${c}
    }
    .base[data-theme='light'] {
      ${n}
    }
    .base[data-theme='dark'] {
      ${r}
    }
    .base[data-theme='high-contrast'] {
      ${i}
    }
  `);
}
export { r as n, a as r, s as t };
