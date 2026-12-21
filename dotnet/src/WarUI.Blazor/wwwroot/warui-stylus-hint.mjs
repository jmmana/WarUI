import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n, r } from "./warui-signature-pad-values.mjs";
// packages/components/dist/components/signature-pad/features/stylus-hint.js
function i(i) {
	if (i.readonly) return t;
	if (i.noStylusButtons) return e`<p part="stylus-hint" role="note">
      ${i.text("signatureStylusOff")}
    </p>`;
	let a = {
		...r,
		...i.stylusButtons
	}, o = (e) => i.text(n(e));
	return e`<p part="stylus-hint" role="note">
    ${i.text("signatureStylusHint", {
		barrel: o(a.barrel),
		eraser: o(a.eraser),
		double: o(a.double)
	})}
  </p>`;
}
export { i as render };
