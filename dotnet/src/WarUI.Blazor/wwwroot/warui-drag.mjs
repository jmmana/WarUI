// packages/components/dist/components/sankey-diagram/features/drag.js
function e(e, t, n, r) {
	if (!e.draggable || t.button !== 0) return;
	t.stopPropagation();
	let i = e.orientation === "vertical", a = i ? t.clientX : t.clientY, o = (t) => e.moveNode(n, r + ((i ? t.clientX : t.clientY) - a) / e.zoom), s = () => {
		window.removeEventListener("pointermove", o), window.removeEventListener("pointerup", s);
	};
	window.addEventListener("pointermove", o), window.addEventListener("pointerup", s);
}
export { e as start };
