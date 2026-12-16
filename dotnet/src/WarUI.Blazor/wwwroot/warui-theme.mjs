import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-attributes.mjs";
import { o as n } from "./warui-variants.mjs";
import { t as r } from "./warui-emit-button-event.mjs";
import { t as i } from "./warui-create-ancestor-observer.mjs";
import { n as a, r as o } from "./warui-button-options.mjs";
// packages/components/dist/components/button/features/theme.js
var s = e`
  @layer war.components {
    :host([data-war-theme='high-contrast']) [part='base'] {
      --war-button-border-width: 2px;
      box-shadow: none;
      background-image: none;
    }
  }
`, c = /* @__PURE__ */ new WeakMap();
function l(e) {
	for (let t = e.parentElement; t; t = t.parentElement) {
		let e = t.getAttribute("data-war-theme") ?? t.getAttribute("data-theme");
		if (e === "dark" || e === "light") return e;
		if (t.classList.contains("dark")) return "dark";
	}
}
function u(e) {
	let t = !!c.get(e)?.prefersDark, { theme: n, colorScheme: r } = e;
	if (n === "system") return t;
	if (n === "dark") return !0;
	if (n === "light" || n === "high-contrast") return !1;
	if (r === "dark" || r === "light") return r === "dark";
	let i = l(e);
	return i ? i === "dark" : t;
}
function d(e) {
	let i = c.get(e) ?? {}, s = n(e.theme, a, "auto"), l = s === "system" ? i.prefersDark ? "dark" : "light" : s, d = n(e.colorScheme, o, "system"), f = l === "auto" ? d === "system" ? void 0 : d : l;
	(f || i.ownsTheme) && t(e, "data-war-theme", f), i.ownsTheme = !!f;
	let p = u(e) ? "dark" : "light";
	t(e, "data-resolved-scheme", p);
	let m = f === "high-contrast" ? f : p;
	i.lastTheme && i.lastTheme !== `${s}:${m}` && (e.onThemeChange?.({
		mode: s,
		resolved: m
	}), r(e, "theme-change", {
		mode: s,
		resolved: m
	})), i.lastTheme = `${s}:${m}`;
}
function f(e) {
	let t, n = (t) => {
		let n = c.get(e);
		n && (n.prefersDark = t.matches), d(e), e.requestUpdate();
	}, r = () => d(e);
	return {
		hostConnected() {
			let a = c.get(e) ?? {};
			c.set(e, a), a.query = e.ownerDocument.defaultView?.matchMedia?.("(prefers-color-scheme: dark)"), a.prefersDark = !!a.query?.matches, a.query?.addEventListener?.("change", n), t = i(e, [
				"data-war-theme",
				"data-theme",
				"class"
			], r), d(e);
		},
		hostDisconnected() {
			c.get(e)?.query?.removeEventListener?.("change", n), t?.();
		},
		willUpdate(t) {
			(t.has("theme") || t.has("colorScheme")) && d(e);
		}
	};
}
export { f as createController, u as isDarkTheme, l as resolveAncestorTheme, s as styles, d as syncTheme };
