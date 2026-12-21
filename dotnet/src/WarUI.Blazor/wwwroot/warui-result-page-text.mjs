// packages/components/dist/components/result-page/result-page-text.js
var e = (e) => typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" ? String(e) : "";
function t(t) {
	if (typeof t != "object" || !t) return e(t);
	if (t instanceof Error) return t.stack ?? t.message;
	try {
		return JSON.stringify(t, null, 2);
	} catch {
		return "[unserializable]";
	}
}
export { e as n, t };
