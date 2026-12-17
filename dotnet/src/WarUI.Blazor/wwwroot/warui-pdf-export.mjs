import { t as e } from "./warui-zip-store.mjs";
// ../gemini-lote3/packages/core/dist/grid/pdf-font.js
var t = class extends Error {
	code;
	name = "PdfFontError";
	constructor(e, t) {
		super(e), this.code = t;
	}
}, n = "278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,350,556,350,222,556,333,1000,556,556,333,1000,667,333,1000,350,611,350,350,222,222,333,333,350,556,1000,333,1000,500,333,944,350,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500", r = "278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,350,556,350,278,556,500,1000,556,556,333,1000,667,333,1000,350,611,350,350,278,278,500,500,350,556,1000,333,1000,556,333,944,350,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556", i = {
	8364: 128,
	8218: 130,
	402: 131,
	8222: 132,
	8230: 133,
	8224: 134,
	8225: 135,
	710: 136,
	8240: 137,
	352: 138,
	8249: 139,
	338: 140,
	381: 142,
	8216: 145,
	8217: 146,
	8220: 147,
	8221: 148,
	8226: 149,
	8211: 150,
	8212: 151,
	732: 152,
	8482: 153,
	353: 154,
	8250: 155,
	339: 156,
	382: 158,
	376: 159
};
function a(e) {
	return e >= 32 && e <= 126 || e >= 160 && e <= 255 ? e : i[e] ?? 0;
}
function o(e, t) {
	let n = t.split(",").map(Number);
	return {
		kind: "standard",
		name: e,
		glyph: a,
		advance: (e) => n[e - 32] ?? 556,
		ascent: 718,
		descent: -207,
		capHeight: 718,
		bbox: [
			-166,
			-225,
			1e3,
			931
		],
		italicAngle: 0
	};
}
var s = o("Helvetica", n), c = o("Helvetica-Bold", r);
function l(e, t) {
	return String.fromCharCode(e.getUint8(t), e.getUint8(t + 1), e.getUint8(t + 2), e.getUint8(t + 3));
}
function u(e) {
	let t = 0, n = e.length % 4 ? e.length + 4 - e.length % 4 : e.length;
	for (let r = 0; r < n; r += 4) {
		let n = (e[r] ?? 0) << 24 | (e[r + 1] ?? 0) << 16 | (e[r + 2] ?? 0) << 8 | (e[r + 3] ?? 0);
		t = t + (n >>> 0) >>> 0;
	}
	return t;
}
function d(e, n) {
	let r = e.getUint16(n + 2), i = [];
	for (let t = 0; t < r; t++) {
		let r = n + 4 + t * 8, a = e.getUint16(r), o = e.getUint16(r + 2), s = n + e.getUint32(r + 4), c = e.getUint16(s);
		a !== 0 && (a !== 3 || o !== 1 && o !== 10) || c !== 4 && c !== 12 || i.push({
			offset: s,
			rank: c === 12 ? 0 : 1
		});
	}
	i.sort((e, t) => e.rank - t.rank);
	let a = /* @__PURE__ */ new Map(), o = i[0];
	if (!o) return a;
	let s = o.offset;
	if (e.getUint16(s) === 12) {
		let n = e.getUint32(s + 12);
		for (let r = 0; r < n; r++) {
			let n = s + 16 + r * 12, i = e.getUint32(n), o = e.getUint32(n + 4), c = e.getUint32(n + 8);
			if (o - i > 1114111) throw new t("Invalid cmap group.", "invalid-font");
			for (let e = i; e <= o; e++) a.set(e, c + e - i);
		}
		return a;
	}
	let c = e.getUint16(s + 6) / 2, l = s + 14, u = l + c * 2 + 2, d = u + c * 2, f = d + c * 2;
	for (let t = 0; t < c; t++) {
		let n = e.getUint16(l + t * 2), r = e.getUint16(u + t * 2), i = e.getInt16(d + t * 2), o = e.getUint16(f + t * 2);
		for (let s = r; s <= n && s !== 65535; s++) {
			let n;
			if (o === 0) n = s + i & 65535;
			else {
				let a = f + t * 2 + o + (s - r) * 2;
				n = e.getUint16(a), n !== 0 && (n = n + i & 65535);
			}
			n !== 0 && a.set(s, n);
		}
	}
	return a;
}
function f(e, t) {
	let n = e.getUint16(t + 2), r = t + e.getUint16(t + 4);
	for (let i = 0; i < n; i++) {
		let n = t + 6 + i * 12;
		if (e.getUint16(n + 6) !== 6) continue;
		let a = e.getUint16(n), o = e.getUint16(n + 8), s = r + e.getUint16(n + 10), c = "";
		if (a === 3 || a === 0) for (let t = 0; t < o; t += 2) c += String.fromCharCode(e.getUint16(s + t));
		else for (let t = 0; t < o; t++) c += String.fromCharCode(e.getUint8(s + t));
		if (c) return c;
	}
}
function p(e) {
	let n = e.data instanceof Uint8Array ? e.data : new Uint8Array(e.data);
	if (n.length < 12) throw new t("The font file is too short.", "invalid-font");
	let r = new DataView(n.buffer, n.byteOffset, n.byteLength), i = l(r, 0);
	if (i === "OTTO") throw new t("CFF-based OpenType fonts are not supported; use a TrueType (glyf) font.", "unsupported-font");
	if (i === "ttcf") throw new t("Font collections (.ttc) are not supported; extract one font.", "unsupported-font");
	if (r.getUint32(0) !== 65536 && i !== "true") throw new t("Not a TrueType font file.", "invalid-font");
	let a = /* @__PURE__ */ new Map(), o = r.getUint16(4);
	for (let e = 0; e < o; e++) {
		let i = 12 + e * 16;
		if (i + 16 > n.length) throw new t("Truncated table directory.", "invalid-font");
		let o = r.getUint32(i + 8), s = r.getUint32(i + 12);
		if (o + s > n.length) throw new t("A font table lies outside the file.", "invalid-font");
		a.set(l(r, i), {
			offset: o,
			length: s
		});
	}
	let s = (e) => {
		let n = a.get(e);
		if (!n) throw new t(`The font has no ${e} table.`, "invalid-font");
		return n;
	};
	for (let e of [
		"head",
		"hhea",
		"hmtx",
		"maxp",
		"cmap",
		"loca",
		"glyf"
	]) s(e);
	let c = s("head").offset, p = r.getUint16(c + 18) || 1e3, m = 1e3 / p, h = r.getInt16(c + 50) === 1, g = r.getUint16(s("maxp").offset + 4), _ = s("hhea").offset, v = r.getUint16(_ + 34), y = s("hmtx").offset, b = a.get("OS/2");
	if (b) {
		let e = r.getUint16(b.offset + 8);
		if ((e & 15) == 2 || e & 512) throw new t("The font license does not allow embedding (OS/2 fsType restricted).", "restricted-font");
	}
	let x = d(r, s("cmap").offset), S = new Uint16Array(g);
	for (let e = 0; e < g; e++) {
		let t = Math.min(e, v - 1);
		S[e] = r.getUint16(y + t * 4);
	}
	let C = s("loca").offset, w = s("glyf"), T = (e) => {
		let i = h ? r.getUint32(C + e * 4) : r.getUint16(C + e * 2) * 2, a = h ? r.getUint32(C + (e + 1) * 4) : r.getUint16(C + (e + 1) * 2) * 2;
		if (a < i || w.offset + a > n.length) throw new t("Invalid glyph location.", "invalid-font");
		return [w.offset + i, w.offset + a];
	}, E = b && b.length >= 72 ? r.getInt16(b.offset + 68) : r.getInt16(_ + 4), D = b && b.length >= 72 ? r.getInt16(b.offset + 70) : r.getInt16(_ + 6), O = b && b.length >= 90 && r.getUint16(b.offset) >= 2 ? r.getInt16(b.offset + 88) : E, k = a.get("post"), A = a.get("name");
	return {
		kind: "embedded",
		name: (e.name ?? (A ? f(r, A.offset) : void 0) ?? "EmbeddedFont").replace(/[^\x21-\x7e]|[()<>[\]{}/%#]/gu, "").slice(0, 63) || "EmbeddedFont",
		unitsPerEm: p,
		numGlyphs: g,
		glyph: (e) => {
			let t = x.get(e) ?? 0;
			return t < g ? t : 0;
		},
		advance: (e) => Math.round((S[e] ?? 0) * m),
		ascent: Math.round(E * m),
		descent: Math.round(D * m),
		capHeight: Math.round(O * m),
		bbox: [
			Math.round(r.getInt16(c + 36) * m),
			Math.round(r.getInt16(c + 38) * m),
			Math.round(r.getInt16(c + 40) * m),
			Math.round(r.getInt16(c + 42) * m)
		],
		italicAngle: k ? r.getInt32(k.offset + 4) / 65536 : 0,
		subset(e) {
			let t = /* @__PURE__ */ new Set([0]), i = [...e].filter((e) => e < g);
			for (; i.length;) {
				let e = i.pop();
				if (t.has(e) && e !== 0) continue;
				t.add(e);
				let [n, a] = T(e);
				if (a - n < 10 || r.getInt16(n) >= 0) continue;
				let o = n + 10;
				for (;;) {
					let e = r.getUint16(o), n = r.getUint16(o + 2);
					if (t.has(n) || i.push(n), o += 4 + (e & 1 ? 4 : 2), e & 8 ? o += 2 : e & 64 ? o += 4 : e & 128 && (o += 8), !(e & 32)) break;
				}
			}
			let o = [], s = new Uint32Array(g + 1), c = 0;
			for (let e = 0; e < g; e++) {
				if (s[e] = c, !t.has(e)) continue;
				let [r, i] = T(e), a = i - r + 3 & -4, l = new Uint8Array(a);
				l.set(n.subarray(r, i)), o.push(l), c += a;
			}
			s[g] = c;
			let l = new Uint8Array(c), d = 0;
			for (let e of o) l.set(e, d), d += e.length;
			let f = new Uint8Array((g + 1) * 4), p = new DataView(f.buffer);
			s.forEach((e, t) => p.setUint32(t * 4, e));
			let m = (e) => {
				let t = a.get(e);
				if (!t) return;
				let r = new Uint8Array(t.length);
				return r.set(n.subarray(t.offset, t.offset + t.length)), r;
			}, h = m("head"), _ = new DataView(h.buffer);
			_.setUint32(8, 0), _.setInt16(50, 1);
			let v = /* @__PURE__ */ new Uint8Array(32), y = m("post");
			y && v.set(y.subarray(0, 32)), new DataView(v.buffer).setUint32(0, 196608);
			let b = /* @__PURE__ */ new Map();
			for (let e of [
				"OS/2",
				"cvt ",
				"fpgm",
				"head",
				"hhea",
				"hmtx",
				"maxp",
				"prep"
			]) {
				let t = e === "head" ? h : m(e);
				t && b.set(e, t);
			}
			b.set("glyf", l), b.set("loca", f), b.set("post", v);
			let x = [...b.keys()].sort(), S = 12 + x.length * 16, C = S;
			for (let e of x) C += b.get(e).length + 3 & -4;
			let w = new Uint8Array(C), E = new DataView(w.buffer);
			E.setUint32(0, 65536), E.setUint16(4, x.length);
			let D = 2 ** Math.floor(Math.log2(x.length));
			E.setUint16(6, D * 16), E.setUint16(8, Math.log2(D)), E.setUint16(10, x.length * 16 - D * 16);
			let O = S, k = 0;
			return x.forEach((e, t) => {
				let n = b.get(e), r = 12 + t * 16;
				for (let t = 0; t < 4; t++) E.setUint8(r + t, e.charCodeAt(t));
				E.setUint32(r + 4, u(n)), E.setUint32(r + 8, O), E.setUint32(r + 12, n.length), w.set(n, O), e === "head" && (k = O), O += n.length + 3 & -4;
			}), E.setUint32(k + 8, 0xb1b0afba - u(w) >>> 0), w;
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/pdf-security.js
var m = Uint8Array.from([
	40,
	191,
	78,
	94,
	78,
	117,
	138,
	65,
	100,
	0,
	78,
	86,
	255,
	250,
	1,
	8,
	46,
	46,
	0,
	182,
	208,
	104,
	62,
	128,
	47,
	12,
	169,
	254,
	100,
	83,
	105,
	122
]), h = Array.from({ length: 64 }, (e, t) => Math.floor(Math.abs(Math.sin(t + 1)) * 2 ** 32) >>> 0), g = [
	7,
	12,
	17,
	22,
	5,
	9,
	14,
	20,
	4,
	11,
	16,
	23,
	6,
	10,
	15,
	21
];
function _(e) {
	let t = e.length, n = new Uint8Array((t + 8 >> 6 << 6) + 64);
	n.set(e), n[t] = 128;
	let r = new DataView(n.buffer);
	r.setUint32(n.length - 8, t << 3 >>> 0, !0), r.setUint32(n.length - 4, Math.floor(t / 2 ** 29), !0);
	let i = 0x67452301, a = 0xefcdab89, o = 0x98badcfe, s = 271733878;
	for (let e = 0; e < n.length; e += 64) {
		let t = i, n = a, c = o, l = s;
		for (let i = 0; i < 64; i++) {
			let a, o;
			i < 16 ? (a = n & c | ~n & l, o = i) : i < 32 ? (a = l & n | ~l & c, o = (5 * i + 1) % 16) : i < 48 ? (a = n ^ c ^ l, o = (3 * i + 5) % 16) : (a = c ^ (n | ~l), o = 7 * i % 16);
			let s = t + a + h[i] + r.getUint32(e + o * 4, !0) >>> 0, u = g[(i >> 4) * 4 + i % 4];
			t = l, l = c, c = n, n = n + ((s << u | s >>> 32 - u) >>> 0) >>> 0;
		}
		i = i + t >>> 0, a = a + n >>> 0, o = o + c >>> 0, s = s + l >>> 0;
	}
	let c = /* @__PURE__ */ new Uint8Array(16), l = new DataView(c.buffer);
	return [
		i,
		a,
		o,
		s
	].forEach((e, t) => l.setUint32(t * 4, e, !0)), c;
}
function v(e, t) {
	let n = Uint8Array.from({ length: 256 }, (e, t) => t);
	for (let t = 0, r = 0; t < 256; t++) r = r + n[t] + e[t % e.length] & 255, [n[t], n[r]] = [n[r], n[t]];
	let r = new Uint8Array(t.length);
	for (let e = 0, i = 0, a = 0; e < t.length; e++) i = i + 1 & 255, a = a + n[i] & 255, [n[i], n[a]] = [n[a], n[i]], r[e] = t[e] ^ n[n[i] + n[a] & 255];
	return r;
}
var y = (() => {
	let e = /* @__PURE__ */ new Uint8Array(256), t = 1, n = 1;
	do {
		t = t ^ t << 1 & 255 ^ (t & 128 ? 27 : 0), n ^= n << 1, n ^= n << 2, n ^= n << 4, n &= 255, n & 128 && (n ^= 9);
		let r = n ^ (n << 1 | n >> 7) ^ (n << 2 | n >> 6) ^ (n << 3 | n >> 5) ^ (n << 4 | n >> 4);
		e[t] = (r ^ 99) & 255;
	} while (t !== 1);
	return e[0] = 99, e;
})(), b = (e) => (e << 1 ^ (e & 128 ? 27 : 0)) & 255;
function x(e) {
	let t = /* @__PURE__ */ new Uint8Array(176);
	t.set(e);
	let n = 1;
	for (let e = 16; e < 176; e += 4) {
		let r = [
			t[e - 4],
			t[e - 3],
			t[e - 2],
			t[e - 1]
		];
		e % 16 == 0 && (r = [
			y[r[1]] ^ n,
			y[r[2]],
			y[r[3]],
			y[r[0]]
		], n = b(n));
		for (let n = 0; n < 4; n++) t[e + n] = t[e - 16 + n] ^ r[n];
	}
	return t;
}
function S(e, t) {
	let n = Uint8Array.from(e), r = (e) => {
		for (let r = 0; r < 16; r++) n[r] = n[r] ^ t[e * 16 + r];
	};
	r(0);
	for (let e = 1; e <= 10; e++) {
		for (let e = 0; e < 16; e++) n[e] = y[n[e]];
		let t = Uint8Array.from(n);
		for (let e = 0; e < 4; e++) for (let r = 0; r < 4; r++) n[e * 4 + r] = t[(e + r) % 4 * 4 + r];
		if (e < 10) for (let e = 0; e < 4; e++) {
			let [t, r, i, a] = [
				n[e * 4],
				n[e * 4 + 1],
				n[e * 4 + 2],
				n[e * 4 + 3]
			];
			n[e * 4] = b(t) ^ b(r) ^ r ^ i ^ a, n[e * 4 + 1] = t ^ b(r) ^ b(i) ^ i ^ a, n[e * 4 + 2] = t ^ r ^ b(i) ^ b(a) ^ a, n[e * 4 + 3] = b(t) ^ t ^ r ^ i ^ b(a);
		}
		r(e);
	}
	return n;
}
function C(e, t, n) {
	let r = x(e), i = 16 - n.length % 16, a = new Uint8Array(n.length + i).fill(i);
	a.set(n);
	let o = new Uint8Array(16 + a.length);
	o.set(t);
	let s = t;
	for (let e = 0; e < a.length; e += 16) s = S(a.slice(e, e + 16).map((e, t) => e ^ s[t]), r), o.set(s, 16 + e);
	return o;
}
var w = (e) => Uint8Array.from(e, (e) => e.charCodeAt(0) & 255), T = (e) => [...e].map((e) => e.toString(16).padStart(2, "0")).join("").toUpperCase(), E = (...e) => {
	let t = new Uint8Array(e.reduce((e, t) => e + t.length, 0)), n = 0;
	for (let r of e) t.set(r, n), n += r.length;
	return t;
}, D = (e) => E(w(e), m).slice(0, 32);
function O(e = {}) {
	let t = -3904;
	return e.print !== !1 && (t |= 2052), e.modify !== !1 && (t |= 1032), e.copy !== !1 && (t |= 528), e.annotate !== !1 && (t |= 32), t | 0;
}
function k(e) {
	let t = [];
	for (let [n, r] of [["user", e.userPassword], ["owner", e.ownerPassword]]) r && r.length < 6 && t.push(`pdf-weak-${n}-password`);
	return t;
}
function A(e, t) {
	let n = (e) => t?.slice(0, e) ?? crypto.getRandomValues(new Uint8Array(e)), r = e.userPassword ?? "", i = e.ownerPassword ? e.ownerPassword : T(n(16)), a = O(e.permissions), o = n(16), s = k(e), c = _(D(i));
	for (let e = 0; e < 50; e++) c = _(c.slice(0, 16));
	c = c.slice(0, 16);
	let l = v(c, D(r));
	for (let e = 1; e <= 19; e++) l = v(c.map((t) => t ^ e), l);
	let u = /* @__PURE__ */ new Uint8Array(4);
	new DataView(u.buffer).setInt32(0, a, !0);
	let d = _(E(D(r), l, u, o));
	for (let e = 0; e < 50; e++) d = _(d.slice(0, 16));
	d = d.slice(0, 16);
	let f = v(d, _(E(m, o)));
	for (let e = 1; e <= 19; e++) f = v(d.map((t) => t ^ e), f);
	return f = E(f, /* @__PURE__ */ new Uint8Array(16)), {
		idHex: T(o),
		permissionBits: a,
		warnings: s,
		dictionary: `<< /Filter /Standard /V 4 /R 4 /Length 128 /CF << /StdCF << /CFM /AESV2 /AuthEvent /DocOpen /Length 16 >> >> /StmF /StdCF /StrF /StdCF /O <${T(l)}> /U <${T(f)}> /P ${a} >>`,
		encrypt(e, n) {
			return C(_(E(d, Uint8Array.of(e & 255, e >> 8 & 255, e >> 16 & 255, 0, 0), w("sAlT"))).slice(0, 16), t ? /* @__PURE__ */ new Uint8Array(16) : crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16)), n);
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/pdf-text.js
var j = /* @__PURE__ */ new Map();
[
	[
		1569,
		65152,
		0,
		0,
		0
	],
	[
		1570,
		65153,
		65154,
		0,
		0
	],
	[
		1571,
		65155,
		65156,
		0,
		0
	],
	[
		1572,
		65157,
		65158,
		0,
		0
	],
	[
		1573,
		65159,
		65160,
		0,
		0
	],
	[
		1574,
		65161,
		65162,
		65163,
		65164
	],
	[
		1575,
		65165,
		65166,
		0,
		0
	],
	[
		1576,
		65167,
		65168,
		65169,
		65170
	],
	[
		1577,
		65171,
		65172,
		0,
		0
	],
	[
		1578,
		65173,
		65174,
		65175,
		65176
	],
	[
		1579,
		65177,
		65178,
		65179,
		65180
	],
	[
		1580,
		65181,
		65182,
		65183,
		65184
	],
	[
		1581,
		65185,
		65186,
		65187,
		65188
	],
	[
		1582,
		65189,
		65190,
		65191,
		65192
	],
	[
		1583,
		65193,
		65194,
		0,
		0
	],
	[
		1584,
		65195,
		65196,
		0,
		0
	],
	[
		1585,
		65197,
		65198,
		0,
		0
	],
	[
		1586,
		65199,
		65200,
		0,
		0
	],
	[
		1587,
		65201,
		65202,
		65203,
		65204
	],
	[
		1588,
		65205,
		65206,
		65207,
		65208
	],
	[
		1589,
		65209,
		65210,
		65211,
		65212
	],
	[
		1590,
		65213,
		65214,
		65215,
		65216
	],
	[
		1591,
		65217,
		65218,
		65219,
		65220
	],
	[
		1592,
		65221,
		65222,
		65223,
		65224
	],
	[
		1593,
		65225,
		65226,
		65227,
		65228
	],
	[
		1594,
		65229,
		65230,
		65231,
		65232
	],
	[
		1601,
		65233,
		65234,
		65235,
		65236
	],
	[
		1602,
		65237,
		65238,
		65239,
		65240
	],
	[
		1603,
		65241,
		65242,
		65243,
		65244
	],
	[
		1604,
		65245,
		65246,
		65247,
		65248
	],
	[
		1605,
		65249,
		65250,
		65251,
		65252
	],
	[
		1606,
		65253,
		65254,
		65255,
		65256
	],
	[
		1607,
		65257,
		65258,
		65259,
		65260
	],
	[
		1608,
		65261,
		65262,
		0,
		0
	],
	[
		1609,
		65263,
		65264,
		64488,
		64489
	],
	[
		1610,
		65265,
		65266,
		65267,
		65268
	],
	[
		1662,
		64342,
		64343,
		64344,
		64345
	],
	[
		1670,
		64378,
		64379,
		64380,
		64381
	],
	[
		1688,
		64394,
		64395,
		0,
		0
	],
	[
		1705,
		64398,
		64399,
		64400,
		64401
	],
	[
		1711,
		64402,
		64403,
		64404,
		64405
	],
	[
		1740,
		64508,
		64509,
		64510,
		64511
	]
].forEach(([e, ...t]) => j.set(e, t));
var M = {
	1570: [65269, 65270],
	1571: [65271, 65272],
	1573: [65273, 65274],
	1575: [65275, 65276]
}, N = (e) => e >= 1552 && e <= 1562 || e >= 1611 && e <= 1631 || e === 1648 || e >= 1750 && e <= 1756 || e >= 1759 && e <= 1764 || e >= 1767 && e <= 1768 || e >= 1770 && e <= 1773, P = (e) => {
	let t = j.get(e);
	return e === 1600 || e === 8205 || t !== void 0 && t[2] !== 0;
}, F = (e) => e === 1600 || e === 8205 || j.has(e) && e !== 1569;
function I(e, t) {
	let n = [], r = (t, n) => {
		for (let r = t + n; r >= 0 && r < e.length; r += n) {
			let t = e[r];
			if (!N(t)) return t;
		}
	};
	for (let i = 0; i < e.length; i++) {
		let a = e[i], o = j.get(a);
		if (!o) {
			n.push({
				cp: a,
				source: String.fromCodePoint(a)
			});
			continue;
		}
		let s = r(i, -1), c = s !== void 0 && P(s), l = e[i + 1], u = a === 1604 && l !== void 0 ? M[l] : void 0;
		if (u) {
			let e = u[+!!c];
			if (t(e)) {
				n.push({
					cp: e,
					source: String.fromCodePoint(a, l)
				}), i++;
				continue;
			}
		}
		let d = r(i, 1), f = o[2] !== 0 && d !== void 0 && F(d), p = c ? f ? o[3] : o[1] : f ? o[2] : o[0];
		n.push({
			cp: p && t(p) ? p : a,
			source: String.fromCodePoint(a)
		});
	}
	return n;
}
var L = /[\p{L}\p{Nd}\p{Mc}]/u, R = /\p{Mn}/u, z = /\p{Zs}/u;
function B(e) {
	if (e >= 48 && e <= 57 || e >= 1776 && e <= 1785) return "EN";
	if (e >= 1632 && e <= 1641 || e === 1643 || e === 1644) return "AN";
	if (e === 43 || e === 45) return "ES";
	if (e === 35 || e === 36 || e === 37 || e >= 162 && e <= 165 || e === 176 || e === 177 || e === 8240 || e === 1642 || e >= 8352 && e <= 8399) return "ET";
	if (e === 44 || e === 46 || e === 47 || e === 58 || e === 160 || e === 1548) return "CS";
	if (e === 8206) return "L";
	if (e === 8207) return "R";
	if (N(e) || e >= 1425 && e <= 1479 && e !== 1470 && e !== 1472 && e !== 1475 && e !== 1478) return "NSM";
	if (e >= 1424 && e <= 1535 || e >= 1984 && e <= 2143 || e >= 64285 && e <= 64335 || e >= 67584 && e <= 69631) return "R";
	if (e >= 1536 && e <= 1983 || e >= 2144 && e <= 2303 || e >= 64336 && e <= 65023 || e >= 65136 && e <= 65279) return "AL";
	let t = String.fromCodePoint(e);
	return z.test(t) || e === 9 ? "WS" : R.test(t) ? "NSM" : L.test(t) ? "L" : "ON";
}
function V(e, t) {
	let n = e.slice(), r = n.length, i = t ? "R" : "L";
	for (let e = 0; e < r; e++) n[e] === "NSM" && (n[e] = e ? n[e - 1] : i);
	let a = i;
	for (let e = 0; e < r; e++) {
		let t = n[e];
		t === "L" || t === "R" || t === "AL" ? a = t : t === "EN" && a === "AL" && (n[e] = "AN");
	}
	for (let e = 0; e < r; e++) n[e] === "AL" && (n[e] = "R");
	for (let e = 1; e < r - 1; e++) {
		let t = n[e - 1], r = n[e + 1];
		n[e] === "ES" && t === "EN" && r === "EN" ? n[e] = "EN" : n[e] === "CS" && t === r && (t === "EN" || t === "AN") && (n[e] = t);
	}
	for (let e = 0; e < r; e++) {
		if (n[e] !== "ET") continue;
		let t = e;
		for (; t < r && n[t] === "ET";) t++;
		(n[e - 1] === "EN" || n[t] === "EN") && n.fill("EN", e, t), e = t;
	}
	for (let e = 0; e < r; e++) {
		let t = n[e];
		(t === "ES" || t === "ET" || t === "CS") && (n[e] = "ON");
	}
	a = i;
	for (let e = 0; e < r; e++) {
		let t = n[e];
		t === "L" || t === "R" ? a = t : t === "EN" && a === "L" && (n[e] = "L");
	}
	let o = (e) => e === "L" ? "L" : "R";
	for (let e = 0; e < r; e++) {
		if (n[e] !== "WS" && n[e] !== "ON") continue;
		let a = e;
		for (; a < r && (n[a] === "WS" || n[a] === "ON");) a++;
		let s = o(e ? n[e - 1] : i), c = o(a < r ? n[a] : i);
		n.fill(s === c ? s : t ? "R" : "L", e, a), e = a;
	}
	let s = n.map((e) => t === 0 ? e === "R" ? 1 : e === "AN" || e === "EN" ? 2 : 0 : e === "L" || e === "EN" || e === "AN" ? 2 : 1);
	for (let n = r - 1; n >= 0 && e[n] === "WS"; n--) s[n] = t;
	return s;
}
function H(e) {
	let t = e.map((e, t) => t), n = Math.max(0, ...e), r = Math.min(...e.filter((e) => e % 2 == 1), n + 1);
	for (let i = n; i >= r; i--) for (let n = 0; n < t.length; n++) {
		if (e[t[n]] < i) continue;
		let r = n;
		for (; r < t.length && e[t[r]] >= i;) r++;
		let a = t.slice(n, r).reverse();
		t.splice(n, a.length, ...a), n = r;
	}
	return t;
}
var U = {
	40: 41,
	41: 40,
	60: 62,
	62: 60,
	91: 93,
	93: 91,
	123: 125,
	125: 123,
	171: 187,
	187: 171,
	8249: 8250,
	8250: 8249
};
function W(e, t) {
	for (let t of e) {
		let e = B(t.codePointAt(0));
		if (e === "L") return 0;
		if (e === "R" || e === "AL") return 1;
	}
	return +(t === "rtl");
}
var G = (e) => e >= 11904 && e <= 40959 || e >= 44032 && e <= 55215 || e >= 63744 && e <= 64255 || e >= 65280 && e <= 65519 || e >= 131072 && e <= 201551;
function ee(e) {
	let t = /* @__PURE__ */ new Set(), n = (t) => e.some((e) => e.glyph(t) !== 0) || a(t) !== 0, r = (r, i) => {
		let o = [...r.replace(/\t/gu, " ")].map((e) => e.codePointAt(0));
		return (o.some((e) => e >= 1536 && e <= 1791) ? I(o, n) : o.map((e) => ({
			cp: e,
			source: String.fromCodePoint(e)
		}))).map(({ cp: n, source: r }) => {
			if (n === 10) return {
				cp: n,
				source: r,
				font: s,
				glyph: 0,
				width: 0,
				fakeBold: !1
			};
			for (let t of e) {
				let e = t.glyph(n);
				if (e) return {
					cp: n,
					source: r,
					font: t,
					glyph: e,
					width: t.advance(e) * i.size / 1e3,
					fakeBold: i.bold
				};
			}
			let o = i.bold ? c : s, l = a(n);
			if (!l) {
				if (n < 32 || n >= 8203 && n <= 8207 || n === 65279) return {
					cp: n,
					source: r,
					font: o,
					glyph: 0,
					width: 0,
					fakeBold: !1
				};
				t.add(r), l = 63;
			}
			return {
				cp: n,
				source: r,
				font: o,
				glyph: l,
				width: o.advance(l) * i.size / 1e3,
				fakeBold: !1
			};
		});
	}, i = (e, t) => {
		let n = e.length;
		for (; n > 0 && B(e[n - 1].cp) === "WS";) n--;
		let r = e.slice(0, n).filter((e) => e.glyph !== 0), i = e.slice(0, n).map((e) => e.source).join(""), o = V(r.map((e) => B(e.cp)), t), s = H(o), c = r.some((e, t) => s[t] !== t || e.source !== String.fromCodePoint(e.cp)), l = [];
		for (let e of s) {
			let t = r[e];
			if (o[e] % 2 == 1 && U[t.cp] !== void 0) {
				let e = U[t.cp], n = t.font.kind === "standard" ? a(e) : t.font.glyph(e);
				n && (t = {
					...t,
					glyph: n
				}, c = !0);
			}
			let n = l.at(-1);
			n && n.font === t.font && n.fakeBold === t.fakeBold ? (n.glyphs.push(t.glyph), n.sources.push(t.source), n.width += t.width) : l.push({
				font: t.font,
				fakeBold: t.fakeBold,
				glyphs: [t.glyph],
				sources: [t.source],
				width: t.width
			});
		}
		return {
			runs: l,
			width: l.reduce((e, t) => e + t.width, 0),
			logical: i,
			reordered: c
		};
	};
	return {
		missing: t,
		measure(e, t) {
			let n = 0, i = 0;
			for (let a of r(e, t)) a.cp === 10 ? (n = Math.max(n, i), i = 0) : i += a.width;
			return Math.max(n, i);
		},
		lines(e, t, n, a) {
			let o = r(e, n), s = W(e, a), c = [], l = [], u = 0, d = -1;
			for (let e = 0; e < o.length; e++) {
				let n = o[e];
				if (n.cp === 10) {
					c.push(i(l, s)), l = [], u = 0, d = -1;
					continue;
				}
				let r = B(n.cp) === "WS";
				if (l.length && !r && u + n.width > t + .001) {
					if (d >= 0) {
						let e = l.slice(d + 1);
						c.push(i(l.slice(0, d + 1), s)), l = e;
					} else c.push(i(l, s)), l = [];
					for (; l.length && B(l[0].cp) === "WS";) l.shift();
					u = l.reduce((e, t) => e + t.width, 0), d = -1, l.forEach((e, t) => {
						(B(e.cp) === "WS" || G(e.cp)) && (d = t);
					});
				}
				if (!l.length && r) continue;
				l.push(n), u += n.width;
				let a = o[e + 1];
				(r || n.cp === 45 || n.cp === 47 || G(n.cp) || a !== void 0 && G(a.cp)) && (d = l.length - 1);
			}
			return c.push(i(l, s)), c;
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/pdf-export.js
var K = {
	A4: [595.28, 841.89],
	A3: [841.89, 1190.55],
	Letter: [612, 792],
	Legal: [612, 1008]
};
function te(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : {
		top: 36,
		right: 36,
		bottom: 36,
		left: 36,
		...e
	};
}
var q = (e, t) => ({
	role: e,
	kids: [],
	refs: [],
	...t !== void 0 && { attributes: t }
});
function J(e, t = {}, n = {}) {
	let r = n.warn ?? (() => void 0), i = (e) => Array.isArray(e);
	if (t.subsetFonts === !1) throw RangeError("PDF fonts are always subset; subsetFonts: false is not supported.");
	let a = (e) => {
		let n = t.fontFallbacks?.indexOf(e.family) ?? -1;
		return n < 0 ? 2 ** 53 - 1 : n;
	}, o = ee([...[...t.fonts ?? []].map((e, t) => ({
		face: e,
		order: t
	})).sort((e, t) => a(e.face) - a(t.face) || e.order - t.order).map(({ face: e }) => e.src), ...t.font === void 0 ? [] : i(t.font) ? t.font : [t.font]].map((e) => p(e))), s = e.direction ?? "ltr", c = s === "rtl", l = t.tagged !== !1, u = typeof t.pageSize == "string" || t.pageSize === void 0 ? K[t.pageSize ?? "A4"] ?? K.A4 : t.pageSize, [d, f] = [Math.min(u[0], u[1]), Math.max(u[0], u[1])], [m, h] = t.orientation === "landscape" ? [f, d] : [d, f], g = te(t.margins), _ = m - g.left - g.right;
	if (_ < 72 || h - g.top - g.bottom < 144) throw RangeError("The PDF margins leave no room for the table.");
	let v = t.fit === "none" ? Math.min(4, Math.max(.25, t.scale ?? 1)) : 1, y = (t.fontSize ?? 9) * v, b = {
		noRows: t.labels?.noRows ?? "No rows",
		continued: t.labels?.continued ?? "continued on next page",
		page: t.labels?.page ?? ((e, t) => `Page ${e} of ${t}`)
	}, x = t.title ?? e.title, S = e.columns, C = 1.25, w = e.rows.slice(0, 1e3), T = e.header?.rows.at(-1) ?? S.map((e) => e.label), E = (e, t) => {
		let n = {
			size: t,
			bold: !0
		}, r = {
			size: t,
			bold: !1
		}, i = o.measure(T[e] ?? S[e]?.label ?? "", n);
		for (let t of w) {
			let a = t.text[e] ?? "";
			if (!a) continue;
			let s = t.kind === "leaf" ? r : n;
			i = Math.max(i, o.measure(a, s) + (e === 0 && t.kind !== "leaf" ? t.level * 10 : 0));
		}
		return Math.min(_ * .45, Math.max(t * 3, i + 6));
	}, D = S.map((e, t) => E(t, y)), O = t.fitMode ?? (t.horizontalOverflow === "paginate" ? "splitColumns" : "fitWidth");
	if (t.fit === "none" && t.fitMode === void 0 && (O = t.horizontalOverflow === "paginate" ? "splitColumns" : "clip"), O === "fitWidth" && S.length) {
		let e = _ / D.reduce((e, t) => e + t, 0);
		e < 1 && t.minFontSize !== void 0 && y * e < t.minFontSize && (r("pdf-min-font-size"), t.horizontalOverflow === "paginate" && (O = "splitColumns"));
	}
	let j = y, M;
	if (!S.length) M = [{
		indexes: [],
		widths: []
	}];
	else if (O === "fitWidth") {
		let e = _ / D.reduce((e, t) => e + t, 0);
		e < 1 && (j = Math.max(t.minFontSize ?? y * .55, y * e)), M = [{
			indexes: S.map((e, t) => t),
			widths: D.map((t) => t * e)
		}];
	} else if (O === "clip") {
		let e = [], t = 0;
		S.forEach((n, i) => {
			let a = D[i];
			!e.length || t + a <= _ + .01 ? (e.push(i), t += Math.min(a, _)) : r("pdf-columns-clipped", n.id);
		}), M = [{
			indexes: e,
			widths: e.map((e) => Math.min(D[e], _))
		}];
	} else if (D.reduce((e, t) => e + t, 0) <= _ + .01) M = [{
		indexes: S.map((e, t) => t),
		widths: D
	}];
	else {
		let e = t.repeatColumns ?? t.keyColumns ?? [S[0].id], n = S.flatMap((t, n) => e.includes(t.id) ? [n] : []), i = n.map((e) => D[e]), a = i.reduce((e, t) => e + t, 0);
		a > _ / 2 && (i = i.map((e) => e * _ / 2 / a)), n.length === S.length && (n = [], i = []);
		let o = _ - i.reduce((e, t) => e + t, 0);
		M = [];
		let s = [], c = 0, l = () => {
			M.push({
				indexes: [...n, ...s],
				widths: [...i, ...s.map((e) => Math.min(D[e], o))]
			}), s = [], c = 0;
		};
		S.forEach((e, t) => {
			if (n.includes(t)) return;
			(D[t] >= _ * .45 - .01 || D[t] > o + .01) && r("pdf-column-shrunk", e.id);
			let i = Math.min(D[t], o);
			s.length && c + i > o + .01 && l(), s.push(t), c += i;
		}), (s.length || !M.length) && l();
	}
	let N = j * C, P = t.footer || t.pageNumbers !== !1 ? j + 8 : 0, F = h - g.top, I = g.bottom + P, L = j * 1.6, R = x ? o.lines(x, _, {
		size: L,
		bold: !0
	}, s) : [], z = R.length ? R.length * L * C + 6 : 0, B = t.repeatHeader !== !1, V = q("Document"), H = [], U;
	l && R.length && (U = q("H1"), V.kids.push(U));
	let W = (e, t) => c ? g.left + _ - e - t : g.left + e, G = (e, t, n, r) => e === "" ? [] : o.lines(e, Math.max(j, t - 6 - r), {
		size: j,
		bold: n
	}, s);
	if (M.forEach((n, r) => {
		let i = [];
		n.widths.reduce((e, t, n) => (i[n] = e, e + t), 0);
		let a = n.widths.reduce((e, t) => e + t, 0), c = n.indexes.map((e) => S[e].id), u = l ? q("Table", t.tableSummary ? `<< /O /Table /Summary ${Q(t.tableSummary)} >>` : void 0) : void 0;
		u && V.kids.push(u);
		let d = u ? q("THead") : void 0, f = u ? q("TBody") : void 0;
		d && e.header && u.kids.push(d), f && u.kids.push(f);
		let p = [], m = e.header?.rows ?? [], h = e.header?.merges ?? [], v = /* @__PURE__ */ new Set();
		m.forEach((e, t) => {
			n.indexes.forEach((r, i) => {
				if (v.has(`${t}:${i}`)) return;
				let a = h.find((e) => e.firstRow <= t && t <= e.lastRow && e.firstColumn <= r && r <= e.lastColumn), o = 1, s = 1, c = e[r] ?? "";
				if (a) {
					for (; i + o < n.indexes.length && n.indexes[i + o] === r + o && r + o <= a.lastColumn;) o++;
					s = a.lastRow - t + 1, c = m[a.firstRow]?.[a.firstColumn] ?? c;
					for (let e = t; e < t + s; e++) for (let t = i; t < i + o; t++) v.add(`${e}:${t}`);
				}
				p.push({
					row: t,
					position: i,
					colSpan: o,
					rowSpan: s,
					text: c
				});
			});
		});
		let y = (e, t) => n.widths.slice(e, e + t).reduce((e, t) => e + t, 0), x = p.map((e) => ({
			...e,
			lines: G(e.text, y(e.position, e.colSpan), !0, 0)
		})), C = m.map((e, t) => Math.max(N + 4, ...x.filter((e) => e.row === t && e.rowSpan === 1).map((e) => e.lines.length * N + 4))), w = C.reduce((e, t) => e + t, 0), T = /* @__PURE__ */ new Map();
		d && m.forEach((e, t) => {
			let n = q("TR");
			d.kids.push(n);
			for (let e of p.filter((e) => e.row === t)) {
				let t = q("TH", `<< /O /Table /Scope /Column${e.colSpan > 1 ? ` /ColSpan ${e.colSpan}` : ""}${e.rowSpan > 1 ? ` /RowSpan ${e.rowSpan}` : ""} >>`);
				n.kids.push(t), T.set(e, t);
			}
		});
		let E, D = 0, O = !0, k = () => {
			if (E = {
				cells: [],
				fills: [],
				rules: [],
				summary: {
					chunk: r,
					columns: c,
					header: "none",
					rows: [],
					continued: !1
				}
			}, H.push(E), D = F, R.length && (E.cells.push({
				x: g.left,
				top: D,
				width: _,
				lines: R,
				align: "start",
				size: L,
				indent: 0,
				gray: 0,
				node: H.length === 1 ? U : void 0
			}), D -= z), m.length && (O || B)) {
				E.summary.header = O ? "table" : "repeated";
				let e = C.map((e, t) => D - C.slice(0, t).reduce((e, t) => e + t, 0));
				E.fills.push({
					x: W(0, a),
					y: D - w,
					width: a,
					height: w,
					gray: .9
				});
				for (let n of x) {
					let r = y(n.position, n.colSpan), a = e[n.row], o = C.slice(n.row, n.row + n.rowSpan).reduce((e, t) => e + t, 0), s = W(i[n.position], r);
					E.cells.push({
						x: s,
						top: a,
						width: r,
						lines: n.lines,
						align: "center",
						size: j,
						indent: 0,
						gray: 0,
						node: O ? T.get(n) : void 0
					}), t.gridLines !== !1 && Y(E, s, a - o, r, o);
				}
				D -= w;
			}
			O = !1;
		}, A = () => F - z - (m.length && B ? w : 0) - I;
		if (k(), !e.rows.length) {
			let e = o.lines(b.noRows, a, {
				size: j,
				bold: !1
			}, s), t = l ? q("P") : void 0;
			t && V.kids.push(t), E.cells.push({
				x: W(0, a),
				top: D - 2,
				width: a,
				lines: e,
				align: "center",
				size: j,
				indent: 0,
				gray: .35,
				node: t
			});
		}
		e.rows.forEach((e, r) => {
			let c = e.kind !== "leaf", l = n.indexes.map((t, r) => {
				let i = r === 0 && e.kind !== "leaf" ? e.level * 10 : 0;
				return {
					columnIndex: t,
					position: r,
					indent: i,
					lines: G(e.text[t] ?? "", n.widths[r], c, i)
				};
			}), u = f ? q("TR") : void 0;
			u && f.kids.push(u);
			let d = l.map(() => u ? q("TD") : void 0);
			if (u) for (let e of d) u.kids.push(e);
			let p = Math.max(1, ...l.map((e) => e.lines.length)), m = 0;
			for (; m < p;) {
				let c = p - m, u = Math.floor((D - I - 4) / N), f = Math.floor((A() - 4) / N), h;
				if (u >= c) h = c;
				else if (u < f && (c <= f || u < 2)) {
					k();
					continue;
				} else h = Math.max(1, u - 1);
				let g = h * N + 4, _ = D, v = e.kind === "group" ? .93 : e.kind === "leaf" ? void 0 : .96;
				if (v !== void 0 && E.fills.push({
					x: W(0, a),
					y: _ - g,
					width: a,
					height: g,
					gray: v
				}), l.forEach((r, a) => {
					let o = n.widths[a], s = W(i[a], o), c = S[r.columnIndex].align === "end" && e.kind === "leaf" || e.kind !== "leaf" && a > 0 ? "end" : "start";
					E.cells.push({
						x: s,
						top: _ - 2,
						width: o,
						lines: r.lines.slice(m, m + h),
						align: c,
						size: j,
						indent: r.indent,
						gray: 0,
						node: d[a]
					}), t.gridLines !== !1 && Y(E, s, _ - g, o, g);
				}), E.summary.rows.at(-1) !== r && E.summary.rows.push(r), D -= g, m += h, m < p) {
					let e = o.lines(b.continued, a, {
						size: j * .85,
						bold: !1
					}, s);
					E.cells.push({
						x: W(0, a),
						top: D - 1,
						width: a,
						lines: e,
						align: "end",
						size: j * .85,
						indent: 0,
						gray: .4,
						node: void 0
					}), E.summary.continued = !0, k();
				}
			}
		});
	}), o.missing.size && r("pdf-missing-glyphs"), t.coverPage) {
		let e = {
			cells: [],
			fills: [],
			rules: [],
			summary: {
				chunk: 0,
				columns: [],
				header: "none",
				rows: [],
				continued: !1
			}
		}, n = l ? q("H1") : void 0;
		n && V.kids.unshift(n);
		let r = o.lines(t.coverPage.title, _, {
			size: j * 2.4,
			bold: !0
		}, s);
		if (e.cells.push({
			x: g.left,
			top: h * .6,
			width: _,
			lines: r,
			align: "start",
			size: j * 2.4,
			indent: 0,
			gray: 0,
			node: n
		}), t.coverPage.subtitle) {
			let n = o.lines(t.coverPage.subtitle, _, {
				size: j * 1.2,
				bold: !1
			}, s);
			e.cells.push({
				x: g.left,
				top: h * .6 - r.length * j * 2.4 * C - 8,
				width: _,
				lines: n,
				align: "start",
				size: j * 1.2,
				indent: 0,
				gray: .3,
				node: void 0
			});
		}
		H.unshift(e);
	}
	let J = t.date ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), X = (e, t) => e.replaceAll("{page}", String(t + 1)).replaceAll("{pages}", String(H.length)).replaceAll("{date}", J);
	H.forEach((e, n) => {
		let r = g.bottom + j, i = t.footer ? o.lines(X(t.footer, n), _ * .6, {
			size: j * .9,
			bold: !1
		}, s) : [];
		if (t.header) {
			let r = o.lines(X(t.header, n), _, {
				size: j * .9,
				bold: !1
			}, s);
			e.cells.push({
				x: g.left,
				top: h - g.top + j * 1.4,
				width: _,
				lines: r.slice(0, 1),
				align: "start",
				size: j * .9,
				indent: 0,
				gray: .3,
				node: void 0
			});
		}
		if (i.length && e.cells.push({
			x: g.left,
			top: r,
			width: _,
			lines: i.slice(0, 1),
			align: "start",
			size: j * .9,
			indent: 0,
			gray: .3,
			node: void 0
		}), t.pageNumbers !== !1) {
			let t = o.lines(b.page(n + 1, H.length), _, {
				size: j * .9,
				bold: !1
			}, s);
			e.cells.push({
				x: g.left,
				top: r,
				width: _,
				lines: t,
				align: "end",
				size: j * .9,
				indent: 0,
				gray: .3,
				node: void 0
			});
		}
	});
	let Z = t.security, $ = Z && (Z.userPassword || Z.ownerPassword || Z.permissions) ? A(Z) : void 0;
	for (let e of k(Z ?? {})) r(e);
	return {
		bytes: oe(H, {
			encryption: $,
			width: m,
			height: h,
			tagged: l,
			document: V,
			title: x ?? "",
			lang: t.lang ?? e.locale ?? "en",
			author: t.author,
			subject: t.subject,
			rtl: c,
			padX: 3,
			watermark: t.watermark
		}),
		pageCount: H.length,
		pages: H.map(({ summary: e }) => ({ ...e })),
		width: m,
		height: h,
		fontSize: j
	};
}
function Y(e, t, n, r, i) {
	e.rules.push({
		x1: t,
		y1: n,
		x2: t + r,
		y2: n
	}, {
		x1: t,
		y1: n + i,
		x2: t + r,
		y2: n + i
	}, {
		x1: t,
		y1: n,
		x2: t,
		y2: n + i
	}, {
		x1: t + r,
		y1: n,
		x2: t + r,
		y2: n + i
	});
}
var X = new TextEncoder(), Z = (e) => {
	let t = e.toFixed(2);
	return t.includes(".") ? t.replace(/\.?0+$/u, "") || "0" : t;
};
function Q(e) {
	if (/^[\x20-\x7e]*$/u.test(e)) return `(${e.replace(/[\\()]/gu, (e) => `\\${e}`)})`;
	let t = "FEFF";
	for (let n = 0; n < e.length; n++) t += e.charCodeAt(n).toString(16).padStart(4, "0").toUpperCase();
	return `<${t}>`;
}
function $(e) {
	let t = "(";
	for (let n of e) t += n === 40 || n === 41 || n === 92 ? `\\${String.fromCharCode(n)}` : n >= 32 && n < 127 ? String.fromCharCode(n) : `\\${n.toString(8).padStart(3, "0")}`;
	return `${t})`;
}
function ne(e) {
	let t = "";
	for (let n = 0; n < e.length; n++) t += e.charCodeAt(n).toString(16).padStart(4, "0").toUpperCase();
	return t;
}
function re(e) {
	return e.replace(/[<>&"']/gu, (e) => `&#${e.charCodeAt(0)};`);
}
function ie(e, t, n) {
	let r = [];
	for (let i of n) {
		if (typeof i == "string") {
			r.push(ae(i, (n) => e.encrypt(t, n)));
			continue;
		}
		let n = e.encrypt(t, i), a = r[r.length - 1];
		typeof a == "string" && (r[r.length - 1] = a.replace(/\/Length \d+/u, `/Length ${n.length}`)), r.push(n);
	}
	return r;
}
function ae(e, t) {
	let n = (e) => `<${[...t(e)].map((e) => e.toString(16).padStart(2, "0")).join("").toUpperCase()}>`, r = "";
	for (let t = 0; t < e.length;) {
		let i = e[t];
		if ((i === "<" || i === ">") && e[t + 1] === i) r += i + i, t += 2;
		else if (i === "(") {
			let i = [];
			for (t++; t < e.length && e[t] !== ")";) e[t] === "\\" && t++, i.push(e.charCodeAt(t++) & 255);
			t++, r += n(Uint8Array.from(i));
		} else if (i === "<") {
			let i = e.indexOf(">", t), a = e.slice(t + 1, i);
			r += n(Uint8Array.from(a.match(/../gu) ?? [], (e) => parseInt(e, 16))), t = i + 1;
		} else r += i, t++;
	}
	return r;
}
function oe(t, n) {
	let r = /* @__PURE__ */ new Map();
	for (let e of t) for (let t of e.cells) for (let e of t.lines) for (let t of e.runs) {
		let e = r.get(t.font);
		e || r.set(t.font, e = {
			resource: `F${r.size + 1}`,
			glyphs: /* @__PURE__ */ new Map()
		}), t.glyphs.forEach((n, r) => {
			e.glyphs.has(n) || e.glyphs.set(n, t.sources[r] ?? "");
		});
	}
	let i = 3, a = t.map(() => i++), o = t.map(() => i++), s = /* @__PURE__ */ new Map();
	for (let e of r.keys()) s.set(e, i), i += e.kind === "embedded" ? 5 : 1;
	let c = [], l = /* @__PURE__ */ new Map(), u = 0;
	if (n.tagged) {
		let e = (t) => {
			t.number = i++, c.push(t);
			for (let n of t.kids) l.set(n, t), e(n);
		};
		e(n.document), u = i++;
	}
	let d = n.watermark ? i++ : 0, f = n.watermark ? i++ : 0, p = i++, m = i++, h = n.encryption ? i++ : 0, g = i, _ = /* @__PURE__ */ new Map(), v = (e, ...t) => _.set(e, t), y = (e, t) => [
		`<< ${e} /Length ${t.length} >>\nstream\n`,
		t,
		"\nendstream"
	], b = [];
	if (t.forEach((e, t) => {
		let i = [], c = [], l = n.watermark, u = () => {
			if (!l || !l.text) return [];
			let e = Math.max(6, l.fontSize ?? 72), t = (l.angle ?? 45) * Math.PI / 180, r = Math.cos(t), i = Math.sin(t), a = l.text.length * e * .6, o = n.width / 2 - r * a / 2 + i * e * .35, s = n.height / 2 - i * a / 2 - r * e * .35, c = /^#([0-9a-f]{6})$/iu.exec(l.color ?? "#808080")?.[1] ?? "808080", [u, d, f] = [
				0,
				2,
				4
			].map((e) => Z(parseInt(c.slice(e, e + 2), 16) / 255));
			return [
				`/Artifact BMC q /WmGs gs ${u} ${d} ${f} rg`,
				`BT /WmF ${Z(e)} Tf ${Z(r)} ${Z(i)} ${Z(-i)} ${Z(r)} ${Z(o)} ${Z(s)} Tm ${Q(l.text.replace(/[^\x20-\x7e]/gu, "?"))} Tj ET`,
				"Q EMC"
			];
		};
		if (l?.layer !== "above" && i.push(...u()), e.fills.length) {
			i.push("/Artifact BMC");
			for (let t of e.fills) i.push(`${Z(t.gray)} g ${Z(t.x)} ${Z(t.y)} ${Z(t.width)} ${Z(t.height)} re f`);
			i.push("EMC");
		}
		if (e.rules.length) {
			i.push("/Artifact BMC 0.6 G 0.4 w");
			let t = /* @__PURE__ */ new Set();
			for (let n of e.rules) {
				let e = `${Z(n.x1)} ${Z(n.y1)} m ${Z(n.x2)} ${Z(n.y2)} l`;
				t.has(e) || (t.add(e), i.push(`${e} S`));
			}
			i.push("EMC");
		}
		for (let a of e.cells) {
			if (!a.lines.length) continue;
			if (a.node && n.tagged) {
				if (a.node.refs.push({
					page: t,
					mcid: c.length
				}), i.push(`/${a.node.role} << /MCID ${c.length} >> BDC`), c.push(a.node), a.lines.some((e) => e.reordered)) {
					let e = a.lines.map((e) => e.logical).join(" ");
					a.node.actualText = a.node.actualText ? `${a.node.actualText} ${e}` : e;
				}
			} else i.push("/Artifact BMC");
			i.push(`${Z(a.gray)} g`);
			let e = a.size * 1.25;
			a.lines.forEach((t, o) => {
				let s = a.top - o * e - a.size * .95, c = a.width - n.padX * 2 - a.indent, l = Math.max(0, c - t.width), u = n.rtl ? a.align === "end" ? 0 : a.align === "center" ? l / 2 : l : a.align === "end" ? l : a.align === "center" ? l / 2 : 0, d = a.x + n.padX + (n.rtl ? 0 : a.indent) + u;
				for (let e of t.runs) {
					let t = r.get(e.font).resource, n = e.font.kind === "embedded" ? `<${e.glyphs.map((e) => e.toString(16).padStart(4, "0")).join("")}>` : $(e.glyphs), o = e.fakeBold ? ` 2 Tr ${Z(a.size * .03)} w ${Z(a.gray)} G` : "";
					i.push(`BT /${t} ${Z(a.size)} Tf${o} 1 0 0 1 ${Z(d)} ${Z(s)} Tm ${n} Tj${e.fakeBold ? " 0 Tr" : ""} ET`), d += e.width;
				}
			}), i.push("EMC");
		}
		l?.layer === "above" && i.push(...u()), v(o[t], ...y("", X.encode(i.join("\n")))), b.push(`${t} [${c.map((e) => `${e.number} 0 R`).join(" ")}]`);
		let p = [...r.entries()].map(([e, t]) => `/${t.resource} ${s.get(e)} 0 R`).join(" ");
		v(a[t], `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${Z(n.width)} ${Z(n.height)}] /Resources << /Font << ${p}${n.watermark ? ` /WmF ${d} 0 R` : ""} >>${n.watermark ? ` /ExtGState << /WmGs ${f} 0 R >>` : ""} >> /Contents ${o[t]} 0 R${n.tagged ? ` /StructParents ${t} /Tabs /S` : ""} >>`);
	}), n.watermark) {
		v(d, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
		let e = Math.min(1, Math.max(0, n.watermark.opacity ?? .15));
		v(f, `<< /Type /ExtGState /ca ${Z(e)} /CA ${Z(e)} >>`);
	}
	for (let [t, n] of r) {
		let r = s.get(t);
		if (t.kind === "standard") {
			v(r, `<< /Type /Font /Subtype /Type1 /BaseFont /${t.name} /Encoding /WinAnsiEncoding >>`);
			continue;
		}
		let i = t, a = [...n.glyphs.keys()].sort((e, t) => e - t), o = e(X.encode(`${t.name}:${a.join(",")}`)), c = "";
		for (let e = 0, t = o; e < 6; e++, t = Math.floor(t / 26)) c += String.fromCharCode(65 + t % 26);
		let l = `${c}+${t.name}`, u = i.subset(new Set(a)), d = a.map((e) => `${e} [${i.advance(e)}]`).join(" "), f = a.filter((e) => n.glyphs.get(e)), p = [];
		for (let e = 0; e < f.length; e += 100) {
			let t = f.slice(e, e + 100);
			p.push(`${t.length} beginbfchar\n${t.map((e) => `<${e.toString(16).padStart(4, "0")}> <${ne(n.glyphs.get(e))}>`).join("\n")}\nendbfchar`);
		}
		let m = `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n${p.join("\n")}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`, [h, g, _, b] = [
			r + 1,
			r + 2,
			r + 3,
			r + 4
		];
		v(r, `<< /Type /Font /Subtype /Type0 /BaseFont /${l} /Encoding /Identity-H /DescendantFonts [${h} 0 R] /ToUnicode ${b} 0 R >>`), v(h, `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${l} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${g} 0 R /DW 1000 /W [${d}] /CIDToGIDMap /Identity >>`), v(g, `<< /Type /FontDescriptor /FontName /${l} /Flags 4 /FontBBox [${t.bbox.join(" ")}] /ItalicAngle ${Z(t.italicAngle)} /Ascent ${t.ascent} /Descent ${t.descent} /CapHeight ${t.capHeight} /StemV 80 /FontFile2 ${_} 0 R >>`), v(_, ...y(`/Length1 ${u.length}`, u)), v(b, ...y("", X.encode(m)));
	}
	if (n.tagged) {
		for (let e of c) {
			let t = l.get(e), n = [...e.kids.map((e) => `${e.number} 0 R`), ...e.refs.map((e) => `<< /Type /MCR /Pg ${a[e.page]} 0 R /MCID ${e.mcid} >>`)];
			v(e.number, `<< /Type /StructElem /S /${e.role} /P ${t ? `${t.number} 0 R` : `${u} 0 R`}${n.length ? ` /K [${n.join(" ")}]` : ""}${e.attributes ? ` /A ${e.attributes}` : ""}${e.actualText ? ` /ActualText ${Q(e.actualText)}` : ""} >>`);
		}
		v(u, `<< /Type /StructTreeRoot /K ${n.document.number} 0 R /ParentTree << /Nums [${b.join(" ")}] >> /ParentTreeNextKey ${t.length} >>`);
	}
	v(m, ...y("/Type /Metadata /Subtype /XML", X.encode(`<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:pdf="http://ns.adobe.com/pdf/1.3/"><dc:format>application/pdf</dc:format><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${re(n.title)}</rdf:li></rdf:Alt></dc:title>${n.author ? `<dc:creator><rdf:Seq><rdf:li>${re(n.author)}</rdf:li></rdf:Seq></dc:creator>` : ""}<pdf:Producer>WarGrid</pdf:Producer></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="r"?>`))), v(p, `<< /Title ${Q(n.title)}${n.author ? ` /Author ${Q(n.author)}` : ""}${n.subject ? ` /Subject ${Q(n.subject)}` : ""} /Producer (WarGrid) /Creator (WarGrid) >>`), v(2, `<< /Type /Pages /Kids [${a.map((e) => `${e} 0 R`).join(" ")}] /Count ${t.length} >>`), v(1, `<< /Type /Catalog /Pages 2 0 R /Metadata ${m} 0 R /Lang ${Q(n.lang)} /ViewerPreferences << /DisplayDocTitle true${n.rtl ? " /Direction /R2L" : ""} >>${n.tagged ? ` /MarkInfo << /Marked true >> /StructTreeRoot ${u} 0 R` : ""} >>`);
	let x = [], S = 0, C = (e) => {
		let t = typeof e == "string" ? X.encode(e) : e;
		x.push(t), S += t.length;
	};
	C("%PDF-1.7\n%"), C(Uint8Array.of(226, 227, 207, 211, 10));
	let w = [];
	for (let e = 1; e < g; e++) {
		w[e] = S, C(`${e} 0 obj\n`);
		let t = _.get(e) ?? ["null"];
		for (let r of n.encryption ? ie(n.encryption, e, t) : t) C(r);
		C("\nendobj\n");
	}
	n.encryption && (w[h] = S, C(`${h} 0 obj\n${n.encryption.dictionary}\nendobj\n`));
	let T = S;
	C(`xref\n0 ${g}\n0000000000 65535 f \n`);
	for (let e = 1; e < g; e++) C(`${String(w[e]).padStart(10, "0")} 00000 n \n`);
	let E = new Uint8Array(S), D = 0;
	for (let e of x) E.set(e, D), D += e.length;
	let O = n.encryption?.idHex ?? [
		e(E),
		e(E.subarray(0, E.length >> 1)),
		E.length,
		g
	].map((e) => (e >>> 0).toString(16).padStart(8, "0")).join(""), k = X.encode(`trailer\n<< /Size ${g} /Root 1 0 R /Info ${p} 0 R${n.encryption ? ` /Encrypt ${h} 0 R` : ""} /ID [<${O}> <${O}>] >>\nstartxref\n${T}\n%%EOF\n`), A = new Uint8Array(E.length + k.length);
	return A.set(E), A.set(k, E.length), A;
}
function se() {
	return {
		id: "pdf",
		label: "PDF",
		extension: "pdf",
		mimeType: "application/pdf",
		binary: !0,
		capabilities: {
			groupedHeaders: !0,
			totals: !0
		},
		begin: () => ({ rows: [] }),
		writeRows: (e, t) => {
			e.rows.push(...t);
		},
		end: (e, t) => {
			let n = t.options.pdf ?? {};
			return J({
				columns: t.columns,
				header: t.header,
				rows: e.rows,
				direction: t.direction,
				locale: t.locale,
				title: n.title ?? t.title
			}, n, { warn: (e, n) => t.warn(e, n) }).bytes;
		}
	};
}
export { se as createPdfExportAdapter };
