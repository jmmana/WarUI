// packages/components/dist/components/bar-chart/bar-chart-print.js
var e = (e) => e.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function t(t, n, r, i, a) {
	let o = t.orientation && t.orientation !== "auto" ? `@page{size:${t.orientation}}` : "", s = t.fit ?? "width", c = s === "page" ? "svg{max-width:100%;max-height:90vh;width:auto;height:auto}" : s === "width" ? "svg{max-width:100%;height:auto}" : "", l = (a ?? []).map((e, t) => `.s${t}{background:${e.color}}`).join(""), u = `${o}${c}.chart{${t.pageBreak === "avoid" || t.pageBreak === void 0 ? "break-inside:avoid;" : ""}}table{border-collapse:collapse;width:100%;${t.pageBreak === "before-table" ? "break-before:page;" : ""}}thead{display:table-header-group}tr{break-inside:avoid}th,td{border:1px solid color-mix(in srgb,currentColor 50%,transparent);padding:2px 6px;text-align:start}.legend{list-style:none;display:flex;gap:12px;padding:0}.sw{display:inline-block;width:10px;height:10px}${l}`, d = a ? `<ul class="legend">${a.map((t, n) => `<li><span class="sw s${n}"></span> ${e(t.label)}</li>`).join("")}</ul>` : "", f = i ? `<table><caption>${e(r)}</caption><thead><tr>${i.head.map((t) => `<th scope="col">${e(t)}</th>`).join("")}</tr></thead><tbody>${i.rows.map((t) => `<tr><th scope="row">${e(t[0] ?? "")}</th>${t.slice(1).map((t) => `<td>${e(t)}</td>`).join("")}</tr>`).join("")}</tbody></table>` : "";
	return `<!doctype html><html><head><meta charset="utf-8"><title>${e(r)}</title><style>${u}</style></head><body>${t.includeTitle === !1 ? "" : `<h1>${e(r)}</h1>`}<div class="chart">${n}</div>${d}${f}</body></html>`;
}
function n(e) {
	let t = document.createElement("iframe");
	t.setAttribute("aria-hidden", "true"), t.style.cssText = "position:fixed;width:0;height:0;border:0", document.body.append(t);
	let n = t.contentDocument;
	n.open(), n.write(e), n.close(), t.contentWindow?.print(), setTimeout(() => t.remove(), 1e3);
}
function r(e = 720, t = 24) {
	return Math.max(1, Math.floor(e / t));
}
function i(e, t) {
	let n = Math.max(1, Math.floor(t)), r = [];
	for (let t = 0; t < e; t += n) r.push([t, Math.min(e, t + n)]);
	return r.length ? r : [[0, 0]];
}
function a(e, t, n) {
	return (e ?? "Page {n} of {total}").replaceAll("{n}", String(t)).replaceAll("{total}", String(n));
}
function o(e, t) {
	let n = document.createElement("iframe");
	n.setAttribute("aria-hidden", "true"), n.style.cssText = "position:fixed;width:0;height:0;border:0", document.body.append(n);
	let r = n.contentDocument;
	r.title = t;
	let i = r.createElement("style");
	i.textContent = ".page{break-inside:avoid;break-after:page}.page:last-child{break-after:auto}.page svg{max-width:100%;height:auto}", r.head.append(i);
	for (let t of e) {
		let e = r.createElement("section");
		e.className = "page", e.append(r.importNode(new DOMParser().parseFromString(t.svg, "image/svg+xml").documentElement, !0));
		let n = r.createElement("p");
		n.textContent = t.caption, e.append(n), r.body.append(e);
	}
	n.contentWindow?.print(), setTimeout(() => n.remove(), 1e3);
}
export { t as a, n as i, a as n, o, i as r, r as t };
