// packages/components/dist/components/dropdown/dropdown-model.js
var e = (e, t, n) => (n ? e.normalize("NFD").replace(/\p{M}/gu, "") : e).toLocaleLowerCase(t);
function t(t, n, r, i) {
	let a = e(n.trim(), r, i);
	if (!a) return 0;
	let o = e(t.label, r, i);
	return o.startsWith(a) ? 0 : o.includes(a) ? 1 : [...t.keywords ?? [], t.description ?? ""].some((t) => e(t, r, i).includes(a)) ? 2 : -1;
}
function n(e, t, n = {}) {
	let r = t ? {
		mod: "⌘",
		shift: "⇧",
		alt: "⌥",
		ctrl: "⌃"
	} : {
		mod: "Ctrl",
		shift: "Shift",
		alt: "Alt",
		ctrl: "Ctrl"
	};
	return e.split("+").map((e) => n[e.toLowerCase()] ?? r[e.toLowerCase()] ?? (e.length === 1 ? e.toUpperCase() : e)).join(t ? " " : "+");
}
function r(e, t, n) {
	let r = t.toLowerCase().split("+"), i = r.pop(), a = r.includes("mod");
	return e.key.toLowerCase() === i && e.ctrlKey === (r.includes("ctrl") || a && !n) && e.metaKey === (a && n) && e.altKey === r.includes("alt") && e.shiftKey === r.includes("shift");
}
function i(e, t) {
	for (let n of e) {
		if (n.id === t) return n;
		let e = n.children && i(n.children, t);
		if (e) return e;
	}
}
var a = (e) => e.value ?? e.id;
export { a, n as i, r as n, t as r, i as t };
