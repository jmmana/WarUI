import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/signature-pad/features/review.js
function n(n) {
	return !n.isEmpty() && !n.accepted ? e`<div class="toolbar" part="review">
        <button
          type="button"
          data-action="accept"
          @click=${() => n.accept()}
        >
          ${n.text("signatureAccept")}
        </button>
        <button type="button" @click=${() => n.clear()}>
          ${n.text("signatureRedoSign")}
        </button>
      </div>` : t;
}
export { n as render };
