// packages/components/dist/components/numeric-text-box/numeric-expression.js
var e = {
	min: Math.min,
	max: Math.max,
	abs: Math.abs,
	round: Math.round,
	floor: Math.floor,
	ceil: Math.ceil,
	sqrt: Math.sqrt
};
function t(t) {
	let i = () => {
		throw SyntaxError("Invalid expression");
	}, a = (e) => {
		t.tokens[t.at++] !== e && i();
	}, o = t.tokens[t.at++];
	if (o === void 0) return i();
	if (/^[\d.]/.test(o)) return Number(o);
	if (o === "(") {
		let e = r(t);
		return a(")"), e;
	}
	if (o === "-") return -n(t);
	if (o === "+") return n(t);
	if (/^[A-Za-z_]/.test(o)) {
		if (t.tokens[t.at] === "(") {
			let n = e[o];
			if (!n) return i();
			t.at++;
			let s = [];
			if (t.tokens[t.at] !== ")") for (s.push(r(t)); t.tokens[t.at] === ",";) t.at++, s.push(r(t));
			return a(")"), n(...s);
		}
		let n = t.variables[o];
		return n === void 0 ? i() : n;
	}
	return i();
}
function n(e) {
	let r = t(e);
	return e.tokens[e.at] === "^" ? (e.at++, r ** n(e)) : r;
}
function r(e) {
	let t = () => {
		let t = n(e);
		for (; e.tokens[e.at] === "*" || e.tokens[e.at] === "/" || e.tokens[e.at] === "%";) {
			let r = e.tokens[e.at++], i = n(e);
			t = r === "*" ? t * i : r === "/" ? t / i : t % i;
		}
		return t;
	}, r = t();
	for (; e.tokens[e.at] === "+" || e.tokens[e.at] === "-";) {
		let n = e.tokens[e.at++], i = t();
		r = n === "+" ? r + i : r - i;
	}
	return r;
}
function i(e, t = {}) {
	let n = e.match(/\d+\.?\d*|\.\d+|[A-Za-z_][\w]*|[-+*/%^(),]|\S/g) ?? [], i = {
		tokens: n,
		at: 0,
		variables: t
	};
	try {
		let e = r(i);
		return i.at < n.length || !Number.isFinite(e) ? null : Number(e.toPrecision(15));
	} catch {
		return null;
	}
}
export { i as evaluateExpression };
