// packages/components/dist/components/bar-chart/bar-chart-i18n.js
var e = {
	all: "All",
	back: "Back",
	breadcrumb: "Drill path",
	drilled: {
		one: "Showing {name}, {count} item",
		other: "Showing {name}, {count} items"
	},
	drilledUp: "Back to {name}",
	loading: "Loading",
	loadError: "Could not load.",
	retry: "Retry",
	scrollbar: "Visible categories",
	zoomHint: "Hold Control and scroll to zoom",
	zoomIn: "Zoom in",
	zoomOut: "Zoom out",
	reset: "Reset zoom",
	previous: "Previous view",
	next: "Next view",
	showTable: "Show data table",
	hideTable: "Hide data table",
	png: "PNG",
	svg: "SVG",
	csv: "CSV",
	json: "JSON",
	copy: "Copy image",
	"copy-data": "Copy data",
	print: "Print",
	share: "Share",
	exported: "Exported",
	exportFailed: "Export failed",
	category: "Category",
	pdf: "PDF",
	trendUp: "The values rise over the period.",
	trendDown: "The values fall over the period.",
	trendFlat: "The values stay level over the period.",
	total: "Total",
	stacked: "Stacked",
	grouped: "Grouped",
	vertical: "vertical",
	horizontal: "horizontal",
	chartSummary: "{kind} {direction} bar chart. {categories} categories. Series: {series}. Highest {highest}. Lowest {lowest}.",
	barDescription: "{category}, {series}: {value}"
}, t = {
	all: "Todo",
	back: "Volver",
	breadcrumb: "Ruta",
	drilled: {
		one: "Mostrando {name}, {count} elemento",
		other: "Mostrando {name}, {count} elementos"
	},
	drilledUp: "Volver a {name}",
	loading: "Cargando",
	loadError: "No se pudo cargar.",
	retry: "Reintentar",
	scrollbar: "Categorías visibles",
	zoomHint: "Mantén Control y desplaza para ampliar",
	zoomIn: "Ampliar",
	zoomOut: "Reducir",
	reset: "Restablecer",
	previous: "Vista anterior",
	next: "Vista siguiente",
	showTable: "Ver tabla de datos",
	hideTable: "Ocultar tabla de datos",
	copy: "Copiar imagen",
	"copy-data": "Copiar datos",
	print: "Imprimir",
	share: "Compartir",
	exported: "Exportado",
	exportFailed: "Falló la exportación",
	category: "Categoría",
	pdf: "PDF",
	trendUp: "Los valores suben durante el periodo.",
	trendDown: "Los valores bajan durante el periodo.",
	trendFlat: "Los valores se mantienen estables durante el periodo.",
	total: "Total",
	stacked: "apilado",
	grouped: "agrupado",
	vertical: "vertical",
	horizontal: "horizontal",
	chartSummary: "Gráfico de barras {direction} {kind}. {categories} categorías. Series: {series}. Máximo {highest}. Mínimo {lowest}.",
	barDescription: "{category}, {series}: {value}"
};
function n(n, r, i, a = {}, o = {}) {
	let s = i.split("-")[0], c = o[n] ?? a[i]?.[n] ?? a[s]?.[n] ?? (s === "es" ? t[n] : void 0) ?? e[n] ?? n;
	return (typeof c == "string" ? c : c[new Intl.PluralRules(i || "en").select(Number(r.count))] ?? c.other ?? n).replace(/\{(\w+)\}/g, (e, t) => {
		let n = r[t];
		return typeof n == "number" ? new Intl.NumberFormat(i || void 0).format(n) : `${n ?? ""}`;
	});
}
function r(e) {
	let t = {
		a: "á",
		e: "é",
		i: "í",
		o: "ö",
		u: "ü",
		c: "ç",
		n: "ñ"
	};
	return `[${e.replace(/[aeioucn]/g, (e) => t[e])}${"~".repeat(Math.ceil(e.length / 3))}]`;
}
function i(e, t) {
	return e === "start" ? t ? "right" : "left" : e === "end" ? t ? "left" : "right" : e;
}
function a(e) {
	return /^(ar|he|fa|ur|ps|yi)\b/i.test(e);
}
function o(e, t, n) {
	if (!/^\d{4}-\d{2}(-\d{2})?/.test(e)) return e;
	let r = new Date(e);
	return Number.isNaN(r.getTime()) ? e : new Intl.DateTimeFormat(t || void 0, {
		timeZone: "UTC",
		...n
	}).format(r);
}
export { n as a, r as i, a as n, i as r, o as t };
