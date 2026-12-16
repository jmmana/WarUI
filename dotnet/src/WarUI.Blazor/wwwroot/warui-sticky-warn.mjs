// packages/components/dist/components/data-view/features/sticky-warn.js
function e(e) {
	let t = e.renderRoot.querySelector("[part=\"header\"]"), n = e.renderRoot.querySelector("[part=\"footer\"]"), r = (t?.offsetHeight ?? 0) + (n?.offsetHeight ?? 0);
	r && e.clientHeight && e.clientHeight < r && console.warn("WarDataView: container is shorter than sticky header plus footer");
}
export { e as warn };
