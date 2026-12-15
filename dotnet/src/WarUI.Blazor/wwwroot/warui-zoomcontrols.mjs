import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-radar-math.mjs";
// packages/components/dist/components/radar-chart/features/zoomcontrols.js
function r(r) {
	if (!r.zoomControls) return t;
	let i = r.text, [a, o] = r.plot, { zoom: s, pan: c } = n(r.zoom, r.pan, a, o), l = 64 / (a || 1), u = {
		x: (a * (s - 1) / 2 - c[0]) / s,
		y: (o * (s - 1) / 2 - c[1]) / s,
		width: a / s,
		height: o / s
	};
	return e`<div
    class="zoom"
    part="zoom-controls"
    role="group"
    aria-label=${i.zoomIn + " / " + i.zoomOut}
  >
    <button
      type="button"
      data-action="zoom-in"
      @click=${() => r.zoomTo(r.zoom * 1.5)}
    >
      ${i.zoomIn}
    </button>
    <button
      type="button"
      data-action="zoom-out"
      ?disabled=${s === 1}
      @click=${() => r.zoomTo(r.zoom / 1.5)}
    >
      ${i.zoomOut}
    </button>
    <button
      type="button"
      data-action="zoom-reset"
      ?disabled=${s === 1}
      @click=${() => r.resetView()}
    >
      ${i.resetView}
    </button>
    <svg
      part="overview"
      role="img"
      aria-label=${i.overview}
      width=${64}
      height=${Math.round(o * l)}
      viewBox="0 0 ${a} ${o}"
    >
      <rect
        width=${a}
        height=${o}
        fill="none"
        stroke="currentColor"
        opacity="0.4"
      ></rect>
      <rect
        part="overview-window"
        x=${u.x}
        y=${u.y}
        width=${u.width}
        height=${u.height}
        fill="currentColor"
        fill-opacity="0.2"
        stroke="currentColor"
        stroke-width="4"
      ></rect>
    </svg>
    <output aria-live="polite"
      >${s === 1 ? "" : `${Math.round(s * 100)}%`}</output
    >
  </div>`;
}
export { r as render };
