// ../gemini-lote3/packages/core/dist/grid/local-data.js
function e(e) {
	if (e == null) return "";
	if (typeof e == "string") return e;
	if (typeof e == "number" || typeof e == "boolean" || typeof e == "bigint") return String(e);
	if (typeof e == "object") try {
		return JSON.stringify(e) ?? "";
	} catch {
		return "[object]";
	}
	return "";
}
export { e as t };
