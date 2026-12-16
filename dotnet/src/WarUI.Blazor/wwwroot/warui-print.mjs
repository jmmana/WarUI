// packages/components/dist/components/pivot-grid/features/print.js
function e(e, t, n, r) {
	let i = [...e.shadowRoot?.querySelectorAll("tbody tr[data-li]") ?? []], a = 0, o;
	for (let e of i) {
		if (e.hidden = !1, e.style.removeProperty("break-before"), t.maxRows !== void 0 && a >= t.maxRows) {
			e.hidden = !0;
			continue;
		}
		a++;
		let r = n(e);
		t.pageBreakAtGroupLevel !== void 0 && r.length === t.pageBreakAtGroupLevel + 1 && (o !== void 0 && e.style.setProperty("break-before", "page"), o = r.join("/"));
	}
	t.maxRows !== void 0 && i.length > t.maxRows && r({
		shown: t.maxRows,
		total: i.length
	});
}
export { e as paint };
