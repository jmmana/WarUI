import { i as e, s as t } from "./warui-text-box-logic.mjs";
import { f as n, n as r } from "./warui-text-box-extras.mjs";
// packages/components/dist/components/text-box/features/paste.js
function i(r, i) {
	let a = t(i, r.textCase);
	return r.allowedChars && (a = e(a, r.allowedChars)), r.trim === "input" && (a = a.trim()), r.normalizeDigits && (a = n(a)), r.unicodeForm && (a = a.normalize(r.unicodeForm)), a;
}
function a(e, t) {
	if (!e.cleanPaste && !e.pasteTransform) return;
	let n = t.clipboardData?.getData("text/plain") ?? "";
	return e.cleanPaste && (n = r(n, e.multiline)), e.pasteTransform && (n = e.pasteTransform(n)), n;
}
export { i as clean, a as pasted };
