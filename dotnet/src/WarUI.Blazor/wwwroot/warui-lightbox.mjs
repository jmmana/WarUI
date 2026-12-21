// packages/components/dist/components/carousel/features/lightbox.js
async function e(e, t) {
	await import("./warui-dist.mjs").then((e) => e.lC);
	let n = e, r = n.slides.map((e, t) => {
		let n = e.querySelector("img");
		return {
			src: n?.getAttribute("src") || n?.getAttribute("data-src") || "",
			alt: n?.getAttribute("alt") ?? "",
			title: n?.getAttribute("alt") ?? `${t + 1}`
		};
	});
	if (!n.lightbox) {
		let e = n.ownerDocument.createElement("war-lightbox");
		n.lightboxMode && e.setAttribute("mode", n.lightboxMode), e.addEventListener("war-change", (e) => {
			let t = e.detail;
			n.goTo(t.index, "click");
		}), n.renderRoot.append(e), n.lightbox = e;
	}
	n.lightbox.items = r, n.lightbox.open(t);
}
export { e as openLightbox };
