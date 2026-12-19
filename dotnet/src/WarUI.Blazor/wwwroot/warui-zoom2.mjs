import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { a as n } from "./warui-slider-preview-zoom.mjs";
// packages/components/dist/components/slider/features/zoom.js
function r(r, i, a) {
	let o = r, s = n(o.zoom, i, a, o.resolveDefaultRaw());
	return e`<div class="zoom-controls" part="zoom-controls">
    ${s.showFit ? e`<button
            type="button"
            class="action-btn"
            part="zoom-fit"
            ?disabled=${o.isInteractionLocked}
            @click=${() => o.fitZoom()}
          >
            ${o.getMessage("sliderZoomFit")}
          </button>` : t}
    ${s.showReset ? e`<button
            type="button"
            class="action-btn"
            part="zoom-reset"
            ?disabled=${o.isInteractionLocked}
            @click=${() => o.resetZoom()}
          >
            ${o.getMessage("sliderZoomReset")}
          </button>` : t}
  </div>`;
}
export { r as renderZoom };
