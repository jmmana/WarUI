import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/signature-pad/features/signer.js
function n(n) {
	return n.readonly && n.signer && n.signedAt ? e`<p part="signed">
        ${n.text("signatureSigned", {
		name: n.signer,
		date: n.format(new Date(n.signedAt))
	})}
      </p>` : t;
}
export { n as render };
