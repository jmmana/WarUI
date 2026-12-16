// packages/components/dist/components/bar-chart/bar-chart-pdf.js
var e = {
	A4: [595.28, 841.89],
	A3: [841.89, 1190.55],
	Letter: [612, 792],
	Legal: [612, 1008]
}, t = 72 / 25.4;
function n(t, n = "portrait") {
	let [r, i] = Array.isArray(t) ? t : e[t ?? "A4"] ?? e.A4;
	return n === "landscape" ? [Math.max(r, i), Math.min(r, i)] : [Math.min(r, i), Math.max(r, i)];
}
function r(e) {
	let n = typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : e ?? {}, r = (e) => (e ?? 15) * t;
	return {
		top: r(n.top),
		right: r(n.right),
		bottom: r(n.bottom),
		left: r(n.left)
	};
}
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
function u(e, t) {
	return (e ?? "").replaceAll("{page}", String(t.page)).replaceAll("{pages}", String(t.pages)).replaceAll("{date}", t.date).replaceAll("{title}", t.title);
}
function d(e) {
	if (!e || e === "none" || e === "transparent") return;
	if (/^[a-z]+$/i.test(e) && typeof document < "u") {
		let t = document.createElement("span");
		if (t.style.color = e, t.style.color && t.style.color !== e.toLowerCase()) return d(t.style.color);
		if (t.style.color) {
			document.body.append(t);
			let e = getComputedStyle(t).color;
			if (t.remove(), e.startsWith("rgb")) return d(e);
		}
	}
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
	if (n) {
		let e = n[4] === void 0 ? 1 : n[4].endsWith("%") ? parseFloat(n[4]) / 100 : parseFloat(n[4]);
		return {
			rgb: [
				Number(n[1]) / 255,
				Number(n[2]) / 255,
				Number(n[3]) / 255
			],
			alpha: e
		};
	}
	let r = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(e);
	if (r) {
		let e = r[1].length === 3 ? [...r[1]].map((e) => e + e).join("") : r[1];
		return {
			rgb: [
				parseInt(e.slice(0, 2), 16) / 255,
				parseInt(e.slice(2, 4), 16) / 255,
				parseInt(e.slice(4, 6), 16) / 255
			],
			alpha: 1
		};
	}
}
var f = (e) => {
	let t = {};
	for (let n of (e.getAttribute("style") ?? "").split(";")) {
		let e = n.indexOf(":");
		e > 0 && (t[n.slice(0, e).trim()] = n.slice(e + 1).trim());
	}
	return t;
}, p = (e, t) => f(e)[t] ?? e.getAttribute(t) ?? void 0;
function m(e) {
	let t = /^([\d.]+)(px|pt|rem|em)?$/.exec(e ?? "");
	if (!t) return 12;
	let n = Number(t[1]), r = t[2];
	return (r === "rem" || r === "em" ? n * 16 : r === "pt" ? 4 / 3 * n : n) * .75;
}
function h(e) {
	let t = e.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [], n = 0, r = 0, i = 0, a = 0, o = 0, s = "", l = [], u = () => Number(t[n++]);
	for (; n < t.length;) {
		/[a-zA-Z]/.test(t[n]) && (s = t[n++]);
		let e = s === s.toLowerCase();
		switch (s.toUpperCase()) {
			case "M": {
				let t = u() + (e ? r : 0), n = u() + (e ? i : 0);
				l.push(`${c(t)} ${c(n)} m`), [r, i, a, o] = [
					t,
					n,
					t,
					n
				], s = e ? "l" : "L";
				break;
			}
			case "L":
				r = u() + (e ? r : 0), i = u() + (e ? i : 0), l.push(`${c(r)} ${c(i)} l`);
				break;
			case "H":
				r = u() + (e ? r : 0), l.push(`${c(r)} ${c(i)} l`);
				break;
			case "V":
				i = u() + (e ? i : 0), l.push(`${c(r)} ${c(i)} l`);
				break;
			case "C": {
				let t = [
					0,
					1,
					2,
					3,
					4,
					5
				].map((t) => u() + (e ? t % 2 ? i : r : 0));
				l.push(`${t.map(c).join(" ")} c`), [r, i] = [t[4], t[5]];
				break;
			}
			case "Q": {
				let t = u() + (e ? r : 0), n = u() + (e ? i : 0), a = u() + (e ? r : 0), o = u() + (e ? i : 0);
				l.push(`${c(r + 2 / 3 * (t - r))} ${c(i + 2 / 3 * (n - i))} ${c(a + 2 / 3 * (t - a))} ${c(o + 2 / 3 * (n - o))} ${c(a)} ${c(o)} c`), [r, i] = [a, o];
				break;
			}
			case "A":
				u(), u(), u(), u(), u(), r = u() + (e ? r : 0), i = u() + (e ? i : 0), l.push(`${c(r)} ${c(i)} l`);
				break;
			case "Z":
				l.push("h"), [r, i] = [a, o];
				break;
			default: n++;
		}
	}
	return l.join(" ");
}
var g = (e) => {
	if (!e) return "";
	let t = [];
	for (let [, n, r] of e.matchAll(/(\w+)\(([^)]*)\)/g)) {
		let e = r.split(/[\s,]+/).filter(Boolean).map(Number);
		if (n === "translate") t.push(`1 0 0 1 ${c(e[0])} ${c(e[1] ?? 0)} cm`);
		else if (n === "rotate") {
			let n = e[0] * Math.PI / 180, [r, i] = [Math.cos(n), Math.sin(n)], [a, o] = [e[1] ?? 0, e[2] ?? 0];
			t.push(`1 0 0 1 ${c(a)} ${c(o)} cm ${c(r)} ${c(i)} ${c(-i)} ${c(r)} 0 0 cm 1 0 0 1 ${c(-a)} ${c(-o)} cm`);
		} else n === "scale" ? t.push(`${c(e[0])} 0 0 ${c(e[1] ?? e[0])} 0 0 cm`) : n === "matrix" && t.push(`${e.map(c).join(" ")} cm`);
	}
	return t.join(" ");
};
function _(e) {
	let t = [], n = (e, t = "color(srgb 0 0 0)") => {
		let n = p(e, "fill") ?? t, r = Number(p(e, "opacity") ?? 1);
		return {
			fill: d(n),
			stroke: d(p(e, "stroke")),
			width: Number(p(e, "stroke-width") ?? 1) || 1,
			opacity: Number.isFinite(r) ? r : 1
		};
	}, r = (e) => {
		let t = [];
		return e.fill && t.push(`${e.fill.rgb.map(c).join(" ")} rg`), e.stroke && t.push(`${e.stroke.rgb.map(c).join(" ")} RG ${c(e.width)} w`), t.join(" ");
	}, i = (e) => e.fill && e.stroke ? "B" : e.fill ? "f" : e.stroke ? "S" : "n", l = (e) => {
		if ([
			"defs",
			"title",
			"desc",
			"style",
			"clippath",
			"pattern"
		].includes(e.localName.toLowerCase()) || p(e, "display") === "none" || p(e, "visibility") === "hidden") return;
		let u = g(e.getAttribute("transform"));
		t.push(`q ${u}`);
		let f = e.localName;
		if (f === "rect") {
			let a = n(e), o = Number(e.getAttribute("width")), s = Number(e.getAttribute("height"));
			o > 0 && s > 0 && (a.fill || a.stroke) && t.push(`${r(a)} ${c(Number(e.getAttribute("x") ?? 0))} ${c(Number(e.getAttribute("y") ?? 0))} ${c(o)} ${c(s)} re ${i(a)}`);
		} else if (f === "path") {
			let a = n(e), o = e.getAttribute("d");
			o && (a.fill || a.stroke) && t.push(`${r(a)} ${h(o)} ${i(a)}`);
		} else if (f === "line") {
			let i = n(e, "none");
			i.stroke && t.push(`${r(i)} ${c(Number(e.getAttribute("x1")))} ${c(Number(e.getAttribute("y1")))} m ${c(Number(e.getAttribute("x2")))} ${c(Number(e.getAttribute("y2")))} l S`);
		} else if (f === "text") {
			let n = (e.textContent ?? "").replace(/\s+/g, " ").trim();
			if (n) {
				let r = m(p(e, "font-size")), i = d(p(e, "fill")) ?? {
					rgb: [
						0,
						0,
						0
					],
					alpha: 1
				}, l = p(e, "text-anchor") ?? "start", u = a(o(n), r), f = Number(e.getAttribute("x") ?? 0) - (l === "middle" ? u / 2 : l === "end" ? u : 0), h = p(e, "dominant-baseline"), g = Number(e.getAttribute("y") ?? 0) + (h === "middle" ? r * .35 : h === "hanging" ? r * .8 : 0);
				t.push(`${i.rgb.map(c).join(" ")} rg BT /F1 ${c(r)} Tf 1 0 0 -1 ${c(f)} ${c(g)} Tm (${s(n)}) Tj ET`);
			}
		}
		if (f !== "text") for (let t of e.children) l(t);
		t.push("Q");
	};
	for (let t of e.children) l(t);
	return t.join("\n");
}
var v = class {
	parts = [];
	length = 0;
	offsets = [];
	constructor() {
		this.raw("%PDF-1.7\n%âãÏÓ\n");
	}
	raw(e) {
		let t = typeof e == "string" ? l(e) : e;
		this.parts.push({ bytes: t }), this.length += t.length;
	}
	object(e, t, n) {
		this.offsets[e] = this.length, this.raw(`${e} 0 obj\n`), n ? (this.raw(`<< ${t} /Length ${n.length} >>\nstream\n`), this.raw(n), this.raw("\nendstream\n")) : this.raw(`${t}\n`), this.raw("endobj\n");
	}
	finish(e, t, n) {
		let r = this.length, i = this.offsets.length, a = `xref\n0 ${i}\n0000000000 65535 f \n`;
		for (let e = 1; e < i; e++) a += `${String(this.offsets[e] ?? 0).padStart(10, "0")} 00000 n \n`;
		this.raw(`${a}trailer\n<< /Size ${i} /Root ${e} 0 R /Info ${t} 0 R /ID [<${n}> <${n}>] >>\nstartxref\n${r}\n%%EOF\n`);
		let o = new Uint8Array(this.length), s = 0;
		for (let e of this.parts) o.set(e.bytes, s), s += e.bytes.length;
		return o;
	}
}, y = (e) => {
	let t = 5381;
	for (let n = 0; n < e.length; n++) t = (t << 5) + t + e.charCodeAt(n) >>> 0;
	return t.toString(16).padStart(8, "0").repeat(4);
}, b = (e) => `D:${e.getUTCFullYear()}${String(e.getUTCMonth() + 1).padStart(2, "0")}${String(e.getUTCDate()).padStart(2, "0")}${String(e.getUTCHours()).padStart(2, "0")}${String(e.getUTCMinutes()).padStart(2, "0")}${String(e.getUTCSeconds()).padStart(2, "0")}Z`, x = (e) => e.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"), S = (e) => {
	let t = "FEFF";
	for (let n = 0; n < e.length; n++) t += e.charCodeAt(n).toString(16).padStart(4, "0");
	return `<${t}>`;
};
function C(e) {
	let { options: t } = e, [i, a] = n(t.pageSize, t.orientation), d = r(t.margins), f = new v(), p = t.metadata ?? {}, m = p.title ?? e.title, h = new Intl.DateTimeFormat(e.locale || void 0, { dateStyle: "medium" }).format(e.date), g = o(h).includes("?") ? new Intl.DateTimeFormat(e.locale || void 0, {
		dateStyle: "medium",
		numberingSystem: "latn"
	}).format(e.date) : h, C = t.tagged === !0, w = !!t.table, T = w ? 2 : 1, E = {
		catalog: 1,
		pages: 2,
		info: 3,
		font: 4,
		xmp: 5,
		structRoot: 6,
		parentTree: 7
	}, D = Array.from({ length: T }, (e, t) => 8 + t * 2), O = 8 + T * 2, k = e.image ? O++ : 0, A = C ? O++ : 0, j = C && w ? {
		table: O++,
		rows: [],
		cells: []
	} : void 0;
	if (j && t.table) for (let e = 0; e <= t.table.rows.length; e++) j.rows.push(O++), j.cells.push(t.table.head.map(() => O++));
	let M = C ? O++ : 0, N = (e) => u(t.header, {
		page: e,
		pages: T,
		date: g,
		title: m
	}), P = (e) => u(t.footer, {
		page: e,
		pages: T,
		date: g,
		title: m
	}), F = (e, t) => e ? `BT /F1 9 Tf 0.35 0.35 0.35 rg ${c(d.left)} ${c(t)} Td (${s(e)}) Tj ET` : "", I = {
		w: i - d.left - d.right,
		h: a - d.top - d.bottom - 24
	}, L = Math.min(I.w / e.width, I.h / e.height), R = {
		w: e.width * L,
		h: e.height * L
	}, z = d.left + (I.w - R.w) / 2, B = a - d.top - 12 - R.h, V = e.image ? `q ${c(R.w)} 0 0 ${c(R.h)} ${c(z)} ${c(B)} cm /Im1 Do Q` : `q ${c(L)} 0 0 ${c(-L)} ${c(z)} ${c(B + R.h)} cm\n/F1 12 Tf\n${e.svg ? _(e.svg) : ""}\nQ`, H = C ? `/Figure <</MCID 0>> BDC\n${V}\nEMC` : V, U = [
		F(N(1), a - d.top + 4),
		H,
		F(P(1), d.bottom - 12)
	].join("\n"), W = "";
	if (t.table) {
		let e = t.table.head.length, n = (i - d.left - d.right) / Math.max(1, e), r = [t.table.head, ...t.table.rows], o = a - d.top - 14, l = 0, u = [];
		r.forEach((e, t) => {
			e.forEach((e, r) => {
				let i = `BT /F1 ${t ? 9 : 10} Tf 0 0 0 rg ${c(d.left + r * n)} ${c(o)} Td (${s(e)}) Tj ET`;
				u.push(C ? `/${t ? "TD" : "TH"} <</MCID ${l++}>> BDC ${i} EMC` : i);
			}), o -= 14;
		}), W = [
			F(N(2), a - d.top + 4),
			...u,
			F(P(2), d.bottom - 12)
		].join("\n");
	}
	f.object(E.catalog, `<< /Type /Catalog /Pages ${E.pages} 0 R /Metadata ${E.xmp} 0 R${C ? ` /MarkInfo << /Marked true >> /StructTreeRoot ${E.structRoot} 0 R /Lang (${t.language ?? e.locale ?? "en"}) /ViewerPreferences << /DisplayDocTitle true >>` : ""} >>`), f.object(E.pages, `<< /Type /Pages /Kids [${D.map((e) => `${e} 0 R`).join(" ")}] /Count ${T} >>`), f.object(E.info, `<< /Title ${S(m)} /Producer (WarUI) /Creator (WarUI war-bar-chart) /CreationDate (${b(e.date)})${p.author ? ` /Author ${S(p.author)}` : ""}${p.subject ? ` /Subject ${S(p.subject)}` : ""}${p.keywords ? ` /Keywords ${S(p.keywords)}` : ""} >>`), f.object(E.font, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
	let G = e.date.toISOString();
	f.object(E.xmp, "/Type /Metadata /Subtype /XML", l(o(`<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:pdf="http://ns.adobe.com/pdf/1.3/" xmlns:xmp="http://ns.adobe.com/xap/1.0/"><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${x(m)}</rdf:li></rdf:Alt></dc:title>${p.author ? `<dc:creator><rdf:Seq><rdf:li>${x(p.author)}</rdf:li></rdf:Seq></dc:creator>` : ""}${p.subject ? `<dc:description><rdf:Alt><rdf:li xml:lang="x-default">${x(p.subject)}</rdf:li></rdf:Alt></dc:description>` : ""}<pdf:Producer>WarUI</pdf:Producer>${p.keywords ? `<pdf:Keywords>${x(p.keywords)}</pdf:Keywords>` : ""}<xmp:CreatorTool>WarUI war-bar-chart</xmp:CreatorTool><xmp:CreateDate>${G}</xmp:CreateDate></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`)));
	let K = `/Resources << /Font << /F1 ${E.font} 0 R >>${e.image ? ` /XObject << /Im1 ${k} 0 R >>` : ""} >>`, q = [U, W];
	if (D.forEach((e, t) => {
		f.object(e, `<< /Type /Page /Parent ${E.pages} 0 R /MediaBox [0 0 ${c(i)} ${c(a)}] ${K} /Contents ${e + 1} 0 R${C ? ` /StructParents ${t} /Tabs /S` : ""} >>`), f.object(e + 1, "", l(q[t]));
	}), e.image && f.object(k, `/Type /XObject /Subtype /Image /Width ${e.image.width} /Height ${e.image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8${e.image.deflated ? " /Filter /FlateDecode" : ""}`, e.image.data), C) {
		let n = t.description ?? e.title, r = [`${M} 0 R`];
		f.object(E.structRoot, `<< /Type /StructTreeRoot /K [${r.join(" ")}] /ParentTree ${E.parentTree} 0 R >>`);
		let i = [A, ...j ? [j.table] : []];
		f.object(M, `<< /Type /StructElem /S /Document /P ${E.structRoot} 0 R /K [${i.map((e) => `${e} 0 R`).join(" ")}] >>`), f.object(A, `<< /Type /StructElem /S /Figure /P ${M} 0 R /Pg ${D[0]} 0 R /K 0 /Alt ${S(n)} >>`);
		let a = [`0 [${A} 0 R]`];
		if (j && t.table) {
			f.object(j.table, `<< /Type /StructElem /S /Table /P ${M} 0 R /K [${j.rows.map((e) => `${e} 0 R`).join(" ")}] >>`);
			let e = [], t = 0;
			j.rows.forEach((n, r) => {
				f.object(n, `<< /Type /StructElem /S /TR /P ${j.table} 0 R /K [${j.cells[r].map((e) => `${e} 0 R`).join(" ")}] >>`), j.cells[r].forEach((i) => {
					f.object(i, `<< /Type /StructElem /S /${r ? "TD" : "TH"} /P ${n} 0 R /Pg ${D[1]} 0 R /K ${t}${r ? "" : " /A << /O /Table /Scope /Column >>"} >>`), e.push(`${i} 0 R`), t++;
				});
			}), a.push(`1 [${e.join(" ")}]`);
		}
		f.object(E.parentTree, `<< /Nums [${a.join(" ")}] >>`);
	} else f.object(E.structRoot, "<< >>"), f.object(E.parentTree, "<< >>");
	return f.finish(E.catalog, E.info, y(`${m}${G}`));
}
async function w(e, t, n, r) {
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
// packages/components/dist/components/bar-chart/features/pdf.js
async function T(e, t = {}) {
	let n = {
		...e.exportOptions?.pdf,
		...t
	};
	await document.fonts?.ready;
	let r = e.toSVG(), i = new DOMParser().parseFromString(r, "image/svg+xml").documentElement, a = Number(i.getAttribute("width")), o = Number(i.getAttribute("height")), s = n.description ?? e.exportOptions?.accessibility?.description ?? e.generateDescription(), c = C({
		svg: n.mode === "raster" ? void 0 : i,
		image: n.mode === "raster" ? await w(r, a, o, n.scale ?? e.exportOptions?.scale ?? 2) : void 0,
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
export { T as exportPdf };
