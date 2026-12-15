import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-style-map.mjs";
// packages/components/dist/components/window/features/snap-overlay.js
var i = (e) => e, a = e`
  .preview,
  .guide {
    position: fixed;
    pointer-events: none;
    z-index: 1;
  }
  .preview {
    border: 2px dashed var(--war-color-focus-ring);
    background: color-mix(
      in srgb,
      var(--war-color-focus-ring) 12%,
      transparent
    );
  }
  .guide {
    background: var(--war-color-focus-ring);
  }
`;
function o(e, t, n) {
	let r = i(e);
	if (r.reducedMotion) return;
	let a = () => {
		if (t *= e.friction, n *= e.friction, !r.shown || Math.abs(t) + Math.abs(n) < 1) return;
		let i = e.getBounds();
		r.setBounds({
			x: i.x + t,
			y: i.y + n
		}, "user") && r.scheduleFrame(a);
	};
	r.scheduleFrame(a);
}
function s(e) {
	let a = i(e);
	if (!a.previewBox && !a.guides.length) return n;
	let o = a.origin(), s = a.area(), c = a.rtl, l = (e) => r({
		left: `${o.x + (c ? s.width - e.x - e.width : e.x)}px`,
		top: `${o.y + e.y}px`,
		width: `${e.width}px`,
		height: `${e.height}px`
	});
	return t`${a.previewBox ? t`<div
          class="preview"
          part="snap-preview"
          style=${l(a.previewBox)}
        ></div>` : n}${a.guides.map((e) => t`<div
        class="guide"
        part="guide"
        style=${l(e.axis === "x" ? {
		x: e.at,
		y: 0,
		width: 1,
		height: s.height
	} : {
		x: 0,
		y: e.at,
		width: s.width,
		height: 1
	})}
      ></div>`)}`;
}
export { o as glide, s as render, a as styles };
