import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
// packages/components/dist/components/image-comparer/features/overlays.js
var r = (e) => e;
function i(i) {
	let a = r(i), o = i.orientation === "vertical";
	return i.mode !== "slider" || !i.dividers.length ? t : i.dividers.map((t) => e`<div
        class="layer"
        data-extra
        style=${n({ clipPath: o ? `inset(${t.at}% 0 0 0)` : `inset(0 0 0 ${t.at}%)` })}
      >
        ${a.picture(t.src, "", t.label ?? "", "extra")}
      </div>`);
}
function a(i) {
	let a = r(i), o = a.pointerAt ?? {
		x: 50,
		y: 50
	};
	return !i.crosshair || !a.pointerAt ? t : e`<span
      class="cross"
      part="crosshair"
      style=${n({
		left: `${o.x}%`,
		top: "0",
		bottom: "0",
		borderLeftWidth: "1px"
	})}
    ></span
    ><span
      class="cross"
      style=${n({
		top: `${o.y}%`,
		left: "0",
		right: "0",
		borderTopWidth: "1px"
	})}
    ></span>`;
}
function o(t) {
	let i = r(t);
	return t.notes.map((t) => e`<button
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
        @click=${() => i.speak(t.text, "minimal")}
      >
        •
      </button>`);
}
function s(i) {
	let a = r(i);
	return !i.minimap || a.view.zoom <= 1 ? t : e`<div class="map" part="minimap">
    <img src=${i.afterSrc} alt="" />
    <span
      style=${n({
		width: `${100 / a.view.zoom}%`,
		height: `${100 / a.view.zoom}%`,
		left: `${50 - 50 / a.view.zoom - a.view.x / a.view.zoom / 4}%`,
		top: `${50 - 50 / a.view.zoom - a.view.y / a.view.zoom / 2.5}%`
	})}
    ></span>
  </div>`;
}
function c(n, r) {
	return r === "dividers" ? i(n) : e`
    ${n.ruler ? e`<div class="ruler" part="ruler"></div>` : t}
    ${a(n)} ${o(n)} ${s(n)}
  `;
}
export { c as render };
