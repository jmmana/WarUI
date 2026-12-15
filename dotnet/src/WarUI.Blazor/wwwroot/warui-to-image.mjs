// packages/components/dist/components/avatar/features/to-image.js
async function e(e, t) {
	let n = e.ownerDocument.createElement("canvas");
	n.width = t, n.height = t;
	let r = n.getContext("2d");
	if (!r) throw Error("Canvas rendering is unavailable");
	let i = e.shadowRoot?.querySelector("[part~=\"frame\"]"), a = e.shadowRoot?.querySelector("[part~=\"base\"]"), o = e.ownerDocument.defaultView?.getComputedStyle(a ?? i ?? e);
	e.shape === "circle" ? (r.beginPath(), r.arc(t / 2, t / 2, t / 2, 0, Math.PI * 2), r.clip()) : e.shape === "rounded" && typeof r.roundRect == "function" && (r.beginPath(), r.roundRect(0, 0, t, t, t * .18), r.clip());
	let s = e.shadowRoot?.querySelector("[part~=\"image\"]");
	if (s?.complete && s.naturalWidth > 0) r.drawImage(s, 0, 0, t, t);
	else {
		let n = e.shadowRoot?.querySelector("[part~=\"initials\"]")?.textContent?.trim();
		r.fillStyle = o?.backgroundColor || "Canvas", r.fillRect(0, 0, t, t), n && (r.fillStyle = o?.color || "CanvasText", r.textAlign = "center", r.textBaseline = "middle", r.font = `600 ${Math.round(t * .38)}px sans-serif`, r.fillText(n, t / 2, t / 2));
	}
	return e.ring && (r.beginPath(), r.arc(t / 2, t / 2, t / 2 - 1, 0, Math.PI * 2), r.strokeStyle = o?.borderTopColor || "currentColor", r.lineWidth = Math.max(1, t * .04), r.stroke()), await new Promise((e, t) => {
		try {
			n.toBlob((n) => n ? e(n) : t(/* @__PURE__ */ Error("Avatar image export failed")));
		} catch (e) {
			t(e instanceof Error ? e : /* @__PURE__ */ Error("Avatar image export failed"));
		}
	});
}
export { e as renderImage };
