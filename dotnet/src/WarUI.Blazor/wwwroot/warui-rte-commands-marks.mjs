// packages/components/dist/components/rich-text-editor/rte-keymap.js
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
// packages/components/dist/components/rich-text-editor/rte-mark-values.js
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
var ee = new Set("canvas canvastext linktext visitedtext activetext buttonface buttontext buttonborder field fieldtext highlight highlighttext mark marktext graytext accentcolor accentcolortext selecteditem selecteditemtext".split(" "));
function h(e) {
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
function g(t, n = "hex") {
	let r = t.trim();
	if (!r || !e(r)) return null;
	if (/^var\(\s*--[\w-]+\s*(?:,[^()]*)?\)$/i.test(r)) return r;
	if (n === "variable") return null;
	if (ee.has(r.toLowerCase())) return r;
	let i = h(r);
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
var _ = [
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
function v(t, n, r) {
	let i = p[n];
	i && r && e(r) && t.style.setProperty(i, r);
}
var y = {
	px: 1,
	pt: 4 / 3,
	rem: 16,
	em: 16
}, te = [
	10,
	12,
	14,
	16,
	18,
	24,
	32,
	48
];
function ne(e, t) {
	let n = /^(\d+(?:\.\d+)?)(px|pt|rem|em)$/.exec((e ?? "").trim());
	if (!n) return null;
	let r = Number(n[1]) * y[n[2]] / y[t];
	return Math.round(r * 100) / 100;
}
function re(e, t, n) {
	let r = [...n.presets].sort((e, t) => e - t), i = t === 1 ? r.find((t) => t > e) : [...r].reverse().find((t) => t < e);
	return i === void 0 ? null : Math.min(n.max, Math.max(n.min, i));
}
// packages/components/dist/components/rich-text-editor/rte-content-match.js
function ie(e) {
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
var ae = class e {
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
		for (let e of this.states) for (let n of this.nfa[e]) if (n.name === t || n.name && this.groups.get(n.name)?.includes(t)) for (let e of b(this.nfa, n.to)) i.add(e);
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
function b(e, t) {
	let n = /* @__PURE__ */ new Set([t]), r = [t];
	for (; r.length;) {
		let t = r.pop();
		for (let i of e[t]) i.name === null && !n.has(i.to) && (n.add(i.to), r.push(i.to));
	}
	return [...n];
}
function oe(e) {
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
// packages/components/dist/components/rich-text-editor/rte-schema-class.js
function x(e, t) {
	let n = e.marks ?? {}, r = /* @__PURE__ */ new Map();
	for (let [e, t] of Object.entries(n)) for (let n of (t.group ?? "").split(/\s+/).filter(Boolean)) r.set(n, [...r.get(n) ?? [], e]);
	let i = 0;
	for (let [e, a] of Object.entries(n)) {
		let o = a.excludes === void 0 ? [e] : a.excludes === "_" ? Object.keys(n) : a.excludes.split(/\s+/).filter(Boolean).flatMap((e) => r.get(e) ?? [e]);
		for (let t of o) if (!n[t]) throw Error(`Mark "${e}" excludes unknown mark "${t}"`);
		t[e] = {
			name: e,
			spec: a,
			rank: i++,
			excludes: o
		};
	}
}
function S(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	for (let [i, a] of Object.entries(e)) {
		let o = a.content ?? "", { nfa: s, start: c, end: l } = oe(ie(o));
		for (let n of s) for (let r of n) if (r.name && !e[r.name] && !t.has(r.name)) throw Error(`Node "${i}" content references unknown type "${r.name}"`);
		let u = i === "text", d = o === "" && !u, f = a.inline ?? (a.group ?? "").split(/\s+/).includes("inline"), p = new ae(s, b(s, c), l, t, r);
		n[i] = {
			name: i,
			spec: a,
			isText: u,
			isInline: u || f,
			isLeaf: d || u,
			isAtom: u ? !1 : a.atom ?? d,
			isTextblock: !1,
			isBlock: !(u || f),
			groups: (a.group ?? "").split(/\s+/).filter(Boolean),
			match: p
		};
	}
}
var se = class {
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
		x(e, this.marks), S(t, this.groups, this.nodes);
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
function C(e) {
	return new se(e);
}
var w = [
	"http:",
	"https:",
	"mailto:",
	"tel:"
];
// packages/components/dist/components/rich-text-editor/rte-schema-presets.js
function T(e, t = w) {
	if (typeof e != "string") return !1;
	let n = e.replace(/[\u0000- ]+/g, "").toLowerCase(), r = /^([a-z][a-z0-9+.-]*:)/.exec(n);
	return !r || t.includes(r[1]);
}
var E = (e, t, n) => {
	let r = Math.round(Number(e));
	return Number.isFinite(r) ? Math.min(n, Math.max(t, r)) : t;
}, D = {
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
				coerce: (e) => E(e, 1, 6)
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
				coerce: (e) => E(e, 1, 1e9)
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
					validate: (e) => T(e)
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
					validate: (e) => T(e)
				},
				title: { default: "" }
			}
		}
	}
}, ce = {
	nodes: {
		doc: { content: "paragraph+" },
		paragraph: { content: "inline*" }
	},
	marks: {
		bold: {},
		italic: {}
	}
}, le = {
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
}, ue = C(D);
function O(e) {
	return typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" || typeof e == "bigint" ? String(e) : "";
}
// packages/components/dist/components/rich-text-editor/rte-doc-tokens.js
function k(e, t = !0) {
	if (e === void 0) return "null";
	if (typeof e != "object" || !e) return JSON.stringify(e);
	if (Array.isArray(e)) return `[${e.map((e) => k(e, t)).join(",")}]`;
	let n = Object.keys(e).filter((t) => e[t] !== void 0);
	return t && n.sort(), `{${n.map((n) => `${JSON.stringify(n)}:${k(e[n], t)}`).join(",")}}`;
}
var A = (e, t) => e.type === t.type && k(e.attrs ?? {}) === k(t.attrs ?? {});
function j(e, t) {
	let n = e ?? [], r = t ?? [];
	return n.length === r.length && n.every((e, t) => A(e, r[t]));
}
var de = (e, t) => k(e) === k(t);
function fe(e) {
	let t = 0x811c9dc5, n = k(e);
	for (let e = 0; e < n.length; e++) t ^= n.charCodeAt(e), t = Math.imul(t, 16777619) >>> 0;
	return t.toString(16).padStart(8, "0");
}
var M = /* @__PURE__ */ new WeakMap();
function N(e, t) {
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
	for (let n of t.content) N(e, n);
	e.push({ k: "c" });
}
function P(e) {
	let t = M.get(e);
	if (t) return t;
	let n = [];
	for (let t of e.content ?? []) N(n, t);
	return M.set(e, n), n;
}
function F(e, t = "doc") {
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
		if (n && n.type === "text" && j(n.marks, t.marks)) n.text += t.ch;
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
var I = (e) => P(e).length;
function L(e, t) {
	let n = P(e);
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
		parentEnd: i ? R(n, a) : n.length
	};
}
function R(e, t) {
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
function z(e, t) {
	let n = P(e), r = [], i = [];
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
function B(e, t, n, r = "\n", i = "") {
	let a = P(e), o = "", s = !1;
	for (let e = Math.max(0, t); e < Math.min(n, a.length); e++) {
		let t = a[e];
		t.k === "t" ? (o += t.ch, s = !1) : t.k === "l" ? o += i : t.k === "c" ? s = !0 : s && o && (o += r, s = !1);
	}
	return o;
}
var pe = (e) => B(e, 0, I(e), "\n"), V = (e, t = e) => ({
	type: "text",
	anchor: e,
	head: t
});
function H(e, t) {
	let n = I(t);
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
				to: n + me(t, n)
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
function me(e, t) {
	let n = P(e), r = n[t];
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
function he(e, t) {
	return k(e) === k(t);
}
function U(e, t, n) {
	return n < 0 || n > I(e) ? !1 : !!t.nodes[L(e, n).parentType]?.isTextblock;
}
function W(e, t, n, r = 1) {
	let i = I(e), a = Math.min(i, Math.max(0, n));
	for (let n = 0; n <= i; n++) for (let o of r > 0 ? [1, -1] : [-1, 1]) {
		let r = a + n * o;
		if (r >= 0 && r <= i && U(e, t, r)) return r;
	}
	return null;
}
function ge(e, t, n) {
	let r = I(e);
	if (n.type === "all" || n.type === "gap") return n.type === "gap" ? {
		type: "gap",
		pos: Math.min(r, Math.max(0, n.pos))
	} : n;
	if (n.type === "node") {
		let r = n.from, i = P(e)[r];
		if (i && (i.k === "l" || i.k === "o")) return n;
		let a = W(e, t, r);
		return a === null ? { type: "all" } : V(a);
	}
	let i = n.anchor, a = n.head, o = (n, r) => U(e, t, n) ? n : W(e, t, n, r) ?? 0;
	return V(o(i, i <= a ? 1 : -1), o(a, a < i ? -1 : 1));
}
// packages/components/dist/components/rich-text-editor/rte-commands-marks.js
function _e(e) {
	return P({
		type: "doc",
		content: [...e]
	});
}
function G(e, t, n) {
	let r = e.marks[n.type];
	if (!r) return [...t ?? []];
	let i = (t ?? []).filter((t) => t.type !== n.type && !r.excludes.includes(t.type) && !e.marks[t.type]?.excludes.includes(n.type));
	return i.push(n), i.sort((t, n) => (e.marks[t.type]?.rank ?? 0) - (e.marks[n.type]?.rank ?? 0));
}
var K = (e, t, n) => (e ?? []).filter((e) => e.type !== t || n !== void 0 && !A(e, {
	type: t,
	attrs: n
}));
function q(e, t, n) {
	let r = P(t), i = r[n - 1], a = r[n], o = (e) => e && e.k === "t" ? e.marks ?? [] : null, s = o(i), c = o(a);
	return s ? s.filter((t) => e.marks[t.type]?.spec.inclusive !== !1 || c?.some((e) => A(e, t))) : c ? [...c] : [];
}
function J(e) {
	let { from: t, to: n } = H(e.selection, e.doc);
	return e.storedMarks ?? (t === n ? q(e.schema, e.doc, t) : q(e.schema, e.doc, t + 1 > n ? t : t + 1));
}
function ve(e, t, n) {
	let { from: r, to: i } = H(e.selection, e.doc), a = /* @__PURE__ */ new Set(), o = !1, s = (e) => {
		let r = e?.find((e) => e.type === t);
		r ? a.add(O(r.attrs?.[n])) : o = !0;
	};
	if (r === i) s(J(e));
	else {
		let t = P(e.doc);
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
function Y(e, t) {
	let { from: n, to: r } = H(e.selection, e.doc);
	if (n === r) return J(e).some((e) => e.type === t) ? "all" : "none";
	let i = P(e.doc), a = 0, o = 0;
	for (let e = n; e < r; e++) {
		let n = i[e];
		n.k === "t" && (o++, n.marks?.some((e) => e.type === t) && a++);
	}
	return o === 0 ? "none" : a === o ? "all" : a === 0 ? "none" : "some";
}
function X(e, t, n, r) {
	let i = P(e.doc), a = L(e.doc, t).path.map((e) => e.type), o = [], s = !1;
	for (let c = t; c < n; c++) {
		let t = i[c];
		if (t.k === "o" ? a.push(t.type) : t.k === "c" && a.pop(), t.k === "t" || t.k === "l" && e.schema.nodes[t.type]?.isInline) {
			let n = r(t.marks, a[a.length - 1] ?? e.doc.type);
			n.length === (t.marks?.length ?? 0) && n.every((e, n) => A(e, (t.marks ?? [])[n])) || (s = !0);
			let i = { ...t };
			n.length ? i.marks = n : delete i.marks, o.push(i);
		} else o.push(t);
	}
	return s ? e.tr.replace(t, n, o, !0).setMeta("formatting", !0) : null;
}
function Z(e, t, n, r) {
	let { from: i, to: a } = r ?? H(e.selection, e.doc);
	return i === a ? e.tr.setStoredMarks(G(e.schema, J(e), {
		type: t,
		...n ? { attrs: n } : {}
	})) : X(e, i, a, (r, i) => e.schema.allowsMark(i, t) ? G(e.schema, r, {
		type: t,
		...n ? { attrs: n } : {}
	}) : r ?? []);
}
function Q(e, t, n) {
	let { from: r, to: i } = n ?? H(e.selection, e.doc);
	return r === i ? e.tr.setStoredMarks(K(J(e), t)) : X(e, r, i, (e) => K(e, t));
}
function $(e, t) {
	for (let [n, r] of Object.entries(e.schema.marks)) if (n !== t && r.excludes.includes(t) && !e.schema.marks[t]?.excludes.includes(n) && Y(e, n) === "all") return n;
	return null;
}
function ye(e, t, n) {
	if (!e.schema.hasMark(t)) return null;
	let r = Y(e, t);
	if (r !== "all" && $(e, t)) return null;
	let { from: i, to: a } = H(e.selection, e.doc);
	return i !== a && !z(e.doc, e.schema).some((n) => n.start <= a && n.end >= i && e.schema.allowsMark(n.type, t)) ? null : r === "all" ? Q(e, t) : Z(e, t, n);
}
function be(e) {
	let { from: t, to: n } = H(e.selection, e.doc);
	return z(e.doc, e.schema).filter((e) => e.start <= n && e.end >= t && (t !== n || e.start <= t && e.end >= t));
}
export { le as A, _ as B, k as C, O as D, P as E, g as F, o as G, f as H, ne as I, e as J, a as K, u as L, ue as M, C as N, T as O, v as P, c as R, j as S, z as T, p as U, d as V, re as W, t as X, s as Y, F as _, Y as a, R as b, _e as c, ye as d, W as f, ge as g, V as h, $ as i, ce as j, D as k, Q as l, H as m, Z as n, X as o, he as p, r as q, G as r, ve as s, J as t, be as u, de as v, pe as w, L as x, fe as y, te as z };
