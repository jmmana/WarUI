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
function t(t, n = {}) {
	let r = t.match(/\d+\.?\d*|\.\d+|[A-Za-z_][\w]*|[-+*/%^(),]|\S/g) ?? [], i = 0, a = () => r[i], o = () => {
		throw SyntaxError("Invalid expression");
	}, s = (e) => {
		r[i++] !== e && o();
	};
	function c() {
		let t = r[i++];
		if (t === void 0) return o();
		if (/^[\d.]/.test(t)) return Number(t);
		if (t === "(") {
			let e = d();
			return s(")"), e;
		}
		if (t === "-") return -l();
		if (t === "+") return l();
		if (/^[A-Za-z_]/.test(t)) {
			if (a() === "(") {
				let n = e[t];
				if (!n) return o();
				i++;
				let r = [];
				if (a() !== ")") for (r.push(d()); a() === ",";) i++, r.push(d());
				return s(")"), n(...r);
			}
			let r = n[t];
			return r === void 0 ? o() : r;
		}
		return o();
	}
	function l() {
		let e = c();
		return a() === "^" ? (i++, e ** l()) : e;
	}
	function u() {
		let e = l();
		for (; a() === "*" || a() === "/" || a() === "%";) {
			let t = r[i++], n = l();
			e = t === "*" ? e * n : t === "/" ? e / n : e % n;
		}
		return e;
	}
	function d() {
		let e = u();
		for (; a() === "+" || a() === "-";) {
			let t = r[i++], n = u();
			e = t === "+" ? e + n : e - n;
		}
		return e;
	}
	try {
		let e = d();
		return i < r.length || !Number.isFinite(e) ? null : Number(e.toPrecision(15));
	} catch {
		return null;
	}
}
export { t as evaluateExpression };
