import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-style-map.mjs";
// packages/components/dist/components/drawer/drawer-swipe.js
var i = 8, a = "input, textarea, select, [data-no-drag], [role=\"slider\"], [role=\"separator\"], [contenteditable]", o = class {
	host;
	gesture = null;
	latest = 0;
	frame = 0;
	constructor(e) {
		this.host = e;
	}
	get vertical() {
		return this.host.edge === "top" || this.host.edge === "bottom";
	}
	get sign() {
		return this.host.edge === "left" || this.host.edge === "top" ? -1 : 1;
	}
	detail(e) {
		let t = this.gesture, n = t.samples, [r, i] = n[n.length - 1] ?? [0, e], [a, o] = n[0] ?? [r, i];
		return {
			pointerType: t.type,
			distance: e,
			progress: Math.max(0, Math.min(1, e / (t.size || 1))),
			velocity: r > a ? (i - o) / (r - a) : 0
		};
	}
	distance(e) {
		let t = this.gesture;
		return (this.vertical ? e.clientY - t.y : e.clientX - t.x) * this.sign;
	}
	down(e) {
		if (this.gesture || e.button > 0) return;
		let t = e.composedPath(), n = t.indexOf(this.host.element), r = !1;
		for (let e of t.slice(0, n < 0 ? t.length : n)) if (e instanceof Element) {
			if (e.localName === this.host.element.localName || e.matches(a)) return;
			e.matches(".grabber, header, [data-drag-handle]") && (r = !0);
		}
		if (this.host.region === "handle" && !r) return;
		let i = this.host.panel();
		if (!i) return;
		let o = i.querySelector(".body");
		this.vertical && !r && o && (this.host.edge === "bottom" ? o.scrollTop : o.scrollHeight - o.clientHeight - o.scrollTop) > 0 || (this.gesture = {
			id: e.pointerId,
			type: e.pointerType || "mouse",
			x: e.clientX,
			y: e.clientY,
			size: this.vertical ? i.offsetHeight : i.offsetWidth,
			claimed: !1,
			samples: []
		});
	}
	move(e) {
		let t = this.gesture;
		if (!t || e.pointerId !== t.id) return;
		let n = this.distance(e);
		if (!t.claimed) {
			let r = Math.abs(e.clientX - t.x), a = Math.abs(e.clientY - t.y);
			if (Math.max(r, a) < i) return;
			if ((this.vertical ? r > a : a > r) || !this.host.report("start", this.detail(n))) {
				this.gesture = null;
				return;
			}
			t.claimed = !0, this.host.panel()?.setPointerCapture?.(e.pointerId);
		}
		for (e.preventDefault(), t.samples.push([e.timeStamp, n]); t.samples.length > 2 && e.timeStamp - t.samples[0][0] > 100;) t.samples.shift();
		this.latest = n, this.frame ||= requestAnimationFrame(() => {
			this.frame = 0, this.gesture && this.paint(this.latest);
		}), this.host.report("move", this.detail(n));
	}
	up(e) {
		let t = this.gesture;
		if (!t || e.pointerId !== t.id) return;
		if (!t.claimed) {
			this.gesture = null;
			return;
		}
		let n = this.detail(this.distance(e)), { threshold: r, flick: i, snapSizes: a } = this.host;
		if (this.clear(), this.gesture = null, this.host.report("end", n), a.length) {
			let e = t.size - n.distance;
			if (e < a[0] * (1 - r)) {
				this.host.close(n);
				return;
			}
			let o = Math.abs(n.velocity), s = n.velocity > 0 ? -1 : 1;
			o > i * 3 ? this.host.snap(s < 0 ? 0 : a.length - 1) : o > i ? this.host.snap(this.host.snapIndex + s) : this.host.snap(a.reduce((t, n, r) => Math.abs(n - e) < Math.abs(a[t] - e) ? r : t, 0));
			return;
		}
		let o = n.velocity > i && n.distance > 0, s = !(n.velocity < -i) && (o || n.progress > r);
		this.host.settle?.(s ? t.size - n.distance : Math.max(n.distance, 0), n.velocity), s && this.host.close(n);
	}
	cancel() {
		let e = this.gesture;
		if (!e) return;
		let t = this.detail(0);
		this.clear(), this.gesture = null, e.claimed && this.host.report("cancel", t);
	}
	paint(e) {
		let t = this.host.panel();
		if (!t) return;
		t.style.transition = "none";
		let n = `${(e < 0 ? -Math.sqrt(-e) * 3 : e) * this.sign}px`;
		t.style.translate = this.vertical ? `0 ${n}` : `${n} 0`;
		let r = this.host.scrim();
		if (r) {
			r.style.transition = "none";
			let t = this.gesture.size || 1;
			r.style.opacity = String(1 - Math.max(0, e) / t);
		}
	}
	clear() {
		cancelAnimationFrame(this.frame), this.frame = 0;
		for (let e of [this.host.panel(), this.host.scrim()]) e?.style.removeProperty("transition"), e?.style.removeProperty("translate"), e?.style.removeProperty("opacity");
	}
}, s = (e) => e, c = /* @__PURE__ */ new WeakMap(), l = e`
  .grabber {
    align-self: center;
    flex: none;
    inline-size: 3rem;
    block-size: 0.375rem;
    margin-block-start: var(--war-space-2, 0.5rem);
    border-radius: 1rem;
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 35%,
      transparent
    );
    cursor: grab;
    touch-action: none;
  }
  .left header,
  .right header {
    touch-action: pan-y;
  }
  .top header,
  .bottom header {
    touch-action: none;
  }
  .left .body,
  .right .body {
    touch-action: pan-y;
  }
  .edge {
    position: fixed;
    z-index: var(--war-drawer-layer, 1000);
    touch-action: none;
  }
  :host([contained]) .edge {
    position: absolute;
  }
  .edge.left,
  .edge.right {
    inset-block: 0;
    inline-size: var(--size);
  }
  .edge.top,
  .edge.bottom {
    inset-inline: 0;
    block-size: var(--size);
  }
  .edge.left {
    left: var(--war-drawer-edge-offset, 0);
  }
  .edge.right {
    right: var(--war-drawer-edge-offset, 0);
  }
  .edge.top {
    top: var(--war-drawer-edge-offset, 0);
  }
  .edge.bottom {
    bottom: var(--war-drawer-edge-offset, 0);
  }
`;
function u(e, t, n) {
	let r = s(e), i = Math.round(Math.min(400, Math.max(80, t / Math.max(Math.abs(n), .2))));
	e.style.setProperty("--war-drawer-duration", `${i}ms`), e.style.setProperty("--war-drawer-exit-duration", `${i}ms`), clearTimeout(r.settleTimer), r.settleTimer = window.setTimeout(() => {
		e.style.removeProperty("--war-drawer-duration"), e.style.removeProperty("--war-drawer-exit-duration");
	}, i + 60), r.emit("settle", {
		duration: i,
		velocity: n
	});
}
function d(e) {
	let t = c.get(e);
	if (t) return t;
	let n = s(e);
	return t = new o({
		element: e,
		get edge() {
			return e.resolvedPlacement;
		},
		get region() {
			return e.dragRegion;
		},
		get threshold() {
			return e.swipeThreshold;
		},
		get flick() {
			return e.velocityThreshold;
		},
		get snapSizes() {
			return n.snapPixels();
		},
		get snapIndex() {
			return e.snapIndex;
		},
		panel: () => n.panelElement(),
		scrim: () => e.renderRoot.querySelector(".scrim"),
		report: (e, t) => n.emit(`swipe-${e}`, t, { cancelable: e === "start" }),
		close: (e) => void n.request(!1, "swipe", "user", { ...e }),
		snap: (t) => e.snapTo(t),
		settle: (t, n) => {
			e.velocitySettle && u(e, t, n);
		}
	}), c.set(e, t), t;
}
function f(e, t) {
	e.swipeToClose && e.mode !== "permanent" && !e.fullscreen && d(e).down(t);
}
function p(e, t) {
	c.get(e)?.move(t);
}
function m(e, t) {
	c.get(e)?.up(t);
}
function h(e) {
	c.get(e)?.cancel();
}
function g(e, t) {
	t.currentTarget.setPointerCapture?.(t.pointerId), s(e).edgeStart = {
		x: t.clientX,
		y: t.clientY
	};
}
function _(e, t) {
	let n = s(e), r = n.edgeStart;
	if (!r) return;
	let i = e.resolvedPlacement, a = t.clientX - r.x, o = t.clientY - r.y, c = {
		left: a,
		right: -a,
		top: o,
		bottom: -o
	}[i], l = Math.abs(n.vertical ? a : o);
	c < 32 || l > c || (n.edgeStart = null, n.request(!0, "swipe", "user", {
		pointerType: t.pointerType,
		distance: c
	}));
}
function v(e) {
	s(e).edgeStart = null;
}
function y(e, i, a) {
	if (i === "grabber") return e.swipeToClose && e.dragRegion === "handle" ? t`<div part="grabber" class="grabber" aria-hidden="true"></div>` : n;
	let o = s(e);
	return !e.edgeSwipe || !a || o.phase !== "closed" ? n : t`<div
    part="edge"
    class="edge ${e.resolvedPlacement}"
    style=${r({ "--size": `${e.edgeSize}px` })}
    aria-hidden="true"
    @pointerdown=${(t) => g(e, t)}
    @pointermove=${(t) => _(e, t)}
    @pointerup=${() => v(e)}
    @pointercancel=${() => v(e)}
  ></div>`;
}
export { h as cancel, f as down, p as move, y as render, l as styles, m as up };
