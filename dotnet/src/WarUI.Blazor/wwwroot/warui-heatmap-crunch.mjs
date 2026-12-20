// packages/components/dist/components/heatmap/heatmap-crunch.js
function e(e, t) {
	let n = 1e400, r = -1e400, i = 1e400, a = -1e400;
	for (let o = 0; o < e.length; o++) {
		let s = e[o], c = t[o];
		s < n && (n = s), s > r && (r = s), c < i && (i = c), c > a && (a = c);
	}
	return {
		minX: n,
		maxX: r,
		minY: i,
		maxY: a
	};
}
function t(t, n) {
	let { xs: r, ys: i, values: a, binsX: o, binsY: s, combine: c } = t, { minX: l, maxX: u, minY: d, maxY: f } = e(r, i), p = Array.from({ length: s }, () => Array(o).fill(0)), m = Array.from({ length: s }, () => Array(o).fill(0)), h = Array.from({ length: s }, () => Array(o).fill(NaN)), g = u - l || 1, _ = f - d || 1, v = Math.max(1, Math.floor(r.length / 20));
	for (let e = 0; e < r.length; e++) {
		let t = Math.min(o - 1, Math.floor((r[e] - l) / g * o)), u = Math.min(s - 1, Math.floor((i[e] - d) / _ * s)), f = a ? a[e] : 1;
		p[u][t] += f, m[u][t] += 1;
		let y = h[u][t];
		(Number.isNaN(y) || (c === "max" ? f > y : f < y)) && (h[u][t] = f), e % v === 0 && n(e / r.length);
	}
	let y = p.map((e, t) => e.map((e, n) => {
		let r = m[t][n];
		return r ? c === "sum" ? e : c === "count" ? r : c === "mean" ? e / r : h[t][n] : null;
	}));
	return n(1), {
		grid: y,
		minX: l,
		maxX: u,
		minY: d,
		maxY: f
	};
}
function n(n, r, i, a, o) {
	let s = "", c;
	try {
		s = URL.createObjectURL(new Blob([`const computeCrunchBounds=${e.toString()};const run=${t.toString()};onmessage=(e)=>{const r=run(e.data,(f)=>postMessage({progress:f}));postMessage({result:r})}`], { type: "text/javascript" })), c = new Worker(s);
	} catch {
		return null;
	}
	let l = () => {
		c.terminate(), URL.revokeObjectURL(s);
	};
	return c.onmessage = (e) => {
		e.data.progress !== void 0 && r?.(e.data.progress), e.data.result && (l(), i({
			...e.data.result,
			inWorker: !0
		}));
	}, c.onerror = () => {
		l(), o();
	}, c.postMessage(n), () => {
		l(), a(new DOMException("Cancelled", "AbortError"));
	};
}
function r(e, r) {
	let i = !1, a = () => {};
	return {
		promise: new Promise((o, s) => {
			a = () => s(new DOMException("Cancelled", "AbortError"));
			let c = () => {
				setTimeout(() => {
					i || o({
						...t(e, (e) => r.onProgress?.(e)),
						inWorker: !1
					});
				}, 0);
			};
			if (!r.worker || typeof Worker > "u") return c();
			let l = n(e, r.onProgress, o, s, c);
			if (!l) return c();
			a = l;
		}),
		cancel() {
			i = !0, a();
		}
	};
}
export { t as crunchSource, r as runCrunch };
