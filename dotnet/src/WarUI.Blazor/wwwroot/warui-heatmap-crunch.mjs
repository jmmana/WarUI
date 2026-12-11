// packages/components/dist/components/heatmap/heatmap-crunch.js
function e(e, t) {
	let { xs: n, ys: r, values: i, binsX: a, binsY: o, combine: s } = e, c = 1e400, l = -1e400, u = 1e400, d = -1e400;
	for (let e = 0; e < n.length; e++) {
		let t = n[e], i = r[e];
		t < c && (c = t), t > l && (l = t), i < u && (u = i), i > d && (d = i);
	}
	let f = Array.from({ length: o }, () => Array(a).fill(0)), p = Array.from({ length: o }, () => Array(a).fill(0)), m = Array.from({ length: o }, () => Array(a).fill(NaN)), h = l - c || 1, g = d - u || 1, _ = Math.max(1, Math.floor(n.length / 20));
	for (let e = 0; e < n.length; e++) {
		let l = Math.min(a - 1, Math.floor((n[e] - c) / h * a)), d = Math.min(o - 1, Math.floor((r[e] - u) / g * o)), v = i ? i[e] : 1;
		f[d][l] += v, p[d][l] += 1;
		let y = m[d][l];
		(Number.isNaN(y) || (s === "max" ? v > y : v < y)) && (m[d][l] = v), e % _ === 0 && t(e / n.length);
	}
	let v = f.map((e, t) => e.map((e, n) => {
		let r = p[t][n];
		return r ? s === "sum" ? e : s === "count" ? r : s === "mean" ? e / r : m[t][n] : null;
	}));
	return t(1), {
		grid: v,
		minX: c,
		maxX: l,
		minY: u,
		maxY: d
	};
}
function t(t, n) {
	let r = !1, i = () => {};
	return {
		promise: new Promise((a, o) => {
			i = () => o(new DOMException("Cancelled", "AbortError"));
			let s = () => {
				setTimeout(() => {
					r || a({
						...e(t, (e) => n.onProgress?.(e)),
						inWorker: !1
					});
				}, 0);
			};
			if (!n.worker || typeof Worker > "u") return s();
			let c = "", l;
			try {
				c = URL.createObjectURL(new Blob([`const run=${e.toString()};onmessage=(e)=>{const r=run(e.data,(f)=>postMessage({progress:f}));postMessage({result:r})}`], { type: "text/javascript" })), l = new Worker(c);
			} catch {
				return s();
			}
			i = () => {
				l.terminate(), URL.revokeObjectURL(c), o(new DOMException("Cancelled", "AbortError"));
			}, l.onmessage = (e) => {
				e.data.progress !== void 0 && n.onProgress?.(e.data.progress), e.data.result && (l.terminate(), URL.revokeObjectURL(c), a({
					...e.data.result,
					inWorker: !0
				}));
			}, l.onerror = () => {
				l.terminate(), URL.revokeObjectURL(c), s();
			}, l.postMessage(t);
		}),
		cancel() {
			r = !0, i();
		}
	};
}
export { e as crunchSource, t as runCrunch };
