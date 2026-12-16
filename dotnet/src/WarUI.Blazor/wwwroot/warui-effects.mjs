// packages/components/dist/components/pie-chart/features/effects.js
function e(e, t) {
	t.style.transform = e.tilt ? `perspective(600px) rotateX(${e.tilt}deg)` : "", t.style.filter = e.sliceShadow ? "drop-shadow(var(--war-chart-shadow, 0 4px 6px color-mix(in srgb, var(--war-color-on-surface) 35%, transparent)))" : "";
}
export { e as apply };
