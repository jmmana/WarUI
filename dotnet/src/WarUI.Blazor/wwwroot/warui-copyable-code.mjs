import { n as e } from "./warui-result-page-text.mjs";
import { t } from "./warui-result-page-host.mjs";
// packages/components/dist/components/result-page/features/copyable-code.js
async function n(n) {
	let r = t(n), i = e(r.code) || r.presetConfig?.code || "", a = !1;
	try {
		let e = n.ownerDocument.defaultView?.navigator.clipboard;
		i && e && (await e.writeText(i), a = !0);
	} catch {
		a = !1;
	}
	return r.copied = a, r.emit("code-copy", {
		code: i,
		copied: a
	}), a;
}
export { n as handleCodeCopy };
