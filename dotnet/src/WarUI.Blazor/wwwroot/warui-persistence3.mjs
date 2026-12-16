// packages/components/dist/components/checkbox-group/features/persistence.js
function e(e) {
	let t = e;
	if (t.persistKey && typeof localStorage < "u" && t.value === void 0) try {
		let e = JSON.parse(localStorage.getItem(t.persistKey) ?? "null");
		Array.isArray(e) && (t.internalValue = e, t.selectionTouched = !0);
	} catch {}
}
function t(e) {
	let t = e;
	if (t.persistKey && typeof localStorage < "u") try {
		localStorage.setItem(t.persistKey, JSON.stringify(t.internalValue));
	} catch {}
}
export { e as restore, t as save };
