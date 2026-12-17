// ../gemini-lote3/packages/core/dist/virtualizer/axis.js
function e(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function t(e) {
	return Number.isFinite(e) && e > 0;
}
function n(e) {
	return Number.isFinite(e) && e >= 0;
}
var r = class {
	count;
	estimate;
	startCount;
	endIndex;
	overscan;
	maxScrollSize;
	sizes;
	changes;
	constructor({ count: e, estimate: r, pinnedStart: i = 0, pinnedEnd: a = 0, overscan: o = 0, maxScrollSize: s = 16e6 }) {
		if (!Number.isInteger(e) || e < 0 || e > 0x7ffffffe || !Number.isInteger(i) || i < 0 || !Number.isInteger(a) || a < 0 || i + a > e || !t(r) || !Number.isFinite(e * r) || !n(o) || !t(s)) throw RangeError("Invalid virtual axis options");
		this.count = e, this.estimate = r, this.startCount = i, this.endIndex = e - a, this.overscan = o, this.maxScrollSize = s;
	}
	offset(e) {
		this.validateIndex(e, this.count);
		let t = e * this.estimate;
		if (this.changes) for (; e > 0; e -= e & -e) t += this.changes[e] ?? 0;
		return t;
	}
	get totalSize() {
		return this.offset(this.count);
	}
	get measurementSlots() {
		return (this.sizes?.length ?? 0) + (this.changes?.length ?? 0);
	}
	scrollSize(e) {
		return this.validateViewport(e), Math.min(this.totalSize, Math.max(e, this.maxScrollSize));
	}
	toLogical(t, n) {
		let r = Math.max(0, this.scrollSize(n) - n), i = this.logicalMax(n), a = e(t, 0, r);
		return r && r !== i ? a / r * i : a;
	}
	toPhysical(t, n) {
		let r = Math.max(0, this.scrollSize(n) - n), i = this.logicalMax(n), a = e(t, 0, i);
		return i && r !== i ? a / i * r : a;
	}
	visibleRange(t, n) {
		let r = this.toLogical(t, n), i = this.offset(this.startCount), a = this.scrollViewport(n), o = e(this.boundary(i + r - this.overscan, !0), this.startCount, this.endIndex), s = a > 0 ? e(this.boundary(i + r + a + this.overscan, !1) + 1, o, this.endIndex) : o;
		return {
			pinnedStart: {
				start: 0,
				end: this.startCount
			},
			visible: {
				start: o,
				end: s
			},
			pinnedEnd: {
				start: this.endIndex,
				end: this.count
			}
		};
	}
	measure(n, r, i, a) {
		if (this.validateIndex(n, this.count - 1), !t(r)) throw RangeError("Item size must be positive and finite");
		let o = this.offset(this.startCount), s = this.toLogical(i, a), c = e(this.boundary(o + s, !0), this.startCount, this.endIndex), l = s - (this.offset(c) - o), u = r - (this.sizes?.[n] || this.estimate);
		if (!u) return this.toPhysical(s, a);
		if (!Number.isFinite(this.totalSize + u)) throw RangeError("Total size must be finite");
		this.sizes ??= new Float64Array(this.count), this.changes ??= new Float64Array(this.count + 1), this.sizes[n] = r;
		for (let e = n + 1; e <= this.count; e += e & -e) this.changes[e] = (this.changes[e] ?? 0) + u;
		let d = c < this.endIndex ? this.offset(c + 1) - this.offset(c) : 0, f = this.offset(c) - this.offset(this.startCount) + e(l, 0, d);
		return this.toPhysical(f, a);
	}
	scrollToIndex(e, t, n, r) {
		this.validateIndex(e, this.count - 1);
		let i = this.toLogical(n, r);
		if (e < this.startCount || e >= this.endIndex) return this.toPhysical(i, r);
		let a = this.offset(this.startCount), o = this.offset(e) - a, s = this.offset(e + 1) - a, c = this.scrollViewport(r), l = i;
		switch (t) {
			case "start":
				l = o;
				break;
			case "center":
				l = (o + s - c) / 2;
				break;
			case "end":
				l = s - c;
				break;
			case "nearest": (o < i || s > i + c) && (l = s - o > c || o < i ? o : s - c);
		}
		return this.toPhysical(l, r);
	}
	validateIndex(e, t) {
		if (!Number.isInteger(e) || e < 0 || e > t) throw RangeError("Item index is out of range");
	}
	validateViewport(e) {
		if (!n(e)) throw RangeError("Viewport must be non-negative and finite");
	}
	logicalMax(e) {
		return Math.max(0, this.totalSize - e);
	}
	scrollViewport(e) {
		return Math.max(0, e - this.offset(this.startCount) - (this.totalSize - this.offset(this.endIndex)));
	}
	boundary(t, n) {
		if (t <= 0 || !this.count) return 0;
		if (!this.changes) {
			let r = t / this.estimate;
			return e(n ? Math.floor(r) : Math.ceil(r) - 1, 0, this.count);
		}
		let r = 0, i = 0;
		for (let e = 2 ** Math.floor(Math.log2(this.count)); e >= 1; e /= 2) {
			let a = r + e;
			if (a > this.count) continue;
			let o = i + e * this.estimate + (this.changes[a] ?? 0);
			(o < t || n && o === t) && (r = a, i = o);
		}
		return r;
	}
};
export { r as t };
