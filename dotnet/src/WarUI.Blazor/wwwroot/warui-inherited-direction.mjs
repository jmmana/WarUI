// packages/components/dist/base/inherited-direction.js
function e(e) {
	let t = e.parentElement ?? e.getRootNode().host ?? null;
	for (; t;) {
		let e = t.getAttribute("dir")?.trim().toLowerCase();
		if (e === "ltr" || e === "rtl") return e;
		if (e === "auto") return;
		t = t.parentElement ?? t.getRootNode().host ?? null;
	}
}
export { e as t };
