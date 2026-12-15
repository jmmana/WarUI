import "./warui-war-toggle-button.mjs";
// packages/components/dist/components/toggle-button/features/history.js
function e(e, t, n) {
	let r = e;
	r.trackHistory && (r.history.push({
		pressed: r.pressedState,
		previousPressed: t,
		source: n,
		timestamp: Date.now()
	}), r.history.length > 100 && r.history.shift());
}
export { e as record };
