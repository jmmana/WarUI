import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { a as r } from "./warui-features.mjs";
import { t as i } from "./warui-get-button-base.mjs";
import { t as a } from "./warui-get-button-runtime.mjs";
import { t as o } from "./warui-emit-veto.mjs";
// packages/components/dist/components/button/features/confirm-mode.js
var s = e`
  @layer war.components {
    [part='confirm'] {
      display: inline-flex;
      gap: var(--war-space-sm);
      align-items: center;
      padding: var(--war-space-sm);
      background: var(--war-color-surface);
      color: var(--war-color-on-surface);
      border: 1px solid currentcolor;
      border-radius: var(--war-radius-sm);
    }
  }
`, c = /* @__PURE__ */ new WeakMap();
function l(e, t) {
	let n = a(e);
	n.armed && (n.armed = !1, clearTimeout(c.get(e)), e.onConfirmDisarm?.(t), e.requestUpdate());
}
function u(e) {
	let t = a(e);
	return e.confirmMode === "two-step" && !t.armed ? (t.armed = !0, e.confirmTimeout > 0 && c.set(e, setTimeout(() => l(e, "timeout"), e.confirmTimeout)), e.requestUpdate(), !0) : (t.armed = !1, clearTimeout(c.get(e)), !1);
}
function d(e, t) {
	if (e.confirmMode !== "popover") return !1;
	let n = a(e);
	return n.asking = !0, n.approved = t, e.requestUpdate(), !0;
}
function f(e, t) {
	let n = a(e);
	n.asking && (n.asking = !1, e.requestUpdate(), t ? n.approved?.() : o(e, "cancelled")), i(e)?.focus();
}
function p(e) {
	return a(e).asking ? t`<span
    part="confirm"
    role="alertdialog"
    aria-label=${e.confirmMessage}
    @keydown=${(t) => {
		t.key === "Escape" && f(e, !1);
	}}
    >${e.confirmMessage}<button
      type="button"
      data-cancel
      @click=${() => f(e, !1)}
    >
      ${e.cancelText}</button
    ><button type="button" data-accept @click=${() => f(e, !0)}>
      OK
    </button></span
  >` : n;
}
function m(e) {
	return r(e, "click"), r(e, "label"), {
		updated() {
			a(e).asking && e.renderRoot?.querySelector("[data-cancel]")?.focus();
		},
		hostDisconnected() {
			clearTimeout(c.get(e));
			let t = a(e);
			t.armed = t.asking = !1;
		}
	};
}
export { l as closeArmedConfirm, f as closeConfirm, m as createController, u as handleTwoStepClick, d as openConfirm, p as render, s as styles };
