// packages/components/dist/components/image-viewer/image-tools.js
var e = {
	ffd8ff: "image/jpeg",
	"89504e": "image/png",
	474946: "image/gif",
	524946: "image/webp"
};
function t(t) {
	return e[[...t.slice(0, 3)].map((e) => e.toString(16).padStart(2, "0")).join("")];
}
function n(e) {
	let t = new DataView(e), n = {};
	try {
		if (t.getUint16(0) !== 65496) return n;
		let e = 2;
		for (; e + 4 < t.byteLength;) {
			let i = t.getUint16(e), a = t.getUint16(e + 2);
			if (i === 65505 && t.getUint32(e + 4) === 0x45786966) {
				r(t, e + 10, n);
				break;
			}
			if ((i & 65280) != 65280) break;
			e += 2 + a;
		}
	} catch {
		return {};
	}
	return n;
}
function r(e, t, n) {
	let r = e.getUint16(t) === 18761, i = (n) => e.getUint16(t + n, r), a = (n) => e.getUint32(t + n, r), o = (n, r) => {
		let i = r > 4 ? a(n + 8) : n + 8, o = "";
		for (let n = 0; n < r - 1; n++) o += String.fromCharCode(e.getUint8(t + i + n));
		return o.trim();
	}, s = (e, t) => a(e + t * 8) / (a(e + t * 8 + 4) || 1), c = (e) => Array.from({ length: i(e) }, (t, n) => {
		let r = e + 2 + n * 12;
		return {
			tag: i(r),
			type: i(r + 2),
			count: a(r + 4),
			o: r
		};
	}), l = "", u = "", d = 0, f = 0;
	for (let e of c(a(4))) e.tag === 271 ? l = o(e.o, e.count) : e.tag === 272 ? u = o(e.o, e.count) : e.tag === 274 ? n.orientation = i(e.o + 8) : e.tag === 306 ? n.taken = o(e.o, e.count) : e.tag === 34853 ? d = a(e.o + 8) : e.tag === 34665 && (f = a(e.o + 8));
	if ((l || u) && (n.camera = [l, u].filter(Boolean).join(" ")), f) for (let e of c(f)) e.tag === 40962 && (n.width = e.type === 3 ? i(e.o + 8) : a(e.o + 8)), e.tag === 40963 && (n.height = e.type === 3 ? i(e.o + 8) : a(e.o + 8));
	if (d) {
		let r = {};
		for (let n of c(d)) if (n.tag === 1 || n.tag === 3) r[n.tag] = o(n.o, 2).slice(0, 1) || String.fromCharCode(e.getUint8(t + n.o + 8));
		else if (n.tag === 2 || n.tag === 4) {
			let e = a(n.o + 8);
			r[n.tag] = [
				0,
				1,
				2
			].map((t) => s(e, t));
		}
		let i = (e) => Array.isArray(e) ? e[0] + e[1] / 60 + e[2] / 3600 : NaN, l = i(r[2]) * (r[1] === "S" ? -1 : 1), u = i(r[4]) * (r[3] === "W" ? -1 : 1);
		Number.isFinite(l) && Number.isFinite(u) && (n.location = `${l.toFixed(5)}, ${u.toFixed(5)}`);
	}
}
var i = [
	"location",
	"camera",
	"taken"
];
function a(e, t, n) {
	return Object.entries(e).filter(([e, r]) => r !== void 0 && (!t.length || t.includes(e)) && !(n && i.includes(e))).map(([e, t]) => [e, String(t)]);
}
function o(e) {
	let t = [];
	for (let n = 0; n < 64; n++) t.push(.299 * e[n * 4] + .587 * e[n * 4 + 1] + .114 * e[n * 4 + 2]);
	let n = t.reduce((e, t) => e + t, 0) / 64;
	return t.map((e) => e >= n ? "1" : "0").join("");
}
var s = (e, t) => {
	let n = 0;
	for (let r = 0; r < e.length; r++) e[r] === t[r] && n++;
	return n / (e.length || 1);
};
function c(e, t) {
	let n = e.map((e, t) => t), r = (e) => n[e] === e ? e : n[e] = r(n[e]);
	for (let i = 0; i < e.length; i++) for (let a = i + 1; a < e.length; a++) s(e[i], e[a]) >= t && (n[r(a)] = r(i));
	let i = /* @__PURE__ */ new Map();
	return e.forEach((e, t) => i.set(r(t), [...i.get(r(t)) ?? [], t])), [...i.values()].filter((e) => e.length > 1);
}
function l(e, t, n) {
	let [r, i = "1"] = String(n).split("/"), a = Number(r) / Number(i);
	if (!Number.isFinite(a) || a <= 0) return {
		x: 0,
		y: 0,
		width: e,
		height: t
	};
	let o = e, s = o / a;
	return s > t && (s = t, o = s * a), o = Math.max(1, Math.round(o)), s = Math.max(1, Math.round(s)), {
		x: Math.round((e - o) / 2),
		y: Math.round((t - s) / 2),
		width: o,
		height: s
	};
}
var u = (e) => e.replace(/[&<>"']/g, (e) => `&#${e.charCodeAt(0)};`);
function d(e, t = "one-per-page", n = "Slides") {
	let r = t === "one-per-page" ? 1 : t === "two-up" ? 2 : 4, i = e.map((e) => `<figure><img src="${u(e.src)}" alt="${u(e.alt ?? "")}"><figcaption>${u(e.caption ?? e.alt ?? "")}</figcaption></figure>`).join("\n"), a = t === "one-per-page" ? "figure{break-after:page}" : "";
	return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${u(n)}</title><style>body{margin:1rem;display:grid;grid-template-columns:repeat(${r},1fr);gap:1rem}img{max-inline-size:100%}figcaption{font:0.9rem sans-serif}${a}</style><body>${i}</body></html>`;
}
var f = (e) => Math.max(1, Math.ceil(Math.log2(Math.max(e.width, e.height) / e.tileSize)) + 1);
function p(e, t, n) {
	let r = e.width / (t * n) || 1;
	return Math.min(f(e) - 1, Math.max(0, Math.floor(Math.log2(r))));
}
function m(e, t, n) {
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
var h = class {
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
function g(e) {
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
export { p as a, n as c, f as d, m as f, c as i, d as l, o as n, a as o, l as r, g as s, h as t, t as u };
