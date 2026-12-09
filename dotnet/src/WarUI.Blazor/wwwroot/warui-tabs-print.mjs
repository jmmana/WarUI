// packages/components/dist/components/tabs/tabs-print.js
function e(e, t) {
	let n = e.createElement("div");
	return n.dataset.warTabsPrint = "", t.forEach(({ label: t, nodes: r }, i) => {
		let a = e.createElement("section");
		i && a.style.setProperty("break-before", "page");
		let o = e.createElement("h2");
		o.textContent = t, a.append(o, ...r.map((e) => e.cloneNode(!0))), n.append(a);
	}), n;
}
export { e as buildPrintView };
