// packages/components/dist/components/button/features/text-orientation.js
function e(e) {
	return { updated(t) {
		t.has("textOrientation") && (e.style.textOrientation = e.textOrientation ?? "");
	} };
}
export { e as createController };
