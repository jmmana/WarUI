import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { i as r, t as i } from "./warui-features.mjs";
import { t as a } from "./warui-registration.mjs";
import { t as o } from "./warui-cssom-style.mjs";
import { t as s } from "./warui-war-element.mjs";
import { t as c } from "./warui-localize-controller.mjs";
import { t as l } from "./warui-scroll-lock.mjs";
import { t as u } from "./warui-war-ui-config.mjs";
import { Sn as d, q as f } from "./warui-window.mjs";
import { a as p, i as m, n as h, r as g, t as _ } from "./warui-dropdown-model.mjs";
// ../button-shell/node_modules/.pnpm/@floating-ui+utils@0.2.12/node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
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
// ../button-shell/node_modules/.pnpm/@floating-ui+core@1.8.0/node_modules/@floating-ui/core/dist/floating-ui.core.mjs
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
// ../button-shell/node_modules/.pnpm/@floating-ui+utils@0.2.12/node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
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
function z(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = H(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function Ae(e) {
	return /^(table|td|th)$/.test(P(e));
}
function je(e) {
	try {
		if (e.matches(":popover-open")) return !0;
	} catch {}
	try {
		return e.matches(":modal");
	} catch {
		return !1;
	}
}
var Me = /transform|translate|scale|rotate|perspective|filter/, Ne = /paint|layout|strict|content/, B = (e) => !!e && e !== "none", Pe;
function Fe(e) {
	let t = L(e) ? H(e) : e;
	return B(t.transform) || B(t.translate) || B(t.scale) || B(t.rotate) || B(t.perspective) || !Le() && (B(t.backdropFilter) || B(t.filter)) || Me.test(t.willChange || "") || Ne.test(t.contain || "");
}
function Ie(e) {
	let t = U(e);
	for (; R(t) && !V(t);) {
		if (Fe(t)) return t;
		if (je(t)) return null;
		t = U(t);
	}
	return null;
}
function Le() {
	return Pe ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none"), Pe;
}
function V(e) {
	return /^(html|body|#document)$/.test(P(e));
}
function H(e) {
	return F(e).getComputedStyle(e);
}
function Re(e) {
	return L(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function U(e) {
	if (P(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || ke(e) && e.host || I(e);
	return ke(t) ? t.host : t;
}
function ze(e) {
	let t = U(e);
	return V(t) ? (e.ownerDocument || e).body : R(t) && z(t) ? t : ze(t);
}
function W(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = ze(e), i = r === e.ownerDocument?.body, a = F(r);
	if (i) {
		let e = Be(a);
		return t.concat(a, a.visualViewport || [], z(r) ? r : [], e && n ? W(e) : []);
	}
	return t.concat(r, W(r, [], n));
}
function Be(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
// ../button-shell/node_modules/.pnpm/@floating-ui+dom@1.8.0/node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function Ve(e) {
	let t = H(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = R(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = x(n) !== a || x(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function He(e) {
	return L(e) ? e : e.contextElement;
}
function G(e) {
	let t = He(e);
	if (!R(t)) return C(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = Ve(t), o = (a ? x(n.width) : n.width) / r, s = (a ? x(n.height) : n.height) / i;
	return o && Number.isFinite(o) || (o = 1), s && Number.isFinite(s) || (s = 1), {
		x: o,
		y: s
	};
}
var Ue = /*#__PURE__*/ C(0);
function We(e) {
	let t = F(e);
	return !Le() || !t.visualViewport ? Ue : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function Ge(e, t, n) {
	return t === void 0 && (t = !1), !!n && t && n === F(e);
}
function K(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = He(e), o = C(1);
	t && (r ? L(r) && (o = G(r)) : o = G(e));
	let s = Ge(a, n, r) ? We(a) : C(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = F(a), t = L(r) ? F(r) : r, n = e, i = Be(n);
		for (; i && t !== n;) {
			let e = G(i), t = i.getBoundingClientRect(), r = H(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = F(i), i = Be(n);
		}
	}
	return de({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function Ke(e, t) {
	let n = Re(e).scrollLeft;
	return t ? t.left + n : K(I(e)).left + n;
}
function qe(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - Ke(e, n),
		y: n.top + t.scrollTop
	};
}
function Je(e) {
	let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = I(r), s = t ? je(t.floating) : !1;
	if (r === o || s && a) return n;
	let c = {
		scrollLeft: 0,
		scrollTop: 0
	}, l = C(1), u = C(0), d = R(r);
	if ((d || !a) && ((P(r) !== "body" || z(o)) && (c = Re(r)), d)) {
		let e = K(r);
		l = G(r), u.x = e.x + r.clientLeft, u.y = e.y + r.clientTop;
	}
	let f = o && !d && !a ? qe(o, c) : C(0);
	return {
		width: n.width * l.x,
		height: n.height * l.y,
		x: n.x * l.x - c.scrollLeft * l.x + u.x + f.x,
		y: n.y * l.y - c.scrollTop * l.y + u.y + f.y
	};
}
function Ye(e) {
	return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function Xe(e) {
	let t = Re(e), n = e.ownerDocument.body, r = b(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = b(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + Ke(e), o = -t.scrollTop;
	return H(n).direction === "rtl" && (a += b(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
var Ze = 25;
function Qe(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = F(e), a = I(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !Le() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	if (Ke(a) <= 0) {
		let e = a.ownerDocument, t = e.body, n = getComputedStyle(t), r = e.compatMode === "CSS1Compat" && parseFloat(n.marginLeft) + parseFloat(n.marginRight) || 0, i = Math.abs(a.clientWidth - t.clientWidth - r), o = getComputedStyle(a).scrollbarGutter === "stable both-edges" ? i / 2 : i;
		o <= Ze && (s -= o);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function $e(e, t) {
	let n = K(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = G(e);
	return {
		width: e.clientWidth * a.x,
		height: e.clientHeight * a.y,
		x: i * a.x,
		y: r * a.y
	};
}
function et(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = Qe(e, n, t);
	else if (t === "document") r = Xe(I(e));
	else if (L(t)) r = $e(t, n);
	else {
		let n = We(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return de(r);
}
function tt(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = W(e, [], !1).filter((e) => L(e) && P(e) !== "body"), i = null, a = H(e).position === "fixed", o = a ? U(e) : e;
	for (; L(o) && !V(o);) {
		let e = H(o), t = Fe(o), n = i ? i.position : a ? "fixed" : "";
		!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, o = U(o);
	}
	return t.set(e, r), r;
}
function nt(e) {
	let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? je(t) ? [] : tt(t, this._c) : [].concat(n), r], o = et(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
	for (let e = 1; e < a.length; e++) {
		let n = et(t, a[e], i);
		s = b(n.top, s), c = y(n.right, c), l = y(n.bottom, l), u = b(n.left, u);
	}
	return {
		width: c - u,
		height: l - s,
		x: u,
		y: s
	};
}
function rt(e) {
	let { width: t, height: n } = Ve(e);
	return {
		width: t,
		height: n
	};
}
function it(e, t, n) {
	let r = R(t), i = I(t), a = n === "fixed", o = K(e, !0, a, t), s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = C(0);
	if ((r || !a) && ((P(t) !== "body" || z(i)) && (s = Re(t)), r)) {
		let e = K(t, !0, a, t);
		c.x = e.x + t.clientLeft, c.y = e.y + t.clientTop;
	}
	!r && i && (c.x = Ke(i));
	let l = i && !r && !a ? qe(i, s) : C(0);
	return {
		x: o.left + s.scrollLeft - c.x - l.x,
		y: o.top + s.scrollTop - c.y - l.y,
		width: o.width,
		height: o.height
	};
}
function at(e) {
	return H(e).position === "static";
}
function ot(e, t) {
	if (!R(e) || H(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return I(e) === n && (n = n.ownerDocument.body), n;
}
function st(e, t) {
	let n = F(e);
	if (je(e)) return n;
	if (!R(e)) {
		let t = U(e);
		for (; t && !V(t);) {
			if (L(t) && !at(t)) return t;
			t = U(t);
		}
		return n;
	}
	let r = ot(e, t);
	for (; r && Ae(r) && at(r);) r = ot(r, t);
	return r && V(r) && at(r) && !Fe(r) ? n : r || Ie(e) || n;
}
var ct = async function(e) {
	let t = this.getOffsetParent || st, n = await (0, this.getDimensions)(e.floating);
	return {
		reference: it(e.reference, await t(e.floating), e.strategy),
		floating: {
			x: 0,
			y: 0,
			width: n.width,
			height: n.height
		}
	};
};
function lt(e) {
	return H(e).direction === "rtl";
}
var ut = {
	convertOffsetParentRelativeRectToViewportRelativeRect: Je,
	getDocumentElement: I,
	getClippingRect: nt,
	getOffsetParent: st,
	getElementRects: ct,
	getClientRects: Ye,
	getDimensions: rt,
	getScale: G,
	isElement: L,
	isRTL: lt
};
function dt(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function ft(e, t, n) {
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
			if (!dt(l, e.getBoundingClientRect())) return s();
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
function pt(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = He(e), u = i || a ? [...l ? W(l) : [], ...t ? W(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? ft(l, n, a) : null, f = -1, p = null;
	o && (p = new ResizeObserver((e) => {
		let [r] = e;
		r && r.target === l && p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
			var e;
			(e = p) == null || e.observe(t);
		})), n();
	}), l && !c && p.observe(l), t && p.observe(t));
	let m, h = c ? K(e) : null;
	c && g();
	function g() {
		let t = K(e);
		h && !dt(h, t) && n(), h = t, m = requestAnimationFrame(g);
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && cancelAnimationFrame(m);
	};
}
var mt = pe, ht = Ce, gt = we, _t = _e, vt = Ee, yt = be, bt = ge, xt = Te, St = (e, t, n) => {
	let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
		...ut,
		...i.platform,
		_c: r
	};
	return he(e, t, {
		...i,
		platform: a
	});
}, Ct = class {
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
}, wt = /* @__PURE__ */ new WeakMap();
function q(e) {
	let t = wt.get(e);
	return t || (t = new Ct(), wt.set(e, t)), t;
}
// packages/components/dist/components/popover/popover-format.js
function Tt(e, t = {}) {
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
var Et = {
	a: "á",
	e: "é",
	i: "í",
	o: "ó",
	u: "ú",
	c: "ç",
	n: "ñ",
	y: "ý"
};
function Dt(e) {
	return `⟦${e.replace(/[aeioucny]/g, (e) => Et[e] ?? e)}${"~".repeat(Math.ceil(e.length / 3))}⟧`;
}
function Ot(e, t) {
	let n = t.createElement("template");
	n.innerHTML = e;
	let r = n.content;
	r.querySelectorAll("script,style,iframe,object,embed,link,meta,base,form").forEach((e) => e.remove());
	for (let e of r.querySelectorAll("*")) for (let { name: t, value: n } of [...e.attributes]) (t.startsWith("on") || t === "srcdoc" || /^(javascript|vbscript|data:text)/i.test(n.replace(/[\u0000- ]/g, ""))) && e.removeAttribute(t);
	return r;
}
// packages/components/dist/components/popover/popover-styles.js
var kt = e`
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
`;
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
// packages/components/dist/components/popover/war-popover.js
d("popover", "en", f);
var Mt = "button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex=\"-1\"])", Y = {
	fromAttribute: (e) => e !== "false",
	toAttribute: (e) => e ? null : "false"
}, X = /* @__PURE__ */ new Map(), Nt = /* @__PURE__ */ new Map(), Pt = /* @__PURE__ */ new Map(), Ft = 0, It = 0, Z = class extends s {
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
		flip: { converter: Y },
		shift: { converter: Y },
		collisionPadding: {
			type: Number,
			attribute: "collision-padding"
		},
		arrow: { type: Boolean },
		arrowSize: {
			type: Number,
			attribute: "arrow-size"
		},
		arrowStyle: { attribute: "arrow-style" },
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
			converter: Y,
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
		cache: { converter: Y },
		loading: { type: Boolean },
		error: {},
		pattern: {},
		items: { attribute: !1 },
		actions: { attribute: !1 },
		media: {},
		mediaAlt: { attribute: "media-alt" },
		size: { reflect: !0 },
		density: { reflect: !0 },
		closable: { type: Boolean },
		closeOnOutside: {
			converter: Y,
			attribute: "close-on-outside"
		},
		closeOnEscape: {
			converter: Y,
			attribute: "close-on-escape"
		},
		autoFocus: {
			type: Boolean,
			attribute: "auto-focus"
		},
		returnFocus: {
			converter: Y,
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
			converter: Y,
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
		announce: {},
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
		description: {},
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
	static styles = [s.styles, kt];
	eventLog = [];
	localize = new c(this);
	uid = `war-popover-${++It}`;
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
			arrowStyle: "point",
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
			error: "",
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
			announce: "off",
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
			description: "",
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
	static registerPopover(e, t) {
		Nt.set(e, t);
	}
	static openByName(e, t) {
		let n = X.get(e), r = Nt.get(e);
		if (!n && r && (n = document.createElement("war-popover"), Object.assign(n, { trigger: "manual" }, r, { name: e }), document.body.append(n), X.set(e, n)), n) return t && (n.anchor = t), n.show(), n;
	}
	text(e, t) {
		let n = this.messages?.[e] ?? u.get().i18n?.[e];
		n === void 0 && (n = this.localize.message(e, t));
		for (let [e, r] of Object.entries(t ?? {})) n = n.split(`{${e}}`).join(String(r));
		return this.pseudoLocale ? Dt(n) : n;
	}
	get format() {
		return Tt(this.localize.locale, {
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
	connectedCallback() {
		super.connectedCallback(), this.unsubscribeConfig = u.subscribe(() => this.requestUpdate()), Ft++, this.name && X.set(this.name, this), this.updateComplete.then(() => {
			this.isConnected && (this.bindAnchor(), this.bound = !0, this.defaultOpen ? this.request(!0, "load") : this.openOnLoad && !this.dismissedBefore() && (this.openTimer = setTimeout(() => void this.show("load"), this.openDelay)), this.open && !this.present && this.mount());
		});
	}
	disconnectedCallback() {
		this.unsubscribeConfig?.(), this.unsubscribeConfig = void 0, Ft--, X.get(this.name) === this && X.delete(this.name), this.clearTimers(), this.bound = !1, this.unbindAnchor(), this.unmount(!0), this.abort?.abort(), super.disconnectedCallback();
	}
	destroy() {
		this.remove();
	}
	clearTimers() {
		clearTimeout(this.openTimer), clearTimeout(this.closeTimer), clearTimeout(this.phaseTimer), clearTimeout(this.autoTimer);
	}
	async show(e = "api") {
		if (clearTimeout(this.closeTimer), this.open) return !0;
		if (this.disabled || this.anchorDisabled()) return this.fire("blocked", { reason: "disabled" }), !1;
		if (!this.fire("before-open", {
			open: !0,
			reason: e
		}, !0)) return this.fire("blocked", { reason: "cancelled" }), !1;
		if (this.canOpen) {
			let e = !1;
			try {
				e = await this.canOpen();
			} catch {
				e = !1;
			}
			if (!e) return this.fire("blocked", { reason: "rule" }), !1;
		}
		return this.request(!0, e), await this.settled(), this.open;
	}
	async hide(e = "api") {
		return clearTimeout(this.openTimer), this.open ? !this.fire("before-close", {
			open: !1,
			reason: e
		}, !0) || this.guard && !await this.guard(e) ? !1 : (this.request(!1, e), await this.settled(), !this.open) : !0;
	}
	toggle(e = "api") {
		return this.open ? this.hide(e) : this.show(e);
	}
	request(e, t) {
		this.reason = t, this.controlled || (this.open = e), this.fire("open-change", {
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
		if (!this.persistKey) return !1;
		try {
			let e = Number(localStorage.getItem(`war-popover:${this.persistKey}`) ?? NaN);
			return Number.isNaN(e) ? !1 : !this.persistDays || this.now() - e < this.persistDays * 864e5;
		} catch {
			return !1;
		}
	}
	resetPersistence() {
		try {
			localStorage.removeItem(`war-popover:${this.persistKey}`);
		} catch {}
	}
	get panel() {
		return this.renderRoot.querySelector("[part=\"panel\"]");
	}
	resolveAnchor() {
		let e = this.steps?.[this.stepIndex]?.anchor ?? this.anchor;
		return e instanceof Element ? e : e && e !== "selection" ? this.getRootNode().querySelector(e) ?? this.ownerDocument.querySelector(e) : this.querySelector(":scope > [slot=\"trigger\"]");
	}
	anchorDisabled() {
		return !!this.anchorElement?.matches(":disabled, [aria-disabled=\"true\"]");
	}
	unbindAnchor() {
		for (let e of this.anchorCleanup.splice(0)) e();
		this.anchorElement = null;
	}
	listen(e, t, n, r, i = !1) {
		t.addEventListener(n, r, i), e.push(() => t.removeEventListener(n, r, i));
	}
	has(e) {
		return this.trigger.split(/[\s|]+/).includes(e);
	}
	later(e, t) {
		if (clearTimeout(this.openTimer), clearTimeout(this.closeTimer), e) {
			let e = this.group && Date.now() - (Pt.get(this.group) ?? 0) < this.skipDelay ? 0 : this.openDelay;
			e <= 0 ? this.show(t) : this.openTimer = setTimeout(() => void this.show(t), e);
		} else this.pinned || (this.closeTimer = setTimeout(() => void this.hide(t), this.closeDelay));
	}
	bindAnchor() {
		this.unbindAnchor();
		let e = this.anchorCleanup;
		if (this.anchor === "selection") {
			this.bindSelection(e);
			return;
		}
		let t = this.resolveAnchor();
		if (this.anchorElement = t, !t) return;
		this.variant !== "tooltip" && !this.has("manual") && t.setAttribute("aria-haspopup", this.pattern === "none" ? "dialog" : this.pattern);
		let n = !1, r = !1, i, a = !1, o = {
			x: 0,
			y: 0
		};
		this.listen(e, t, "pointerdown", (e) => {
			n = e.pointerType === "touch", r = !0, a = !1, o = {
				x: e.clientX,
				y: e.clientY
			}, this.has("longpress") && (i = setTimeout(() => {
				a = !0, navigator.vibrate?.(10), this.show("longpress");
			}, this.pressDelay));
		});
		let s = () => clearTimeout(i);
		this.listen(e, t, "pointermove", (e) => {
			Math.hypot(e.clientX - o.x, e.clientY - o.y) > 10 && s();
		}), this.listen(e, t, "pointerup", () => {
			s(), setTimeout(() => r = !1);
		}), this.listen(e, t, "pointercancel", s), e.push(s), this.listen(e, t, "click", (e) => {
			if (r = !1, a) {
				a = !1;
				return;
			}
			let t = this.has("hover") && n;
			(this.has("click") || t) && (e.preventDefault(), clearTimeout(this.openTimer), this.open && this.has("hover") && this.has("click") && !this.pinned ? this.pinned = !0 : this.open ? this.hide("click") : (this.pinned = this.has("click"), this.show("click")));
		}), this.listen(e, t, "keydown", (e) => {
			if (!t.matches("button, a[href], input, select, summary") && this.has("click") && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), this.toggle("keyboard")), (this.has("contextmenu") || this.has("longpress")) && (e.key === "ContextMenu" || e.shiftKey && e.key === "F10") && (e.preventDefault(), this.show("keyboard")), e.key === "Tab" && !e.shiftKey && this.tabInto && this.open) {
				let t = this.focusables()[0];
				t && (e.preventDefault(), t.focus());
			}
		}), this.listen(e, t, "contextmenu", (e) => {
			this.has("contextmenu") && (e.preventDefault(), this.show("contextmenu"));
		}), this.listen(e, t, "pointerenter", (e) => {
			this.has("hover") && e.pointerType !== "touch" && this.later(!0, "hover");
		}), this.listen(e, t, "pointerleave", (e) => {
			this.has("hover") && e.pointerType !== "touch" && this.later(!1, "hover");
		}), this.listen(e, t, "focusin", () => {
			this.has("focus") && !this.restoring && (r && this.has("click") || this.show("focus"));
		}), this.listen(e, t, "focusout", (e) => {
			this.has("focus") && !this.pinned && (this.containsNode(e.relatedTarget) || this.hide("blur"));
		});
	}
	bindSelection(e) {
		let t = this.ownerDocument, n;
		this.listen(e, t, "selectionchange", () => {
			clearTimeout(n), n = setTimeout(() => {
				let e = t.getSelection(), n = this.parentElement;
				e && !e.isCollapsed && n?.contains(e.anchorNode) ? (this.selectionRect = e.getRangeAt(0).getBoundingClientRect(), this.open ? this.reposition() : this.show("selection")) : this.open && !this.containsNode(t.activeElement) && this.hide("blur");
			}, 100);
		}), e.push(() => clearTimeout(n));
	}
	containsNode(e) {
		return e ? this.contains(e) || !!this.shadowRoot?.contains(e) : !1;
	}
	reference() {
		let e = this.anchor === "selection" ? this.selectionRect : this.anchorRect ?? (this.anchorPoint && {
			...this.anchorPoint,
			width: 0,
			height: 0
		});
		if (e) {
			let { x: t, y: n, width: r, height: i } = e;
			return { getBoundingClientRect: () => new DOMRect(t, n, r, i) };
		}
		return this.anchorElement ?? this.resolveAnchor() ?? this;
	}
	effectiveDensity() {
		let e = this.density ?? u.get().density;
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
		let e = this.panel, t = this.reference();
		if (!e || !t || !this.present || this.inline) return;
		let n = this.sheetBelow > 0 && (this.ownerDocument.defaultView?.innerWidth ?? 1e400) < this.sheetBelow;
		if (e.dataset.presentation = n ? "sheet" : "floating", n) return;
		if (this.dock !== "none") {
			let [t, n] = this.dock.split("-");
			e.style.inset = "auto", e.style.setProperty(t === "top" ? "top" : "bottom", "0.5rem"), e.style.setProperty(n === "start" ? "inset-inline-start" : "inset-inline-end", "0.5rem");
			return;
		}
		this.matchWidth && t instanceof Element && (e.style.inlineSize = `${t.getBoundingClientRect().width}px`);
		let r = this.renderRoot.querySelector("[part=\"arrow\"]"), i = this.collisionPadding, a = {
			padding: (this.safeArea ? this.safeInsets() : void 0) ?? i,
			...this.boundaryElement() ? { boundary: this.boundaryElement() } : {}
		}, o = performance.now(), s;
		try {
			s = await St(t, e, {
				strategy: "fixed",
				placement: this.placement,
				middleware: [
					ht({
						mainAxis: this.offset + (r ? this.arrowSize / 2 : 0),
						alignmentAxis: this.alignOffset || null,
						crossAxis: this.alignOffset
					}),
					...this.flip ? [_t(a)] : [],
					...this.shift ? [gt(a)] : [],
					vt({
						...a,
						apply: ({ availableHeight: t }) => {
							let n = this.maxHeight || Math.max(80, t);
							e.style.maxBlockSize = `${n}px`;
						}
					}),
					...r ? [bt({
						element: r,
						padding: 6
					})] : [],
					...this.hideWhenDetached ? [yt()] : []
				]
			});
		} catch {
			let e = this.anchorPoint ?? {
				x: 0,
				y: 0
			};
			s = {
				x: e.x,
				y: e.y,
				placement: this.placement,
				strategy: "fixed",
				middlewareData: {}
			};
		}
		if (this.positionMs = performance.now() - o, !this.present) return;
		if (e.style.left = `${Math.max(0, Number.isFinite(s.x) ? s.x : 0)}px`, e.style.top = `${Math.max(0, Number.isFinite(s.y) ? s.y : 0)}px`, e.style.visibility = s.middlewareData.hide?.referenceHidden ? "hidden" : "", e.dataset.placement = s.placement, this.placedAt = s.placement, r) {
			let { x: e, y: t } = s.middlewareData.arrow ?? {};
			r.style.left = e === void 0 ? "" : `${e}px`, r.style.top = t === void 0 ? "" : `${t}px`;
		}
		let c = this.renderRoot.querySelector("[part=\"spotlight\"]");
		if (c) {
			let e = t.getBoundingClientRect();
			Object.assign(c.style, {
				left: `${e.x - 4}px`,
				top: `${e.y - 4}px`,
				width: `${e.width + 8}px`,
				height: `${e.height + 8}px`
			});
		}
	}
	focusables() {
		let e = this.panel;
		if (!e) return [];
		let t = [], n = (e) => {
			if (e instanceof HTMLSlotElement) for (let t of e.assignedElements()) n(t);
			else {
				e.matches(Mt) && t.push(e);
				for (let t of e.children) n(t);
			}
		};
		return n(e), t;
	}
	focusPanel() {
		(this.focusables()[0] ?? this.panel)?.focus();
	}
	mount() {
		clearTimeout(this.phaseTimer), this.present && this.phase !== "closing" || (this.teardownOpen(), this.present = !0, this.phase = this.effectiveDuration() ? "opening" : "open", this.openedAt = this.now(), this.stats.opens++, this.stats.reasons[this.reason] = (this.stats.reasons[this.reason] ?? 0) + 1, this.updateComplete.then(() => this.activate()));
	}
	activate() {
		let e = this.panel;
		if (!e || !this.present || !this.open) return;
		let t = this.openCleanup, n = this.ownerDocument, r = n.defaultView;
		if (!this.inline) try {
			e.matches(":popover-open") || e.showPopover?.();
		} catch {}
		if (this.anchorElement?.setAttribute("aria-expanded", "true"), this.describeAnchor(), this.group) for (let e of this.ownerDocument.querySelectorAll(this.localName)) e !== this && e.group === this.group && e.open && !e.contains(this) && e.hide("group");
		q(n).push(this.layer), t.push(() => q(n).remove(this.layer)), this.listen(t, n, "keydown", this.onKey), this.listen(t, n, "pointerdown", this.onOutside, !0), this.listen(t, n, "focusin", this.onFocusIn, !0), this.closeOnScroll && this.listen(t, r, "scroll", (t) => {
			t.composedPath().includes(e) || this.hide("scroll");
		}, !0);
		let i = this.reference();
		i && (this.followScroll && !this.inline ? t.push(pt(i, e, () => this.queueReposition(), { animationFrame: !1 })) : this.reposition(), this.listen(t, r, "resize", () => this.queueReposition())), (this.lockScroll || this.modal) && t.push(l(n)), this.phase === "opening" && r.requestAnimationFrame(() => {
			this.phase === "opening" && (this.phase = "open");
		}), this.phaseTimer = setTimeout(() => {
			this.open && (this.phase = "open", this.fire("after-open", {
				open: !0,
				reason: this.reason
			}));
		}, this.effectiveDuration()), (this.autoFocus || this.modal || this.pattern !== "none") && queueMicrotask(() => this.focusPanel()), this.startAutoClose(), !this.loadContent || this.loaded && this.cache || this.refresh(), this.say(this.variant === "validation" ? (this.validationMessages ?? []).join(". ") : this.text("popoverOpened", { name: this.accessibleName() }));
	}
	startAutoClose() {
		clearTimeout(this.autoTimer), this.autoClose > 0 && this.open && (this.autoTimer = setTimeout(() => void this.hide("timeout"), this.autoClose));
	}
	queueReposition() {
		if (this.frame) return;
		let e = this.ownerDocument.defaultView;
		e?.requestAnimationFrame ? this.frame = e.requestAnimationFrame(() => {
			this.frame = 0, this.frames++, this.reposition();
		}) : this.reposition();
	}
	teardownOpen() {
		this.frame &&= (this.ownerDocument.defaultView?.cancelAnimationFrame(this.frame), 0);
		for (let e of this.openCleanup.splice(0)) e();
		clearTimeout(this.autoTimer);
	}
	unmount(e = !1) {
		if (!this.present) return;
		let t = this.containsNode(this.deepActive());
		this.teardownOpen(), this.abort?.abort(), this.pinned = !1, this.stats.closes++, this.stats.openMs += this.now() - this.openedAt, this.group && Pt.set(this.group, Date.now()), this.anchorElement?.setAttribute("aria-expanded", "false");
		let n = this.reason;
		if (this.persistKey && [
			"close-button",
			"escape",
			"action",
			"confirm",
			"cancel"
		].includes(n)) try {
			localStorage.setItem(`war-popover:${this.persistKey}`, String(this.now()));
		} catch {}
		this.returnFocus && t && ![
			"outside",
			"blur",
			"group"
		].includes(n) && (this.restoring = !0, this.anchorElement?.focus(), this.restoring = !1);
		let r = () => {
			let e = this.panel;
			try {
				e?.matches(":popover-open") && e.hidePopover();
			} catch {}
			this.present = !1, this.phase = "closed", this.fire("after-close", {
				open: !1,
				reason: n
			});
		};
		clearTimeout(this.phaseTimer);
		let i = e ? 0 : this.effectiveDuration();
		i ? (this.phase = "closing", this.phaseTimer = setTimeout(r, i)) : r(), e || this.say(this.text("popoverClosed", { name: this.accessibleName() }));
	}
	deepActive() {
		let e = this.ownerDocument.activeElement;
		for (; e?.shadowRoot?.activeElement;) e = e.shadowRoot.activeElement;
		return e;
	}
	isTop() {
		return q(this.ownerDocument).top === this.layer;
	}
	onKey = (e) => {
		if (e.defaultPrevented) return;
		if (e.key === "Escape") {
			if (!this.closeOnEscape || !this.isTop()) return;
			e.preventDefault(), this.hide("escape");
			return;
		}
		let t = this.keymap?.[e.key];
		if (t && this.isTop()) {
			e.preventDefault(), t();
			return;
		}
		let n = e.composedPath().includes(this.panel);
		if (e.key === "Tab" && n && this.isTop()) {
			let t = this.focusables(), n = t.indexOf(this.deepActive());
			if (!(e.shiftKey ? n <= 0 : n === t.length - 1)) return;
			this.modal || this.trapFocus ? (e.preventDefault(), t[e.shiftKey ? t.length - 1 : 0]?.focus()) : this.tabInto && this.anchorElement && (this.anchorElement.focus(), e.shiftKey && e.preventDefault(), this.hide("blur"));
		}
	};
	onOutside = (e) => {
		if (!this.closeOnOutside || this.modal) return;
		let t = e.composedPath();
		if (!t.includes(this.panel) && !(this.anchorElement && t.includes(this.anchorElement))) {
			if (t.includes(this) && !t.includes(this.anchorElement)) {
				let e = this.renderRoot.querySelector("[part=\"backdrop\"]");
				if (!e || !t.includes(e)) return;
			}
			this.hide("outside");
		}
	};
	onFocusIn = (e) => {
		if (!(this.modal || this.trapFocus) || !this.isTop()) return;
		let t = e.composedPath();
		!t.includes(this.panel) && !t.includes(this) && this.focusPanel();
	};
	say(e) {
		if ((this.variant === "validation" ? "assertive" : this.announce) === "off" || !e) return;
		let t = this.renderRoot.querySelector("[part=\"live\"]");
		t && (t.textContent = e), this.fire("announce", { message: e });
	}
	accessibleName() {
		return this.label || this.steps?.[this.stepIndex]?.heading || this.heading || this.text("popoverLabel");
	}
	describeAnchor() {
		this.variant === "tooltip" && this.anchorElement?.setAttribute("aria-description", this.describe());
	}
	describe() {
		return [
			this.heading,
			this.content,
			this.contentHtml && Ot(this.contentHtml, this.ownerDocument).textContent,
			this.textContent?.replace(this.querySelector("[slot=\"trigger\"]")?.textContent ?? "", ""),
			...(this.items ?? []).map((e) => e.label),
			...this.validationMessages ?? [],
			this.description
		].map((e) => (e || "").trim()).filter(Boolean).join(". ").replace(/\s+/g, " ");
	}
	describeChanges() {
		let e = this.describe(), t = this.lastSummary;
		if (this.lastSummary = e, t === e) return "No change";
		let n = t ? `Was: ${t}. Now: ${e}` : `Now: ${e}`;
		return this.say(n), n;
	}
	getState() {
		return {
			open: this.open,
			placement: this.placedAt || this.placement,
			loading: this.loading,
			error: this.error,
			step: this.stepIndex,
			pinned: this.pinned
		};
	}
	getStats() {
		return {
			...this.stats,
			reasons: { ...this.stats.reasons }
		};
	}
	diagnostics() {
		return {
			renders: this.renders,
			positionMs: this.positionMs,
			frames: this.frames,
			instances: Ft,
			listeners: this.anchorCleanup.length + this.openCleanup.length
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
		try {
			return await navigator.clipboard.writeText(e), this.say(this.text("popoverCopied")), this.fire("action", { id: "copy" }), !0;
		} catch (e) {
			return this.fire("error", { error: String(e) }), !1;
		}
	}
	async share() {
		let e = this.describe();
		if (navigator.share) try {
			return await navigator.share({ text: e }), this.fire("action", { id: "share" }), "shared";
		} catch {
			return "failed";
		}
		return await this.copy(e) ? "copied" : "failed";
	}
	async refresh() {
		if (!this.loadContent) return;
		this.abort?.abort();
		let e = this.abort = new AbortController();
		this.loading = !0, this.error = "", this.loaded = !1;
		try {
			let t = await this.loadContent(e.signal, this.format);
			if (e.signal.aborted) return;
			this.busyContent = t, this.loaded = !0;
		} catch (t) {
			if (e.signal.aborted) return;
			this.error = this.text("popoverError"), this.fire("error", { error: String(t) });
		} finally {
			this.abort === e && (this.loading = !1);
		}
		await this.updateComplete, this.reposition();
	}
	retry() {
		return this.error = "", this.refresh();
	}
	goTo(e) {
		let t = this.steps?.length ?? 0;
		e < 0 || e >= t || (this.stepIndex = e, this.fire("step", { step: e }));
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
		return this.#e()?.fromModel({
			heading: this.heading,
			content: this.content,
			items: [...this.items ?? []]
		});
	}
	#e() {
		return typeof this.dataAdapter == "string" ? jt[this.dataAdapter] : this.dataAdapter || void 0;
	}
	willUpdate(e) {
		if (this.renders++, this.feature("theme")?.applyTheme(this), e.has("rawData") || e.has("dataAdapter")) {
			let e = this.#e();
			if (e && this.rawData !== void 0) {
				let t = e.toModel(this.rawData);
				this.heading = t.heading, this.content = t.content, this.items = t.items;
			}
		}
		e.has("loadContent") && (this.loaded = !1);
	}
	updated(e) {
		e.has("name") && this.name && X.set(this.name, this), this.bound && [
			"anchor",
			"trigger",
			"variant",
			"pattern",
			"stepIndex"
		].some((t) => e.has(t)) && this.bindAnchor(), e.has("open") ? this.open ? (this.anchorElement || this.bindAnchor(), this.mount()) : this.unmount() : this.present && this.open && ([
			"stepIndex",
			"anchorPoint",
			"anchorRect",
			"anchor"
		].some((t) => e.has(t)) ? (this.teardownOpen(), this.updateComplete.then(() => this.activate())) : [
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
	runAction(e) {
		this.fire("action", { id: e.id }), Promise.resolve().then(() => e.run?.()).then(() => {
			e.keepOpen || this.hide("action");
		}).catch((e) => {
			this.error = String(e), this.fire("error", { error: String(e) });
		});
	}
	choose(e) {
		e.disabled || (this.value = e.id, this.fire("select", { id: e.id }), this.hide("select"));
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
		let t = e.currentTarget;
		if (e.target.closest("button") || !this.movable && !this.swipeToClose) return;
		let n = this.panel.getBoundingClientRect(), r = {
			x: e.clientX,
			y: e.clientY
		};
		t.setPointerCapture?.(e.pointerId);
		let i = (e) => {
			if (this.movable) {
				for (let e of this.openCleanup.splice(0)) e();
				this.moveTo(n.x + e.clientX - r.x, n.y + e.clientY - r.y);
			}
		}, a = (e) => {
			t.removeEventListener("pointermove", i), t.removeEventListener("pointerup", a), this.swipeToClose && e.clientY - r.y > 40 ? this.hide("swipe") : this.movable && (this.listen(this.openCleanup, this.ownerDocument, "keydown", this.onKey), this.listen(this.openCleanup, this.ownerDocument, "pointerdown", this.onOutside, !0), q(this.ownerDocument).push(this.layer), this.openCleanup.push(() => q(this.ownerDocument).remove(this.layer)));
		};
		t.addEventListener("pointermove", i), t.addEventListener("pointerup", a);
	};
	moveTo(e, t) {
		let n = this.panel;
		n.style.left = `${e}px`, n.style.top = `${t}px`;
	}
	moveByKey = (e) => {
		if (!this.movable) return;
		let t = {
			ArrowLeft: [-10, 0],
			ArrowRight: [10, 0],
			ArrowUp: [0, -10],
			ArrowDown: [0, 10]
		}[e.key];
		if (!t) return;
		e.preventDefault();
		let n = this.panel.getBoundingClientRect();
		this.moveTo(n.x + t[0], n.y + t[1]);
	};
	renderBody() {
		if (this.error) return t`<div part="error" role="alert">
        ${this.error}
        ${this.loadContent ? t`<button type="button" @click=${() => void this.retry()}>
                ${this.text("popoverRetry")}
              </button>` : n}
      </div>`;
		if (this.loading) return t`<div part="loading" role="status">
        ${this.text("popoverLoading")}
      </div>`;
		let e = this.steps?.[this.stepIndex], r = this.template || this.busyContent ? this.format : void 0;
		return t`${this.media ? t`<img part="media" src=${this.media} alt=${this.mediaAlt} />` : n}
      ${e ? t`<div>${e.content}</div>` : n}
      ${this.content ? t`<div part="content">
              ${this.pseudoLocale ? Dt(this.content) : this.content}
            </div>` : n}
      ${this.contentHtml ? Ot(this.contentHtml, this.ownerDocument) : n}
      ${this.template ? this.template(this.data, r) : n}
      ${this.busyContent ?? n}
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
		let e = (this.actions ?? []).map((e) => t`<button
          type="button"
          data-severity-action=${e.severity ?? n}
          @click=${() => this.runAction(e)}
        >
          ${e.label}
        </button>`);
		if (this.variant === "confirm" && e.push(t`<button
            type="button"
            data-cancel
            @click=${() => {
			this.fire("cancel", void 0), this.hide("cancel");
		}}
          >
            ${this.text("popoverCancel")}
          </button>
          <button
            type="button"
            data-confirm
            data-severity-action=${this.severity === "danger" ? "danger" : "primary"}
            @click=${() => {
			this.fire("confirm", void 0), this.hide("confirm");
		}}
          >
            ${this.text("popoverConfirm")}
          </button>`), this.steps) {
			let n = this.stepIndex >= this.steps.length - 1;
			e.push(t`<span part="step">
            ${this.text("popoverStep", {
				current: this.format.number(this.stepIndex + 1),
				total: this.format.number(this.steps.length)
			})}
          </span>
          <button
            type="button"
            data-back
            ?disabled=${this.stepIndex === 0}
            @click=${() => this.goTo(this.stepIndex - 1)}
          >
            ${this.text("popoverBack")}
          </button>
          <button
            type="button"
            data-next
            @click=${() => n ? void this.hide("action") : this.goTo(this.stepIndex + 1)}
          >
            ${this.text(n ? "popoverDone" : "popoverNext")}
          </button>`);
		}
		let r = !!this.querySelector(":scope > [slot=\"footer\"]");
		return t`<div
      part=${e.length || r ? "footer" : "footer empty-region"}
    >
      <slot name="footer"></slot>${e}
    </div>`;
	}
	renderTrigger() {
		return t`<slot
      name="trigger"
      @slotchange=${() => this.rebind()}
    ></slot>`;
	}
	rebind() {
		this.bindAnchor();
	}
	render() {
		let e = this.steps?.[this.stepIndex]?.heading ?? this.heading, r = !!this.querySelector(":scope > [slot=\"header\"]"), i = !!e || r || this.closable || !!this.icon || !!this.avatar || !!this.badge, a = this.variant === "tooltip" ? "tooltip" : this.variant === "confirm" ? "alertdialog" : "dialog", s = this.present || this.inline;
		return t`${this.renderTrigger()}
      ${s && (this.backdrop || this.modal) && !this.spotlight ? t`<div part="backdrop"></div>` : n}
      ${s && this.spotlight ? t`<div part="spotlight"></div>` : n}
      <div
        part="panel"
        id=${this.uid}
        popover=${this.inline ? n : "manual"}
        role=${a}
        tabindex="-1"
        ?hidden=${!s}
        ?inert=${this.phase === "closing"}
        aria-modal=${this.modal ? "true" : n}
        aria-label=${this.accessibleName()}
        aria-description=${this.description || n}
        dir=${this.dir || n}
        data-testid=${this.testId || n}
        data-state=${this.inline ? "open" : this.phase}
        data-transition=${this.transition}
        data-variant=${this.variant}
        data-size=${this.size}
        data-density=${this.effectiveDensity()}
        data-elevation=${this.elevation}
        data-severity=${this.severity === "none" ? n : this.severity}
        data-tone=${this.tone}
        data-shape=${this.shape}
        data-arrow-style=${this.arrowStyle}
        data-writing=${this.writingMode}
        ?data-fade=${this.fadeEdges}
        style=${o({
			"--_duration": `${this.effectiveDuration()}ms`,
			"--_arrow": `${this.arrowSize}px`,
			...this.zIndex ? { "--war-popover-z-index": `${this.zIndex}` } : {},
			...this.maxWidth ? { "--war-popover-max-width": `${this.maxWidth}px` } : {},
			...this.maxHeight ? { "--war-popover-max-height": `${this.maxHeight}px` } : {}
		})}
        @pointerenter=${() => {
			this.hoverBridge && clearTimeout(this.closeTimer), clearTimeout(this.autoTimer);
		}}
        @pointerleave=${(e) => {
			this.has("hover") && e.pointerType !== "touch" && this.later(!1, "hover"), this.startAutoClose();
		}}
        @focusin=${() => clearTimeout(this.autoTimer)}
        @focusout=${(e) => {
			let t = e.relatedTarget;
			this.has("focus") && t && !this.containsNode(t) && t !== this.anchorElement && this.hide("blur");
		}}
      >
        ${this.arrow ? t`<span part="arrow"></span>` : n}
        <div
          part=${i ? "header" : "header empty-region"}
          ?data-movable=${this.movable || this.swipeToClose}
          tabindex=${this.movable ? "0" : n}
          @pointerdown=${this.drag}
          @keydown=${this.moveByKey}
        >
          ${this.icon ? t`<span part="icon" aria-hidden="true">${this.icon}</span>` : n}
          ${this.avatar ? t`<span part="avatar">
                  ${/^(https?:|data:image|\/)/.test(this.avatar) ? t`<img src=${this.avatar} alt="" />` : this.avatar}
                </span>` : n}
          <span part="heading">
            <slot name="header">
              ${this.pseudoLocale && e ? Dt(e) : e}
            </slot>
          </span>
          ${this.badge ? t`<span part="badge">${this.badge}</span>` : n}
          ${this.closable ? t`<button
                  type="button"
                  part="close"
                  aria-label=${this.text("popoverClose")}
                  @click=${() => void this.hide("close-button")}
                >
                  ×
                </button>` : n}
        </div>
        <div part="body">
          ${this.lazyParts && !s ? n : this.renderBody()}
        </div>
        ${this.renderFooter()}
      </div>
      <span
        part="live"
        aria-live=${this.variant === "validation" || this.announce === "assertive" ? "assertive" : "polite"}
      ></span>`;
	}
};
a("popover", Z);
// packages/components/dist/components/dropdown/dropdown-styles.js
var Lt = e`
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
`, Rt = /* @__PURE__ */ new WeakMap(), zt = 0;
function Bt(e, t) {
	let n = Rt.get(e);
	if (!n) {
		let t = /* @__PURE__ */ new Set(), r = (e) => {
			for (let n of t) n(e);
		};
		e.addEventListener("keydown", r), n = {
			handlers: t,
			listener: r
		}, Rt.set(e, n), zt++;
	}
	return n.handlers.add(t), () => {
		let n = Rt.get(e);
		n && (n.handlers.delete(t), n.handlers.size === 0 && (e.removeEventListener("keydown", n.listener), Rt.delete(e), zt--));
	};
}
var Vt = () => zt;
// packages/components/dist/components/dropdown/dropdown-bar.js
function Ht(e) {
	return [...e.getRootNode().querySelectorAll("war-dropdown")].filter((t) => t.menuBar === e.menuBar && !t.disabled);
}
async function Ut(e) {
	if (!e.menuBar || !e.hoverSwitch || e.open || e.disabled) return;
	let t = Ht(e).filter((t) => t !== e).find((e) => e.open);
	t && (await t.hide("pointer"), await e.show("pointer"));
}
async function Wt(e, t, n) {
	if (!e.menuBar || t !== "ArrowLeft" && t !== "ArrowRight") return !1;
	let r = Ht(e), i = r.indexOf(e);
	if (i < 0 || r.length < 2) return !1;
	let a = r[(i + (t === "ArrowRight" === n ? -1 : 1) + r.length) % r.length], o = e.open;
	return o && await e.hide("keyboard"), a.triggerElement()?.focus(), o && await a.show("keyboard"), !0;
}
// packages/components/dist/components/dropdown/war-dropdown.js
var Q = {
	fromAttribute: (e) => e !== "false",
	toAttribute: (e) => e ? null : "false"
}, $ = class extends Z {
	static formAssociated = !0;
	static features = i({
		...Z.features,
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
	static properties = {
		...Z.properties,
		items: { attribute: !1 },
		placeholder: {},
		selectable: { type: Boolean },
		multiple: { type: Boolean },
		values: { attribute: !1 },
		defaultValue: { attribute: "default-value" },
		closeOnSelect: {
			converter: Q,
			attribute: "close-on-select"
		},
		brand: {},
		lazyPanel: {
			converter: Q,
			attribute: "lazy-panel"
		},
		menuBar: { attribute: "menu-bar" },
		hoverSwitch: {
			converter: Q,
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
		busy: { type: Boolean },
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
			converter: Q,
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
		},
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
		loop: { converter: Q },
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
	static styles = [Z.styles, Lt];
	internals = this.attachInternals?.();
	recentIds = [];
	lastAction = "";
	typed = "";
	typeTimer;
	subTimer;
	constructor() {
		super(), Object.assign(this, {
			placement: "bottom-start",
			variant: "menu",
			pattern: "menu",
			offset: 4,
			transition: "fade",
			duration: 100,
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
			busy: !1,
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
			safeDelay: 250,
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
			collapsed: [],
			note: ""
		});
	}
	get mac() {
		return /Mac|iPhone|iPad/.test(navigator.platform);
	}
	get source() {
		return (this.loaded_ ?? this.items ?? []).filter((e) => !!e?.id);
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue && !this.value && (this.value = this.defaultValue), this.feature("storage")?.restore(this, !0);
		let e = (e) => {
			if (!this.registerShortcuts || this.disabled) return;
			let t = (n) => n.some((n) => n.children ? t(n.children) : !n.shortcut || n.disabled || !h(e, n.shortcut, this.mac) ? !1 : (e.preventDefault(), this.activateItem(n), !0));
			t(this.source);
		}, t = this, n = () => void Ut(t), r = (e) => {
			let n = this.triggerElement();
			n && e.composedPath().includes(n) && (Wt(t, e.key, getComputedStyle(this).direction === "rtl").then((t) => t && e.preventDefault()), this.menuBar && (e.key === "ArrowLeft" || e.key === "ArrowRight") && e.preventDefault());
		};
		this.addEventListener("pointerenter", n), this.addEventListener("keydown", r), this.disposables.add(() => {
			this.removeEventListener("pointerenter", n), this.removeEventListener("keydown", r);
		}), this.disposables.add(Bt(this.ownerDocument, e));
	}
	disconnectedCallback() {
		clearTimeout(this.typeTimer), clearTimeout(this.subTimer), this.feature("remote")?.release(this), super.disconnectedCallback();
	}
	save() {
		if (!this.storageKey) return;
		let e = this.feature("storage");
		e ? e.save(this) : this.updateComplete.then(() => this.feature("storage")?.save(this));
	}
	get dirty() {
		return this.multiple ? this.values.length > 0 : this.value !== this.defaultValue;
	}
	reset() {
		this.value = this.defaultValue, this.values = [], this.save(), this.fire("change", {
			value: this.value,
			values: this.values
		});
	}
	formResetCallback() {
		this.reset();
	}
	checkValidity() {
		return !this.required || (this.multiple ? this.values.length > 0 : !!this.value);
	}
	visibleItems(e = this.levelItems()) {
		let t = this.format.locale, n = this.query, r = [...e];
		if (n && !this.loadItems) r = r.map((e) => ({
			item: e,
			rank: this.filterFn ? this.filterFn(e, n) : g(e, n, t, this.ignoreAccents)
		})).filter(({ rank: e }) => e >= 0).sort((e, t) => e.rank - t.rank).map(({ item: e }) => e);
		else if (this.comparer) r.sort(this.comparer);
		else if (this.sortItems) {
			let e = new Intl.Collator(t);
			r.sort((t, n) => e.compare(t.label, n.label));
		}
		if (!n) {
			let e = (e, t) => {
				let n = e.map((e) => r.find((t) => t.id === e)).filter((e) => !!e);
				r = [...n.map((e) => ({
					...e,
					group: t
				})), ...r.filter((e) => !n.some((t) => t.id === e.id))];
			};
			this.recent && this.recentIds.length && e(this.recentIds, "Recent"), this.favorites?.length && e(this.favorites, "Favorites"), r.sort((e, t) => Number(!!t.pinned) - Number(!!e.pinned));
		}
		return r;
	}
	levelItems() {
		return this.layout !== "drilldown" || !this.path.length ? this.source : _(this.source, this.path.at(-1))?.children ?? [];
	}
	getState() {
		return {
			...super.getState(),
			active: this.active,
			values: this.multiple ? [...this.values] : this.value ? [this.value] : [],
			query: this.query,
			visible: this.visibleItems().length
		};
	}
	isChecked(e) {
		return e.type === "checkbox" || e.type === "switch" || e.type === "radio" ? !!e.checked : this.multiple ? this.values.includes(p(e)) : this.selectable && this.value === p(e);
	}
	async commit(e, t) {
		let n = {
			value: e,
			values: t
		};
		if (!this.fire("before-change", n, !0)) return !1;
		if (this.beforeChange) {
			let n = this.multiple ? t : [e];
			if (!await this.beforeChange(n)) return !1;
		}
		return this.value = e, this.values = t, this.save(), this.fire("change", n), !0;
	}
	warn(e) {
		this.note = e, this.fire("announce", { message: e });
	}
	async toggleAll() {
		let e = this.source.filter((e) => !e.disabled && e.type !== "separator").map(p), t = e.every((e) => this.values.includes(e)) ? [] : e;
		await this.commit("", this.maxSelected ? t.slice(0, this.maxSelected) : t);
	}
	async activateItem(e) {
		let t = typeof e == "string" ? _(this.source, e) : e;
		if (!t || t.disabled) {
			t?.disabledReason && this.warn(t.disabledReason);
			return;
		}
		if (t.children) {
			this.openSubmenu(t.id, !0);
			return;
		}
		let n = p(t);
		if (this.note = "", t.type === "checkbox" || t.type === "switch") t.checked = !t.checked;
		else if (t.type === "radio") {
			let e = (n) => {
				for (let r of n) r.radioGroup === t.radioGroup && r.type === "radio" && (r.checked = r.id === t.id), r.children && e(r.children);
			};
			e(this.source), t.checked = !0;
		} else if (this.multiple) {
			let e = this.values.includes(n);
			if (!e && this.maxSelected && this.values.length >= this.maxSelected) {
				this.warn(this.limitMessage || `Choose at most ${this.maxSelected}`);
				return;
			}
			if (e && this.values.length <= this.minSelected) {
				this.warn(this.limitMessage || `Keep at least ${this.minSelected}`);
				return;
			}
			let t = e ? this.values.filter((e) => e !== n) : [...this.values, n];
			if (!await this.commit("", t)) return;
		} else if (this.selectable && !await this.commit(n, [])) return;
		this.rememberLast && (this.lastAction = t.id), this.recent && (this.recentIds = [t.id, ...this.recentIds.filter((e) => e !== t.id)].slice(0, this.maxRecent), this.save()), this.fire("select", {
			id: t.id,
			value: n,
			item: t,
			path: [...this.path, t.id],
			...t.type === "checkbox" || t.type === "switch" || t.type === "radio" ? { checked: !!t.checked } : {}
		}), this.requestUpdate(), (t.keepOpen ?? (this.multiple || t.type === "checkbox" || t.type === "switch" || !this.closeOnSelect)) || this.hide("select");
	}
	async refresh() {
		if (!this.loadItems) return super.refresh();
		await this.updateComplete, await this.feature("remote")?.refresh(this);
	}
	retry() {
		return this.error = "", this.refresh();
	}
	onScroll = async (e) => {
		let t = e.target;
		this.scrolled = t.scrollTop, await this.feature("remote")?.more(this, t);
	};
	openSubmenu(e, t) {
		clearTimeout(this.subTimer);
		let n = this.parentsOf(e);
		this.layout === "tree" ? this.path = this.path.includes(e) ? this.path.filter((t) => t !== e) : [...this.path, e] : n.length < this.maxDepth && (this.path = [...n, e]), t && this.updateComplete.then(() => {
			let t = _(this.source, e)?.children?.find((e) => !e.disabled && e.type !== "separator");
			t && this.activate_(t.id);
		});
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
	elements() {
		return [...this.renderRoot.querySelectorAll("[part~=\"item\"]")];
	}
	activate_(e, t = !0) {
		this.active !== e && (this.active = e, this.fire("highlight", { id: e })), t && this.updateComplete.then(() => {
			let t = this.elements().find((t) => t.dataset.id === e);
			t?.scrollIntoView?.({ block: "nearest" }), this.focusMode === "roving" && t?.focus();
		});
	}
	focusPanel() {
		this.updateComplete.then(() => {
			let e = this.renderRoot.querySelector("[part=\"search\"]"), t = this.visibleItems().filter((e) => this.reachable(e)), n = this.initialFocus === "last" ? t.at(-1) : this.initialFocus === "selected" ? t.find((e) => this.isChecked(e)) ?? t[0] : t[0];
			this.initialFocus !== "none" && n && this.activate_(n.id, !e), e ? e.focus() : this.focusMode !== "activedescendant" && n || this.renderRoot.querySelector("[role=\"menu\"],[role=\"listbox\"]")?.focus();
		});
	}
	reachable(e) {
		return e.type !== "separator" && e.type !== "label" && (!e.disabled || this.focusableDisabled);
	}
	move(e, t, n) {
		let r = this.parentsOf(t), i = (this.layout !== "drilldown" && r.length ? _(this.source, r.at(-1))?.children ?? [] : this.visibleItems()).filter((e) => this.reachable(e));
		if (!i.length) return;
		let a = i.findIndex((e) => e.id === t) + e;
		a = n ? n === "first" ? 0 : i.length - 1 : this.loop ? (a + i.length) % i.length : Math.min(i.length - 1, Math.max(0, a)), this.virtual && this.feature("virtual")?.scrollTo(this, i[a].id), this.activate_(i[a].id);
	}
	onListKey = (e) => {
		let t = e.composedPath()[0].matches?.("[part=\"search\"]"), n = this.active, r = _(this.source, n), i = this.direction === "rtl", a = i ? "ArrowLeft" : "ArrowRight", o = i ? "ArrowRight" : "ArrowLeft", s = this.columns > 1 ? this.columns : 1;
		if (e.key === "ArrowDown") this.move(s, n);
		else if (e.key === "ArrowUp") this.move(-s, n);
		else if (e.key === "Home" && !t) this.move(0, n, "first");
		else if (e.key === "End" && !t) this.move(0, n, "last");
		else if (e.key === a && r?.children) this.openSubmenu(n, !0);
		else if (e.key === a && s > 1) this.move(1, n);
		else if (e.key === o && s > 1 && !this.path.length) this.move(-1, n);
		else if (e.key === o && this.path.length) this.closeLevel();
		else if ((e.key === "Enter" || e.key === " " && !t) && r) this.activateItem(r);
		else if (e.key === "Escape" && this.path.length) this.closeLevel();
		else if (e.key === "Tab") {
			this.tabBehaviour === "close" ? this.hide("blur") : this.tabBehaviour === "trap" && (e.preventDefault(), this.move(e.shiftKey ? -1 : 1, n));
			return;
		} else if (!t && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
			clearTimeout(this.typeTimer), this.typed += e.key.toLowerCase(), this.typeTimer = setTimeout(() => this.typed = "", 600);
			let t = this.visibleItems().find((e) => this.reachable(e) && e.label.toLowerCase().startsWith(this.typed));
			t && this.activate_(t.id);
		} else return;
		e.preventDefault(), e.stopPropagation();
	};
	goBack() {
		return this.path.length ? (this.closeLevel(), !0) : !1;
	}
	closeLevel() {
		let e = this.path.at(-1);
		this.path = this.path.slice(0, -1), this.activate_(e);
	}
	highlighted(e) {
		let n = this.query.trim().toLowerCase(), r = n ? e.label.toLowerCase().indexOf(n) : -1;
		if (r < 0) return e.label;
		let i = r + n.length;
		return t`${e.label.slice(0, r)}<mark>${e.label.slice(r, i)}</mark>${e.label.slice(i)}`;
	}
	content_(e) {
		if (this.itemTemplate) try {
			return this.itemTemplate(e);
		} catch (n) {
			return queueMicrotask(() => this.fire("error", { error: String(n) })), t`<span part="label">${e.label}</span>`;
		}
		let r = this.selectable || this.multiple || e.type === "checkbox" || e.type === "switch" || e.type === "radio";
		return t`${e.type === "switch" ? t`<span
              part="switch"
              aria-hidden="true"
              ?data-on=${this.isChecked(e)}
            ></span>` : r ? t`<span part="check" aria-hidden="true"
                >${this.isChecked(e) ? this.indicator === "dot" || e.type === "radio" ? "●" : "✓" : ""}</span
              >` : n}
      ${e.icon ? t`<span part="icon-cell" aria-hidden="true">${e.icon}</span>` : n}
      <span part="label"
        ><bdi>${this.highlighted(e)}</bdi>${e.description ? t`<span part="description">${e.description}</span>` : n}</span
      >
      ${e.meta ? t`<span part="meta">${e.meta}</span>` : n}
      ${e.badge ? t`<span part="badge">${e.badge}</span>` : n}
      ${e.shortcut ? t`<kbd part="shortcut"
              >${m(e.shortcut, this.mac, this.keyNames)}</kbd
            >` : n}
      ${e.children ? t`<span aria-hidden="true"
              >${this.layout === "tree" ? this.path.includes(e.id) ? "▾" : "▸" : this.direction === "rtl" ? "‹" : "›"}</span
            >` : n}`;
	}
	entry(e, r, i) {
		if (e.type === "separator") return t`<li role="separator"></li>`;
		if (e.type === "label") return t`<li part="group-label" role="presentation">
        ${e.label}
      </li>`;
		let a = this.pattern === "listbox", o = e.type === "checkbox" || e.type === "switch" || e.type === "radio", s = a ? "option" : e.type === "radio" ? "menuitemradio" : e.type === "checkbox" || e.type === "switch" || this.multiple ? "menuitemcheckbox" : this.selectable ? "menuitemradio" : "menuitem", c = this.path.includes(e.id), l = {
			active: this.active === e.id,
			checked: !a && (o || this.selectable || this.multiple) ? String(this.isChecked(e)) : n
		}, u = this.feature("reorder"), d = () => {
			this.activate_(e.id, !1), clearTimeout(this.subTimer), this.layout !== "drilldown" && this.layout !== "tree" && (this.subTimer = setTimeout(() => {
				e.children ? this.openSubmenu(e.id, !1) : this.path = this.parentsOf(e.id);
			}, this.safeDelay));
		}, f = (t) => {
			t.stopPropagation(), e.href && !e.disabled && (this.fire("navigate", { href: e.href }, !0) || t.preventDefault()), this.activateItem(e);
		}, p = e.href ? t`<a
          part="item"
          role=${s}
          id=${`item-${e.id}`}
          data-id=${e.id}
          ?data-active=${l.active}
          tabindex=${l.active ? "0" : "-1"}
          href=${e.href}
          target=${e.target ?? n}
          rel=${e.target === "_blank" ? "noopener" : n}
          title=${e.tooltip ?? n}
          @click=${f}
          @pointerenter=${d}
          >${this.content_(e)}</a
        >` : t`<button
          type="button"
          part="item"
          role=${s}
          id=${`item-${e.id}`}
          data-id=${e.id}
          data-item-tone=${e.tone ?? (e.destructive ? "danger" : n)}
          ?data-selected=${!!e.selected}
          aria-current=${e.selected ? "true" : n}
          ?data-active=${l.active}
          tabindex=${l.active && this.focusMode === "roving" ? "0" : "-1"}
          aria-checked=${l.checked}
          aria-roledescription=${e.type === "switch" ? "switch" : n}
          aria-selected=${a ? String(this.isChecked(e)) : n}
          aria-disabled=${e.disabled ? "true" : n}
          aria-haspopup=${e.children ? "menu" : n}
          aria-expanded=${e.children ? String(c) : n}
          aria-posinset=${r + 1}
          aria-setsize=${i}
          title=${e.disabled ? e.disabledReason ?? n : e.tooltip ?? n}
          draggable=${this.reorderable ? "true" : n}
          @dragstart=${u && ((t) => u.dragStart(t, e))}
          @dragover=${u && ((e) => this.reorderable && e.preventDefault())}
          @drop=${u && ((t) => u.drop(this, t, e))}
          @keydown=${(t) => {
			t.key === "ArrowRight" && e.actions?.length && !e.children ? (t.preventDefault(), t.stopPropagation(), t.currentTarget.closest("li")?.querySelector("[part=\"action\"]")?.focus()) : u?.key(this, t, e);
		}}
          @click=${f}
          @pointerenter=${d}
        >
          ${this.content_(e)}
        </button>`, m = e.children && c && this.layout === "list" ? t`<div part="submenu">${this.list(e.children, "menu")}</div>` : e.children && c && this.layout === "tree" ? t`<div part="tree-children">
              ${this.list(e.children, "group")}
            </div>` : n;
		return t`<li role="none" ?data-has-actions=${!!e.actions?.length}>
      ${p}${this.renderActions(e)}${m}
    </li>`;
	}
	confirming = "";
	renderActions(e) {
		if (!e.actions?.length) return n;
		let r = (e) => e.currentTarget.closest("li")?.querySelector("[part~=\"item\"]")?.focus();
		return t`<span part="actions" role="group" aria-label=${e.label}>
      ${e.actions.map((i) => {
			let a = this.confirming === `${e.id}:${i.id}`;
			return t`<button
          type="button"
          part="action"
          tabindex="-1"
          data-action=${i.id}
          data-item=${e.id}
          data-item-tone=${i.tone ?? n}
          aria-label=${a ? i.confirmMessage ?? i.label : `${i.label}: ${e.label}`}
          @click=${(t) => {
				t.stopPropagation(), i.confirmMessage && !a ? (this.confirming = `${e.id}:${i.id}`, this.requestUpdate()) : (this.confirming = "", this.fire("item-action", {
					id: e.id,
					action: i.id
				}), this.requestUpdate());
			}}
          @keydown=${(e) => {
				let t = [...e.currentTarget.parentElement.querySelectorAll("[part=\"action\"]")], n = t.indexOf(e.currentTarget), i = e.key === "ArrowRight" ? t[n + 1] : e.key === "ArrowLeft" ? t[n - 1] : void 0;
				e.key === "ArrowRight" || e.key === "ArrowLeft" ? (e.preventDefault(), e.stopPropagation(), i ? i.focus() : e.key === "ArrowLeft" && r(e)) : e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), this.confirming = "", this.requestUpdate(), r(e)) : e.stopPropagation();
			}}
        >
          ${a ? i.confirmMessage ?? i.label : i.icon ?? i.label}
        </button>`;
		})}
    </span>`;
	}
	list(e, r, i = 0, a = e.filter((e) => this.reachable(e)).length) {
		let o = /* @__PURE__ */ new Map();
		for (let t of e) {
			let e = t.group ?? "";
			o.set(e, [...o.get(e) ?? [], t]);
		}
		let s = i, c = (e) => this.entry(e, this.reachable(e) ? s++ : s, a);
		return t`<ul
      role=${r}
      tabindex="-1"
      aria-label=${this.label_()}
      aria-multiselectable=${r === "listbox" && this.multiple ? "true" : n}
      aria-activedescendant=${this.focusMode === "activedescendant" && this.active ? `item-${this.active}` : n}
    >
      ${[...o].map(([e, n]) => {
			if (!e) return n.map(c);
			let r = this.collapsed.includes(e);
			return t`<li role="none">
          ${this.collapsible ? t`<button
                  type="button"
                  part="group-label"
                  aria-expanded=${String(!r)}
                  @click=${(t) => {
				t.stopPropagation(), this.collapsed = r ? this.collapsed.filter((t) => t !== e) : [...this.collapsed, e];
			}}
                >
                  ${r ? "▸" : "▾"} ${e}
                </button>` : t`<div part="group-label" id=${`group-${e}`}>
                  ${e}
                </div>`}
          <ul role="group" aria-label=${e} ?hidden=${r}>
            ${n.map(c)}
          </ul>
        </li>`;
		})}
    </ul>`;
	}
	label_() {
		return this.label || this.heading || this.placeholder || "Menu";
	}
	renderBody() {
		if (this.lazyPanel && !this.present && !this.inline) return n;
		let e = this.visibleItems(), r = this.pattern === "listbox" ? "listbox" : "menu", i = e.filter((e) => this.reachable(e)).length, a;
		if (this.error) a = t`<div part="error" role="alert">
        ${this.error}
        <button type="button" @click=${() => void this.retry()}>
          ${this.text("popoverRetry")}
        </button>
      </div>`;
		else if (this.loading) a = t`<div part="loading" role="status">
        ${this.text("popoverLoading")}
      </div>`;
		else if (!e.length) a = t`<div part="empty">
        <slot name="empty"
          >${this.emptyMessage || this.text("popoverEmpty")}</slot
        >
      </div>`;
		else if (this.virtual) a = this.renderFeature("virtual", e, r);
		else if (this.layout === "cascade") {
			let n = [e, ...this.path.map((e) => _(this.source, e)?.children ?? [])];
			a = t`<div part="cascade">
        ${n.map((e) => this.list(e, r))}
      </div>`;
		} else a = this.loadMore ? this.renderFeature("remote", e, r, i) : this.list(e, r, 0, i);
		let s = _(this.source, this.active);
		return t`<div
      @keydown=${this.onListKey}
      ?data-sticky=${this.stickyHeadings}
      ?data-columns=${this.columns > 1}
      style=${o({ "--_columns": `${this.columns}` })}
    >
      ${this.feature("search")?.input(this)}
      ${this.layout === "drilldown" && this.path.length ? t`<button
              type="button"
              part="item back"
              data-id="__back"
              @click=${(e) => {
			e.stopPropagation(), this.closeLevel();
		}}
            >
              ‹ ${this.text("popoverBack")}
            </button>` : n}
      ${this.selectAll && this.multiple ? t`<button
              type="button"
              part="select-all"
              @click=${() => void this.toggleAll()}
            >
              ✓ ${this.format.number(this.values.length)} /
              ${this.format.number(this.source.length)}
            </button>` : n}
      ${a}
      ${this.feature("search")?.createRow(this, e)}
      ${s?.tooltip ? t`<div part="preview" role="note">${s.tooltip}</div>` : n}
      ${this.note ? t`<div part="note" role="status">${this.note}</div>` : n}
      <slot></slot>
    </div>`;
	}
	get selectedLabel() {
		let e = (this.multiple ? this.values : this.value ? [this.value] : []).map((e) => {
			let t = this.source.find((t) => p(t) === e)?.label ?? e;
			return this.formatValue ? this.formatValue(e) : t;
		});
		return e.length > 2 ? `${e.slice(0, 2).join(", ")} +${this.format.number(e.length - 2)}` : e.join(", ");
	}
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
		if (this.querySelector(":scope > [slot=\"trigger\"]") || this.anchor) return super.renderTrigger();
		let e = this.source.filter((e) => this.isChecked(e)), r = this.triggerRender ? this.triggerRender(e) : this.selectedLabel || this.placeholder || this.heading || "Menu", i = _(this.source, this.lastAction || this.defaultAction), a = t`<button
      type="button"
      part="trigger"
      aria-haspopup=${this.pattern === "listbox" ? "listbox" : "menu"}
      aria-expanded=${String(this.open)}
      aria-label=${this.splitButton ? "More options" : n}
      ?disabled=${this.disabled || this.busy}
      aria-busy=${this.busy ? "true" : n}
      title=${this.disabled && this.disabledReason ? this.disabledReason : n}
      @keydown=${(e) => {
			(e.key === "ArrowDown" || e.key === "ArrowUp") && (e.preventDefault(), this.initialFocus = e.key === "ArrowUp" ? "last" : this.initialFocus === "last" ? "first" : this.initialFocus, this.show("keyboard"));
		}}
    >
      ${this.splitButton ? n : r}
      ${this.triggerBadge ? t`<span part="badge">${this.triggerBadge}</span>` : n}
      <span aria-hidden="true">${this.busy ? "…" : "▾"}</span>
    </button>`;
		return this.splitButton ? t`<span part="split">
      <button
        type="button"
        part="main-action"
        ?disabled=${this.disabled}
        @click=${() => i && void this.activateItem(i)}
      >
        ${i?.label ?? r}
      </button>
      ${a}
    </span>` : a;
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("items") && (this.loaded_ = void 0, this.feature("remote")?.clear(this)), e.has("open") && !this.open && (this.path = [], this.query = "", this.note = ""), e.has("open") && this.open && this.feature("remote")?.reopen(this);
	}
	async getBrandReport() {
		return (await r(this, "theming"))?.brandReport(this);
	}
	async getBrandTokensCss() {
		return (await r(this, "theming"))?.brandTokensCss(this) ?? "";
	}
	updated(e) {
		if (super.updated(e), e.has("brand") && this.feature("theming")?.applyBrand(this), (e.has("anchor") || !this.hasUpdated) && this.rebind(), this.feature("remote")?.sync(this), this.feature("storage")?.restore(this), [
			"value",
			"values",
			"name"
		].some((t) => e.has(t))) {
			if (this.multiple) {
				let e = new FormData();
				for (let t of this.values) e.append(this.name, t);
				this.internals?.setFormValue?.(e);
			} else this.internals?.setFormValue?.(this.value);
		}
	}
};
a("dropdown", $);
// packages/components/dist/components/context-menu/war-context-menu.js
var Gt = class extends $ {
	static features = i({
		...$.features,
		diagnostics: {
			props: [],
			load: () => import("./warui-diagnostics2.mjs")
		}
	});
	static properties = {
		...$.properties,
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
	static styles = [$.styles, e`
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
	lastCommand = "";
	contrastWarned = !1;
	pending = "";
	undoStack;
	loadingChildren = /* @__PURE__ */ new Set();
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
	connectedCallback() {
		super.connectedCallback();
		let e = this.ownerDocument, t = (e) => {
			let t = e, n = t.composedPath()[0];
			(this.has_("contextmenu") || this.has_("longpress")) && (this.capture(n), this.anchorPoint = t.clientX || t.clientY ? {
				x: t.clientX,
				y: t.clientY
			} : void 0);
		}, n = (e) => {
			e.composedPath().some((e) => e instanceof Element && e.matches("[part=\"panel\"]")) || (this.has_("contextmenu") || this.has_("longpress")) && (t(e), this.open && e.type === "pointerdown" && e.button === 0 && this.hide("outside"));
		}, r = (e) => {
			let { key: t, shiftKey: n } = e;
			(t === "ContextMenu" || n && t === "F10") && (this.anchorPoint = void 0);
		}, i = (e) => {
			if (!this.targets || this.disabled) return;
			let n = e.composedPath()[0].closest?.(this.targets);
			n && (e.preventDefault(), t(e), this.hide("group").then(async () => {
				this.anchor = n, await this.show("contextmenu");
			}));
		}, a = () => {
			globalThis.process?.env?.NODE_ENV === "production" || this.contrastWarned || this.contrastReport().then((e) => {
				let t = e.filter((e) => !e.pass);
				t.length && !this.contrastWarned && (this.contrastWarned = !0, console.warn(`war-context-menu: contrast below WCAG AA: ${t.map((e) => `${e.name} ${e.ratio}:1 (needs ${e.required}:1)`).join("; ")}`));
			});
		};
		this.addEventListener("war-after-open", a), this.disposables.add(() => this.removeEventListener("war-after-open", a)), this.addEventListener("contextmenu", n, !0), this.addEventListener("pointerdown", n, !0), this.addEventListener("keydown", r, !0), e.addEventListener("contextmenu", i), this.disposables.add(() => {
			this.removeEventListener("contextmenu", n, !0), this.removeEventListener("pointerdown", n, !0), this.removeEventListener("keydown", r, !0), e.removeEventListener("contextmenu", i);
		});
	}
	has_(e) {
		return this.trigger.split(/[\s|]+/).includes(e);
	}
	capture(e, t) {
		this.contextData = t ?? { ...e.closest("[data-context]")?.dataset }, this.contextItems && (this.items = this.contextItems(this.contextData));
	}
	async contrastReport() {
		return (await r(this, "diagnostics"))?.contrastReport(this) ?? [];
	}
	async openAt(e, t, n) {
		if (!Number.isFinite(e) || !Number.isFinite(t)) return console.warn(`war-context-menu: invalid coordinates ${e}, ${t}`), !1;
		n !== void 0 && (this.contextData = n, this.contextItems && (this.items = this.contextItems(n))), this.anchorPoint = {
			x: e,
			y: t
		};
		let r = await this.show("api");
		return await this.reposition(), r;
	}
	openForElement(e) {
		return this.capture(e), this.anchorPoint = void 0, this.anchor = e, this.show("api");
	}
	async validate() {
		return (await r(this, "diagnostics"))?.validate(this) ?? [];
	}
	visibleItems(e) {
		let t = /* @__PURE__ */ new Set(), n = super.visibleItems(e).filter((e) => {
			let n = !!e && !!e.id && !t.has(e.id) && !e.hidden;
			return n && t.add(e.id), n && e.load && (e.children ??= []), n;
		}), r = [];
		return this.selectionCount > 1 && r.push({
			id: "__count",
			type: "label",
			label: `${this.format.number(this.selectionCount)} ✓`
		}), this.undoStack && !e && n.push({
			id: "__undo",
			label: this.undoLabel || `↶ ${this.undoStack.item.label}`
		}), [...r, ...n];
	}
	async activateItem(e) {
		let t = typeof e == "string" ? e : e.id;
		if (t === "__undo" && this.undoStack) {
			let { item: e, context: t } = this.undoStack;
			this.undoStack = void 0, await this.run(e, e.undo, t), this.hide("select");
			return;
		}
		let n = typeof e == "string" ? this.visibleItems().find((e) => e.id === t) : e;
		if (n) {
			if (!n.disabled && !n.children && !n.load) {
				if (!this.fire("before-select", { id: t }, !0)) return;
				if (this.confirmDestructive && n.tone === "danger" && this.pending !== t) {
					this.pending = t, this.warn(this.confirmLabel || `${n.label}? ↵`);
					return;
				}
			}
			this.pending = "", n.load ? this.openSubmenu(n.id, !0) : (await super.activateItem(n), n.disabled || n.children || n.action && (this.lastCommand = n.id, await this.run(n, n.action, this.contextData) && n.undo && (this.undoStack = {
				item: n,
				context: this.contextData
			})));
		}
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
	openSubmenu(e, t) {
		let n = (t) => {
			for (let r of t) {
				if (r.id === e) return r;
				let t = r.children && n(r.children);
				if (t) return t;
			}
		}, r = n(this.source);
		if (r?.load && !r.children?.length) {
			if (this.loadingChildren.has(e)) return;
			this.loadingChildren.add(e), r.children = [{
				id: `${e}-loading`,
				label: "…",
				disabled: !0
			}], r.load().catch((t) => (this.fire("action-error", {
				id: e,
				error: String(t)
			}), [])).then((n) => {
				r.children = n, this.loadingChildren.delete(e), this.requestUpdate(), t && super.openSubmenu(e, !0);
			});
		}
		super.openSubmenu(e, t);
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("open") && !this.open && (this.pending = "");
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
a("context-menu", Gt);
export { ut as _, At as a, Dt as c, pt as d, St as f, ht as g, xt as h, Z as i, q as l, _t as m, $ as n, jt as o, mt as p, Vt as r, Tt as s, Gt as t, bt as u, gt as v, vt as y };
