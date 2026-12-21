import { n as e, t } from "./warui-bar-chart-serialize.mjs";
// packages/components/dist/components/chart-kit/features/export.js
var n = [
	"primary",
	"success",
	"warning",
	"danger",
	"info",
	"secondary",
	"surface",
	"on-surface",
	"border"
];
function r(e) {
	let t = e.ownerDocument.defaultView?.getComputedStyle(e);
	return [
		...n.map((e) => `--war-color-${e}`),
		...Array.from({ length: 12 }, (e, t) => `--war-chart-color-${t + 1}`),
		"--war-chart-background",
		"--war-chart-label-color",
		"--war-chart-label-size",
		"--war-chart-track-color",
		"--war-chart-font-size",
		"--war-chart-line-height"
	].map((e) => `${e}: ${t?.getPropertyValue(e).trim() ?? ""};`).join("\n");
}
function i(e) {
	let n = e.renderRoot.querySelector("svg");
	if (!n) throw Error("The chart has nothing to export");
	return t(n, {
		title: e.heading || void 0,
		caption: e.caption || void 0
	});
}
function a(t) {
	let { header: n, rows: r } = t.getTableData();
	return e(n, r);
}
export { r as exportTokens, a as toCSV, i as toSVG };
