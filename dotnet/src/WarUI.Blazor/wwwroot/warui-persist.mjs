// packages/components/dist/components/accordion/features/persist.js
var e = (e) => e === "session" ? sessionStorage : localStorage;
function t(t, n, r) {
	try {
		e(t).setItem(n, JSON.stringify(r));
	} catch {}
}
function n(t, n) {
	try {
		let r = e(t).getItem(n);
		return r ? JSON.parse(r) : null;
	} catch {
		return null;
	}
}
export { n as load, t as save };
