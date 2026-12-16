import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
import { r, t as i } from "./warui-image-tools.mjs";
// packages/components/dist/components/image-comparer/features/tiles.js
var a = /* @__PURE__ */ new WeakMap(), o = (e) => {
	let t = a.get(e);
	return t || (t = new i(64), a.set(e, t)), t;
}, s = (e) => e;
function c(i, a) {
	let c = a === "before" ? "before" : a === "after" ? "after" : null;
	if (!c) return t;
	let l = c === "before" ? i.beforeTiles : i.afterTiles;
	if (!l) return t;
	let u = s(i), d = i.renderRoot?.querySelector(".stage"), f = {
		width: d?.clientWidth || 600,
		height: d?.clientHeight || 375
	}, p = u.view, m = r(l, f, p.zoom, {
		x: p.x,
		y: p.y
	}), h = o(i);
	for (let e of m.tiles) h.set(e.url, e.url);
	let g = c === "after";
	return e`<div
    class="tiles"
    part="tiles-${c}"
    role="img"
    aria-label=${u.name(c)}
    style=${n({
		position: "absolute",
		inset: "0",
		margin: "auto",
		aspectRatio: `${l.width} / ${l.height}`,
		maxInlineSize: "100%",
		maxBlockSize: "100%",
		transform: `translate(${p.x + (g ? i.offsetX : 0)}px, ${p.y + (g ? i.offsetY : 0)}px) scale(${p.zoom * (g ? i.scale : 1)})`
	})}
  >
    ${m.tiles.map((t) => e`<img
          class="tile"
          alt=""
          draggable="false"
          data-level=${t.level}
          src=${t.url}
          style=${n({
		left: `${t.left * 100}%`,
		top: `${t.top * 100}%`,
		width: `${t.w * 100}%`,
		height: `${t.h * 100}%`
	})}
        />`)}
  </div>`;
}
export { c as render };
