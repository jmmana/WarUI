import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
import { t } from "./warui-if-defined.mjs";
import { a as n, s as r } from "./warui-features.mjs";
import { t as i } from "./warui-is-hard-disabled.mjs";
import { t as a } from "./warui-is-soft-disabled.mjs";
// packages/components/dist/functions/misc/resolve-button-rel.js
function o(e, t, n, r, i) {
	let a = new Set(e?.split(/\s+/u).filter(Boolean));
	if (t === "_blank" && a.add("noopener"), n && r && r !== "false") {
		let e = r === "true";
		try {
			let t = new URL(n, i);
			e ||= /^https?:$/u.test(t.protocol) && t.origin !== new URL(i).origin;
		} catch {}
		e && a.add("noreferrer");
	}
	return a.size ? [...a].join(" ") : void 0;
}
// packages/components/dist/functions/misc/is-button-route-active.js
function s(e, t, n) {
	return !e || t === void 0 ? !1 : t === e || n === "prefix" && t.startsWith(`${e.replace(/\/$/u, "")}/`);
}
// packages/components/dist/components/button/features/href.js
function c(e, t, n) {
	return t && !e.focusableWhenDisabled ? -1 : n === void 0 ? 0 : void 0;
}
function l(n, l, u, d) {
	let f = i(n), p = f || a(n) ? void 0 : n.href || void 0, m = s(n.href, n.currentHref, n.activeMatch);
	return e`${r(n, "responsive", [])}<a
      part="base"
      data-variant="solid"
      data-intent="primary"
      data-size="md"
      data-density="comfortable"
      data-shape="default"
      data-content-align="center"
      data-overflow="visible"
      data-dir="ltr"
      data-state="idle"
      data-spinner-placement="start"
      aria-busy="false"
      aria-disabled="false"
      href=${t(p)}
      hreflang=${t(n.hrefLang)}
      ping=${t(n.ping)}
      referrerpolicy=${t(n.referrerPolicy || void 0)}
      aria-current=${t(m ? n.ariaCurrentValue : void 0)}
      ?data-active=${m}
      target=${t(n.target)}
      rel=${t(o(n.rel, n.target, n.href, n.external, n.ownerDocument.baseURI))}
      download=${t(n.download)}
      role=${t(p === void 0 ? "link" : void 0)}
      tabindex=${t(c(n, f, p))}
      >${l}${u}</a
    >${d}`;
}
function u(e, t, n, r) {
	return e.href && (e.as === void 0 || e.as === "a") ? l(e, t, n, r) : void 0;
}
function d(e) {
	e.href !== void 0 && e.ownerDocument.defaultView?.open(e.href, e.target ?? "_self", "noopener");
}
function f(e) {
	return e.href && n(e, "click"), {};
}
export { f as createController, d as openDeferredLink, u as render, l as renderLink };
