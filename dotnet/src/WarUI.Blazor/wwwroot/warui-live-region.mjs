import "./warui-lit.mjs";
// packages/components/dist/controllers/live-region.js
var e = /* @__PURE__ */ new WeakMap(), t = [
	["position", "absolute"],
	["inline-size", "1px"],
	["block-size", "1px"],
	["margin", "-1px"],
	["padding", "0"],
	["border", "0"],
	["overflow", "hidden"],
	["clip-path", "inset(50%)"],
	["white-space", "nowrap"]
];
function n(n, r) {
	let i = e.get(n);
	i || (i = /* @__PURE__ */ new Map(), e.set(n, i));
	let a = i.get(r);
	if (!a) {
		let e = n.createElement("div");
		e.setAttribute("data-war-live-region", r), e.setAttribute("role", r === "assertive" ? "alert" : "status"), e.setAttribute("aria-live", r), e.setAttribute("aria-atomic", "true");
		for (let [n, r] of t) e.style.setProperty(n, r);
		n.body.append(e), a = {
			element: e,
			users: 0
		}, i.set(r, a);
	}
	return a.users += 1, a.element;
}
function r(t, n) {
	let r = e.get(t), i = r?.get(n);
	r && i && (--i.users, i.users > 0 || (i.element.remove(), r.delete(n)));
}
var i = class {
	host;
	politeness;
	delay;
	region;
	document;
	timer;
	pending;
	constructor(e, t = {}) {
		this.host = e, this.politeness = t.politeness ?? "polite", this.delay = Math.max(0, t.debounce ?? 150), e.addController(this), e.isConnected && this.hostConnected();
	}
	announce(e) {
		this.region && (this.pending = e, this.timer !== void 0 && clearTimeout(this.timer), this.timer = setTimeout(() => this.flush(), this.delay));
	}
	clear() {
		this.cancel(), this.region && (this.region.textContent = "");
	}
	hostConnected() {
		if (this.region) return;
		let e = this.host.ownerDocument;
		e?.body && (this.document = e, this.region = n(e, this.politeness));
	}
	hostDisconnected() {
		this.cancel(), this.region && this.document && (r(this.document, this.politeness), this.region = void 0, this.document = void 0);
	}
	cancel() {
		this.timer !== void 0 && clearTimeout(this.timer), this.timer = void 0, this.pending = void 0;
	}
	flush() {
		let e = this.region, t = this.pending;
		this.timer = void 0, this.pending = void 0, e && t !== void 0 && (e.textContent === t ? (e.textContent = "", this.timer = setTimeout(() => {
			this.timer = void 0, e.textContent = t;
		}, 0)) : e.textContent = t);
	}
};
export { i as t };
