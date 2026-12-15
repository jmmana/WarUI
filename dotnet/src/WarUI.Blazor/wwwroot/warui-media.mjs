import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-if-defined.mjs";
// packages/components/dist/components/data-view/features/media.js
function r(r, o) {
	if (!r.mediaField || r.layout === "masonry" && !r.forceMediaRatio) return t;
	let s = r.mediaAltField ? i(o[r.mediaAltField]) : "", c = i(o[r.mediaField]), l = r.mediaLazy && typeof IntersectionObserver < "u" && !r.mediaLoaded.has(c);
	return e`<div class="media" part="media">
    <img
      src=${n(l ? void 0 : c)}
      data-src=${c}
      alt=${s}
      loading=${r.mediaLazy ? "lazy" : "eager"}
      @load=${(e) => {
		let t = e.target.parentElement;
		t.dataset.state !== "fallback" && (t.dataset.state = "loaded");
		let n = {
			item: o,
			src: c
		};
		r.imageLoad?.(n), a(r, "image-load", n);
	}}
      @error=${(e) => {
		let t = e.target, n = t.parentElement, i = n.dataset.state === "fallback";
		if (n.dataset.state === "error") return;
		let s = {
			item: o,
			src: t.currentSrc || c,
			fallback: i
		};
		r.imageError?.(s), a(r, "image-error", s), !i && r.mediaFallbackSrc ? (n.dataset.state = "fallback", t.setAttribute("src", r.mediaFallbackSrc)) : n.dataset.state = "error";
	}}
    />
    ${r.mediaPlaceholderTemplate ? e`<div part="placeholder" aria-hidden="true">
            ${r.safeTemplate(() => r.mediaPlaceholderTemplate(o))}
          </div>` : t}
    ${r.mediaFallbackTemplate ? e`<div part="fallback">
            ${r.safeTemplate(() => r.mediaFallbackTemplate(o))}
          </div>` : t}
  </div>`;
}
function i(e) {
	return typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : "";
}
function a(e, t, n) {
	e.dispatchEvent(new CustomEvent(`war-${t}`, {
		detail: n,
		bubbles: !0,
		composed: !0
	}));
}
export { r as render };
