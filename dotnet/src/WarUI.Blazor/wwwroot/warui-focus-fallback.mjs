// packages/components/dist/components/button/features/focus-fallback.js
function e(e) {
	let t = e.matches(":focus-within"), n = (e) => {
		t = e.type === "focusin";
	};
	return e.addEventListener("focusin", n), e.addEventListener("focusout", n), {
		updated(n) {
			n.has("disabled") && e.disabled && e.focusFallback && t && (t = !1, e.ownerDocument.getElementById(e.focusFallback)?.focus());
		},
		hostDisconnected() {
			let n = e.ownerDocument, r = t ? e.focusFallback : void 0;
			t = !1, r && queueMicrotask(() => n.getElementById(r)?.focus());
		}
	};
}
export { e as createController };
