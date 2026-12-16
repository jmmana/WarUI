// packages/components/dist/components/button/features/perf-marks.js
function e(e) {
	e.perfMarks && performance.mark("war-btn:activate");
}
function t(e) {
	return {
		hostConnected() {
			e.perfMarks && performance.mark("war-btn:mount");
		},
		updated() {
			e.perfMarks && performance.mark("war-btn:render");
		}
	};
}
export { t as createController, e as emitActivationMark };
