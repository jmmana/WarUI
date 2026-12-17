import { t as e } from "./warui-lang-json.mjs";
// ../gemini-lote3/packages/core/dist/code-view/lang-data.js
var t = /^((?:\s*-\s+)*\s*)("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^\s#:{}[\],&*!|>'"%@`-][^:#]*?|-[^\s:][^:#]*?)(\s*:)(?=\s|$)/;
function n(e, t, n, r, i) {
	let a = t, o = "";
	for (; a < n;) {
		let t = e[a];
		if (t === " " || t === "	") {
			a++;
			continue;
		}
		if (t === "#" && (a === 0 || /\s/.test(e[a - 1]))) return r(a, n, "comment"), o;
		if (t === "&" || t === "*") {
			let i = /^[&*][^\s,[\]{}]+/.exec(e.slice(a, n));
			if (i) {
				r(a, a + i[0].length, "variable", t === "&" ? "anchor" : "alias"), a += i[0].length;
				continue;
			}
		}
		if (t === "!") {
			let t = /^![^\s,[\]{}]*/.exec(e.slice(a, n));
			r(a, a + t[0].length, "type", "tag"), a += t[0].length;
			continue;
		}
		if ((t === "|" || t === ">") && /^[|>][+\-\d]*\s*(?:#.*)?$/.test(e.slice(a, n))) {
			let t = /^[|>][+\-\d]*/.exec(e.slice(a, n));
			r(a, a + t[0].length, "operator", "block"), o = "b", a += t[0].length;
			continue;
		}
		if (t === "\"" || t === "'") {
			let i = a + 1;
			for (; i < n;) if (t === "\"" && e[i] === "\\") i += 2;
			else if (e[i] === t) {
				if (t === "'" && e[i + 1] === "'") i += 2;
				else break;
			} else i++;
			let o = i < n;
			r(a, Math.min(n, i + 1), "string", ...o ? [] : ["unterminated"]), a = Math.min(n, i + 1);
			continue;
		}
		if ("[]{},".includes(t) && (i || t === "[" || t === "{")) {
			r(a, a + 1, "punctuation"), a++, i = !0;
			continue;
		}
		let s = i ? /\s#|[,\]}]|:\s/ : /\s#/, c = e.slice(a, n), l = s.exec(c), u = a + (l ? l.index : c.length), d = e.slice(a, u).trimEnd(), f = a + d.length;
		if (i && /^[^\s,\]}]+\s*:\s/.test(c) && !l) a = f;
		else {
			if (/^(?:true|false|null|~|True|False|Null|NULL)$/.test(d)) r(a, f, "constant");
			else if (/^[-+]?(?:\d[\d_]*(?:\.\d*)?(?:[eE][-+]?\d+)?|\.\d+|0x[0-9a-fA-F]+|0o[0-7]+|\.inf|\.nan)$/.test(d)) r(a, f, "number");
			else if (i && l && l[0].trim() === ":") {
				r(a, f, "identifier", "property"), r(a + l.index, a + l.index + 1, "punctuation"), a = a + l.index + 1;
				continue;
			} else r(a, f, "string", "plain");
			a = Math.max(f, a + 1);
		}
	}
	return o;
}
function r(r, i) {
	let { out: a, push: o } = e(), s = r.length;
	if (i.startsWith("b")) {
		let e = Number(i.slice(1)) || 0, t = /^\s*/.exec(r)[0].length;
		if (/^\s*$/.test(r) || t > e) return o(0, s, "string", "block"), {
			tokens: a,
			state: i
		};
	}
	if (/^(?:---|\.\.\.)(?:\s|$)/.test(r)) return o(0, 3, "punctuation", "document"), n(r, 3, s, o, !1), {
		tokens: a,
		state: ""
	};
	if (/^\s*#/.test(r)) return o(/^\s*/.exec(r)[0].length, s, "comment"), {
		tokens: a,
		state: ""
	};
	let c = 0, l = /^\s*/.exec(r)[0].length;
	for (;;) {
		let e = /^(\s*)-(?=\s|$)/.exec(r.slice(c));
		if (!e) break;
		let t = c + e[1].length;
		for (o(t, t + 1, "punctuation", "list"), c = t + 1, l = c + 1; r[c] === " ";) c++;
		l = c;
	}
	let u = t.exec(r.slice(c)), d = "";
	if (u && !/^[[{]/.test(u[2].trim())) {
		let e = c + u[1].length, t = e + u[2].length;
		o(e, t, "identifier", "property");
		let i = t + u[3].indexOf(":");
		return o(i, i + 1, "punctuation"), d = n(r, i + 1, s, o, !1), d === "b" && (d = "b" + (u[1].length + c === l ? Math.max(0, +e) : e)), d === "b" && (d = "b" + (e - (c - c))), {
			tokens: a,
			state: d
		};
	}
	return d = n(r, c, s, o, !1), d === "b" && (d = "b" + (l > 0 ? Math.max(0, l - 2) : 0)), {
		tokens: a,
		state: d
	};
}
var i = /^(?:script|style)$/i;
function a(t, n) {
	let { out: r, push: a } = e(), o = t.length, s = 0, c = n, l = (e, n, r) => {
		let i = /&(?:#\d+|#x[0-9a-fA-F]+|[A-Za-z][\w]*);/g, o = t.slice(e, n);
		for (let t = i.exec(o); t; t = i.exec(o)) a(e + t.index, e + t.index + t[0].length, "constant", "entity");
	}, u = () => {
		for (; s < o;) {
			let e = t[s];
			if (e === " " || e === "	") {
				s++;
				continue;
			}
			if (e === ">" || t.startsWith("/>", s) || t.startsWith("?>", s)) {
				let n = e === ">" ? 1 : 2;
				a(s, s + n, "punctuation", "tag"), s += n, c = c.startsWith("t:") && i.test(c.slice(2)) ? "r:" + c.slice(2) : "", t[s - 2] === "/" && (c = "");
				return;
			}
			if (e === "\"" || e === "'") {
				let n = t.indexOf(e, s + 1), r = n < 0 ? o : n + 1;
				a(s, r, "string"), l(s, r, "string"), s = r;
				continue;
			}
			if (e === "=") {
				a(s, s + 1, "operator"), s++;
				continue;
			}
			let n = /^[^\s=>/"']+/.exec(t.slice(s));
			n ? (t.slice(s + n[0].length).trimStart(), r[r.length - 1]?.category === "operator" && t[r[r.length - 1].start] === "=" && r[r.length - 1].end === s ? a(s, s + n[0].length, "string") : a(s, s + n[0].length, "identifier", "attribute"), s += n[0].length) : s++;
		}
	};
	if (c === "c") {
		let e = t.indexOf("-->");
		if (e < 0) return a(0, o, "comment"), {
			tokens: r,
			state: "c"
		};
		a(0, e + 3, "comment"), s = e + 3, c = "";
	} else if (c === "cd") {
		let e = t.indexOf("]]>");
		if (e < 0) return a(0, o, "string", "cdata"), {
			tokens: r,
			state: "cd"
		};
		a(0, e + 3, "string", "cdata"), s = e + 3, c = "";
	} else if (c.startsWith("r:")) {
		let e = RegExp(`</${c.slice(2)}\\s*>`, "i").exec(t);
		if (!e) return {
			tokens: r,
			state: c
		};
		s = e.index, c = "";
	} else c.startsWith("t:") && u();
	for (; s < o;) {
		let e = t.indexOf("<", s);
		if (e < 0) {
			l(s, o, "text");
			break;
		}
		if (l(s, e, "text"), s = e, t.startsWith("<!--", s)) {
			let e = t.indexOf("-->", s + 4);
			a(s, e < 0 ? o : e + 3, "comment"), e < 0 && (c = "c"), s = e < 0 ? o : e + 3;
			continue;
		}
		if (t.startsWith("<![CDATA[", s)) {
			let e = t.indexOf("]]>", s);
			a(s, e < 0 ? o : e + 3, "string", "cdata"), e < 0 && (c = "cd"), s = e < 0 ? o : e + 3;
			continue;
		}
		if (t.startsWith("<?", s) || t.startsWith("<!", s)) {
			let e = t.indexOf(">", s);
			a(s, e < 0 ? o : e + 1, "keyword", "preprocessor"), s = e < 0 ? o : e + 1;
			continue;
		}
		let n = /^<(\/?)([A-Za-z_][\w:.-]*)/.exec(t.slice(s));
		if (!n) a(s, s + 1, "error", "invalid"), s++;
		else if (a(s, s + 1 + n[1].length, "punctuation", "tag"), a(s + 1 + n[1].length, s + n[0].length, "keyword", "tag"), s += n[0].length, c = n[1] ? "t:/" : "t:" + n[2], u(), c.startsWith("t:")) break;
	}
	return {
		tokens: r,
		state: c
	};
}
var o = new Set("if then elif else fi for while until do done case esac in function select time coproc".split(" ")), s = new Set("if then elif else fi for while until do done case esac in select".split(" ")), c = new Set("echo cd pwd export unset set shift read printf test source alias exit return eval exec trap wait kill true false local declare readonly let type command hash ulimit umask bg fg jobs".split(" "));
function l(t, n) {
	let { out: r, push: i } = e(), a = t.length, l = 0, u = !0, d = "";
	if (n.startsWith("h:")) {
		let [, e = "", o = ""] = n.split(":");
		return (o === "-" ? t.replace(/^\t+/, "") : t) === e ? (i(0, a, "string", "heredoc-delimiter"), {
			tokens: r,
			state: ""
		}) : (i(0, a, "string", "heredoc"), {
			tokens: r,
			state: n
		});
	}
	if (n === "q1" || n === "q2") {
		let e = n === "q1" ? "'" : "\"", o = t.indexOf(e), s = o < 0 ? a : o;
		if (e === "\"" ? f(0, s) : i(0, s, "string"), o < 0) return {
			tokens: r,
			state: n
		};
		i(o, o + 1, "string"), l = o + 1, u = !1;
	}
	function f(e, n) {
		let r = e;
		for (let a = e; a < n; a++) if (t[a] === "\\") a++;
		else if (t[a] === "$") {
			let e = /^\$(?:\{[^}]*\}|[A-Za-z_]\w*|[0-9@*#?$!-])/.exec(t.slice(a, n));
			e && (i(r, a, "string"), i(a, a + e[0].length, "variable", "interpolation"), r = a + e[0].length, a = r - 1);
		}
		i(r, n, "string");
	}
	for (; l < a;) {
		let e = t[l];
		if (e === " " || e === "	") {
			l++;
			continue;
		}
		if (e === "#" && (l === 0 || /[\s;|&(]/.test(t[l - 1]))) {
			i(l, a, "comment");
			break;
		}
		if (e === "\"" || e === "'") {
			let n = l + 1;
			for (; n < a && t[n] !== e;) n += e === "\"" && t[n] === "\\" ? 2 : 1;
			let r = n < a;
			i(l, l + 1, "string"), e === "\"" ? f(l + 1, r ? n : a) : i(l + 1, r ? n : a, "string"), r ? i(n, n + 1, "string") : d = e === "\"" ? "q2" : "q1", l = r ? n + 1 : a, u = !1;
			continue;
		}
		if (e === "$") {
			let e = /^\$(?:\{[^}]*\}|[A-Za-z_]\w*|[0-9@*#?$!-])/.exec(t.slice(l));
			if (e) {
				i(l, l + e[0].length, "variable"), l += e[0].length, u = !1;
				continue;
			}
			if (t[l + 1] === "(") {
				i(l, l + 2, "punctuation", "subshell"), l += 2, u = !0;
				continue;
			}
		}
		let n = /^<<(-?)\s*(["']?)([A-Za-z_]\w*)\2/.exec(t.slice(l));
		if (n) {
			i(l, l + 2 + n[1].length, "operator"), i(l + n[0].length - n[3].length - n[2].length - n[2].length, l + n[0].length, "string", "heredoc-delimiter"), d = `h:${n[3]}:${n[1]}`, l += n[0].length;
			continue;
		}
		let r = /^(?:&&|\|\||;;|>>|<<<|<<|[0-9]?>&[0-9]|[0-9]?[<>]|[|&;!])/.exec(t.slice(l));
		if (r) {
			i(l, l + r[0].length, "operator"), u = /^(?:&&|\|\||;;|[|&;])$/.test(r[0]) || u && r[0] === "!", l += r[0].length;
			continue;
		}
		if ("()[]{}".includes(e)) {
			let n = t.startsWith("[[", l) || t.startsWith("]]", l) || t.startsWith("((", l) || t.startsWith("))", l);
			i(l, l + (n ? 2 : 1), "punctuation"), l += n ? 2 : 1, u = e === "(" || e === "{";
			continue;
		}
		if (e === "`") {
			i(l, l + 1, "punctuation", "subshell"), l++, u = !0;
			continue;
		}
		let p = /^[^\s"'$|&;<>()[\]{}`#]+/.exec(t.slice(l)) ?? /^[#]/.exec(t.slice(l));
		if (!p) {
			l++;
			continue;
		}
		let m = p[0], h = l + m.length, g = /^([A-Za-z_]\w*)(\+?=)/.exec(m);
		g && u ? (i(l, l + g[1].length, "variable", "declaration"), i(l + g[1].length, l + g[0].length, "operator"), l += g[0].length) : (u && /^[A-Za-z_][\w-]*$/.test(m) && /^\s*\(\)/.test(t.slice(h)) ? i(l, h, "function", "user", "declaration") : u && m === "function" ? i(l, h, "keyword") : u && s.has(m) ? i(l, h, "keyword-control") : u && o.has(m) ? i(l, h, "keyword") : !u && s.has(m) && /^(?:then|do|in|done|fi|esac|else)$/.test(m) ? i(l, h, "keyword-control") : u && c.has(m) ? i(l, h, "function", "builtin") : u && /^[\w./~-][^\s]*$/.test(m) ? i(l, h, "function", "user", "command") : /^--?[A-Za-z][\w-]*(?:=.*)?$/.test(m) ? i(l, h, "parameter", "option") : /^\d+$/.test(m) && i(l, h, "number"), u = /^(?:function)$/.test(m) || u && o.has(m) && /^(?:if|then|elif|else|do|while|until|time)$/.test(m), l = h);
	}
	return {
		tokens: r,
		state: d
	};
}
export { l as bashLine, a as xmlLine, r as yamlLine };
