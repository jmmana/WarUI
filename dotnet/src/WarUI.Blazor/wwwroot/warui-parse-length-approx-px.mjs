// packages/components/dist/functions/layout/parse-length-approx-px.js
function e(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
	if (typeof e != "string") return;
	let t = e.trim().toLowerCase();
	if (!t) return;
	if (/^-?\d+(?:\.\d+)?$/.test(t)) return Number(t);
	let n = /^(-?\d+(?:\.\d+)?)px$/.exec(t);
	if (n) return Number(n[1]);
	let r = /^(-?\d+(?:\.\d+)?)(?:rem|em)$/.exec(t);
	if (r) return Number(r[1]) * 16;
	let i = /^(-?\d+(?:\.\d+)?)ch$/.exec(t);
	if (i) return Number(i[1]) * 8;
}
export { e as t };
