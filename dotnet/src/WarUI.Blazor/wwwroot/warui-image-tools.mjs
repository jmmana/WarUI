// packages/components/dist/components/image-comparer/image-tiff-reader.js
function e(e, t) {
	let n = e.getUint16(t) === 18761, r = (r) => e.getUint16(t + r, n), i = (r) => e.getUint32(t + r, n);
	return {
		u16: r,
		u32: i,
		text: (n, r) => {
			let a = r > 4 ? i(n + 8) : n + 8, o = "";
			for (let n = 0; n < r - 1; n++) o += String.fromCharCode(e.getUint8(t + a + n));
			return o.trim();
		},
		rational: (e, t) => i(e + t * 8) / (i(e + t * 8 + 4) || 1),
		entries: (e) => Array.from({ length: r(e) }, (t, n) => {
			let a = e + 2 + n * 12;
			return {
				tag: r(a),
				type: r(a + 2),
				count: i(a + 4),
				o: a
			};
		})
	};
}
function t(e, t, n, r) {
	let { u32: i, text: a, rational: o, entries: s } = n, c = {};
	for (let n of s(r)) if (n.tag === 1 || n.tag === 3) c[n.tag] = a(n.o, 2).slice(0, 1) || String.fromCharCode(e.getUint8(t + n.o + 8));
	else if (n.tag === 2 || n.tag === 4) {
		let e = i(n.o + 8);
		c[n.tag] = [
			0,
			1,
			2
		].map((t) => o(e, t));
	}
	let l = (e) => Array.isArray(e) ? e[0] + e[1] / 60 + e[2] / 3600 : NaN, u = l(c[2]) * (c[1] === "S" ? -1 : 1), d = l(c[4]) * (c[3] === "W" ? -1 : 1);
	if (Number.isFinite(u) && Number.isFinite(d)) return `${u.toFixed(5)}, ${d.toFixed(5)}`;
}
// packages/components/dist/components/image-comparer/image-tools.js
var n = {
	ffd8ff: "image/jpeg",
	"89504e": "image/png",
	474946: "image/gif",
	524946: "image/webp"
};
function r(e) {
	return n[[...e.slice(0, 3)].map((e) => e.toString(16).padStart(2, "0")).join("")];
}
function i(e) {
	let t = new DataView(e), n = {};
	try {
		if (t.getUint16(0) !== 65496) return n;
		let e = 2;
		for (; e + 4 < t.byteLength;) {
			let r = t.getUint16(e), i = t.getUint16(e + 2);
			if (r === 65505 && t.getUint32(e + 4) === 0x45786966) {
				a(t, e + 10, n);
				break;
			}
			if ((r & 65280) != 65280) break;
			e += 2 + i;
		}
	} catch {
		return {};
	}
	return n;
}
function a(n, r, i) {
	let a = e(n, r), { u16: o, u32: s, text: c, entries: l } = a, u = "", d = "", f = 0, p = 0;
	for (let e of l(s(4))) e.tag === 271 ? u = c(e.o, e.count) : e.tag === 272 ? d = c(e.o, e.count) : e.tag === 274 ? i.orientation = o(e.o + 8) : e.tag === 306 ? i.taken = c(e.o, e.count) : e.tag === 34853 ? f = s(e.o + 8) : e.tag === 34665 && (p = s(e.o + 8));
	if ((u || d) && (i.camera = [u, d].filter(Boolean).join(" ")), p) for (let e of l(p)) e.tag === 40962 && (i.width = e.type === 3 ? o(e.o + 8) : s(e.o + 8)), e.tag === 40963 && (i.height = e.type === 3 ? o(e.o + 8) : s(e.o + 8));
	if (f) {
		let e = t(n, r, a, f);
		e && (i.location = e);
	}
}
var o = [
	"location",
	"camera",
	"taken"
];
function s(e, t, n) {
	return Object.entries(e).filter(([e, r]) => r !== void 0 && (!t.length || t.includes(e)) && !(n && o.includes(e))).map(([e, t]) => [e, String(t)]);
}
function c(e) {
	let t = [];
	for (let n = 0; n < 64; n++) t.push(.299 * e[n * 4] + .587 * e[n * 4 + 1] + .114 * e[n * 4 + 2]);
	let n = t.reduce((e, t) => e + t, 0) / 64;
	return t.map((e) => e >= n ? "1" : "0").join("");
}
var l = (e, t) => {
	let n = 0;
	for (let r = 0; r < e.length; r++) e[r] === t[r] && n++;
	return n / (e.length || 1);
}, u = (e) => Math.max(1, Math.ceil(Math.log2(Math.max(e.width, e.height) / e.tileSize)) + 1);
function d(e, t, n) {
	let r = e.width / (t * n) || 1;
	return Math.min(u(e) - 1, Math.max(0, Math.floor(Math.log2(r))));
}
function f(e, t, n) {
	let r = 2 ** t, i = e.tileSize * r, a = Math.ceil(e.width / i), o = Math.ceil(e.height / i), s = (e, t) => Math.max(0, Math.min(t - 1, Math.floor(e * t))), c = [];
	for (let r = s(n.y0, o); r <= s(n.y1, o); r++) for (let o = s(n.x0, a); o <= s(n.x1, a); o++) c.push({
		level: t,
		x: o,
		y: r,
		left: o * i / e.width,
		top: r * i / e.height,
		w: Math.min(i, e.width - o * i) / e.width,
		h: Math.min(i, e.height - r * i) / e.height,
		url: e.url(t, o, r)
	});
	return c;
}
var p = class {
	limit;
	map = /* @__PURE__ */ new Map();
	constructor(e) {
		this.limit = e;
	}
	get size() {
		return this.map.size;
	}
	get(e) {
		let t = this.map.get(e);
		return t !== void 0 && (this.map.delete(e), this.map.set(e, t)), t;
	}
	set(e, t, n) {
		for (this.map.delete(e), this.map.set(e, t); this.map.size > this.limit;) {
			let e = this.map.keys().next().value;
			n?.(this.map.get(e)), this.map.delete(e);
		}
	}
};
function m(e) {
	let [t = 0, n = 0, r = 0, i = 255] = Array.from(e);
	return {
		hex: `#${[
			t,
			n,
			r
		].map((e) => e.toString(16).padStart(2, "0")).join("")}`,
		css: `rgba(${t}, ${n}, ${r}, ${Math.round(i / 255 * 100) / 100})`
	};
}
function h(e, t, n, r, i = 96) {
	let a = e.width / e.height, o = Math.min(t.width, t.height * a), s = o / a, c = {
		x0: Math.max(0, .5 + (-t.width / 2 - r.x) / (n * o)),
		x1: Math.min(1, .5 + (t.width / 2 - r.x) / (n * o)),
		y0: Math.max(0, .5 + (-t.height / 2 - r.y) / (n * s)),
		y1: Math.min(1, .5 + (t.height / 2 - r.y) / (n * s))
	}, l = d(e, o, n), p = u(e) - 1;
	return {
		level: l,
		tiles: [...f(e, p, {
			x0: 0,
			y0: 0,
			x1: 1,
			y1: 1
		}), ...l < p ? f(e, l, c) : []].slice(0, i)
	};
}
export { s as a, l as c, f as d, d as i, r as l, c as n, m as o, h as r, i as s, p as t, u };
