import { r as e } from "./warui-lit.mjs";
import { s as t } from "./warui-lit-html.mjs";
import { a as n, i as r, n as i, o as a, r as o, t as s } from "./warui-ports.mjs";
// packages/core/dist/diagram/transform.js
var c = [
	"nw",
	"n",
	"ne",
	"e",
	"se",
	"s",
	"sw",
	"w"
];
function l(e, t) {
	return {
		x: Math.min(e.x, t.x),
		y: Math.min(e.y, t.y),
		width: Math.abs(e.x - t.x),
		height: Math.abs(e.y - t.y)
	};
}
function u(e, t) {
	return e.x <= t.x + t.width && t.x <= e.x + e.width && e.y <= t.y + t.height && t.y <= e.y + e.height;
}
function d(e, t) {
	return t.x >= e.x && t.y >= e.y && t.x + t.width <= e.x + e.width && t.y + t.height <= e.y + e.height;
}
function f(e, t, n = "intersect") {
	return e.filter((e) => n === "contain" ? d(t, e) : u(t, e)).map((e) => e.id);
}
function p(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
		let a = t[r], o = t[i];
		a.y > e.y != o.y > e.y && e.x < (o.x - a.x) * (e.y - a.y) / (o.y - a.y) + a.x && (n = !n);
	}
	return n;
}
function m(e, t) {
	return t.length < 3 ? [] : e.filter((e) => p({
		x: e.x + e.width / 2,
		y: e.y + e.height / 2
	}, t)).map((e) => e.id);
}
function h(e, t = 3) {
	let n = [];
	for (let r of e) {
		let e = n[n.length - 1];
		(!e || Math.hypot(r.x - e.x, r.y - e.y) >= t) && n.push(r);
	}
	return n;
}
var g = (e, t, n) => Math.min(n, Math.max(t, e)), _ = (e, t) => t > 0 ? Math.round(e / t) * t : e;
function v(e, t, n, r, i = {}) {
	let a = i.minWidth ?? 1, o = i.minHeight ?? 1, s = i.maxWidth ?? 1e400, c = i.maxHeight ?? 1e400, l = t.includes("e") ? 1 : t.includes("w") ? -1 : 0, u = t.includes("s") ? 1 : t.includes("n") ? -1 : 0, d = i.fromCenter ? 2 : 1, f = e.width + l * n * d, p = e.height + u * r * d;
	if (i.snap && (l && (f = _(f, i.snap)), u && (p = _(p, i.snap))), i.keepAspect && e.width > 0 && e.height > 0) {
		let t = e.width / e.height;
		l && u ? Math.abs(f / e.width - 1) >= Math.abs(p / e.height - 1) ? p = f / t : f = p * t : l ? p = f / t : f = p * t;
	}
	let m = {
		w: a,
		h: o
	}, h = {
		w: s,
		h: c
	};
	if (i.keepAspect && e.height > 0) {
		let t = e.width / e.height;
		m = {
			w: Math.max(a, o * t),
			h: Math.max(o, a / t)
		}, h = {
			w: Math.min(s, c * t),
			h: Math.min(c, s / t)
		};
	}
	f = g(f, m.w, h.w), p = g(p, m.h, h.h);
	let v = e.x, y = e.y;
	return i.fromCenter ? (v = e.x + (e.width - f) / 2, y = e.y + (e.height - p) / 2) : (l < 0 && (v = e.x + e.width - f), u < 0 && (y = e.y + e.height - p)), {
		x: v,
		y,
		width: f,
		height: p
	};
}
function y(e, t) {
	return {
		x: t.includes("w") ? e.x : t.includes("e") ? e.x + e.width : e.x + e.width / 2,
		y: t.includes("n") ? e.y : t.includes("s") ? e.y + e.height : e.y + e.height / 2
	};
}
function b(e) {
	let t = {
		n: "north",
		s: "south",
		e: "east",
		w: "west"
	};
	return `Resize ${e.split("").map((e) => t[e]).join("-")}`;
}
function x(e, t) {
	let n = e.x + e.width / 2, r = e.y + e.height / 2;
	return S(Math.atan2(t.y - r, t.x - n) * 180 / Math.PI + 90);
}
function S(e) {
	return (e % 360 + 360) % 360;
}
function C(e, t) {
	return S(t > 0 ? Math.round(e / t) * t : e);
}
function w(e) {
	if (!e.length) return;
	let t = Math.min(...e.map((e) => e.x)), n = Math.min(...e.map((e) => e.y));
	return {
		x: t,
		y: n,
		width: Math.max(...e.map((e) => e.x + e.width)) - t,
		height: Math.max(...e.map((e) => e.y + e.height)) - n
	};
}
function T(e, t, n) {
	let r = t.width ? n.width / t.width : 1, i = t.height ? n.height / t.height : 1;
	return e.map((e) => ({
		...e,
		x: n.x + (e.x - t.x) * r,
		y: n.y + (e.y - t.y) * i,
		width: e.width * r,
		height: e.height * i
	}));
}
function E(e, t, n = 5) {
	let r = [
		e.x,
		e.x + e.width / 2,
		e.x + e.width
	], i = [
		e.y,
		e.y + e.height / 2,
		e.y + e.height
	], a = {
		dx: 0,
		dy: 0,
		ex: n + 1,
		ey: n + 1
	};
	for (let e of t) {
		for (let t of [
			e.x,
			e.x + e.width / 2,
			e.x + e.width
		]) for (let e of r) Math.abs(t - e) < a.ex && (a = {
			...a,
			dx: t - e,
			ex: Math.abs(t - e)
		});
		for (let t of [
			e.y,
			e.y + e.height / 2,
			e.y + e.height
		]) for (let e of i) Math.abs(t - e) < a.ey && (a = {
			...a,
			dy: t - e,
			ey: Math.abs(t - e)
		});
	}
	let o = a.ex <= n ? a.dx : 0, s = a.ey <= n ? a.dy : 0, c = {
		...e,
		x: e.x + o,
		y: e.y + s
	}, l = [];
	for (let e of t) {
		for (let t of [
			e.x,
			e.x + e.width / 2,
			e.x + e.width
		]) for (let r of [
			c.x,
			c.x + c.width / 2,
			c.x + c.width
		]) a.ex <= n && Math.abs(t - r) < .001 && l.push({
			axis: "x",
			position: t,
			from: Math.min(e.y, c.y),
			to: Math.max(e.y + e.height, c.y + c.height)
		});
		for (let t of [
			e.y,
			e.y + e.height / 2,
			e.y + e.height
		]) for (let r of [
			c.y,
			c.y + c.height / 2,
			c.y + c.height
		]) a.ey <= n && Math.abs(t - r) < .001 && l.push({
			axis: "y",
			position: t,
			from: Math.min(e.x, c.x),
			to: Math.max(e.x + e.width, c.x + c.width)
		});
	}
	return {
		dx: o,
		dy: s,
		guides: l
	};
}
function D(e, t, n = 44) {
	return t === "touch" || t === "pen" ? Math.max(e, n) : e;
}
// packages/core/dist/diagram/edge-tools.js
var O = (e) => `${e.nodeId}:${e.portId ?? ""}`;
function k(e, t, n) {
	let r = /* @__PURE__ */ new Set(), i = [t];
	for (; i.length;) {
		let t = i.pop();
		if (t === n) return !0;
		if (!r.has(t)) {
			r.add(t);
			for (let n of e) n.source.nodeId === t && i.push(n.target.nodeId);
		}
	}
	return !1;
}
function A(e, t, n, r = {}, i) {
	let a = e.filter((e) => e.id !== i);
	if (t.nodeId === n.nodeId && r.allowSelfReference === !1) return {
		ok: !1,
		reason: "self"
	};
	if (r.allowedPortPairs && !r.allowedPortPairs.includes(`${t.portId ?? ""}->${n.portId ?? ""}`)) return {
		ok: !1,
		reason: "pair"
	};
	if (r.maxConnectionsPerPort !== void 0) {
		for (let e of [t, n]) if (e.portId && a.filter((t) => O(t.source) === O(e) || O(t.target) === O(e)).length >= r.maxConnectionsPerPort) return {
			ok: !1,
			reason: "max"
		};
	}
	if (r.allowDuplicates === !1 && a.some((e) => O(e.source) === O(t) && O(e.target) === O(n))) return {
		ok: !1,
		reason: "duplicate"
	};
	if (r.allowCycles === !1 && k(a, n.nodeId, t.nodeId)) return {
		ok: !1,
		reason: "cycle"
	};
	if (r.validate) {
		let e = r.validate(t, n);
		if (e !== !0) return {
			ok: !1,
			reason: "custom",
			message: typeof e == "string" ? e : void 0
		};
	}
	return { ok: !0 };
}
// packages/core/dist/diagram/attachment.js
var j = [
	"top",
	"right",
	"bottom",
	"left"
];
function M(e, t, n) {
	let r = Math.min(Math.max(t.x - e.x, 0), e.width), i = Math.min(Math.max(t.y - e.y, 0), e.height), a = [
		i,
		e.width - r,
		e.height - i,
		r
	], o = j[a.indexOf(Math.min(...a))], s = o === "top" || o === "bottom" ? r / (e.width || 1) : i / (e.height || 1);
	return {
		id: n,
		x: 0,
		y: 0,
		side: o,
		offset: Math.round(s * 1e3) / 1e3,
		dynamic: !0
	};
}
function N(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r of t) r.source.nodeId === e.id && r.source.portId && n.add(r.source.portId), r.target.nodeId === e.id && r.target.portId && n.add(r.target.portId);
	return (e.ports ?? []).filter((e) => !e.dynamic || n.has(e.id));
}
function P(e, t, n, r, i = {}) {
	let a = e.find((e) => e.id === t);
	if (!a) return {
		ok: !1,
		reason: "unknown"
	};
	if (i.reconnectable === !1) return {
		ok: !1,
		reason: "locked"
	};
	if (r === null) return i.allowDetachToFloating ? {
		ok: !0,
		detached: !0,
		connector: {
			...a,
			[n]: { nodeId: a[n].nodeId }
		}
	} : {
		ok: !1,
		reason: "detach"
	};
	let o = A(e, n === "source" ? r : a.source, n === "target" ? r : a.target, i.rules, t);
	return o.ok ? {
		ok: !0,
		connector: {
			...a,
			[n]: { ...r }
		}
	} : {
		ok: !1,
		reason: o.reason
	};
}
var F = class {
	cell;
	cells = /* @__PURE__ */ new Map();
	constructor(e, t = 64) {
		this.cell = t;
		for (let i of e) for (let e of n(i)) {
			let n = r(i, e), a = `${Math.floor(n.x / t)},${Math.floor(n.y / t)}`, o = this.cells.get(a) ?? [];
			o.push({
				nodeId: i.id,
				portId: e.id,
				...n
			}), this.cells.set(a, o);
		}
	}
	get size() {
		let e = 0;
		for (let t of this.cells.values()) e += t.length;
		return e;
	}
	nearest(e, t) {
		let n = Math.ceil(t / this.cell), r = Math.floor(e.x / this.cell), i = Math.floor(e.y / this.cell), a, o = t;
		for (let t = r - n; t <= r + n; t++) for (let r = i - n; r <= i + n; r++) for (let n of this.cells.get(`${t},${r}`) ?? []) {
			let t = Math.hypot(n.x - e.x, n.y - e.y);
			t <= o && (a = n, o = t);
		}
		return a;
	}
};
function I(e, t = {}) {
	let n = t.hidden ?? .25, r = t.simple ?? .6;
	return e < n ? "hidden" : e < r ? "simple" : "full";
}
// packages/components/dist/components/diagram/transform-styles.js
var L = e`
  .tf-frame { fill: none; stroke: var(--war-diagram-selection); stroke-width: 1; stroke-dasharray: 4 2; pointer-events: none; }
  .tf-handle { fill: var(--war-diagram-node-bg); stroke: var(--war-diagram-selection); stroke-width: 1.5; }
  .tf-hit { fill: transparent; stroke: none; }
  .tf-handle-group:focus-visible .tf-handle { stroke-width: 3; }
  .tf-rotate-stem { stroke: var(--war-diagram-selection); pointer-events: none; }
  .tf-rotate .tf-handle { cursor: grab; }
  .tf-marquee { fill: var(--war-diagram-selection); fill-opacity: 0.12; stroke: var(--war-diagram-selection); stroke-dasharray: 4 2; pointer-events: none; }
  .tf-lasso { fill: var(--war-diagram-selection); fill-opacity: 0.08; stroke: var(--war-diagram-selection); stroke-dasharray: 4 2; pointer-events: none; }
  .tf-guide { stroke: var(--war-diagram-selection); stroke-width: 1; pointer-events: none; }
  .tf-port { cursor: crosshair; }
  .tf-port > :not(.tf-port-hit):not(text) { fill: var(--war-diagram-node-bg); stroke: var(--war-diagram-node-stroke); stroke-width: 1.5; }
  .tf-port.dir-input > :not(.tf-port-hit):not(text) { stroke: var(--war-diagram-selection); }
  .tf-port.hover > :not(.tf-port-hit):not(text), .tf-port.focused > :not(.tf-port-hit):not(text) { stroke: var(--war-diagram-selection); stroke-width: 3; }
  .tf-port.valid > :not(.tf-port-hit):not(text) { fill: var(--war-diagram-selection); }
  .tf-port.invalid { opacity: 0.35; }
  .tf-port.full > :not(.tf-port-hit):not(text) { stroke-dasharray: 2 2; }
  .tf-port-hit { fill: transparent; stroke: none; }
  .tf-port-label { fill: var(--war-diagram-node-label); font-size: 10px; pointer-events: none; }
  .tf-port-preview { stroke: var(--war-diagram-selection); stroke-width: 1.5; stroke-dasharray: 4 2; pointer-events: none; }
  .tf-port-preview.invalid { opacity: 0.4; }
  @media (prefers-reduced-motion: no-preference) { .tf-handle { transition: stroke-width 0.1s; } }
`, R = 8;
function z(e) {
	let n = (e.size ?? R) / 2;
	return e.shape === "square" ? t`<rect x=${-n} y=${-n} width=${n * 2} height=${n * 2}></rect>` : e.shape === "diamond" ? t`<polygon points=${`0,${-n} ${n},0 0,${n} ${-n},0`}></polygon>` : e.shape === "triangle" ? t`<polygon points=${`0,${-n} ${n},${n} ${-n},${n}`}></polygon>` : t`<circle r=${n}></circle>`;
}
// packages/components/dist/components/diagram/port-controller.js
var B = class {
	host;
	options;
	connect;
	hoverNode;
	hoverPort;
	index;
	indexSize = 0;
	kb;
	constructor(e) {
		this.host = e;
	}
	get active() {
		return this.connect !== void 0;
	}
	ref(e, t) {
		let r = e ? this.host.model.getNode(e) : void 0, i = r && t ? n(r).find((e) => e.id === t) : void 0;
		return r && i ? {
			node: r,
			port: i
		} : void 0;
	}
	check(e, t) {
		let n = this.connect?.reconnect?.connector.id, r = n ? this.host.model.connectors.filter((e) => e.id !== n) : this.host.model.connectors;
		return a(e, t, r, this.options?.validate);
	}
	oriented(e, t) {
		return e.port.direction === "input" && t.port.direction !== "input" ? [t, e] : [e, t];
	}
	pointerDown(e) {
		if (!this.options?.connect || this.host.readOnly || e.button !== 0) return !1;
		let t = e.target.closest(".tf-port");
		if (!t) return !1;
		let n = this.ref(t.getAttribute("data-node-id"), t.getAttribute("data-port-id")), r = this.host.clientToModel({
			x: e.clientX,
			y: e.clientY
		});
		if (!n || !r) return !1;
		if (this.connect = {
			pointerId: e.pointerId,
			from: n,
			to: r,
			moved: !1
		}, this.options.reconnect && e.shiftKey) {
			let t = [...this.host.model.connectors].reverse().find((e) => e.source.nodeId === n.node.id && e.source.portId === n.port.id || e.target.nodeId === n.node.id && e.target.portId === n.port.id);
			if (t) {
				let i = t.source.nodeId === n.node.id && t.source.portId === n.port.id ? "source" : "target", a = this.ref(t[i === "source" ? "target" : "source"].nodeId, t[i === "source" ? "target" : "source"].portId ?? null);
				a && (this.connect = {
					pointerId: e.pointerId,
					from: a,
					to: r,
					moved: !1,
					reconnect: {
						connector: t,
						end: i
					}
				}, this.host.emitTransform("reconnect-start", {
					id: t.id,
					end: i
				}));
			}
		}
		try {
			e.currentTarget.setPointerCapture?.(e.pointerId);
		} catch {}
		return this.host.requestUpdate(), !0;
	}
	pointerMove(e) {
		let t = this.host.clientToModel({
			x: e.clientX,
			y: e.clientY
		}), n = e.target?.closest?.(".tf-port"), r = n?.getAttribute("data-node-id") ?? void 0, i = n?.getAttribute("data-port-id") ?? void 0;
		if (r !== this.hoverNode || i !== this.hoverPort) {
			let e = this.hoverPort;
			this.hoverNode = r, this.hoverPort = i, e && !i && this.host.emitTransform("port-leave", { portId: e }), i && this.host.emitTransform("port-enter", {
				nodeId: r,
				portId: i
			}), this.host.requestUpdate();
		}
		let a = this.connect;
		if (!a || a.pointerId !== e.pointerId || !t) return !1;
		a.moved = !0, a.to = t;
		let o = this.options?.magnetRadius ?? 12, c = this.host.model.nodes, l = (e) => e.node.id !== a.from.node.id || e.port.id !== a.from.port.id, u;
		if (c.length > (this.options?.spatialIndexThreshold ?? 200)) {
			this.index && this.indexSize === c.length || (this.index = new F(c), this.indexSize = c.length);
			let e = this.index.nearest(t, o);
			u = e ? this.ref(e.nodeId, e.portId) : void 0, u && !l(u) && (u = void 0);
		} else u = s(t, c, o, l);
		return a.target = u, a.dynamicNode = !u && this.options?.dynamicPorts ? c.find((e) => e.id !== a.from.node.id && t.x >= e.x - o && t.x <= e.x + e.width + o && t.y >= e.y - o && t.y <= e.y + e.height + o) : void 0, a.reason = u ? this.check(...this.oriented(a.from, u)) : void 0, this.host.requestUpdate(), !0;
	}
	pointerUp(e) {
		let t = this.connect;
		if (!t || t.pointerId !== e.pointerId) return !1;
		if (this.connect = void 0, t.reconnect) this.handleFinishReconnect(t);
		else if (!t.moved) this.host.emitTransform("port-click", {
			nodeId: t.from.node.id,
			portId: t.from.port.id
		});
		else if (t.target && !t.reason) {
			let [e, n] = this.oriented(t.from, t.target);
			this.createConnector(e, n);
		} else if (t.dynamicNode) {
			let e = t.to, n = M(t.dynamicNode, e, `dyn-${this.host.model.connectors.length + 1}-${Math.round(e.x)}-${Math.round(e.y)}`);
			this.host.setSnapshot(), this.host.model.updateNode(t.dynamicNode.id, { ports: [...t.dynamicNode.ports ?? [], n] });
			let r = this.host.model.getNode(t.dynamicNode.id), i = r && this.ref(r.id, n.id);
			if (i) {
				let [e, a] = this.oriented(t.from, i);
				this.createConnector(e, a), this.host.emitTransform("port-add", {
					nodeId: r.id,
					port: n
				});
			}
		} else t.target && (this.host.emitTransform("port-connect-rejected", {
			from: t.from.port.id,
			to: t.target.port.id,
			reason: t.reason
		}), this.host.announce(t.reason ?? "Connection not allowed"));
		return this.host.requestUpdate(), !0;
	}
	handleFinishReconnect(e) {
		let t = e.reconnect, n = e.target && !e.reason ? P(this.host.model.connectors, t.connector.id, t.end, {
			nodeId: e.target.node.id,
			portId: e.target.port.id
		}) : !e.target && e.moved ? P(this.host.model.connectors, t.connector.id, t.end, null, { allowDetachToFloating: this.options?.reconnect?.allowDetachToFloating }) : {
			ok: !1,
			reason: e.reason
		};
		!n.ok || !n.connector ? this.host.emitTransform("reconnect-cancel", {
			id: t.connector.id,
			reason: n.reason
		}) : (this.host.setSnapshot(), this.host.model.removeConnector(t.connector.id), this.host.model.addConnector(n.connector), this.pruneDynamic(), this.host.emitTransform("reconnect", {
			id: t.connector.id,
			end: t.end,
			connector: n.connector,
			detached: n.detached === !0
		}), this.host.announce("Connector reconnected"));
	}
	pruneDynamic() {
		if (this.options?.dynamicPorts) for (let e of this.host.model.nodes) {
			if (!e.ports?.some((e) => e.dynamic)) continue;
			let t = N(e, this.host.model.connectors);
			t.length !== e.ports.length && this.host.model.updateNode(e.id, { ports: t });
		}
	}
	createConnector(e, t) {
		let n = `${e.node.id}.${e.port.id}->${t.node.id}.${t.port.id}`;
		this.host.setSnapshot(), this.host.model.addConnector({
			id: n,
			source: {
				nodeId: e.node.id,
				portId: e.port.id
			},
			target: {
				nodeId: t.node.id,
				portId: t.port.id
			}
		}), this.host.emitTransform("port-connect", {
			id: n,
			source: {
				nodeId: e.node.id,
				portId: e.port.id
			},
			target: {
				nodeId: t.node.id,
				portId: t.port.id
			}
		}), this.host.announce(`Connected ${i(e.node, e.port, this.host.model.connectors)} to ${t.port.label ?? t.port.id}`);
	}
	keyDown(e) {
		if (!this.options?.keyboard || this.host.readOnly) return !1;
		let t = this.host.selectedIds[0], r = this.kb ? this.host.model.getNode(this.kb.nodeId) : t ? this.host.model.getNode(t) : void 0, a = r ? n(r) : [];
		if (!this.kb) {
			if (e.key.toLowerCase() !== "p" || !r || !a.length) return !1;
			this.kb = {
				nodeId: r.id,
				index: 0
			};
		} else if (e.key === "Escape") this.kb = void 0;
		else if (e.key === "Tab" || e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowUp") {
			let t = e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "Tab" && e.shiftKey;
			this.kb.index = (this.kb.index + (t ? -1 : 1) + a.length) % a.length;
		} else if (e.key === "Enter") {
			let e = this.ref(this.kb.nodeId, a[this.kb.index]?.id ?? null);
			if (!e) return !1;
			if (!this.kb.source) this.kb.source = e;
			else {
				let [t, n] = this.oriented(this.kb.source, e), r = this.check(t, n);
				r ? (this.host.announce(r), this.host.emitTransform("port-connect-rejected", {
					from: t.port.id,
					to: n.port.id,
					reason: r
				})) : this.createConnector(t, n), this.kb = void 0;
			}
		} else return !1;
		let o = this.kb && r ? a[this.kb.index] : void 0;
		return o && r && this.host.announce(i(r, o, this.host.model.connectors)), this.host.requestUpdate(), !0;
	}
	addPort(e, t) {
		let n = this.host.model.getNode(e);
		return !n || n.ports?.some((e) => e.id === t.id) ? !1 : (this.host.setSnapshot(), this.host.model.updateNode(e, { ports: [...n.ports ?? [], t] }), this.host.emitTransform("port-add", {
			nodeId: e,
			port: t
		}), this.host.requestUpdate(), !0);
	}
	updatePort(e, t, n) {
		let r = this.host.model.getNode(e);
		return r?.ports?.some((e) => e.id === t) ? (this.host.setSnapshot(), this.host.model.updateNode(e, { ports: r.ports.map((e) => e.id === t ? {
			...e,
			...n
		} : e) }), this.host.emitTransform("port-update", {
			nodeId: e,
			portId: t,
			patch: n
		}), this.host.requestUpdate(), !0) : !1;
	}
	removePort(e, t) {
		let n = this.host.model.getNode(e);
		if (!n?.ports?.some((e) => e.id === t)) return !1;
		let r = this.host.model.connectors.filter((n) => n.source.nodeId === e && n.source.portId === t || n.target.nodeId === e && n.target.portId === t);
		if (r.length && this.options?.removePolicy === "block") return !1;
		this.host.setSnapshot();
		for (let e of r) this.host.model.removeConnector(e.id);
		return this.host.model.updateNode(e, { ports: n.ports.filter((e) => e.id !== t) }), this.host.emitTransform("port-remove", {
			nodeId: e,
			portId: t,
			removedConnectors: r.map((e) => e.id)
		}), this.host.requestUpdate(), !0;
	}
	visible(e, t) {
		let n = e.visibility ?? this.options?.visibility ?? "always";
		return n === "hidden" ? !1 : n === "always" ? !0 : n === "hover" ? this.hoverNode === t.id || this.hoverPort === e.id : n === "selected" ? this.host.selectedIds.includes(t.id) : this.connect !== void 0 || this.kb !== void 0;
	}
	render() {
		let e = this.options;
		if (!e) return [];
		let a = [], s = this.host.model.connectors, c = e.levelOfDetail ? I(this.host.viewport.zoom, e.levelOfDetail) : "full";
		if (c === "hidden") return a;
		for (let l of this.host.model.nodes) {
			let u = n(l).filter((e) => this.visible(e, l));
			if (!u.length) continue;
			let d = l.rotation ? `rotate(${l.rotation} ${l.x + l.width / 2} ${l.y + l.height / 2})` : "";
			a.push(t`<g class="tf-port-layer" data-node-id=${l.id} transform=${d}>${u.map((a) => {
				let u = r(l, a), d = this.connect && this.connect.from.node.id !== "" ? this.ref(l.id, a.id) : void 0, f = "";
				this.connect && e.highlightTargets !== !1 && d && (d.node.id !== this.connect.from.node.id || d.port.id !== this.connect.from.port.id) && (f = this.check(...this.oriented(this.connect.from, d)) ? " invalid" : " valid");
				let p = this.kb && this.kb.nodeId === l.id && n(l)[this.kb.index]?.id === a.id, m = o(s, l.id, a.id), h = a.maxConnections !== void 0 && m >= a.maxConnections, g = `tf-port${f}${p ? " focused" : ""}${h ? " full" : ""}${this.hoverPort === a.id ? " hover" : ""} dir-${a.direction ?? "bidirectional"}`, _ = a.label && e.showLabels !== !1 && c === "full" ? t`<text class="tf-port-label" x=${a.side === "left" ? -8 : 8} y="3" text-anchor=${a.side === "left" ? "end" : "start"}>${a.label}</text>` : "";
				return t`<g class=${g} part="port" data-node-id=${l.id} data-port-id=${a.id} data-side=${a.side ?? ""} role="button" aria-label=${i(l, a, s)} transform=${`translate(${u.x} ${u.y})`}><circle class="tf-port-hit" r="12"></circle>${e.render ? e.render(a, l) : z(a)}${_}</g>`;
			})}</g>`);
		}
		if (this.connect) {
			let e = r(this.connect.from.node, n(this.connect.from.node).find((e) => e.id === this.connect.from.port.id) ?? this.connect.from.port), i = this.connect.target ? r(this.connect.target.node, n(this.connect.target.node).find((e) => e.id === this.connect.target.port.id) ?? this.connect.target.port) : this.connect.to;
			a.push(t`<line class=${`tf-port-preview${this.connect.reason ? " invalid" : ""}`} part="port-preview" x1=${e.x} y1=${e.y} x2=${i.x} y2=${i.y}></line>`);
		}
		return a;
	}
}, V = (e) => ({
	x: e.x,
	y: e.y,
	width: e.width,
	height: e.height
}), H = class {
	host;
	options = {};
	gesture;
	guides = [];
	pointerType = "mouse";
	keyMode = !1;
	portController;
	constructor(e) {
		this.host = e, this.portController = new B(e);
	}
	get active() {
		return this.gesture !== void 0;
	}
	get keyboardTransforming() {
		return this.keyMode;
	}
	selectedNodes() {
		return this.host.selectedIds.map((e) => this.host.model.getNode(e)).filter((e) => !!e && !this.host.isLocked(e.id));
	}
	limits(e) {
		return {
			minWidth: e.minWidth,
			minHeight: e.minHeight,
			maxWidth: e.maxWidth,
			maxHeight: e.maxHeight
		};
	}
	pointerDown(e) {
		if (this.portController.options = this.options.ports, this.portController.pointerDown(e)) return !0;
		if (this.pointerType = e.pointerType || "mouse", e.button !== 0 || this.host.readOnly) return !1;
		let t = e.target, n = this.host.clientToModel({
			x: e.clientX,
			y: e.clientY
		});
		if (!n) return !1;
		let r = t.closest(".tf-handle-group");
		if (r) {
			let t = this.selectedNodes();
			if (!t.length) return !1;
			if (r.getAttribute("data-kind") === "rotate") {
				let n = t[0];
				this.gesture = {
					kind: "rotate",
					pointerId: e.pointerId,
					id: n.id,
					startRotation: n.rotation ?? 0,
					recorded: !1
				};
			} else {
				let i = new Map(t.map((e) => [e.id, V(e)])), a = w([...i.values()]);
				this.gesture = {
					kind: "resize",
					pointerId: e.pointerId,
					handle: r.getAttribute("data-handle"),
					start: i,
					from: a,
					startPoint: n,
					recorded: !1
				};
			}
			return this.capture(e), !0;
		}
		let i = this.options.tool ?? "pointer", a = !t.closest(".diagram-node, .diagram-connector, .er-port"), o = e.pointerType === "touch" && i === "pointer";
		if (a && i !== "pointer" && !o) {
			let t = e.shiftKey || e.ctrlKey || e.metaKey;
			return this.gesture = i === "lasso" ? {
				kind: "lasso",
				pointerId: e.pointerId,
				points: [n],
				additive: t
			} : {
				kind: "marquee",
				pointerId: e.pointerId,
				origin: n,
				current: n,
				additive: t
			}, this.capture(e), this.host.requestUpdate(), !0;
		}
		return !1;
	}
	capture(e) {
		try {
			e.currentTarget.setPointerCapture?.(e.pointerId);
		} catch {}
	}
	pointerMove(e) {
		if (this.portController.options = this.options.ports, this.portController.pointerMove(e)) return !0;
		let t = this.gesture;
		if (!t || t.pointerId !== e.pointerId) return !1;
		let n = this.host.clientToModel({
			x: e.clientX,
			y: e.clientY
		});
		return n && (t.kind === "marquee" ? t.current = n : t.kind === "lasso" ? t.points.push(n) : t.kind === "resize" ? this.applyResize(t, n, e) : this.applyRotate(t, n, e), this.host.requestUpdate()), !0;
	}
	applyResize(e, t, n) {
		let r = this.options, i = t.x - e.startPoint.x, a = t.y - e.startPoint.y, o = e.start.size === 1 ? this.host.model.getNode([...e.start.keys()][0]) : void 0, s = v(e.from, e.handle, i, a, {
			...o ? this.limits(o) : {},
			keepAspect: r.keepAspect || n.shiftKey,
			fromCenter: r.centerResize || n.altKey,
			snap: r.resizeSnap
		}), c = s;
		if (this.guides = [], r.guides) {
			let t = E(s, this.host.model.nodes.filter((t) => !e.start.has(t.id)).map(V), r.guideThreshold ?? 5);
			this.guides = t.guides, t.dx && e.handle.includes("e") ? c = {
				...c,
				width: c.width + t.dx
			} : t.dx && e.handle.includes("w") && (c = {
				...c,
				x: c.x + t.dx,
				width: c.width - t.dx
			}), t.dy && e.handle.includes("s") ? c = {
				...c,
				height: c.height + t.dy
			} : t.dy && e.handle.includes("n") && (c = {
				...c,
				y: c.y + t.dy,
				height: c.height - t.dy
			});
		}
		let l = [...e.start.entries()].map(([e, t]) => ({
			id: e,
			...t
		})), u = r.groupTransform === !1 && l.length > 1 ? l : T(l, e.from, c);
		if (!r.validate || r.validate({
			id: u[0].id,
			kind: "resize",
			rect: c,
			rotation: 0
		})) {
			e.recorded ||= (this.host.setSnapshot(), !0);
			for (let e of u) this.host.model.updateNode(e.id, {
				x: e.x,
				y: e.y,
				width: e.width,
				height: e.height
			});
		}
	}
	applyRotate(e, t, n) {
		let r = this.host.model.getNode(e.id);
		if (!r) return;
		let i = n.shiftKey ? 15 : this.options.angleSnap ?? 0, a = C(x(V(r), t), i);
		(!this.options.validate || this.options.validate({
			id: r.id,
			kind: "rotate",
			rect: V(r),
			rotation: a
		})) && (e.recorded ||= (this.host.setSnapshot(), !0), this.host.model.updateNode(r.id, { rotation: a }));
	}
	pointerUp(e) {
		if (this.portController.pointerUp(e)) return !0;
		let t = this.gesture;
		if (!t || t.pointerId !== e.pointerId) return !1;
		if (this.gesture = void 0, this.guides = [], t.kind === "marquee" || t.kind === "lasso") {
			let e = this.host.model.nodes.map((e) => ({
				id: e.id,
				...V(e)
			})), n = t.kind === "marquee" ? f(e, l(t.origin, t.current), this.options.marqueeMode ?? "intersect") : m(e, h(t.points));
			this.host.selectFromGesture(n, t.additive), this.host.emitTransform(t.kind === "marquee" ? "marquee-select" : "lasso-select", { ids: n });
		} else {
			let e = t.kind === "resize" ? [...t.start.keys()] : [t.id];
			this.host.emitTransform(t.kind === "resize" ? "transform-resize" : "transform-rotate", {
				ids: e,
				nodes: e.map((e) => this.host.model.getNode(e))
			});
		}
		return this.host.requestUpdate(), !0;
	}
	keyDown(e) {
		if (this.portController.options = this.options.ports, this.portController.keyDown(e)) return !0;
		if (!this.options.keyboardMode || this.host.readOnly) return !1;
		if (!this.keyMode) return e.key === "Enter" && e.shiftKey && this.selectedNodes().length ? (this.keyMode = !0, this.host.announce("Transform mode on. Arrows resize, R rotates, Escape exits."), this.host.requestUpdate(), !0) : !1;
		let t = this.selectedNodes(), n = e.shiftKey ? 10 : 1;
		if (e.key === "Escape" || e.key === "Enter") return this.keyMode = !1, this.host.announce("Transform mode off."), this.host.requestUpdate(), !0;
		let r = {
			ArrowRight: [n, 0],
			ArrowLeft: [-n, 0],
			ArrowDown: [0, n],
			ArrowUp: [0, -n]
		}[e.key];
		if (!t.length || !r && e.key.toLowerCase() !== "r") return !1;
		this.host.setSnapshot();
		for (let n of t) if (r) {
			let e = v(V(n), r[0] ? "e" : "s", r[0], r[1], this.limits(n));
			this.host.model.updateNode(n.id, {
				width: e.width,
				height: e.height
			});
		} else this.host.model.updateNode(n.id, { rotation: C((n.rotation ?? 0) + (e.shiftKey ? -15 : 15), 15) });
		let i = t[0], a = this.host.model.getNode(i.id);
		return this.host.announce(`${a.width} by ${a.height}, rotation ${a.rotation ?? 0} degrees`), this.host.emitTransform("transform-resize", {
			ids: t.map((e) => e.id),
			nodes: t.map((e) => this.host.model.getNode(e.id))
		}), this.host.requestUpdate(), !0;
	}
	render() {
		let e = this.options, n = [], r = this.gesture;
		if (r?.kind === "marquee") {
			let e = l(r.origin, r.current);
			n.push(t`<rect class="tf-marquee" part="marquee" x=${e.x} y=${e.y} width=${e.width} height=${e.height}></rect>`);
		} else r?.kind === "lasso" && n.push(t`<polygon class="tf-lasso" part="lasso" points=${r.points.map((e) => `${e.x},${e.y}`).join(" ")}></polygon>`);
		for (let e of this.guides) n.push(t`<line class="tf-guide" part="guide" x1=${e.axis === "x" ? e.position : e.from} x2=${e.axis === "x" ? e.position : e.to} y1=${e.axis === "x" ? e.from : e.position} y2=${e.axis === "x" ? e.to : e.position}></line>`);
		let i = this.selectedNodes();
		if ((e.handles || e.rotate || this.keyMode) && i.length && !this.host.readOnly && (i.length === 1 || e.groupTransform !== !1)) {
			let r = i.length === 1 ? V(i[0]) : w(i.map(V)), a = i.length === 1 ? i[0].rotation ?? 0 : 0, o = Math.max(this.host.viewport.zoom, .01), s = (e.handleSize ?? 8) / o, l = D(e.handleSize ?? 8, this.pointerType, e.touchHandleSize ?? 44) / o, u = this.keyMode ? "0" : "-1", d = e.handles || this.keyMode ? c.map((e) => {
				let n = y(r, e);
				return t`<g class="tf-handle-group" part="resize-handle" data-handle=${e} role="button" tabindex=${u} aria-label=${b(e)}><circle class="tf-hit" cx=${n.x} cy=${n.y} r=${l / 2}></circle><rect class="tf-handle" x=${n.x - s / 2} y=${n.y - s / 2} width=${s} height=${s} data-cursor=${e}></rect></g>`;
			}) : [], f = y(r, "n"), p = e.rotate && i.length === 1 ? t`<line class="tf-rotate-stem" x1=${f.x} y1=${f.y} x2=${f.x} y2=${f.y - 24 / o}></line><g class="tf-handle-group tf-rotate" part="rotate-handle" data-kind="rotate" role="button" tabindex=${u} aria-label="Rotate"><circle class="tf-hit" cx=${f.x} cy=${f.y - 24 / o} r=${l / 2}></circle><circle class="tf-handle" cx=${f.x} cy=${f.y - 24 / o} r=${s / 2}></circle></g>` : void 0;
			n.push(t`<g class="tf-overlay" part="transform-overlay" transform=${a ? `rotate(${a} ${r.x + r.width / 2} ${r.y + r.height / 2})` : ""}><rect class="tf-frame" x=${r.x} y=${r.y} width=${r.width} height=${r.height}></rect>${d}${p ?? ""}</g>`);
		}
		return this.portController.options = e.ports, n.push(...this.portController.render()), n;
	}
}, U = L, W = /* @__PURE__ */ new WeakMap();
function G(e) {
	let t = W.get(e);
	return t || (t = new H(e), W.set(e, t)), t.options = e.transformOptions ?? {}, t;
}
function K(e) {
	return G(e).render();
}
function q(e, t) {
	return G(e).pointerDown(t);
}
function J(e, t) {
	return G(e).pointerMove(t);
}
function Y(e, t) {
	return G(e).pointerUp(t);
}
function X(e, t) {
	return G(e).keyDown(t);
}
function Z(e, t, n) {
	let r = G(e);
	return r.portController.options = e.transformOptions?.ports, r.portController.addPort(t, n);
}
function Q(e, t, n, r) {
	let i = G(e);
	return i.portController.options = e.transformOptions?.ports, i.portController.updatePort(t, n, r);
}
function $(e, t, n) {
	let r = G(e);
	return r.portController.options = e.transformOptions?.ports, r.portController.removePort(t, n);
}
export { Z as addPort, G as controllerFor, X as keyDown, q as pointerDown, J as pointerMove, Y as pointerUp, $ as removePort, K as render, U as styles, Q as updatePort };
