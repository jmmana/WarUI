// packages/components/dist/components/split-button/features/announce.js
function e(e, t) {
	e.announceChanges && t !== void 0 && (e.spoken = e.announceTemplate.replace("{label}", e.selectedItem?.label ?? e.selectedItemId));
}
export { e as selected };
