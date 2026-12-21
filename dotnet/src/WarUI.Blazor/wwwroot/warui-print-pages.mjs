import { n as e, r as t, t as n } from "./warui-bar-chart-print.mjs";
// packages/components/dist/components/bar-chart/features/print-pages.js
function r(e, t, n, r) {
	let i = e.print ?? {}, [a, o] = e.domainNow, s = Array.isArray(e.driller.data) ? e.driller.data : [], [c, l] = n, u = document.createElement("war-bar-chart");
	for (let t of e.constructor.elementProperties.keys()) {
		let n = e[String(t)];
		n !== void 0 && (u[String(t)] = n);
	}
	return Object.assign(u, {
		data: s.length === t.length ? s.slice(c, l) : t.slice(c, l).map((e) => e.datum),
		zoom: void 0,
		viewport: void 0,
		toolbar: void 0,
		animation: !1,
		print: void 0,
		drilldown: void 0,
		aggregation: void 0,
		valueAxis: {
			...e.valueAxis ?? {},
			min: a,
			max: o,
			nice: !1,
			...i.repeatAxes === !1 && r > 0 ? { hidden: !0 } : {}
		},
		legend: i.repeatLegend === !1 && r > 0 ? !1 : e.legend
	}), u.style.cssText = "position:fixed;left:-99999px;top:0", u;
}
function i(e, t) {
	let r = e.print ?? {};
	return r.paginate ? r.rowsPerPage === void 0 || r.rowsPerPage === "auto" ? n(720, e.direct === "horizontal" ? 24 : 12) : r.rowsPerPage : Math.max(1, t);
}
async function a(n) {
	let a = n.print ?? {}, o = n.exportRows(), s = t(o.length, i(n, o.length)), c = [];
	for (let [t, i] of s.entries()) {
		let l = r(n, o, i, t);
		document.body.append(l), await l.updateComplete, c.push({
			svg: l.toSVG(),
			caption: e(a.pageCaption, t + 1, s.length)
		}), l.remove();
	}
	return c;
}
export { a as getPrintPages };
