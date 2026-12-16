// packages/components/dist/components/button/features/propagation.js
var e = [
	"pointerdown",
	"pointerup",
	"click",
	"keydown",
	"keyup"
];
function t(t) {
	let n = (e) => {
		t.propagation === "stop" && e.stopPropagation();
	};
	return {
		hostConnected() {
			for (let r of e) t.addEventListener(r, n);
		},
		hostDisconnected() {
			for (let r of e) t.removeEventListener(r, n);
		}
	};
}
export { t as createController };
