import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-style-map.mjs";
// packages/components/dist/components/modal/features/media.js
var i = (e) => e, a = e`
  .media {
    margin: 0;
    text-align: center;
    overflow: auto;
  }
  .media img,
  .media video {
    max-width: 100%;
    transform: scale(var(--_zoom, 1));
    transform-origin: top center;
  }
`;
function o(e, t) {
	let n = i(e), r = e.media.length;
	r && (e.mediaIndex = (t + r) % r, n.zoom = 1, n.requestUpdate());
}
function s(e, t) {
	let n = i(e);
	n.zoom = Math.min(4, Math.max(.5, n.zoom + t)), n.requestUpdate();
}
function c(e, t) {
	let n = i(e);
	if (!e.media.length || t.key !== "ArrowLeft" && t.key !== "ArrowRight") return !1;
	let r = t.key === "ArrowRight" != (n.direction === "rtl");
	return o(e, e.mediaIndex + (r ? 1 : -1)), !0;
}
function l(e) {
	let a = i(e), c = e.media[e.mediaIndex];
	if (!c) return n;
	let l = (e, n, r) => t`<button type="button" aria-label=${a.text(e)} @click=${r}>
      ${n}
    </button>`;
	return t`<figure
    class="media"
    part="media"
    style=${r({ "--_zoom": String(a.zoom) })}
  >
    ${c.type === "video" ? t`<video src=${c.src} controls aria-label=${c.alt}></video>` : t`<img src=${c.src} alt=${c.alt} />`}
    <figcaption>
      ${c.caption ?? c.alt} (${e.mediaIndex + 1}/${e.media.length})
    </figcaption>
    ${l("previous", "‹", () => o(e, e.mediaIndex - 1))}
    ${l("next", "›", () => o(e, e.mediaIndex + 1))}
    ${l("zoomOut", "−", () => s(e, -.5))}
    ${l("zoomIn", "+", () => s(e, .5))}
  </figure>`;
}
export { c as onKeyDown, l as render, o as showMedia, a as styles, s as zoomBy };
