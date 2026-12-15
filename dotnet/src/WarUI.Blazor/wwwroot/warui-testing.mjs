// packages/components/dist/features/shared/test-hooks.js
function e(e) {
	if (e.testMode && e.style.setProperty("--war-motion-scale", "0"), e.testId) for (let t of e.renderRoot.querySelectorAll("[part]")) t.setAttribute("data-testid", `${e.testId}-${t.getAttribute("part").split(" ").pop()}`);
}
export { e as apply };
