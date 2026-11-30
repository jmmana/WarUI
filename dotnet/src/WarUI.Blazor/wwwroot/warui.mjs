// packages/components/dist/base/aria.js
function e(e, t) {
	let n = e.getRootNode();
	if (!(n instanceof ShadowRoot)) throw TypeError("Target must be in a shadow root");
	for (let e of t) if (!e.id || /\s/.test(e.id) || e.getRootNode() !== n || n.getElementById(e.id) !== e) throw TypeError("Label must have a resolvable ID in the target shadow root");
	t.length ? e.setAttribute("aria-labelledby", [...new Set(t.map((e) => e.id))].join(" ")) : e.removeAttribute("aria-labelledby");
}
// node_modules/.pnpm/@lit+reactive-element@2.1.2/node_modules/@lit/reactive-element/css-tag.js
var t = globalThis, n = t.ShadowRoot && (t.ShadyCSS === void 0 || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, r = Symbol(), i = /* @__PURE__ */ new WeakMap(), a = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== r) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (n && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = i.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && i.set(t, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, o = (e) => new a(typeof e == "string" ? e : e + "", void 0, r), s = (e, ...t) => new a(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, r), c = (e, r) => {
	if (n) e.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let n of r) {
		let r = document.createElement("style"), i = t.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = n.cssText, e.appendChild(r);
	}
}, l = n ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return o(t);
})(e) : e, { is: u, defineProperty: d, getOwnPropertyDescriptor: f, getOwnPropertyNames: p, getOwnPropertySymbols: m, getPrototypeOf: h } = Object, g = globalThis, _ = g.trustedTypes, v = _ ? _.emptyScript : "", y = g.reactiveElementPolyfillSupport, b = (e, t) => e, x = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? v : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, S = (e, t) => !u(e, t), C = {
	attribute: !0,
	type: String,
	converter: x,
	reflect: !1,
	useDefault: !1,
	hasChanged: S
};
Symbol.metadata ??= Symbol("metadata"), g.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var w = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = C) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && d(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = f(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? C;
	}
	static _$Ei() {
		if (this.hasOwnProperty(b("elementProperties"))) return;
		let e = h(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(b("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(b("properties"))) {
			let e = this.properties, t = [...p(e), ...m(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(l(e));
		} else e !== void 0 && t.push(l(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return c(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? x : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? x : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? S)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
w.elementStyles = [], w.shadowRootOptions = { mode: "open" }, w[b("elementProperties")] = /* @__PURE__ */ new Map(), w[b("finalized")] = /* @__PURE__ */ new Map(), y?.({ ReactiveElement: w }), (g.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/.pnpm/lit-html@3.3.3/node_modules/lit-html/lit-html.js
var T = globalThis, E = (e) => e, ee = T.trustedTypes, te = ee ? ee.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, D = "$lit$", O = `lit$${Math.random().toFixed(9).slice(2)}$`, ne = "?" + O, re = `<${ne}>`, k = document, ie = () => k.createComment(""), ae = (e) => e === null || typeof e != "object" && typeof e != "function", oe = Array.isArray, se = (e) => oe(e) || typeof e?.[Symbol.iterator] == "function", ce = "[ 	\n\f\r]", le = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ue = /-->/g, de = />/g, A = RegExp(`>|${ce}(?:([^\\s"'>=/]+)(${ce}*=${ce}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), fe = /'/g, pe = /"/g, me = /^(?:script|style|textarea|title)$/i, he = ((e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}))(1), j = Symbol.for("lit-noChange"), M = Symbol.for("lit-nothing"), ge = /* @__PURE__ */ new WeakMap(), N = k.createTreeWalker(k, 129);
function _e(e, t) {
	if (!oe(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return te === void 0 ? t : te.createHTML(t);
}
var ve = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = le;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === le ? c[1] === "!--" ? o = ue : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = A) : (me.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = A) : o = de : o === A ? c[0] === ">" ? (o = i ?? le, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? A : c[3] === "\"" ? pe : fe) : o === pe || o === fe ? o = A : o === ue || o === de ? o = le : (o = A, i = void 0);
		let d = o === A && e[t + 1].startsWith("/>") ? " " : "";
		a += o === le ? n + re : l >= 0 ? (r.push(s), n.slice(0, l) + D + n.slice(l) + O + d) : n + O + (l === -2 ? t : d);
	}
	return [_e(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, ye = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = ve(t, n);
		if (this.el = e.createElement(l, r), N.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = N.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(D)) {
					let t = u[o++], n = i.getAttribute(e).split(O), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Ce : r[1] === "?" ? we : r[1] === "@" ? Te : Se
					}), i.removeAttribute(e);
				} else e.startsWith(O) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (me.test(i.tagName)) {
					let e = i.textContent.split(O), t = e.length - 1;
					if (t > 0) {
						i.textContent = ee ? ee.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], ie()), N.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], ie());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === ne) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(O, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += O.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = k.createElement("template");
		return n.innerHTML = e, n;
	}
};
function P(e, t, n = e, r) {
	if (t === j) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = ae(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = P(e, i._$AS(e, t.values), i, r)), t;
}
var be = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? k).importNode(t, !0);
		N.currentNode = r;
		let i = N.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new xe(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Ee(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = N.nextNode(), a++);
		}
		return N.currentNode = k, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, xe = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = M, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = P(this, e, t), ae(e) ? e === M || e == null || e === "" ? (this._$AH !== M && this._$AR(), this._$AH = M) : e !== this._$AH && e !== j && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? se(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== M && ae(this._$AH) ? this._$AA.nextSibling.data = e : this.T(k.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = ye.createElement(_e(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new be(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = ge.get(e.strings);
		return t === void 0 && ge.set(e.strings, t = new ye(e)), t;
	}
	k(t) {
		oe(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(ie()), this.O(ie()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = E(e).nextSibling;
			E(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, Se = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = M, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = M;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = P(this, e, t, 0), a = !ae(e) || e !== this._$AH && e !== j, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = P(this, r[n + o], t, o), s === j && (s = this._$AH[o]), a ||= !ae(s) || s !== this._$AH[o], s === M ? e = M : e !== M && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === M ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Ce = class extends Se {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === M ? void 0 : e;
	}
}, we = class extends Se {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== M);
	}
}, Te = class extends Se {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = P(this, e, t, 0) ?? M) === j) return;
		let n = this._$AH, r = e === M && n !== M || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== M && (n === M || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Ee = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		P(this, e);
	}
};
(0, T.litHtmlPolyfillSupport)?.(ye, xe), (T.litHtmlVersions ??= []).push("3.3.3");
var De = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new xe(t.insertBefore(ie(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Oe = globalThis, ke = class extends w {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = De(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return j;
	}
};
ke._$litElement$ = !0, ke.finalized = !0, Oe.litElementHydrateSupport?.({ LitElement: ke }), (0, Oe.litElementPolyfillSupport)?.({ LitElement: ke }), (Oe.litElementVersions ??= []).push("4.2.2");
// packages/components/dist/base/war-element.js
var Ae = class extends ke {
	static styles = s`
    :host {
      box-sizing: border-box;
      color: var(--war-color-on-surface);
      font-family: var(--war-font-family);
      line-height: var(--war-line-height-normal);
    }
    *,
    *::before,
    *::after {
      box-sizing: inherit;
    }

    :host(:focus-visible),
    :focus-visible {
      outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
        var(--war-focus-ring-color, var(--war-color-focus-ring));
      outline-offset: var(--war-focus-ring-offset, 2px);
    }
  `;
	disposables = /* @__PURE__ */ new Set();
	get direction() {
		return this.ownerDocument.defaultView?.getComputedStyle(this).direction === "rtl" ? "rtl" : "ltr";
	}
	emit(e, t, n = {}) {
		return this.dispatchEvent(new CustomEvent(`war-${e}`, {
			detail: t,
			bubbles: !0,
			composed: !0,
			cancelable: n.cancelable ?? !1
		}));
	}
	disconnectedCallback() {
		super.disconnectedCallback();
		let e = [...this.disposables];
		this.disposables.clear();
		let t = [];
		for (let n of e) try {
			n();
		} catch (e) {
			t.push(e);
		}
		if (t.length) throw AggregateError(t, "WarUI cleanup failed");
	}
};
// packages/components/dist/base/form-associated.js
function je(e) {
	class t extends e {
		static formAssociated = !0;
		internals = this.attachInternals();
		static properties = {
			defaultValue: { attribute: "value" },
			name: { reflect: !0 },
			disabled: {
				type: Boolean,
				reflect: !0
			},
			required: {
				type: Boolean,
				reflect: !0
			},
			formDisabled: { state: !0 }
		};
		constructor(...e) {
			super(...e), this.defaultValue = "", this.name = "", this.disabled = !1, this.required = !1, this.formDisabled = !1;
		}
		#e = "";
		#t = !1;
		get value() {
			return this.#e;
		}
		set value(e) {
			let t = this.#e;
			this.#t = !0, this.#e = e, this.requestUpdate("value", t), this.updateFormValue();
		}
		get form() {
			return this.internals.form;
		}
		get labels() {
			return this.internals.labels;
		}
		get effectivelyDisabled() {
			return this.disabled || this.formDisabled;
		}
		willUpdate(e) {
			super.willUpdate(e), e.has("defaultValue") && !this.#t && this.applyDefaultValue(), this.updateFormValue();
		}
		setValidity(e, t, n) {
			this.internals.setValidity(e, t, n);
		}
		formResetCallback() {
			this.#t = !1, this.applyDefaultValue();
		}
		formDisabledCallback(e) {
			this.formDisabled = e, this.updateFormValue();
		}
		formStateRestoreCallback(e) {
			typeof e == "string" && (this.value = e);
		}
		applyDefaultValue() {
			let e = this.#e;
			this.#e = this.defaultValue, this.requestUpdate("value", e), this.updateFormValue();
		}
		updateFormValue() {
			this.internals.setFormValue(this.effectivelyDisabled ? null : this.#e);
		}
	}
	return t;
}
// packages/components/dist/base/registration.js
function Me(e, t, n = {}) {
	let r = `${n.prefix ?? "war"}-${e}`, i = n.registry ?? globalThis.customElements;
	if (!i) return r;
	let a = i.get(r);
	if (a && a !== t) throw Error(`Custom element ${r} is already registered`);
	return a || i.define(r, t), r;
}
// packages/components/dist/controllers/focus-utils.js
function Ne(e) {
	let t = e.activeElement;
	for (; t?.shadowRoot?.activeElement;) t = t.shadowRoot.activeElement;
	return t;
}
function F(e) {
	if (e.matches(":disabled, [aria-disabled=\"true\"]")) return !1;
	let t = e;
	for (; t;) {
		if (t.hidden || t.inert) return !1;
		let e = t.ownerDocument.defaultView?.getComputedStyle(t);
		if (e?.display === "none" || e?.visibility === "hidden") return !1;
		let n = t.getRootNode();
		t = t.parentElement ?? (n instanceof ShadowRoot && n.host instanceof HTMLElement ? n.host : null);
	}
	return !0;
}
// packages/components/dist/controllers/focus-restore.js
var Pe = class {
	host;
	previous;
	constructor(e) {
		this.host = e, e.addController(this);
	}
	capture() {
		let e = Ne(this.host.ownerDocument);
		this.previous = e instanceof HTMLElement ? e : void 0;
	}
	restore(e) {
		let t = this.previous;
		this.previous = void 0, t?.isConnected && F(t) ? t.focus() : e?.isConnected && F(e) && e.focus();
	}
	hostDisconnected() {
		this.restore();
	}
}, Fe = class {
	host;
	items;
	enabled = !1;
	constructor(e, t) {
		this.host = e, this.items = t, e.addController(this);
	}
	activate() {
		if (this.enabled) return;
		this.enabled = !0, this.host.ownerDocument.addEventListener("keydown", this.handleKey, !0), this.host.ownerDocument.addEventListener("focusin", this.handleFocus, !0);
		let e = Ne(this.host.ownerDocument);
		this.focusable().some((t) => t === e) || this.focusFirst();
	}
	deactivate() {
		this.enabled && (this.enabled = !1, this.host.ownerDocument.removeEventListener("keydown", this.handleKey, !0), this.host.ownerDocument.removeEventListener("focusin", this.handleFocus, !0));
	}
	hostDisconnected() {
		this.deactivate();
	}
	focusable() {
		return this.items().filter((e) => e.isConnected && e.tabIndex >= 0 && F(e));
	}
	focusFirst() {
		this.focusable()[0]?.focus();
	}
	handleFocus = (e) => {
		let t = e.composedPath();
		this.focusable().some((e) => t.includes(e)) || this.focusFirst();
	};
	handleKey = (e) => {
		if (e.key !== "Tab" || e.defaultPrevented) return;
		let t = this.focusable(), n = Ne(this.host.ownerDocument), r = t.findIndex((e) => e === n);
		t.length && (e.preventDefault(), t[r < 0 ? e.shiftKey ? t.length - 1 : 0 : (r + (e.shiftKey ? -1 : 1) + t.length) % t.length]?.focus());
	};
};
// packages/components/dist/controllers/keyboard-shortcut.js
function Ie(e, t) {
	let n = e.at(-1)?.trim();
	if (!n) throw TypeError("Shortcut requires a key");
	let r = {
		mod: t ? "meta" : "ctrl",
		control: "ctrl",
		cmd: "meta",
		option: "alt"
	}, i = e.slice(0, -1).map((e) => {
		let t = e.trim().toLowerCase(), n = r[t] ?? t;
		if (![
			"alt",
			"ctrl",
			"meta",
			"shift"
		].includes(n)) throw TypeError(`Unknown modifier: ${e}`);
		return n;
	});
	return [...new Set(i)].sort().concat(n.toLowerCase()).join("+");
}
var Le = class {
	host;
	bindings = /* @__PURE__ */ new Map();
	constructor(e, t, n = {}) {
		this.host = e;
		let r = n.platform ?? e.ownerDocument.defaultView?.navigator.platform ?? "", i = /mac|iphone|ipad|ipod/i.test(r);
		for (let [e, r] of Object.entries(t)) {
			let t = Ie(e.split("+"), i);
			this.bindings.has(t) ? n.development && console.warn(`Duplicate WarUI keyboard shortcut: ${e}`) : this.bindings.set(t, r);
		}
		e.addController(this);
	}
	hostConnected() {
		this.host.addEventListener("keydown", this.handleKey);
	}
	hostDisconnected() {
		this.host.removeEventListener("keydown", this.handleKey);
	}
	handleKey = (e) => {
		if (e.defaultPrevented || e.isComposing) return;
		let t = [
			...e.altKey ? ["alt"] : [],
			...e.ctrlKey ? ["ctrl"] : [],
			...e.metaKey ? ["meta"] : [],
			...e.shiftKey ? ["shift"] : []
		], n = this.bindings.get([...t, e.key.toLowerCase()].join("+"));
		n && (e.preventDefault(), n(e));
	};
};
// packages/components/dist/controllers/roving-tabindex.js
function Re(e, t, n) {
	let { count: r, columns: i, wrap: a, rtl: o, isEnabled: s } = n;
	if (e < 0 || e >= r || !Number.isInteger(i) || i < 1) return e;
	let c = Math.floor(e / i) * i, l = Math.min(c + i, r), u = t === "ArrowUp" || t === "ArrowDown" ? e % i : c, d = t === "ArrowUp" || t === "ArrowDown" ? r : l, f = t === "ArrowUp" || t === "ArrowDown" ? i : 1, p = Array.from({ length: Math.ceil((d - u) / f) }, (e, t) => u + t * f), m = p.indexOf(e);
	if (t === "Home" || t === "End") return (t === "End" ? p.reverse() : p).find(s) ?? e;
	let h;
	switch (t) {
		case "ArrowUp":
			h = -1;
			break;
		case "ArrowDown":
			h = 1;
			break;
		case "ArrowLeft":
			h = o ? 1 : -1;
			break;
		case "ArrowRight":
			h = o ? -1 : 1;
			break;
		default: return e;
	}
	for (let e = 1; e < p.length; e++) {
		let t = m + e * h;
		if (!a && (t < 0 || t >= p.length)) break;
		let n = p[(t + p.length) % p.length];
		if (n !== void 0 && s(n)) return n;
	}
	return e;
}
var ze = class {
	host;
	options;
	current;
	constructor(e, t) {
		this.host = e, this.options = t, e.addController(this);
	}
	hostConnected() {
		this.host.addEventListener("keydown", this.handleKey), this.host.addEventListener("focusin", this.handleFocus);
	}
	hostDisconnected() {
		this.host.removeEventListener("keydown", this.handleKey), this.host.removeEventListener("focusin", this.handleFocus);
	}
	hostUpdated() {
		let e = this.options.items();
		this.current && e.includes(this.current) && F(this.current) || (this.current = e.find(F));
		for (let t of e) t.tabIndex = t === this.current ? 0 : -1;
	}
	handleFocus = (e) => {
		let t = e.composedPath(), n = this.options.items().find((e) => t.includes(e));
		n && F(n) && (this.current = n, this.hostUpdated());
	};
	handleKey = (e) => {
		let t = this.current;
		if (!t || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !e.composedPath().includes(t)) return;
		let n = this.options.items(), r = n.indexOf(t), i = (e) => {
			let t = n[e];
			return t !== void 0 && F(t);
		}, a = e.key === "PageUp" ? -1 : +(e.key === "PageDown"), o = (this.options.direction?.() ?? this.host.ownerDocument.defaultView?.getComputedStyle(this.host).direction) === "rtl", s = e.key;
		if (this.options.columns === void 0) {
			let e = this.options.orientation ?? "both";
			if (s === "ArrowUp" || s === "ArrowDown") {
				if (e === "horizontal") return;
				s = s === "ArrowUp" ? o ? "ArrowRight" : "ArrowLeft" : o ? "ArrowLeft" : "ArrowRight";
			} else if (e === "vertical" && (s === "ArrowLeft" || s === "ArrowRight")) return;
		}
		let c = a ? this.options.pageStep?.(a, r) ?? r : Re(r, s, {
			count: n.length,
			columns: this.options.columns ?? n.length,
			wrap: this.options.wrap,
			rtl: o,
			isEnabled: i
		}), l = n[c];
		c !== r && l && i(c) && (e.preventDefault(), this.current = l, this.hostUpdated(), l.focus());
	};
};
// packages/core/dist/i18n/formatters.js
function Be(e) {
	let t = /* @__PURE__ */ new Map();
	return (n, r) => {
		let i = Object.entries(r).sort(([e], [t]) => e.localeCompare(t)), a = JSON.stringify([n, i]), o = t.get(a);
		if (o !== void 0) return o;
		let s = e(n, r);
		if (t.size >= 64) {
			let e = t.keys().next().value;
			e !== void 0 && t.delete(e);
		}
		return t.set(a, s), s;
	};
}
var Ve = Be((e, t) => new Intl.NumberFormat(e, t)), He = Be((e, t) => new Intl.PluralRules(e, t));
function Ue(e, t, n = {}) {
	return Ve(t, n).format(e);
}
// packages/core/dist/i18n/locale.js
function We(e, t, n = []) {
	for (let r of [
		e,
		t,
		...n
	]) {
		let e = r?.trim();
		if (e) try {
			let [t] = Intl.getCanonicalLocales(e);
			if (t) return t;
		} catch (e) {
			if (!(e instanceof RangeError)) throw e;
		}
	}
	return "en";
}
var Ge = /* @__PURE__ */ new Set([
	"Arab",
	"Hebr",
	"Thaa",
	"Nkoo",
	"Adlm",
	"Rohg",
	"Syrc",
	"Samr",
	"Mand"
]);
function Ke(e, t, n) {
	for (let e of [t, n]) {
		let t = e?.trim().toLowerCase();
		if (t === "ltr" || t === "rtl") return t;
		if (t === "auto") break;
	}
	let r = new Intl.Locale(We(e)).maximize().script;
	return r && Ge.has(r) ? "rtl" : "ltr";
}
// packages/core/dist/i18n/catalog.js
var qe = {
	close: "Close",
	loading: "Loading",
	empty: "No results",
	selected: {
		type: "plural",
		argument: "count",
		variants: {
			one: "# item selected",
			other: "# items selected"
		}
	}
};
function I(e, t) {
	return Object.hasOwn(e, t) ? e[t] : void 0;
}
function Je(e, t, n, r) {
	if (typeof e == "string") return e.replace(/\{([\w-]+)\}|#/g, (e, i) => i ? String(I(t, i) ?? e) : r === void 0 ? e : Ue(r, n));
	let i = I(t, e.argument);
	if (e.type === "select") return Je(I(e.variants, String(i)) ?? e.variants.other, t, n, r);
	let a = typeof i == "number" ? i : 0;
	return Je(I(e.variants, `=${a}`) ?? I(e.variants, He(n, {}).select(a)) ?? e.variants.other, t, n, a);
}
function Ye(e) {
	return new Intl.Locale(e).language;
}
// packages/components/dist/controllers/localize-controller.js
var Xe = new class {
	loaders;
	development;
	loaded = /* @__PURE__ */ new Map([["en", qe]]);
	pending = /* @__PURE__ */ new Map();
	constructor(e = { es: async () => (await import("./warui-es.mjs")).spanish }, t = !1) {
		this.loaders = e, this.development = t;
	}
	async load(e) {
		let t = Ye(We(e));
		if (this.loaded.has(t)) return;
		let n = I(this.loaders, t);
		if (!n) return;
		let r = this.pending.get(t);
		r || (r = Promise.resolve().then(n), this.pending.set(t, r));
		try {
			this.loaded.set(t, await r);
		} finally {
			this.pending.get(t) === r && this.pending.delete(t);
		}
	}
	format(e, t, n = {}) {
		let r = We(t), i = Ye(r), a = this.loaded.get(i), o = a && I(a, e);
		if (o !== void 0) return Je(o, n, r);
		this.development && console.warn(`Missing WarUI message "${e}" for ${r}`);
		let s = I(qe, e);
		return s === void 0 ? e : Je(s, n, "en");
	}
}(), Ze = class {
	host;
	messages;
	observer;
	request = 0;
	requestedLocale;
	currentLocale = "en";
	currentDirection = "ltr";
	constructor(e, t = Xe) {
		this.host = e, this.messages = t, e.addController(this);
	}
	get locale() {
		return this.currentLocale;
	}
	get direction() {
		return this.currentDirection;
	}
	message(e, t) {
		return this.messages.format(e, this.locale, t);
	}
	hostConnected() {
		let e = this.host.ownerDocument.defaultView;
		if (e) {
			this.observer = new e.MutationObserver(this.refresh);
			let t = {
				attributes: !0,
				attributeFilter: ["lang", "dir"]
			};
			this.observer.observe(this.host, t), this.observer.observe(this.host.ownerDocument.documentElement, t);
		}
		this.refresh();
	}
	hostDisconnected() {
		this.observer?.disconnect(), this.observer = void 0, this.requestedLocale = void 0, this.request++;
	}
	refresh = () => {
		let e = this.host.ownerDocument, t = e.documentElement, n = We(this.host.getAttribute("lang"), t.lang, e.defaultView?.navigator.languages), r = Ke(n, this.host.getAttribute("dir"), t.dir);
		if ((n !== this.currentLocale || r !== this.currentDirection) && (this.currentLocale = n, this.currentDirection = r, this.host.requestUpdate()), n !== this.requestedLocale) {
			this.requestedLocale = n;
			let e = ++this.request;
			this.messages.load(n).then(() => {
				e === this.request && this.host.isConnected && this.host.requestUpdate();
			}, () => {});
		}
	};
}, L = Math.min, R = Math.max, Qe = Math.round, $e = Math.floor, z = (e) => ({
	x: e,
	y: e
}), et = {
	left: "right",
	right: "left",
	bottom: "top",
	top: "bottom"
};
function tt(e, t, n) {
	return R(e, L(t, n));
}
function B(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function V(e) {
	return e.split("-")[0];
}
function H(e) {
	return e.split("-")[1];
}
function nt(e) {
	return e === "x" ? "y" : "x";
}
function rt(e) {
	return e === "y" ? "height" : "width";
}
function U(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function it(e) {
	return nt(U(e));
}
function at(e, t, n) {
	n === void 0 && (n = !1);
	let r = H(e), i = it(e), a = rt(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
	return t.reference[a] > t.floating[a] && (o = mt(o)), [o, mt(o)];
}
function ot(e) {
	let t = mt(e);
	return [
		st(e),
		t,
		st(t)
	];
}
function st(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
var ct = ["left", "right"], lt = ["right", "left"], ut = ["top", "bottom"], dt = ["bottom", "top"];
function ft(e, t, n) {
	switch (e) {
		case "top":
		case "bottom": return n ? t ? lt : ct : t ? ct : lt;
		case "left":
		case "right": return t ? ut : dt;
		default: return [];
	}
}
function pt(e, t, n, r) {
	let i = H(e), a = ft(V(e), n === "start", r);
	return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(st)))), a;
}
function mt(e) {
	let t = V(e);
	return et[t] + e.slice(t.length);
}
function ht(e) {
	return {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function gt(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : ht(e);
}
function _t(e) {
	let { x: t, y: n, width: r, height: i } = e;
	return {
		width: r,
		height: i,
		top: n,
		left: t,
		right: t + r,
		bottom: n + i,
		x: t,
		y: n
	};
}
// node_modules/.pnpm/@floating-ui+core@1.8.0/node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function vt(e, t, n) {
	let { reference: r, floating: i } = e, a = U(t), o = it(t), s = rt(o), c = V(t), l = a === "y", u = r.x + r.width / 2 - i.width / 2, d = r.y + r.height / 2 - i.height / 2, f = r[s] / 2 - i[s] / 2, p;
	switch (c) {
		case "top":
			p = {
				x: u,
				y: r.y - i.height
			};
			break;
		case "bottom":
			p = {
				x: u,
				y: r.y + r.height
			};
			break;
		case "right":
			p = {
				x: r.x + r.width,
				y: d
			};
			break;
		case "left":
			p = {
				x: r.x - i.width,
				y: d
			};
			break;
		default: p = {
			x: r.x,
			y: r.y
		};
	}
	let m = H(t);
	return m && (p[o] += f * (m === "end" ? 1 : -1) * (n && l ? -1 : 1)), p;
}
async function yt(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = B(t, e), p = gt(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = _t(await i.getClippingRect({
		element: await (i.isElement == null ? void 0 : i.isElement(m)) ?? !0 ? m : m.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(o.floating)),
		boundary: c,
		rootBoundary: l,
		strategy: s
	})), g = u === "floating" ? {
		x: n,
		y: r,
		width: a.floating.width,
		height: a.floating.height
	} : a.reference, _ = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(o.floating)), v = await (i.isElement == null ? void 0 : i.isElement(_)) && await (i.getScale == null ? void 0 : i.getScale(_)) || {
		x: 1,
		y: 1
	}, y = _t(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
		elements: o,
		rect: g,
		offsetParent: _,
		strategy: s
	}) : g);
	return {
		top: (h.top - y.top + p.top) / v.y,
		bottom: (y.bottom - h.bottom + p.bottom) / v.y,
		left: (h.left - y.left + p.left) / v.x,
		right: (y.right - h.right + p.right) / v.x
	};
}
var bt = 50, xt = async (e, t, n) => {
	let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
		...o,
		detectOverflow: yt
	}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
		reference: e,
		floating: t,
		strategy: i
	}), { x: u, y: d } = vt(l, r, c), f = r, p = 0, m = {};
	for (let n = 0; n < a.length; n++) {
		let h = a[n];
		if (!h) continue;
		let { name: g, fn: _ } = h, { x: v, y, data: b, reset: x } = await _({
			x: u,
			y: d,
			initialPlacement: r,
			placement: f,
			strategy: i,
			middlewareData: m,
			rects: l,
			platform: s,
			elements: {
				reference: e,
				floating: t
			}
		});
		u = v ?? u, d = y ?? d, m[g] = {
			...m[g],
			...b
		}, x && p < bt && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}) : x.rects), {x: u, y: d} = vt(l, f, c)), n = -1);
	}
	return {
		x: u,
		y: d,
		placement: f,
		strategy: i,
		middlewareData: m
	};
}, St = (e) => ({
	name: "arrow",
	options: e,
	async fn(t) {
		let { x: n, y: r, placement: i, rects: a, platform: o, elements: s, middlewareData: c } = t, { element: l, padding: u = 0 } = B(e, t) || {};
		if (l == null) return {};
		let d = gt(u), f = {
			x: n,
			y: r
		}, p = it(i), m = rt(p), h = await o.getDimensions(l), g = p === "y", _ = g ? "top" : "left", v = g ? "bottom" : "right", y = g ? "clientHeight" : "clientWidth", b = a.reference[m] + a.reference[p] - f[p] - a.floating[m], x = f[p] - a.reference[p], S = await (o.getOffsetParent == null ? void 0 : o.getOffsetParent(l)), C = S ? S[y] : 0;
		C && await (o.isElement == null ? void 0 : o.isElement(S)) || (C = s.floating[y] || a.floating[m]);
		let w = b / 2 - x / 2, T = C / 2 - h[m] / 2 - 1, E = L(d[_], T), ee = L(d[v], T), te = C - h[m] - ee, D = C / 2 - h[m] / 2 + w, O = tt(E, D, te), ne = !c.arrow && H(i) != null && D !== O && a.reference[m] / 2 - (D < E ? E : ee) - h[m] / 2 < 0, re = ne ? D < E ? D - E : D - te : 0;
		return {
			[p]: f[p] + re,
			data: {
				[p]: O,
				centerOffset: D - O - re,
				...ne && { alignmentOffset: re }
			},
			reset: ne
		};
	}
}), Ct = function(e) {
	return e === void 0 && (e = {}), {
		name: "flip",
		options: e,
		async fn(t) {
			var n;
			let { placement: r, middlewareData: i, rects: a, initialPlacement: o, platform: s, elements: c } = t, { mainAxis: l = !0, crossAxis: u = !0, fallbackPlacements: d, fallbackStrategy: f = "bestFit", fallbackAxisSideDirection: p = "none", flipAlignment: m = !0, ...h } = B(e, t);
			if ((n = i.arrow) != null && n.alignmentOffset) return {};
			let g = V(r), _ = U(o), v = V(o) === o, y = await (s.isRTL == null ? void 0 : s.isRTL(c.floating)), b = d || (v || !m ? [mt(o)] : ot(o)), x = p !== "none";
			!d && x && b.push(...pt(o, m, p, y));
			let S = [o, ...b], C = await s.detectOverflow(t, h), w = [], T = i.flip?.overflows || [];
			if (l && w.push(C[g]), u) {
				let e = at(r, a, y);
				w.push(C[e[0]], C[e[1]]);
			}
			if (T = [...T, {
				placement: r,
				overflows: w
			}], !w.every((e) => e <= 0)) {
				let e = (i.flip?.index || 0) + 1, t = S[e];
				if (t && (u !== "alignment" || _ === U(t) || T.every((e) => U(e.placement) !== _ || e.overflows[0] > 0))) return {
					data: {
						index: e,
						overflows: T
					},
					reset: { placement: t }
				};
				let n = T.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
				if (!n) switch (f) {
					case "bestFit": {
						let e = T.filter((e) => {
							if (x) {
								let t = U(e.placement);
								return t === _ || t === "y";
							}
							return !0;
						}).map((e) => [e.placement, e.overflows.filter((e) => e > 0).reduce((e, t) => e + t, 0)]).sort((e, t) => e[1] - t[1])[0]?.[0];
						e && (n = e);
						break;
					}
					case "initialPlacement": n = o;
				}
				if (r !== n) return { reset: { placement: n } };
			}
			return {};
		}
	};
}, wt = /*#__PURE__*/ new Set(["left", "top"]);
async function Tt(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = V(n), s = H(n), c = U(n) === "y", l = wt.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = B(t, e), { mainAxis: f, crossAxis: p, alignmentAxis: m } = typeof d == "number" ? {
		mainAxis: d,
		crossAxis: 0,
		alignmentAxis: null
	} : {
		mainAxis: d.mainAxis || 0,
		crossAxis: d.crossAxis || 0,
		alignmentAxis: d.alignmentAxis
	};
	return s && typeof m == "number" && (p = s === "end" ? m * -1 : m), c ? {
		x: p * u,
		y: f * l
	} : {
		x: f * l,
		y: p * u
	};
}
var Et = function(e) {
	return e === void 0 && (e = 0), {
		name: "offset",
		options: e,
		async fn(t) {
			var n;
			let { x: r, y: i, placement: a, middlewareData: o } = t, s = await Tt(t, e);
			return a === o.offset?.placement && (n = o.arrow) != null && n.alignmentOffset ? {} : {
				x: r + s.x,
				y: i + s.y,
				data: {
					...s,
					placement: a
				}
			};
		}
	};
}, Dt = function(e) {
	return e === void 0 && (e = {}), {
		name: "shift",
		options: e,
		async fn(t) {
			let { x: n, y: r, placement: i, platform: a } = t, { mainAxis: o = !0, crossAxis: s = !1, limiter: c = { fn: (e) => {
				let { x: t, y: n } = e;
				return {
					x: t,
					y: n
				};
			} }, ...l } = B(e, t), u = {
				x: n,
				y: r
			}, d = await a.detectOverflow(t, l), f = U(i), p = nt(f), m = u[p], h = u[f], g = (e, t) => tt(t + d[e === "y" ? "top" : "left"], t, t - d[e === "y" ? "bottom" : "right"]);
			o && (m = g(p, m)), s && (h = g(f, h));
			let _ = c.fn({
				...t,
				[p]: m,
				[f]: h
			});
			return {
				..._,
				data: {
					x: _.x - n,
					y: _.y - r,
					enabled: {
						[p]: o,
						[f]: s
					}
				}
			};
		}
	};
}, Ot = function(e) {
	return e === void 0 && (e = {}), {
		name: "size",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = B(e, t), c = await i.detectOverflow(t, s), l = V(n), u = H(n), d = U(n) === "y", { width: f, height: p } = r.floating, m, h;
			l === "top" || l === "bottom" ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
			let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = L(p - c[m], g), y = L(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
			b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * R(c.left, c.right) : S = p - 2 * R(c.top, c.bottom)), await o({
				...t,
				availableWidth: C,
				availableHeight: S
			});
			let w = await i.getDimensions(a.floating);
			return f !== w.width || p !== w.height ? { reset: { rects: !0 } } : {};
		}
	};
};
// node_modules/.pnpm/@floating-ui+utils@0.2.12/node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function kt() {
	return typeof window < "u";
}
function W(e) {
	return At(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function G(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function K(e) {
	return ((At(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function At(e) {
	return kt() ? e instanceof Node || e instanceof G(e).Node : !1;
}
function q(e) {
	return kt() ? e instanceof Element || e instanceof G(e).Element : !1;
}
function J(e) {
	return kt() ? e instanceof HTMLElement || e instanceof G(e).HTMLElement : !1;
}
function jt(e) {
	return !kt() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof G(e).ShadowRoot;
}
function Mt(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = X(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function Nt(e) {
	return /^(table|td|th)$/.test(W(e));
}
function Pt(e) {
	try {
		if (e.matches(":popover-open")) return !0;
	} catch {}
	try {
		return e.matches(":modal");
	} catch {
		return !1;
	}
}
var Ft = /transform|translate|scale|rotate|perspective|filter/, It = /paint|layout|strict|content/, Y = (e) => !!e && e !== "none", Lt;
function Rt(e) {
	let t = q(e) ? X(e) : e;
	return Y(t.transform) || Y(t.translate) || Y(t.scale) || Y(t.rotate) || Y(t.perspective) || !Bt() && (Y(t.backdropFilter) || Y(t.filter)) || Ft.test(t.willChange || "") || It.test(t.contain || "");
}
function zt(e) {
	let t = Z(e);
	for (; J(t) && !Vt(t);) {
		if (Rt(t)) return t;
		if (Pt(t)) return null;
		t = Z(t);
	}
	return null;
}
function Bt() {
	return Lt ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none"), Lt;
}
function Vt(e) {
	return /^(html|body|#document)$/.test(W(e));
}
function X(e) {
	return G(e).getComputedStyle(e);
}
function Ht(e) {
	return q(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function Z(e) {
	if (W(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || jt(e) && e.host || K(e);
	return jt(t) ? t.host : t;
}
function Ut(e) {
	let t = Z(e);
	return Vt(t) ? (e.ownerDocument || e).body : J(t) && Mt(t) ? t : Ut(t);
}
function Wt(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = Ut(e), i = r === e.ownerDocument?.body, a = G(r);
	if (i) {
		let e = Gt(a);
		return t.concat(a, a.visualViewport || [], Mt(r) ? r : [], e && n ? Wt(e) : []);
	}
	return t.concat(r, Wt(r, [], n));
}
function Gt(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
// node_modules/.pnpm/@floating-ui+dom@1.8.0/node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function Kt(e) {
	let t = X(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = J(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = Qe(n) !== a || Qe(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function qt(e) {
	return q(e) ? e : e.contextElement;
}
function Jt(e) {
	let t = qt(e);
	if (!J(t)) return z(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = Kt(t), o = (a ? Qe(n.width) : n.width) / r, s = (a ? Qe(n.height) : n.height) / i;
	return o && Number.isFinite(o) || (o = 1), s && Number.isFinite(s) || (s = 1), {
		x: o,
		y: s
	};
}
var Yt = /*#__PURE__*/ z(0);
function Xt(e) {
	let t = G(e);
	return !Bt() || !t.visualViewport ? Yt : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function Zt(e, t, n) {
	return t === void 0 && (t = !1), !!n && t && n === G(e);
}
function Q(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = qt(e), o = z(1);
	t && (r ? q(r) && (o = Jt(r)) : o = Jt(e));
	let s = Zt(a, n, r) ? Xt(a) : z(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = G(a), t = q(r) ? G(r) : r, n = e, i = Gt(n);
		for (; i && t !== n;) {
			let e = Jt(i), t = i.getBoundingClientRect(), r = X(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = G(i), i = Gt(n);
		}
	}
	return _t({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function Qt(e, t) {
	let n = Ht(e).scrollLeft;
	return t ? t.left + n : Q(K(e)).left + n;
}
function $t(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - Qt(e, n),
		y: n.top + t.scrollTop
	};
}
function en(e) {
	let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = K(r), s = t ? Pt(t.floating) : !1;
	if (r === o || s && a) return n;
	let c = {
		scrollLeft: 0,
		scrollTop: 0
	}, l = z(1), u = z(0), d = J(r);
	if ((d || !a) && ((W(r) !== "body" || Mt(o)) && (c = Ht(r)), d)) {
		let e = Q(r);
		l = Jt(r), u.x = e.x + r.clientLeft, u.y = e.y + r.clientTop;
	}
	let f = o && !d && !a ? $t(o, c) : z(0);
	return {
		width: n.width * l.x,
		height: n.height * l.y,
		x: n.x * l.x - c.scrollLeft * l.x + u.x + f.x,
		y: n.y * l.y - c.scrollTop * l.y + u.y + f.y
	};
}
function tn(e) {
	return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function nn(e) {
	let t = Ht(e), n = e.ownerDocument.body, r = R(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = R(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + Qt(e), o = -t.scrollTop;
	return X(n).direction === "rtl" && (a += R(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
var rn = 25;
function an(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = G(e), a = K(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !Bt() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	if (Qt(a) <= 0) {
		let e = a.ownerDocument, t = e.body, n = getComputedStyle(t), r = e.compatMode === "CSS1Compat" && parseFloat(n.marginLeft) + parseFloat(n.marginRight) || 0, i = Math.abs(a.clientWidth - t.clientWidth - r), o = getComputedStyle(a).scrollbarGutter === "stable both-edges" ? i / 2 : i;
		o <= rn && (s -= o);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function on(e, t) {
	let n = Q(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = Jt(e);
	return {
		width: e.clientWidth * a.x,
		height: e.clientHeight * a.y,
		x: i * a.x,
		y: r * a.y
	};
}
function sn(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = an(e, n, t);
	else if (t === "document") r = nn(K(e));
	else if (q(t)) r = on(t, n);
	else {
		let n = Xt(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return _t(r);
}
function cn(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = Wt(e, [], !1).filter((e) => q(e) && W(e) !== "body"), i = null, a = X(e).position === "fixed", o = a ? Z(e) : e;
	for (; q(o) && !Vt(o);) {
		let e = X(o), t = Rt(o), n = i ? i.position : a ? "fixed" : "";
		!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, o = Z(o);
	}
	return t.set(e, r), r;
}
function ln(e) {
	let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? Pt(t) ? [] : cn(t, this._c) : [].concat(n), r], o = sn(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
	for (let e = 1; e < a.length; e++) {
		let n = sn(t, a[e], i);
		s = R(n.top, s), c = L(n.right, c), l = L(n.bottom, l), u = R(n.left, u);
	}
	return {
		width: c - u,
		height: l - s,
		x: u,
		y: s
	};
}
function un(e) {
	let { width: t, height: n } = Kt(e);
	return {
		width: t,
		height: n
	};
}
function dn(e, t, n) {
	let r = J(t), i = K(t), a = n === "fixed", o = Q(e, !0, a, t), s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = z(0);
	if ((r || !a) && ((W(t) !== "body" || Mt(i)) && (s = Ht(t)), r)) {
		let e = Q(t, !0, a, t);
		c.x = e.x + t.clientLeft, c.y = e.y + t.clientTop;
	}
	!r && i && (c.x = Qt(i));
	let l = i && !r && !a ? $t(i, s) : z(0);
	return {
		x: o.left + s.scrollLeft - c.x - l.x,
		y: o.top + s.scrollTop - c.y - l.y,
		width: o.width,
		height: o.height
	};
}
function fn(e) {
	return X(e).position === "static";
}
function pn(e, t) {
	if (!J(e) || X(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return K(e) === n && (n = n.ownerDocument.body), n;
}
function mn(e, t) {
	let n = G(e);
	if (Pt(e)) return n;
	if (!J(e)) {
		let t = Z(e);
		for (; t && !Vt(t);) {
			if (q(t) && !fn(t)) return t;
			t = Z(t);
		}
		return n;
	}
	let r = pn(e, t);
	for (; r && Nt(r) && fn(r);) r = pn(r, t);
	return r && Vt(r) && fn(r) && !Rt(r) ? n : r || zt(e) || n;
}
var hn = async function(e) {
	let t = this.getOffsetParent || mn, n = await (0, this.getDimensions)(e.floating);
	return {
		reference: dn(e.reference, await t(e.floating), e.strategy),
		floating: {
			x: 0,
			y: 0,
			width: n.width,
			height: n.height
		}
	};
};
function gn(e) {
	return X(e).direction === "rtl";
}
var _n = {
	convertOffsetParentRelativeRectToViewportRelativeRect: en,
	getDocumentElement: K,
	getClippingRect: ln,
	getOffsetParent: mn,
	getElementRects: hn,
	getClientRects: tn,
	getDimensions: un,
	getScale: Jt,
	isElement: q,
	isRTL: gn
};
function vn(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function yn(e, t, n) {
	let r = null, i, a = K(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = $e(d), h = $e(a.clientWidth - (u + f)), g = $e(a.clientHeight - (d + p)), _ = $e(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: R(0, L(1, c)) || 1
		}, y = !0;
		function b(t) {
			let n = t[0].intersectionRatio;
			if (!vn(l, e.getBoundingClientRect())) return s();
			if (n !== c) {
				if (!y) return s();
				n ? s(!1, n) : i = setTimeout(() => {
					s(!1, 1e-7);
				}, 1e3);
			}
			y = !1;
		}
		try {
			r = new IntersectionObserver(b, {
				...v,
				root: a.ownerDocument
			});
		} catch {
			r = new IntersectionObserver(b, v);
		}
		r.observe(e);
	}
	let c = G(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function bn(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = qt(e), u = i || a ? [...l ? Wt(l) : [], ...t ? Wt(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? yn(l, n, a) : null, f = -1, p = null;
	o && (p = new ResizeObserver((e) => {
		let [r] = e;
		r && r.target === l && p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
			var e;
			(e = p) == null || e.observe(t);
		})), n();
	}), l && !c && p.observe(l), t && p.observe(t));
	let m, h = c ? Q(e) : null;
	c && g();
	function g() {
		let t = Q(e);
		h && !vn(h, t) && n(), h = t, m = requestAnimationFrame(g);
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && cancelAnimationFrame(m);
	};
}
var xn = Et, Sn = Dt, Cn = Ct, wn = Ot, Tn = St, En = (e, t, n) => {
	let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
		..._n,
		...i.platform,
		_c: r
	};
	return xt(e, t, {
		...i,
		platform: a
	});
}, Dn = class {
	layers = [];
	get top() {
		return this.layers.at(-1);
	}
	push(e) {
		this.top?.suspendTrap(), this.layers.push(e), e.resumeTrap();
	}
	remove(e) {
		let t = this.layers.indexOf(e);
		if (t < 0) return;
		let n = e === this.top;
		e.suspendTrap(), this.layers.splice(t, 1), n && this.top?.resumeTrap();
	}
}, On = /* @__PURE__ */ new WeakMap();
function kn(e) {
	let t = On.get(e);
	return t || (t = new Dn(), On.set(e, t)), t;
}
// packages/components/dist/controllers/overlay/scroll-lock.js
var An = /* @__PURE__ */ new WeakMap();
function jn(e) {
	let t = e.documentElement.style, n = An.get(e) ?? {
		count: 0,
		value: t.getPropertyValue("overflow"),
		priority: t.getPropertyPriority("overflow")
	};
	return n.count++, An.set(e, n), t.setProperty("overflow", "hidden"), () => {
		--n.count > 0 || (n.value ? t.setProperty("overflow", n.value, n.priority) : t.removeProperty("overflow"), An.delete(e));
	};
}
// packages/components/dist/controllers/overlay/overlay-controller.js
var Mn = class {
	host;
	options;
	active;
	closing = !1;
	positionRequest = 0;
	trap;
	constructor(e, t) {
		this.host = e, this.options = t, this.trap = new Fe(e, () => {
			if (this.options.focusItems) return this.options.focusItems();
			let e = this.active?.panel;
			return e ? Array.from(e.querySelectorAll("button, a[href], input, select, textarea, [tabindex], [contenteditable=\"true\"]")) : [];
		}), e.addController(this);
	}
	get isOpen() {
		return this.active !== void 0;
	}
	get placement() {
		return this.options.placement ?? "bottom-start";
	}
	open() {
		if (this.active) return !1;
		let e = this.options.panel(), t = this.options.anchor();
		if (!e?.isConnected || !t?.isConnected) return !1;
		if (this.options.mode === "modal" && !(e instanceof HTMLDialogElement)) throw TypeError("Modal overlays require a native dialog element");
		let n = {
			panel: e,
			anchor: t,
			popover: e.getAttribute("popover"),
			inert: e.inert
		}, r = e.hidden;
		this.active = n, e.hidden = !1, this.options.mode === "hint" && (e.inert = !0);
		try {
			this.options.mode === "modal" && e instanceof HTMLDialogElement ? (e.showModal(), this.active.unlock = jn(e.ownerDocument), e.addEventListener("cancel", this.onNativeCancel), e.addEventListener("close", this.onNativeClose)) : typeof e.showPopover == "function" && (e.setAttribute("popover", "manual"), e.showPopover());
		} catch (t) {
			throw this.active = void 0, e.hidden = r, e.inert = n.inert, n.popover === null ? e.removeAttribute("popover") : e.setAttribute("popover", n.popover), t;
		}
		let i = e.ownerDocument;
		return kn(i).push(this), i.addEventListener("keydown", this.onKey, !0), i.addEventListener("pointerdown", this.onPointer, !0), i.addEventListener("focusin", this.onFocus, !0), this.active.cleanup = bn(t, e, this.updatePosition), this.host.requestUpdate(), this.emit("open", { anchor: t }), !0;
	}
	close(e = "api") {
		let t = this.active;
		if (!t || this.closing || kn(t.panel.ownerDocument).top !== this) return !1;
		this.closing = !0;
		try {
			return this.emit("before-close", { reason: e }, !0) ? (this.finish(e, e !== "outside-pointer" && e !== "focus-leave"), !0) : !1;
		} finally {
			this.closing = !1;
		}
	}
	hostDisconnected() {
		this.finish(void 0, !1);
	}
	suspendTrap() {
		this.trap.deactivate();
	}
	resumeTrap() {
		this.options.mode === "modal" && this.trap.activate();
	}
	finish(e, t) {
		let n = this.active;
		if (!n) return;
		this.active = void 0, this.positionRequest++;
		let { panel: r, anchor: i } = n, a = r.ownerDocument;
		n.cleanup?.(), n.unlock?.(), a.removeEventListener("keydown", this.onKey, !0), a.removeEventListener("pointerdown", this.onPointer, !0), a.removeEventListener("focusin", this.onFocus, !0), r.removeEventListener("cancel", this.onNativeCancel), r.removeEventListener("close", this.onNativeClose), this.options.mode === "modal" && r instanceof HTMLDialogElement ? r.open && r.close() : typeof r.hidePopover == "function" && r.matches(":popover-open") && r.hidePopover(), r.hidden = !0, r.inert = n.inert, n.popover === null ? r.removeAttribute("popover") : r.setAttribute("popover", n.popover), kn(a).remove(this), t && this.options.mode !== "hint" && i.isConnected && i.focus(), this.host.requestUpdate(), e && this.emit("close", { reason: e });
	}
	emit(e, t, n = !1) {
		return this.host.dispatchEvent(new CustomEvent(`war-${e}`, {
			detail: t,
			bubbles: !0,
			composed: !0,
			cancelable: n
		}));
	}
	onNativeCancel = (e) => {
		e.preventDefault(), this.options.dismissEscape !== !1 && this.close("escape");
	};
	onNativeClose = () => {
		this.active?.panel instanceof HTMLDialogElement && !this.active.panel.open && this.finish("native", !0);
	};
	onKey = (e) => {
		e.key !== "Escape" || e.defaultPrevented || this.options.dismissEscape === !1 || this.close("escape") && e.preventDefault();
	};
	onPointer = (e) => {
		(this.options.dismissPointer ?? this.options.mode === "popover") && this.isOutside(e) && this.close("outside-pointer");
	};
	onFocus = (e) => {
		this.options.dismissFocus && this.isOutside(e) && this.close("focus-leave");
	};
	isOutside(e) {
		let t = this.active, n = e.composedPath();
		return t !== void 0 && !n.includes(t.panel) && !n.includes(t.anchor);
	}
	updatePosition = () => {
		let e = this.active;
		if (!e) return;
		let t = ++this.positionRequest, n = this.options.arrow?.();
		En(e.anchor, e.panel, {
			placement: this.placement,
			strategy: "fixed",
			middleware: [
				xn(this.options.offset ?? 4),
				Cn(),
				Sn({ padding: 4 }),
				wn({
					padding: 4,
					apply: ({ availableWidth: n, availableHeight: r }) => {
						this.positionRequest === t && (e.panel.style.setProperty("--war-overlay-available-width", `${Math.max(0, n)}px`), e.panel.style.setProperty("--war-overlay-available-height", `${Math.max(0, r)}px`));
					}
				}),
				...n ? [Tn({ element: n })] : []
			]
		}).then(({ x: r, y: i, placement: a, strategy: o, middlewareData: s }) => {
			this.positionRequest === t && e === this.active && (Object.assign(e.panel.style, {
				position: o,
				left: `${r}px`,
				top: `${i}px`,
				right: "auto",
				bottom: "auto",
				margin: "0"
			}), e.panel.dataset.placement = a, n && (n.style.left = s.arrow?.x === void 0 ? "" : `${s.arrow.x}px`, n.style.top = s.arrow?.y === void 0 ? "" : `${s.arrow.y}px`));
		}).catch(() => {});
	};
}, $ = (e) => e ?? M, Nn = class e extends Ae {
	static formAssociated = !0;
	static development = !1;
	static properties = {
		variant: { reflect: !0 },
		size: { reflect: !0 },
		fullWidth: {
			type: Boolean,
			attribute: "full-width",
			reflect: !0
		},
		iconOnly: {
			type: Boolean,
			attribute: "icon-only",
			reflect: !0
		},
		loading: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		softDisabled: {
			type: Boolean,
			attribute: "soft-disabled",
			reflect: !0
		},
		label: { reflect: !0 },
		href: { reflect: !0 },
		target: { reflect: !0 },
		rel: { reflect: !0 },
		download: { reflect: !0 },
		type: { reflect: !0 },
		name: { reflect: !0 },
		value: { reflect: !0 },
		disabledByForm: { state: !0 }
	};
	static styles = [Ae.styles, s`
      :host {
        display: inline-block;
        --war-button-fill: var(--war-color-primary);
        --war-button-text: var(--war-color-on-primary);
        --war-button-stroke: var(--war-color-primary);
      }
      :host([full-width]) {
        display: block;
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-space-xs);
        min-block-size: var(--war-control-block-size);
        padding-inline: var(--war-control-padding-inline);
        border: var(--war-border-width) solid
          var(--war-button-border, var(--war-button-stroke));
        border-radius: var(--war-radius-md);
        background: var(--war-button-background, var(--war-button-fill));
        color: var(--war-button-foreground, var(--war-button-text));
        font: inherit;
        font-weight: var(--war-font-weight-semibold);
        text-decoration: none;
        cursor: pointer;
      }
      [part='start'],
      [part='end'] {
        display: contents;
      }
      :host([icon-only]) [part='base'] {
        min-inline-size: var(--war-control-block-size);
        padding-inline: var(--war-space-xs);
      }
      :host([full-width]) [part='base'] {
        inline-size: 100%;
      }
      :host([size='sm']) [part='base'] {
        font-size: var(--war-font-size-sm);
      }
      :host([size='lg']) [part='base'] {
        font-size: var(--war-font-size-lg);
        min-block-size: calc(
          var(--war-control-block-size) + var(--war-space-sm)
        );
      }
      :host([variant='secondary']) {
        --war-button-fill: var(--war-color-secondary);
        --war-button-text: var(--war-color-on-secondary);
        --war-button-stroke: var(--war-color-secondary);
      }
      :host([variant='danger']) {
        --war-button-fill: var(--war-color-danger);
        --war-button-text: var(--war-color-on-danger);
        --war-button-stroke: var(--war-color-danger);
      }
      :host([variant='tertiary']),
      :host([variant='ghost']),
      :host([variant='link']) {
        --war-button-fill: var(--war-color-surface);
        --war-button-text: var(--war-color-primary);
      }
      :host([variant='ghost']),
      :host([variant='link']) {
        --war-button-stroke: var(--war-color-surface);
      }
      :host([variant='link']) [part='base'] {
        text-decoration: underline;
      }
      [part='base'][aria-disabled='true'] {
        background-color: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='base'][aria-busy='true'] {
        cursor: progress;
      }
      [part='spinner'] {
        inline-size: var(--war-space-lg);
        block-size: var(--war-space-lg);
        border: var(--war-border-width) solid currentColor;
        border-inline-end-style: dotted;
        border-radius: var(--war-radius-lg);
        animation: spin var(--war-duration-slow) linear infinite;
      }
      @keyframes spin {
        to {
          transform: rotate(1turn);
        }
      }
    `];
	internals = typeof this.attachInternals == "function" ? this.attachInternals() : void 0;
	constructor() {
		super(), this.variant = "primary", this.size = "md", this.fullWidth = !1, this.iconOnly = !1, this.label = "", this.loading = !1, this.disabled = !1, this.softDisabled = !1, this.type = "button", this.name = "", this.value = "", this.disabledByForm = !1;
	}
	get form() {
		if (this.internals) return this.internals.form;
		let e = this.getAttribute("form"), t = e ? this.ownerDocument.getElementById(e) : this.closest("form");
		return t instanceof HTMLFormElement ? t : null;
	}
	formDisabledCallback(e) {
		this.disabledByForm = e;
	}
	click() {
		this.renderRoot.querySelector("[part=base]")?.click();
	}
	updated(t) {
		e.development && this.iconOnly && !this.label.trim() && (t.has("iconOnly") || t.has("label")) && console.warn("war-button requires a label when icon-only is set.");
	}
	get hardDisabled() {
		return this.disabled || this.disabledByForm;
	}
	get blocked() {
		return this.hardDisabled || this.softDisabled || this.loading;
	}
	handleClick = (e) => {
		if (this.blocked) {
			e.preventDefault(), e.stopImmediatePropagation();
			return;
		}
		if (!this.emit("click", { type: this.type }, { cancelable: !0 })) {
			e.preventDefault();
			return;
		}
		if (this.href !== void 0) return;
		let t = this.form;
		if (!t || (this.type === "reset" && t.reset(), this.type !== "submit")) return;
		let n = this.ownerDocument.createElement("button");
		n.hidden = !0, n.type = "submit", n.name = this.name, n.value = this.value, t.append(n);
		try {
			t.requestSubmit(n);
		} finally {
			n.remove();
		}
	};
	render() {
		let e = this.label.trim() || void 0, t = he`
      ${this.loading ? he`<span part="spinner" aria-hidden="true"></span>` : M}
      <span part="start"><slot name="start"></slot></span>
      <span part="label"><slot></slot></span>
      <span part="end"><slot name="end"></slot></span>
    `;
		return this.href === void 0 ? he`<button
      part="base"
      type="button"
      ?disabled=${this.hardDisabled}
      aria-busy=${String(this.loading)}
      aria-disabled=${String(this.blocked)}
      aria-label=${$(e)}
      @click=${this.handleClick}
    >
      ${t}
    </button>` : he`<a
        part="base"
        href=${$(this.hardDisabled ? void 0 : this.href)}
        target=${$(this.target)}
        rel=${$(this.rel ?? (this.target === "_blank" ? "noopener" : void 0))}
        download=${$(this.download)}
        role=${$(this.hardDisabled ? "link" : void 0)}
        tabindex=${$(this.hardDisabled ? -1 : void 0)}
        aria-busy=${String(this.loading)}
        aria-disabled=${String(this.blocked)}
        aria-label=${$(e)}
        @click=${this.handleClick}
        >${t}</a
      >`;
	}
};
Me("button", Nn);
// packages/components/dist/index.js
var Pn = "0.0.0";
export { Pe as FocusRestoreController, Fe as FocusTrapController, je as FormAssociatedMixin, Le as KeyboardShortcutController, Ze as LocalizeController, Mn as OverlayController, ze as RovingTabindexController, Pn as VERSION, Nn as WarButton, Ae as WarElement, Me as defineWarElement, e as labelWithinShadowRoot, Re as nextRovingIndex };
