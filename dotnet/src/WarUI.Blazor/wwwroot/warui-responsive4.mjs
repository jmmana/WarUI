// packages/components/dist/components/speed-dial/features/responsive.js
function e(e) {
	let t = e.ownerDocument.defaultView?.innerWidth ?? 0, n = e.responsiveDirection?.find((e) => t >= (e.minWidth ?? 0) && t <= (e.maxWidth ?? 1e400));
	n && (e.dialDirection = n.direction);
}
export { e as apply };
