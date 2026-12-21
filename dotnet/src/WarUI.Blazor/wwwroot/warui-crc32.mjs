// packages/components/dist/components/pivot-grid/pivot-export-color.js
var e = (e, t, n) => "FF" + [
	e,
	t,
	n
].map((e) => Math.round(e).toString(16).toUpperCase().padStart(2, "0")).join(""), t = (() => {
	let e = /* @__PURE__ */ new Uint32Array(256);
	for (let t = 0; t < 256; t++) {
		let n = t;
		for (let e = 0; e < 8; e++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1;
		e[t] = n >>> 0;
	}
	return e;
})();
function n(e) {
	let n = 0xffffffff;
	for (let r of e) n = t[(n ^ r) & 255] ^ n >>> 8;
	return (n ^ 0xffffffff) >>> 0;
}
export { e as n, n as t };
