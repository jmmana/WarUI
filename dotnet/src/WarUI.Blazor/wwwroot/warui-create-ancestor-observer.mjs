// packages/components/dist/functions/dom/create-ancestor-observer.js
function e(e, t, n) {
	if (typeof MutationObserver > "u") return () => void 0;
	let r = new MutationObserver(n);
	for (let n = e; n; n = n.parentElement) r.observe(n, {
		attributes: !0,
		attributeFilter: t
	});
	return () => r.disconnect();
}
export { e as t };
