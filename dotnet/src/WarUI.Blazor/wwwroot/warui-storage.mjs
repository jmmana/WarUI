// packages/components/dist/components/dropdown/features/storage.js
var e = /* @__PURE__ */ new WeakSet();
function t(t, n = !1) {
	if (!(!t.storageKey || !n && e.has(t))) {
		e.add(t);
		try {
			let e = JSON.parse(localStorage.getItem(`war-dropdown:${t.storageKey}`) ?? "null");
			if (!e) return;
			t.value = e.value ?? t.value, t.values = e.values ?? t.values, t.recentIds = e.recent ?? [];
		} catch {}
	}
}
function n(e) {
	if (e.storageKey) try {
		localStorage.setItem(`war-dropdown:${e.storageKey}`, JSON.stringify({
			value: e.value,
			values: e.values,
			recent: e.recentIds
		}));
	} catch {}
}
export { t as restore, n as save };
