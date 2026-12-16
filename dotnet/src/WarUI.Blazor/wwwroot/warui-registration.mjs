// packages/components/dist/base/registration.js
function e(e, t, n = {}) {
	let r = `${n.prefix ?? "war"}-${e}`, i = n.registry ?? globalThis.customElements;
	if (!i) return r;
	let a = i.get(r);
	if (a && a !== t) throw Error(`Custom element ${r} is already registered`);
	return a || i.define(r, t), r;
}
export { e as t };
