// packages/components/dist/base/crc32.js
var e = (() => {
	let e = /* @__PURE__ */ new Uint32Array(256);
	for (let t = 0; t < 256; t++) {
		let n = t;
		for (let e = 0; e < 8; e++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1;
		e[t] = n >>> 0;
	}
	return e;
})();
function t(t) {
	let n = 0xffffffff;
	for (let r of t) n = e[(n ^ r) & 255] ^ n >>> 8;
	return (n ^ 0xffffffff) >>> 0;
}
export { t };
