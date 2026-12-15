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
function a(a, o) {
	let s = r(a), c = s.shown, l = s.current;
	if (o === "grid") return a.grid ? e`<div class="sheet" part="grid">
      ${c.map((e, t) => i(a, e, t))}
    </div>` : t;
	if (o === "thumbs") return a.thumbnails ? e`<div class="thumbs" part="thumbs">
      ${c.map((e, t) => i(a, e, t))}
    </div>` : t;
	if (!l) return t;
	if (o === "notes") {
		let r = [...l.regions ?? [], ...a.notes[l.src] ?? []];
		return r.length ? r.map((t, r) => e`<button
          type="button"
          class="note"
          part="note"
          title=${t.text}
          aria-label=${s.text("viewerPin", {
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
          @click=${() => s.speak(t.text, "minimal")}
        ></button>`) : t;
	}
	if (o === "stage") {
		let r = s.view, i = l.src;
		return e`${a.minimap && a.zoom > 1 && i ? e`<div
            class="map"
            part="minimap"
            aria-label=${s.text("viewerMap")}
          >
            <img src=${i} alt="" />
            <span
              style=${n({
			width: `${100 / a.zoom}%`,
			height: `${100 / a.zoom}%`,
			left: `${50 - 50 / a.zoom - r.x / a.zoom / (s.hostWidth || 600) * 100}%`,
			top: `${50 - 50 / a.zoom - r.y / a.zoom / 288 * 100}%`
		})}
            ></span>
          </div>` : t}${s.menu ? e`<div
            class="menu"
            part="menu"
            style=${n({
			left: `${s.menu.x}px`,
			top: `${s.menu.y}px`
		})}
            @pointerdown=${(e) => e.stopPropagation()}
            @click=${() => s.setMenu(null)}
          >
            ${[
			"rotate",
			"flip",
			"download",
			"share"
		].map((e) => s.button(e))}
          </div>` : t}`;
	}
	return t;
}
export { a as render };
