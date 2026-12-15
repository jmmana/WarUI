// packages/components/dist/components/badge/features/clear.js
function e(e) {
	let t = e;
	t.unbindClear?.(), t.unbindClear = void 0;
	let n = t.clearOn;
	if (n === "none") return;
	let r = e.parentElement ?? e, i;
	if (n === "visible") {
		let t = e.ownerDocument.defaultView?.IntersectionObserver;
		if (!t) return;
		let n = new t((t) => {
			t.some((e) => e.isIntersecting) && e.clear();
		});
		n.observe(e), i = () => n.disconnect();
	} else {
		let t = n === "click" ? "click" : "focusin", a = (t) => {
			t.defaultPrevented || e.clear();
		};
		r.addEventListener(t, a), i = () => r.removeEventListener(t, a);
	}
	let a = () => {
		i(), t.unbindClear = void 0, t.disposables.delete(a);
	};
	t.unbindClear = a, t.disposables.add(a);
}
export { e as bindClear };
