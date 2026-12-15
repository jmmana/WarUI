// packages/components/dist/components/dropdown/features/reorder.js
function e(e, t, n) {
	let r = [...e.source], i = r.findIndex((e) => e.id === t), a = r.findIndex((e) => e.id === n);
	i < 0 || a < 0 || i === a || (r.splice(a, 0, ...r.splice(i, 1)), e.items = r, e.loaded_ = void 0, e.fire("reorder", { ids: r.map((e) => e.id) }));
}
function t(e, t) {
	e.dataTransfer?.setData("text/plain", t.id);
}
function n(t, n, r) {
	n.preventDefault(), e(t, n.dataTransfer?.getData("text/plain") ?? "", r.id);
}
function r(t, n, r) {
	if (!t.reorderable || !n.altKey) return;
	let i = t.source, a = i[i.findIndex((e) => e.id === r.id) + (n.key === "ArrowUp" ? -1 : +(n.key === "ArrowDown"))];
	a && a.id !== r.id && (n.preventDefault(), n.stopPropagation(), e(t, r.id, a.id), t.activate_(r.id));
}
export { t as dragStart, n as drop, r as key, e as move };
