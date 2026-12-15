import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/window/features/iframe.js
var r = (e) => e, i = e`
  iframe {
    inline-size: 100%;
    block-size: 100%;
    border: 0;
  }
`;
function a(e) {
	let i = r(e);
	if (!e.src || !i.shown) return n;
	let a = i.safeSrc;
	return !a || i.frameError ? t`<div class="status" role="alert">
      ${i.text("windowFrameError")}
    </div>` : t`${i.frameLoading ? t`<div class="status" role="status">
            ${i.text("windowLoading")}
          </div>` : n}
    <iframe
      part="iframe"
      title=${e.heading || i.text("windowLabel")}
      sandbox=${e.sandbox}
      src=${a}
      @load=${() => {
		i.frameLoading = !1, i.requestUpdate(), i.emit("frame-load", { cause: "load" });
	}}
      @error=${() => {
		i.frameError = !0, i.requestUpdate();
	}}
    ></iframe>`;
}
export { a as render, i as styles };
