import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
import { a as r, d as i, f as a, t as o } from "./warui-image-tools2.mjs";
// packages/components/dist/components/image-viewer/features/tiles.js
var s = /* @__PURE__ */ new WeakMap(), c = /* @__PURE__ */ new WeakMap(), l = (e) => {
	let t = s.get(e);
	return t || (t = new o(96), s.set(e, t)), t;
}, u = (e) => e;
function d(e, t) {
	let n = e.renderRoot?.querySelector(".stage"), o = u(e), s = n?.clientWidth || o.hostWidth || 600, d = n?.clientHeight || 288, f = t.width / t.height, p = Math.min(s, d * f), m = p / f, h = e.zoom, g = {
		x0: Math.max(0, .5 + (-s / 2 - o.view.x) / (h * p)),
		x1: Math.min(1, .5 + (s / 2 - o.view.x) / (h * p)),
		y0: Math.max(0, .5 + (-d / 2 - o.view.y) / (h * m)),
		y1: Math.min(1, .5 + (d / 2 - o.view.y) / (h * m))
	}, _ = r(t, p, h), v = i(t) - 1, y = [...a(t, v, {
		x0: 0,
		y0: 0,
		x1: 1,
		y1: 1
	}), ..._ < v ? a(t, _, g) : []], b = l(e);
	for (let e of y) b.set(e.url, e.url);
	let x = {
		level: _,
		tiles: y.slice(0, 96)
	};
	return c.get(e)?.level === _ ? c.set(e, x) : (c.set(e, x), o.speak(o.text("viewerTileLevel", {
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
