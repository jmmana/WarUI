// packages/components/dist/components/rich-text-editor/rte-marks.js
function e(e) {
	return e === "" || e === void 0 ? !0 : typeof e != "string" || e.length > 200 ? !1 : !/[;{}<>\\]|url\s*\(|expression\s*\(|javascript:|@import|\/\*/i.test(e);
}
var t = [
	{
		name: "Marker",
		color: "Mark"
	},
	{
		name: "Selection",
		color: "Highlight"
	},
	{
		name: "Accent",
		color: "AccentColor"
	},
	{
		name: "Link",
		color: "LinkText"
	}
], n = {
	bold: "Mod-b",
	italic: "Mod-i",
	underline: "Mod-u",
	strike: "Mod-Shift-x",
	code: "Mod-e",
	subscript: "Mod-,",
	superscript: "Mod-.",
	clearFormatting: "Mod-\\"
};
function r() {
	let e = typeof navigator > "u" ? void 0 : navigator, t = `${e?.platform ?? ""} ${e?.userAgent ?? ""}`;
	return /mac|iphone|ipad/i.test(t) ? "mac" : /linux|x11/i.test(t) ? "linux" : "windows";
}
function i(e) {
	let t = e.split(/-(?=.)/), n = (t.pop() ?? "").toLowerCase(), r = (e) => t.some((t) => t.toLowerCase() === e.toLowerCase());
	return {
		mod: r("Mod"),
		ctrl: r("Ctrl"),
		alt: r("Alt"),
		shift: r("Shift"),
		key: n
	};
}
function a(e, t, n) {
	let r = i(t), a = n === "mac", o = r.ctrl || r.mod && !a, s = r.mod && a;
	if (e.ctrlKey !== o || e.metaKey !== s || e.altKey !== r.alt) return !1;
	let c = e.key.toLowerCase();
	return r.key.length === 1 && /[a-z0-9]/.test(r.key), c === r.key && e.shiftKey === r.shift;
}
function o(e, t) {
	let n = i(e), r = [];
	return (n.ctrl || n.mod && t !== "mac") && r.push("Control"), n.mod && t === "mac" && r.push("Meta"), n.alt && r.push("Alt"), n.shift && r.push("Shift"), r.push(n.key.length === 1 ? n.key.toUpperCase() : n.key), r.join("+");
}
function s(e) {
	let t = { ...n };
	for (let [n, r] of Object.entries(e ?? {})) r === !1 ? delete t[n] : t[n] = r;
	return t;
}
var c = [
	{
		label: "Sans serif",
		stack: "system-ui, sans-serif"
	},
	{
		label: "Serif",
		stack: "Georgia, serif"
	},
	{
		label: "Monospace",
		stack: "ui-monospace, monospace"
	},
	{
		label: "Rounded",
		stack: "ui-rounded, system-ui, sans-serif"
	},
	{
		label: "Cursive",
		stack: "cursive"
	}
], l = {
	bold: ["strong", "b"],
	italic: ["em", "i"],
	underline: ["u", "span"],
	strike: ["s", "del"]
};
function u(e) {
	let t = {};
	for (let [n, r] of Object.entries(e ?? {})) r.outputTag && l[n]?.includes(r.outputTag) && (t[n] = r.outputTag);
	return t;
}
var d = {
	bold: "Bold",
	italic: "Italic",
	underline: "Underline",
	strike: "Strikethrough",
	code: "Code",
	highlight: "Highlight",
	textColor: "Text color",
	backgroundColor: "Background color",
	fontFamily: "Font family",
	fontSize: "Font size",
	subscript: "Subscript",
	superscript: "Superscript",
	clearFormatting: "Clear formatting"
}, f = {
	textColor: "color",
	backgroundColor: "color",
	fontFamily: "family",
	fontSize: "size"
}, p = {
	textColor: "color",
	backgroundColor: "background-color",
	fontFamily: "font-family",
	fontSize: "font-size"
}, m = /* @__PURE__ */ new Map();
{
	let e = "black 000000 silver c0c0c0 gray 808080 white ffffff maroon 800000 red ff0000 purple 800080 fuchsia ff00ff green 008000 lime 00ff00 olive 808000 yellow ffff00 navy 000080 blue 0000ff teal 008080 aqua 00ffff orange ffa500".split(" ");
	for (let t = 0; t < e.length; t += 2) m.set(e[t], e[t + 1]);
}
var h = new Set("canvas canvastext linktext visitedtext activetext buttonface buttontext buttonborder field fieldtext highlight highlighttext mark marktext graytext accentcolor accentcolortext selecteditem selecteditemtext".split(" "));
function g(e) {
	let t = e.trim().toLowerCase();
	if (t === "transparent") return {
		r: 0,
		g: 0,
		b: 0,
		a: 0
	};
	let n = m.get(t), r = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.exec(t);
	if (r && (n = r[1], n.length <= 4 && (n = [...n].map((e) => e + e).join(""))), n) {
		let e = (e) => parseInt(n.slice(e, e + 2), 16);
		return {
			r: e(0),
			g: e(2),
			b: e(4),
			a: n.length === 8 ? Math.round(e(6) / 255 * 100) / 100 : 1
		};
	}
	let i = /^rgba?\(\s*(\d{1,3}(?:\.\d+)?)[\s,]+(\d{1,3}(?:\.\d+)?)[\s,]+(\d{1,3}(?:\.\d+)?)(?:\s*[,/]\s*(\d*\.?\d+%?))?\s*\)$/.exec(t);
	if (!i) return null;
	let [a, o, s] = [
		i[1],
		i[2],
		i[3]
	].map((e) => Number(e));
	if ([
		a,
		o,
		s
	].some((e) => e > 255)) return null;
	let c = 1;
	return i[4] !== void 0 && (c = i[4].endsWith("%") ? parseFloat(i[4]) / 100 : Number(i[4])), c < 0 || c > 1 ? null : {
		r: Math.round(a),
		g: Math.round(o),
		b: Math.round(s),
		a: c
	};
}
function ee(t, n = "hex") {
	let r = t.trim();
	if (!r || !e(r)) return null;
	if (/^var\(\s*--[\w-]+\s*(?:,[^()]*)?\)$/i.test(r)) return r;
	if (n === "variable") return null;
	if (h.has(r.toLowerCase())) return r;
	let i = g(r);
	if (!i) return null;
	if (n === "rgb") return `${i.a === 1 ? "rgb" : "rgba"}(${(i.a === 1 ? [
		i.r,
		i.g,
		i.b
	] : [
		i.r,
		i.g,
		i.b,
		i.a
	]).join(", ")})`;
	let a = (e) => e.toString(16).padStart(2, "0");
	return `#${a(i.r)}${a(i.g)}${a(i.b)}${i.a === 1 ? "" : a(Math.round(i.a * 255))}`;
}
var te = [
	{
		name: "Text",
		color: "CanvasText"
	},
	{
		name: "Muted",
		color: "GrayText"
	},
	{
		name: "Accent",
		color: "AccentColor"
	},
	{
		name: "Link",
		color: "LinkText"
	},
	{
		name: "Visited",
		color: "VisitedText"
	},
	{
		name: "Active",
		color: "ActiveText"
	},
	{
		name: "Error",
		color: "var(--war-color-error)"
	},
	{
		name: "Warning",
		color: "var(--war-color-warning)"
	},
	{
		name: "Success",
		color: "var(--war-color-success)"
	},
	{
		name: "Info",
		color: "var(--war-color-info)"
	}
];
function ne(t, n, r) {
	let i = p[n];
	i && r && e(r) && t.style.setProperty(i, r);
}
var _ = {
	px: 1,
	pt: 4 / 3,
	rem: 16,
	em: 16
}, re = [
	10,
	12,
	14,
	16,
	18,
	24,
	32,
	48
];
function ie(e, t) {
	let n = /^(\d+(?:\.\d+)?)(px|pt|rem|em)$/.exec((e ?? "").trim());
	if (!n) return null;
	let r = Number(n[1]) * _[n[2]] / _[t];
	return Math.round(r * 100) / 100;
}
function ae(e, t, n) {
	let r = [...n.presets].sort((e, t) => e - t), i = t === 1 ? r.find((t) => t > e) : [...r].reverse().find((t) => t < e);
	return i === void 0 ? null : Math.min(n.max, Math.max(n.min, i));
}
// packages/components/dist/components/rich-text-editor/rte-schema.js
function oe(e) {
	let t = e.match(/\(|\)|\||\*|\+|\?|\{[^}]*\}|[\w-]+/g) ?? [], n = 0, r = () => {
		let e = [i()];
		for (; t[n] === "|";) n++, e.push(i());
		return e.length === 1 ? e[0] : {
			k: "alt",
			items: e
		};
	}, i = () => {
		let e = [];
		for (; n < t.length && t[n] !== ")" && t[n] !== "|";) e.push(a());
		return {
			k: "seq",
			items: e
		};
	}, a = () => {
		let i, a = t[n++];
		if (a === "(") {
			if (i = r(), t[n++] !== ")") throw Error(`Unbalanced ( in "${e}"`);
		} else if (/^[\w-]+$/.test(a)) i = {
			k: "name",
			name: a
		};
		else throw Error(`Unexpected "${a}" in content expression "${e}"`);
		for (;;) {
			let r = t[n];
			if (r === "*") i = {
				k: "rep",
				item: i,
				min: 0,
				max: 1e400
			};
			else if (r === "+") i = {
				k: "rep",
				item: i,
				min: 1,
				max: 1e400
			};
			else if (r === "?") i = {
				k: "rep",
				item: i,
				min: 0,
				max: 1
			};
			else if (r && r.startsWith("{")) {
				let t = /^\{(\d+)(?:,(\d*))?\}$/.exec(r);
				if (!t) throw Error(`Bad range ${r} in "${e}"`);
				let n = Number(t[1]), a = t[2] === void 0 ? n : t[2] === "" ? 1e400 : Number(t[2]);
				i = {
					k: "rep",
					item: i,
					min: n,
					max: a
				};
			} else break;
			n++;
		}
		return i;
	}, o = r();
	if (n < t.length) throw Error(`Unexpected "${t[n]}" in "${e}"`);
	return o;
}
var se = class e {
	nfa;
	states;
	end;
	groups;
	cache;
	constructor(e, t, n, r, i) {
		this.nfa = e, this.states = t, this.end = n, this.groups = r, this.cache = i;
	}
	get validEnd() {
		return this.states.includes(this.end);
	}
	matchType(t) {
		let n = `${this.states.join(",")}>${t}`, r = this.cache.get(n);
		if (r !== void 0) return r;
		let i = /* @__PURE__ */ new Set();
		for (let e of this.states) for (let n of this.nfa[e]) if (n.name === t || n.name && this.groups.get(n.name)?.includes(t)) for (let e of ce(this.nfa, n.to)) i.add(e);
		let a = i.size ? new e(this.nfa, [...i].sort((e, t) => e - t), this.end, this.groups, this.cache) : null;
		return this.cache.set(n, a), a;
	}
	get next() {
		let e = /* @__PURE__ */ new Set();
		for (let t of this.states) for (let n of this.nfa[t]) if (n.name) for (let t of this.groups.get(n.name) ?? [n.name]) e.add(t);
		return [...e];
	}
	fill(e) {
		let t = /* @__PURE__ */ new Set(), n = [{
			m: this,
			path: []
		}];
		for (; n.length;) {
			let { m: r, path: i } = n.shift();
			if (r.validEnd) return i;
			let a = r.states.join(",");
			if (!t.has(a)) {
				t.add(a);
				for (let t of r.next) {
					if (!e(t)) continue;
					let a = r.matchType(t);
					a && n.push({
						m: a,
						path: [...i, t]
					});
				}
			}
		}
		return null;
	}
};
function ce(e, t) {
	let n = /* @__PURE__ */ new Set([t]), r = [t];
	for (; r.length;) {
		let t = r.pop();
		for (let i of e[t]) i.name === null && !n.has(i.to) && (n.add(i.to), r.push(i.to));
	}
	return [...n];
}
function le(e) {
	let t = [], n = () => t.push([]) - 1, r = (e, i) => {
		switch (e.k) {
			case "name": {
				let r = n();
				return t[i].push({
					name: e.name,
					to: r
				}), r;
			}
			case "seq": {
				let t = i;
				for (let n of e.items) t = r(n, t);
				return t;
			}
			case "alt": {
				let a = n();
				for (let o of e.items) {
					let e = n();
					t[i].push({
						name: null,
						to: e
					}), t[r(o, e)].push({
						name: null,
						to: a
					});
				}
				return a;
			}
			case "rep": {
				let a = i;
				for (let t = 0; t < e.min; t++) a = r(e.item, a);
				if (e.max === 1e400) {
					let i = n();
					t[a].push({
						name: null,
						to: i
					});
					let o = r(e.item, i);
					return t[o].push({
						name: null,
						to: i
					}), i;
				}
				let o = n();
				t[a].push({
					name: null,
					to: o
				});
				for (let n = e.min; n < e.max; n++) a = r(e.item, a), t[a].push({
					name: null,
					to: o
				});
				return o;
			}
		}
	}, i = n();
	return {
		nfa: t,
		start: i,
		end: r(e, i)
	};
}
var ue = class {
	spec;
	nodes = {};
	marks = {};
	top;
	groups = /* @__PURE__ */ new Map();
	constructor(e) {
		this.spec = e;
		let t = {
			...e.nodes,
			text: {
				group: "inline",
				inline: !0,
				...e.nodes.text ?? {}
			}
		};
		if (this.top = e.topNode ?? "doc", !t[this.top]) throw Error(`Schema is missing the top node "${this.top}"`);
		for (let [e, n] of Object.entries(t)) for (let t of (n.group ?? "").split(/\s+/).filter(Boolean)) {
			let n = this.groups.get(t) ?? [];
			n.push(e), this.groups.set(t, n);
		}
		let n = e.marks ?? {}, r = /* @__PURE__ */ new Map();
		for (let [e, t] of Object.entries(n)) for (let n of (t.group ?? "").split(/\s+/).filter(Boolean)) r.set(n, [...r.get(n) ?? [], e]);
		let i = 0;
		for (let [e, t] of Object.entries(n)) {
			let a = t.excludes === void 0 ? [e] : t.excludes === "_" ? Object.keys(n) : t.excludes.split(/\s+/).filter(Boolean).flatMap((e) => r.get(e) ?? [e]);
			for (let t of a) if (!n[t]) throw Error(`Mark "${e}" excludes unknown mark "${t}"`);
			this.marks[e] = {
				name: e,
				spec: t,
				rank: i++,
				excludes: a
			};
		}
		let a = /* @__PURE__ */ new Map();
		for (let [e, n] of Object.entries(t)) {
			let r = n.content ?? "", { nfa: i, start: o, end: s } = le(oe(r));
			for (let n of i) for (let r of n) if (r.name && !t[r.name] && !this.groups.has(r.name)) throw Error(`Node "${e}" content references unknown type "${r.name}"`);
			let c = e === "text", l = r === "" && !c, u = n.inline ?? (n.group ?? "").split(/\s+/).includes("inline"), d = new se(i, ce(i, o), s, this.groups, a);
			this.nodes[e] = {
				name: e,
				spec: n,
				isText: c,
				isInline: c || u,
				isLeaf: l || c,
				isAtom: c ? !1 : n.atom ?? l,
				isTextblock: !1,
				isBlock: !(c || u),
				groups: (n.group ?? "").split(/\s+/).filter(Boolean),
				match: d
			};
		}
		for (let e of Object.values(this.nodes)) {
			let t = e.match.next;
			e.isTextblock = !e.isLeaf && !e.isText && t.length > 0 && t.every((e) => this.nodes[e].isInline);
		}
		if (this.nodes[this.top].isInline) throw Error("The top node cannot be inline");
	}
	nodeType(e) {
		let t = this.nodes[e];
		if (!t) throw Error(`Unknown node type "${e}"`);
		return t;
	}
	hasNode(e) {
		return e in this.nodes;
	}
	hasMark(e) {
		return e in this.marks;
	}
	allowsMark(e, t) {
		if (!this.marks[t]) return !1;
		let n = this.nodes[e]?.spec.marks;
		return n === void 0 || n === "_" || n.split(/\s+/).filter(Boolean).some((e) => e === t || this.marks[t].spec.group?.split(/\s+/).includes(e));
	}
	createDefault(e) {
		let t = this.nodes[e];
		if (!t || t.isText) return null;
		let n = this.defaultAttrs(e);
		if (n === null) return null;
		let r = t.match.fill((e) => !this.nodes[e].isText);
		if (!r) return null;
		let i = [];
		for (let e of r) {
			let t = this.createDefault(e);
			if (!t) return null;
			i.push(t);
		}
		let a = { type: e };
		return Object.keys(n).length && (a.attrs = n), t.isLeaf || (a.content = i), a;
	}
	defaultAttrs(e) {
		let t = {};
		for (let [n, r] of Object.entries(this.nodes[e]?.spec.attrs ?? {})) if (r.default === void 0) {
			if (r.required) return null;
		} else t[n] = r.default;
		return t;
	}
	get defaultBlock() {
		return this.nodes[this.top].match.next.find((e) => this.nodes[e].isTextblock) ?? "paragraph";
	}
	validate(e) {
		let t = [], n = (e, r) => {
			let i = this.nodes[e.type];
			if (!i) return void t.push(`${r}: unknown node type "${e.type}"`);
			if (i.isText) {
				e.text || t.push(`${r}: empty text node`);
				for (let n of e.marks ?? []) this.marks[n.type] || t.push(`${r}: unknown mark "${n.type}"`);
				return;
			}
			let a = i.match;
			(e.content ?? []).forEach((i, o) => {
				a &&= a.matchType(i.type), a || t.push(`${r}/${o}: "${i.type}" is not allowed in "${e.type}"`), n(i, `${r}/${o}`);
			}), a && !a.validEnd && t.push(`${r}: "${e.type}" is missing required content`);
			for (let [n, a] of Object.entries(i.spec.attrs ?? {})) {
				let i = e.attrs?.[n] ?? a.default;
				i === void 0 && a.required ? t.push(`${r}: missing attr "${n}"`) : i !== void 0 && a.validate && !a.validate(i) && t.push(`${r}: invalid attr "${n}"`);
			}
		};
		return n(e, ""), t;
	}
};
function v(e) {
	return new ue(e);
}
var de = [
	"http:",
	"https:",
	"mailto:",
	"tel:"
];
function y(e, t = de) {
	if (typeof e != "string") return !1;
	let n = e.replace(/[\u0000- ]+/g, "").toLowerCase(), r = /^([a-z][a-z0-9+.-]*:)/.exec(n);
	return !r || t.includes(r[1]);
}
var fe = (e, t, n) => {
	let r = Math.round(Number(e));
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : t;
}, b = {
	nodes: {
		doc: { content: "block+" },
		paragraph: {
			content: "inline*",
			group: "block"
		},
		heading: {
			content: "inline*",
			group: "block",
			defining: !0,
			next: "paragraph",
			attrs: { level: {
				default: 1,
				validate: (e) => Number.isInteger(e) && e >= 1 && e <= 6,
				coerce: (e) => fe(e, 1, 6)
			} }
		},
		blockquote: {
			content: "block+",
			group: "block",
			defining: !0
		},
		code_block: {
			content: "text*",
			group: "block",
			marks: "",
			code: !0,
			defining: !0,
			attrs: { language: { default: "" } }
		},
		horizontal_rule: { group: "block" },
		bullet_list: {
			content: "list_item+",
			group: "block"
		},
		ordered_list: {
			content: "list_item+",
			group: "block",
			attrs: { start: {
				default: 1,
				coerce: (e) => fe(e, 1, 1e9)
			} }
		},
		list_item: {
			content: "paragraph block*",
			defining: !0
		},
		hard_break: {
			group: "inline",
			inline: !0
		},
		image: {
			group: "inline",
			inline: !0,
			draggable: !0,
			attrs: {
				src: {
					required: !0,
					validate: (e) => y(e)
				},
				alt: { default: "" },
				title: { default: "" }
			}
		},
		mention: {
			group: "inline",
			inline: !0,
			atom: !0,
			attrs: {
				id: { required: !0 },
				label: { default: "" }
			}
		}
	},
	marks: {
		bold: { group: "format" },
		italic: { group: "format" },
		underline: { group: "format" },
		strike: { group: "format" },
		textColor: { attrs: { color: {
			required: !0,
			validate: (t) => e(t)
		} } },
		backgroundColor: { attrs: { color: {
			required: !0,
			validate: (t) => e(t)
		} } },
		fontFamily: { attrs: { family: {
			required: !0,
			validate: (t) => e(t)
		} } },
		fontSize: { attrs: { size: {
			required: !0,
			validate: (t) => e(t)
		} } },
		highlight: { attrs: { color: {
			default: "",
			validate: (t) => e(t)
		} } },
		subscript: { excludes: "superscript" },
		superscript: { excludes: "subscript" },
		code: { excludes: "_" },
		link: {
			inclusive: !1,
			attrs: {
				href: {
					required: !0,
					validate: (e) => y(e)
				},
				title: { default: "" }
			}
		}
	}
}, pe = {
	nodes: {
		doc: { content: "paragraph+" },
		paragraph: { content: "inline*" }
	},
	marks: {
		bold: {},
		italic: {}
	}
}, me = {
	nodes: {
		doc: { content: "heading" },
		heading: {
			content: "inline*",
			attrs: { level: { default: 1 } }
		},
		hard_break: {
			inline: !0,
			group: "inline"
		}
	},
	marks: { bold: {} }
}, he = v(b);
function x(e) {
	return typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" || typeof e == "bigint" ? String(e) : "";
}
// packages/components/dist/components/rich-text-editor/rte-doc.js
function S(e, t = !0) {
	if (e === void 0) return "null";
	if (typeof e != "object" || !e) return JSON.stringify(e);
	if (Array.isArray(e)) return `[${e.map((e) => S(e, t)).join(",")}]`;
	let n = Object.keys(e).filter((t) => e[t] !== void 0);
	return t && n.sort(), `{${n.map((n) => `${JSON.stringify(n)}:${S(e[n], t)}`).join(",")}}`;
}
var C = (e, t) => e.type === t.type && S(e.attrs ?? {}) === S(t.attrs ?? {});
function w(e, t) {
	let n = e ?? [], r = t ?? [];
	return n.length === r.length && n.every((e, t) => C(e, r[t]));
}
var T = (e, t) => S(e) === S(t);
function ge(e) {
	let t = 0x811c9dc5, n = S(e);
	for (let e = 0; e < n.length; e++) t ^= n.charCodeAt(e), t = Math.imul(t, 16777619) >>> 0;
	return t.toString(16).padStart(8, "0");
}
var E = /* @__PURE__ */ new WeakMap();
function D(e, t) {
	if (t.type === "text") {
		let n = t.marks?.length ? t.marks : void 0;
		for (let r of t.text ?? "") for (let t = 0; t < r.length; t++) {
			let i = {
				k: "t",
				ch: r[t]
			};
			n && (i.marks = n), e.push(i);
		}
		return;
	}
	if (t.content === void 0) {
		let n = {
			k: "l",
			type: t.type
		};
		t.attrs && (n.attrs = t.attrs), t.marks?.length && (n.marks = t.marks), e.push(n);
		return;
	}
	let n = {
		k: "o",
		type: t.type
	};
	t.attrs && (n.attrs = t.attrs), e.push(n);
	for (let n of t.content) D(e, n);
	e.push({ k: "c" });
}
function O(e) {
	let t = E.get(e);
	if (t) return t;
	let n = [];
	for (let t of e.content ?? []) D(n, t);
	return E.set(e, n), n;
}
function _e(e, t = "doc") {
	let n = {
		type: t,
		content: []
	}, r = [n], i = (e) => {
		r[r.length - 1].content.push(e);
	};
	for (let t of e) if (t.k === "o") {
		let e = {
			type: t.type,
			content: []
		};
		t.attrs && (e.attrs = t.attrs), r.push(e);
	} else if (t.k === "c") {
		if (r.length > 1) {
			let e = r.pop();
			r[r.length - 1].content.push(e);
		}
	} else if (t.k === "l") {
		let e = { type: t.type };
		t.attrs && (e.attrs = t.attrs), t.marks?.length && (e.marks = t.marks), i(e);
	} else {
		let e = r[r.length - 1].content, n = e[e.length - 1];
		if (n && n.type === "text" && w(n.marks, t.marks)) n.text += t.ch;
		else {
			let n = {
				type: "text",
				text: t.ch
			};
			t.marks?.length && (n.marks = t.marks), e.push(n);
		}
	}
	for (; r.length > 1;) {
		let e = r.pop();
		r[r.length - 1].content.push(e);
	}
	return n;
}
var k = (e) => O(e).length;
function A(e, t) {
	let n = O(e);
	if (t < 0 || t > n.length) throw RangeError(`Position ${t} out of range`);
	let r = [];
	for (let e = 0; e < t; e++) {
		let t = n[e];
		t.k === "o" ? r.push({
			type: t.type,
			...t.attrs ? { attrs: t.attrs } : {},
			start: e + 1
		}) : t.k === "c" && r.pop();
	}
	let i = r[r.length - 1], a = i ? i.start : 0;
	return {
		pos: t,
		path: r,
		depth: r.length,
		parentOffset: t - a,
		parentType: i ? i.type : e.type,
		parentStart: a,
		parentEnd: i ? j(n, a) : n.length
	};
}
function j(e, t) {
	let n = 0;
	for (let r = t; r < e.length; r++) {
		let t = e[r];
		if (t.k === "o") n++;
		else if (t.k === "c") {
			if (n === 0) return r;
			n--;
		}
	}
	return e.length;
}
function M(e, t) {
	let n = O(e), r = [], i = [];
	return n.forEach((e, n) => {
		if (e.k === "o") {
			let a = {
				open: n,
				start: n + 1,
				end: -1,
				type: e.type,
				depth: i.length,
				...e.attrs ? { attrs: e.attrs } : {}
			};
			i.push(a), t.nodes[e.type]?.isTextblock && r.push(a);
		} else if (e.k === "c") {
			let e = i.pop();
			e && (e.end = n);
		}
	}), r;
}
function ve(e, t, n, r = "\n", i = "") {
	let a = O(e), o = "", s = !1;
	for (let e = Math.max(0, t); e < Math.min(n, a.length); e++) {
		let t = a[e];
		t.k === "t" ? (o += t.ch, s = !1) : t.k === "l" ? o += i : t.k === "c" ? s = !0 : s && o && (o += r, s = !1);
	}
	return o;
}
var ye = (e) => ve(e, 0, k(e), "\n");
function N(e, t, n, r, i = "") {
	let a = {};
	for (let [o, s] of Object.entries(e ?? {})) {
		let e = t?.[o];
		if (e === void 0) e = s.default;
		else if (s.validate && !s.validate(e)) {
			let t;
			if (n === "coerce" && s.coerce && (t = s.coerce(e), s.validate(t) || (t = void 0)), t === void 0 && n === "coerce" && (t = s.default), r?.push({
				node: i,
				attr: o,
				value: e,
				action: t === void 0 ? "reject" : n === "coerce" ? "coerce" : "reject"
			}), e = n === "coerce" ? t : void 0, n === "reject") return null;
		}
		if (e === void 0) {
			if (s.required) return null;
		} else a[o] = e;
	}
	for (let [n, r] of Object.entries(t ?? {})) !(n in (e ?? {})) && r !== void 0 && (a[n] = r);
	return a;
}
function be(e, t, n = {}) {
	let r = [], i = n.attrPolicy ?? "coerce", a = (e, t, n, i) => {
		r.push({
			path: e || "/",
			rule: t,
			action: n,
			...i ? { detail: i } : {}
		});
	}, o = (t, r, o) => {
		if (!t?.length) return;
		let s = [];
		for (let c of t) {
			if (!e.marks[c.type]) {
				a(o, "unknown-mark", "remove", c.type);
				continue;
			}
			if (!e.allowsMark(r, c.type)) {
				a(o, "mark-not-allowed", "remove", c.type);
				continue;
			}
			let t = e.marks[c.type].spec, l = [], u = N(t.attrs, c.attrs, i, l, c.type);
			if (l.forEach((e) => n.onAttrIssue?.(e)), !u) {
				a(o, "invalid-mark-attrs", "remove", c.type);
				continue;
			}
			let d = { type: c.type };
			Object.keys(u).length && (d.attrs = u), s.some((e) => e.type === c.type) || s.push(d);
		}
		s.sort((t, n) => e.marks[t.type].rank - e.marks[n.type].rank);
		let c = [];
		for (let t of s) {
			let n = c.find((n) => e.marks[n.type].excludes.includes(t.type) && n.type !== t.type), r = s.find((n) => e.marks[t.type].excludes.includes(n.type) && n.type !== t.type && c.includes(n));
			n ? a(o, "mark-excluded", "remove", t.type) : r ? c.splice(c.indexOf(r), 1, t) : c.push(t);
		}
		return c.length ? c : void 0;
	}, s = (t, r, c) => {
		let u = e.nodes[t.type];
		if (!u) return a(c, "unknown-node", "unwrap", t.type), t.content ? l(t.content.flatMap((e, t) => s(e, r, `${c}/${t}`)), r, c, !1) : t.text ? s({
			type: "text",
			text: t.text,
			...t.marks ? { marks: t.marks } : {}
		}, r, c) : [];
		if (u.isText) {
			if (!t.text) return [];
			let e = o(t.marks, r, c);
			return [{
				type: "text",
				text: t.text,
				...e ? { marks: e } : {}
			}];
		}
		let d = [], f = N(u.spec.attrs, t.attrs, i, d, t.type);
		if (d.forEach((e) => n.onAttrIssue?.(e)), !f) return a(c, "invalid-attrs", "unwrap", t.type), l((t.content ?? []).flatMap((e, t) => s(e, r, `${c}/${t}`)), r, c, !1);
		let p = { type: t.type };
		if (Object.keys(f).length && (p.attrs = f), t.marks?.length && u.isInline) {
			let e = o(t.marks, r, c);
			e && (p.marks = e);
		}
		if (u.isLeaf) return [p];
		let m = l((t.content ?? []).flatMap((e, n) => s(e, t.type, `${c}/${n}`)), t.type, c, !0);
		return m === null ? (a(c, "unfillable", "remove", t.type), []) : (p.content = m, [p]);
	}, c = (e) => {
		let t = [];
		for (let n of e) {
			let e = t[t.length - 1];
			n.type === "text" && e?.type === "text" && w(e.marks, n.marks) ? t[t.length - 1] = {
				...e,
				text: e.text + n.text
			} : t.push(n);
		}
		return t;
	};
	function l(t, n, r, i) {
		let o = e.nodes[n];
		if (!i) return t;
		let s = o.match, l = [], u = null, d = [...c(t)];
		for (; d.length;) {
			let t = d.shift(), n = e.nodes[t.type], i = s.matchType(t.type);
			if (i) {
				l.push(t), s = i, u = null;
				continue;
			}
			if (u && n.isInline) {
				let n = e.nodes[u.type].match;
				for (let e of u.node.content) n = n.matchType(e.type) ?? n;
				if (n.matchType(t.type)) {
					u.node.content.push(t);
					continue;
				}
			}
			if (n.isInline) {
				let n = s.next.find((n) => e.nodes[n].isTextblock && e.nodes[n].match.matchType(t.type) && e.defaultAttrs(n)), i = n ? s.matchType(n) : null;
				if (n && i) {
					let o = {
						type: n,
						content: [t]
					}, c = e.defaultAttrs(n);
					Object.keys(c).length && (o.attrs = c), a(r, "inline-in-block-context", "wrap", n), l.push(o), s = i, u = {
						node: o,
						type: n
					};
					continue;
				}
			}
			let o = !1;
			for (let n of s.next) {
				let i = s.matchType(n), c = e.nodes[n] && !e.nodes[n].isText ? e.createDefault(n) : null;
				if (i && c && i.matchType(t.type)) {
					a(r, "missing-required-child", "insert", n), l.push(c), s = i.matchType(t.type), l.push(t), o = !0;
					break;
				}
			}
			o || (!n.isLeaf && t.content ? (a(r, "not-allowed", "unwrap", t.type), d.unshift(...c(t.content))) : a(r, "not-allowed", "remove", t.type));
		}
		if (!s.validEnd) {
			let t = s.fill((t) => !e.nodes[t].isText && e.createDefault(t) !== null);
			if (!t) return null;
			for (let n of t) a(r, "missing-required-child", "insert", n), l.push(e.createDefault(n));
		}
		return l;
	}
	let u = l((t.content ?? []).flatMap((t, n) => s(t, e.top, `/${n}`)), e.top, "", !0);
	u === null && (a("", "unfillable", "reset"), u = e.createDefault(e.top)?.content ?? []);
	let d = {
		type: e.top,
		content: u
	};
	return t.attrs && (d.attrs = t.attrs), {
		doc: d,
		report: {
			changed: r.length > 0 || !T(t, d),
			entries: r
		}
	};
}
// packages/components/dist/components/rich-text-editor/rte-state.js
var P = class e {
	maps;
	constructor(e = []) {
		this.maps = e;
	}
	get length() {
		return this.maps.length;
	}
	append(e) {
		this.maps.push(...e.maps);
	}
	mapResult(e, t = 1) {
		let n = !1;
		for (let r of this.maps) {
			if (r.same) continue;
			let i = r.from + r.oldSize;
			if (e < r.from) continue;
			if (e > i) {
				e += r.newSize - r.oldSize;
				continue;
			}
			let a = r.oldSize ? e === r.from ? -1 : e === i ? 1 : t : t;
			r.oldSize && e > r.from && e < i && (n = !0), e = r.from + (a < 0 ? 0 : r.newSize);
		}
		return {
			pos: e,
			deleted: n
		};
	}
	map(e, t = 1) {
		return this.mapResult(e, t).pos;
	}
	slice(t, n = this.maps.length) {
		return new e(this.maps.slice(t, n));
	}
}, F = class e {
	from;
	to;
	tokens;
	same;
	constructor(e, t, n, r = !1) {
		this.from = e, this.to = t, this.tokens = n, this.same = r;
	}
	apply(e) {
		let t = O(e);
		return this.from < 0 || this.to > t.length || this.from > this.to ? { error: `Step range ${this.from}-${this.to} is outside the document (${t.length})` } : {
			doc: _e([
				...t.slice(0, this.from),
				...this.tokens,
				...t.slice(this.to)
			], e.type),
			removed: t.slice(this.from, this.to)
		};
	}
	invert(t) {
		return new e(this.from, this.from + this.tokens.length, t, this.same);
	}
	get map() {
		return {
			from: this.from,
			oldSize: this.to - this.from,
			newSize: this.tokens.length,
			same: this.same
		};
	}
	mapThrough(t, n = 1) {
		let r = this.from === this.to, i = t.mapResult(this.from, r ? n : 1), a = r ? i : t.mapResult(this.to, -1);
		return this.to > this.from && i.deleted && a.deleted && i.pos >= a.pos ? null : new e(i.pos, Math.max(i.pos, a.pos), this.tokens, this.same);
	}
	toJSON() {
		return {
			stepType: "replace",
			from: this.from,
			to: this.to,
			tokens: [...this.tokens],
			...this.same ? { same: !0 } : {}
		};
	}
	static fromJSON(t) {
		if (t?.stepType !== "replace") throw Error("Unknown step type");
		return new e(t.from, t.to, t.tokens, t.same ?? !1);
	}
}, I = (e, t = e) => ({
	type: "text",
	anchor: e,
	head: t
});
function L(e, t) {
	let n = k(t);
	switch (e.type) {
		case "text": {
			let t = e.anchor, n = e.head;
			return {
				from: Math.min(t, n),
				to: Math.max(t, n)
			};
		}
		case "node": {
			let n = e.from;
			return {
				from: n,
				to: n + xe(t, n)
			};
		}
		case "all": return {
			from: 0,
			to: n
		};
		case "gap": return {
			from: e.pos,
			to: e.pos
		};
		default: return {
			from: Number(e.from ?? 0),
			to: Number(e.to ?? e.from ?? 0)
		};
	}
}
function xe(e, t) {
	let n = O(e), r = n[t];
	if (!r) return 0;
	if (r.k !== "o") return 1;
	let i = 0;
	for (let e = t; e < n.length; e++) {
		let r = n[e].k;
		if (r === "o") i++;
		else if (r === "c" && --i === 0) return e - t + 1;
	}
	return n.length - t;
}
function Se(e, t) {
	return S(e) === S(t);
}
function Ce(e, t, n) {
	return n < 0 || n > k(e) ? !1 : !!t.nodes[A(e, n).parentType]?.isTextblock;
}
function R(e, t, n, r = 1) {
	let i = k(e), a = Math.min(i, Math.max(0, n));
	for (let n = 0; n <= i; n++) for (let o of r > 0 ? [1, -1] : [-1, 1]) {
		let r = a + n * o;
		if (r >= 0 && r <= i && Ce(e, t, r)) return r;
	}
	return null;
}
function z(e, t, n) {
	let r = k(e);
	if (n.type === "all" || n.type === "gap") return n.type === "gap" ? {
		type: "gap",
		pos: Math.min(r, Math.max(0, n.pos))
	} : n;
	if (n.type === "node") {
		let r = n.from, i = O(e)[r];
		if (i && (i.k === "l" || i.k === "o")) return n;
		let a = R(e, t, r);
		return a === null ? { type: "all" } : I(a);
	}
	let i = n.anchor, a = n.head, o = (n, r) => Ce(e, t, n) ? n : R(e, t, n, r) ?? 0;
	return I(o(i, i <= a ? 1 : -1), o(a, a < i ? -1 : 1));
}
var we = class {
	before;
	steps = [];
	removed = [];
	mapping = new P();
	meta = /* @__PURE__ */ new Map();
	doc;
	selection;
	storedMarks;
	failed;
	time = Date.now();
	constructor(e, t) {
		this.before = e, this.doc = e.doc, t !== void 0 && (this.time = t);
	}
	get docChanged() {
		return this.steps.some((e) => !e.same || e.tokens.length > 0 || e.to > e.from);
	}
	get selectionSet() {
		return this.selection !== void 0;
	}
	setMeta(e, t) {
		return this.meta.set(e, t), this;
	}
	getMeta(e) {
		return this.meta.get(e);
	}
	step(e) {
		if (this.failed) return !1;
		let t = e.apply(this.doc);
		return "error" in t ? (this.failed = t.error, !1) : (this.doc = t.doc, this.steps.push(e), this.removed.push(t.removed), this.mapping.maps.push(e.map), !0);
	}
	replace(e, t, n, r = !1) {
		return this.step(new F(e, t, n, r)), this;
	}
	delete(e, t) {
		return this.replace(e, t, []);
	}
	insertText(e, t, n, r) {
		let i = [];
		for (let e of n) for (let t = 0; t < e.length; t++) i.push({
			k: "t",
			ch: e[t],
			...r?.length ? { marks: [...r] } : {}
		});
		return this.replace(e, t, i);
	}
	setSelection(e) {
		return this.selection = e, this;
	}
	setStoredMarks(e) {
		return this.storedMarks = e, this;
	}
	mapPos(e, t = 1) {
		return this.mapping.map(e, t);
	}
	inverted() {
		return this.steps.map((e, t) => e.invert(this.removed[t])).reverse();
	}
	changedRanges() {
		let e = [];
		return this.steps.forEach((t, n) => {
			if (t.same && t.tokens.length === t.to - t.from && t.tokens.every((e, t) => S(e) === S(this.removed[n][t]))) return;
			let r = this.mapping.slice(n + 1), i = r.map(t.from, -1), a = r.map(t.from + t.tokens.length, 1);
			e.push({
				from: i,
				to: Math.max(i, a)
			});
		}), B(e);
	}
};
function B(e) {
	let t = [...e].sort((e, t) => e.from - t.from), n = [];
	for (let e of t) {
		let t = n[n.length - 1];
		t && e.from <= t.to ? t.to = Math.max(t.to, e.to) : n.push({ ...e });
	}
	return n;
}
function V(e, t, n, r = null) {
	let i = {
		schema: e,
		doc: t,
		selection: z(t, e, n ?? I(R(t, e, 0) ?? 0)),
		storedMarks: r,
		get tr() {
			return new we(i);
		}
	};
	return i;
}
function Te(e, t) {
	let n = t.selection ?? H(e.selection, t.mapping);
	n = z(t.doc, e.schema, n);
	let r = t.storedMarks === void 0 ? t.docChanged || t.selection ? null : e.storedMarks : t.storedMarks;
	return V(e.schema, t.doc, n, r);
}
function H(e, t) {
	switch (e.type) {
		case "text": {
			let n = e.anchor, r = e.head;
			return I(t.map(n, n <= r ? -1 : 1), t.map(r, r < n ? -1 : 1));
		}
		case "node": {
			let n = t.mapResult(e.from, 1);
			return n.deleted ? {
				type: "gap",
				pos: n.pos
			} : {
				type: "node",
				from: n.pos
			};
		}
		case "gap": return {
			type: "gap",
			pos: t.map(e.pos, 1)
		};
		default: return e;
	}
}
// packages/components/dist/components/rich-text-editor/rte-commands.js
function U(e) {
	return O({
		type: "doc",
		content: [...e]
	});
}
function W(e, t, n) {
	let r = e.marks[n.type];
	if (!r) return [...t ?? []];
	let i = (t ?? []).filter((t) => t.type !== n.type && !r.excludes.includes(t.type) && !e.marks[t.type]?.excludes.includes(n.type));
	return i.push(n), i.sort((t, n) => (e.marks[t.type]?.rank ?? 0) - (e.marks[n.type]?.rank ?? 0));
}
var G = (e, t, n) => (e ?? []).filter((e) => e.type !== t || n !== void 0 && !C(e, {
	type: t,
	attrs: n
}));
function K(e, t, n) {
	let r = O(t), i = r[n - 1], a = r[n], o = (e) => e && e.k === "t" ? e.marks ?? [] : null, s = o(i), c = o(a);
	return s ? s.filter((t) => e.marks[t.type]?.spec.inclusive !== !1 || c?.some((e) => C(e, t))) : c ? [...c] : [];
}
function q(e) {
	let { from: t, to: n } = L(e.selection, e.doc);
	return e.storedMarks ?? (t === n ? K(e.schema, e.doc, t) : K(e.schema, e.doc, t + 1 > n ? t : t + 1));
}
function Ee(e, t, n) {
	let { from: r, to: i } = L(e.selection, e.doc), a = /* @__PURE__ */ new Set(), o = !1, s = (e) => {
		let r = e?.find((e) => e.type === t);
		r ? a.add(x(r.attrs?.[n])) : o = !0;
	};
	if (r === i) s(q(e));
	else {
		let t = O(e.doc);
		for (let e = r; e < i; e++) {
			let n = t[e];
			n.k === "t" && s(n.marks);
		}
	}
	return {
		values: [...a],
		uncovered: o
	};
}
function J(e, t) {
	let { from: n, to: r } = L(e.selection, e.doc);
	if (n === r) return q(e).some((e) => e.type === t) ? "all" : "none";
	let i = O(e.doc), a = 0, o = 0;
	for (let e = n; e < r; e++) {
		let n = i[e];
		n.k === "t" && (o++, n.marks?.some((e) => e.type === t) && a++);
	}
	return o === 0 ? "none" : a === o ? "all" : a === 0 ? "none" : "some";
}
function Y(e, t, n, r) {
	let i = O(e.doc), a = A(e.doc, t).path.map((e) => e.type), o = [], s = !1;
	for (let c = t; c < n; c++) {
		let t = i[c];
		if (t.k === "o" ? a.push(t.type) : t.k === "c" && a.pop(), t.k === "t" || t.k === "l" && e.schema.nodes[t.type]?.isInline) {
			let n = r(t.marks, a[a.length - 1] ?? e.doc.type);
			n.length === (t.marks?.length ?? 0) && n.every((e, n) => C(e, (t.marks ?? [])[n])) || (s = !0);
			let i = { ...t };
			n.length ? i.marks = n : delete i.marks, o.push(i);
		} else o.push(t);
	}
	return s ? e.tr.replace(t, n, o, !0).setMeta("formatting", !0) : null;
}
function X(e, t, n, r) {
	let { from: i, to: a } = r ?? L(e.selection, e.doc);
	return i === a ? e.tr.setStoredMarks(W(e.schema, q(e), {
		type: t,
		...n ? { attrs: n } : {}
	})) : Y(e, i, a, (r, i) => e.schema.allowsMark(i, t) ? W(e.schema, r, {
		type: t,
		...n ? { attrs: n } : {}
	}) : r ?? []);
}
function Z(e, t, n) {
	let { from: r, to: i } = n ?? L(e.selection, e.doc);
	return r === i ? e.tr.setStoredMarks(G(q(e), t)) : Y(e, r, i, (e) => G(e, t));
}
function De(e, t) {
	for (let [n, r] of Object.entries(e.schema.marks)) if (n !== t && r.excludes.includes(t) && !e.schema.marks[t]?.excludes.includes(n) && J(e, n) === "all") return n;
	return null;
}
function Oe(e, t, n) {
	if (!e.schema.hasMark(t)) return null;
	let r = J(e, t);
	if (r !== "all" && De(e, t)) return null;
	let { from: i, to: a } = L(e.selection, e.doc);
	return i !== a && !M(e.doc, e.schema).some((n) => n.start <= a && n.end >= i && e.schema.allowsMark(n.type, t)) ? null : r === "all" ? Z(e, t) : X(e, t, n);
}
function ke(e) {
	let { from: t, to: n } = L(e.selection, e.doc);
	return M(e.doc, e.schema).filter((e) => e.start <= n && e.end >= t && (t !== n || e.start <= t && e.end >= t));
}
function Q(e, t, n) {
	let r = e.schema.nodes[t];
	if (!r || !r.isTextblock) return null;
	let i = ke(e);
	if (!i.length) return null;
	let a = e.tr, o = {
		...e.schema.defaultAttrs(t) ?? {},
		...n ?? {}
	};
	for (let n of [...i].reverse()) {
		let r = O(a.doc).slice(n.start, n.end).map((n) => n.k === "t" && n.marks ? {
			...n,
			marks: n.marks.filter((n) => e.schema.allowsMark(t, n.type))
		} : n).map((e) => e.k === "t" && e.marks && !e.marks.length ? {
			k: "t",
			ch: e.ch
		} : e), i = {
			k: "o",
			type: t,
			...Object.keys(o).length ? { attrs: o } : {}
		};
		a.replace(n.open, n.end, [i, ...r]);
	}
	return a.setSelection(e.selection);
}
var Ae = (e, t, n) => {
	let r = ke(e);
	return r.length > 0 && r.every((e) => e.type === t && Object.entries(n ?? {}).every(([t, n]) => e.attrs?.[t] === n));
};
function je(e, t, n) {
	return Ae(e, t, n) ? Q(e, e.schema.defaultBlock) : Q(e, t, n);
}
function Me(e) {
	let { from: t, to: n } = L(e.selection, e.doc), r = O(e.doc), i = A(e.doc, t).path, a = A(e.doc, n).path, o = 0;
	for (; o < i.length && o < a.length && i[o].start === a[o].start;) o++;
	return o = Math.min(o, i.length - 1, a.length - 1), o < 0 || !i[o] || !a[o] ? null : {
		start: i[o].start - 1,
		end: j(r, a[o].start) + 1,
		depth: o
	};
}
function Ne(e, t, n, r) {
	let i = (t, n) => !!e.nodes[t]?.match.matchType(n);
	if (i(t, n) && i(n, r)) return [n];
	for (let a of e.nodes[n].match.next) if (!e.nodes[a].isText && i(t, n) && i(n, a) && i(a, r)) return [n, a];
	return null;
}
function Pe(e, t, n) {
	let r = Me(e);
	if (!r || !e.schema.nodes[t]) return null;
	let i = O(e.doc), a = A(e.doc, r.start).parentType, o = i[r.start], s = o.k === "o" || o.k === "l" ? o.type : "paragraph", c = Ne(e.schema, a, t, s);
	if (!c) return null;
	let l = i.slice(r.start, r.end), u = l, d = c.slice(1);
	if (d.length) {
		u = [];
		let e = 0;
		for (; e < l.length;) {
			let t = 0, n = e;
			do {
				let e = l[n].k;
				e === "o" ? t++ : e === "c" && t--, n++;
			} while (t > 0 && n < l.length);
			for (let e of d) u.push({
				k: "o",
				type: e
			});
			u.push(...l.slice(e, n));
			for (let e = 0; e < d.length; e++) u.push({ k: "c" });
			e = n;
		}
	}
	let f = {
		k: "o",
		type: c[0],
		...n ? { attrs: n } : {}
	}, p = e.tr.replace(r.start, r.end, [
		f,
		...u,
		{ k: "c" }
	]), { from: m, to: h } = L(e.selection, e.doc);
	return p.setSelection(I(m + 1 + d.length, h + 1 + d.length));
}
function Fe(e) {
	let t = Me(e);
	if (!t || t.depth < 1) return null;
	let n = O(e.doc), r = A(e.doc, t.start).path, i = r[r.length - 1].start, a = j(n, i), o = n[i - 1], s = n.slice(i, t.start), c = n.slice(t.end, a), l = [];
	s.length && l.push(o, ...s, { k: "c" }), l.push(...n.slice(t.start, t.end)), c.length && l.push(o, ...c, { k: "c" });
	let u = e.tr.replace(i - 1, a + 1, l), { from: d, to: f } = L(e.selection, e.doc), p = s.length ? 1 : -1;
	return u.setSelection(I(d + p, f + p));
}
function Ie(e) {
	let t = e.tr, n = e;
	for (let r = 0; r < 4; r++) {
		let r = Fe(n);
		if (!r) return null;
		for (let e of r.steps) t.step(e);
		if (n = V(e.schema, r.doc, r.selection), e.schema.validate(r.doc).length === 0) return t.setSelection(n.selection);
	}
	return null;
}
function $(e) {
	let { from: t, to: n } = L(e.selection, e.doc);
	if (t === n) return null;
	let r = e.tr.delete(t, n);
	return r.setSelection(I(r.mapPos(t, -1)));
}
function Le(e, t, n) {
	if (!t) return null;
	let { from: r, to: i } = L(e.selection, e.doc);
	if (e.selection.type === "gap") {
		let n = A(e.doc, r).parentType, i = e.schema.defaultBlock;
		if (!e.schema.nodes[n]?.match.matchType(i)) return null;
		let a = U([{
			type: i,
			content: [{
				type: "text",
				text: t
			}]
		}]);
		return e.tr.replace(r, r, a).setSelection(I(r + 1 + t.length));
	}
	let a = A(e.doc, r).parentType;
	if (!e.schema.nodes[a]?.isTextblock) return null;
	let o = (n ?? q(e)).filter((t) => e.schema.allowsMark(a, t.type));
	return e.tr.insertText(r, i, t, o).setSelection(I(r + t.length)).setStoredMarks(e.storedMarks);
}
function Re(e, t) {
	let n = Array.isArray(t) ? t : [t], { from: r, to: i } = L(e.selection, e.doc), a = U(n), o = n.every((t) => e.schema.nodes[t.type]?.isInline), s = A(e.doc, r), c = e.tr;
	if (o) return e.schema.nodes[s.parentType]?.isTextblock ? (c.replace(r, i, a), c.setSelection(I(r + a.length))) : null;
	if (e.selection.type === "node") return c.replace(r, i, a), c.setSelection(I(r + a.length));
	let l = M(e.doc, e.schema).find((e) => e.start <= r && e.end >= r);
	if (l && l.start === l.end) return c.replace(l.open, l.end + 1, a), c.setSelection(I(l.open + a.length));
	let u = l ? l.end + 1 : r;
	return c.replace(u, l ? u : i, a), c.setSelection({
		type: "gap",
		pos: u + a.length
	});
}
function ze(e, t, n = {}) {
	if (!t.length) return null;
	let r = e.tr, { from: i, to: a } = L(e.selection, e.doc), o = M(e.doc, e.schema).find((e) => e.start <= i && e.end >= i);
	if (e.selection.type === "gap" || !o) {
		let e = U(t);
		return r = r.replace(i, a, e), r.setSelection({
			type: "gap",
			pos: i + e.length
		});
	}
	let s = t[0], c = e.schema.nodes[s.type]?.isTextblock;
	if (t.length === 1 && (c || n.asInline)) {
		let t = O({
			type: "doc",
			content: s.content ?? []
		}).filter((e) => !(e.k === "t" && e.marks && 0)).map((t) => t.k === "t" && t.marks ? {
			...t,
			marks: t.marks.filter((t) => e.schema.allowsMark(o.type, t.type))
		} : t).map((e) => e.k === "t" && e.marks && !e.marks.length ? {
			k: "t",
			ch: e.ch
		} : e);
		return r.replace(i, a, t), r.setSelection(I(i + t.length));
	}
	let l = {
		k: "o",
		type: o.type,
		...o.attrs ? { attrs: o.attrs } : {}
	};
	if (o.start === o.end) {
		let e = U(t);
		return r.replace(o.open, o.end + 1, e), r.setSelection(I(o.open + e.length - 1));
	}
	let u = [], d = (e) => O({
		type: "doc",
		content: e.content ?? []
	}), f = t[t.length - 1], p = !!e.schema.nodes[f.type]?.isTextblock, m = c ? d(s) : [], h = t.slice(+!!c, p ? t.length - 1 : t.length);
	u.push(...m, { k: "c" }, ...U(h));
	let g = 0;
	if (p) {
		let e = {
			k: "o",
			type: f.type,
			...f.attrs ? { attrs: f.attrs } : {}
		}, t = d(f);
		u.push(e, ...t), g = t.length;
	} else u.push(l);
	return r.replace(i, a, u), r.setSelection(I(i + u.length - (p ? g : 0) + (p ? g : 0) - 0));
}
function Be(e, t, n) {
	let r = O(e.doc)[t];
	if (!r || r.k !== "o" && r.k !== "l") return null;
	let i = {
		...r,
		attrs: {
			...r.attrs ?? {},
			...n
		}
	};
	return e.tr.replace(t, t + 1, [i], !0);
}
function Ve(e, t) {
	let n = O(e.doc)[t];
	return !n || n.k !== "o" && n.k !== "l" ? null : e.tr.setSelection({
		type: "node",
		from: t
	});
}
function He(e) {
	return e.tr.setSelection({ type: "all" });
}
function Ue(e) {
	if (e.selection.type === "gap") return null;
	let { from: t, to: n } = L(e.selection, e.doc), r = A(e.doc, t), i = M(e.doc, e.schema).find((e) => e.start <= t && e.end >= t);
	if (!i) return null;
	let a = O(e.doc), o = e.schema.nodes[i.type].spec, s = n === i.end && o.next ? o.next : i.type, c = s === i.type ? i.attrs : e.schema.defaultAttrs(s) ?? void 0, l = r.path[r.path.length - 2]?.type === "list_item" && a[r.path[r.path.length - 1].start - 2] !== void 0 && r.path[r.path.length - 2].start === r.path[r.path.length - 1].start - 1, u = [{ k: "c" }], d = [{
		k: "o",
		type: s,
		...c ? { attrs: c } : {}
	}];
	if (l) {
		u.push({ k: "c" });
		let e = r.path[r.path.length - 2];
		d.unshift({
			k: "o",
			type: e.type,
			...e.attrs ? { attrs: e.attrs } : {}
		});
	}
	return e.tr.replace(t, n, [...u, ...d]).setSelection(I(t + u.length + d.length));
}
function We(e, t) {
	let n = O(e.doc), r = n[t - 1];
	if (!r || r.k === "o") return {
		kind: "none",
		at: t
	};
	if (r.k === "l") return {
		kind: "leaf",
		at: t - 1
	};
	let i = 0;
	for (let r = t - 1; r >= 0; r--) {
		let t = n[r];
		if (t.k === "c") i++;
		else if (t.k === "o" && --i === 0) return {
			kind: e.schema.nodes[t.type]?.isTextblock ? "text" : "container",
			at: r
		};
	}
	return {
		kind: "none",
		at: t
	};
}
function Ge(e) {
	let { from: t, to: n } = L(e.selection, e.doc);
	if (t !== n) return null;
	let r = M(e.doc, e.schema).find((e) => e.start === t);
	if (!r) return null;
	let i = O(e.doc), a = We(e, r.open);
	if (a.kind === "text") return e.tr.replace(r.open - 1, r.open + 1, []).setSelection(I(r.open - 1));
	if (a.kind === "leaf") return e.tr.replace(a.at, a.at + 1, []).setSelection(I(a.at));
	if (a.kind === "container") {
		let t = r.open - 1;
		for (; i[t - 1]?.k === "c";) t--;
		let n = i.slice(t, r.open), a = i.slice(r.start, r.end);
		return e.tr.replace(t, r.end + 1, [...a, ...n]).setSelection(I(t));
	}
	return A(e.doc, t).path.length > 1 ? Ie(e) : null;
}
function Ke(e) {
	let { from: t, to: n } = L(e.selection, e.doc);
	if (t !== n) return null;
	let r = M(e.doc, e.schema).find((e) => e.end === t);
	if (!r) return null;
	let i = O(e.doc)[r.end + 1];
	return i?.k === "o" && e.schema.nodes[i.type]?.isTextblock ? e.tr.replace(r.end, r.end + 2, []).setSelection(I(t)) : i?.k === "l" ? e.tr.replace(r.end + 1, r.end + 2, []).setSelection(I(t)) : null;
}
function qe(e, t, n = !1) {
	if (e.selection.type === "node") {
		let { from: t, to: n } = L(e.selection, e.doc), r = e.tr.delete(t, n);
		return r.setSelection(I(r.mapPos(t, -1)));
	}
	let r = $(e);
	if (r) return r;
	let { from: i } = L(e.selection, e.doc), a = O(e.doc);
	if (t < 0) {
		let t = a[i - 1];
		if (t?.k === "l") return n ? e.tr.setSelection({
			type: "node",
			from: i - 1
		}) : e.tr.delete(i - 1, i).setSelection(I(i - 1));
		if (t?.k === "t") {
			let n = t.ch >= "\udc00" && t.ch <= "\udfff" && a[i - 2]?.k === "t" ? 2 : 1;
			return e.tr.delete(i - n, i).setSelection(I(i - n));
		}
		return Ge(e);
	}
	let o = a[i];
	if (o?.k === "l") return e.tr.delete(i, i + 1).setSelection(I(i));
	if (o?.k === "t") {
		let t = o.ch >= "\ud800" && o.ch <= "\udbff" ? 2 : 1;
		return e.tr.delete(i, i + t).setSelection(I(i));
	}
	return Ke(e);
}
function Je(e, t = [], n) {
	let r = (e) => (e ?? []).filter((e) => t.includes(e.type)), { from: i, to: a } = n ?? L(e.selection, e.doc);
	return i === a ? e.tr.setStoredMarks(r(q(e))) : Y(e, i, a, (e) => r(e));
}
function Ye(e, t, n) {
	if (!e.schema.hasMark("fontSize")) return null;
	let r = (r) => {
		let i = ae(ie(x((r?.find((e) => e.type === "fontSize"))?.attrs?.size), n.unit) ?? n.base, t, n);
		return i === null ? [...r ?? []] : W(e.schema, r, {
			type: "fontSize",
			attrs: { size: `${i}${n.unit}` }
		});
	}, { from: i, to: a } = L(e.selection, e.doc);
	return i === a ? e.tr.setStoredMarks(r(q(e))) : Y(e, i, a, (t, n) => e.schema.allowsMark(n, "fontSize") ? r(t) : t ?? []);
}
var Xe = {
	clearFormatting: Je,
	stepFontSize: Ye,
	toggleMark: Oe,
	setMark: X,
	unsetMark: Z,
	addMark: X,
	removeMark: Z,
	setBlockType: Q,
	toggleBlockType: je,
	wrapIn: Pe,
	lift: Ie,
	splitBlock: Ue,
	joinBackward: Ge,
	joinForward: Ke,
	deleteSelection: $,
	insertText: Le,
	insertContent: Re,
	insertFragment: ze,
	updateAttributes: Be,
	selectNode: Ve,
	selectAll: (e) => He(e),
	deleteBackward: (e, t) => qe(e, -1, !!t),
	deleteForward: (e) => qe(e, 1)
};
function Ze(e, t, n, r = []) {
	let i = t[n];
	if (!i) return {
		ok: !1,
		tr: null
	};
	let a = i(e, ...r);
	return !a || a.failed || a.docChanged && e.schema.validate(a.doc).length ? {
		ok: !1,
		tr: null
	} : {
		ok: !0,
		tr: a
	};
}
export { b as A, ie as B, S as C, x as D, O as E, o as F, re as G, u as H, a as I, f as J, te as K, r as L, pe as M, he as N, v as O, ne as P, e as R, N as S, M as T, c as U, s as V, t as W, p as Y, I as _, Ee as a, ge as b, P as c, V as d, H as f, L as g, Se as h, J as i, me as j, y as k, F as l, R as m, De as n, Xe as o, B as p, d as q, ze as r, Ze as s, q as t, Te as u, z as v, ye as w, be as x, T as y, ee as z };
