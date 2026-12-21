// packages/components/dist/components/badge/features/aggregate.js
var e = 1e9, t = (e) => e;
function n(e) {
	let n = t(e), r = String(n.aggregate ?? "").trim();
	if (r) try {
		return e.getRootNode().querySelector(r) ?? void 0;
	} catch {
		n.emitWarning(`invalid aggregate selector "${r}" ignored.`);
		return;
	}
}
function r(t, n) {
	let r = 0;
	for (let i of n.querySelectorAll(t.localName)) {
		if (i === t || i.hasAttribute("aggregate")) continue;
		let n = Number(i.getAttribute("value"));
		if (Number.isFinite(n) && n > 0 && (r += Math.round(n)), r >= e) return e;
	}
	return r;
}
function i(e) {
	let i = t(e);
	if (i.unbindAggregate?.(), i.unbindAggregate = void 0, !i.aggregate) return;
	let a = () => {
		let t = n(e);
		i.setValue(t ? r(e, t) : 0, "aggregate");
	};
	a();
	let o = n(e), s = e.ownerDocument.defaultView?.MutationObserver;
	if (!o || !s) return;
	let c = new s(a);
	c.observe(o, {
		subtree: !0,
		childList: !0,
		attributes: !0,
		attributeFilter: ["value", "aggregate"]
	});
	let l = () => {
		c.disconnect(), i.unbindAggregate = void 0, i.disposables.delete(l);
	};
	i.unbindAggregate = l, i.disposables.add(l);
}
export { i as bindAggregate, i as syncAggregate };
