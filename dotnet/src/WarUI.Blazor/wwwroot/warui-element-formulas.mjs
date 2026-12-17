import { t as e } from "./warui-create-grid.mjs";
// ../gemini-lote3/packages/core/dist/grid/cell-references.js
function t(e) {
	if (!/^[A-Za-z]+$/.test(e)) return -1;
	let t = 0;
	for (let n of e.toUpperCase()) t = t * 26 + n.charCodeAt(0) - 64;
	return t - 1;
}
function n(e) {
	if (!Number.isSafeInteger(e) || e < 0) throw RangeError("Column index must be a non-negative integer");
	let t = e, n = "";
	do
		n = String.fromCharCode(65 + t % 26) + n, t = Math.floor(t / 26) - 1;
	while (t >= 0);
	return n;
}
// ../gemini-lote3/packages/core/dist/grid/formula-parser.js
var r = 2e3, i = [
	"SUM",
	"AVERAGE",
	"MIN",
	"MAX",
	"COUNT",
	"ABS",
	"ROUND",
	"IF",
	"AND",
	"OR",
	"NOT",
	"CONCAT",
	"LEN"
], a = class extends Error {
	code;
	offset;
	name = "FormulaParseError";
	constructor(e, t, n) {
		super(t), this.code = e, this.offset = n;
	}
}, o = /(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/y, s = /[\p{L}_$][\p{L}\p{N}_$]*/uy, c = /^\$?[A-Za-z]{1,3}\$?\d+$/, l = "+-*/^&%(),:=<>";
function u(e, t) {
	let n = e.replace(/[\uFF01-\uFF5E]/g, (e) => String.fromCharCode(e.charCodeAt(0) - 65248)), r = +!!n.startsWith("=");
	for (; r < n.length;) {
		let i = n.charAt(r);
		if (/\s/.test(i)) {
			r++;
			continue;
		}
		if (i === "\"") {
			let i = r + 1, o = "";
			for (;;) {
				if (i >= n.length) throw new a("#ERROR!", "Unterminated string", r);
				if (n.charAt(i) === "\"") {
					if (n.charAt(i + 1) === "\"") {
						o += "\"", i += 2;
						continue;
					}
					break;
				}
				o += e.charAt(i), i++;
			}
			t.push({
				type: "string",
				text: o,
				start: r
			}), r = i + 1;
			continue;
		}
		if (/[0-9]/.test(i) || i === "." && /[0-9]/.test(n.charAt(r + 1))) {
			o.lastIndex = r;
			let e = o.exec(n);
			if (e) {
				t.push({
					type: "number",
					text: e[0],
					start: r
				}), r += e[0].length;
				continue;
			}
		}
		s.lastIndex = r;
		let u = s.exec(n);
		if (u) {
			let e = u[0], i = !/^\s*\(/.test(n.slice(r + e.length)) && c.test(e);
			t.push({
				type: i ? "ref" : "ident",
				text: i ? e.replace(/\$/g, "").toUpperCase() : e,
				start: r
			}), r += e.length;
			continue;
		}
		let d = n.slice(r, r + 2);
		if (d === "<=" || d === ">=" || d === "<>") t.push({
			type: "op",
			text: d,
			start: r
		}), r += 2;
		else if (l.includes(i)) t.push({
			type: "op",
			text: i,
			start: r
		}), r++;
		else throw i === "." ? new a("#NAME?", "Property access is not supported", r) : new a("#ERROR!", `Unexpected character "${i}"`, r);
	}
}
function d(e) {
	switch (e.type) {
		case "unary":
		case "percent": return [e.operand];
		case "binary": return [e.left, e.right];
		case "call": return e.args;
		default: return [];
	}
}
function f(e) {
	let t = 0, n = [[e, 1]];
	for (;;) {
		let e = n.pop();
		if (!e) return t;
		t = Math.max(t, e[1]);
		for (let t of d(e[0])) n.push([t, e[1] + 1]);
	}
}
function p(e, t, n) {
	let r = 0, i = 0, o = () => e[r]?.start ?? t, s = (e, t = o()) => {
		throw new a("#ERROR!", e, t);
	}, c = (t, n = r) => {
		let i = e[n];
		return i?.type === "op" && i.text === t;
	}, l = (e) => {
		c(e) || s(`Expected "${e}"`), r++;
	}, u = (t, n) => () => {
		let i = n();
		for (;;) {
			let a = e[r];
			if (a?.type !== "op" || !t.includes(a.text)) return i;
			r++, i = {
				type: "binary",
				op: a.text,
				left: i,
				right: n()
			};
		}
	}, d = (e) => {
		++i > n && s("Formula is too complex");
		let t = e();
		return i--, t;
	}, f = () => {
		let t = e[r];
		if (!t) return s("Unexpected end of formula");
		if (r++, t.type === "number") return {
			type: "number",
			value: Number(t.text)
		};
		if (t.type === "string") return {
			type: "string",
			value: t.text
		};
		if (t.type === "ref") {
			let n = e[r + 1];
			return c(":") && n?.type === "ref" ? (r += 2, {
				type: "range",
				from: t.text,
				to: n.text
			}) : {
				type: "ref",
				ref: t.text
			};
		}
		if (t.type === "ident") {
			let e = t.text.toUpperCase();
			if (c("(")) {
				r++;
				let n = [];
				if (!c(")")) for (; n.push(g()), c(",");) r++;
				return l(")"), {
					type: "call",
					name: e,
					args: n,
					start: t.start
				};
			}
			return e === "TRUE" ? {
				type: "boolean",
				value: !0
			} : e === "FALSE" ? {
				type: "boolean",
				value: !1
			} : {
				type: "name",
				name: t.text,
				start: t.start
			};
		}
		if (t.text === "(") {
			let e = g();
			return l(")"), e;
		}
		return s(`Unexpected "${t.text}"`, t.start);
	}, p = () => {
		let e = f();
		for (; c("%");) r++, e = {
			type: "percent",
			operand: e
		};
		return e;
	}, m = () => {
		let t = e[r];
		if (t?.type === "op" && (t.text === "-" || t.text === "+")) {
			r++;
			let e = d(m);
			return {
				type: "unary",
				op: t.text,
				operand: e
			};
		}
		return p();
	}, h = u([
		"=",
		"<>",
		"<",
		">",
		"<=",
		">="
	], u(["&"], u(["+", "-"], u(["*", "/"], u(["^"], m)))));
	function g() {
		return d(h);
	}
	let _ = g();
	return r < e.length && s(`Unexpected "${e[r]?.text ?? ""}"`), _;
}
function m(t, n, r, i) {
	if (n === void 0) return r;
	if (!Number.isSafeInteger(n) || n < 1 || n > i) throw new e(`formulas.${t}`, `expected an integer from 1 to ${i}`);
	return n;
}
var h = (e) => {
	if (e instanceof a) return {
		code: e.code,
		message: e.message,
		offset: e.offset
	};
	throw e;
};
function g(e = {}) {
	let t = m("maxFormulaLength", e.formulas?.maxFormulaLength, r, 1e6), n = m("maxAstDepth", e.formulas?.maxAstDepth, 32, 200), o = () => ({
		code: "#ERROR!",
		message: `Formula is too long (maximum ${t} characters)`,
		offset: t
	}), s = new Set(i), c = {
		maxFormulaLength: t,
		maxAstDepth: n,
		tokenize(e) {
			let n = [];
			if (typeof e != "string") return {
				tokens: n,
				error: h(new a("#ERROR!", "Expected text", 0))
			};
			if (e.length > t) return {
				tokens: n,
				error: o()
			};
			try {
				return u(e, n), { tokens: n };
			} catch (e) {
				return {
					tokens: n,
					error: h(e)
				};
			}
		},
		parse(e) {
			if (typeof e != "string") return {
				ok: !1,
				error: {
					code: "#ERROR!",
					message: "Expected text",
					offset: 0
				}
			};
			if (e.length > t) return {
				ok: !1,
				error: o()
			};
			try {
				let t = [];
				if (u(e, t), !t.length) throw new a("#ERROR!", "Formula is empty", e.length);
				let r = p(t, e.length, n);
				if (f(r) > n) throw new a("#ERROR!", "Formula is too complex", 0);
				return {
					ok: !0,
					ast: r
				};
			} catch (e) {
				return {
					ok: !1,
					error: h(e)
				};
			}
		},
		validate(e) {
			let t = c.parse(e);
			if (!t.ok) return {
				valid: !1,
				error: t.error
			};
			let n = [t.ast];
			for (;;) {
				let e = n.pop();
				if (!e) return { valid: !0 };
				if (e.type === "call" && !s.has(e.name)) return {
					valid: !1,
					error: {
						code: "#NAME?",
						message: `Unknown function ${e.name}`,
						offset: e.start
					}
				};
				if (e.type === "name") return {
					valid: !1,
					error: {
						code: "#NAME?",
						message: `Unknown name ${e.name}`,
						offset: e.start
					}
				};
				n.push(...d(e));
			}
		}
	};
	return c;
}
// ../gemini-lote3/packages/core/dist/grid/formula-graph.js
var _ = /^([A-Za-z]{1,3})([1-9]\d*)$/;
function v(t, n = "address") {
	let r = typeof t == "string" ? _.exec(t.trim()) : null;
	if (!r) throw new e(n, `invalid cell address ${JSON.stringify(t) ?? "undefined"}`);
	return `${r[1].toUpperCase()}${r[2]}`;
}
function y(e) {
	let n = _.exec(e);
	return {
		col: t(n[1]),
		row: Number(n[2])
	};
}
function b(e, t) {
	let n = y(e), r = y(t);
	return n.row - r.row || n.col - r.col;
}
var x = (e) => ({ error: e }), S = (e) => typeof e == "object" && !!e;
function C(e) {
	if (S(e)) return e;
	if (e === null) return 0;
	if (typeof e == "number") return e;
	if (typeof e == "boolean") return +!!e;
	let t = e.trim(), n = Number(t);
	return t === "" || Number.isNaN(n) ? x("#VALUE!") : n;
}
function w(e) {
	return e === null ? "" : typeof e == "boolean" ? e ? "TRUE" : "FALSE" : String(e);
}
function T(e) {
	return typeof e == "string" ? e !== "" : !!e;
}
function E(t = {}) {
	let r = t.formulas ?? {}, i = r.maxRangeCells ?? 1e4;
	if (!Number.isSafeInteger(i) || i < 1) throw new e("formulas.maxRangeCells", "expected a positive integer");
	let a = g({ formulas: {
		...r.maxFormulaLength !== void 0 && { maxFormulaLength: r.maxFormulaLength },
		...r.maxAstDepth !== void 0 && { maxAstDepth: r.maxAstDepth }
	} }), o = r.debugFlashRecalc === !0, s = 0, c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Set();
	t.onRecalculated && f.add(t.onRecalculated);
	let p = (e) => c.get(e)?.value ?? null;
	function m(e, t) {
		let r = y(e), a = y(t), o = Math.min(r.row, a.row), s = Math.max(r.row, a.row), c = Math.min(r.col, a.col), l = Math.max(r.col, a.col);
		if ((s - o + 1) * (l - c + 1) > i) return;
		let u = [];
		for (let e = o; e <= s; e++) for (let t = c; t <= l; t++) u.push(`${n(t)}${e}`);
		return u;
	}
	function h(e) {
		let t = a.validate(e);
		if (!t.valid) return { error: t.error?.code ?? "#ERROR!" };
		let n = a.parse(e);
		if (!n.ok) return { error: n.error.code };
		let r = /* @__PURE__ */ new Set(), i = [n.ast];
		for (;;) {
			let e = i.pop();
			if (!e) break;
			if (e.type === "ref") r.add(e.ref);
			else if (e.type === "range") {
				let t = m(e.from, e.to);
				if (!t) return { error: "#REF!" };
				for (let e of t) r.add(e);
			}
			for (let t of d(e)) i.push(t);
		}
		return {
			ast: n.ast,
			deps: r
		};
	}
	function _(e) {
		let t = l.get(e);
		if (t) {
			for (let n of t) {
				let t = u.get(n);
				t?.delete(e), t && t.size === 0 && u.delete(n);
			}
			l.delete(e);
		}
	}
	function E(e, t) {
		l.set(e, t);
		for (let n of t) {
			let t = u.get(n);
			t || (t = /* @__PURE__ */ new Set(), u.set(n, t)), t.add(e);
		}
	}
	function D(e, t) {
		let n = /* @__PURE__ */ new Set(), r = [...e];
		for (let e = 0; e < r.length; e++) for (let i of t.get(r[e]) ?? []) n.has(i) || (n.add(i), r.push(i));
		return n;
	}
	function O(e) {
		let t = [], n = [];
		for (let r of e) if (r.type === "range") {
			let e = m(r.from, r.to);
			if (!e) return x("#REF!");
			for (let r of e) {
				let e = p(r);
				if (S(e)) return e;
				n.push(e), typeof e == "number" && t.push(e);
			}
		} else {
			let e = A(r);
			if (S(e)) return e;
			n.push(e);
			let i = C(e);
			S(i) || t.push(i);
		}
		return {
			nums: t,
			all: n
		};
	}
	function k(e) {
		let t = e.args, n = () => {
			let e = t[0];
			return t.length === 1 && e ? A(e) : void 0;
		};
		switch (e.name) {
			case "IF": {
				let [e, n, r] = t;
				if (!e || !n || t.length > 3) return x("#VALUE!");
				let i = A(e);
				if (S(i)) return i;
				let a = T(i) ? n : r;
				return a ? A(a) : !1;
			}
			case "AND":
			case "OR": {
				if (!t.length) return x("#VALUE!");
				let n = e.name === "AND";
				for (let r of t) {
					let t = A(r);
					if (S(t)) return t;
					n = e.name === "AND" ? n && T(t) : n || T(t);
				}
				return n;
			}
			case "NOT": {
				let e = n();
				return e === void 0 ? x("#VALUE!") : S(e) ? e : !T(e);
			}
			case "ABS": {
				let e = n();
				if (e === void 0) return x("#VALUE!");
				let t = C(e);
				return S(t) ? t : Math.abs(t);
			}
			case "LEN": {
				let e = n();
				return e === void 0 ? x("#VALUE!") : S(e) ? e : w(e).length;
			}
			case "ROUND": {
				let [e, n] = t;
				if (!e || t.length > 2) return x("#VALUE!");
				let r = C(A(e));
				if (S(r)) return r;
				let i = n ? C(A(n)) : 0;
				if (S(i)) return i;
				let a = 10 ** Math.trunc(i);
				return Math.round(r * a) / a;
			}
			case "SUM":
			case "AVERAGE":
			case "MIN":
			case "MAX":
			case "COUNT":
			case "CONCAT": {
				let n = O(t);
				if ("error" in n) return n;
				let { nums: r, all: i } = n;
				return e.name === "CONCAT" ? i.map((e) => w(e)).join("") : e.name === "COUNT" ? r.length : e.name === "SUM" ? r.reduce((e, t) => e + t, 0) : e.name === "AVERAGE" ? r.length ? r.reduce((e, t) => e + t, 0) / r.length : x("#DIV/0!") : r.length ? e.name === "MIN" ? Math.min(...r) : Math.max(...r) : 0;
			}
			default: return x("#NAME?");
		}
	}
	function A(e) {
		switch (e.type) {
			case "number":
			case "string":
			case "boolean": return e.value;
			case "ref": return p(e.ref);
			case "range": return x("#VALUE!");
			case "name": return x("#NAME?");
			case "unary": {
				let t = C(A(e.operand));
				return S(t) ? t : e.op === "-" ? -t : t;
			}
			case "percent": {
				let t = C(A(e.operand));
				return S(t) ? t : t / 100;
			}
			case "call": return k(e);
			case "binary": {
				let t = A(e.left);
				if (S(t)) return t;
				let n = A(e.right);
				if (S(n)) return n;
				if (e.op === "&") return w(t) + w(n);
				if (e.op === "=" || e.op === "<>" || e.op === "<" || e.op === ">" || e.op === "<=" || e.op === ">=") {
					let r;
					if (typeof t == "number" && typeof n == "number") r = t < n ? -1 : +(t > n);
					else {
						let e = w(t), i = w(n);
						r = e < i ? -1 : +(e > i);
					}
					switch (e.op) {
						case "=": return r === 0;
						case "<>": return r !== 0;
						case "<": return r < 0;
						case ">": return r > 0;
						case "<=": return r <= 0;
						default: return r >= 0;
					}
				}
				let r = C(t);
				if (S(r)) return r;
				let i = C(n);
				if (S(i)) return i;
				let a;
				if (e.op === "+") a = r + i;
				else if (e.op === "-") a = r - i;
				else if (e.op === "*") a = r * i;
				else if (e.op === "/") {
					if (i === 0) return x("#DIV/0!");
					a = r / i;
				} else a = r ** i;
				return Number.isFinite(a) ? a : x("#NUM!");
			}
		}
	}
	function j(e) {
		for (let t of [...f]) try {
			t(e);
		} catch (e) {
			console.error(e);
		}
	}
	function M(e, t) {
		let n = s, r = /* @__PURE__ */ new Map();
		for (let t of e) {
			let n = 0;
			for (let r of l.get(t) ?? []) e.has(r) && n++;
			r.set(t, n);
		}
		let i = [...e].filter((e) => r.get(e) === 0).sort(b), a = /* @__PURE__ */ new Set();
		for (let t = 0; t < i.length; t++) {
			let n = i[t];
			a.add(n);
			let o = c.get(n), l = o?.formula;
			o && l && (l.ast ? (s++, o.value = A(l.ast)) : o.value = x(l.error ?? "#ERROR!"));
			for (let t of u.get(n) ?? []) {
				if (!e.has(t)) continue;
				let n = (r.get(t) ?? 0) - 1;
				r.set(t, n), n === 0 && i.push(t);
			}
		}
		let o = [...e].filter((e) => !a.has(e)).sort(b);
		for (let e of o) {
			let t = c.get(e);
			t && (t.value = x("#CYCLE!"));
		}
		let d = {
			changedCells: Object.freeze([...i, ...o]),
			evaluations: s - n,
			full: t
		};
		return d.changedCells.length && j(d), d;
	}
	function N(t) {
		let n = t.map(([t, n]) => {
			let r = v(t);
			if (!(n === null || typeof n == "string" || typeof n == "boolean" || typeof n == "number" && Number.isFinite(n))) throw new e(`cells.${r}`, "expected a finite number, string, boolean or null");
			return [r, n];
		}), r = /* @__PURE__ */ new Set();
		for (let [e, t] of n) if (_(e), r.add(e), typeof t == "string" && t.length > 1 && t[0] === "=") {
			let n = h(t);
			"error" in n ? c.set(e, {
				raw: t,
				formula: {
					text: t,
					error: n.error
				},
				value: x(n.error)
			}) : (c.set(e, {
				raw: t,
				formula: {
					text: t,
					ast: n.ast
				},
				value: null
			}), E(e, n.deps));
		} else t === null ? c.delete(e) : c.set(e, {
			raw: t,
			value: t
		});
		let i = /* @__PURE__ */ new Set();
		for (let e of r) c.get(e)?.formula && i.add(e);
		for (let e of D(r, u)) i.add(e);
		return M(i, !1);
	}
	let P = (e) => [...e].sort(b);
	return {
		setCell: (e, t) => N([[e, t]]),
		setCells(e) {
			return N(Array.isArray(e) ? e.slice() : Object.entries(e));
		},
		getValue: (e) => p(v(e)),
		getFormula: (e) => c.get(v(e))?.formula?.text,
		getDependents(e, t = {}) {
			let n = v(e);
			return P(t.direct ? new Set(u.get(n) ?? []) : D([n], u));
		},
		getPrecedents(e, t = {}) {
			let n = v(e);
			return P(t.direct ? new Set(l.get(n) ?? []) : D([n], l));
		},
		recalculate(e = {}) {
			if (!e.full) return {
				changedCells: [],
				evaluations: 0,
				full: !1
			};
			let t = /* @__PURE__ */ new Set();
			for (let [e, n] of c) n.formula && t.add(e);
			return M(t, !0);
		},
		on(e, t) {
			return f.add(t), () => {
				f.delete(t);
			};
		},
		getEvaluationCount: () => s,
		isFlashEnabled: () => o,
		setFlashEnabled(e) {
			o = e;
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/formula-cycles.js
var D = (e) => e.join(" → ");
function O(e, t) {
	let n = new Map(e.map((e, t) => [e, t])), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = [], s = [], c = 0;
	for (let l of e) {
		if (r.has(l)) continue;
		let e = [], u = (n) => {
			r.set(n, c), i.set(n, c), c++, o.push(n), a.add(n), e.push({
				node: n,
				it: t(n)[Symbol.iterator]()
			});
		};
		for (u(l); e.length;) {
			let t = e[e.length - 1], c = t.it.next();
			if (!c.done) {
				let e = c.value;
				if (!n.has(e)) continue;
				r.has(e) ? a.has(e) && i.set(t.node, Math.min(i.get(t.node), r.get(e))) : u(e);
				continue;
			}
			e.pop();
			let l = t.node, d = e[e.length - 1];
			if (d && i.set(d.node, Math.min(i.get(d.node), i.get(l))), i.get(l) === r.get(l)) {
				let e = [];
				for (;;) {
					let t = o.pop();
					if (a.delete(t), e.push(t), t === l) break;
				}
				s.push(e);
			}
		}
	}
	let l = [];
	for (let e of s) {
		let r = new Set(e), i = e.reduce((e, t) => n.get(t) < n.get(e) ? t : e);
		if (e.length === 1) {
			let e = !1;
			for (let n of t(i)) n === i && (e = !0);
			if (!e) continue;
		}
		let a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set([i]), s = [i], c;
		for (let e = 0; e < s.length && !c; e++) {
			let n = s[e];
			for (let e of t(n)) if (r.has(e)) {
				if (e === i) {
					let e = [n], t = n;
					for (; t !== i;) t = a.get(t), e.push(t);
					c = [...e.reverse(), i];
					break;
				}
				o.has(e) || (o.add(e), a.set(e, n), s.push(e));
			}
		}
		c && l.push(c);
	}
	return l.sort((e, t) => n.get(e[0]) - n.get(t[0]));
}
var k = /^([A-Za-z]{1,3})([1-9]\d*)$/, A = (e) => e.trim().toUpperCase();
function j(e, n) {
	let r = k.exec(e), i = k.exec(n);
	return Number(r[2]) - Number(i[2]) || t(r[1]) - t(i[1]);
}
function M(e = {}) {
	let t = e.formulas?.cycleErrorValue ?? "#CYCLE!", n = E(e), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), o = [], s = () => O([...r].filter((e) => n.getFormula(e) !== void 0).sort(j), (e) => n.getPrecedents(e, { direct: !0 })), c = () => {
		o = s();
		let e = /* @__PURE__ */ new Set();
		for (let t of o) {
			let n = t.join(">");
			if (e.add(n), a.has(n)) continue;
			let r = {
				path: Object.freeze([...t]),
				cells: Object.freeze([...new Set(t)].sort(j))
			};
			for (let e of [...i]) try {
				e(r);
			} catch (e) {
				console.error(e);
			}
		}
		a = e;
	}, l = (e) => {
		let t = n.getValue(e);
		return typeof t == "object" && !!t && t.error === "#CYCLE!";
	}, u = (e) => o.find((t) => t.includes(e));
	return {
		...n,
		setCell(e, t) {
			r.add(A(e));
			let i = n.setCell(e, t);
			return c(), i;
		},
		setCells(e) {
			let t = Array.isArray(e) ? e : Object.entries(e);
			for (let [e] of t) r.add(A(e));
			let i = n.setCells(e);
			return c(), i;
		},
		recalculate(e) {
			let t = n.recalculate(e);
			return c(), t;
		},
		on(e, t) {
			if (e === "cycleDetected") {
				let e = t;
				return i.add(e), () => {
					i.delete(e);
				};
			}
			return n.on("recalculated", t);
		},
		findCycles: () => s(),
		getDisplay(e) {
			let r = A(e);
			if (l(r)) return t;
			let i = n.getValue(r);
			return typeof i == "object" && i ? i.error : i === null ? "" : String(i);
		},
		getCellClass: (e) => l(A(e)) ? "war-cell-error-cycle" : "",
		getCellAria(e) {
			let t = A(e);
			if (!l(t)) return {
				invalid: !1,
				description: ""
			};
			let n = u(t);
			return {
				invalid: !0,
				description: n ? `Circular reference: ${D(n)}` : "Depends on a circular reference"
			};
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/element-formulas.js
var N = (e) => typeof e == "string" && e.length > 1 && e.startsWith("="), P = (e) => e.trim() !== "" && Number.isFinite(Number(e));
function F(e, t) {
	return typeof e == "number" ? Number.isFinite(e) ? e : String(e) : typeof e == "boolean" ? e : typeof e != "string" || e === "" ? null : N(e) ? t ? e : ` ${e}` : P(e) ? Number(e) : e;
}
function I(e, t, r) {
	let i = new Set(t.filter((t) => typeof t.field == "string" && !t.field.includes(".") && !t.valueGetter && (t.allowFormulas ?? e.columns?.includes(t.id) === !0)).map((e) => e.id)), a = (e, t) => t.valueGetter ? t.valueGetter(e) : e[t.field ?? t.id], o, s = /* @__PURE__ */ new WeakMap(), c = (r) => {
		o = r, s = /* @__PURE__ */ new WeakMap();
		let c = [], l = [];
		if (r.forEach((e, r) => {
			t.forEach((t, o) => {
				let s = a(e, t), u = `${n(o)}${r + 1}`, d = i.has(t.id), f = F(s, d);
				f !== null && c.push([u, f]), d && N(s) && l.push([
					e,
					t.id,
					u
				]);
			});
		}), l.length === 0) return;
		let u = M({ formulas: e });
		u.setCells(c);
		for (let [e, t, n] of l) {
			let r = u.getValue(n), i = s.get(e) ?? /* @__PURE__ */ new Map();
			s.set(e, i.set(t, typeof r == "object" && r ? r.error : r));
		}
	}, l = t.map((e) => i.has(e.id) ? {
		...e,
		cacheValue: !1,
		valueGetter: (t) => {
			let n = r();
			n !== o && c(n);
			let i = s.get(t);
			return i?.has(e.id) ? i.get(e.id) : a(t, e);
		}
	} : e), u = new Map(t.map((e) => [e.id, e.field ?? e.id])), d = {
		raw: (e, t) => i.has(t) ? e[u.get(t)] : void 0,
		parse: (e, t, n) => {
			if (i.has(e)) return N(t) ? t : N(n) && P(t) ? Number(t) : void 0;
		}
	}, f = new Map(t.map((e, t) => [e.id, t]));
	return {
		columns: l,
		editing: d,
		accepts: (e) => i.has(e),
		position: (e) => f.get(e) ?? 0
	};
}
export { I as createElementFormulas };
