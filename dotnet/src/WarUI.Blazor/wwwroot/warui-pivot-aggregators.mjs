// packages/components/dist/components/pivot-grid/pivot-aggregators.js
var e = (e) => typeof e == "number" && Number.isFinite(e), t = (e) => e == null, n = (e) => t(e) || e === "";
function r(e, t) {
	let n = e.sum + t;
	e.c += Math.abs(e.sum) >= Math.abs(t) ? e.sum - n + t : t - n + e.sum, e.sum = n, e.n += 1;
}
var i = (e) => e.sum + e.c;
function a(n, r) {
	if (e(n)) return n;
	if (n instanceof Date) return n.getTime();
	if (t(n) && !r.ignoreNulls) return 0;
}
function o(e, t) {
	let n = e instanceof Date ? e.getTime() : e, r = t instanceof Date ? t.getTime() : t;
	if (typeof n == "number" && typeof r == "number") return n - r;
	if (typeof n == "boolean" && typeof r == "boolean") return Number(n) - Number(r);
	let i = s(n), a = s(r);
	return i < a ? -1 : +(i > a);
}
function s(e) {
	return e == null ? "" : typeof e == "object" ? JSON.stringify(e) : e.toString();
}
function c(e) {
	return e instanceof Date ? `d:${e.getTime()}` : typeof e == "object" && e ? `o:${JSON.stringify(e)}` : `${typeof e}:${String(e)}`;
}
function l(e, t) {
	let [n = "0", r = ""] = Math.abs(e).toFixed(Math.min(100, t + 15)).split("."), i = r.slice(0, t).padEnd(t, "0"), a = r.slice(t), o = BigInt(n + i), s = "5".padEnd(a.length, "0");
	return (a > s || a === s && o % 2n == 1n) && (o += 1n), e < 0 ? -o : o;
}
function u(e, t) {
	let n = e < 0n, r = (n ? -e : e).toString().padStart(t + 1, "0"), i = t ? `${r.slice(0, r.length - t)}.${r.slice(r.length - t)}` : r;
	return Number(`${n ? "-" : ""}${i}`);
}
var d = (e) => "big" in e, f = (e) => e.numericMode === "decimal" ? {
	big: 0n,
	n: 0,
	scale: e.decimalScale ?? 2
} : {
	sum: 0,
	c: 0,
	n: 0
};
function p(e, t, n, i) {
	d(e) ? (e.big += BigInt(n) * l(t, e.scale), e.n += n) : i.numericMode === "float" ? (e.sum += n * t, e.n += n) : (r(e, n * t), n < 0 && (e.n -= 2));
}
var m = (e, t) => d(e) ? u(e.big, e.scale) : t.numericMode === "float" ? e.sum : i(e), h = {
	init: f,
	add(e, t, n) {
		let r = a(t, n);
		return r !== void 0 && p(e, r, 1, n), e;
	},
	remove(e, t, n) {
		let r = a(t, n);
		return r !== void 0 && p(e, r, -1, n), e;
	},
	merge(e, t) {
		return d(e) && d(t) ? (e.big += t.big, e.n += t.n) : !d(e) && !d(t) && (r(e, t.sum), r(e, t.c), e.n += t.n - 2), e;
	},
	result: (e, t) => e.n > 0 ? m(e, t) : null,
	capabilities: {
		remove: !0,
		merge: !0
	}
}, g = {
	...h,
	result: (e, t) => e.n > 0 ? m(e, t) / e.n : null
}, _ = {
	init: () => ({ n: 0 }),
	add: (e) => (e.n += 1, e),
	remove: (e) => (--e.n, e),
	merge: (e, t) => (e.n += t.n, e),
	result: (e) => e.n,
	capabilities: {
		remove: !0,
		merge: !0
	}
}, v = {
	init: () => ({ n: 0 }),
	add: (e, n) => (e.n += +!t(n), e),
	remove: (e, n) => (e.n -= +!t(n), e),
	merge: (e, t) => (e.n += t.n, e),
	result: (e) => e.n,
	capabilities: {
		remove: !0,
		merge: !0
	}
}, y = {
	...v,
	add: (e, t) => (e.n += +!n(t), e),
	remove: (e, t) => (e.n -= +!n(t), e)
};
function b(e, t) {
	let n = t.distinctKey ? t.distinctKey(e) : e;
	return n instanceof Date ? `d:${n.getTime()}` : typeof n == "object" && n ? n : t.caseSensitive === !1 && typeof n == "string" ? `string:${n.toLocaleLowerCase()}` : `${typeof n}:${s(n)}`;
}
var x = {
	init: () => /* @__PURE__ */ new Map(),
	add(e, n, r) {
		if (!t(n)) {
			let t = b(n, r);
			e.set(t, (e.get(t) ?? 0) + 1);
		}
		return e;
	},
	remove(e, n, r) {
		if (!t(n)) {
			let t = b(n, r), i = (e.get(t) ?? 0) - 1;
			i > 0 ? e.set(t, i) : e.delete(t);
		}
		return e;
	},
	merge(e, t) {
		for (let [n, r] of t) e.set(n, (e.get(n) ?? 0) + r);
		return e;
	},
	result: (e) => e.size,
	capabilities: {
		remove: !0,
		merge: !0
	}
};
function S(e) {
	return {
		init: () => ({
			v: void 0,
			has: !1
		}),
		add: (n, r, i) => t(r) ? n : C(n, r, e, i.comparer),
		merge: (t, n) => n.has ? C(t, n.v, e) : t,
		result: (e) => e.has ? e.v : null,
		capabilities: { merge: !0 }
	};
}
function C(e, t, n, r = o) {
	return (!e.has || r(t, e.v) * n < 0) && (e.v = t, e.has = !0), e;
}
function w(e) {
	return {
		init: () => [],
		add(e, t, n) {
			let r = a(t, n);
			return r !== void 0 && e.push(r), e;
		},
		remove(e, t, n) {
			let r = a(t, n);
			if (r !== void 0) {
				let t = e.indexOf(r);
				t >= 0 && e.splice(t, 1);
			}
			return e;
		},
		merge: (e, t) => (e.push(...t), e),
		result: (t, n) => t.length ? e(t, n) : null,
		capabilities: {
			remove: !0,
			merge: !0
		}
	};
}
function T(e, t) {
	let n = [...e].sort((e, t) => e - t), r = n.length >> 1;
	if (n.length % 2) return n[r] ?? 0;
	let i = n[r - 1] ?? 0, a = n[r] ?? 0;
	return t.medianMode === "lower" ? i : t.medianMode === "upper" ? a : (i + a) / 2;
}
function E(e) {
	let t = e.reduce((e, t) => e + t, 0) / e.length;
	return e.reduce((e, n) => e + (n - t) ** 2, 0);
}
var D = (e) => e.length > 1 ? E(e) / (e.length - 1) : null, O = (e) => e.length ? E(e) / e.length : null, k = (e) => e === null ? null : Math.sqrt(e);
function A(e) {
	return {
		init: () => ({
			has: !1,
			v: null,
			ord: void 0,
			idx: 0
		}),
		add(n, r, i, a) {
			if (i.skipNulls && t(r)) return n;
			let s = a?.order ?? a?.index ?? 0, c = a?.index ?? 0, l = n.has ? o(s, n.ord) : 0;
			return i.orderDirection === "desc" && (l = -l), l === 0 && (l = c - n.idx), (!n.has || (e ? l > 0 : l < 0)) && (n.has = !0, n.v = r, n.ord = s, n.idx = c), n;
		},
		result: (e) => e.has ? e.v ?? null : null
	};
}
var j = {
	sum: h,
	count: v,
	countNonEmpty: y,
	distinctCount: x,
	average: g,
	min: S(1),
	max: S(-1),
	median: w(T),
	variance: w(D),
	stdev: w((e) => {
		let t = D(e);
		return t === null ? null : Math.sqrt(t);
	}),
	varp: w(O),
	stdevp: w((e) => k(O(e))),
	first: A(!1),
	last: A(!0),
	weightedAvg: {
		init: () => ({
			num: 0,
			den: 0,
			n: 0
		}),
		add(t, n, r, i) {
			return e(n) && e(i?.weight) && !(r.excludeNegativeWeights && i.weight < 0) && (t.num += n * i.weight, t.den += i.weight, t.n += 1), t;
		},
		result: (e, t) => e.n === 0 ? null : e.den === 0 ? t.zeroWeightResult === "zero" ? 0 : null : e.num / e.den
	},
	countRows: _
};
j.var = j.variance, j.avg = j.average;
var M = [
	"sum",
	"count",
	"countNonEmpty",
	"distinctCount",
	"average",
	"min",
	"max",
	"median",
	"variance",
	"stdev",
	"varp",
	"stdevp",
	"first",
	"last",
	"weightedAvg",
	"countRows"
], N = class {
	custom = /* @__PURE__ */ new Map();
	register(e, t, n = {}) {
		if (!e) throw Error("Aggregator name must not be empty");
		if (e in j && !n.override) throw Error(`"${e}" is a built-in aggregator; pass override: true to replace it`);
		for (let n of [
			"init",
			"add",
			"result"
		]) if (typeof t[n] != "function") throw Error(`Aggregator "${e}" needs a ${n} function`);
		let r = t.capabilities ?? {};
		if (r.remove && typeof t.remove != "function") throw Error(`Aggregator "${e}" declares capabilities.remove but has no remove function`);
		if (r.merge && typeof t.merge != "function") throw Error(`Aggregator "${e}" declares capabilities.merge but has no merge function`);
		if (!r.remove && typeof t.remove == "function") throw Error(`Aggregator "${e}" has a remove function but does not declare capabilities.remove`);
		this.custom.set(e, t);
	}
	unregister(e) {
		return this.custom.delete(e);
	}
	has(e) {
		return this.custom.has(e);
	}
	get(e) {
		return this.custom.get(e) ?? j[e];
	}
	list() {
		return [...M, ...this.custom.keys()];
	}
	canRemove(e) {
		return !!this.get(e)?.capabilities?.remove;
	}
};
export { c as i, N as n, s as r, M as t };
