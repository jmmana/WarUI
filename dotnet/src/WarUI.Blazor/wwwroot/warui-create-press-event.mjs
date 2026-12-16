// packages/components/dist/functions/events/create-press-event.js
function e(e, t) {
	let n = !1;
	return {
		pointerType: e,
		nativeEvent: t,
		get defaultPrevented() {
			return n;
		},
		preventDefault() {
			n = !0;
		}
	};
}
export { e as t };
