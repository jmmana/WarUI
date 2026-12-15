// packages/components/dist/components/split-button/features/actions.js
function e(e, t) {
	return e.visibleWhen?.(t, e.context) !== !1;
}
async function t(e, t) {
	return t.confirmMessage && !await (e.confirmAction ? e.confirmAction(t.confirmMessage, t) : e.ownerDocument.defaultView?.confirm(t.confirmMessage) ?? !1) ? !1 : !e.onBeforeSelect || await e.onBeforeSelect(t);
}
function n(e, t) {
	e.promoteOnSelect && t.type !== "checkbox" && t.type !== "radio" && (e.selectedItemId = t.id);
}
export { t as allow, n as promote, e as visible };
