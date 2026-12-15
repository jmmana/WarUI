// packages/components/dist/components/collapse/features/persist.js
function e(e, t, n) {
	try {
		e?.localStorage.setItem(t, String(n));
	} catch {}
}
export { e as save };
