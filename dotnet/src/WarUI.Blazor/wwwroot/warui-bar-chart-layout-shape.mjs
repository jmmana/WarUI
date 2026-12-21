// packages/components/dist/components/bar-chart/bar-chart-layout-shape.js
function e(e, t) {
	return typeof t == "function" ? t(e) : String(t).split(".").reduce((e, t) => e?.[t], e);
}
export { e as t };
