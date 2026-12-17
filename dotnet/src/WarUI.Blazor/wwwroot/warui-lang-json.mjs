// ../gemini-lote3/packages/core/dist/code-view/lang-json.js
function e() {
	let e = [];
	return {
		out: e,
		push: (t, n, r, ...i) => {
			n > t && e.push({
				start: t,
				end: n,
				category: r,
				modifiers: i
			});
		}
	};
}
var t = /-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|[+]\d[\w.]*/y, n = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
function r(r, i, a, o = !1) {
	let { out: s, push: c } = e(), l = r.length, u = 0;
	if (i === "b" && !o) {
		let e = r.indexOf("*/");
		if (e < 0) return c(0, l, "comment"), {
			tokens: s,
			state: "b"
		};
		c(0, e + 2, "comment"), u = e + 2;
	}
	let d = (e) => /^\s*:/.test(r.slice(e)), f = "";
	for (; u < l;) {
		let e = r[u];
		if (e === " " || e === "	") {
			u++;
			continue;
		}
		if (e === "\"" || e === "'") {
			let t = u + 1;
			for (; t < l && r[t] !== e;) t += r[t] === "\\" ? 2 : 1;
			let n = t < l, i = n ? t + 1 : l, a = d(i), o = e === "'" ? ["invalid", "single-quote"] : [], s = n ? [] : ["unterminated", "invalid"];
			if (a) c(u, i, "identifier", "property", ...o, ...s);
			else {
				c(u, u + 1, "string", ...o, ...s);
				let e = u + 1, i = n ? t : l;
				for (let t = u + 1; t < i; t++) {
					if (r[t] !== "\\") continue;
					c(e, t, "string", ...o, ...s);
					let n = /^\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4})/.exec(r.slice(t, i)), a = /^\\u[0-9a-fA-F]{0,3}/.exec(r.slice(t, i)), l = n ? n[0].length : a ? a[0].length : Math.min(2, i - t);
					c(t, t + l, "string", ...o, "escape", ...n ? [] : ["invalid"]), e = t + l, t += l - 1;
				}
				c(e, i, "string", ...o, ...s), n && c(t, t + 1, "string", ...o);
			}
			u = i;
			continue;
		}
		if (e === "/" && r[u + 1] === "/") {
			c(u, l, "comment");
			break;
		}
		if (e === "/" && r[u + 1] === "*") {
			let e = r.indexOf("*/", u + 2);
			if (e < 0) {
				c(u, l, "comment"), f = o ? "" : "b";
				break;
			}
			c(u, e + 2, "comment"), u = e + 2;
			continue;
		}
		if ("{}[],:".includes(e)) {
			c(u, u + 1, "punctuation"), u++;
			continue;
		}
		if (/[-+\d.]/.test(e)) {
			t.lastIndex = u;
			let e = t.exec(r);
			if (e && e.index === u) {
				c(u, u + e[0].length, "number", ...n.test(e[0]) ? [] : ["invalid"]), u += e[0].length;
				continue;
			}
		}
		let i = /^[A-Za-z_$][\w$]*/.exec(r.slice(u));
		if (i) {
			let e = i[0], t = u + e.length;
			/^(?:true|false|null)$/.test(e) ? c(u, t, "constant") : d(t) ? c(u, t, "identifier", "property", "invalid", "unquoted") : c(u, t, "error", "invalid"), u = t;
		} else c(u, u + 1, "error", "invalid"), u++;
	}
	return {
		tokens: s,
		state: f
	};
}
export { r as n, e as t };
