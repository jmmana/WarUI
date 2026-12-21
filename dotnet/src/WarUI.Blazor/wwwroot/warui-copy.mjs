// packages/components/dist/components/anchor/features/copy.js
async function e(e, t) {
	try {
		return await navigator.clipboard.writeText(e.hrefOf(t)), e.note = e.getText("copied"), e.applyInteraction("copy", t), !0;
	} catch (n) {
		return e.emitValue("error", {
			id: t,
			error: String(n)
		}), !1;
	}
}
export { e as handleLinkCopy };
