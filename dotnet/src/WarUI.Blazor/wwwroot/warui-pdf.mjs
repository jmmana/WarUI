// packages/components/dist/components/bar-chart/bar-chart-pdf-color.js
function e(e) {
	if (!/^[a-z]+$/i.test(e) || typeof document > "u") return;
	let t = document.createElement("span");
	if (t.style.color = e, t.style.color && t.style.color !== e.toLowerCase()) return t.style.color;
	if (!t.style.color) return;
	document.body.append(t);
	let n = getComputedStyle(t).color;
	return t.remove(), n.startsWith("rgb") ? n : void 0;
}
function t(e) {
	let t = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\)$/.exec(e);
	if (t) return {
		rgb: [
			Number(t[1]),
			Number(t[2]),
			Number(t[3])
		],
		alpha: 1
	};
	let n = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+%?))?\s*\)/.exec(e);
	if (!n) return;
	let r = n[4] === void 0 ? 1 : n[4].endsWith("%") ? parseFloat(n[4]) / 100 : parseFloat(n[4]);
	return {
		rgb: [
			Number(n[1]) / 255,
			Number(n[2]) / 255,
			Number(n[3]) / 255
		],
		alpha: r
	};
}
function n(e) {
	let t = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(e);
	if (!t) return;
	let n = t[1].length === 3 ? [...t[1]].map((e) => e + e).join("") : t[1];
	return {
		rgb: [
			parseInt(n.slice(0, 2), 16) / 255,
			parseInt(n.slice(2, 4), 16) / 255,
			parseInt(n.slice(4, 6), 16) / 255
		],
		alpha: 1
	};
}
function r(i) {
	if (!i || i === "none" || i === "transparent") return;
	let a = e(i);
	return a === void 0 ? t(i) ?? n(i) : r(a);
}
// packages/components/dist/components/bar-chart/bar-chart-pdf-text.js
var i = [
	278,
	278,
	355,
	556,
	556,
	889,
	667,
	191,
	333,
	333,
	389,
	584,
	278,
	333,
	278,
	278,
	556,
	556,
	556,
	556,
	556,
	556,
	556,
	556,
	556,
	556,
	278,
	278,
	584,
	584,
	584,
	556,
	1015,
	667,
	667,
	722,
	722,
	667,
	611,
	778,
	722,
	278,
	500,
	667,
	556,
	833,
	722,
	778,
	667,
	778,
	722,
	667,
	611,
	722,
	667,
	944,
	667,
	667,
	611,
	278,
	278,
	278,
	469,
	556,
	333,
	556,
	556,
	500,
	556,
	556,
	278,
	556,
	556,
	222,
	222,
	500,
	222,
	833,
	556,
	556,
	556,
	556,
	333,
	500,
	278,
	556,
	500,
	722,
	500,
	500,
	500,
	334,
	260,
	334,
	584
];
function a(e, t) {
	let n = 0;
	for (let t of e) {
		let e = t.charCodeAt(0);
		n += e >= 32 && e <= 126 ? i[e - 32] : 556;
	}
	return n * t / 1e3;
}
function o(e) {
	let t = "";
	for (let n of e) {
		let e = n.codePointAt(0);
		t += e < 256 && e >= 32 ? n : e === 8230 ? "..." : e === 8211 || e === 8722 ? "-" : e === 9 ? " " : "?";
	}
	return t;
}
var s = (e) => o(e).replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)"), c = (e) => (Math.round(e * 1e3) / 1e3).toString();
function l(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n < e.length; n++) t[n] = e.charCodeAt(n) & 255;
	return t;
}
// packages/components/dist/components/bar-chart/bar-chart-pdf-path.js
var u = (e) => Number(e.tokens[e.index++]);
function d(e, t) {
	let n = u(e) + (t ? e.x : 0), r = u(e) + (t ? e.y : 0);
	e.out.push(`${c(n)} ${c(r)} m`), [e.x, e.y, e.startX, e.startY] = [
		n,
		r,
		n,
		r
	], e.command = t ? "l" : "L";
}
function f(e, t) {
	e.x = u(e) + (t ? e.x : 0), e.y = u(e) + (t ? e.y : 0), e.out.push(`${c(e.x)} ${c(e.y)} l`);
}
function p(e, t, n) {
	e[n] = u(e) + (t ? e[n] : 0), e.out.push(`${c(e.x)} ${c(e.y)} l`);
}
function m(e, t) {
	let n = [
		0,
		1,
		2,
		3,
		4,
		5
	].map((n) => u(e) + (t ? n % 2 ? e.y : e.x : 0));
	e.out.push(`${n.map(c).join(" ")} c`), [e.x, e.y] = [n[4], n[5]];
}
function h(e, t) {
	let { x: n, y: r } = e, i = u(e) + (t ? n : 0), a = u(e) + (t ? r : 0), o = u(e) + (t ? n : 0), s = u(e) + (t ? r : 0), l = c;
	e.out.push(`${l(n + 2 / 3 * (i - n))} ${l(r + 2 / 3 * (a - r))} ${l(o + 2 / 3 * (i - o))} ${l(s + 2 / 3 * (a - s))} ${l(o)} ${l(s)} c`), [e.x, e.y] = [o, s];
}
function g(e, t) {
	for (let t = 0; t < 5; t++) u(e);
	f(e, t);
}
function _(e) {
	let t = {
		index: 0,
		x: 0,
		y: 0,
		startX: 0,
		startY: 0,
		command: "",
		out: [],
		tokens: e.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? []
	};
	for (; t.index < t.tokens.length;) {
		/[a-zA-Z]/.test(t.tokens[t.index]) && (t.command = t.tokens[t.index++]);
		let e = t.command === t.command.toLowerCase();
		switch (t.command.toUpperCase()) {
			case "M":
				d(t, e);
				break;
			case "L":
				f(t, e);
				break;
			case "H":
				p(t, e, "x");
				break;
			case "V":
				p(t, e, "y");
				break;
			case "C":
				m(t, e);
				break;
			case "Q":
				h(t, e);
				break;
			case "A":
				g(t, e);
				break;
			case "Z":
				t.out.push("h"), [t.x, t.y] = [t.startX, t.startY];
				break;
			default: t.index++;
		}
	}
	return t.out.join(" ");
}
var v = (e) => {
	if (!e) return "";
	let t = c, n = [];
	for (let [, r, i] of e.matchAll(/(\w+)\(([^)]*)\)/g)) {
		let e = i.split(/[\s,]+/).filter(Boolean).map(Number);
		if (r === "translate") n.push(`1 0 0 1 ${t(e[0])} ${t(e[1] ?? 0)} cm`);
		else if (r === "rotate") {
			let r = e[0] * Math.PI / 180, [i, a] = [Math.cos(r), Math.sin(r)], [o, s] = [e[1] ?? 0, e[2] ?? 0];
			n.push(`1 0 0 1 ${t(o)} ${t(s)} cm ${t(i)} ${t(a)} ${t(-a)} ${t(i)} 0 0 cm 1 0 0 1 ${t(-o)} ${t(-s)} cm`);
		} else r === "scale" ? n.push(`${t(e[0])} 0 0 ${t(e[1] ?? e[0])} 0 0 cm`) : r === "matrix" && n.push(`${e.map(t).join(" ")} cm`);
	}
	return n.join(" ");
}, y = [
	"defs",
	"title",
	"desc",
	"style",
	"clippath",
	"pattern"
], b = (e) => {
	let t = {};
	for (let n of (e.getAttribute("style") ?? "").split(";")) {
		let e = n.indexOf(":");
		e > 0 && (t[n.slice(0, e).trim()] = n.slice(e + 1).trim());
	}
	return t;
}, x = (e, t) => b(e)[t] ?? e.getAttribute(t) ?? void 0;
function S(e) {
	let t = /^([\d.]+)(px|pt|rem|em)?$/.exec(e ?? "");
	if (!t) return 12;
	let n = Number(t[1]), r = t[2];
	return (r === "rem" || r === "em" ? n * 16 : r === "pt" ? 4 / 3 * n : n) * .75;
}
function C(e, t = "color(srgb 0 0 0)") {
	let n = x(e, "fill") ?? t, i = Number(x(e, "opacity") ?? 1);
	return {
		fill: r(n),
		stroke: r(x(e, "stroke")),
		width: Number(x(e, "stroke-width") ?? 1) || 1,
		opacity: Number.isFinite(i) ? i : 1
	};
}
function w(e) {
	let t = [];
	return e.fill && t.push(`${e.fill.rgb.map(c).join(" ")} rg`), e.stroke && t.push(`${e.stroke.rgb.map(c).join(" ")} RG ${c(e.width)} w`), t.join(" ");
}
var T = (e) => e.fill && e.stroke ? "B" : e.fill ? "f" : e.stroke ? "S" : "n";
function E(e) {
	let t = C(e), n = Number(e.getAttribute("width")), r = Number(e.getAttribute("height"));
	if (!(n > 0 && r > 0 && (t.fill || t.stroke))) return;
	let i = c;
	return `${w(t)} ${i(Number(e.getAttribute("x") ?? 0))} ${i(Number(e.getAttribute("y") ?? 0))} ${i(n)} ${i(r)} re ${T(t)}`;
}
function D(e) {
	let t = C(e), n = e.getAttribute("d");
	if (n && (t.fill || t.stroke)) return `${w(t)} ${_(n)} ${T(t)}`;
}
function O(e) {
	let t = C(e, "none");
	if (!t.stroke) return;
	let n = (t) => c(Number(e.getAttribute(t)));
	return `${w(t)} ${n("x1")} ${n("y1")} m ${n("x2")} ${n("y2")} l S`;
}
function k(e) {
	let t = (e.textContent ?? "").replace(/\s+/g, " ").trim();
	if (!t) return;
	let n = S(x(e, "font-size")), i = r(x(e, "fill")) ?? {
		rgb: [
			0,
			0,
			0
		],
		alpha: 1
	}, l = x(e, "text-anchor") ?? "start", u = a(o(t), n), d = Number(e.getAttribute("x") ?? 0) - (l === "middle" ? u / 2 : l === "end" ? u : 0), f = x(e, "dominant-baseline"), p = Number(e.getAttribute("y") ?? 0) + (f === "middle" ? n * .35 : f === "hanging" ? n * .8 : 0), m = c;
	return `${i.rgb.map(m).join(" ")} rg BT /F1 ${m(n)} Tf 1 0 0 -1 ${m(d)} ${m(p)} Tm (${s(t)}) Tj ET`;
}
function A(e) {
	let t = e.localName;
	if (t === "rect") return E(e);
	if (t === "path") return D(e);
	if (t === "line") return O(e);
	if (t === "text") return k(e);
}
function j(e, t) {
	if (y.includes(e.localName.toLowerCase()) || x(e, "display") === "none" || x(e, "visibility") === "hidden") return;
	t.push(`q ${v(e.getAttribute("transform"))}`);
	let n = A(e);
	if (n !== void 0 && t.push(n), e.localName !== "text") for (let n of e.children) j(n, t);
	t.push("Q");
}
function M(e) {
	let t = [];
	for (let n of e.children) j(n, t);
	return t.join("\n");
}
// packages/components/dist/components/bar-chart/bar-chart-pdf-writer.js
var N = class {
	parts = [];
	length = 0;
	offsets = [];
	constructor() {
		this.emitRaw("%PDF-1.7\n%âãÏÓ\n");
	}
	emitRaw(e) {
		let t = typeof e == "string" ? l(e) : e;
		this.parts.push({ bytes: t }), this.length += t.length;
	}
	object(e, t, n) {
		this.offsets[e] = this.length, this.emitRaw(`${e} 0 obj\n`), n ? (this.emitRaw(`<< ${t} /Length ${n.length} >>\nstream\n`), this.emitRaw(n), this.emitRaw("\nendstream\n")) : this.emitRaw(`${t}\n`), this.emitRaw("endobj\n");
	}
	finish(e, t, n) {
		let r = this.length, i = this.offsets.length, a = `xref\n0 ${i}\n0000000000 65535 f \n`;
		for (let e = 1; e < i; e++) a += `${String(this.offsets[e] ?? 0).padStart(10, "0")} 00000 n \n`;
		this.emitRaw(`${a}trailer\n<< /Size ${i} /Root ${e} 0 R /Info ${t} 0 R /ID [<${n}> <${n}>] >>\nstartxref\n${r}\n%%EOF\n`);
		let o = new Uint8Array(this.length), s = 0;
		for (let e of this.parts) o.set(e.bytes, s), s += e.bytes.length;
		return o;
	}
}, P = (e) => {
	let t = 5381;
	for (let n = 0; n < e.length; n++) t = (t << 5) + t + e.charCodeAt(n) >>> 0;
	return t.toString(16).padStart(8, "0").repeat(4);
}, F = (e) => `D:${e.getUTCFullYear()}${String(e.getUTCMonth() + 1).padStart(2, "0")}${String(e.getUTCDate()).padStart(2, "0")}${String(e.getUTCHours()).padStart(2, "0")}${String(e.getUTCMinutes()).padStart(2, "0")}${String(e.getUTCSeconds()).padStart(2, "0")}Z`, I = (e) => e.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"), L = (e) => {
	let t = "FEFF";
	for (let n = 0; n < e.length; n++) t += e.charCodeAt(n).toString(16).padStart(4, "0");
	return `<${t}>`;
};
// packages/components/dist/components/bar-chart/bar-chart-pdf-tags.js
function R(e, t, n) {
	let r = t.options.metadata ?? {};
	return `<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:pdf="http://ns.adobe.com/pdf/1.3/" xmlns:xmp="http://ns.adobe.com/xap/1.0/"><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${I(e.title)}</rdf:li></rdf:Alt></dc:title>${r.author ? `<dc:creator><rdf:Seq><rdf:li>${I(r.author)}</rdf:li></rdf:Seq></dc:creator>` : ""}${r.subject ? `<dc:description><rdf:Alt><rdf:li xml:lang="x-default">${I(r.subject)}</rdf:li></rdf:Alt></dc:description>` : ""}<pdf:Producer>WarUI</pdf:Producer>${r.keywords ? `<pdf:Keywords>${I(r.keywords)}</pdf:Keywords>` : ""}<xmp:CreatorTool>WarUI war-bar-chart</xmp:CreatorTool><xmp:CreateDate>${n}</xmp:CreateDate></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`;
}
function z(e, t, n) {
	let r = (e) => e.map((e) => `${e} 0 R`).join(" ");
	e.object(n.table, `<< /Type /StructElem /S /Table /P ${t.docId} 0 R /K [${r(n.rows)}] >>`);
	let i = [], a = 0;
	return n.rows.forEach((o, s) => {
		e.object(o, `<< /Type /StructElem /S /TR /P ${n.table} 0 R /K [${r(n.cells[s])}] >>`), n.cells[s].forEach((n) => {
			e.object(n, `<< /Type /StructElem /S /${s ? "TD" : "TH"} /P ${o} 0 R /Pg ${t.pageIds[1]} 0 R /K ${a}${s ? "" : " /A << /O /Table /Scope /Column >>"} >>`), i.push(`${n} 0 R`), a++;
		});
	}), `1 [${i.join(" ")}]`;
}
function B(e, t, n) {
	let { ids: r, docId: i, figureId: a, tableIds: o } = t;
	if (!t.tagged) {
		e.object(r.structRoot, "<< >>"), e.object(r.parentTree, "<< >>");
		return;
	}
	let s = n.options.description ?? n.title;
	e.object(r.structRoot, `<< /Type /StructTreeRoot /K [${i} 0 R] /ParentTree ${r.parentTree} 0 R >>`);
	let c = [a, ...o ? [o.table] : []];
	e.object(i, `<< /Type /StructElem /S /Document /P ${r.structRoot} 0 R /K [${c.map((e) => `${e} 0 R`).join(" ")}] >>`), e.object(a, `<< /Type /StructElem /S /Figure /P ${i} 0 R /Pg ${t.pageIds[0]} 0 R /K 0 /Alt ${L(s)} >>`);
	let l = [`0 [${a} 0 R]`];
	o && n.options.table && l.push(z(e, t, o)), e.object(r.parentTree, `<< /Nums [${l.join(" ")}] >>`);
}
// packages/components/dist/components/bar-chart/bar-chart-pdf-build.js
function V(e, t) {
	return (e ?? "").replaceAll("{page}", String(t.page)).replaceAll("{pages}", String(t.pages)).replaceAll("{date}", t.date).replaceAll("{title}", t.title);
}
function H(e) {
	let t = e.locale || void 0, n = new Intl.DateTimeFormat(t, { dateStyle: "medium" }).format(e.date);
	return o(n).includes("?") ? new Intl.DateTimeFormat(t, {
		dateStyle: "medium",
		numberingSystem: "latn"
	}).format(e.date) : n;
}
function U(e, t, n) {
	let { options: r } = e, i = {
		catalog: 1,
		pages: 2,
		info: 3,
		font: 4,
		xmp: 5,
		structRoot: 6,
		parentTree: 7
	}, a = Array.from({ length: n }, (e, t) => 8 + t * 2), o = 8 + n * 2, s = e.image ? o++ : 0, c = t ? o++ : 0, l = t && r.table ? {
		table: o++,
		rows: [],
		cells: []
	} : void 0;
	if (l && r.table) for (let e = 0; e <= r.table.rows.length; e++) l.rows.push(o++), l.cells.push(r.table.head.map(() => o++));
	return {
		ids: i,
		pageIds: a,
		imageId: s,
		figureId: c,
		tableIds: l,
		docId: t ? o++ : 0
	};
}
function W(e) {
	let { options: t } = e, [n, r] = te(t.pageSize, t.orientation), i = t.tagged === !0, a = t.table ? 2 : 1;
	return {
		pw: n,
		ph: r,
		margin: ne(t.margins),
		title: (t.metadata ?? {}).title ?? e.title,
		printable: H(e),
		tagged: i,
		pageCount: a,
		...U(e, i, a)
	};
}
function G(e, t, n) {
	return t ? `BT /F1 9 Tf 0.35 0.35 0.35 rg ${c(e.margin.left)} ${c(n)} Td (${s(t)}) Tj ET` : "";
}
function K(e, t, n) {
	let r = {
		page: n,
		pages: e.pageCount,
		date: e.printable,
		title: e.title
	};
	return {
		header: G(e, V(t.options.header, r), e.ph - e.margin.top + 4),
		footer: G(e, V(t.options.footer, r), e.margin.bottom - 12)
	};
}
function q(e, t) {
	let n = c, { margin: r, pw: i, ph: a } = e, o = {
		w: i - r.left - r.right,
		h: a - r.top - r.bottom - 24
	}, s = Math.min(o.w / t.width, o.h / t.height), l = {
		w: t.width * s,
		h: t.height * s
	}, u = r.left + (o.w - l.w) / 2, d = a - r.top - 12 - l.h, f = t.image ? `q ${n(l.w)} 0 0 ${n(l.h)} ${n(u)} ${n(d)} cm /Im1 Do Q` : `q ${n(s)} 0 0 ${n(-s)} ${n(u)} ${n(d + l.h)} cm\n/F1 12 Tf\n${t.svg ? M(t.svg) : ""}\nQ`, p = e.tagged ? `/Figure <</MCID 0>> BDC\n${f}\nEMC` : f, m = K(e, t, 1);
	return [
		m.header,
		p,
		m.footer
	].join("\n");
}
function J(e, t) {
	let n = t.options.table;
	if (!n) return "";
	let { margin: r, pw: i, ph: a } = e, o = (i - r.left - r.right) / Math.max(1, n.head.length), l = [n.head, ...n.rows], u = a - r.top - 14, d = 0, f = [];
	l.forEach((t, n) => {
		t.forEach((t, i) => {
			let a = `BT /F1 ${n ? 9 : 10} Tf 0 0 0 rg ${c(r.left + i * o)} ${c(u)} Td (${s(t)}) Tj ET`;
			f.push(e.tagged ? `/${n ? "TD" : "TH"} <</MCID ${d++}>> BDC ${a} EMC` : a);
		}), u -= 14;
	});
	let p = K(e, t, 2);
	return [
		p.header,
		...f,
		p.footer
	].join("\n");
}
function Y(e, t, n) {
	let { options: r } = n, { ids: i, tagged: a } = t, o = r.metadata ?? {};
	e.object(i.catalog, `<< /Type /Catalog /Pages ${i.pages} 0 R /Metadata ${i.xmp} 0 R${a ? ` /MarkInfo << /Marked true >> /StructTreeRoot ${i.structRoot} 0 R /Lang (${r.language ?? n.locale ?? "en"}) /ViewerPreferences << /DisplayDocTitle true >>` : ""} >>`), e.object(i.pages, `<< /Type /Pages /Kids [${t.pageIds.map((e) => `${e} 0 R`).join(" ")}] /Count ${t.pageCount} >>`), e.object(i.info, `<< /Title ${L(t.title)} /Producer (WarUI) /Creator (WarUI war-bar-chart) /CreationDate (${F(n.date)})${o.author ? ` /Author ${L(o.author)}` : ""}${o.subject ? ` /Subject ${L(o.subject)}` : ""}${o.keywords ? ` /Keywords ${L(o.keywords)}` : ""} >>`), e.object(i.font, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
}
function X(e, t, n) {
	let { ids: r, tagged: i, pw: a, ph: o } = t, s = `/Resources << /Font << /F1 ${r.font} 0 R >>${n.image ? ` /XObject << /Im1 ${t.imageId} 0 R >>` : ""} >>`, u = [q(t, n), J(t, n)];
	t.pageIds.forEach((t, n) => {
		e.object(t, `<< /Type /Page /Parent ${r.pages} 0 R /MediaBox [0 0 ${c(a)} ${c(o)}] ${s} /Contents ${t + 1} 0 R${i ? ` /StructParents ${n} /Tabs /S` : ""} >>`), e.object(t + 1, "", l(u[n]));
	}), n.image && e.object(t.imageId, `/Type /XObject /Subtype /Image /Width ${n.image.width} /Height ${n.image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8${n.image.deflated ? " /Filter /FlateDecode" : ""}`, n.image.data);
}
function Z(e) {
	let t = new N(), n = W(e), r = e.date.toISOString();
	return Y(t, n, e), t.object(n.ids.xmp, "/Type /Metadata /Subtype /XML", l(o(R(n, e, r)))), X(t, n, e), B(t, n, e), t.finish(n.ids.catalog, n.ids.info, P(`${n.title}${r}`));
}
// packages/components/dist/components/bar-chart/bar-chart-pdf-raster.js
async function Q(e, t, n, r) {
	let i = new Image();
	i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(e)}`, await i.decode();
	let a = document.createElement("canvas");
	a.width = Math.max(1, Math.round(t * r)), a.height = Math.max(1, Math.round(n * r));
	let o = a.getContext("2d");
	o.fillStyle = "color(srgb 1 1 1)", o.fillRect(0, 0, a.width, a.height), o.drawImage(i, 0, 0, a.width, a.height);
	let s = o.getImageData(0, 0, a.width, a.height).data, c = new Uint8Array(s.length / 4 * 3);
	for (let e = 0, t = 0; e < s.length; e += 4, t += 3) c[t] = s[e], c[t + 1] = s[e + 1], c[t + 2] = s[e + 2];
	if (typeof CompressionStream == "function") {
		let e = new Blob([c]).stream().pipeThrough(new CompressionStream("deflate"));
		return {
			width: a.width,
			height: a.height,
			data: new Uint8Array(await new Response(e).arrayBuffer()),
			deflated: !0
		};
	}
	return {
		width: a.width,
		height: a.height,
		data: c,
		deflated: !1
	};
}
// packages/components/dist/components/bar-chart/bar-chart-pdf.js
var $ = {
	A4: [595.28, 841.89],
	A3: [841.89, 1190.55],
	Letter: [612, 792],
	Legal: [612, 1008]
}, ee = 72 / 25.4;
function te(e, t = "portrait") {
	let [n, r] = Array.isArray(e) ? e : $[e ?? "A4"] ?? $.A4;
	return t === "landscape" ? [Math.max(n, r), Math.min(n, r)] : [Math.min(n, r), Math.max(n, r)];
}
function ne(e) {
	let t = typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : e ?? {}, n = (e) => (e ?? 15) * ee;
	return {
		top: n(t.top),
		right: n(t.right),
		bottom: n(t.bottom),
		left: n(t.left)
	};
}
// packages/components/dist/components/bar-chart/features/pdf.js
async function re(e, t = {}) {
	let n = {
		...e.exportOptions?.pdf,
		...t
	};
	await document.fonts?.ready;
	let r = e.toSVG(), i = new DOMParser().parseFromString(r, "image/svg+xml").documentElement, a = Number(i.getAttribute("width")), o = Number(i.getAttribute("height")), s = n.description ?? e.exportOptions?.accessibility?.description ?? e.generateDescription(), c = Z({
		svg: n.mode === "raster" ? void 0 : i,
		image: n.mode === "raster" ? await Q(r, a, o, n.scale ?? e.exportOptions?.scale ?? 2) : void 0,
		width: a,
		height: o,
		options: {
			...n,
			description: s,
			language: n.language ?? (e.tongue || "en"),
			table: n.table
		},
		title: e.exportOptions?.title ?? e.label,
		date: /* @__PURE__ */ new Date(),
		locale: e.tongue || void 0
	});
	return new Blob([c], { type: "application/pdf" });
}
export { re as exportPdf };
