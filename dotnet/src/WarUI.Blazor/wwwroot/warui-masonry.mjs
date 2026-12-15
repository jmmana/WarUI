// packages/components/dist/components/data-view/features/masonry.js
function e() {
	let e = this.stripEl();
	if (!e || this.layout !== "masonry") return;
	let t = [...e.querySelectorAll(":scope > [role=\"row\"]")], n = Math.max(1, Math.trunc(Number(this.gridColumns)) || 1), r = (e) => {
		let t = /^([\d.]+)(px|rem|em)?/.exec(e), n = Number(t?.[1] ?? 0);
		return t?.[2] === "rem" || t?.[2] === "em" ? n * 16 : n;
	}, i = r(this.resolveGap(this.rowGap ?? this.gap)), a = r(this.resolveGap(this.columnGap ?? this.gap)), o = (e.clientWidth - a * (n - 1)) / n, s = Array(n).fill(0);
	this.masonryObserver ??= typeof ResizeObserver > "u" ? void 0 : new ResizeObserver(() => this.scheduleMasonry()), this.masonryObserver?.disconnect(), t.forEach((e, t) => {
		e.style.setProperty("width", `${o}px`);
		let r = this.masonryOrder === "sequential" ? t % n : s.indexOf(Math.min(...s));
		e.style.setProperty("transform", `translate(${(this.isRtl() ? -1 : 1) * r * (o + a)}px, ${s[r]}px)`), s[r] = s[r] + e.offsetHeight + i, this.masonryObserver?.observe(e);
	}), e.style.setProperty("height", `${Math.max(0, ...s) - i}px`), this.onLayoutComplete?.({
		columns: n,
		heights: s
	});
}
export { e as packMasonry };
