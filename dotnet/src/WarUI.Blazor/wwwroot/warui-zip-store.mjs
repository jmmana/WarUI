// ../gemini-lote3/packages/core/dist/grid/zip-store.js
var e = new TextEncoder(), t = Uint32Array.from({ length: 256 }, (e, t) => {
	let n = t;
	for (let e = 0; e < 8; e++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1;
	return n;
});
function n(e, n = 0) {
	let r = (n ^ 0xffffffff) >>> 0;
	for (let n of e) r = (t[(r ^ n) & 255] ?? 0) ^ r >>> 8;
	return (r ^ 0xffffffff) >>> 0;
}
function r(t) {
	let r = Object.entries(t).map(([t, r]) => {
		let i = typeof r == "string" ? e.encode(r) : r;
		return {
			name: e.encode(t),
			bytes: i,
			crc: n(i)
		};
	}), i = r.reduce((e, t) => e + 30 + t.name.length + t.bytes.length, 0), a = r.reduce((e, t) => e + 46 + t.name.length, 0), o = i + a + 22;
	if (o > 0xffffffff || r.length > 65535) throw RangeError("Workbook exceeds the ZIP32 size limit.");
	let s = new Uint8Array(o), c = new DataView(s.buffer), l = 0, u = i;
	for (let { name: e, bytes: t, crc: n } of r) c.setUint32(l, 67324752, !0), c.setUint16(l + 4, 20, !0), c.setUint16(l + 6, 2048, !0), c.setUint16(l + 12, 33, !0), c.setUint32(l + 14, n, !0), c.setUint32(l + 18, t.length, !0), c.setUint32(l + 22, t.length, !0), c.setUint16(l + 26, e.length, !0), s.set(e, l + 30), s.set(t, l + 30 + e.length), c.setUint32(u, 33639248, !0), c.setUint16(u + 4, 20, !0), c.setUint16(u + 6, 20, !0), c.setUint16(u + 8, 2048, !0), c.setUint16(u + 14, 33, !0), c.setUint32(u + 16, n, !0), c.setUint32(u + 20, t.length, !0), c.setUint32(u + 24, t.length, !0), c.setUint16(u + 28, e.length, !0), c.setUint32(u + 42, l, !0), s.set(e, u + 46), l += 30 + e.length + t.length, u += 46 + e.length;
	return c.setUint32(u, 0x6054b50, !0), c.setUint16(u + 8, r.length, !0), c.setUint16(u + 10, r.length, !0), c.setUint32(u + 12, a, !0), c.setUint32(u + 16, i, !0), s;
}
export { r as n, n as t };
