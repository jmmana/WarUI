// packages/components/dist/components/tooltip/tooltip-features.js
function e(e, t) {
	if (e.length <= t) return [...e];
	let n = Math.max(1, Math.floor(t / 2)), r = e.length / n, i = [];
	for (let t = 0; t < n; t++) {
		let n = e.slice(Math.floor(t * r), Math.floor((t + 1) * r)), a = n[0], o = n[0];
		for (let e of n) a && e.y < a.y && (a = e), o && e.y > o.y && (o = e);
		a && o && i.push(...a === o ? [a] : a.x <= o.x ? [a, o] : [o, a]);
	}
	return i.slice(0, t);
}
function t(e, t, n) {
	let r = e.createElement("section");
	r.setAttribute("part", "diagnostics"), r.setAttribute("role", "region"), r.setAttribute("aria-label", t.title);
	let i = e.createElement("button");
	i.type = "button", i.textContent = t.clear, i.addEventListener("click", n);
	let a = e.createElement("ul");
	a.setAttribute("data-diagnostics-timings", "");
	let o = e.createElement("ul");
	o.setAttribute("data-diagnostics-warnings", ""), r.append(i, a, o);
	let s = "";
	return {
		element: r,
		update(n) {
			let r = JSON.stringify(n);
			if (r === s) return;
			s = r;
			let i = (t) => {
				let n = e.createElement("li");
				return n.textContent = t, n;
			};
			a.replaceChildren(...n.timings.slice(-20).map((e) => i(`${e.label}: ${e.ms} ms`))), o.replaceChildren(...n.warnings.length ? n.warnings.map(i) : [i(t.none)]);
		}
	};
}
export { t as buildDiagnosticsPanel, e as extremes };
