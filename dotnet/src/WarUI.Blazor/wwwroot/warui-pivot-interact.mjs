// packages/components/dist/components/pivot-grid/pivot-interact.js
var e = (e) => typeof e == "number" && Number.isFinite(e) ? e : void 0, t = (e) => ({
	r1: Math.min(e.r1, e.r2),
	r2: Math.max(e.r1, e.r2),
	c1: Math.min(e.c1, e.c2),
	c2: Math.max(e.c1, e.c2)
});
function n(e) {
	return /[\t\n\r"]/.test(e) ? `"${e.replace(/"/g, "\"\"")}"` : e;
}
function r(e) {
	return e.map((e) => e.map(n).join("	")).join("\n");
}
var i = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function a(e) {
	return `<table>${e.map((e) => `<tr>${e.map((e) => `<td>${i(e)}</td>`).join("")}</tr>`).join("")}</table>`;
}
function o(t, n) {
	let r = t.map(e).filter((e) => e !== void 0), i = {};
	for (let e of n) if (e === "count") i.count = r.length;
	else if (r.length) e === "sum" ? i.sum = r.reduce((e, t) => e + t, 0) : e === "avg" ? i.avg = r.reduce((e, t) => e + t, 0) / r.length : e === "min" ? i.min = Math.min(...r) : e === "max" && (i.max = Math.max(...r));
	else continue;
	return i;
}
function s(e) {
	let t = (e, t) => ({
		id: e,
		label: t
	});
	switch (e.area) {
		case "data":
		case "total": return [t("copy", "Copy"), t("drill-through", "Show details")];
		case "rowHeader":
		case "columnHeader": return [
			t("expand", "Expand"),
			t("collapse", "Collapse"),
			t("expand-all", "Expand all"),
			t("collapse-all", "Collapse all"),
			t("select", "Select members")
		];
		default: return [t("expand-all", "Expand all"), t("collapse-all", "Collapse all")];
	}
}
export { r as a, a as i, t as n, o as r, s as t };
