// packages/components/dist/components/image-viewer/features/actions.js
async function e(e) {
	let t = e.current;
	if (!t || !e.action("share")) return "";
	let n = new URL(t.src, e.ownerDocument.baseURI).href, r = e.ownerDocument.defaultView?.navigator;
	return r?.share ? await r.share({ url: n }).catch(() => {}) : await r?.clipboard?.writeText(n).catch(() => {}), n;
}
async function t(e) {
	let t = e.ownerDocument;
	t.fullscreenElement ? await t.exitFullscreen() : await e.requestFullscreen?.().catch(() => {});
}
export { e as handleShare, t as toggleFullscreen };
