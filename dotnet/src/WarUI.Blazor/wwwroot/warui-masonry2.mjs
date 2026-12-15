// packages/components/dist/components/grid-system/features/masonry.js
function e(e, t, n) {
	if (!n) {
		for (let e of t) e.removeAttribute("data-masonry");
		return;
	}
	let r = parseFloat(getComputedStyle(e).columnGap) || parseFloat(getComputedStyle(e).rowGap) || 0;
	e.style.gridAutoRows = "1px", e.style.rowGap = "0";
	for (let e of t) {
		if (e.hidden) continue;
		e.setAttribute("data-masonry", ""), e.style.alignSelf = "start";
		let t = e.getBoundingClientRect().height;
		e.style.gridRow = `span ${Math.max(1, Math.ceil(t + r))}`;
	}
}
export { e as pack };
