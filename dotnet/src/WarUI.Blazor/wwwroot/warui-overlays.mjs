import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
// packages/components/dist/components/image-comparer/features/overlays.js
var r = (e) => e;
function i(i, a) {
	let o = r(i), s = i.orientation === "vertical";
	if (a === "dividers") return i.mode !== "slider" || !i.dividers.length ? t : i.dividers.map((t) => e`<div
          class="layer"
          data-extra
          style=${n({ clipPath: s ? `inset(${t.at}% 0 0 0)` : `inset(0 0 0 ${t.at}%)` })}
        >
          ${o.picture(t.src, "", t.label ?? "", "extra")}
        </div>`);
	let c = o.pointerAt ?? {
		x: 50,
		y: 50
	};
	return e`
    ${i.ruler ? e`<div class="ruler" part="ruler"></div>` : t}
    ${i.crosshair && o.pointerAt ? e`<span
              class="cross"
              part="crosshair"
              style=${n({
		left: `${c.x}%`,
		top: "0",
		bottom: "0",
		borderLeftWidth: "1px"
	})}
            ></span
            ><span
              class="cross"
              style=${n({
		top: `${c.y}%`,
		left: "0",
		right: "0",
		borderTopWidth: "1px"
	})}
            ></span>` : t}
    ${i.notes.map((t) => e`<button
          type="button"
          class="pin"
          part="pin"
          style=${n({
		left: `${t.x}%`,
		top: `${t.y}%`
	})}
          title=${t.text}
          aria-label=${t.text}
          @pointerdown=${(e) => e.stopPropagation()}
          @click=${() => o.speak(t.text, "minimal")}
        >
          •
        </button>`)}
    ${i.minimap && o.view.zoom > 1 ? e`<div class="map" part="minimap">
            <img src=${i.afterSrc} alt="" />
            <span
              style=${n({
		width: `${100 / o.view.zoom}%`,
		height: `${100 / o.view.zoom}%`,
		left: `${50 - 50 / o.view.zoom - o.view.x / o.view.zoom / 4}%`,
		top: `${50 - 50 / o.view.zoom - o.view.y / o.view.zoom / 2.5}%`
	})}
            ></span>
          </div>` : t}
  `;
}
export { i as render };
