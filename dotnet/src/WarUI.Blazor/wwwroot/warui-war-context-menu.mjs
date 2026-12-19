import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { i as r, t as i } from "./warui-features.mjs";
import { t as a } from "./warui-registration.mjs";
import { t as o } from "./warui-war-element.mjs";
import { t as s } from "./warui-war-ui-config.mjs";
import { Sn as c, q as l } from "./warui-window.mjs";
import { t as u } from "./warui-cssom-style.mjs";
import { t as d } from "./warui-scroll-lock.mjs";
import { t as f } from "./warui-localize-controller.mjs";
import { a as p, i as m, n as h, r as g, t as _ } from "./warui-dropdown-model.mjs";
// node_modules/.pnpm/@floating-ui+utils@0.2.12/node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
var v = [
	"top",
	"right",
	"bottom",
	"left"
], y = Math.min, b = Math.max, x = Math.round, S = Math.floor, C = (e) => ({
	x: e,
	y: e
}), w = {
	left: "right",
	right: "left",
	bottom: "top",
	top: "bottom"
};
function T(e, t, n) {
	return b(e, y(t, n));
}
function E(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function D(e) {
	return e.split("-")[0];
}
function O(e) {
	return e.split("-")[1];
}
function k(e) {
	return e === "x" ? "y" : "x";
}
function ee(e) {
	return e === "y" ? "height" : "width";
}
function A(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function te(e) {
	return k(A(e));
}
function ne(e, t, n) {
	n === void 0 && (n = !1);
	let r = O(e), i = te(e), a = ee(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
	return t.reference[a] > t.floating[a] && (o = ce(o)), [o, ce(o)];
}
function re(e) {
	let t = ce(e);
	return [
		j(e),
		t,
		j(t)
	];
}
function j(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
var M = ["left", "right"], N = ["right", "left"], ie = ["top", "bottom"], ae = ["bottom", "top"];
function oe(e, t, n) {
	switch (e) {
		case "top":
		case "bottom": return n ? t ? N : M : t ? M : N;
		case "left":
		case "right": return t ? ie : ae;
		default: return [];
	}
}
function se(e, t, n, r) {
	let i = O(e), a = oe(D(e), n === "start", r);
	return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(j)))), a;
}
function ce(e) {
	let t = D(e);
	return w[t] + e.slice(t.length);
}
function le(e) {
	return {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function ue(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : le(e);
}
function de(e) {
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
function fe(e, t, n) {
	let { reference: r, floating: i } = e, a = A(t), o = te(t), s = ee(o), c = D(t), l = a === "y", u = r.x + r.width / 2 - i.width / 2, d = r.y + r.height / 2 - i.height / 2, f = r[s] / 2 - i[s] / 2, p;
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
	let m = O(t);
	return m && (p[o] += f * (m === "end" ? 1 : -1) * (n && l ? -1 : 1)), p;
}
async function pe(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = E(t, e), p = ue(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = de(await i.getClippingRect({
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
	}, y = de(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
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
var me = 50, he = async (e, t, n) => {
	let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
		...o,
		detectOverflow: pe
	}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
		reference: e,
		floating: t,
		strategy: i
	}), { x: u, y: d } = fe(l, r, c), f = r, p = 0, m = {};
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
		}, x && p < me && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}) : x.rects), {x: u, y: d} = fe(l, f, c)), n = -1);
	}
	return {
		x: u,
		y: d,
		placement: f,
		strategy: i,
		middlewareData: m
	};
}, ge = (e) => ({
	name: "arrow",
	options: e,
	async fn(t) {
		let { x: n, y: r, placement: i, rects: a, platform: o, elements: s, middlewareData: c } = t, { element: l, padding: u = 0 } = E(e, t) || {};
		if (l == null) return {};
		let d = ue(u), f = {
			x: n,
			y: r
		}, p = te(i), m = ee(p), h = await o.getDimensions(l), g = p === "y", _ = g ? "top" : "left", v = g ? "bottom" : "right", b = g ? "clientHeight" : "clientWidth", x = a.reference[m] + a.reference[p] - f[p] - a.floating[m], S = f[p] - a.reference[p], C = await (o.getOffsetParent == null ? void 0 : o.getOffsetParent(l)), w = C ? C[b] : 0;
		w && await (o.isElement == null ? void 0 : o.isElement(C)) || (w = s.floating[b] || a.floating[m]);
		let D = x / 2 - S / 2, k = w / 2 - h[m] / 2 - 1, A = y(d[_], k), ne = y(d[v], k), re = w - h[m] - ne, j = w / 2 - h[m] / 2 + D, M = T(A, j, re), N = !c.arrow && O(i) != null && j !== M && a.reference[m] / 2 - (j < A ? A : ne) - h[m] / 2 < 0, ie = N ? j < A ? j - A : j - re : 0;
		return {
			[p]: f[p] + ie,
			data: {
				[p]: M,
				centerOffset: j - M - ie,
				...N && { alignmentOffset: ie }
			},
			reset: N
		};
	}
}), _e = function(e) {
	return e === void 0 && (e = {}), {
		name: "flip",
		options: e,
		async fn(t) {
			var n;
			let { placement: r, middlewareData: i, rects: a, initialPlacement: o, platform: s, elements: c } = t, { mainAxis: l = !0, crossAxis: u = !0, fallbackPlacements: d, fallbackStrategy: f = "bestFit", fallbackAxisSideDirection: p = "none", flipAlignment: m = !0, ...h } = E(e, t);
			if ((n = i.arrow) != null && n.alignmentOffset) return {};
			let g = D(r), _ = A(o), v = D(o) === o, y = await (s.isRTL == null ? void 0 : s.isRTL(c.floating)), b = d || (v || !m ? [ce(o)] : re(o)), x = p !== "none";
			!d && x && b.push(...se(o, m, p, y));
			let S = [o, ...b], C = await s.detectOverflow(t, h), w = [], T = i.flip?.overflows || [];
			if (l && w.push(C[g]), u) {
				let e = ne(r, a, y);
				w.push(C[e[0]], C[e[1]]);
			}
			if (T = [...T, {
				placement: r,
				overflows: w
			}], !w.every((e) => e <= 0)) {
				let e = (i.flip?.index || 0) + 1, t = S[e];
				if (t && (u !== "alignment" || _ === A(t) || T.every((e) => A(e.placement) !== _ || e.overflows[0] > 0))) return {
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
								let t = A(e.placement);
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
};
function ve(e, t) {
	return {
		top: e.top - t.height,
		right: e.right - t.width,
		bottom: e.bottom - t.height,
		left: e.left - t.width
	};
}
function ye(e) {
	return v.some((t) => e[t] >= 0);
}
var be = function(e) {
	return e === void 0 && (e = {}), {
		name: "hide",
		options: e,
		async fn(t) {
			let { rects: n, platform: r } = t, { strategy: i = "referenceHidden", ...a } = E(e, t);
			switch (i) {
				case "referenceHidden": {
					let e = ve(await r.detectOverflow(t, {
						...a,
						elementContext: "reference"
					}), n.reference);
					return { data: {
						referenceHiddenOffsets: e,
						referenceHidden: ye(e)
					} };
				}
				case "escaped": {
					let e = ve(await r.detectOverflow(t, {
						...a,
						altBoundary: !0
					}), n.floating);
					return { data: {
						escapedOffsets: e,
						escaped: ye(e)
					} };
				}
				default: return {};
			}
		}
	};
}, xe = /*#__PURE__*/ new Set(["left", "top"]);
async function Se(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = D(n), s = O(n), c = A(n) === "y", l = xe.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = E(t, e), { mainAxis: f, crossAxis: p, alignmentAxis: m } = typeof d == "number" ? {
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
var Ce = function(e) {
	return e === void 0 && (e = 0), {
		name: "offset",
		options: e,
		async fn(t) {
			var n;
			let { x: r, y: i, placement: a, middlewareData: o } = t, s = await Se(t, e);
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
}, we = function(e) {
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
			} }, ...l } = E(e, t), u = {
				x: n,
				y: r
			}, d = await a.detectOverflow(t, l), f = A(i), p = k(f), m = u[p], h = u[f], g = (e, t) => T(t + d[e === "y" ? "top" : "left"], t, t - d[e === "y" ? "bottom" : "right"]);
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
}, Te = function(e) {
	return e === void 0 && (e = {}), {
		options: e,
		fn(t) {
			let { x: n, y: r, placement: i, rects: a, middlewareData: o } = t, { offset: s = 0, mainAxis: c = !0, crossAxis: l = !0 } = E(e, t), u = {
				x: n,
				y: r
			}, d = A(i), f = k(d), p = u[f], m = u[d], h = E(s, t), g = typeof h == "number" ? {
				mainAxis: h,
				crossAxis: 0
			} : {
				mainAxis: h.mainAxis ?? 0,
				crossAxis: h.crossAxis ?? 0
			};
			if (c) {
				let e = f === "y" ? "height" : "width", t = a.reference[f] - a.floating[e] + g.mainAxis, n = a.reference[f] + a.reference[e] - g.mainAxis;
				p < t ? p = t : p > n && (p = n);
			}
			if (l) {
				let e = f === "y" ? "width" : "height", t = xe.has(D(i)), n = a.reference[d] - a.floating[e] + (t && o.offset?.[d] || 0) + (t ? 0 : g.crossAxis), r = a.reference[d] + a.reference[e] + (t ? 0 : o.offset?.[d] || 0) - (t ? g.crossAxis : 0);
				m < n ? m = n : m > r && (m = r);
			}
			return {
				[f]: p,
				[d]: m
			};
		}
	};
}, Ee = function(e) {
	return e === void 0 && (e = {}), {
		name: "size",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = E(e, t), c = await i.detectOverflow(t, s), l = D(n), u = O(n), d = A(n) === "y", { width: f, height: p } = r.floating, m, h;
			l === "top" || l === "bottom" ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
			let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = y(p - c[m], g), x = y(f - c[h], _), S = t.middlewareData.shift, C = !S, w = v, T = x;
			S != null && S.enabled.x && (T = _), S != null && S.enabled.y && (w = g), C && !u && (d ? T = f - 2 * b(c.left, c.right) : w = p - 2 * b(c.top, c.bottom)), await o({
				...t,
				availableWidth: T,
				availableHeight: w
			});
			let k = await i.getDimensions(a.floating);
			return f !== k.width || p !== k.height ? { reset: { rects: !0 } } : {};
		}
	};
};
// node_modules/.pnpm/@floating-ui+utils@0.2.12/node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function De() {
	return typeof window < "u";
}
function P(e) {
	return Oe(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function F(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function I(e) {
	return ((Oe(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function Oe(e) {
	return De() ? e instanceof Node || e instanceof F(e).Node : !1;
}
function L(e) {
	return De() ? e instanceof Element || e instanceof F(e).Element : !1;
}
function R(e) {
	return De() ? e instanceof HTMLElement || e instanceof F(e).HTMLElement : !1;
}
function ke(e) {
	return !De() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof F(e).ShadowRoot;
}
function Ae(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = V(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function je(e) {
	return /^(table|td|th)$/.test(P(e));
}
function Me(e) {
	try {
		if (e.matches(":popover-open")) return !0;
	} catch {}
	try {
		return e.matches(":modal");
	} catch {
		return !1;
	}
}
var Ne = /transform|translate|scale|rotate|perspective|filter/, Pe = /paint|layout|strict|content/, z = (e) => !!e && e !== "none", Fe;
function Ie(e) {
	let t = L(e) ? V(e) : e;
	return z(t.transform) || z(t.translate) || z(t.scale) || z(t.rotate) || z(t.perspective) || !Re() && (z(t.backdropFilter) || z(t.filter)) || Ne.test(t.willChange || "") || Pe.test(t.contain || "");
}
function Le(e) {
	let t = H(e);
	for (; R(t) && !B(t);) {
		if (Ie(t)) return t;
		if (Me(t)) return null;
		t = H(t);
	}
	return null;
}
function Re() {
	return Fe ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none"), Fe;
}
function B(e) {
	return /^(html|body|#document)$/.test(P(e));
}
function V(e) {
	return F(e).getComputedStyle(e);
}
function ze(e) {
	return L(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function H(e) {
	if (P(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || ke(e) && e.host || I(e);
	return ke(t) ? t.host : t;
}
function Be(e) {
	let t = H(e);
	return B(t) ? (e.ownerDocument || e).body : R(t) && Ae(t) ? t : Be(t);
}
function Ve(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = Be(e), i = r === e.ownerDocument?.body, a = F(r);
	if (i) {
		let e = He(a);
		return t.concat(a, a.visualViewport || [], Ae(r) ? r : [], e && n ? Ve(e) : []);
	}
	return t.concat(r, Ve(r, [], n));
}
function He(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
// node_modules/.pnpm/@floating-ui+dom@1.8.0/node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function Ue(e) {
	let t = V(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = R(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = x(n) !== a || x(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function We(e) {
	return L(e) ? e : e.contextElement;
}
function U(e) {
	let t = We(e);
	if (!R(t)) return C(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = Ue(t), o = (a ? x(n.width) : n.width) / r, s = (a ? x(n.height) : n.height) / i;
	return o && Number.isFinite(o) || (o = 1), s && Number.isFinite(s) || (s = 1), {
		x: o,
		y: s
	};
}
var Ge = /*#__PURE__*/ C(0);
function Ke(e) {
	let t = F(e);
	return !Re() || !t.visualViewport ? Ge : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function qe(e, t, n) {
	return t === void 0 && (t = !1), !!n && t && n === F(e);
}
function W(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = We(e), o = C(1);
	t && (r ? L(r) && (o = U(r)) : o = U(e));
	let s = qe(a, n, r) ? Ke(a) : C(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = F(a), t = L(r) ? F(r) : r, n = e, i = He(n);
		for (; i && t !== n;) {
			let e = U(i), t = i.getBoundingClientRect(), r = V(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = F(i), i = He(n);
		}
	}
	return de({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function Je(e, t) {
	let n = ze(e).scrollLeft;
	return t ? t.left + n : W(I(e)).left + n;
}
function Ye(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - Je(e, n),
		y: n.top + t.scrollTop
	};
}
function Xe(e) {
	let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = I(r), s = t ? Me(t.floating) : !1;
	if (r === o || s && a) return n;
	let c = {
		scrollLeft: 0,
		scrollTop: 0
	}, l = C(1), u = C(0), d = R(r);
	if ((d || !a) && ((P(r) !== "body" || Ae(o)) && (c = ze(r)), d)) {
		let e = W(r);
		l = U(r), u.x = e.x + r.clientLeft, u.y = e.y + r.clientTop;
	}
	let f = o && !d && !a ? Ye(o, c) : C(0);
	return {
		width: n.width * l.x,
		height: n.height * l.y,
		x: n.x * l.x - c.scrollLeft * l.x + u.x + f.x,
		y: n.y * l.y - c.scrollTop * l.y + u.y + f.y
	};
}
function Ze(e) {
	return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function Qe(e) {
	let t = ze(e), n = e.ownerDocument.body, r = b(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = b(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + Je(e), o = -t.scrollTop;
	return V(n).direction === "rtl" && (a += b(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
var $e = 25;
function et(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = F(e), a = I(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !Re() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	if (Je(a) <= 0) {
		let e = a.ownerDocument, t = e.body, n = getComputedStyle(t), r = e.compatMode === "CSS1Compat" && parseFloat(n.marginLeft) + parseFloat(n.marginRight) || 0, i = Math.abs(a.clientWidth - t.clientWidth - r), o = getComputedStyle(a).scrollbarGutter === "stable both-edges" ? i / 2 : i;
		o <= $e && (s -= o);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function tt(e, t) {
	let n = W(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = U(e);
	return {
		width: e.clientWidth * a.x,
		height: e.clientHeight * a.y,
		x: i * a.x,
		y: r * a.y
	};
}
function nt(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = et(e, n, t);
	else if (t === "document") r = Qe(I(e));
	else if (L(t)) r = tt(t, n);
	else {
		let n = Ke(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return de(r);
}
function rt(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = Ve(e, [], !1).filter((e) => L(e) && P(e) !== "body"), i = null, a = V(e).position === "fixed", o = a ? H(e) : e;
	for (; L(o) && !B(o);) {
		let e = V(o), t = Ie(o), n = i ? i.position : a ? "fixed" : "";
		!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, o = H(o);
	}
	return t.set(e, r), r;
}
function it(e) {
	let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? Me(t) ? [] : rt(t, this._c) : [].concat(n), r], o = nt(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
	for (let e = 1; e < a.length; e++) {
		let n = nt(t, a[e], i);
		s = b(n.top, s), c = y(n.right, c), l = y(n.bottom, l), u = b(n.left, u);
	}
	return {
		width: c - u,
		height: l - s,
		x: u,
		y: s
	};
}
function at(e) {
	let { width: t, height: n } = Ue(e);
	return {
		width: t,
		height: n
	};
}
function ot(e, t, n) {
	let r = R(t), i = I(t), a = n === "fixed", o = W(e, !0, a, t), s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = C(0);
	if ((r || !a) && ((P(t) !== "body" || Ae(i)) && (s = ze(t)), r)) {
		let e = W(t, !0, a, t);
		c.x = e.x + t.clientLeft, c.y = e.y + t.clientTop;
	}
	!r && i && (c.x = Je(i));
	let l = i && !r && !a ? Ye(i, s) : C(0);
	return {
		x: o.left + s.scrollLeft - c.x - l.x,
		y: o.top + s.scrollTop - c.y - l.y,
		width: o.width,
		height: o.height
	};
}
function st(e) {
	return V(e).position === "static";
}
function ct(e, t) {
	if (!R(e) || V(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return I(e) === n && (n = n.ownerDocument.body), n;
}
function lt(e, t) {
	let n = F(e);
	if (Me(e)) return n;
	if (!R(e)) {
		let t = H(e);
		for (; t && !B(t);) {
			if (L(t) && !st(t)) return t;
			t = H(t);
		}
		return n;
	}
	let r = ct(e, t);
	for (; r && je(r) && st(r);) r = ct(r, t);
	return r && B(r) && st(r) && !Ie(r) ? n : r || Le(e) || n;
}
var ut = async function(e) {
	let t = this.getOffsetParent || lt, n = await (0, this.getDimensions)(e.floating);
	return {
		reference: ot(e.reference, await t(e.floating), e.strategy),
		floating: {
			x: 0,
			y: 0,
			width: n.width,
			height: n.height
		}
	};
};
function dt(e) {
	return V(e).direction === "rtl";
}
var ft = {
	convertOffsetParentRelativeRectToViewportRelativeRect: Xe,
	getDocumentElement: I,
	getClippingRect: it,
	getOffsetParent: lt,
	getElementRects: ut,
	getClientRects: Ze,
	getDimensions: at,
	getScale: U,
	isElement: L,
	isRTL: dt
};
function pt(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function mt(e, t, n) {
	let r = null, i, a = I(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = S(d), h = S(a.clientWidth - (u + f)), g = S(a.clientHeight - (d + p)), _ = S(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: b(0, y(1, c)) || 1
		}, x = !0;
		function C(t) {
			let n = t[0].intersectionRatio;
			if (!pt(l, e.getBoundingClientRect())) return s();
			if (n !== c) {
				if (!x) return s();
				n ? s(!1, n) : i = setTimeout(() => {
					s(!1, 1e-7);
				}, 1e3);
			}
			x = !1;
		}
		try {
			r = new IntersectionObserver(C, {
				...v,
				root: a.ownerDocument
			});
		} catch {
			r = new IntersectionObserver(C, v);
		}
		r.observe(e);
	}
	let c = F(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function ht(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = We(e), u = i || a ? [...l ? Ve(l) : [], ...t ? Ve(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? mt(l, n, a) : null, f = -1, p = null;
	o && (p = new ResizeObserver((e) => {
		let [r] = e;
		r && r.target === l && p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
			var e;
			(e = p) == null || e.observe(t);
		})), n();
	}), l && !c && p.observe(l), t && p.observe(t));
	let m, h = c ? W(e) : null;
	c && g();
	function g() {
		let t = W(e);
		h && !pt(h, t) && n(), h = t, m = requestAnimationFrame(g);
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && cancelAnimationFrame(m);
	};
}
var gt = pe, _t = Ce, vt = we, yt = _e, bt = Ee, xt = be, St = ge, Ct = Te, wt = (e, t, n) => {
	let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
		...ft,
		...i.platform,
		_c: r
	};
	return he(e, t, {
		...i,
		platform: a
	});
}, Tt = class {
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
}, Et = /* @__PURE__ */ new WeakMap();
function G(e) {
	let t = Et.get(e);
	return t || (t = new Tt(), Et.set(e, t)), t;
}
var K = {
	fromAttribute: (e) => e !== "false",
	toAttribute: (e) => e ? null : "false"
}, q = /* @__PURE__ */ new Map(), Dt = /* @__PURE__ */ new Map(), Ot = /* @__PURE__ */ new Map(), kt = {
	instances: 0,
	counter: 0
};
// packages/components/dist/components/popover/popover-adapters.js
function At(e, t) {
	return {
		toModel: e,
		fromModel: t
	};
}
var J = (e) => typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" ? String(e) : "", jt = {
	model: {
		toModel: (e) => ({
			heading: J(e?.heading),
			content: J(e?.content),
			items: [...e?.items ?? []]
		}),
		fromModel: (e) => ({
			...e,
			items: [...e.items]
		})
	},
	flat: {
		toModel: (e) => ({
			heading: J(e?.[0]?.name),
			content: J(e?.[0]?.note),
			items: (e ?? []).slice(1).map((e) => ({
				id: J(e.id),
				label: J(e.name)
			}))
		}),
		fromModel: (e) => [{
			id: "head",
			name: e.heading,
			note: e.content
		}, ...e.items.map((e) => ({
			id: e.id,
			name: e.label
		}))]
	},
	api: {
		toModel: (e) => ({
			heading: J(e?.data?.title),
			content: J(e?.data?.body),
			items: (e?.data?.links ?? []).map((e) => ({
				id: e.key,
				label: e.text
			}))
		}),
		fromModel: (e) => ({ data: {
			title: e.heading,
			body: e.content,
			links: e.items.map((e) => ({
				key: e.id,
				text: e.label
			}))
		} })
	},
	nested: {
		toModel: (e) => ({
			heading: J(e?.title),
			content: "",
			items: Object.entries(e?.sections ?? {}).map(([e, t]) => ({
				id: e,
				label: J(t)
			}))
		}),
		fromModel: (e) => ({
			title: e.heading,
			sections: Object.fromEntries(e.items.map((e) => [e.id, e.label]))
		})
	}
};
// packages/components/dist/components/popover/popover-adapter-resolve.js
function Mt(e) {
	return typeof e.dataAdapter == "string" ? jt[e.dataAdapter] : e.dataAdapter || void 0;
}
// packages/components/dist/components/popover/popover-panel-styles.js
var Nt = e`
  :host {
    display: inline-block;
  }
  :host([hidden]) {
    display: none;
  }
  [part='panel'] {
    --_bg: var(--war-popover-background, var(--war-color-surface));
    --_fg: var(--war-popover-color, var(--war-color-on-surface));
    --_border: var(--war-popover-border-color, var(--war-color-border));
    --_pad: var(--war-popover-padding, var(--war-space-sm));
    position: fixed;
    inset: auto;
    margin: 0;
    z-index: var(--war-popover-z-index, var(--war-z-tooltip, 1000));
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    inline-size: var(--war-popover-width, max-content);
    max-inline-size: min(
      var(--war-popover-max-width, 22rem),
      calc(100vw - 1rem)
    );
    max-block-size: var(--war-popover-max-height, calc(100vh - 1rem));
    overflow: visible;
    padding: 0;
    background: var(--_bg);
    color: var(--_fg);
    border: var(--war-popover-border-width, 1px) solid var(--_border);
    border-radius: var(--war-popover-radius, var(--war-radius-md));
    box-shadow: var(
      --war-popover-shadow,
      0 0.25rem 1rem color-mix(in srgb, CanvasText 18%, transparent)
    );
    font-family: var(--war-popover-font-family, var(--war-font-family));
    font-size: calc(
      var(--war-popover-font-size, var(--war-font-size-md, 1rem)) *
        var(--war-popover-font-scale, 1)
    );
    text-align: start;
    opacity: 1;
    transition:
      opacity var(--_duration, 150ms) ease,
      transform var(--_duration, 150ms) ease;
  }
  [part='panel'][hidden] {
    display: none;
  }
  [part='panel'][data-state='opening'],
  [part='panel'][data-state='closing'] {
    opacity: 0;
  }
  [data-transition='scale']:is([data-state='opening'], [data-state='closing']) {
    transform: scale(0.9);
  }
  [data-transition='slide']:is([data-state='opening'], [data-state='closing']) {
    transform: translateY(0.5rem);
  }
  [data-transition='none'] {
    transition: none;
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([motion='full'])) [part='panel'] {
      transition: none;
      transform: none;
    }
  }
  :host([motion='reduce']) [part='panel'] {
    transition: none;
    transform: none;
  }

  [part='header'],
  [part='footer'],
  [part='body'] {
    padding: var(--_pad);
  }
  [part='header'] {
    display: flex;
    align-items: center;
    gap: var(--war-space-xs);
    font-weight: var(--war-font-weight-semibold, 600);
    border-block-end: 1px solid var(--_border);
  }
  [part='header'][data-movable] {
    cursor: move;
    touch-action: none;
  }
  [part='heading'] {
    flex: 1;
  }
  [part='body'] {
    overflow: auto;
    min-block-size: 0;
    scrollbar-width: var(--war-popover-scrollbar-width, auto);
    scrollbar-color: var(--war-popover-scrollbar-color, auto);
    line-height: var(--war-popover-line-height, var(--war-line-height-normal));
  }
  [data-fade] [part='body'] {
    mask-image: linear-gradient(
      to bottom,
      transparent,
      CanvasText 1rem,
      CanvasText calc(100% - 1rem),
      transparent
    );
  }
  [part='footer'] {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--war-space-xs);
    border-block-start: 1px solid var(--_border);
  }
  [part~='empty-region'] {
    display: none;
  }
`, Pt = e`
  button {
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid var(--_border);
    border-radius: var(--war-radius-sm);
    padding: var(--war-space-2xs, 0.125rem) var(--war-space-sm);
    min-block-size: var(--war-popover-target-size, 1.75rem);
    min-inline-size: var(--war-popover-target-size, 1.75rem);
    cursor: pointer;
  }
  button:disabled {
    cursor: default;
    color: var(--war-color-on-disabled);
  }
  [data-severity-action='primary'] {
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  [data-severity-action='danger'] {
    border-color: var(--war-color-danger);
    color: var(--war-color-danger);
  }
  [role='menu'],
  [role='listbox'] {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  [part='item'] {
    display: block;
    inline-size: 100%;
    text-align: start;
    border: 0;
  }
  [part='item'][aria-selected='true'],
  [part='item']:hover:not(:disabled) {
    background: var(--war-color-surface-subtle);
  }
  [part='avatar'] {
    inline-size: 2rem;
    block-size: 2rem;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--war-color-surface-subtle);
    overflow: hidden;
  }
  [part='avatar'] img {
    inline-size: 100%;
  }
  [part='badge'] {
    border-radius: 99px;
    padding-inline: var(--war-space-xs);
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
    font-size: var(--war-font-size-xs);
  }
  [part='media'] {
    display: block;
    max-inline-size: 100%;
  }
  [part='error'] {
    color: var(--war-color-danger);
  }

  [part='arrow'] {
    position: absolute;
    inline-size: var(--_arrow, 0.6rem);
    block-size: var(--_arrow, 0.6rem);
    background: var(--_bg);
    border: var(--war-popover-border-width, 1px) solid var(--_border);
    transform: rotate(45deg);
    clip-path: polygon(0 0, 100% 0, 0 100%);
    pointer-events: none;
  }
  [data-placement^='top'] [part='arrow'] {
    bottom: calc(var(--_arrow, 0.6rem) / -2);
    transform: rotate(225deg);
  }
  [data-placement^='bottom'] [part='arrow'] {
    top: calc(var(--_arrow, 0.6rem) / -2);
  }
  [data-placement^='left'] [part='arrow'] {
    right: calc(var(--_arrow, 0.6rem) / -2);
    transform: rotate(135deg);
  }
  [data-placement^='right'] [part='arrow'] {
    left: calc(var(--_arrow, 0.6rem) / -2);
    transform: rotate(315deg);
  }
  [data-arrow-style='round'] [part='arrow'] {
    border-start-start-radius: 40%;
  }
  [data-arrow-style='bar'] [part='arrow'] {
    clip-path: none;
    block-size: 0.25rem;
    background: var(--war-color-primary);
    border: 0;
    transform: none;
  }
  [data-arrow-style='dot'] [part='arrow'] {
    clip-path: none;
    border-radius: 50%;
    background: var(--war-color-primary);
  }

`, Ft = e`
  [data-elevation='flat'] {
    box-shadow: none;
  }
  [data-elevation='raised'] {
    box-shadow: 0 0.75rem 2rem color-mix(in srgb, CanvasText 28%, transparent);
  }
  [data-elevation='outline'] {
    box-shadow: none;
    border-width: 2px;
  }
  [data-severity='info'] {
    --_border: var(--war-color-info);
  }
  [data-severity='success'] {
    --_border: var(--war-color-success);
  }
  [data-severity='warning'] {
    --_border: var(--war-color-warning);
  }
  [data-severity='danger'] {
    --_border: var(--war-color-danger);
  }
  [data-severity] {
    border-inline-start-width: 0.3rem;
  }
  [data-tone='inverted'],
  [data-variant='tooltip'] {
    --_bg: var(--war-popover-background, var(--war-color-on-surface));
    --_fg: var(--war-popover-color, var(--war-color-surface));
  }
  [data-variant='tooltip'] {
    --_pad: var(--war-space-2xs) var(--war-space-xs);
    max-inline-size: 16rem;
    font-size: var(--war-font-size-sm);
  }
  [data-variant='hovercard'] {
    --war-popover-width: 18rem;
  }
  [data-variant='menu'] {
    --_pad: var(--war-space-2xs);
    min-inline-size: 10rem;
  }
  [data-size='sm'] {
    max-inline-size: 14rem;
  }
  [data-size='lg'] {
    --war-popover-width: 32rem;
    max-inline-size: min(32rem, calc(100vw - 1rem));
  }
  [data-density='compact'] {
    --_pad: var(--war-space-2xs, 0.25rem);
    font-size: var(--war-font-size-sm);
  }
  [data-density='spacious'] {
    --_pad: var(--war-space-md);
  }
  [data-shape='square'] {
    border-radius: 0;
  }
  [data-shape='pill'] {
    border-radius: 2rem;
  }
  [data-shape='bubble'] {
    border-radius: 1.25rem 1.25rem 1.25rem 0.125rem;
  }
  [data-shape='ticket'] {
    border-style: dashed;
  }
  :host([theme='high-contrast']) [part='panel'] {
    --_bg: Canvas;
    --_fg: CanvasText;
    --_border: CanvasText;
    border-width: 2px;
    box-shadow: none;
  }
  :host([theme='high-contrast']) :focus-visible {
    outline: 3px solid Highlight;
  }
  :host([theme='dark']) [part='panel'] {
    color-scheme: dark;
  }
  @media (forced-colors: active) {
    [part='panel'],
    button {
      border-color: CanvasText;
    }
    [part='item'][aria-selected='true'] {
      outline: 2px solid Highlight;
    }
  }
  [data-presentation='sheet'] {
    inset: auto 0 0 0 !important;
    inline-size: 100%;
    max-inline-size: 100%;
    max-block-size: 70vh;
    border-radius: var(--war-radius-lg) var(--war-radius-lg) 0 0;
  }
  [data-presentation='sheet'] [part='arrow'] {
    display: none;
  }
  [data-writing='vertical'] [part='body'] {
    writing-mode: vertical-rl;
    max-block-size: 12rem;
  }
  [part='backdrop'] {
    position: fixed;
    inset: 0;
    z-index: calc(var(--war-popover-z-index, var(--war-z-tooltip, 1000)) - 1);
    background: var(
      --war-popover-backdrop,
      color-mix(in srgb, CanvasText 35%, transparent)
    );
  }
  [part='spotlight'] {
    position: fixed;
    z-index: calc(var(--war-popover-z-index, var(--war-z-tooltip, 1000)) - 1);
    border-radius: var(--war-radius-sm);
    pointer-events: none;
    box-shadow: 0 0 0 100vmax color-mix(in srgb, CanvasText 45%, transparent);
  }
  [part='live'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media print {
    :host([print-mode='note']) [part='panel'] {
      display: flex !important;
      position: static !important;
      box-shadow: none;
      transition: none;
    }
    :host([print-mode='hidden']) [part='panel'] {
      display: none !important;
    }
  }
  :host([inline]) [part='panel'] {
    position: static;
    opacity: 1;
  }
`, It = e`${Nt}${Pt}${Ft}`;
// packages/components/dist/components/popover/popover-format.js
function Lt(e, t = {}) {
	let n = new Intl.Locale(e || "en");
	n = new Intl.Locale(n.toString(), {
		...t.numberingSystem ? { numberingSystem: t.numberingSystem } : {},
		...t.calendar ? { calendar: t.calendar } : {}
	});
	let r = n.toString(), i = (e, t) => new Intl.NumberFormat(r, t).format(e);
	return {
		locale: r,
		number: i,
		currency: (e, t) => i(e, {
			style: "currency",
			currency: t
		}),
		unit: (e, t) => i(e, {
			style: "unit",
			unit: t
		}),
		date: (e, n) => new Intl.DateTimeFormat(r, {
			dateStyle: "long",
			...t.timeZone ? { timeZone: t.timeZone } : {},
			...n
		}).format(e),
		plural: (e, t) => (t[new Intl.PluralRules(r).select(e)] ?? t.other ?? "#").split("#").join(i(e)),
		sort: (e) => [...e].sort(new Intl.Collator(r).compare),
		list: (e) => new Intl.ListFormat(r).format(e)
	};
}
var Rt = {
	a: "á",
	e: "é",
	i: "í",
	o: "ó",
	u: "ú",
	c: "ç",
	n: "ñ",
	y: "ý"
};
function zt(e) {
	return `⟦${e.replace(/[aeioucny]/g, (e) => Rt[e] ?? e)}${"~".repeat(Math.ceil(e.length / 3))}⟧`;
}
function Bt(e, t) {
	let n = t.createElement("template");
	n.innerHTML = e;
	let r = n.content;
	r.querySelectorAll("script,style,iframe,object,embed,link,meta,base,form").forEach((e) => e.remove());
	for (let e of r.querySelectorAll("*")) for (let { name: t, value: n } of [...e.attributes]) (t.startsWith("on") || t === "srcdoc" || /^(javascript|vbscript|data:text)/i.test(n.replace(/[\u0000- ]/g, ""))) && e.removeAttribute(t);
	return r;
}
// packages/components/dist/components/popover/popover-host.js
function Y(e) {
	return e;
}
// packages/components/dist/components/popover/popover-base-locale-properties.js
var Vt = class extends o {
	static properties = {
		numberingSystem: { attribute: "numbering-system" },
		calendar: {},
		timeZone: { attribute: "time-zone" },
		messages: { attribute: !1 },
		pseudoLocale: {
			type: Boolean,
			attribute: "pseudo-locale"
		},
		writingMode: { attribute: "writing-mode" },
		testId: { attribute: "test-id" },
		brand: {},
		accentPalette: { attribute: "accent-palette" },
		dataAdapter: { attribute: "data-adapter" },
		rawData: { attribute: !1 },
		maxItems: {
			type: Number,
			attribute: "max-items"
		},
		lazyParts: {
			converter: { fromAttribute: (e) => e !== "false" },
			attribute: "lazy-parts"
		},
		boundary: {},
		safeArea: {
			type: Boolean,
			attribute: "safe-area"
		},
		safeAreaPadding: {
			type: Number,
			attribute: "safe-area-padding"
		},
		clock: { attribute: !1 },
		busyContent: { state: !0 },
		present: { state: !0 },
		phase: { state: !0 }
	};
	constructor() {
		super(), Object.assign(this, {
			numberingSystem: "",
			calendar: "",
			timeZone: "",
			pseudoLocale: !1,
			writingMode: "horizontal",
			testId: "",
			brand: "",
			accentPalette: "",
			dataAdapter: "",
			maxItems: 0,
			lazyParts: !0,
			boundary: null,
			safeArea: !1,
			safeAreaPadding: 0,
			present: !1,
			phase: "closed"
		});
	}
}, Ht = class extends Vt {
	static properties = {
		variant: { reflect: !0 },
		autoClose: {
			type: Number,
			attribute: "auto-close"
		},
		steps: { attribute: !1 },
		stepIndex: {
			type: Number,
			attribute: "step-index"
		},
		picker: {},
		value: {},
		validationMessages: { attribute: !1 },
		name: { reflect: !0 },
		elevation: {},
		severity: {},
		icon: {},
		avatar: {},
		badge: {},
		tone: {},
		fadeEdges: {
			type: Boolean,
			attribute: "fade-edges"
		},
		shape: {},
		motion: { reflect: !0 },
		theme: { reflect: !0 },
		printMode: {
			reflect: !0,
			attribute: "print-mode"
		},
		inline: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		description: {}
	};
	constructor() {
		super(), Object.assign(this, {
			variant: "default",
			autoClose: 0,
			stepIndex: 0,
			picker: "none",
			value: "",
			name: "",
			elevation: "default",
			severity: "none",
			icon: "",
			avatar: "",
			badge: "",
			tone: "default",
			fadeEdges: !1,
			shape: "rounded",
			motion: "auto",
			theme: "auto",
			printMode: "default",
			inline: !1,
			label: "",
			description: ""
		});
	}
}, Ut = class extends Ht {
	static properties = {
		pattern: {},
		items: { attribute: !1 },
		actions: { attribute: !1 },
		media: {},
		mediaAlt: { attribute: "media-alt" },
		size: { reflect: !0 },
		density: { reflect: !0 },
		closable: { type: Boolean },
		closeOnOutside: {
			converter: K,
			attribute: "close-on-outside"
		},
		closeOnEscape: {
			converter: K,
			attribute: "close-on-escape"
		},
		autoFocus: {
			type: Boolean,
			attribute: "auto-focus"
		},
		returnFocus: {
			converter: K,
			attribute: "return-focus"
		},
		modal: {
			type: Boolean,
			reflect: !0
		},
		trapFocus: {
			type: Boolean,
			attribute: "trap-focus"
		},
		tabInto: {
			type: Boolean,
			attribute: "tab-into"
		},
		keymap: { attribute: !1 },
		hoverBridge: {
			converter: K,
			attribute: "hover-bridge"
		},
		guard: { attribute: !1 },
		swipeToClose: {
			type: Boolean,
			attribute: "swipe-to-close"
		},
		lockScroll: {
			type: Boolean,
			attribute: "lock-scroll"
		},
		backdrop: { type: Boolean },
		spotlight: { type: Boolean },
		announce: {}
	};
	constructor() {
		super(), Object.assign(this, {
			pattern: "none",
			media: "",
			mediaAlt: "",
			size: "md",
			closable: !1,
			closeOnOutside: !0,
			closeOnEscape: !0,
			autoFocus: !1,
			returnFocus: !0,
			modal: !1,
			trapFocus: !1,
			tabInto: !1,
			hoverBridge: !0,
			swipeToClose: !1,
			lockScroll: !1,
			backdrop: !1,
			spotlight: !1,
			announce: "off"
		});
	}
}, Wt = class extends Ut {
	static properties = {
		matchWidth: {
			type: Boolean,
			attribute: "match-width"
		},
		maxHeight: {
			type: Number,
			attribute: "max-height"
		},
		maxWidth: {
			type: Number,
			attribute: "max-width"
		},
		closeOnScroll: {
			type: Boolean,
			attribute: "close-on-scroll"
		},
		followScroll: {
			converter: K,
			attribute: "follow-scroll"
		},
		hideWhenDetached: {
			type: Boolean,
			attribute: "hide-when-detached"
		},
		zIndex: {
			type: Number,
			attribute: "z-index"
		},
		group: {},
		skipDelay: {
			type: Number,
			attribute: "skip-delay"
		},
		movable: { type: Boolean },
		dock: {},
		sheetBelow: {
			type: Number,
			attribute: "sheet-below"
		},
		heading: {},
		content: {},
		contentHtml: { attribute: !1 },
		template: { attribute: !1 },
		data: { attribute: !1 },
		loadContent: { attribute: !1 },
		cache: { converter: K },
		loading: { type: Boolean },
		error: {}
	};
	constructor() {
		super(), Object.assign(this, {
			matchWidth: !1,
			maxHeight: 0,
			maxWidth: 0,
			closeOnScroll: !1,
			followScroll: !0,
			hideWhenDetached: !1,
			zIndex: 0,
			group: "",
			skipDelay: 300,
			movable: !1,
			dock: "none",
			sheetBelow: 0,
			heading: "",
			content: "",
			contentHtml: "",
			cache: !0,
			loading: !1,
			error: ""
		});
	}
}, Gt = class extends Wt {
	static properties = {
		open: {
			type: Boolean,
			reflect: !0
		},
		defaultOpen: {
			type: Boolean,
			attribute: "default-open"
		},
		controlled: { type: Boolean },
		disabled: {
			type: Boolean,
			reflect: !0
		},
		trigger: {},
		openDelay: {
			type: Number,
			attribute: "open-delay"
		},
		closeDelay: {
			type: Number,
			attribute: "close-delay"
		},
		pressDelay: {
			type: Number,
			attribute: "press-delay"
		},
		anchor: {},
		anchorPoint: { attribute: !1 },
		anchorRect: { attribute: !1 },
		canOpen: { attribute: !1 },
		openOnLoad: {
			type: Boolean,
			attribute: "open-on-load"
		},
		persistKey: { attribute: "persist-key" },
		persistDays: {
			type: Number,
			attribute: "persist-days"
		},
		transition: { reflect: !0 },
		duration: { type: Number },
		placement: { reflect: !0 },
		offset: { type: Number },
		alignOffset: {
			type: Number,
			attribute: "align-offset"
		},
		flip: { converter: K },
		shift: { converter: K },
		collisionPadding: {
			type: Number,
			attribute: "collision-padding"
		},
		arrow: { type: Boolean },
		arrowSize: {
			type: Number,
			attribute: "arrow-size"
		},
		arrowStyle: { attribute: "arrow-style" }
	};
	constructor() {
		super(), Object.assign(this, {
			open: !1,
			defaultOpen: !1,
			controlled: !1,
			disabled: !1,
			trigger: "click",
			openDelay: 200,
			closeDelay: 200,
			pressDelay: 500,
			openOnLoad: !1,
			persistKey: "",
			persistDays: 0,
			transition: "fade",
			duration: 150,
			placement: "bottom",
			offset: 8,
			alignOffset: 0,
			flip: !0,
			shift: !0,
			collisionPadding: 8,
			arrow: !1,
			arrowSize: 10,
			arrowStyle: "point"
		});
	}
}, Kt = class extends Gt {
	eventLog = [];
	localize = new f(this);
	uid = `war-popover-${++kt.counter}`;
	anchorElement = null;
	anchorCleanup = [];
	openCleanup = [];
	unsubscribeConfig;
	frame = 0;
	frames = 0;
	openTimer;
	closeTimer;
	phaseTimer;
	autoTimer;
	reason = "api";
	pinned = !1;
	openedAt = 0;
	abort;
	loaded = !1;
	bound = !1;
	pendingBlur = !1;
	restoring = !1;
	placedAt = "";
	positionMs = 0;
	renders = 0;
	lastSummary = "";
	selectionRect;
	stats = {
		opens: 0,
		closes: 0,
		openMs: 0,
		reasons: {}
	};
	layer = {
		suspendTrap: () => {},
		resumeTrap: () => {}
	};
}, qt = class extends Kt {
	text(e, t) {
		let n = Y(this), r = this.messages?.[e] ?? s.get().i18n?.[e];
		r === void 0 && (r = n.localize.message(e, t));
		for (let [e, n] of Object.entries(t ?? {})) r = r.split(`{${e}}`).join(String(n));
		return this.pseudoLocale ? zt(r) : r;
	}
	get format() {
		return Lt(Y(this).localize.locale, {
			numberingSystem: this.numberingSystem,
			calendar: this.calendar,
			timeZone: this.timeZone
		});
	}
	now() {
		return this.clock ? this.clock() : Date.now();
	}
	record(e, t) {
		this.eventLog.push({
			type: e,
			detail: t,
			at: this.now()
		}), this.eventLog.length > 50 && this.eventLog.shift();
	}
	fire(e, t, n = !1) {
		return this.record(`war-${e}`, t), this.emit(e, t, { cancelable: n });
	}
}, Jt = class extends qt {
	destroy() {
		this.remove();
	}
	clearTimers() {
		let e = Y(this);
		clearTimeout(e.openTimer), clearTimeout(e.closeTimer), clearTimeout(e.phaseTimer), clearTimeout(e.autoTimer);
	}
	async show(e = "api") {
		let t = Y(this);
		if (clearTimeout(t.closeTimer), this.open) return !0;
		if (this.disabled || t.anchorDisabled()) return t.fire("blocked", { reason: "disabled" }), !1;
		if (!t.fire("before-open", {
			open: !0,
			reason: e
		}, !0)) return t.fire("blocked", { reason: "cancelled" }), !1;
		if (this.canOpen) {
			let e = !1;
			try {
				e = await this.canOpen();
			} catch {
				e = !1;
			}
			if (!e) return t.fire("blocked", { reason: "rule" }), !1;
		}
		return this.request(!0, e), await this.settled(), this.open;
	}
	async hide(e = "api") {
		let t = Y(this);
		return clearTimeout(t.openTimer), this.open ? !t.fire("before-close", {
			open: !1,
			reason: e
		}, !0) || this.guard && !await this.guard(e) ? !1 : (this.request(!1, e), await this.settled(), !this.open) : !0;
	}
	toggle(e = "api") {
		return this.open ? this.hide(e) : this.show(e);
	}
	request(e, t) {
		let n = Y(this);
		n.reason = t, this.controlled || (this.open = e), n.fire("open-change", {
			open: e,
			reason: t
		});
	}
	async settled() {
		await this.updateComplete, this.effectiveDuration() > 0 && await new Promise((e) => setTimeout(e, this.effectiveDuration() + 20));
	}
	effectiveDuration() {
		return this.transition === "none" || this.motion === "reduce" || this.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches && this.motion !== "full" ? 0 : Math.max(0, this.duration);
	}
	dismissedBefore() {
		let e = Y(this);
		if (!this.persistKey) return !1;
		try {
			let t = Number(localStorage.getItem(`war-popover:${this.persistKey}`) ?? NaN);
			return Number.isNaN(t) ? !1 : !this.persistDays || e.now() - t < this.persistDays * 864e5;
		} catch {
			return !1;
		}
	}
	resetPersistence() {
		try {
			localStorage.removeItem(`war-popover:${this.persistKey}`);
		} catch {}
	}
}, Yt = class extends Jt {
	get panel() {
		return this.renderRoot.querySelector("[part=\"panel\"]");
	}
	resolveAnchor() {
		let e = this.steps?.[this.stepIndex]?.anchor ?? this.anchor;
		return e instanceof Element ? e : e && e !== "selection" ? this.getRootNode().querySelector(e) ?? this.ownerDocument.querySelector(e) : this.querySelector(":scope > [slot=\"trigger\"]");
	}
	anchorDisabled() {
		return !!Y(this).anchorElement?.matches(":disabled, [aria-disabled=\"true\"]");
	}
	unbindAnchor() {
		let e = Y(this);
		for (let t of e.anchorCleanup.splice(0)) t();
		e.anchorElement = null;
	}
	listen(e, t, n, r, i = !1) {
		t.addEventListener(n, r, i), e.push(() => t.removeEventListener(n, r, i));
	}
	has(e) {
		return this.trigger.split(/[\s|]+/).includes(e);
	}
	later(e, t) {
		let n = Y(this);
		if (clearTimeout(n.openTimer), clearTimeout(n.closeTimer), e) {
			let e = this.group && Date.now() - (Ot.get(this.group) ?? 0) < this.skipDelay ? 0 : this.openDelay;
			e <= 0 ? this.show(t) : n.openTimer = setTimeout(() => void this.show(t), e);
		} else n.pinned || (n.closeTimer = setTimeout(() => void this.hide(t), this.closeDelay));
	}
}, Xt = class extends Yt {
	bindAnchor() {
		let e = Y(this);
		e.unbindAnchor();
		let t = e.anchorCleanup;
		if (this.anchor === "selection") {
			this.bindSelection(t);
			return;
		}
		let n = e.resolveAnchor();
		if (e.anchorElement = n, !n) return;
		this.variant !== "tooltip" && !e.has("manual") && n.setAttribute("aria-haspopup", this.pattern === "none" ? "dialog" : this.pattern);
		let r = {
			touch: !1,
			pointer: !1,
			pressed: !1
		};
		this.bindPressTrigger(t, n, r), this.bindClickTrigger(t, n, r), this.bindKeyTrigger(t, n), this.bindHoverTrigger(t, n), this.bindFocusTrigger(t, n, r);
	}
	bindPressTrigger(e, t, n) {
		let r = Y(this), i, a = {
			x: 0,
			y: 0
		};
		r.listen(e, t, "pointerdown", (e) => {
			n.touch = e.pointerType === "touch", n.pointer = !0, n.pressed = !1, a = {
				x: e.clientX,
				y: e.clientY
			}, r.has("longpress") && (i = setTimeout(() => {
				n.pressed = !0, navigator.vibrate?.(10), this.show("longpress");
			}, this.pressDelay));
		});
		let o = () => clearTimeout(i);
		r.listen(e, t, "pointermove", (e) => {
			Math.hypot(e.clientX - a.x, e.clientY - a.y) > 10 && o();
		}), r.listen(e, t, "pointerup", () => {
			o(), setTimeout(() => n.pointer = !1);
		}), r.listen(e, t, "pointercancel", o), e.push(o);
	}
	bindClickTrigger(e, t, n) {
		let r = Y(this);
		r.listen(e, t, "click", (e) => {
			if (n.pointer = !1, n.pressed) {
				n.pressed = !1;
				return;
			}
			let t = r.has("hover") && n.touch;
			(r.has("click") || t) && (e.preventDefault(), clearTimeout(r.openTimer), this.open && r.has("hover") && r.has("click") && !r.pinned ? r.pinned = !0 : this.open ? this.hide("click") : (r.pinned = r.has("click"), this.show("click")));
		});
	}
	bindKeyTrigger(e, t) {
		let n = Y(this);
		n.listen(e, t, "keydown", (e) => {
			if (!t.matches("button, a[href], input, select, summary") && n.has("click") && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), this.toggle("keyboard")), (n.has("contextmenu") || n.has("longpress")) && (e.key === "ContextMenu" || e.shiftKey && e.key === "F10") && (e.preventDefault(), this.show("keyboard")), e.key === "Tab" && !e.shiftKey && this.tabInto && this.open) {
				let t = n.focusables()[0];
				t && (e.preventDefault(), t.focus());
			}
		}), n.listen(e, t, "contextmenu", (e) => {
			n.has("contextmenu") && (e.preventDefault(), this.show("contextmenu"));
		});
	}
	bindHoverTrigger(e, t) {
		let n = Y(this);
		n.listen(e, t, "pointerenter", (e) => {
			n.has("hover") && e.pointerType !== "touch" && n.later(!0, "hover");
		}), n.listen(e, t, "pointerleave", (e) => {
			n.has("hover") && e.pointerType !== "touch" && n.later(!1, "hover");
		});
	}
	bindFocusTrigger(e, t, n) {
		let r = Y(this);
		r.listen(e, t, "focusin", () => {
			r.has("focus") && !r.restoring && (n.pointer && r.has("click") || this.show("focus"));
		}), r.listen(e, t, "focusout", (e) => {
			r.has("focus") && !r.pinned && (this.containsNode(e.relatedTarget) || this.hide("blur"));
		});
	}
	bindSelection(e) {
		let t = Y(this), n = this.ownerDocument, r;
		t.listen(e, n, "selectionchange", () => {
			clearTimeout(r), r = setTimeout(() => {
				let e = n.getSelection(), r = this.parentElement;
				e && !e.isCollapsed && r?.contains(e.anchorNode) ? (t.selectionRect = e.getRangeAt(0).getBoundingClientRect(), this.open ? t.reposition() : this.show("selection")) : this.open && !this.containsNode(n.activeElement) && this.hide("blur");
			}, 100);
		}), e.push(() => clearTimeout(r));
	}
	containsNode(e) {
		return e ? this.contains(e) || !!this.shadowRoot?.contains(e) : !1;
	}
	reference() {
		let e = Y(this), t = this.anchor === "selection" ? e.selectionRect : this.anchorRect ?? (this.anchorPoint && {
			...this.anchorPoint,
			width: 0,
			height: 0
		});
		if (t) {
			let { x: e, y: n, width: r, height: i } = t;
			return { getBoundingClientRect: () => new DOMRect(e, n, r, i) };
		}
		return e.anchorElement ?? e.resolveAnchor() ?? this;
	}
}, Zt = class extends Xt {
	effectiveDensity() {
		let e = this.density ?? s.get().density;
		return e === "compact" || e === "spacious" ? e : "comfortable";
	}
	boundaryElement() {
		if (this.boundary) return typeof this.boundary == "string" ? this.getRootNode().querySelector(this.boundary) ?? void 0 : this.boundary;
	}
	safeInsets() {
		let e = this.ownerDocument.createElement("div"), t = [
			"top",
			"right",
			"bottom",
			"left"
		];
		e.style.setProperty("position", "fixed"), e.style.setProperty("visibility", "hidden"), e.style.setProperty("pointer-events", "none");
		for (let n of t) e.style.setProperty(`padding-${n}`, `max(env(safe-area-inset-${n}, 0px), var(--war-safe-area-${n}, 0px))`);
		this.renderRoot.append(e);
		let n = getComputedStyle(e), r = {
			top: 0,
			right: 0,
			bottom: 0,
			left: 0
		};
		for (let e of t) r[e] = (Number.parseFloat(n.getPropertyValue(`padding-${e}`)) || 0) + this.safeAreaPadding + this.collisionPadding;
		return e.remove(), r;
	}
	async reposition() {
		let e = Y(this), t = e.panel, n = e.reference();
		if (!t || !n || !e.present || this.inline) return;
		let r = this.sheetBelow > 0 && (this.ownerDocument.defaultView?.innerWidth ?? 1e400) < this.sheetBelow;
		if (t.dataset.presentation = r ? "sheet" : "floating", r) return;
		if (this.dock !== "none") {
			this.applyDock(t);
			return;
		}
		this.matchWidth && n instanceof Element && (t.style.inlineSize = `${n.getBoundingClientRect().width}px`);
		let i = this.renderRoot.querySelector("[part=\"arrow\"]"), a = performance.now(), o = await this.computePanelPosition(n, t, i);
		e.positionMs = performance.now() - a, e.present && this.applyPosition(n, t, i, o);
	}
	applyDock(e) {
		let [t, n] = this.dock.split("-");
		e.style.inset = "auto", e.style.setProperty(t === "top" ? "top" : "bottom", "0.5rem"), e.style.setProperty(n === "start" ? "inset-inline-start" : "inset-inline-end", "0.5rem");
	}
	async computePanelPosition(e, t, n) {
		let r = this.collisionPadding, i = {
			padding: (this.safeArea ? this.safeInsets() : void 0) ?? r,
			...this.boundaryElement() ? { boundary: this.boundaryElement() } : {}
		};
		try {
			return await wt(e, t, {
				strategy: "fixed",
				placement: this.placement,
				middleware: [
					_t({
						mainAxis: this.offset + (n ? this.arrowSize / 2 : 0),
						alignmentAxis: this.alignOffset || null,
						crossAxis: this.alignOffset
					}),
					...this.flip ? [yt(i)] : [],
					...this.shift ? [vt(i)] : [],
					bt({
						...i,
						apply: ({ availableHeight: e }) => {
							let n = this.maxHeight || Math.max(80, e);
							t.style.maxBlockSize = `${n}px`;
						}
					}),
					...n ? [St({
						element: n,
						padding: 6
					})] : [],
					...this.hideWhenDetached ? [xt()] : []
				]
			});
		} catch {
			let e = this.anchorPoint ?? {
				x: 0,
				y: 0
			};
			return {
				x: e.x,
				y: e.y,
				placement: this.placement,
				strategy: "fixed",
				middlewareData: {}
			};
		}
	}
	applyPosition(e, t, n, r) {
		let i = Y(this);
		if (t.style.left = `${Math.max(0, Number.isFinite(r.x) ? r.x : 0)}px`, t.style.top = `${Math.max(0, Number.isFinite(r.y) ? r.y : 0)}px`, t.style.visibility = r.middlewareData.hide?.referenceHidden ? "hidden" : "", t.dataset.placement = r.placement, i.placedAt = r.placement, n) {
			let { x: e, y: t } = r.middlewareData.arrow ?? {};
			n.style.left = e === void 0 ? "" : `${e}px`, n.style.top = t === void 0 ? "" : `${t}px`;
		}
		let a = this.renderRoot.querySelector("[part=\"spotlight\"]");
		if (a) {
			let t = e.getBoundingClientRect();
			Object.assign(a.style, {
				left: `${t.x - 4}px`,
				top: `${t.y - 4}px`,
				width: `${t.width + 8}px`,
				height: `${t.height + 8}px`
			});
		}
	}
	focusables() {
		let e = Y(this).panel;
		if (!e) return [];
		let t = [], n = (e) => {
			if (e instanceof HTMLSlotElement) for (let t of e.assignedElements()) n(t);
			else {
				e.matches("button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex=\"-1\"])") && t.push(e);
				for (let t of e.children) n(t);
			}
		};
		return n(e), t;
	}
	focusPanel() {
		let e = Y(this);
		(this.focusables()[0] ?? e.panel)?.focus();
	}
}, Qt = class extends Zt {
	mount() {
		let e = Y(this);
		clearTimeout(e.phaseTimer), e.present && e.phase !== "closing" || (this.teardownOpen(), e.present = !0, e.phase = e.effectiveDuration() ? "opening" : "open", e.openedAt = e.now(), e.stats.opens++, e.stats.reasons[e.reason] = (e.stats.reasons[e.reason] ?? 0) + 1, this.updateComplete.then(() => this.activate()));
	}
	activate() {
		let e = Y(this), t = e.panel;
		if (!t || !e.present || !this.open) return;
		let n = e.openCleanup, r = this.ownerDocument, i = r.defaultView;
		this.showTopLayer(t), e.anchorElement?.setAttribute("aria-expanded", "true"), e.describeAnchor(), this.closeGroupPeers(), G(r).push(e.layer), n.push(() => G(r).remove(e.layer)), this.bindDismissListeners(n, r, i, t), this.bindOpenPosition(n, i, t), (this.lockScroll || this.modal) && n.push(d(r)), this.settleOpenPhase(i), (this.autoFocus || this.modal || this.pattern !== "none") && queueMicrotask(() => this.focusPanel()), this.startAutoClose(), !this.loadContent || e.loaded && this.cache || e.refresh(), e.say(this.variant === "validation" ? (this.validationMessages ?? []).join(". ") : e.text("popoverOpened", { name: e.accessibleName() }));
	}
	showTopLayer(e) {
		if (!this.inline) try {
			e.matches(":popover-open") || e.showPopover?.();
		} catch {}
	}
	closeGroupPeers() {
		if (this.group) for (let e of this.ownerDocument.querySelectorAll(this.localName)) e !== this && e.group === this.group && e.open && !e.contains(this) && e.hide("group");
	}
	bindDismissListeners(e, t, n, r) {
		let i = Y(this);
		i.listen(e, t, "keydown", i.onKey), i.listen(e, t, "pointerdown", i.onOutside, !0), i.listen(e, t, "focusin", i.onFocusIn, !0), this.closeOnScroll && i.listen(e, n, "scroll", (e) => {
			e.composedPath().includes(r) || this.hide("scroll");
		}, !0);
	}
	bindOpenPosition(e, t, n) {
		let r = Y(this), i = r.reference();
		i && (this.followScroll && !this.inline ? e.push(ht(i, n, () => this.queueReposition(), { animationFrame: !1 })) : this.reposition(), r.listen(e, t, "resize", () => this.queueReposition()));
	}
	settleOpenPhase(e) {
		let t = Y(this);
		t.phase === "opening" && e.requestAnimationFrame(() => {
			t.phase === "opening" && (t.phase = "open");
		}), t.phaseTimer = setTimeout(() => {
			this.open && (t.phase = "open", t.fire("after-open", {
				open: !0,
				reason: t.reason
			}));
		}, t.effectiveDuration());
	}
	startAutoClose() {
		let e = Y(this);
		clearTimeout(e.autoTimer), this.autoClose > 0 && this.open && (e.autoTimer = setTimeout(() => void this.hide("timeout"), this.autoClose));
	}
	queueReposition() {
		let e = Y(this);
		if (e.frame) return;
		let t = this.ownerDocument.defaultView;
		t?.requestAnimationFrame ? e.frame = t.requestAnimationFrame(() => {
			e.frame = 0, e.frames++, this.reposition();
		}) : this.reposition();
	}
	teardownOpen() {
		let e = Y(this);
		e.frame &&= (this.ownerDocument.defaultView?.cancelAnimationFrame(e.frame), 0);
		for (let t of e.openCleanup.splice(0)) t();
		clearTimeout(e.autoTimer);
	}
	unmount(e = !1) {
		let t = Y(this);
		if (!t.present) return;
		let n = t.containsNode(this.deepActive());
		this.teardownOpen(), t.abort?.abort(), t.pinned = !1, t.stats.closes++, t.stats.openMs += t.now() - t.openedAt, this.group && Ot.set(this.group, Date.now()), t.anchorElement?.setAttribute("aria-expanded", "false");
		let r = t.reason;
		this.rememberDismissal(r), this.restoreAnchorFocus(r, n), clearTimeout(t.phaseTimer);
		let i = e ? 0 : t.effectiveDuration();
		i ? (t.phase = "closing", t.phaseTimer = setTimeout(() => this.finishClose(r), i)) : this.finishClose(r), e || t.say(t.text("popoverClosed", { name: t.accessibleName() }));
	}
	rememberDismissal(e) {
		let t = Y(this);
		if (this.persistKey && [
			"close-button",
			"escape",
			"action",
			"confirm",
			"cancel"
		].includes(e)) try {
			localStorage.setItem(`war-popover:${this.persistKey}`, String(t.now()));
		} catch {}
	}
	restoreAnchorFocus(e, t) {
		let n = Y(this);
		this.returnFocus && t && ![
			"outside",
			"blur",
			"group"
		].includes(e) && (n.restoring = !0, n.anchorElement?.focus(), n.restoring = !1);
	}
	finishClose(e) {
		let t = Y(this), n = t.panel;
		try {
			n?.matches(":popover-open") && n.hidePopover();
		} catch {}
		t.present = !1, t.phase = "closed", t.fire("after-close", {
			open: !1,
			reason: e
		});
	}
	deepActive() {
		let e = this.ownerDocument.activeElement;
		for (; e?.shadowRoot?.activeElement;) e = e.shadowRoot.activeElement;
		return e;
	}
	isTop() {
		let e = Y(this);
		return G(this.ownerDocument).top === e.layer;
	}
}, $t = class extends Qt {
	onKey = (e) => {
		let t = Y(this);
		if (e.defaultPrevented) return;
		if (e.key === "Escape") {
			if (!this.closeOnEscape || !t.isTop()) return;
			e.preventDefault(), this.hide("escape");
			return;
		}
		let n = this.keymap?.[e.key];
		if (n && t.isTop()) {
			e.preventDefault(), n();
			return;
		}
		let r = e.composedPath().includes(t.panel);
		if (e.key === "Tab" && r && t.isTop()) {
			let n = t.focusables(), r = n.indexOf(t.deepActive());
			if (!(e.shiftKey ? r <= 0 : r === n.length - 1)) return;
			this.modal || this.trapFocus ? (e.preventDefault(), n[e.shiftKey ? n.length - 1 : 0]?.focus()) : this.tabInto && t.anchorElement && (t.anchorElement.focus(), e.shiftKey && e.preventDefault(), this.hide("blur"));
		}
	};
	onOutside = (e) => {
		let t = Y(this);
		if (!this.closeOnOutside || this.modal) return;
		let n = e.composedPath();
		if (!n.includes(t.panel) && !(t.anchorElement && n.includes(t.anchorElement))) {
			if (n.includes(this) && !n.includes(t.anchorElement)) {
				let e = this.renderRoot.querySelector("[part=\"backdrop\"]");
				if (!e || !n.includes(e)) return;
			}
			this.hide("outside");
		}
	};
	onFocusIn = (e) => {
		let t = Y(this);
		if (!(this.modal || this.trapFocus) || !t.isTop()) return;
		let n = e.composedPath();
		!n.includes(t.panel) && !n.includes(this) && this.focusPanel();
	};
	say(e) {
		let t = Y(this);
		if ((this.variant === "validation" ? "assertive" : this.announce) === "off" || !e) return;
		let n = this.renderRoot.querySelector("[part=\"live\"]");
		n && (n.textContent = e), t.fire("announce", { message: e });
	}
	accessibleName() {
		let e = Y(this);
		return this.label || this.steps?.[this.stepIndex]?.heading || this.heading || e.text("popoverLabel");
	}
	describeAnchor() {
		let e = Y(this);
		this.variant === "tooltip" && e.anchorElement?.setAttribute("aria-description", e.describe());
	}
}, en = class extends $t {
	describe() {
		return [
			this.heading,
			this.content,
			this.contentHtml && Bt(this.contentHtml, this.ownerDocument).textContent,
			this.textContent?.replace(this.querySelector("[slot=\"trigger\"]")?.textContent ?? "", ""),
			...(this.items ?? []).map((e) => e.label),
			...this.validationMessages ?? [],
			this.description
		].map((e) => (e || "").trim()).filter(Boolean).join(". ").replace(/\s+/g, " ");
	}
	describeChanges() {
		let e = Y(this), t = this.describe(), n = e.lastSummary;
		if (e.lastSummary = t, n === t) return "No change";
		let r = n ? `Was: ${n}. Now: ${t}` : `Now: ${t}`;
		return e.say(r), r;
	}
	getState() {
		let e = Y(this);
		return {
			open: this.open,
			placement: e.placedAt || this.placement,
			loading: this.loading,
			error: this.error,
			step: this.stepIndex,
			pinned: e.pinned
		};
	}
	getStats() {
		let e = Y(this);
		return {
			...e.stats,
			reasons: { ...e.stats.reasons }
		};
	}
	diagnostics() {
		let e = Y(this);
		return {
			renders: e.renders,
			positionMs: e.positionMs,
			frames: e.frames,
			instances: kt.instances,
			listeners: e.anchorCleanup.length + e.openCleanup.length
		};
	}
	exportTokens() {
		let e = getComputedStyle(this);
		return Object.fromEntries([
			"background",
			"color",
			"border-color",
			"border-width",
			"radius",
			"shadow",
			"padding",
			"width",
			"max-width",
			"z-index",
			"font-size",
			"font-scale",
			"target-size",
			"backdrop"
		].map((t) => [`--war-popover-${t}`, e.getPropertyValue(`--war-popover-${t}`).trim()]));
	}
	async copy(e = this.describe()) {
		let t = Y(this);
		try {
			return await navigator.clipboard.writeText(e), t.say(t.text("popoverCopied")), t.fire("action", { id: "copy" }), !0;
		} catch (e) {
			return t.fire("error", { error: String(e) }), !1;
		}
	}
	async share() {
		let e = Y(this), t = this.describe();
		if (navigator.share) try {
			return await navigator.share({ text: t }), e.fire("action", { id: "share" }), "shared";
		} catch {
			return "failed";
		}
		return await this.copy(t) ? "copied" : "failed";
	}
	async refresh() {
		let e = Y(this);
		if (!this.loadContent) return;
		e.abort?.abort();
		let t = e.abort = new AbortController();
		this.loading = !0, this.error = "", e.loaded = !1;
		try {
			let n = await this.loadContent(t.signal, this.format);
			if (t.signal.aborted) return;
			e.busyContent = n, e.loaded = !0;
		} catch (n) {
			if (t.signal.aborted) return;
			this.error = e.text("popoverError"), e.fire("error", { error: String(n) });
		} finally {
			e.abort === t && (this.loading = !1);
		}
		await this.updateComplete, this.reposition();
	}
	retry() {
		return this.error = "", this.refresh();
	}
	goTo(e) {
		let t = Y(this), n = this.steps?.length ?? 0;
		e < 0 || e >= n || (this.stepIndex = e, t.fire("step", { step: e }));
	}
	async getBrandReport() {
		return (await r(this, "theme"))?.brandReport(this);
	}
	async getPaletteReport() {
		return (await r(this, "theme"))?.paletteReport(this);
	}
	async getBrandTokensCss() {
		return (await r(this, "theme"))?.brandTokensCss(this) ?? "";
	}
	toSource() {
		return Mt(this)?.fromModel({
			heading: this.heading,
			content: this.content,
			items: [...this.items ?? []]
		});
	}
}, tn = class extends en {
	runAction(e) {
		let t = Y(this);
		t.fire("action", { id: e.id }), Promise.resolve().then(() => e.run?.()).then(() => {
			e.keepOpen || this.hide("action");
		}).catch((e) => {
			this.error = String(e), t.fire("error", { error: String(e) });
		});
	}
	choose(e) {
		let t = Y(this);
		e.disabled || (this.value = e.id, t.fire("select", { id: e.id }), this.hide("select"));
	}
	onItemKey = (e) => {
		let t = [...this.renderRoot.querySelectorAll("[part=\"item\"]:not(:disabled)")], n = t.indexOf(e.target), r = n;
		if (e.key === "ArrowDown") r = (n + 1) % t.length;
		else if (e.key === "ArrowUp") r = (n - 1 + t.length) % t.length;
		else if (e.key === "Home") r = 0;
		else if (e.key === "End") r = t.length - 1;
		else if (e.key.length === 1) {
			let n = t.findIndex((t) => t.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()));
			if (n >= 0) r = n;
			else return;
		} else return;
		e.preventDefault(), t[r]?.focus();
	};
	drag = (e) => {
		let t = Y(this), n = e.currentTarget;
		if (e.target.closest("button") || !this.movable && !this.swipeToClose) return;
		let r = t.panel.getBoundingClientRect(), i = {
			x: e.clientX,
			y: e.clientY
		};
		n.setPointerCapture?.(e.pointerId);
		let a = (e) => {
			if (this.movable) {
				for (let e of t.openCleanup.splice(0)) e();
				this.moveTo(r.x + e.clientX - i.x, r.y + e.clientY - i.y);
			}
		}, o = (e) => {
			n.removeEventListener("pointermove", a), n.removeEventListener("pointerup", o), this.swipeToClose && e.clientY - i.y > 40 ? this.hide("swipe") : this.movable && (t.listen(t.openCleanup, this.ownerDocument, "keydown", t.onKey), t.listen(t.openCleanup, this.ownerDocument, "pointerdown", t.onOutside, !0), G(this.ownerDocument).push(t.layer), t.openCleanup.push(() => G(this.ownerDocument).remove(t.layer)));
		};
		n.addEventListener("pointermove", a), n.addEventListener("pointerup", o);
	};
	moveTo(e, t) {
		let n = Y(this).panel;
		n.style.left = `${e}px`, n.style.top = `${t}px`;
	}
	moveByKey = (e) => {
		let t = Y(this);
		if (!this.movable) return;
		let n = {
			ArrowLeft: [-10, 0],
			ArrowRight: [10, 0],
			ArrowUp: [0, -10],
			ArrowDown: [0, 10]
		}[e.key];
		if (!n) return;
		e.preventDefault();
		let r = t.panel.getBoundingClientRect();
		this.moveTo(r.x + n[0], r.y + n[1]);
	};
}, nn = class extends tn {
	renderBody() {
		let e = Y(this);
		if (this.error) return t`<div part="error" role="alert">
        ${this.error}
        ${this.loadContent ? t`<button type="button" @click=${() => void this.retry()}>
                ${e.text("popoverRetry")}
              </button>` : n}
      </div>`;
		if (this.loading) return t`<div part="loading" role="status">
        ${e.text("popoverLoading")}
      </div>`;
		let r = this.steps?.[this.stepIndex], i = this.template || e.busyContent ? this.format : void 0;
		return t`${this.media ? t`<img part="media" src=${this.media} alt=${this.mediaAlt} />` : n}
      ${r ? t`<div>${r.content}</div>` : n}
      ${this.content ? t`<div part="content">
              ${this.pseudoLocale ? zt(this.content) : this.content}
            </div>` : n}
      ${this.contentHtml ? Bt(this.contentHtml, this.ownerDocument) : n}
      ${this.template ? this.template(this.data, i) : n}
      ${e.busyContent ?? n}
      ${this.validationMessages ? t`<ul part="messages">
              ${this.validationMessages.map((e) => t`<li>${e}</li>`)}
            </ul>` : n}
      ${this.renderItems()} ${this.renderPicker()}
      <slot @slotchange=${() => void this.reposition()}></slot>`;
	}
	renderItems() {
		return this.renderFeature("items");
	}
	renderPicker() {
		return this.renderFeature("picker");
	}
	renderFooter() {
		let e = Y(this), r = (this.actions ?? []).map((r) => t`<button
          type="button"
          data-severity-action=${r.severity ?? n}
          @click=${() => e.runAction(r)}
        >
          ${r.label}
        </button>`);
		this.variant === "confirm" && r.push(this.renderConfirmButtons()), this.steps && r.push(this.renderStepControls());
		let i = !!this.querySelector(":scope > [slot=\"footer\"]");
		return t`<div
      part=${r.length || i ? "footer" : "footer empty-region"}
    >
      <slot name="footer"></slot>${r}
    </div>`;
	}
	renderConfirmButtons() {
		let e = Y(this);
		return t`<button
        type="button"
        data-cancel
        @click=${() => {
			e.fire("cancel", void 0), this.hide("cancel");
		}}
      >
        ${e.text("popoverCancel")}
      </button>
      <button
        type="button"
        data-confirm
        data-severity-action=${this.severity === "danger" ? "danger" : "primary"}
        @click=${() => {
			e.fire("confirm", void 0), this.hide("confirm");
		}}
      >
        ${e.text("popoverConfirm")}
      </button>`;
	}
	renderStepControls() {
		let e = Y(this), n = this.steps, r = this.stepIndex >= n.length - 1;
		return t`<span part="step">
        ${e.text("popoverStep", {
			current: this.format.number(this.stepIndex + 1),
			total: this.format.number(n.length)
		})}
      </span>
      <button
        type="button"
        data-back
        ?disabled=${this.stepIndex === 0}
        @click=${() => this.goTo(this.stepIndex - 1)}
      >
        ${e.text("popoverBack")}
      </button>
      <button
        type="button"
        data-next
        @click=${() => r ? void this.hide("action") : this.goTo(this.stepIndex + 1)}
      >
        ${e.text(r ? "popoverDone" : "popoverNext")}
      </button>`;
	}
	renderTrigger() {
		return t`<slot
      name="trigger"
      @slotchange=${() => this.rebind()}
    ></slot>`;
	}
	rebind() {
		Y(this).bindAnchor();
	}
}, rn = class extends nn {
	renderPanel(e, r) {
		let i = Y(this), a = this.variant === "tooltip" ? "tooltip" : this.variant === "confirm" ? "alertdialog" : "dialog";
		return t`<div
      part="panel"
      id=${i.uid}
      popover=${this.inline ? n : "manual"}
      role=${a}
      tabindex="-1"
      ?hidden=${!e}
      ?inert=${i.phase === "closing"}
      aria-modal=${this.modal ? "true" : n}
      aria-label=${i.accessibleName()}
      aria-description=${this.description || n}
      dir=${this.dir || n}
      data-testid=${this.testId || n}
      data-state=${this.inline ? "open" : i.phase}
      data-transition=${this.transition}
      data-variant=${this.variant}
      data-size=${this.size}
      data-density=${i.effectiveDensity()}
      data-elevation=${this.elevation}
      data-severity=${this.severity === "none" ? n : this.severity}
      data-tone=${this.tone}
      data-shape=${this.shape}
      data-arrow-style=${this.arrowStyle}
      data-writing=${this.writingMode}
      ?data-fade=${this.fadeEdges}
      style=${this.getPanelStyle()}
      @pointerenter=${() => this.handlePanelEnter()}
      @pointerleave=${(e) => this.handlePanelLeave(e)}
      @focusin=${() => clearTimeout(i.autoTimer)}
      @focusout=${(e) => this.handlePanelFocusOut(e)}
    >
      ${this.arrow ? t`<span part="arrow"></span>` : n}
      ${this.renderHeader(r)}
      <div part="body">
        ${this.lazyParts && !e ? n : i.renderBody()}
      </div>
      ${i.renderFooter()}
    </div>`;
	}
	getPanelStyle() {
		let e = Y(this);
		return u({
			"--_duration": `${e.effectiveDuration()}ms`,
			"--_arrow": `${this.arrowSize}px`,
			...this.zIndex ? { "--war-popover-z-index": `${this.zIndex}` } : {},
			...this.maxWidth ? { "--war-popover-max-width": `${this.maxWidth}px` } : {},
			...this.maxHeight ? { "--war-popover-max-height": `${this.maxHeight}px` } : {}
		});
	}
	handlePanelEnter() {
		let e = Y(this);
		this.hoverBridge && clearTimeout(e.closeTimer), clearTimeout(e.autoTimer);
	}
	handlePanelLeave(e) {
		let t = Y(this);
		t.has("hover") && e.pointerType !== "touch" && t.later(!1, "hover"), t.startAutoClose();
	}
	handlePanelFocusOut(e) {
		let t = Y(this), n = e.relatedTarget;
		t.has("focus") && n && !t.containsNode(n) && n !== t.anchorElement && this.hide("blur");
	}
	renderAvatar() {
		return this.avatar ? t`<span part="avatar">
      ${/^(https?:|data:image|\/)/.test(this.avatar) ? t`<img src=${this.avatar} alt="" />` : this.avatar}
    </span>` : n;
	}
	renderHeader(e) {
		let r = Y(this), i = !!this.querySelector(":scope > [slot=\"header\"]"), a = !!e || i || this.closable || !!this.icon || !!this.avatar || !!this.badge;
		return t`<div
      part=${a ? "header" : "header empty-region"}
      ?data-movable=${this.movable || this.swipeToClose}
      tabindex=${this.movable ? "0" : n}
      @pointerdown=${r.drag}
      @keydown=${r.moveByKey}
    >
      ${this.icon ? t`<span part="icon" aria-hidden="true">${this.icon}</span>` : n}
      ${this.renderAvatar()}
      <span part="heading">
        <slot name="header">
          ${this.pseudoLocale && e ? zt(e) : e}
        </slot>
      </span>
      ${this.badge ? t`<span part="badge">${this.badge}</span>` : n}
      ${this.closable ? t`<button
              type="button"
              part="close"
              aria-label=${r.text("popoverClose")}
              @click=${() => void this.hide("close-button")}
            >
              ×
            </button>` : n}
    </div>`;
	}
};
// packages/components/dist/components/popover/war-popover.js
c("popover", "en", l);
var X = class extends rn {
	static features = i({
		items: {
			props: { items: void 0 },
			load: () => import("./warui-items.mjs")
		},
		picker: {
			props: { picker: "none" },
			load: () => import("./warui-picker.mjs")
		},
		theme: {
			props: {
				brand: "",
				accentPalette: ""
			},
			load: () => import("./warui-theme2.mjs")
		}
	});
	static styles = [o.styles, It];
	constructor() {
		super(), Object.assign(this, {});
	}
	static registerPopover(e, t) {
		Dt.set(e, t);
	}
	static openByName(e, t) {
		let n = q.get(e), r = Dt.get(e);
		if (!n && r && (n = document.createElement("war-popover"), Object.assign(n, { trigger: "manual" }, r, { name: e }), document.body.append(n), q.set(e, n)), n) return t && (n.anchor = t), n.show(), n;
	}
	connectedCallback() {
		let e = Y(this);
		super.connectedCallback(), e.unsubscribeConfig = s.subscribe(() => this.requestUpdate()), kt.instances++, this.name && q.set(this.name, this), this.updateComplete.then(() => {
			this.isConnected && (e.bindAnchor(), e.bound = !0, this.defaultOpen ? e.request(!0, "load") : this.openOnLoad && !e.dismissedBefore() && (e.openTimer = setTimeout(() => void this.show("load"), this.openDelay)), this.open && !e.present && e.mount());
		});
	}
	disconnectedCallback() {
		let e = Y(this);
		e.unsubscribeConfig?.(), e.unsubscribeConfig = void 0, kt.instances--, q.get(this.name) === this && q.delete(this.name), e.clearTimers(), e.bound = !1, e.unbindAnchor(), e.unmount(!0), e.abort?.abort(), super.disconnectedCallback();
	}
	willUpdate(e) {
		let t = Y(this);
		if (t.renders++, this.feature("theme")?.applyTheme(this), e.has("rawData") || e.has("dataAdapter")) {
			let e = Mt(this);
			if (e && this.rawData !== void 0) {
				let t = e.toModel(this.rawData);
				this.heading = t.heading, this.content = t.content, this.items = t.items;
			}
		}
		e.has("loadContent") && (t.loaded = !1);
	}
	updated(e) {
		let t = Y(this);
		e.has("name") && this.name && q.set(this.name, this), t.bound && [
			"anchor",
			"trigger",
			"variant",
			"pattern",
			"stepIndex"
		].some((t) => e.has(t)) && t.bindAnchor(), e.has("open") ? this.open ? (t.anchorElement || t.bindAnchor(), t.mount()) : t.unmount() : t.present && this.open && ([
			"stepIndex",
			"anchorPoint",
			"anchorRect",
			"anchor"
		].some((t) => e.has(t)) ? (t.teardownOpen(), this.updateComplete.then(() => t.activate())) : [
			"placement",
			"offset",
			"alignOffset",
			"arrow",
			"matchWidth",
			"maxHeight",
			"dock",
			"content",
			"items"
		].some((t) => e.has(t)) && this.reposition());
	}
	render() {
		let e = Y(this), r = this.steps?.[this.stepIndex]?.heading ?? this.heading, i = e.present || this.inline;
		return t`${e.renderTrigger()}
      ${i && (this.backdrop || this.modal) && !this.spotlight ? t`<div part="backdrop"></div>` : n}
      ${i && this.spotlight ? t`<div part="spotlight"></div>` : n}
      ${e.renderPanel(i, r)}
      <span
        part="live"
        aria-live=${this.variant === "validation" || this.announce === "assertive" ? "assertive" : "polite"}
      ></span>`;
	}
};
a("popover", X);
// packages/components/dist/components/dropdown/dropdown-styles.js
var an = e`
  :host {
    --war-popover-padding: var(--war-space-2xs, 0.25rem);
    --war-popover-background: var(
      --war-dropdown-background,
      var(--war-color-surface)
    );
    --war-popover-color: var(--war-dropdown-color, var(--war-color-on-surface));
    --war-popover-border-color: var(
      --war-dropdown-border-color,
      var(--war-color-border)
    );
    --war-popover-radius: var(--war-dropdown-radius, var(--war-radius-md));
  }
  [part~='trigger'],
  [part~='main-action'] {
    display: inline-flex;
    align-items: center;
    gap: var(--war-space-xs);
    min-block-size: var(--war-control-block-size, 2rem);
    padding-inline: var(--war-space-sm);
    background: var(--war-color-surface);
    color: inherit;
  }
  [part='split'] {
    display: inline-flex;
  }
  [part='panel'] {
    min-inline-size: var(--war-dropdown-min-width, 11rem);
  }
  [part='panel'][data-submenus],
  [part='panel'][data-submenus] [part='body'] {
    overflow: visible;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    position: relative;
  }
  [part~='item'] {
    display: flex;
    align-items: center;
    gap: var(--war-space-xs);
    inline-size: 100%;
    min-block-size: var(--war-dropdown-item-height, 2rem);
    border: 0;
    border-radius: var(--war-radius-sm);
    padding-inline: var(--war-space-sm);
    text-align: start;
    text-decoration: none;
    color: inherit;
    cursor: pointer;
    white-space: nowrap;
  }
  [part~='item'][data-active] {
    background: var(--war-dropdown-highlight, var(--war-color-surface-subtle));
  }
  [part~='item'][aria-disabled='true'] {
    color: var(--war-color-on-disabled);
    cursor: default;
  }
  [data-item-tone='danger'] {
    color: var(--war-color-danger);
  }
  [data-item-tone='primary'] {
    color: var(--war-color-primary);
    font-weight: var(--war-font-weight-semibold, 600);
  }
  [data-item-tone='muted'] {
    color: var(--war-color-on-surface-muted);
  }
  [part='icon-cell'],
  [part='switch'] {
    flex: none;
    inline-size: 1.75rem;
    block-size: 1rem;
    border-radius: 999px;
    background: var(--war-color-border);
    position: relative;
    margin-inline-end: 0.5rem;
  }
  [part='switch']::after {
    content: '';
    position: absolute;
    inset-block-start: 0.125rem;
    inset-inline-start: 0.125rem;
    inline-size: 0.75rem;
    block-size: 0.75rem;
    border-radius: 50%;
    background: var(--war-color-surface);
    transition: inset-inline-start 0.1s;
  }
  [part='switch'][data-on] {
    background: var(--war-color-primary);
  }
  [part='switch'][data-on]::after {
    inset-inline-start: 0.875rem;
  }
  li[data-has-actions] {
    display: flex;
    align-items: center;
  }
  li[data-has-actions] > [part~='item'] {
    flex: 1;
  }
  [part='actions'] {
    display: inline-flex;
    gap: 0.25rem;
    opacity: 0;
    padding-inline-end: 0.25rem;
  }
  li:hover > [part='actions'],
  li:focus-within > [part='actions'],
  li[data-has-actions]:has([data-active]) > [part='actions'] {
    opacity: 1;
  }
  [part='action'] {
    font: inherit;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
    border-radius: var(--war-radius-sm, 0.25rem);
    min-inline-size: 1.5rem;
    min-block-size: 1.5rem;
  }
  [part='action']:focus-visible {
    outline: 2px solid var(--war-color-focus-ring);
  }
  [part='check'] {
    inline-size: 1.25rem;
    text-align: center;
    flex: none;
  }
  [part='label'] {
    flex: 1;
    min-inline-size: 0;
    display: flex;
    flex-direction: column;
  }
  [part='description'] {
    font-size: var(--war-font-size-sm);
    color: var(--war-color-on-surface-muted);
    white-space: normal;
  }
  [part='shortcut'],
  [part='meta'] {
    font-size: var(--war-font-size-xs);
    color: var(--war-color-on-surface-muted);
  }
  mark {
    background: transparent;
    color: var(--war-color-primary);
    font-weight: var(--war-font-weight-semibold, 600);
  }
  [role='separator'] {
    border-block-start: 1px solid var(--war-color-border);
    margin-block: var(--war-space-2xs, 0.25rem);
  }
  [part='group-label'] {
    padding: var(--war-space-2xs, 0.25rem) var(--war-space-sm);
    font-size: var(--war-font-size-xs);
    font-weight: var(--war-font-weight-semibold, 600);
    color: var(--war-color-on-surface-muted);
  }
  [data-sticky] [part='group-label'] {
    position: sticky;
    inset-block-start: 0;
    background: var(--war-popover-background);
  }
  button[part='group-label'] {
    inline-size: 100%;
    text-align: start;
    border: 0;
  }
  [part='tree-children'] {
    padding-inline-start: 1rem;
  }

  [part='submenu'] {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 100%;
    min-inline-size: 10rem;
    padding: var(--war-space-2xs, 0.25rem);
    background: var(--war-popover-background);
    border: 1px solid var(--war-popover-border-color);
    border-radius: var(--war-popover-radius);
    box-shadow: 0 0.25rem 1rem color-mix(in srgb, CanvasText 18%, transparent);
    z-index: 1;
  }
  [data-columns] > ul {
    display: grid;
    grid-template-columns: repeat(var(--_columns), minmax(8rem, 1fr));
  }
  [part='cascade'] {
    display: flex;
    align-items: flex-start;
  }
  [part='cascade'] > ul {
    inline-size: var(--_column-width, 11rem);
    border-inline-end: 1px solid var(--war-color-border);
  }
  [data-indicator='bar'] [aria-checked='true'],
  [data-indicator='bar'] [aria-selected='true'] {
    box-shadow: inset 3px 0 var(--war-color-primary);
  }
  [data-surface='flat'] {
    box-shadow: none;
  }
  [data-surface='glass'] {
    background: color-mix(
      in srgb,
      var(--war-popover-background) 70%,
      transparent
    );
    backdrop-filter: blur(8px);
  }
  [data-density='compact'] [part~='item'] {
    min-block-size: 1.5rem;
  }
  [data-density='spacious'] [part~='item'] {
    min-block-size: 2.75rem;
  }
  [part='preview'] {
    border-block-start: 1px solid var(--war-color-border);
    padding: var(--war-space-xs);
    font-size: var(--war-font-size-sm);
  }
  @media (forced-colors: active) {
    [part~='item'][data-active] {
      outline: 2px solid Highlight;
    }
  }
`, on = /* @__PURE__ */ new WeakMap(), sn = 0;
function cn(e, t) {
	let n = on.get(e);
	if (!n) {
		let t = /* @__PURE__ */ new Set(), r = (e) => {
			for (let n of t) n(e);
		};
		e.addEventListener("keydown", r), n = {
			handlers: t,
			listener: r
		}, on.set(e, n), sn++;
	}
	return n.handlers.add(t), () => {
		let n = on.get(e);
		n && (n.handlers.delete(t), n.handlers.size === 0 && (e.removeEventListener("keydown", n.listener), on.delete(e), sn--));
	};
}
var ln = () => sn;
// packages/components/dist/components/dropdown/dropdown-bar.js
function un(e) {
	return [...e.getRootNode().querySelectorAll("war-dropdown")].filter((t) => t.menuBar === e.menuBar && !t.disabled);
}
async function dn(e) {
	if (!e.menuBar || !e.hoverSwitch || e.open || e.disabled) return;
	let t = un(e).filter((t) => t !== e).find((e) => e.open);
	t && (await t.hide("pointer"), await e.show("pointer"));
}
async function fn(e, t, n) {
	if (!e.menuBar || t !== "ArrowLeft" && t !== "ArrowRight") return !1;
	let r = un(e), i = r.indexOf(e);
	if (i < 0 || r.length < 2) return !1;
	let a = r[(i + (t === "ArrowRight" === n ? -1 : 1) + r.length) % r.length], o = e.open;
	return o && await e.hide("keyboard"), a.triggerElement()?.focus(), o && await a.show("keyboard"), !0;
}
// packages/components/dist/components/dropdown/dropdown-host.js
function Z(e) {
	return e;
}
// packages/components/dist/components/dropdown/dropdown-converters.js
var pn = {
	fromAttribute: (e) => e !== "false",
	toAttribute: (e) => e ? null : "false"
}, mn = class extends X {
	internals = this.attachInternals?.();
	recentIds = [];
	lastAction = "";
	typed = "";
	typeTimer;
	subTimer;
	get mac() {
		return /Mac|iPhone|iPad/.test(navigator.platform);
	}
	get source() {
		let e = Z(this);
		return (e.loaded_ ?? e.items ?? []).filter((e) => !!e?.id);
	}
	visibleItems(e = this.levelItems()) {
		let t = Z(this), n = this.format.locale, r = t.query, i = [...e];
		if (r && !t.loadItems) i = i.map((e) => ({
			item: e,
			rank: t.filterFn ? t.filterFn(e, r) : g(e, r, n, t.ignoreAccents)
		})).filter(({ rank: e }) => e >= 0).sort((e, t) => e.rank - t.rank).map(({ item: e }) => e);
		else if (t.comparer) i.sort(t.comparer);
		else if (t.sortItems) {
			let e = new Intl.Collator(n);
			i.sort((t, n) => e.compare(t.label, n.label));
		}
		if (!r) {
			let e = (e, t) => {
				let n = e.map((e) => i.find((t) => t.id === e)).filter((e) => !!e);
				i = [...n.map((e) => ({
					...e,
					group: t
				})), ...i.filter((e) => !n.some((t) => t.id === e.id))];
			};
			t.recent && this.recentIds.length && e(this.recentIds, "Recent"), t.favorites?.length && e(t.favorites, "Favorites"), i.sort((e, t) => Number(!!t.pinned) - Number(!!e.pinned));
		}
		return i;
	}
	levelItems() {
		let e = Z(this);
		return e.layout !== "drilldown" || !e.path.length ? this.source : _(this.source, e.path.at(-1))?.children ?? [];
	}
	getState() {
		let e = Z(this);
		return {
			...super.getState(),
			active: e.active,
			values: e.multiple ? [...e.values] : this.value ? [this.value] : [],
			query: e.query,
			visible: this.visibleItems().length
		};
	}
	isChecked(e) {
		let t = Z(this);
		return e.type === "checkbox" || e.type === "switch" || e.type === "radio" ? !!e.checked : t.multiple ? t.values.includes(p(e)) : t.selectable && this.value === p(e);
	}
	parentsOf(e, t = this.source, n = []) {
		for (let r of t) {
			if (r.id === e) return n;
			if (r.children) {
				let t = this.parentsOf(e, r.children, [...n, r.id]);
				if (t.length) return t;
			}
		}
		return [];
	}
	label_() {
		let e = Z(this);
		return this.label || this.heading || e.placeholder || "Menu";
	}
	get selectedLabel() {
		let e = Z(this), t = (e.multiple ? e.values : this.value ? [this.value] : []).map((t) => {
			let n = this.source.find((e) => p(e) === t)?.label ?? t;
			return e.formatValue ? e.formatValue(t) : n;
		});
		return t.length > 2 ? `${t.slice(0, 2).join(", ")} +${this.format.number(t.length - 2)}` : t.join(", ");
	}
}, hn = class extends mn {
	save() {
		if (!Z(this).storageKey) return;
		let e = this.feature("storage");
		e ? e.save(this) : this.updateComplete.then(() => this.feature("storage")?.save(this));
	}
	get dirty() {
		let e = Z(this);
		return e.multiple ? e.values.length > 0 : this.value !== e.defaultValue;
	}
	reset() {
		let e = Z(this);
		this.value = e.defaultValue, e.values = [], this.save(), this.fire("change", {
			value: this.value,
			values: e.values
		});
	}
	formResetCallback() {
		this.reset();
	}
	checkValidity() {
		let e = Z(this);
		return !e.required || (e.multiple ? e.values.length > 0 : !!this.value);
	}
	async commit(e, t) {
		let n = Z(this), r = {
			value: e,
			values: t
		};
		if (!this.fire("before-change", r, !0)) return !1;
		if (n.beforeChange) {
			let r = n.multiple ? t : [e];
			if (!await n.beforeChange(r)) return !1;
		}
		return this.value = e, n.values = t, this.save(), this.fire("change", r), !0;
	}
	async toggleAll() {
		let e = Z(this), t = e.source.filter((e) => !e.disabled && e.type !== "separator").map(p), n = t.every((t) => e.values.includes(t)) ? [] : t;
		await this.commit("", e.maxSelected ? n.slice(0, e.maxSelected) : n);
	}
}, gn = class extends hn {
	warn(e) {
		let t = Z(this);
		t.note = e, this.fire("announce", { message: e });
	}
	async activateItem(e) {
		let t = Z(this), n = typeof e == "string" ? _(t.source, e) : e;
		if (!n || n.disabled) {
			n?.disabledReason && this.warn(n.disabledReason);
			return;
		}
		if (n.children) {
			t.openSubmenu(n.id, !0);
			return;
		}
		let r = p(n);
		if (t.note = "", !this.applyItemState(n)) {
			if (t.multiple) {
				if (!await this.toggleMultiple(r)) return;
			} else if (t.selectable && !await t.commit(r, [])) return;
		}
		this.updateRecentItems(n), this.emitSelect(n, r), this.requestUpdate(), this.canStayOpen(n) || this.hide("select");
	}
	applyItemState(e) {
		if (e.type === "checkbox" || e.type === "switch") e.checked = !e.checked;
		else if (e.type === "radio") this.applyRadioChoice(e);
		else return !1;
		return !0;
	}
	applyRadioChoice(e) {
		let t = Z(this), n = (t) => {
			for (let r of t) r.radioGroup === e.radioGroup && r.type === "radio" && (r.checked = r.id === e.id), r.children && n(r.children);
		};
		n(t.source), e.checked = !0;
	}
	async toggleMultiple(e) {
		let t = Z(this), n = t.values.includes(e);
		if (!n && t.maxSelected && t.values.length >= t.maxSelected) return this.warn(t.limitMessage || `Choose at most ${t.maxSelected}`), !1;
		if (n && t.values.length <= t.minSelected) return this.warn(t.limitMessage || `Keep at least ${t.minSelected}`), !1;
		let r = n ? t.values.filter((t) => t !== e) : [...t.values, e];
		return await t.commit("", r);
	}
	updateRecentItems(e) {
		let t = Z(this);
		t.rememberLast && (t.lastAction = e.id), t.recent && (t.recentIds = [e.id, ...t.recentIds.filter((t) => t !== e.id)].slice(0, t.maxRecent), t.save());
	}
	emitSelect(e, t) {
		let n = Z(this);
		this.fire("select", {
			id: e.id,
			value: t,
			item: e,
			path: [...n.path, e.id],
			...e.type === "checkbox" || e.type === "switch" || e.type === "radio" ? { checked: !!e.checked } : {}
		});
	}
	canStayOpen(e) {
		let t = Z(this);
		return e.keepOpen ?? (t.multiple || e.type === "checkbox" || e.type === "switch" || !t.closeOnSelect);
	}
	async refresh() {
		if (!Z(this).loadItems) return super.refresh();
		await this.updateComplete, await this.feature("remote")?.refresh(this);
	}
	retry() {
		return this.error = "", this.refresh();
	}
}, _n = class extends gn {
	onScroll = async (e) => {
		let t = Z(this), n = e.target;
		t.scrolled = n.scrollTop, await this.feature("remote")?.more(this, n);
	};
	openSubmenu(e, t) {
		let n = Z(this);
		clearTimeout(n.subTimer);
		let r = n.parentsOf(e);
		n.layout === "tree" ? n.path = n.path.includes(e) ? n.path.filter((t) => t !== e) : [...n.path, e] : r.length < n.maxDepth && (n.path = [...r, e]), t && this.updateComplete.then(() => {
			let t = _(n.source, e)?.children?.find((e) => !e.disabled && e.type !== "separator");
			t && this.activate_(t.id);
		});
	}
	elements() {
		return [...this.renderRoot.querySelectorAll("[part~=\"item\"]")];
	}
	activate_(e, t = !0) {
		let n = Z(this);
		n.active !== e && (n.active = e, this.fire("highlight", { id: e })), t && this.updateComplete.then(() => {
			let t = this.elements().find((t) => t.dataset.id === e);
			t?.scrollIntoView?.({ block: "nearest" }), n.focusMode === "roving" && t?.focus();
		});
	}
	focusPanel() {
		let e = Z(this);
		this.updateComplete.then(() => {
			let t = this.renderRoot.querySelector("[part=\"search\"]"), n = this.visibleItems().filter((e) => this.reachable(e)), r = e.initialFocus === "last" ? n.at(-1) : e.initialFocus === "selected" ? n.find((t) => e.isChecked(t)) ?? n[0] : n[0];
			e.initialFocus !== "none" && r && this.activate_(r.id, !t), t ? t.focus() : e.focusMode !== "activedescendant" && r || this.renderRoot.querySelector("[role=\"menu\"],[role=\"listbox\"]")?.focus();
		});
	}
	reachable(e) {
		let t = Z(this);
		return e.type !== "separator" && e.type !== "label" && (!e.disabled || t.focusableDisabled);
	}
	move(e, t, n) {
		let r = Z(this), i = r.parentsOf(t), a = (r.layout !== "drilldown" && i.length ? _(r.source, i.at(-1))?.children ?? [] : this.visibleItems()).filter((e) => this.reachable(e));
		if (!a.length) return;
		let o = a.findIndex((e) => e.id === t) + e;
		o = n ? n === "first" ? 0 : a.length - 1 : r.loop ? (o + a.length) % a.length : Math.min(a.length - 1, Math.max(0, o)), r.virtual && this.feature("virtual")?.scrollTo(this, a[o].id), this.activate_(a[o].id);
	}
	onListKey = (e) => {
		let t = Z(this), n = e.composedPath()[0].matches?.("[part=\"search\"]"), r = t.active, i = _(t.source, r), a = this.direction === "rtl", o = a ? "ArrowLeft" : "ArrowRight", s = a ? "ArrowRight" : "ArrowLeft", c = t.columns > 1 ? t.columns : 1;
		if (e.key === "ArrowDown") this.move(c, r);
		else if (e.key === "ArrowUp") this.move(-c, r);
		else if (e.key === "Home" && !n) this.move(0, r, "first");
		else if (e.key === "End" && !n) this.move(0, r, "last");
		else if (e.key === o && i?.children) this.openSubmenu(r, !0);
		else if (e.key === o && c > 1) this.move(1, r);
		else if (e.key === s && c > 1 && !t.path.length) this.move(-1, r);
		else if (e.key === s && t.path.length) this.closeLevel();
		else if ((e.key === "Enter" || e.key === " " && !n) && i) this.activateItem(i);
		else if (e.key === "Escape" && t.path.length) this.closeLevel();
		else if (e.key === "Tab") {
			t.tabBehaviour === "close" ? this.hide("blur") : t.tabBehaviour === "trap" && (e.preventDefault(), this.move(e.shiftKey ? -1 : 1, r));
			return;
		} else if (!n && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
			clearTimeout(t.typeTimer), t.typed += e.key.toLowerCase(), t.typeTimer = setTimeout(() => t.typed = "", 600);
			let n = this.visibleItems().find((e) => this.reachable(e) && e.label.toLowerCase().startsWith(t.typed));
			n && this.activate_(n.id);
		} else return;
		e.preventDefault(), e.stopPropagation();
	};
	goBack() {
		return Z(this).path.length ? (this.closeLevel(), !0) : !1;
	}
	closeLevel() {
		let e = Z(this), t = e.path.at(-1);
		e.path = e.path.slice(0, -1), this.activate_(t);
	}
	highlighted(e) {
		let n = Z(this).query.trim().toLowerCase(), r = n ? e.label.toLowerCase().indexOf(n) : -1;
		if (r < 0) return e.label;
		let i = r + n.length;
		return t`${e.label.slice(0, r)}<mark>${e.label.slice(r, i)}</mark>${e.label.slice(i)}`;
	}
}, vn = class extends _n {
	content_(e) {
		let r = Z(this);
		if (r.itemTemplate) try {
			return r.itemTemplate(e);
		} catch (n) {
			return queueMicrotask(() => this.fire("error", { error: String(n) })), t`<span part="label">${e.label}</span>`;
		}
		return t`${this.renderMark(e)}
      ${e.icon ? t`<span part="icon-cell" aria-hidden="true">${e.icon}</span>` : n}
      <span part="label"
        ><bdi>${r.highlighted(e)}</bdi>${e.description ? t`<span part="description">${e.description}</span>` : n}</span
      >
      ${e.meta ? t`<span part="meta">${e.meta}</span>` : n}
      ${e.badge ? t`<span part="badge">${e.badge}</span>` : n}
      ${e.shortcut ? t`<kbd part="shortcut"
              >${m(e.shortcut, r.mac, r.keyNames)}</kbd
            >` : n}
      ${this.renderSubmenuArrow(e)}`;
	}
	renderMark(e) {
		let r = Z(this), i = r.selectable || r.multiple || e.type === "checkbox" || e.type === "switch" || e.type === "radio";
		return e.type === "switch" ? t`<span
        part="switch"
        aria-hidden="true"
        ?data-on=${r.isChecked(e)}
      ></span>` : i ? t`<span part="check" aria-hidden="true"
      >${r.isChecked(e) ? r.indicator === "dot" || e.type === "radio" ? "●" : "✓" : ""}</span
    >` : n;
	}
	renderSubmenuArrow(e) {
		let r = Z(this);
		return e.children ? t`<span aria-hidden="true"
      >${r.layout === "tree" ? r.path.includes(e.id) ? "▾" : "▸" : this.direction === "rtl" ? "‹" : "›"}</span
    >` : n;
	}
	confirming = "";
}, yn = class extends vn {
	entry(e, n, r) {
		let i = Z(this);
		if (e.type === "separator") return t`<li role="separator"></li>`;
		if (e.type === "label") return t`<li part="group-label" role="presentation">
        ${e.label}
      </li>`;
		let a = i.path.includes(e.id), o = {
			index: n,
			total: r,
			isOpen: a,
			role: this.getRole(e),
			isActive: i.active === e.id,
			click: this.createClickHandler(e),
			enter: this.createEnterHandler(e)
		}, s = e.href ? this.renderLink(e, o) : this.renderButton(e, o);
		return t`<li role="none" ?data-has-actions=${!!e.actions?.length}>
      ${s}${i.renderActions(e)}${this.renderSubmenu(e, a)}
    </li>`;
	}
	getRole(e) {
		let t = Z(this);
		return this.pattern === "listbox" ? "option" : e.type === "radio" ? "menuitemradio" : e.type === "checkbox" || e.type === "switch" || t.multiple ? "menuitemcheckbox" : t.selectable ? "menuitemradio" : "menuitem";
	}
	getCheckedState(e) {
		let t = Z(this), r = e.type === "checkbox" || e.type === "switch" || e.type === "radio";
		return this.pattern !== "listbox" && (r || t.selectable || t.multiple) ? String(t.isChecked(e)) : n;
	}
	createEnterHandler(e) {
		let t = Z(this);
		return () => {
			t.activate_(e.id, !1), clearTimeout(t.subTimer), t.layout !== "drilldown" && t.layout !== "tree" && (t.subTimer = setTimeout(() => {
				e.children ? t.openSubmenu(e.id, !1) : t.path = t.parentsOf(e.id);
			}, t.safeDelay));
		};
	}
	createClickHandler(e) {
		return (t) => {
			t.stopPropagation(), e.href && !e.disabled && (this.fire("navigate", { href: e.href }, !0) || t.preventDefault()), this.activateItem(e);
		};
	}
	handleActionKey(e, t, n) {
		e.key === "ArrowRight" && t.actions?.length && !t.children ? (e.preventDefault(), e.stopPropagation(), e.currentTarget.closest("li")?.querySelector("[part=\"action\"]")?.focus()) : n?.key(this, e, t);
	}
	renderLink(e, r) {
		let i = Z(this);
		return t`<a
          part="item"
          role=${r.role}
          id=${`item-${e.id}`}
          data-id=${e.id}
          ?data-active=${r.isActive}
          tabindex=${r.isActive ? "0" : "-1"}
          href=${e.href}
          target=${e.target ?? n}
          rel=${e.target === "_blank" ? "noopener" : n}
          title=${e.tooltip ?? n}
          @click=${r.click}
          @pointerenter=${r.enter}
          >${i.content_(e)}</a
        >`;
	}
	renderButton(e, r) {
		let i = Z(this), a = this.getCheckedState(e), o = this.feature("reorder");
		return t`<button
          type="button"
          part="item"
          role=${r.role}
          id=${`item-${e.id}`}
          data-id=${e.id}
          data-item-tone=${e.tone ?? (e.destructive ? "danger" : n)}
          ?data-selected=${!!e.selected}
          aria-current=${e.selected ? "true" : n}
          ?data-active=${r.isActive}
          tabindex=${r.isActive && i.focusMode === "roving" ? "0" : "-1"}
          aria-checked=${a}
          aria-roledescription=${e.type === "switch" ? "switch" : n}
          aria-selected=${this.pattern === "listbox" ? String(i.isChecked(e)) : n}
          aria-disabled=${e.disabled ? "true" : n}
          aria-haspopup=${e.children ? "menu" : n}
          aria-expanded=${e.children ? String(r.isOpen) : n}
          aria-posinset=${r.index + 1}
          aria-setsize=${r.total}
          title=${e.disabled ? e.disabledReason ?? n : e.tooltip ?? n}
          draggable=${i.reorderable ? "true" : n}
          @dragstart=${o && ((t) => o.dragStart(t, e))}
          @dragover=${o && ((e) => i.reorderable && e.preventDefault())}
          @drop=${o && ((t) => o.drop(this, t, e))}
          @keydown=${(t) => this.handleActionKey(t, e, o)}
          @click=${r.click}
          @pointerenter=${r.enter}
        >
          ${i.content_(e)}
        </button>`;
	}
	renderSubmenu(e, r) {
		let i = Z(this);
		return !e.children || !r ? n : i.layout === "list" ? t`<div part="submenu">${i.list(e.children, "menu")}</div>` : i.layout === "tree" ? t`<div part="tree-children">
          ${i.list(e.children, "group")}
        </div>` : n;
	}
}, bn = class extends yn {
	renderActions(e) {
		return e.actions?.length ? t`<span part="actions" role="group" aria-label=${e.label}>
      ${e.actions.map((t) => this.renderAction(e, t))}
    </span>` : n;
	}
	renderAction(e, r) {
		let i = Z(this).confirming === `${e.id}:${r.id}`;
		return t`<button
      type="button"
      part="action"
      tabindex="-1"
      data-action=${r.id}
      data-item=${e.id}
      data-item-tone=${r.tone ?? n}
      aria-label=${i ? r.confirmMessage ?? r.label : `${r.label}: ${e.label}`}
      @click=${(t) => this.handleActionClick(t, e, r, i)}
      @keydown=${(e) => this.handleActionNavigation(e)}
    >
      ${i ? r.confirmMessage ?? r.label : r.icon ?? r.label}
    </button>`;
	}
	handleActionClick(e, t, n, r) {
		let i = Z(this);
		e.stopPropagation(), n.confirmMessage && !r ? (i.confirming = `${t.id}:${n.id}`, this.requestUpdate()) : (i.confirming = "", this.fire("item-action", {
			id: t.id,
			action: n.id
		}), this.requestUpdate());
	}
	handleActionNavigation(e) {
		let t = Z(this), n = [...e.currentTarget.parentElement.querySelectorAll("[part=\"action\"]")], r = n.indexOf(e.currentTarget), i = e.key === "ArrowRight" ? n[r + 1] : e.key === "ArrowLeft" ? n[r - 1] : void 0;
		e.key === "ArrowRight" || e.key === "ArrowLeft" ? (e.preventDefault(), e.stopPropagation(), i ? i.focus() : e.key === "ArrowLeft" && this.focusMainItem(e)) : e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), t.confirming = "", this.requestUpdate(), this.focusMainItem(e)) : e.stopPropagation();
	}
	focusMainItem(e) {
		e.currentTarget.closest("li")?.querySelector("[part~=\"item\"]")?.focus();
	}
}, xn = class extends bn {
	list(e, r, i = 0, a = e.filter((e) => Z(this).reachable(e)).length) {
		let o = Z(this), s = /* @__PURE__ */ new Map();
		for (let t of e) {
			let e = t.group ?? "";
			s.set(e, [...s.get(e) ?? [], t]);
		}
		let c = i, l = (e) => o.entry(e, o.reachable(e) ? c++ : c, a);
		return t`<ul
      role=${r}
      tabindex="-1"
      aria-label=${o.label_()}
      aria-multiselectable=${r === "listbox" && o.multiple ? "true" : n}
      aria-activedescendant=${o.focusMode === "activedescendant" && o.active ? `item-${o.active}` : n}
    >
      ${[...s].map(([e, t]) => e ? this.renderGroup(e, t, l) : t.map(l))}
    </ul>`;
	}
	renderGroup(e, n, r) {
		let i = Z(this), a = i.collapsed.includes(e);
		return t`<li role="none">
      ${i.collapsible ? t`<button
              type="button"
              part="group-label"
              aria-expanded=${String(!a)}
              @click=${(t) => {
			t.stopPropagation(), i.collapsed = a ? i.collapsed.filter((t) => t !== e) : [...i.collapsed, e];
		}}
            >
              ${a ? "▸" : "▾"} ${e}
            </button>` : t`<div part="group-label" id=${`group-${e}`}>
              ${e}
            </div>`}
      <ul role="group" aria-label=${e} ?hidden=${a}>
        ${n.map(r)}
      </ul>
    </li>`;
	}
}, Sn = class extends xn {
	renderBody() {
		let e = Z(this);
		if (e.lazyPanel && !this.present && !this.inline) return n;
		let r = this.visibleItems(), i = this.pattern === "listbox" ? "listbox" : "menu", a = r.filter((t) => e.reachable(t)).length, o = this.renderPanelContent(r, i, a), s = _(e.source, e.active);
		return t`<div
      @keydown=${e.onListKey}
      ?data-sticky=${e.stickyHeadings}
      ?data-columns=${e.columns > 1}
      style=${u({ "--_columns": `${e.columns}` })}
    >
      ${this.feature("search")?.input(this)}
      ${this.renderBackButton()}
      ${this.renderSelectAll()}
      ${o}
      ${this.feature("search")?.createRow(this, r)}
      ${s?.tooltip ? t`<div part="preview" role="note">${s.tooltip}</div>` : n}
      ${e.note ? t`<div part="note" role="status">${e.note}</div>` : n}
      <slot></slot>
    </div>`;
	}
	renderPanelContent(e, n, r) {
		let i = Z(this);
		return this.error ? t`<div part="error" role="alert">
        ${this.error}
        <button type="button" @click=${() => void this.retry()}>
          ${this.text("popoverRetry")}
        </button>
      </div>` : this.loading ? t`<div part="loading" role="status">
        ${this.text("popoverLoading")}
      </div>` : e.length ? i.virtual ? this.renderFeature("virtual", e, n) : i.layout === "cascade" ? this.renderCascade(e, n) : i.loadMore ? this.renderFeature("remote", e, n, r) : i.list(e, n, 0, r) : t`<div part="empty">
        <slot name="empty"
          >${i.emptyMessage || this.text("popoverEmpty")}</slot
        >
      </div>`;
	}
	renderCascade(e, n) {
		let r = Z(this), i = [e, ...r.path.map((e) => _(r.source, e)?.children ?? [])];
		return t`<div part="cascade">
      ${i.map((e) => r.list(e, n))}
    </div>`;
	}
	renderBackButton() {
		let e = Z(this);
		return e.layout !== "drilldown" || !e.path.length ? n : t`<button
      type="button"
      part="item back"
      data-id="__back"
      @click=${(t) => {
			t.stopPropagation(), e.closeLevel();
		}}
    >
      ‹ ${this.text("popoverBack")}
    </button>`;
	}
	renderSelectAll() {
		let e = Z(this);
		return !e.selectAll || !e.multiple ? n : t`<button
      type="button"
      part="select-all"
      @click=${() => void this.toggleAll()}
    >
      ✓ ${this.format.number(e.values.length)} /
      ${this.format.number(e.source.length)}
    </button>`;
	}
}, Cn = class extends Sn {
	resolveAnchor() {
		return super.resolveAnchor() ?? this.renderRoot.querySelector("[part~=\"trigger\"]");
	}
	triggerElement() {
		return this.resolveAnchor();
	}
	renderTriggerSlot() {
		return super.renderTrigger();
	}
	renderTrigger() {
		let e = Z(this);
		if (this.querySelector(":scope > [slot=\"trigger\"]") || this.anchor) return super.renderTrigger();
		let n = this.getTriggerLabel(), r = this.renderToggle(n);
		if (!e.splitButton) return r;
		let i = _(e.source, e.lastAction || e.defaultAction);
		return t`<span part="split">
      <button
        type="button"
        part="main-action"
        ?disabled=${this.disabled}
        @click=${() => i && void this.activateItem(i)}
      >
        ${i?.label ?? n}
      </button>
      ${r}
    </span>`;
	}
	getTriggerLabel() {
		let e = Z(this), t = e.source.filter((t) => e.isChecked(t));
		return e.triggerRender ? e.triggerRender(t) : this.selectedLabel || e.placeholder || this.heading || "Menu";
	}
	renderToggle(e) {
		let r = Z(this);
		return t`<button
      type="button"
      part="trigger"
      aria-haspopup=${this.pattern === "listbox" ? "listbox" : "menu"}
      aria-expanded=${String(this.open)}
      aria-label=${r.splitButton ? "More options" : n}
      ?disabled=${this.disabled || r.busy}
      aria-busy=${r.busy ? "true" : n}
      title=${this.disabled && r.disabledReason ? r.disabledReason : n}
      @keydown=${(e) => {
			(e.key === "ArrowDown" || e.key === "ArrowUp") && (e.preventDefault(), r.initialFocus = e.key === "ArrowUp" ? "last" : r.initialFocus === "last" ? "first" : r.initialFocus, this.show("keyboard"));
		}}
    >
      ${r.splitButton ? n : e}
      ${r.triggerBadge ? t`<span part="badge">${r.triggerBadge}</span>` : n}
      <span aria-hidden="true">${r.busy ? "…" : "▾"}</span>
    </button>`;
	}
	async getBrandReport() {
		return (await r(this, "theming"))?.brandReport(this);
	}
	async getBrandTokensCss() {
		return (await r(this, "theming"))?.brandTokensCss(this) ?? "";
	}
}, wn = class extends Cn {
	static properties = {
		...X.properties,
		reorderable: { type: Boolean },
		virtual: { type: Boolean },
		itemHeight: {
			type: Number,
			attribute: "item-height"
		},
		itemTemplate: { attribute: !1 },
		formatValue: { attribute: !1 },
		keyNames: { attribute: !1 },
		registerShortcuts: {
			type: Boolean,
			attribute: "register-shortcuts"
		},
		loop: { converter: pn },
		initialFocus: { attribute: "initial-focus" },
		focusMode: { attribute: "focus-mode" },
		tabBehaviour: { attribute: "tab-behaviour" },
		focusableDisabled: {
			type: Boolean,
			attribute: "focusable-disabled"
		},
		indicator: {},
		surface: {},
		required: { type: Boolean },
		active: { state: !0 },
		query: { state: !0 },
		path: { state: !0 },
		loaded_: { state: !0 },
		scrolled: { state: !0 },
		collapsed: { state: !0 },
		note: { state: !0 }
	};
	constructor() {
		super(), Object.assign(this, {
			reorderable: !1,
			virtual: !1,
			itemHeight: 32,
			registerShortcuts: !1,
			loop: !0,
			initialFocus: "first",
			focusMode: "roving",
			tabBehaviour: "close",
			focusableDisabled: !1,
			indicator: "check",
			surface: "raised",
			required: !1,
			active: "",
			query: "",
			path: [],
			scrolled: 0,
			collapsed: []
		});
	}
}, Tn = class extends wn {
	static properties = {
		...wn.properties,
		storageKey: { attribute: "storage-key" },
		recent: { type: Boolean },
		maxRecent: {
			type: Number,
			attribute: "max-recent"
		},
		favorites: { attribute: !1 },
		searchable: { type: Boolean },
		filterFn: { attribute: !1 },
		ignoreAccents: {
			converter: pn,
			attribute: "ignore-accents"
		},
		loadItems: { attribute: !1 },
		debounce: { type: Number },
		minChars: {
			type: Number,
			attribute: "min-chars"
		},
		loadMore: { attribute: !1 },
		allowCreate: {
			type: Boolean,
			attribute: "allow-create"
		},
		createLabel: { attribute: "create-label" },
		emptyMessage: { attribute: "empty-message" },
		searchPlaceholder: { attribute: "search-placeholder" },
		submenuIcon: { attribute: "submenu-icon" },
		sortItems: {
			type: Boolean,
			attribute: "sort-items"
		},
		comparer: { attribute: !1 },
		stickyHeadings: {
			type: Boolean,
			attribute: "sticky-headings"
		},
		collapsible: { type: Boolean },
		layout: {},
		columns: { type: Number },
		maxDepth: {
			type: Number,
			attribute: "max-depth"
		},
		safeDelay: {
			type: Number,
			attribute: "safe-delay"
		}
	};
	constructor() {
		super(), Object.assign(this, {
			storageKey: "",
			recent: !1,
			maxRecent: 3,
			searchable: !1,
			ignoreAccents: !0,
			debounce: 0,
			minChars: 0,
			allowCreate: !1,
			createLabel: "",
			emptyMessage: "",
			searchPlaceholder: "",
			submenuIcon: "",
			sortItems: !1,
			stickyHeadings: !1,
			collapsible: !1,
			layout: "list",
			columns: 1,
			maxDepth: 5,
			safeDelay: 250
		});
	}
}, En = class extends Tn {
	static properties = {
		...Tn.properties,
		items: { attribute: !1 },
		placeholder: {},
		selectable: { type: Boolean },
		multiple: { type: Boolean },
		values: { attribute: !1 },
		defaultValue: { attribute: "default-value" },
		closeOnSelect: {
			converter: pn,
			attribute: "close-on-select"
		},
		brand: {},
		lazyPanel: {
			converter: pn,
			attribute: "lazy-panel"
		},
		menuBar: { attribute: "menu-bar" },
		hoverSwitch: {
			converter: pn,
			attribute: "hover-switch"
		},
		minSelected: {
			type: Number,
			attribute: "min-selected"
		},
		maxSelected: {
			type: Number,
			attribute: "max-selected"
		},
		limitMessage: { attribute: "limit-message" },
		selectAll: {
			type: Boolean,
			attribute: "select-all"
		},
		beforeChange: { attribute: !1 },
		triggerRender: { attribute: !1 },
		splitButton: {
			type: Boolean,
			attribute: "split-button"
		},
		defaultAction: { attribute: "default-action" },
		rememberLast: {
			type: Boolean,
			attribute: "remember-last"
		},
		triggerBadge: { attribute: "trigger-badge" },
		disabledReason: { attribute: "disabled-reason" },
		busy: { type: Boolean }
	};
	constructor() {
		super(), Object.assign(this, {
			placeholder: "",
			selectable: !1,
			multiple: !1,
			values: [],
			defaultValue: "",
			closeOnSelect: !0,
			minSelected: 0,
			maxSelected: 0,
			limitMessage: "",
			selectAll: !1,
			splitButton: !1,
			defaultAction: "",
			menuBar: "",
			brand: "",
			lazyPanel: !0,
			hoverSwitch: !0,
			rememberLast: !1,
			triggerBadge: "",
			disabledReason: "",
			busy: !1
		});
	}
}, Q = class extends En {
	static formAssociated = !0;
	static features = i({
		...X.features,
		search: {
			props: {
				searchable: !1,
				allowCreate: !1
			},
			load: () => import("./warui-search2.mjs")
		},
		remote: {
			props: {
				loadItems: void 0,
				loadMore: void 0
			},
			load: () => import("./warui-remote2.mjs")
		},
		reorder: {
			props: { reorderable: !1 },
			load: () => import("./warui-reorder2.mjs")
		},
		theming: {
			props: { brand: "" },
			load: () => import("./warui-theming.mjs")
		},
		virtual: {
			props: { virtual: !1 },
			load: () => import("./warui-virtual.mjs")
		},
		storage: {
			props: {
				storageKey: "",
				recent: !1
			},
			load: () => import("./warui-storage.mjs")
		}
	});
	static styles = [X.styles, an];
	constructor() {
		super(), Object.assign(this, {
			placement: "bottom-start",
			variant: "menu",
			pattern: "menu",
			offset: 4,
			transition: "fade",
			duration: 100
		});
	}
	connectedCallback() {
		let e = Z(this);
		super.connectedCallback(), this.defaultValue && !this.value && (this.value = this.defaultValue), this.feature("storage")?.restore(this, !0);
		let t = (t) => {
			if (!this.registerShortcuts || this.disabled) return;
			let n = (r) => r.some((r) => r.children ? n(r.children) : !r.shortcut || r.disabled || !h(t, r.shortcut, e.mac) ? !1 : (t.preventDefault(), this.activateItem(r), !0));
			n(e.source);
		}, n = this, r = () => void dn(n), i = (e) => {
			let t = this.triggerElement();
			t && e.composedPath().includes(t) && (fn(n, e.key, getComputedStyle(this).direction === "rtl").then((t) => t && e.preventDefault()), this.menuBar && (e.key === "ArrowLeft" || e.key === "ArrowRight") && e.preventDefault());
		};
		this.addEventListener("pointerenter", r), this.addEventListener("keydown", i), this.disposables.add(() => {
			this.removeEventListener("pointerenter", r), this.removeEventListener("keydown", i);
		}), this.disposables.add(cn(this.ownerDocument, t));
	}
	disconnectedCallback() {
		let e = Z(this);
		clearTimeout(e.typeTimer), clearTimeout(e.subTimer), this.feature("remote")?.release(this), super.disconnectedCallback();
	}
	willUpdate(e) {
		let t = Z(this);
		super.willUpdate(e), e.has("items") && (t.loaded_ = void 0, this.feature("remote")?.clear(this)), e.has("open") && !this.open && (t.path = [], t.query = "", t.note = ""), e.has("open") && this.open && this.feature("remote")?.reopen(this);
	}
	updated(e) {
		let t = Z(this);
		if (super.updated(e), e.has("brand") && this.feature("theming")?.applyBrand(this), (e.has("anchor") || !this.hasUpdated) && this.rebind(), this.feature("remote")?.sync(this), this.feature("storage")?.restore(this), [
			"value",
			"values",
			"name"
		].some((t) => e.has(t))) {
			if (this.multiple) {
				let e = new FormData();
				for (let t of this.values) e.append(this.name, t);
				t.internals?.setFormValue?.(e);
			} else t.internals?.setFormValue?.(this.value);
		}
	}
};
a("dropdown", Q);
// packages/components/dist/components/context-menu/context-menu-styles.js
var Dn = [Q.styles, e`
    :host {
      --war-dropdown-background: var(
        --war-context-bg,
        var(--war-color-surface)
      );
      --war-dropdown-border-color: var(
        --war-context-border,
        var(--war-color-border)
      );
      --war-popover-shadow: var(
        --war-context-shadow,
        0 0.25rem 1rem color-mix(in srgb, CanvasText 18%, transparent)
      );
      --war-dropdown-min-width: var(--war-context-min-width, 12rem);
      --war-popover-max-width: var(--war-context-max-width, 22rem);
      --war-popover-z-index: var(--war-context-z-index, 1000);
      --war-dropdown-item-height: var(--war-context-item-min-height, 2rem);
      --war-dropdown-highlight: var(
        --war-context-accent,
        var(--war-color-surface-subtle)
      );
      --_duration: var(--war-context-transition-duration, 100ms);
    }
    [part~='item'][data-active] {
      color: var(--war-context-accent-foreground, inherit);
    }
    [part~='item']:focus-visible {
      outline-color: var(
        --war-context-focus-ring-color,
        var(--war-color-focus-ring)
      );
      outline-offset: var(--war-context-focus-ring-offset, -2px);
    }
    [data-item-tone='danger'] {
      color: var(--war-context-destructive-color, var(--war-color-danger));
    }
    [aria-checked='true'] {
      background: var(--war-context-selected-bg, transparent);
    }
    [role='separator'] {
      border-block-start-color: var(
        --war-context-divider-color,
        var(--war-color-border)
      );
    }
    [part='group-label'] {
      color: var(
        --war-context-group-label-color,
        var(--war-color-on-surface-muted)
      );
    }
    :host([stagger]) li {
      animation: war-context-in 150ms both;
    }
    @keyframes war-context-in {
      from {
        opacity: 0;
        transform: translateY(0.25rem);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host([stagger]) li {
        animation: none;
      }
    }
    @media print {
      :host(:not([print-mode='default'])) [part='panel'] {
        display: none !important;
      }
    }
  `];
// packages/components/dist/components/context-menu/context-menu-host.js
function $(e) {
	return e;
}
// packages/components/dist/components/context-menu/context-menu-base-state.js
var On = class extends Q {
	lastCommand = "";
	contrastWarned = !1;
	pending = "";
	undoStack;
	loadingChildren = /* @__PURE__ */ new Set();
}, kn = class extends On {
	pointAt(e) {
		let t = e, n = t.composedPath()[0];
		(this.has_("contextmenu") || this.has_("longpress")) && (this.capture(n), this.anchorPoint = t.clientX || t.clientY ? {
			x: t.clientX,
			y: t.clientY
		} : void 0);
	}
	bindOwnTriggers() {
		let e = (e) => {
			e.composedPath().some((e) => e instanceof Element && e.matches("[part=\"panel\"]")) || (this.has_("contextmenu") || this.has_("longpress")) && (this.pointAt(e), this.open && e.type === "pointerdown" && e.button === 0 && this.hide("outside"));
		}, t = (e) => {
			let { key: t, shiftKey: n } = e;
			(t === "ContextMenu" || n && t === "F10") && (this.anchorPoint = void 0);
		};
		this.addEventListener("contextmenu", e, !0), this.addEventListener("pointerdown", e, !0), this.addEventListener("keydown", t, !0), this.disposables.add(() => {
			this.removeEventListener("contextmenu", e, !0), this.removeEventListener("pointerdown", e, !0), this.removeEventListener("keydown", t, !0);
		});
	}
	bindDelegatedTrigger() {
		let e = $(this), t = this.ownerDocument, n = (t) => {
			if (!e.targets || this.disabled) return;
			let n = t.composedPath()[0].closest?.(e.targets);
			n && (t.preventDefault(), this.pointAt(t), this.hide("group").then(async () => {
				this.anchor = n, await this.show("contextmenu");
			}));
		};
		t.addEventListener("contextmenu", n), this.disposables.add(() => t.removeEventListener("contextmenu", n));
	}
	bindContrastWarning() {
		let e = $(this), t = () => {
			globalThis.process?.env?.NODE_ENV === "production" || e.contrastWarned || e.contrastReport().then((t) => {
				let n = t.filter((e) => !e.pass);
				n.length && !e.contrastWarned && (e.contrastWarned = !0, console.warn(`war-context-menu: contrast below WCAG AA: ${n.map((e) => `${e.name} ${e.ratio}:1 (needs ${e.required}:1)`).join("; ")}`));
			});
		};
		this.addEventListener("war-after-open", t), this.disposables.add(() => this.removeEventListener("war-after-open", t));
	}
	has_(e) {
		return this.trigger.split(/[\s|]+/).includes(e);
	}
	capture(e, t) {
		let n = $(this);
		n.contextData = t ?? { ...e.closest("[data-context]")?.dataset }, n.contextItems && (n.items = n.contextItems(n.contextData));
	}
}, An = class extends kn {
	async contrastReport() {
		return (await r(this, "diagnostics"))?.contrastReport(this) ?? [];
	}
	async openAt(e, t, n) {
		let r = $(this);
		if (!Number.isFinite(e) || !Number.isFinite(t)) return console.warn(`war-context-menu: invalid coordinates ${e}, ${t}`), !1;
		n !== void 0 && (r.contextData = n, r.contextItems && (r.items = r.contextItems(n))), this.anchorPoint = {
			x: e,
			y: t
		};
		let i = await this.show("api");
		return await this.reposition(), i;
	}
	openForElement(e) {
		return $(this).capture(e), this.anchorPoint = void 0, this.anchor = e, this.show("api");
	}
	async validate() {
		return (await r(this, "diagnostics"))?.validate(this) ?? [];
	}
	async run(e, t, n) {
		try {
			return await t?.(n), !0;
		} catch (t) {
			return this.fire("action-error", {
				id: e.id,
				error: String(t)
			}), !1;
		}
	}
}, jn = class extends An {
	constructor() {
		super(), Object.assign(this, {
			trigger: "contextmenu longpress",
			placement: "right-start",
			offset: 2,
			targets: "",
			confirmDestructive: !1,
			confirmLabel: "",
			undoLabel: "",
			selectionCount: 0,
			stagger: 0,
			returnFocus: !0
		});
	}
	static features = i({
		...Q.features,
		diagnostics: {
			props: [],
			load: () => import("./warui-diagnostics2.mjs")
		}
	});
	static properties = {
		...Q.properties,
		targets: {},
		contextItems: { attribute: !1 },
		contextData: { attribute: !1 },
		confirmDestructive: {
			type: Boolean,
			attribute: "confirm-destructive"
		},
		confirmLabel: { attribute: "confirm-label" },
		undoLabel: { attribute: "undo-label" },
		selectionCount: {
			type: Number,
			attribute: "selection-count"
		},
		stagger: { type: Number }
	};
	static styles = Dn;
	connectedCallback() {
		let e = $(this);
		super.connectedCallback(), e.bindOwnTriggers(), e.bindDelegatedTrigger(), e.bindContrastWarning();
	}
	visibleItems(e) {
		let t = $(this), n = /* @__PURE__ */ new Set(), r = super.visibleItems(e).filter((e) => {
			let t = !!e && !!e.id && !n.has(e.id) && !e.hidden;
			return t && n.add(e.id), t && e.load && (e.children ??= []), t;
		}), i = [];
		return this.selectionCount > 1 && i.push({
			id: "__count",
			type: "label",
			label: `${this.format.number(this.selectionCount)} ✓`
		}), t.undoStack && !e && r.push({
			id: "__undo",
			label: this.undoLabel || `↶ ${t.undoStack.item.label}`
		}), [...i, ...r];
	}
	async activateItem(e) {
		let t = $(this), n = typeof e == "string" ? e : e.id;
		if (n === "__undo" && t.undoStack) {
			let { item: e, context: n } = t.undoStack;
			t.undoStack = void 0, await t.run(e, e.undo, n), this.hide("select");
			return;
		}
		let r = typeof e == "string" ? this.visibleItems().find((e) => e.id === n) : e;
		if (r) {
			if (!r.disabled && !r.children && !r.load) {
				if (!this.fire("before-select", { id: n }, !0)) return;
				if (this.confirmDestructive && r.tone === "danger" && t.pending !== n) {
					t.pending = n, this.warn(this.confirmLabel || `${r.label}? ↵`);
					return;
				}
			}
			t.pending = "", r.load ? this.openSubmenu(r.id, !0) : (await super.activateItem(r), r.disabled || r.children || r.action && (this.lastCommand = r.id, await t.run(r, r.action, this.contextData) && r.undo && (t.undoStack = {
				item: r,
				context: this.contextData
			})));
		}
	}
	openSubmenu(e, t) {
		let n = $(this), r = (t) => {
			for (let n of t) {
				if (n.id === e) return n;
				let t = n.children && r(n.children);
				if (t) return t;
			}
		}, i = r(this.source);
		if (i?.load && !i.children?.length) {
			if (n.loadingChildren.has(e)) return;
			n.loadingChildren.add(e), i.children = [{
				id: `${e}-loading`,
				label: "…",
				disabled: !0
			}], i.load().catch((t) => (this.fire("action-error", {
				id: e,
				error: String(t)
			}), [])).then((r) => {
				i.children = r, n.loadingChildren.delete(e), this.requestUpdate(), t && super.openSubmenu(e, !0);
			});
		}
		super.openSubmenu(e, t);
	}
	willUpdate(e) {
		let t = $(this);
		super.willUpdate(e), e.has("open") && !this.open && (t.pending = "");
	}
	updated(e) {
		super.updated(e), this.stagger && this.renderRoot.querySelectorAll("li").forEach((e, t) => {
			e.style.animationDelay = `${t * this.stagger}ms`;
		});
	}
	renderTrigger() {
		return super.renderTriggerSlot();
	}
};
a("context-menu", jn);
export { ft as _, Lt as a, jt as c, ht as d, wt as f, _t as g, Ct as h, X as i, G as l, yt as m, Q as n, zt as o, gt as p, ln as r, At as s, jn as t, St as u, vt as v, bt as y };
