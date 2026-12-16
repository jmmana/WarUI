// packages/components/dist/components/split-button/features/persist.js
var e = (e) => {
	try {
		return e.storageType === "session" ? sessionStorage : localStorage;
	} catch {
		return;
	}
};
function t(t) {
	t.promoteOnSelect = !0, t.selectedItemId = e(t)?.getItem(`war-split:${t.persistSelectionKey}`) ?? t.selectedItemId;
}
function n(t) {
	t.persistSelectionKey && e(t)?.setItem(`war-split:${t.persistSelectionKey}`, t.selectedItemId);
}
export { t as restore, n as save };
