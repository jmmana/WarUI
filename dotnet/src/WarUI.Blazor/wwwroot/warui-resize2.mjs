import { i as e, n as t, r as n } from "./warui-persistence.mjs";
import { a as r, t as i } from "./warui-lit-html.mjs";
import { r as a } from "./warui-lit.mjs";
// packages/components/dist/components/drawer/features/resize.js
var o = (e) => e, s = a`
  .handle {
    position: absolute;
    touch-action: none;
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 20%,
      transparent
    );
  }
  .handle:hover,
  .handle:focus-visible {
    background: var(--war-color-focus, var(--war-color-on-surface));
  }
  .left .handle,
  .right .handle {
    top: 0;
    bottom: 0;
    width: 8px;
    cursor: ew-resize;
  }
  .top .handle,
  .bottom .handle {
    left: 0;
    right: 0;
    height: 8px;
    cursor: ns-resize;
  }
  .left .handle {
    right: 0;
  }
  .right .handle {
    left: 0;
  }
  .top .handle {
    bottom: 0;
  }
  .bottom .handle {
    top: 0;
  }
  .handle:focus-visible {
    outline: 2px solid var(--war-color-focus, currentColor);
    outline-offset: -2px;
  }
  .handle::after {
    content: '';
    position: absolute;
    inset: 0;
  }
  .left .handle::after,
  .right .handle::after {
    inset-inline: -8px;
  }
  .top .handle::after,
  .bottom .handle::after {
    inset-block: -8px;
  }
  :host([collapsed]) .body,
  :host([collapsed]) header {
    padding-inline: var(--war-space-2, 0.5rem);
    overflow: hidden;
    white-space: nowrap;
  }
`;
function c(e) {
	return Object.keys(e.sizeMap ?? {}).map(Number).filter((e) => e <= window.innerWidth).sort((e, t) => t - e)[0];
}
function l(e) {
	let t = c(e);
	return n("war-drawer", e.persistKey, t === void 0 ? void 0 : String(t));
}
function u(t, n) {
	t.persistKey && e(localStorage, l(t), n);
}
function d(e) {
	let n = o(e);
	n.keyLoaded = l(e);
	let r = t(localStorage, n.keyLoaded);
	n.resized = r && /^\d+px$/.test(r) ? r : "", n.requestUpdate();
}
function f(e, t) {
	let n = o(e), r = n.snaps;
	if (!r.length) return;
	let i = Math.max(0, Math.min(r.length - 1, t));
	n.resized = "";
	let a = i !== e.snapIndex;
	e.snapIndex = i, n.requestUpdate(), a && n.emit("snap-change", {
		index: i,
		size: r[i]
	});
}
function p(e, t) {
	let n = o(e);
	n.resized = `${Math.round(Math.max(48, Math.min(n.room(), t)))}px`, n.requestUpdate(), e.updateComplete.then(() => {
		n.emit("resize", { size: n.resized }), n.requestUpdate();
	});
}
function m(e, t) {
	let n = o(e).snapPixels();
	return n.reduce((e, r, i) => Math.abs(r - t) < Math.abs(n[e] - t) ? i : e, 0);
}
function h(e, t) {
	let n = o(e);
	t.preventDefault();
	let r = t.currentTarget;
	r.setPointerCapture?.(t.pointerId), r.focus(), n.drag = {
		pointer: n.vertical ? t.clientY : t.clientX,
		start: n.pixels(),
		size: n.pixels()
	};
}
function g(e, t) {
	let n = o(e);
	if (!n.drag) return;
	let r = n.vertical ? t.clientY : t.clientX;
	n.drag.size = n.drag.start + (r - n.drag.pointer) * n.growth, p(e, n.drag.size);
}
function _(e) {
	let t = o(e), n = t.drag;
	t.drag = null, n && n.size !== n.start && (n.size < e.collapseThreshold ? (t.resized = "", e.collapsed = !0, t.emit("resize", { size: e.railSize })) : t.snaps.length ? f(e, m(e, n.size)) : u(e, t.resized));
}
function v(e, t) {
	let n = o(e), [r, i] = n.vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"], a = t.key === i ? n.growth : t.key === r ? -n.growth : 0, s = t.key === "Home" ? -1 : +(t.key === "End");
	if (a || s || t.key === "Enter") {
		if (t.preventDefault(), n.snaps.length) s ? f(e, s < 0 ? 0 : n.snaps.length - 1) : a ? f(e, e.snapIndex + a) : f(e, (e.snapIndex + 1) % n.snaps.length);
		else {
			if (t.key === "Enter") return e.resetSize();
			s ? p(e, s < 0 ? 48 : n.room()) : p(e, n.pixels() + a * (t.shiftKey ? 64 : 16)), u(e, n.resized);
		}
	}
}
function y(e, t) {
	let n = o(e), r = e.expandOnHover && (t.type === "pointerenter" || t.type === "focusin");
	r !== n.peeking && (n.peeking = r, n.requestUpdate());
}
function b(e) {
	if (!e.resizable || e.fullscreen || e.collapsed) return i;
	let t = o(e), n = t.snaps, a = n.length ? e.snapIndex : t.pixels();
	return r`<div
    part="handle"
    class="handle"
    role="separator"
    tabindex="0"
    aria-orientation=${t.vertical ? "horizontal" : "vertical"}
    aria-label=${e.resizeLabel || t.i18n.message("drawerResize")}
    aria-valuemin=${n.length ? 0 : 48}
    aria-valuemax=${n.length ? n.length - 1 : t.room()}
    aria-valuenow=${a}
    aria-valuetext=${n.length ? n[e.snapIndex] : `${new Intl.NumberFormat(t.i18n.locale).format(a)} px`}
    @pointerdown=${(t) => h(e, t)}
    @pointermove=${(t) => g(e, t)}
    @pointerup=${() => _(e)}
    @pointercancel=${() => _(e)}
    @keydown=${(t) => v(e, t)}
    @dblclick=${() => e.resetSize()}
  ></div>`;
}
export { c as breakpoint, d as loadSize, y as onPeek, b as render, f as snapTo, l as storageKey, u as store, s as styles };
