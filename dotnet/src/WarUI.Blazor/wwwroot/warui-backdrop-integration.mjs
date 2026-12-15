import { t as e } from "./warui-rolldown-runtime.mjs";
// packages/components/dist/components/backdrop/backdrop-integration.js
var t = /* @__PURE__ */ e({
	applyInert: () => a,
	backdropService: () => l,
	findFocusTarget: () => r,
	serviceBackdrop: () => c,
	watchRoutes: () => o
}), n = "a[href],button:not([disabled]),input:not([disabled]):not([type=\"hidden\"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex=\"-1\"]),[contenteditable=\"true\"]";
function r(e, t) {
	try {
		return (t?.trim() ? e.querySelector(t) : e.querySelector(n)) ?? void 0;
	} catch {
		return;
	}
}
var i = /* @__PURE__ */ new WeakMap();
function a(e, t) {
	let n = e.ownerDocument, r = [];
	if (t?.trim()) try {
		r = [...n.querySelectorAll(t)];
	} catch {
		r = [];
	}
	else r = [...n.body.children];
	let a = [];
	for (let t of r) t === e || t.contains(e) || e.contains(t) || (i.has(t) || i.set(t, t.hasAttribute("inert")), t.hasAttribute("inert") || (t.setAttribute("inert", ""), a.push(t)));
	return () => {
		for (let e of a) i.get(e) === !1 && e.removeAttribute("inert");
	};
}
function o(e, t) {
	let n = e.defaultView;
	if (!n) return () => void 0;
	let r = n.navigation, i = [
		[n, "popstate"],
		[n, "hashchange"],
		[n, "war-route-change"]
	];
	r && i.push([r, "navigatesuccess"]);
	for (let [e, n] of i) e.addEventListener(n, t);
	return () => {
		for (let [e, n] of i) e.removeEventListener(n, t);
	};
}
var s = /* @__PURE__ */ new WeakMap();
function c(e) {
	let t = s.get(e);
	return t && t.isConnected || (t = e.createElement("war-backdrop"), t.setAttribute("loading", ""), t.setAttribute("layer", "overlay"), e.body.append(t), s.set(e, t)), t;
}
var l = {
	show(e = {}, t = document) {
		let n = c(t);
		e.message !== void 0 && n.setAttribute("message", e.message), e.loading === !1 && n.removeAttribute("loading"), n.beginLoading();
		let r = !1;
		return () => {
			r || (r = !0, n.endLoading());
		};
	},
	count(e = document) {
		return s.get(e)?.pending ?? 0;
	}
};
export { o as a, r as i, l as n, t as r, a as t };
