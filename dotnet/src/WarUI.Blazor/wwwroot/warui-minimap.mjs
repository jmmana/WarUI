import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-style-map.mjs";
// packages/components/dist/components/lightbox/features/minimap.js
var i = (e) => e, a = e`
  .ambient {
    position: absolute;
    inset: -2rem;
    background-size: cover;
    background-position: center;
    filter: blur(var(--war-lightbox-ambient-blur, 40px));
    opacity: 0.55;
    pointer-events: none;
  }
  .watermark {
    position: absolute;
    inset-block-end: 0.75rem;
    inset-inline-end: 0.75rem;
    opacity: var(--war-lightbox-watermark-opacity, 0.5);
    pointer-events: none;
    font-weight: 700;
  }
  .minimap {
    position: absolute;
    inline-size: 7rem;
    aspect-ratio: 4 / 3;
    border: 1px solid var(--_border);
    background: var(--_surface);
    inset-block-end: 0.5rem;
    inset-inline-start: 0.5rem;
  }
  .minimap[data-position='top-end'] {
    inset: 0.5rem 0.5rem auto auto;
  }
  .minimap img {
    inline-size: 100%;
    block-size: 100%;
    object-fit: contain;
  }
  .minimap span {
    position: absolute;
    border: 2px solid var(--_accent);
    box-sizing: border-box;
  }
`;
function o(e, a) {
	let o = i(e), s = o.current;
	if (a === "ambient") {
		let i = e.ambient && s ? o.thumb(s) : "";
		return i ? t`<div
          class="ambient"
          aria-hidden="true"
          style=${r({ "background-image": `url("${i}")` })}
        ></div>` : n;
	}
	if (a === "watermark") return e.watermark ? t`<span class="watermark" aria-hidden="true"
          >${e.watermark}</span
        >` : n;
	if (!e.minimap || !s || o.view.zoom <= 1) return n;
	let c = o.stageBox, l = 100 / o.view.zoom, u = 50 - l / 2 - o.view.x / (c?.width || 1) / o.view.zoom * 100, d = 50 - l / 2 - o.view.y / (c?.height || 1) / o.view.zoom * 100;
	return t`<div
    class="minimap"
    data-position=${e.minimapPosition}
    aria-hidden="true"
  >
    <img src=${o.source(e.index)} alt="" />
    <span
      style=${r({
		left: `${u}%`,
		top: `${d}%`,
		width: `${l}%`,
		height: `${l}%`
	})}
    ></span>
  </div>`;
}
export { o as render, a as styles };
