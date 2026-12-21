import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
import { s as r } from "./warui-features.mjs";
// packages/components/dist/components/image-viewer/features/stage.js
function i(n, r) {
	let i = {
		previous: ["viewerPrevious", () => n.previous()],
		next: ["viewerNext", () => n.next()],
		"zoom-in": ["viewerZoomIn", () => n.zoomBy(1)],
		"zoom-out": ["viewerZoomOut", () => n.zoomBy(-1)],
		fit: ["viewerFit", () => n.reset()],
		actual: ["viewerActual", () => n.fit = "none"],
		rotate: ["viewerRotate", () => n.rotate()],
		flip: ["viewerFlip", () => n.flip()],
		thumbs: ["viewerThumbs", () => n.thumbnails = !n.thumbnails],
		grid: ["viewerGrid", () => n.grid = !n.grid],
		play: [n.playing ? "viewerPause" : "viewerPlay", () => n.playing = !n.playing],
		fullscreen: ["viewerFullscreen", () => n.toggleFullscreen()],
		download: ["viewerDownload", () => n.download()],
		print: ["viewerPrint", () => n.print()],
		share: ["viewerShare", () => n.share()],
		info: ["viewerInfo", () => n.info = !n.info],
		keys: ["viewerKeys", () => n.showKeymap = !n.showKeymap],
		close: ["viewerClose", () => n.open = !1]
	}[r];
	if (!i) return e`<slot name=${`tool-${r}`}></slot>`;
	let a = n.permissions?.[r], o = (n.protect || a === !1) && [
		"download",
		"print",
		"share"
	].includes(r);
	return e`<button
    type="button"
    data-tool=${r}
    ?disabled=${o}
    aria-describedby=${o ? "permission-note" : t}
    @click=${() => void i[1]()}
  >
    ${n.text(i[0])}
  </button>`;
}
function a(t) {
	return e`<div
    class="bar"
    part="toolbar"
    role="toolbar"
    aria-label=${t.label || t.text("viewerLabel")}
  >
    ${t.tools.split(/\s+/).map((e) => i(t, e))}
    <span part="counter"
      >${t.format(t.index + 1)} /
      ${t.format(t.shown.length)}</span
    >
  </div>`;
}
function o(i, a) {
	let o = i.broken[a.src] ? a.fallback : a.src;
	return e`<div
    class="stage"
    part="stage"
    role="group"
    tabindex="0"
    aria-label=${`${i.label || i.text("viewerLabel")}. ${i.text("viewerPosition", {
		index: i.index + 1,
		count: i.shown.length,
		name: a.alt ?? ""
	})}`}
    aria-busy=${!i.ready}
    style=${n({
		background: i.background || void 0,
		aspectRatio: i.ratio || void 0,
		blockSize: i.ratio ? "auto" : void 0
	})}
    @keydown=${i.key}
    @wheel=${(e) => {
		e.preventDefault(), i.zoomBy(e.deltaY < 0 ? 1 : -1);
	}}
    @dblclick=${() => i.zoom > 1 ? i.reset() : i.setView({ zoom: 2 })}
    @pointerdown=${(e) => d(i, e)}
    @pointermove=${(e) => m(i, e)}
    @pointerup=${(e) => i.pointers.delete(e.pointerId)}
    @pointercancel=${(e) => i.pointers.delete(e.pointerId)}
    @contextmenu=${(e) => c(i, e)}
  >
    ${i.ambient && o ? e`<img class="ambient" part="ambient" src=${o} alt="" />` : t}
    ${l(i, a, o)}
    ${s(i, o)}
    ${i.watermark ? e`<span class="mark" part="watermark">${i.watermark}</span>` : t}
    <slot name="overlay"></slot>
    ${r(i, "overlays", ["stage"])}
  </div>`;
}
function s(n, r) {
	return !n.ready && r ? e`<span part="placeholder" role="status"
        >${n.text("kitLoading")}</span
      >` : t;
}
function c(e, t) {
	if (e.protect) return t.preventDefault();
	if (!e.contextMenu) return;
	t.preventDefault();
	let n = t.currentTarget.getBoundingClientRect();
	e.menu = {
		x: t.clientX - n.left,
		y: t.clientY - n.top
	};
}
function l(t, i, a) {
	let o = t.view;
	return e`<div
    class="picture"
    style=${n({
		transform: `translate(${o.x}px, ${o.y}px) scale(${t.zoom}) rotate(${o.rotation}deg) scale(${o.flipX ? -1 : 1}, ${o.flipY ? -1 : 1})`,
		transition: t.motion === "reduce" || t.pointers.size ? "none" : "transform 0.2s ease-out"
	})}
  >
    ${t.tiles ? r(t, "tiles", []) : a ? u(t, i, a) : e`<p role="alert" part="broken">
              <slot name="broken">${t.text("viewerBroken")}</slot>
            </p>`}
    ${r(t, "overlays", ["notes"])}
    ${r(t, "inspector", ["grid"])}
  </div>`;
}
function u(r, i, a) {
	return e`<img
    part="image"
    src=${a}
    srcset=${i.srcset ?? t}
    sizes=${i.srcset ? "(min-width: 40rem) 40rem, 100vw" : t}
    alt=${i.alt ?? ""}
    draggable="false"
    style=${n({
		objectFit: r.fit,
		imageRendering: r.rendering,
		imageOrientation: r.respectOrientation ? "from-image" : "none",
		filter: r.adjust || void 0
	})}
    @load=${() => r.ready = !0}
    @error=${() => {
		r.broken = {
			...r.broken,
			[i.src]: !0
		}, r.send("error", { message: i.src });
	}}
  />`;
}
function d(e, t) {
	if (e.annotating) {
		let n = t.currentTarget.getBoundingClientRect();
		e.addNote({
			x: (t.clientX - n.left) / (n.width || 1),
			y: (t.clientY - n.top) / (n.height || 1),
			text: String(Object.values(e.notes).flat().length + 1)
		});
	} else e.pointers.set(t.pointerId, [t.clientX, t.clientY]), t.currentTarget.setPointerCapture?.(t.pointerId);
}
function f(e, t) {
	let n = e.pointers.get(t.pointerId);
	if (!n) return;
	let r = [t.clientX, t.clientY], i = [...e.pointers].find(([e]) => e !== t.pointerId)?.[1];
	if (i) {
		let t = Math.hypot(n[0] - i[0], n[1] - i[1]), a = Math.hypot(r[0] - i[0], r[1] - i[1]);
		t && e.setView({ zoom: e.zoom * (a / t) });
	} else if (e.zoom > 1) e.setView({
		x: e.view.x + r[0] - n[0],
		y: e.view.y + r[1] - n[1]
	});
	else if (Math.abs(r[0] - n[0]) > 60) {
		e.pointers.clear(), e.go(e.index + (r[0] < n[0] ? 1 : -1));
		return;
	} else return;
	e.pointers.set(t.pointerId, r);
}
function p(e, t) {
	if (!e.inspector) return;
	let n = e.renderRoot.querySelector(".picture > img");
	if (!n?.naturalWidth) return;
	let r = n.getBoundingClientRect(), i = Math.min(r.width / n.naturalWidth, r.height / n.naturalHeight), a = n.naturalWidth * i, o = n.naturalHeight * i, s = (t.clientX - r.left - (r.width - a) / 2) / i, c = (t.clientY - r.top - (r.height - o) / 2) / i;
	e.pixel = s < 0 || c < 0 || s >= n.naturalWidth || c >= n.naturalHeight ? null : e.readPixel(s, c) ?? {
		x: Math.floor(s),
		y: Math.floor(c),
		hex: "",
		css: ""
	};
}
function m(e, t) {
	f(e, t), p(e, t);
}
function h(e, t, n) {
	return t === "bar" ? a(e) : o(e, n);
}
export { h as render, i as renderButton };
