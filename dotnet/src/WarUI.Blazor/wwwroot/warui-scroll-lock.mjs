// packages/components/dist/controllers/overlay/scroll-lock.js
var e = /* @__PURE__ */ new WeakMap();
function t(t) {
	let n = t.documentElement.style, r = e.get(t) ?? {
		count: 0,
		value: n.getPropertyValue("overflow"),
		priority: n.getPropertyPriority("overflow")
	};
	return r.count++, e.set(t, r), n.setProperty("overflow", "hidden"), () => {
		--r.count > 0 || (r.value ? n.setProperty("overflow", r.value, r.priority) : n.removeProperty("overflow"), e.delete(t));
	};
}
export { t };
