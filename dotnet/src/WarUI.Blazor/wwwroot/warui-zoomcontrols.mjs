import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-radar-math.mjs";
// packages/components/dist/components/radar-chart/features/zoomcontrols.js
function r(r) {
	if (!r.zoomControls) return t;
	let o = r.text, [s, c] = r.plot, { zoom: l, pan: u } = n(r.zoom, r.pan, s, c), d = i(s, c, l, u);
	return e`<div
    class="zoom"
    part="zoom-controls"
    role="group"
    aria-label=${o.zoomIn + " / " + o.zoomOut}
  >
    <button
      type="button"
      data-action="zoom-in"
      @click=${() => r.zoomTo(r.zoom * 1.5)}
    >
      ${o.zoomIn}
    </button>
    <button
      type="button"
      data-action="zoom-out"
      ?disabled=${l === 1}
      @click=${() => r.zoomTo(r.zoom / 1.5)}
    >
      ${o.zoomOut}
    </button>
    <button
      type="button"
      data-action="zoom-reset"
      ?disabled=${l === 1}
      @click=${() => r.resetView()}
    >
      ${o.resetView}
    </button>
    ${a(o, s, c, d)}
    <output aria-live="polite"
      >${l === 1 ? "" : `${Math.round(l * 100)}%`}</output
    >
  </div>`;
}
function i(e, t, n, r) {
	return {
		x: (e * (n - 1) / 2 - r[0]) / n,
		y: (t * (n - 1) / 2 - r[1]) / n,
		width: e / n,
		height: t / n
	};
}
function a(t, n, r, i) {
	let a = 64 / (n || 1);
	return e`<svg
    part="overview"
    role="img"
    aria-label=${t.overview}
    width=${64}
    height=${Math.round(r * a)}
    viewBox="0 0 ${n} ${r}"
  >
    <rect
      width=${n}
      height=${r}
      fill="none"
      stroke="currentColor"
      opacity="0.4"
    ></rect>
    <rect
      part="overview-window"
      x=${i.x}
      y=${i.y}
      width=${i.width}
      height=${i.height}
      fill="currentColor"
      fill-opacity="0.2"
      stroke="currentColor"
      stroke-width="4"
    ></rect>
  </svg>`;
}
export { r as render };
