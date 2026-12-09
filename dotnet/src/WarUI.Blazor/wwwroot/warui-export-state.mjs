// packages/components/dist/components/collapse/export-state.js
function e(e, t = "json") {
	if (t === "csv") {
		let t = (e) => `"${(typeof e == "string" ? e : JSON.stringify(e ?? "")).replace(/"/g, "\"\"")}"`, n = Object.keys(e);
		return `${n.map(t).join(",")}\n${n.map((n) => t(e[n])).join(",")}`;
	}
	return JSON.stringify(e, null, 2);
}
export { e as exportState };
