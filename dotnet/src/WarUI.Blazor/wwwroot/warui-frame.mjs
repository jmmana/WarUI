import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/modal/features/frame.js
var r = (e) => e, i = e`
  iframe {
    width: 100%;
    height: var(--war-modal-frame-height, 20rem);
    border: 0;
  }
`;
function a(e, t) {
	let n = r(e), i = e.renderRoot.querySelector("iframe");
	if (!i || t.source !== i.contentWindow || !e.frameOrigin || t.origin !== e.frameOrigin) return;
	n.emit("message", { data: t.data });
	let a = t.data;
	a?.type === "war-modal-close" && n.dismiss("action", typeof a.value == "string" ? a.value : "");
}
function o(e) {
	let i = r(e);
	return !e.frameSrc || !e.open ? n : t`${i.framed ? n : t`<p role="status">${i.text("loading")}</p>`}<iframe
      part="frame"
      title=${e.heading || e.label}
      sandbox=${e.frameSandbox}
      src=${e.frameSrc}
      @load=${() => {
		i.framed = !0, i.requestUpdate();
	}}
    ></iframe>`;
}
export { a as onMessage, o as render, i as styles };
