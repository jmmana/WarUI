// ../gemini-lote3/packages/core/dist/grid/element-sync.js
var e = /* @__PURE__ */ new WeakMap(), t = (t, n, r) => {
	let i = e.get(t);
	return i?.get(n) === r && (i.delete(n), !0);
}, n = (t, n, r) => {
	let i = e.get(t) ?? /* @__PURE__ */ new Map();
	e.set(t, i.set(n, r));
}, r = (e, t) => {
	let n = e.getAttribute("sync-group");
	return !n || e.syncOptions?.[t] === !1 ? [] : [...e.getRootNode().querySelectorAll("[sync-group]")].filter((r) => r !== e && r.getAttribute("sync-group") === n && r.syncOptions?.[t] !== !1 && r.api !== void 0);
};
function i(e, i) {
	let a = i.detail;
	if (i.type === "war-selection-change") {
		let i = a.rowIds ?? [];
		if (t(e, "selection", JSON.stringify(i))) return;
		for (let t of r(e, "selection")) {
			let e = t.api, r = i.filter((t) => e.getRowById(t) !== void 0), a = JSON.stringify(r);
			JSON.stringify(e.getState().selection.rowIds) !== a && (n(t, "selection", a), e.setSelection(r));
		}
	} else if (i.type === "war-sort-change") {
		let i = a.sort, o = JSON.stringify(i);
		if (t(e, "sort", o)) return;
		for (let t of r(e, "sort")) {
			let e = t.api;
			if (JSON.stringify(e.getState().query.sort) === o) continue;
			let r = new Set(e.getColumns().map((e) => e.id)), a = i.filter((e) => r.has(e.columnId));
			n(t, "sort", JSON.stringify(a)), e.setSort(a);
		}
	} else if (i.type === "war-filter-change") for (let t of r(e, "filter")) t.filterModel = e.filterModel, t.quickFilter = e.quickFilter;
}
function a(e, t) {
	if (t.classList.contains("wg-grid")) for (let n of r(e, "scroll")) {
		let e = n.querySelector(".wg-grid");
		e && (e.scrollTop !== t.scrollTop && (e.scrollTop = t.scrollTop), e.scrollLeft !== t.scrollLeft && (e.scrollLeft = t.scrollLeft));
	}
}
var o = /* @__PURE__ */ new WeakMap();
function s(e) {
	let t = o.get(e);
	if (!t) {
		let n = e;
		t = [(t) => {
			t.target === e && i(n, t);
		}, (t) => {
			let r = t.target;
			r.parentElement?.parentElement === e && a(n, r);
		}], o.set(e, t);
	}
	for (let n of [
		"selection",
		"sort",
		"filter"
	]) e.addEventListener(`war-${n}-change`, t[0]);
	e.addEventListener("scroll", t[1], !0);
}
export { s as joinElementSync };
