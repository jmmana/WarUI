// packages/components/dist/components/button/features/control-ref.js
function e(e, t) {
	let n = e.controlRef;
	typeof n == "function" ? n(t) : n && (n.current = t);
}
function t(t) {
	return {
		updated: () => e(t, t.control),
		hostDisconnected: () => e(t, null)
	};
}
export { e as applyControlRef, t as createController };
