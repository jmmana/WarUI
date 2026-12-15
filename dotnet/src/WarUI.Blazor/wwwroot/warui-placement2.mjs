import { a as e } from "./warui-variants.mjs";
import { _ as t, a as n, c as r, d as i, f as a, g as o, h as s, i as c, l, m as u, o as d, p as f, s as p, t as m, u as h, v as g, y as _ } from "./warui-fab-placement.mjs";
// packages/components/dist/components/fab/fab-placement-controller.js
var v = 6, y = 16, b = 64, x = 8, S = "warui:fab:", C = /^[\w.:-]{1,64}$/, w = [
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight"
], T = /* @__PURE__ */ new Map(), E = class {
	host;
	scrollHidden = !1;
	collapsed = !1;
	effective = {
		position: void 0,
		offset: {
			x: 16,
			y: 16
		},
		size: void 0,
		extended: void 0,
		hidden: !1
	};
	routeHidden = !1;
	embeddedHidden = !1;
	avoid = 0;
	keyboard = 0;
	stack = 0;
	drag;
	ready = !1;
	connected = !1;
	cleanups = [];
	track = {
		last: 0,
		travel: 0
	};
	collapseTimer;
	shownBefore = !0;
	groupName = "";
	restored = !1;
	justDragged = !1;
	start;
	constructor(e) {
		this.host = e, e.addController(this);
	}
	get shown() {
		return !this.scrollHidden && !this.hiddenByRules;
	}
	get hiddenByRules() {
		return this.routeHidden || this.effective.hidden || this.embeddedHidden;
	}
	get view() {
		return this.host.ownerDocument.defaultView;
	}
	hostConnected() {
		this.connected = !0, this.restart();
	}
	hostDisconnected() {
		this.connected = !1, this.stop(), this.leaveGroup();
	}
	update(e) {
		let t = [
			"position",
			"mode",
			"hideOnScroll",
			"collapseOnScroll",
			"scrollTarget",
			"avoid",
			"showIn",
			"route",
			"responsive",
			"movable",
			"safeArea",
			"printHidden"
		], n = !this.ready;
		t.some((t) => e.has(t)) && this.connected ? this.restart() : this.evaluate(), n && (this.ready = !0);
	}
	afterRender() {
		this.restore(), this.restack();
	}
	refresh() {
		this.evaluate();
	}
	stop() {
		for (let e of this.cleanups.splice(0)) e();
		clearTimeout(this.collapseTimer);
	}
	restart() {
		this.stop();
		let e = this.view;
		if (!e) return;
		let t = this.host, n = (e, t, n, r) => {
			e && (e.addEventListener(t, n, r), this.cleanups.push(() => e.removeEventListener(t, n, r)));
		}, r = () => this.evaluate();
		n(e, "resize", () => {
			this.setCollapsed(!1), r();
		}), n(e, "popstate", r), n(e, "hashchange", r), n(e.navigation, "navigatesuccess", r), n(e.visualViewport, "resize", r), n(e.visualViewport, "scroll", r), (t.hideOnScroll || t.collapseOnScroll) && this.watchScroll(n);
		let i = f(t.showIn).some((e) => !e.replace(/^!/, "").startsWith("/"));
		if (this.avoidSelector() || i) {
			n(e, "scroll", r, {
				capture: !0,
				passive: !0
			});
			let i = e.MutationObserver, a = t.ownerDocument.body;
			if (i && a) {
				let e = new i(r);
				e.observe(a, {
					childList: !0,
					subtree: !0,
					attributes: !0,
					attributeFilter: [
						"class",
						"hidden",
						"style"
					]
				}), this.cleanups.push(() => e.disconnect());
			}
		}
		t.movable && (n(t, "pointerdown", this.onPointerDown), n(t, "click", this.onClick, !0), n(t, "keydown", this.onKeydown, !0)), this.evaluate();
	}
	watchScroll(n) {
		let r = this.host, i = this.scroller();
		i && (this.track = {
			last: i.y(),
			travel: 0
		}, n(i.target, "scroll", () => {
			let n = i.y(), a = this.track.last, o = e(r.scrollThreshold, 0, 500, 10), s = t(this.track, n, o);
			r.collapseOnScroll && n !== a && this.scrolling(), r.hideOnScroll && (n <= 0 || s === "up" ? this.setScrollHidden(!1) : s === "down" && i.max() > o && this.setScrollHidden(!0));
		}, { passive: !0 }));
	}
	scroller() {
		let e = this.view, t = this.host.ownerDocument;
		if (!e) return;
		let n = this.host.scrollTarget;
		if (n) {
			let e = null;
			try {
				e = t.querySelector(n);
			} catch {
				e = null;
			}
			if (e) return {
				target: e,
				y: () => e.scrollTop,
				max: () => e.scrollHeight - e.clientHeight
			};
		}
		return {
			target: e,
			y: () => e.scrollY,
			max: () => t.documentElement.scrollHeight - e.innerHeight
		};
	}
	scrolling() {
		this.setCollapsed(!0), clearTimeout(this.collapseTimer), this.collapseTimer = setTimeout(() => this.setCollapsed(!1), e(this.host.collapseDelay, 0, n, 300));
	}
	setCollapsed(e) {
		this.collapsed !== e && (this.collapsed = e, this.host.requestUpdate(), this.apply(), this.host.emitPlacement("collapse-change", { collapsed: e }));
	}
	setScrollHidden(e) {
		this.scrollHidden !== e && (e && this.hasFocus() || (this.scrollHidden = e, this.visibilityChanged("scroll")));
	}
	hasFocus() {
		let e = this.host.ownerDocument.activeElement;
		return !!this.host.shadowRoot?.activeElement || e !== null && this.host.contains(e);
	}
	visibilityChanged(e) {
		this.apply(), this.restackAll();
		let t = this.shown;
		t !== this.shownBefore && (this.shownBefore = t, this.ready && this.host.emitPlacement("visibility-change", {
			visible: t,
			reason: e
		}));
	}
	avoidSelector() {
		let e = (this.host.avoid ?? "").trim();
		return e === "" || e === "none" || e === "false" ? "" : e.split(",").map((e) => e.trim() === "auto" ? m : e.trim()).filter(Boolean).join(", ");
	}
	query(e) {
		let t = /* @__PURE__ */ new Set();
		for (let n of e.split(",")) if (n.trim()) try {
			for (let e of this.host.ownerDocument.querySelectorAll(n)) t.add(e);
		} catch {}
		return [...t];
	}
	evaluate() {
		let e = this.host, t = this.view, n = t?.innerWidth ?? 0, s = JSON.stringify(this.effective);
		this.effective = o({
			position: h(e.position),
			offset: e.offset
		}, a(e.responsive), n);
		let c = {
			embedded: this.embeddedHidden,
			route: this.routeHidden
		}, u = i(e.printHidden);
		this.embeddedHidden = u === "all" && !!t && r(t);
		let d = f(e.showIn), m = e.route ?? t?.location?.pathname ?? "/";
		this.routeHidden = d.length > 0 && !p(d, {
			path: m,
			section: (e) => this.sectionVisible(e)
		});
		let g = this.effective.position !== void 0;
		this.keyboard = g && e.safeArea && t && e.mode !== "anchored" ? l(t, t.visualViewport) : 0, this.avoid = g ? this.computeAvoid() : 0, this.clampDrag(), this.apply(), JSON.stringify(this.effective) !== s && e.requestUpdate(), c.route === this.routeHidden ? c.embedded === this.embeddedHidden ? this.visibilityChanged("responsive") : this.visibilityChanged("embedded") : this.visibilityChanged("route"), this.restackAll();
	}
	sectionVisible(e) {
		let t = this.view?.innerHeight ?? 0;
		return this.query(e).some((e) => {
			let n = e.getBoundingClientRect();
			return n.bottom > 0 && n.top < t;
		});
	}
	computeAvoid() {
		let e = this.avoidSelector(), t = this.effective.position;
		if (!e || !t || !t.startsWith("bottom")) return 0;
		let n = this.host, r = this.view, i = n.mode === "anchored", a = n.offsetParent, o = i && a ? a.getBoundingClientRect().bottom : r.innerHeight, s = n.getBoundingClientRect(), c = this.query(e).filter((e) => !e.contains(n) && !n.contains(e)).map((e) => e.getBoundingClientRect()), l = this.effective.offset.y + this.keyboard, u = d(s, c, o, l, x);
		return u !== this.avoid && this.host.emitPlacement("avoid-change", { inset: u }), u;
	}
	apply() {
		let e = this.host, { position: t, offset: n } = this.effective, r = (t, n) => e.toggleAttribute(t, n), a = (t, n) => {
			n === void 0 ? e.style.removeProperty(t) : e.style.getPropertyValue(t) !== n && e.style.setProperty(t, n);
		};
		t ? e.setAttribute("data-position", t) : e.removeAttribute("data-position"), r("data-anchored", e.mode === "anchored"), r("data-hidden", this.hiddenByRules), r("data-scroll-hidden", this.scrollHidden), r("data-collapsed", this.collapsed), r("data-no-safe-area", !e.safeArea), r("data-embedded", this.embeddedHidden), r("data-print-hidden", i(e.printHidden) !== "none"), r("data-dragged", this.drag !== void 0);
		let o = s(e.zIndex);
		r("data-layer", o !== void 0), a("--war-fab-layer", o === void 0 ? void 0 : String(o)), a("--war-fab-place-x", t ? `${n.x}px` : void 0), a("--war-fab-place-y", t ? `${n.y}px` : void 0), a("--war-fab-avoid", this.avoid ? `${this.avoid}px` : void 0), a("--war-fab-keyboard", this.keyboard ? `${this.keyboard}px` : void 0), a("--war-fab-stack", this.stack ? `${this.stack}px` : void 0), a("--war-fab-drag-x", this.drag ? `${this.drag.x}px` : void 0), a("--war-fab-drag-y", this.drag ? `${this.drag.y}px` : void 0);
	}
	restackAll() {
		this.groupName !== this.currentGroup() && this.leaveGroup(), this.restack();
	}
	currentGroup() {
		return (this.host.group ?? "").trim();
	}
	leaveGroup() {
		let e = T.get(this.groupName);
		e?.delete(this), e?.size === 0 && T.delete(this.groupName);
		let t = e ? [...e] : [];
		this.groupName = "", this.stack = 0;
		for (let e of t) e.restack();
	}
	restack() {
		let t = this.currentGroup();
		if (t !== this.groupName && (this.leaveGroup(), this.groupName = t, t)) {
			let e = T.get(t) ?? /* @__PURE__ */ new Set();
			e.add(this), T.set(t, e);
		}
		if (!t || !this.connected) return;
		let n = this.effective.position, r = [...T.get(t) ?? []].filter((e) => e.effective.position === n && e.shown).sort((e, t) => t.host.priority - e.host.priority || (e.host.compareDocumentPosition(t.host) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)), i = e(this.host.groupGap, 0, 128, 12), a = _(r.map((e) => ({
			priority: e.host.priority,
			height: e.host.getBoundingClientRect().height || e.host.offsetHeight
		})), i);
		for (let e of T.get(t) ?? []) {
			let t = r.indexOf(e), n = t < 0 ? 0 : a[t] ?? 0;
			e.stack !== n && (e.stack = n, e.apply());
		}
	}
	area() {
		let e = this.view, t = this.host.offsetParent;
		if (this.host.mode === "anchored" && t) {
			let e = t.getBoundingClientRect();
			return {
				width: e.width,
				height: e.height,
				left: e.left,
				top: e.top
			};
		}
		return {
			width: e.innerWidth,
			height: e.innerHeight,
			left: 0,
			top: 0
		};
	}
	bounds() {
		let e = this.host.getBoundingClientRect(), t = this.area();
		return {
			area: t,
			own: e,
			free: {
				width: t.width - e.width,
				height: t.height - e.height,
				margin: this.effective.offset
			}
		};
	}
	clampDrag() {
		if (!this.drag || !this.view) return;
		let { free: e } = this.bounds(), t = g(this.drag, e, "none");
		(t.x !== this.drag.x || t.y !== this.drag.y) && (this.drag = t);
	}
	storageKey() {
		let e = this.host.persistKey;
		return typeof e == "string" && C.test(e) ? `${S}${e}` : void 0;
	}
	restore() {
		if (this.restored || !this.host.movable || !this.view) return;
		this.restored = !0;
		let e = this.storageKey();
		if (!e || !this.effective.position) return;
		let t = null;
		try {
			t = this.view.localStorage.getItem(e);
		} catch {
			return;
		}
		let n = u(t);
		if (!n) return;
		let { free: r } = this.bounds(), i = Math.max(0, r.width - 2 * r.margin.x), a = Math.max(0, r.height - 2 * r.margin.y);
		this.drag = {
			x: r.margin.x + n.x * i,
			y: r.margin.y + n.y * a
		}, this.apply();
	}
	persist() {
		let t = this.storageKey();
		if (!t || !this.drag || !this.view) return;
		let { free: n } = this.bounds(), r = Math.max(1, n.width - 2 * n.margin.x), i = Math.max(1, n.height - 2 * n.margin.y), a = {
			x: e((this.drag.x - n.margin.x) / r, 0, 1),
			y: e((this.drag.y - n.margin.y) / i, 0, 1)
		};
		try {
			this.view.localStorage.setItem(t, JSON.stringify(a));
		} catch {}
	}
	reset() {
		this.drag = void 0;
		let e = this.storageKey();
		try {
			e && this.view?.localStorage.removeItem(e);
		} catch {}
		this.apply();
	}
	get canMove() {
		return this.host.movable && !this.host.disabled && this.effective.position !== void 0 && this.view !== null;
	}
	currentPoint() {
		if (this.drag) return this.drag;
		let { own: e, area: t } = this.bounds();
		return {
			x: e.left - t.left,
			y: e.top - t.top
		};
	}
	onPointerDown = (e) => {
		if (!this.canMove || e.button !== void 0 && e.button !== 0) return;
		let t = this.view, n = this.currentPoint();
		this.start = {
			id: e.pointerId,
			px: e.clientX,
			py: e.clientY,
			x: n.x,
			y: n.y,
			moved: !1
		};
		let r = (e) => this.onPointerMove(e), i = (e) => {
			t.removeEventListener("pointermove", r), t.removeEventListener("pointerup", i), t.removeEventListener("pointercancel", i), this.onPointerEnd(e);
		};
		t.addEventListener("pointermove", r), t.addEventListener("pointerup", i), t.addEventListener("pointercancel", i);
	};
	onPointerMove(e) {
		let t = this.start;
		if (!t || e.pointerId !== t.id) return;
		let n = e.clientX - t.px, r = e.clientY - t.py;
		if (!t.moved && Math.hypot(n, r) < v) return;
		t.moved = !0;
		let { free: i } = this.bounds();
		this.drag = g({
			x: t.x + n,
			y: t.y + r
		}, i, "none"), this.apply();
	}
	onPointerEnd(e) {
		let t = this.start;
		this.start = void 0, t && t.moved && e.type !== "pointercancel" && (this.justDragged = !0, setTimeout(() => this.justDragged = !1, 0), this.settle("drag"));
	}
	settle(e) {
		if (!this.drag) return;
		let t = c.includes(this.host.snap) ? this.host.snap : "edge";
		this.drag = g(this.drag, this.bounds().free, t), this.apply(), this.persist(), this.host.emitPlacement("move", {
			x: this.drag.x,
			y: this.drag.y,
			reason: e
		});
	}
	onClick = (e) => {
		this.justDragged && (e.preventDefault(), e.stopImmediatePropagation());
	};
	onKeydown = (e) => {
		if (!this.canMove || !e.altKey || e.ctrlKey || e.metaKey || !w.includes(e.key)) return;
		e.preventDefault(), e.stopImmediatePropagation();
		let t = e.shiftKey ? b : y, n = this.currentPoint(), r = e.key === "ArrowLeft" ? -t : e.key === "ArrowRight" ? t : 0, i = e.key === "ArrowUp" ? -t : e.key === "ArrowDown" ? t : 0;
		this.drag = g({
			x: n.x + r,
			y: n.y + i
		}, this.bounds().free, "none"), this.apply(), this.persist(), this.host.emitPlacement("move", {
			x: this.drag.x,
			y: this.drag.y,
			reason: "keyboard"
		}), this.host.announceMoved();
	};
}, D = (e) => new E(e);
export { D as create };
