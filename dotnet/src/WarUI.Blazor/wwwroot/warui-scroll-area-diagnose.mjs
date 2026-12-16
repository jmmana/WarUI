import { n as e } from "./warui-dev-warn.mjs";
// packages/components/dist/components/scroll-area/scroll-area-diagnose.js
function t(t) {
	let n = t.getScrollState();
	t.hasOverflow && !t.label && !t.labelledby && e("war-scroll-area", "a focusable scroll region needs `label` or `labelledby`."), !(t.height !== void 0 || t.maxHeight !== void 0 || t.fill || t.style.height || t.style.blockSize) && t.orientation === "vertical" && !n.overflowY && t.getMetrics().clientHeight > 2e3 && e("war-scroll-area", "no height limit: set `height`, `maxHeight` or `fill`, or it never scrolls."), [
		"vertical",
		"horizontal",
		"both"
	].includes(t.orientation) || e("war-scroll-area", `invalid orientation "${t.orientation}".`);
}
export { t as diagnose };
