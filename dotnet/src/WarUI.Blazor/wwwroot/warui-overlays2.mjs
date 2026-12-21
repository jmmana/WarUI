import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
import { renderButton as r } from "./warui-stage.mjs";
// packages/components/dist/components/image-viewer/features/overlays.js
var i = (e) => e;
function a(t, n, r) {
	return e`<button
    type="button"
    aria-current=${r === t.index}
    aria-label=${n.alt ?? String(r + 1)}
    @click=${() => {
		t.grid = !1, t.go(r);
	}}
  >
    <img src=${n.thumb ?? n.src} alt="" loading="lazy" />
  </button>`;
}
function o(r, a) {
	let o = i(r), s = [...a.regions ?? [], ...r.notes[a.src] ?? []];
	return s.length ? s.map((t, r) => e`<button
        type="button"
        class="note"
        part="note"
        title=${t.text}
        aria-label=${o.text("viewerPin", {
		index: r + 1,
		text: t.text
	})}
        style=${n({
		insetInlineStart: `${t.x * 100}%`,
		insetBlockStart: `${t.y * 100}%`,
		inlineSize: `${(t.width ?? 0) * 100}%`,
		blockSize: `${(t.height ?? 0) * 100}%`
	})}
        @pointerdown=${(e) => e.stopPropagation()}
        @click=${() => o.speak(t.text, "minimal")}
      ></button>`) : t;
}
function s(r, a) {
	let o = i(r), s = o.view;
	return r.minimap && r.zoom > 1 && a ? e`<div class="map" part="minimap" aria-label=${o.text("viewerMap")}>
        <img src=${a} alt="" />
        <span
          style=${n({
		width: `${100 / r.zoom}%`,
		height: `${100 / r.zoom}%`,
		left: `${50 - 50 / r.zoom - s.x / r.zoom / (o.hostWidth || 600) * 100}%`,
		top: `${50 - 50 / r.zoom - s.y / r.zoom / 288 * 100}%`
	})}
        ></span>
      </div>` : t;
}
function c(a) {
	let o = i(a);
	return o.menu ? e`<div
        class="menu"
        part="menu"
        style=${n({
		left: `${o.menu.x}px`,
		top: `${o.menu.y}px`
	})}
        @pointerdown=${(e) => e.stopPropagation()}
        @click=${() => o.setMenu(null)}
      >
        ${[
		"rotate",
		"flip",
		"download",
		"share"
	].map((e) => r(a, e))}
      </div>` : t;
}
function l(n, r) {
	let l = i(n), u = l.shown, d = l.current;
	return r === "grid" ? n.grid ? e`<div class="sheet" part="grid">
      ${u.map((e, t) => a(n, e, t))}
    </div>` : t : r === "thumbs" ? n.thumbnails ? e`<div class="thumbs" part="thumbs">
      ${u.map((e, t) => a(n, e, t))}
    </div>` : t : d ? r === "notes" ? o(n, d) : r === "stage" ? e`${s(n, d.src)}${c(n)}` : t : t;
}
export { l as render };
