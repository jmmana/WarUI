import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
// packages/components/dist/components/image-viewer/features/overlays.js
var r = (e) => e;
function i(t, n, r) {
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
function a(i, a) {
	let o = r(i), s = [...a.regions ?? [], ...i.notes[a.src] ?? []];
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
function o(i, a) {
	let o = r(i), s = o.view;
	return i.minimap && i.zoom > 1 && a ? e`<div class="map" part="minimap" aria-label=${o.text("viewerMap")}>
        <img src=${a} alt="" />
        <span
          style=${n({
		width: `${100 / i.zoom}%`,
		height: `${100 / i.zoom}%`,
		left: `${50 - 50 / i.zoom - s.x / i.zoom / (o.hostWidth || 600) * 100}%`,
		top: `${50 - 50 / i.zoom - s.y / i.zoom / 288 * 100}%`
	})}
        ></span>
      </div>` : t;
}
function s(i) {
	let a = r(i);
	return a.menu ? e`<div
        class="menu"
        part="menu"
        style=${n({
		left: `${a.menu.x}px`,
		top: `${a.menu.y}px`
	})}
        @pointerdown=${(e) => e.stopPropagation()}
        @click=${() => a.setMenu(null)}
      >
        ${[
		"rotate",
		"flip",
		"download",
		"share"
	].map((e) => a.button(e))}
      </div>` : t;
}
function c(n, c) {
	let l = r(n), u = l.shown, d = l.current;
	return c === "grid" ? n.grid ? e`<div class="sheet" part="grid">
      ${u.map((e, t) => i(n, e, t))}
    </div>` : t : c === "thumbs" ? n.thumbnails ? e`<div class="thumbs" part="thumbs">
      ${u.map((e, t) => i(n, e, t))}
    </div>` : t : d ? c === "notes" ? a(n, d) : c === "stage" ? e`${o(n, d.src)}${s(n)}` : t : t;
}
export { c as render };
