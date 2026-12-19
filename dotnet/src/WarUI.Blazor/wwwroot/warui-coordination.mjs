import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/alert-dialog/features/coordination.js
var n = (e) => e;
function r(e) {
	let t = n(e);
	e.guardUnload && e.ownerDocument.defaultView?.addEventListener("beforeunload", t.handleUnload), e.crossTabKey && typeof BroadcastChannel == "function" && (t.channel = new BroadcastChannel(`war-alert:${e.crossTabKey}`), t.channel.onmessage = () => t.handleValue("remote"));
}
function i(n, r) {
	return n.step <= 0 ? t : e`<button
    type="button"
    part="back"
    @click=${() => {
		n.step--;
	}}
  >
    ${r.back}
  </button>`;
}
export { r as applyAttach, r as attach, i as render };
