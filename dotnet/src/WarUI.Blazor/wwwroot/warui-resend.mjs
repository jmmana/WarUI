import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/pin-input/features/resend.js
function n(n) {
	return n.resendIn > 0 ? e`<button
    part="resend"
    type="button"
    ?disabled=${n.resendLeft > 0 || n.lockedOut || n.disabled}
    @click=${() => {
		n.emit("resend", { value: n.value }), n.restartResend();
	}}
  >
    ${n.resendLeft > 0 ? n.t("pinResendIn", { s: n.resendLeft }) : n.t("pinResend")}
  </button>` : t;
}
export { n as render };
