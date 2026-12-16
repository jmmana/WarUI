import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
import { d as r, i, t as a, u as o } from "./warui-image-tools.mjs";
// packages/components/dist/components/image-viewer/features/tiles.js
var s = /* @__PURE__ */ new WeakMap(), c = /* @__PURE__ */ new WeakMap(), l = (e) => {
	let t = s.get(e);
	return t || (t = new a(96), s.set(e, t)), t;
}, u = (e) => e;
function d(e, t) {
	let n = e.renderRoot?.querySelector(".stage"), a = u(e), s = n?.clientWidth || a.hostWidth || 600, d = n?.clientHeight || 288, f = t.width / t.height, p = Math.min(s, d * f), m = p / f, h = e.zoom, g = {
		x0: Math.max(0, .5 + (-s / 2 - a.view.x) / (h * p)),
		x1: Math.min(1, .5 + (s / 2 - a.view.x) / (h * p)),
		y0: Math.max(0, .5 + (-d / 2 - a.view.y) / (h * m)),
		y1: Math.min(1, .5 + (d / 2 - a.view.y) / (h * m))
	}, _ = i(t, p, h), v = o(t) - 1, y = [...r(t, v, {
		x0: 0,
		y0: 0,
		x1: 1,
		y1: 1
	}), ..._ < v ? r(t, _, g) : []], b = l(e);
	for (let e of y) b.set(e.url, e.url);
	let x = {
		level: _,
		tiles: y.slice(0, 96)
	};
	return c.get(e)?.level === _ ? c.set(e, x) : (c.set(e, x), a.speak(a.text("viewerTileLevel", {
		zoom: h.toFixed(1),
		level: v - _ + 1
	}), "minimal")), x;
}
function f(r) {
	let i = r.tiles;
	if (!i) return t;
	let a = u(r), o = d(r, i);
	return e`<div
    class="tiles"
    part="tiles"
    role="img"
    aria-label=${a.current?.alt ?? r.label ?? ""}
    style=${n({
		aspectRatio: `${i.width} / ${i.height}`,
		position: "relative",
		inlineSize: "100%",
		maxBlockSize: "100%",
		margin: "auto"
	})}
  >
    ${o.tiles.map((t) => e`<img
          data-level=${t.level}
          alt=""
          draggable="false"
          src=${t.url}
          style=${n({
		position: "absolute",
		left: `${t.left * 100}%`,
		top: `${t.top * 100}%`,
		width: `${t.w * 100}%`,
		height: `${t.h * 100}%`,
		imageRendering: r.rendering
	})}
        />`)}
  </div>`;
}
export { f as render };
