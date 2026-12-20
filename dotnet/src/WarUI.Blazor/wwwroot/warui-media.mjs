import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-if-defined.mjs";
// packages/components/dist/components/data-view/features/media.js
function r(e, n) {
	if (!e.mediaField || e.layout === "masonry" && !e.forceMediaRatio) return t;
	let r = e.mediaAltField ? a(n[e.mediaAltField]) : "", o = a(n[e.mediaField]);
	return i(e.mediaLazy && typeof IntersectionObserver < "u" && !e.mediaLoaded.has(o), o, r, e, n);
}
function i(r, i, a, s, c) {
	return e`<div class="media" part="media">
    <img
      src=${n(r ? void 0 : i)}
      data-src=${i}
      alt=${a}
      loading=${s.mediaLazy ? "lazy" : "eager"}
      @load=${(e) => {
		let t = e.target.parentElement;
		t.dataset.state !== "fallback" && (t.dataset.state = "loaded");
		let n = {
			item: c,
			src: i
		};
		s.imageLoad?.(n), o(s, "image-load", n);
	}}
      @error=${(e) => {
		let t = e.target, n = t.parentElement, r = n.dataset.state === "fallback";
		if (n.dataset.state === "error") return;
		let a = {
			item: c,
			src: t.currentSrc || i,
			fallback: r
		};
		s.imageError?.(a), o(s, "image-error", a), !r && s.mediaFallbackSrc ? (n.dataset.state = "fallback", t.setAttribute("src", s.mediaFallbackSrc)) : n.dataset.state = "error";
	}}
    />
    ${s.mediaPlaceholderTemplate ? e`<div part="placeholder" aria-hidden="true">
            ${s.safeTemplate(() => s.mediaPlaceholderTemplate(c))}
          </div>` : t}
    ${s.mediaFallbackTemplate ? e`<div part="fallback">
            ${s.safeTemplate(() => s.mediaFallbackTemplate(c))}
          </div>` : t}
  </div>`;
}
function a(e) {
	return typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : "";
}
function o(e, t, n) {
	e.dispatchEvent(new CustomEvent(`war-${t}`, {
		detail: n,
		bubbles: !0,
		composed: !0
	}));
}
export { r as render };
