import { a as e } from "./warui-variants.mjs";
import { a as t, c as n, i as r, l as i, s as a, t as o, u as s } from "./warui-fab-placement-rules.mjs";
// packages/components/dist/components/fab/fab-placement-visibility.js
function c(e, t, n) {
	let r = t - e.last;
	if (e.last = t, r === 0 || (Math.sign(r) !== Math.sign(e.travel) && (e.travel = 0), e.travel += r, Math.abs(e.travel) < n)) return;
	let i = e.travel > 0 ? "down" : "up";
	return e.travel = 0, i;
}
function l(e) {
	return (Array.isArray(e) ? e : typeof e == "string" ? e.split(/[\s,]+/) : []).filter((e) => typeof e == "string").map((e) => e.trim()).filter((e) => e !== "" && e.length <= 200).slice(0, 50);
}
function u(e, t) {
	if (e.length > 200 || t.length > 2e3) return !1;
	let n = (e) => e.split("/").filter(Boolean), r = n(e), i = n(t.split(/[?#]/)[0] ?? ""), a = /* @__PURE__ */ new Map(), o = (e, t) => {
		let n = e * (i.length + 1) + t, s = a.get(n);
		if (s !== void 0) return s;
		let c, l = r[e];
		return c = l === void 0 ? t === i.length : l === "**" ? o(e + 1, t) || t < i.length && o(e, t + 1) : t >= i.length ? !1 : l === "*" || l.startsWith(":") || l === i[t] ? o(e + 1, t + 1) : !1, a.set(n, c), c;
	};
	return o(0, 0);
}
function d(e, t) {
	let n = (e) => e.startsWith("/") ? u(e, t.path) : t.section(e), r = e.filter((e) => !e.startsWith("!"));
	return e.filter((e) => e.startsWith("!") && e.length > 1).map((e) => e.slice(1)).some(n) ? !1 : r.length === 0 || r.some(n);
}
function f(e) {
	if (typeof e != "string") return "all";
	let t = e.trim().toLowerCase();
	return t === "false" || t === "none" ? "none" : t === "print" ? "print" : "all";
}
function p(e) {
	try {
		return e.self !== e.top;
	} catch {
		return !0;
	}
}
// packages/components/dist/components/fab/fab-placement-geometry.js
function m(e, t) {
	if (!t || t.scale > 1.01) return 0;
	let n = e.innerHeight - t.height - t.offsetTop;
	return Number.isFinite(n) && n >= 100 ? Math.round(n) : 0;
}
function h(e, t, n, r, i) {
	let a = 0;
	for (let o of t) {
		let t = o.right <= o.left && o.bottom <= o.top, s = o.left < e.right && o.right > e.left, c = o.bottom > n - r - (e.bottom - e.top);
		t || !s || !c || o.top >= n || (a = Math.max(a, n - o.top + i - r));
	}
	return Math.max(0, Math.round(a));
}
function g(e, t) {
	let n = [], r = 0;
	for (let i of e) n.push(r), r += i.height + t;
	return n;
}
function _(t, n, r) {
	let i = Math.max(n.margin.x, n.width - n.margin.x), a = Math.max(n.margin.y, n.height - n.margin.y), o = e(t.x, n.margin.x, i), s = e(t.y, n.margin.y, a);
	if (r === "none") return {
		x: o,
		y: s
	};
	let c = o - n.margin.x < i - o ? n.margin.x : i;
	return r === "edge" ? {
		x: c,
		y: s
	} : {
		x: c,
		y: s - n.margin.y < a - s ? n.margin.y : a
	};
}
function v(e) {
	if (typeof e == "string") try {
		let { x: t, y: n } = JSON.parse(e);
		if (typeof t == "number" && typeof n == "number" && t >= 0 && t <= 1 && n >= 0 && n <= 1) return {
			x: t,
			y: n
		};
	} catch {}
}
function y(t) {
	let n = typeof t == "string" ? Number(t) : t;
	if (typeof n == "number" && Number.isFinite(n)) return Math.round(e(n, 0, a));
}
// packages/components/dist/components/fab/fab-placement-base-state.js
var b = "warui:fab:", x = /^[\w.:-]{1,64}$/, S = [
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight"
], C = /* @__PURE__ */ new Map(), w = class {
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
}, T = class extends w {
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
		}), n(e, "popstate", r), n(e, "hashchange", r), n(e.navigation, "navigatesuccess", r), n(e.visualViewport, "resize", r), n(e.visualViewport, "scroll", r), (t.hideOnScroll || t.collapseOnScroll) && this.watchScroll(n), this.syncAvoidanceObservers(t, n, e, r), this.evaluate();
	}
	syncAvoidanceObservers(e, t, n, r) {
		let i = l(e.showIn).some((e) => !e.replace(/^!/, "").startsWith("/"));
		if (this.avoidSelector() || i) {
			t(n, "scroll", r, {
				capture: !0,
				passive: !0
			});
			let i = n.MutationObserver, a = e.ownerDocument.body;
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
		e.movable && (t(e, "pointerdown", this.onPointerDown), t(e, "click", this.onClick, !0), t(e, "keydown", this.onKeydown, !0));
	}
	watchScroll(t) {
		let n = this.host, r = this.scroller();
		r && (this.track = {
			last: r.y(),
			travel: 0
		}, t(r.target, "scroll", () => {
			let t = r.y(), i = this.track.last, a = e(n.scrollThreshold, 0, 500, 10), o = c(this.track, t, a);
			n.collapseOnScroll && t !== i && this.scrolling(), n.hideOnScroll && (t <= 0 || o === "up" ? this.setScrollHidden(!1) : o === "down" && r.max() > a && this.setScrollHidden(!0));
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
		this.setCollapsed(!0), clearTimeout(this.collapseTimer), this.collapseTimer = setTimeout(() => this.setCollapsed(!1), e(this.host.collapseDelay, 0, t, 300));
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
}, E = class extends T {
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
		return e === "" || e === "none" || e === "false" ? "" : e.split(",").map((e) => e.trim() === "auto" ? o : e.trim()).filter(Boolean).join(", ");
	}
	query(e) {
		let t = /* @__PURE__ */ new Set();
		for (let n of e.split(",")) if (n.trim()) try {
			for (let e of this.host.ownerDocument.querySelectorAll(n)) t.add(e);
		} catch {}
		return [...t];
	}
	evaluate() {
		let e = this.host, t = this.view, r = t?.innerWidth ?? 0, a = JSON.stringify(this.effective);
		this.effective = s({
			position: n(e.position),
			offset: e.offset
		}, i(e.responsive), r);
		let o = {
			embedded: this.embeddedHidden,
			route: this.routeHidden
		}, c = f(e.printHidden);
		this.embeddedHidden = c === "all" && !!t && p(t);
		let u = l(e.showIn), h = e.route ?? t?.location?.pathname ?? "/";
		this.routeHidden = u.length > 0 && !d(u, {
			path: h,
			section: (e) => this.sectionVisible(e)
		});
		let g = this.effective.position !== void 0;
		this.keyboard = g && e.safeArea && t && e.mode !== "anchored" ? m(t, t.visualViewport) : 0, this.avoid = g ? this.computeAvoid() : 0, this.clampDrag(), this.apply(), JSON.stringify(this.effective) !== a && e.requestUpdate(), o.route === this.routeHidden ? o.embedded === this.embeddedHidden ? this.visibilityChanged("responsive") : this.visibilityChanged("embedded") : this.visibilityChanged("route"), this.restackAll();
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
		let n = this.host, r = this.view, i = n.mode === "anchored", a = n.offsetParent, o = i && a ? a.getBoundingClientRect().bottom : r.innerHeight, s = h(n.getBoundingClientRect(), this.query(e).filter((e) => !e.contains(n) && !n.contains(e)).map((e) => e.getBoundingClientRect()), o, this.effective.offset.y + this.keyboard, 8);
		return s !== this.avoid && this.host.emitPlacement("avoid-change", { inset: s }), s;
	}
	apply() {
		let e = this.host, { position: t, offset: n } = this.effective, r = (t, n) => e.toggleAttribute(t, n), i = (t, n) => {
			n === void 0 ? e.style.removeProperty(t) : e.style.getPropertyValue(t) !== n && e.style.setProperty(t, n);
		};
		t ? e.setAttribute("data-position", t) : e.removeAttribute("data-position"), r("data-anchored", e.mode === "anchored"), r("data-hidden", this.hiddenByRules), r("data-scroll-hidden", this.scrollHidden), r("data-collapsed", this.collapsed), r("data-no-safe-area", !e.safeArea), r("data-embedded", this.embeddedHidden), r("data-print-hidden", f(e.printHidden) !== "none"), r("data-dragged", this.drag !== void 0);
		let a = y(e.zIndex);
		r("data-layer", a !== void 0), i("--war-fab-layer", a === void 0 ? void 0 : String(a)), i("--war-fab-place-x", t ? `${n.x}px` : void 0), i("--war-fab-place-y", t ? `${n.y}px` : void 0), i("--war-fab-avoid", this.avoid ? `${this.avoid}px` : void 0), i("--war-fab-keyboard", this.keyboard ? `${this.keyboard}px` : void 0), i("--war-fab-stack", this.stack ? `${this.stack}px` : void 0), i("--war-fab-drag-x", this.drag ? `${this.drag.x}px` : void 0), i("--war-fab-drag-y", this.drag ? `${this.drag.y}px` : void 0);
	}
}, D = class extends E {
	restackAll() {
		this.groupName !== this.currentGroup() && this.leaveGroup(), this.restack();
	}
	currentGroup() {
		return (this.host.group ?? "").trim();
	}
	leaveGroup() {
		let e = C.get(this.groupName);
		e?.delete(this), e?.size === 0 && C.delete(this.groupName);
		let t = e ? [...e] : [];
		this.groupName = "", this.stack = 0;
		for (let e of t) e.restack();
	}
	restack() {
		let t = this.currentGroup();
		if (t !== this.groupName && (this.leaveGroup(), this.groupName = t, t)) {
			let e = C.get(t) ?? /* @__PURE__ */ new Set();
			e.add(this), C.set(t, e);
		}
		if (!t || !this.connected) return;
		let n = this.effective.position, r = [...C.get(t) ?? []].filter((e) => e.effective.position === n && e.shown).sort((e, t) => t.host.priority - e.host.priority || (e.host.compareDocumentPosition(t.host) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)), i = e(this.host.groupGap, 0, 128, 12), a = g(r.map((e) => ({
			priority: e.host.priority,
			height: e.host.getBoundingClientRect().height || e.host.offsetHeight
		})), i);
		for (let e of C.get(t) ?? []) {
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
		let { free: e } = this.bounds(), t = _(this.drag, e, "none");
		(t.x !== this.drag.x || t.y !== this.drag.y) && (this.drag = t);
	}
	storageKey() {
		let e = this.host.persistKey;
		return typeof e == "string" && x.test(e) ? `${b}${e}` : void 0;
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
		let n = v(t);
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
}, O = class extends D {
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
		if (!t.moved && Math.hypot(n, r) < 6) return;
		t.moved = !0;
		let { free: i } = this.bounds();
		this.drag = _({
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
		let t = r.includes(this.host.snap) ? this.host.snap : "edge";
		this.drag = _(this.drag, this.bounds().free, t), this.apply(), this.persist(), this.host.emitPlacement("move", {
			x: this.drag.x,
			y: this.drag.y,
			reason: e
		});
	}
	onClick = (e) => {
		this.justDragged && (e.preventDefault(), e.stopImmediatePropagation());
	};
	onKeydown = (e) => {
		if (!this.canMove || !e.altKey || e.ctrlKey || e.metaKey || !S.includes(e.key)) return;
		e.preventDefault(), e.stopImmediatePropagation();
		let t = e.shiftKey ? 64 : 16, n = this.currentPoint(), r = e.key === "ArrowLeft" ? -t : e.key === "ArrowRight" ? t : 0, i = e.key === "ArrowUp" ? -t : e.key === "ArrowDown" ? t : 0;
		this.drag = _({
			x: n.x + r,
			y: n.y + i
		}, this.bounds().free, "none"), this.apply(), this.persist(), this.host.emitPlacement("move", {
			x: this.drag.x,
			y: this.drag.y,
			reason: "keyboard"
		}), this.host.announceMoved();
	};
}, k = (e) => new O(e);
export { k as create };
