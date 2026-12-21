import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/signature-pad/features/onboarding.js
function n(n) {
	return n.hintDismissed ? t : e`<p part="hint" role="note">
        <slot name="hint">${n.text("signatureHint")}</slot>
        <button
          type="button"
          @click=${() => {
		n.hintDismissed = !0, n.store(!0, ":hint");
	}}
        >
          ${n.text("signatureGotIt")}
        </button>
      </p>`;
}
export { n as render };
