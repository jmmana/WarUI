import { a as e } from "./warui-features.mjs";
import { t } from "./warui-emit-button-event.mjs";
// packages/components/dist/functions/data/set-clipboard-text.js
async function n(e, t = {}) {
	let n = globalThis.navigator?.clipboard, r = globalThis.ClipboardItem;
	try {
		if (n && t.html !== void 0 && r && n.write) return await n.write([new r({
			"text/plain": new Blob([e], { type: "text/plain" }),
			"text/html": new Blob([t.html], { type: "text/html" })
		})]), !0;
		if (n?.writeText) return await n.writeText(e), !0;
	} catch {}
	let i = t.document ?? globalThis.document;
	if (!i?.body || typeof i.execCommand != "function") return !1;
	let a = i.createElement("textarea");
	a.value = e, a.setAttribute("readonly", ""), a.style.position = "fixed", a.style.opacity = "0", i.body.append(a), a.select();
	try {
		return i.execCommand("copy");
	} catch {
		return !1;
	} finally {
		a.remove();
	}
}
// packages/components/dist/components/button/features/copy-text.js
async function r(e, r) {
	if (await n(r, { document: e.ownerDocument })) t(e, "copy", { text: r });
	else throw t(e, "copyerror", { reason: "denied" }), Error("denied");
}
function i(t) {
	return e(t, "click"), {};
}
export { i as createController, r as handleCopy };
