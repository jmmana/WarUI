import { n as e, r as t, t as n } from "./warui-bar-chart-print.mjs";
// packages/components/dist/components/bar-chart/features/print-pages.js
async function r(r) {
	let i = r.print ?? {}, a = r.exportRows(), o = i.paginate ? i.rowsPerPage === void 0 || i.rowsPerPage === "auto" ? n(720, r.direct === "horizontal" ? 24 : 12) : i.rowsPerPage : Math.max(1, a.length), s = t(a.length, o), [c, l] = r.domainNow, u = Array.isArray(r.driller.data) ? r.driller.data : [], d = [];
	for (let [t, [n, o]] of s.entries()) {
		let f = document.createElement("war-bar-chart");
		for (let e of r.constructor.elementProperties.keys()) {
			let t = r[String(e)];
			t !== void 0 && (f[String(e)] = t);
		}
		Object.assign(f, {
			data: u.length === a.length ? u.slice(n, o) : a.slice(n, o).map((e) => e.datum),
			zoom: void 0,
			viewport: void 0,
			toolbar: void 0,
			animation: !1,
			print: void 0,
			drilldown: void 0,
			aggregation: void 0,
			valueAxis: {
				...r.valueAxis ?? {},
				min: c,
				max: l,
				nice: !1,
				...i.repeatAxes === !1 && t > 0 ? { hidden: !0 } : {}
			},
			legend: i.repeatLegend === !1 && t > 0 ? !1 : r.legend
		}), f.style.cssText = "position:fixed;left:-99999px;top:0", document.body.append(f), await f.updateComplete, d.push({
			svg: f.toSVG(),
			caption: e(i.pageCaption, t + 1, s.length)
		}), f.remove();
	}
	return d;
}
export { r as getPrintPages };
