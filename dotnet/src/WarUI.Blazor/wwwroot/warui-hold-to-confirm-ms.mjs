import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { i as r } from "./warui-features.mjs";
import { t as i } from "./warui-emit-button-event.mjs";
import { t as a } from "./warui-get-button-runtime.mjs";
import { t as o } from "./warui-emit-ignored.mjs";
// packages/components/dist/components/button/features/hold-to-confirm-ms.js
var s = e`
  @layer war.components {
    [part='hold'] {
      position: absolute;
      inset-block-end: 0;
      inset-inline-start: 0;
      block-size: 3px;
      inline-size: calc(var(--_btn-hold, 0) * 100%);
      background: currentcolor;
    }
  }
`;
function c(e) {
	return a(e).hold ??= { progress: 0 };
}
function l(e) {
	let t = e.holdToConfirmMs;
	if (!(t > 0)) return;
	let n = c(e), r = Date.now();
	n.progress = 0, n.timer = setInterval(() => {
		n.progress = Math.min(1, (Date.now() - r) / t), e.onHoldProgress?.(n.progress), e.requestUpdate(), n.progress < 1 || (clearInterval(n.timer), n.timer = void 0, n.progress = 0, e.onHoldConfirm?.(), i(e, "hold-confirm", {}), a(e).approved?.());
	}, 16);
}
function u(e) {
	let t = c(e);
	t.timer !== void 0 && (clearInterval(t.timer), t.timer = void 0, e.onHoldCancel?.(t.progress), t.progress = 0);
}
function d(e, t) {
	a(e).approved = t, o(e, "hold");
}
function f(e) {
	let r = a(e).hold?.progress;
	return r ? t`<span
    part="hold"
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax="1"
    aria-valuenow=${r.toFixed(2)}
  ></span>` : n;
}
function p(e) {
	return r(e, "click"), {
		updated() {
			e.renderRoot?.querySelector("[part=hold]")?.style.setProperty("--_btn-hold", String(a(e).hold?.progress));
		},
		hostDisconnected() {
			clearInterval(a(e).hold?.timer), delete a(e).hold;
		}
	};
}
export { p as createController, u as handleHoldEnd, l as handleHoldStart, f as render, d as setHoldApproval, s as styles };
