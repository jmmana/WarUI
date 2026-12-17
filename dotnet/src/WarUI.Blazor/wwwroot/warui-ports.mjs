// ../gemini-lote3/packages/core/dist/diagram/ports.js
var e = [
	"top",
	"right",
	"bottom",
	"left"
];
function t(t) {
	let n = (t.ports ?? []).map((e) => ({
		...e.group ? t.portGroups?.[e.group] : void 0,
		...e
	}));
	for (let r of e) {
		let e = n.filter((e) => e.side === r), i = e.filter((e) => e.offset === void 0);
		for (let n of e) {
			let e = n.offset ?? (i.indexOf(n) + 1) / (i.length + 1);
			r === "top" || r === "bottom" ? (n.x = e * t.width, n.y = r === "top" ? 0 : t.height) : (n.x = r === "left" ? 0 : t.width, n.y = e * t.height);
		}
	}
	return n;
}
function n(e, t) {
	return {
		x: e.x + t.x,
		y: e.y + t.y
	};
}
function r(e, t, n) {
	return e.filter((e) => e.source.nodeId === t && e.source.portId === n || e.target.nodeId === t && e.target.portId === n).length;
}
function i(e, t, n, i) {
	if (e.node.id === t.node.id && e.port.id === t.port.id) return "A port cannot connect to itself.";
	if (e.port.direction === "input") return "The source port only accepts incoming connections.";
	if (t.port.direction === "output") return "The target port only provides outgoing connections.";
	if (t.port.accepts?.length && !t.port.accepts.includes(e.port.portType ?? "")) return `The target port does not accept ${e.port.portType ?? "untyped"} connections.`;
	for (let i of [e, t]) if (i.port.maxConnections !== void 0 && r(n, i.node.id, i.port.id) >= i.port.maxConnections) return `Port ${i.port.label ?? i.port.id} allows at most ${i.port.maxConnections} connection(s).`;
	return i?.(e, t);
}
function a(e, r, i, a) {
	let o, s = i;
	for (let i of r) for (let r of t(i)) {
		let t = n(i, r), c = Math.hypot(t.x - e.x, t.y - e.y);
		c <= s && (!a || a({
			node: i,
			port: r
		})) && (o = {
			node: i,
			port: r
		}, s = c);
	}
	return o;
}
function o(e, t, n) {
	let i = r(n, e.id, t.id), a = t.direction === "input" ? "input" : t.direction === "output" ? "output" : "port";
	return `${t.label ?? t.id}, ${a}, ${i} connection${i === 1 ? "" : "s"}`;
}
export { t as a, n as i, o as n, i as o, r, a as t };
