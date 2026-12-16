// packages/components/dist/functions/theme/compute-edit-distance.js
function e(e, t) {
	let n = e.length + 1, r = t.length + 1, i = Array.from({ length: n }, () => Array(r).fill(0));
	for (let e = 0; e < n; e++) i[e][0] = e;
	for (let e = 0; e < r; e++) i[0][e] = e;
	for (let a = 1; a < n; a++) for (let n = 1; n < r; n++) {
		let r = e[a - 1] === t[n - 1] ? 0 : 1;
		i[a][n] = Math.min(i[a - 1][n] + 1, i[a][n - 1] + 1, i[a - 1][n - 1] + r);
	}
	return i[e.length][t.length];
}
// packages/components/dist/functions/theme/get-closest-option.js
function t(t, n) {
	let r = t.trim().toLowerCase();
	if (!r) return;
	let i, a = 1e400;
	for (let t of n) {
		if (t === r) return t;
		let n = e(r, t.toLowerCase());
		n < a && (a = n, i = t);
	}
	let o = Math.max(2, Math.floor(r.length / 2));
	return a <= o ? i : void 0;
}
export { t };
