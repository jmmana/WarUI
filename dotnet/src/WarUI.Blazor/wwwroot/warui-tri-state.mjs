// packages/components/dist/components/checkbox/features/tri-state.js
function e(e) {
	let t = e, n = t.cycleOrder.split(/[ ,]+/).filter((e) => [
		"unchecked",
		"indeterminate",
		"checked"
	].includes(e)), r = n.length ? [...new Set(n)] : [
		"unchecked",
		"indeterminate",
		"checked"
	], i = t.indeterminate ? "indeterminate" : t.checked ? "checked" : "unchecked", a = r[(r.indexOf(i) + 1 + r.length) % r.length] ?? "checked";
	return {
		checked: a === "checked",
		indeterminate: a === "indeterminate"
	};
}
export { e as next };
