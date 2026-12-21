import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { o as n } from "./warui-variants.mjs";
import { t as r } from "./warui-result-page-host.mjs";
import { n as i } from "./warui-result-page-text.mjs";
// packages/components/dist/components/result-page/features/actions.js
var a = (e) => !/^(javascript|data|vbscript):/i.test(e.replace(/[\u0000- ]/g, ""));
function o(n, r) {
	return e`${r.loading ? e`<span class="spinner" aria-hidden="true"></span
            ><span class="sr">${n.strings.loading}</span>` : r.icon ? e`<span aria-hidden="true">${r.icon}</span>` : t}<span dir="auto">${r.label}</span>`;
}
function s(e, t, n, i) {
	n.disabled || n.loading ? t.preventDefault() : r(e).emit("action", {
		id: n.id,
		index: i,
		label: n.label,
		payload: n.payload
	}, { cancelable: !0 }) || t.preventDefault();
}
function c(i, c, l) {
	let u = r(i), d = !!(c.disabled || c.loading), f = n(c.variant, [
		"primary",
		"secondary",
		"ghost"
	], l === 0 ? "primary" : "secondary"), p = o(u, c), m = (e) => s(i, e, c, l);
	return c.href && a(c.href) ? e`<a
      class="action"
      part="action"
      data-variant=${f}
      data-war-action=${c.id}
      data-war-action-index=${l}
      href=${d ? t : c.href}
      target=${c.target || t}
      rel=${c.rel || (c.target === "_blank" ? "noopener noreferrer" : t)}
      role=${d ? "link" : t}
      aria-disabled=${d ? "true" : t}
      aria-busy=${c.loading ? "true" : t}
      @click=${m}
      >${p}</a
    >` : e`<button
    type="button"
    class="action"
    part="action"
    data-variant=${f}
    data-war-action=${c.id}
    data-war-action-index=${l}
    ?disabled=${c.disabled}
    aria-disabled=${d ? "true" : t}
    aria-busy=${c.loading ? "true" : t}
    @click=${m}
  >
    ${p}
  </button>`;
}
function l(e) {
	let t = e.actions;
	return Array.isArray(t) ? t.filter((e) => typeof e == "object" && !!e).map((e, t) => ({
		...e,
		label: i(e.label),
		id: e.id || `action-${t + 1}`
	})) : [];
}
function u(e) {
	return l(e).map((t, n) => c(e, t, n));
}
async function d(e, t) {
	await e.updateComplete;
	let n = l(e), r = typeof t == "number" ? t : n.findIndex((e) => e.id === t), i = n[r];
	return !i || i.disabled || i.loading ? !1 : (e.renderRoot.querySelector(`[data-war-action-index="${r}"]`)?.click(), !0);
}
export { l as getActionList, d as handleActionTrigger, a as isSafeHref, u as render, o as renderActionContent };
