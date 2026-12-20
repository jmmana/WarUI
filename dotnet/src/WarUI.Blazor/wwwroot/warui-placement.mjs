// packages/components/dist/components/alert/alert-placement-geometry.js
var e = /* @__PURE__ */ new Map(), t = [
	"position",
	"z-index",
	"inset-block-start",
	"inset-block-end",
	"inset-inline-start",
	"inset-inline-end",
	"inline-size",
	"max-inline-size",
	"margin-inline",
	"translate",
	"padding-block",
	"padding-inline",
	"top",
	"left"
];
function n(e, t) {
	if (t instanceof Element) return t;
	if (!t?.trim()) return null;
	try {
		return e.ownerDocument.querySelector(t);
	} catch {
		return null;
	}
}
function r(e, t, n, r, i = !1) {
	let a = t.left >= n.width, o = r.width - t.right >= n.width, s = {
		top: t.top >= n.height,
		bottom: r.height - t.bottom >= n.height,
		start: i ? o : a,
		end: i ? a : o
	};
	return [
		e,
		{
			top: "bottom",
			bottom: "top",
			start: "end",
			end: "start"
		}[e],
		"bottom",
		"top",
		"end",
		"start"
	].find((e) => s[e]) ?? e;
}
// packages/components/dist/components/alert/alert-placement-controller.js
var i = class {
	host;
	stackName = "";
	isTouched = !1;
	origin;
	hasMoving = !1;
	isListening = !1;
	constructor(e) {
		this.host = e, e.addController(this);
	}
	get isMoving() {
		return this.hasMoving;
	}
	hostDisconnected() {
		this.hasMoving || (this.handleStack(), this.applyListen(!1), this.origin?.remove(), this.origin = void 0);
	}
	handleViewport = () => this.host.requestUpdate();
	applyListen(e) {
		let t = this.host.ownerDocument.defaultView;
		t && e !== this.isListening && (this.isListening = e, t[e ? "addEventListener" : "removeEventListener"]("resize", this.handleViewport));
	}
	get effective() {
		let { placement: e, placementBreakpoints: t } = this.host;
		if (!t) return e;
		let n = this.host.ownerDocument.defaultView?.innerWidth ?? 0, r = Object.keys(t).map(Number).filter((e) => n >= e).sort((e, t) => t - e)[0];
		return r === void 0 ? e : t[r] ?? e;
	}
	hostUpdated() {
		this.applyListen(!!this.host.placementBreakpoints), this.updatePortal(), this.apply();
	}
	updatePortal() {
		let e = this.host;
		if (!e.isConnected) return;
		let t = this.effective === "banner", r = e.portal || t && e.bannerTarget ? n(e, e.portal ? e.portalHost : e.bannerTarget) ?? (e.portal ? e.ownerDocument.body : null) : null;
		this.hasMoving = !0, r && e.parentNode !== r && !e.contains(r) ? (this.origin || (this.origin = e.ownerDocument.createComment("war-alert portal"), e.before(this.origin)), r.append(e)) : !r && this.origin && (this.origin.replaceWith(e), this.origin = void 0), this.hasMoving = !1;
	}
	handleStack() {
		let t = e.get(this.stackName);
		if (t) {
			t.delete(this.host), this.stackName = "";
			for (let e of t) e.requestUpdate();
		}
	}
	getStackedOffset() {
		let t = this.host, n = t.stack ? `${t.stack}:${t.position}` : "";
		if ((n !== this.stackName || !t.open) && (this.handleStack(), n && t.open)) {
			this.stackName = n;
			let r = e.get(n) ?? /* @__PURE__ */ new Set();
			e.set(n, r.add(t));
			for (let e of r) e !== t && e.requestUpdate();
		}
		let r = 0;
		for (let n of e.get(this.stackName) ?? []) {
			if (n === t) break;
			r += (n.getBoundingClientRect().height || t.stackOffset) + t.stackGap;
		}
		return r;
	}
	getCollisionOffset(e) {
		let { avoidCollisions: t, collisionPadding: n, ownerDocument: r } = this.host;
		if (!t) return 0;
		let i;
		try {
			i = [...r.querySelectorAll(t)];
		} catch {
			return 0;
		}
		let a = r.defaultView?.innerHeight ?? 0;
		return i.reduce((t, r) => {
			let i = r.getBoundingClientRect(), o = e === "top" ? i.bottom : a - i.top;
			return (e === "top" ? i.top < a / 2 : i.bottom > a / 2) ? Math.max(t, o + n) : t;
		}, 0);
	}
	apply() {
		let e = this.host, n = this.effective, r = {}, i = `${e.offset}px`, a = this.getStackedOffset(), o = e.position.startsWith("bottom") ? "bottom" : "top", s = o === "top" ? "inset-block-start" : "inset-block-end", c = `${Math.max(e.offset, this.getCollisionOffset(o)) + a}px`;
		if (e.sticky && (r.position = "sticky", r["inset-block-start"] = i), e.fixed && (r.position = "fixed", r[s] = c, r["inset-inline-start"] = i, r["inset-inline-end"] = i), n === "banner" && (r["inline-size"] = "100%"), n === "toast") {
			let t = e.position.split("-")[1];
			r.position = "fixed", r[s] = c, r["max-inline-size"] = `calc(100% - ${e.offset * 2}px)`, r["inline-size"] = "22rem", t === "start" ? r["inset-inline-start"] = i : t === "end" ? r["inset-inline-end"] = i : (r["inset-inline-start"] = "50%", r.translate = e.matches(":dir(rtl)") ? "50%" : "-50%");
		}
		if ((r.position === "fixed" || r.position === "sticky") && (r["z-index"] = "var(--war-z-toast, 1000)"), e.maxWidth ? r["max-inline-size"] = e.maxWidth : e.measure > 0 && (r["max-inline-size"] = `${e.measure}ch`), e.align !== "start" && r["max-inline-size"] && !r.position && (r["margin-inline"] = e.align === "center" ? "auto" : "auto 0"), e.safeArea) {
			let t = `${e.safeAreaPadding}px`;
			r["padding-block"] = `calc(env(safe-area-inset-top, 0px) + ${t}) calc(env(safe-area-inset-bottom, 0px) + ${t})`, r["padding-inline"] = `calc(env(safe-area-inset-left, 0px) + ${t}) calc(env(safe-area-inset-right, 0px) + ${t})`;
		}
		if (n === "contextual" && this.applyContextual(r), e.dataset.placement !== n && this.isTouched && (e.dataset.placement = n), t.filter((e) => r[e] !== void 0).length || this.isTouched) {
			this.isTouched = !0, e.dataset.placement = n;
			for (let n of t) {
				let t = r[n];
				t === void 0 ? e.style.removeProperty(n) : e.style.setProperty(n, t);
			}
		}
	}
	applyContextual(e) {
		let t = this.host, i = n(t, t.anchor), a = t.ownerDocument.defaultView;
		if (!i || !a) return;
		let o = i.getBoundingClientRect(), s = t.getBoundingClientRect(), c = t.matches(":dir(rtl)"), l = r(t.side, o, s, {
			width: a.innerWidth,
			height: a.innerHeight
		}, c);
		t.dataset.side = l;
		let u = l === "start" ? c ? "end" : "start" : l === "end" ? c ? "start" : "end" : l, d = t.offset;
		e.position = "fixed", e["inline-size"] = "max-content", e.top = `${u === "top" ? o.top - s.height - d : u === "bottom" ? o.bottom + d : o.top}px`, e.left = `${u === "start" ? o.left - s.width - d : u === "end" ? o.right + d : o.left}px`;
	}
}, a = /* @__PURE__ */ new WeakMap();
function o(e) {
	let t = a.get(e);
	return t || (t = new i(e), a.set(e, t)), t;
}
export { o as controller };
