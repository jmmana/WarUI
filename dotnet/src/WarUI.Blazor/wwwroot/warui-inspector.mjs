import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
// packages/components/dist/components/image-viewer/features/inspector.js
var r = (e) => e;
function i(i, a) {
	if (a === "grid") return !i.pixelGrid || i.zoom < 4 ? t : e`<div
      class="pixel-grid"
      part="pixel-grid-lines"
      aria-hidden="true"
      style=${n({
		position: "absolute",
		inset: "0",
		pointerEvents: "none",
		backgroundImage: "linear-gradient(to right, rgb(0 0 0 / 0.35) 1px, transparent 1px), linear-gradient(to bottom, rgb(0 0 0 / 0.35) 1px, transparent 1px)",
		backgroundSize: `${i.zoom}px ${i.zoom}px`
	})}
    ></div>`;
	if (!i.inspector) return t;
	let o = r(i);
	return e`<div part="inspector" role="status" aria-live="polite">
    ${o.pixel ? e`<span>x ${o.pixel.x}, y ${o.pixel.y}</span> ${o.pixel.hex ? e`<span
                      class="swatch"
                      style=${n({
		background: o.pixel.css,
		display: "inline-block",
		inlineSize: "1em",
		blockSize: "1em",
		border: "1px solid currentColor"
	})}
                    ></span>
                    <code>${o.pixel.hex}</code>
                    <code>${o.pixel.css}</code>
                    <button
                      type="button"
                      @click=${() => void i.ownerDocument.defaultView?.navigator.clipboard?.writeText(o.pixel.hex).catch(() => {})}
                    >
                      Copy
                    </button>` : e`<span>colour unavailable for this source</span>`}` : e`<span>Move the pointer over the image.</span>`}
  </div>`;
}
export { i as render };
