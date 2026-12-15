// packages/components/dist/components/checkbox-group/features/reorder.js
function e(e, t, n) {
	let r = e, i = [...r.mappedOptions()];
	if (t < 0 || n < 0 || t >= i.length || n >= i.length || t === n) return;
	let [a] = i.splice(t, 1);
	a && (i.splice(n, 0, a), r.options = i, r.normalizeCache = void 0, r.emit("checkbox-group-reorder", {
		options: i,
		moved: a.value,
		from: t,
		to: n
	}), r.requestUpdate());
}
function t(t, n, r) {
	return !n.altKey || !["ArrowUp", "ArrowDown"].includes(n.key) ? !1 : (n.preventDefault(), e(t, r, r + (n.key === "ArrowUp" ? -1 : 1)), !0);
}
export { t as altKey, e as reorder };
