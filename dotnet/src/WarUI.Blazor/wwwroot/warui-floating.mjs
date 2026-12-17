// ../gemini-lote3/packages/core/dist/dock/document-area.js
var e = class extends Error {
	name = "DockLayoutError";
};
// ../gemini-lote3/packages/core/dist/dock/tree.js
function t(e) {
	return JSON.parse(JSON.stringify(e));
}
function n(e, t, r) {
	t(e, r), e.children?.forEach((r) => n(r, t, e));
}
function r(e) {
	let t = Array.isArray(e.floating) ? e.floating : [];
	return [e.root, ...t.flatMap((e) => e.root ? [e.root] : [])];
}
function i(e, t) {
	for (let i of r(e)) {
		let e;
		if (n(i, (n) => {
			let r = n.panes?.find((e) => e.id === t);
			r && !e && (e = {
				pane: r,
				group: n
			});
		}), e) return e;
	}
}
function a(e, n) {
	let r = t(e), a = i(r, n);
	if (!a) return;
	let { pane: o, group: s } = a, c = s.panes, l = c.indexOf(o);
	return c.splice(l, 1), s.activePaneId === n && (s.activePaneId = (c[l] ?? c[l - 1])?.id ?? null), {
		layout: r,
		pane: o
	};
}
function o(e, t) {
	let i;
	for (let a of r(e)) n(a, (e) => {
		e.id === t && !i && (i = e);
	});
	return i;
}
// ../gemini-lote3/packages/core/dist/dock/floating.js
function s(e) {
	return Array.isArray(e.floating) ? e.floating : [];
}
function c(e, t) {
	let n = { ...e };
	return t.length === 0 ? delete n.floating : n.floating = t, n;
}
function l(n, r, i) {
	let o = a(n, r);
	if (!o) throw new e(`Unknown pane: ${r}`);
	if (i.width <= 0 || i.height <= 0) throw new e("Floating bounds need a positive size");
	let l = t(s(o.layout)), u = Math.max(0, ...l.map((e) => e.zIndex));
	return l.push({
		id: `float-${r}`,
		bounds: { ...i },
		zIndex: u + 1,
		root: {
			type: "tabs",
			id: `float-${r}-group`,
			activePaneId: r,
			panes: [o.pane]
		}
	}), c(o.layout, l);
}
function u(t, n, r) {
	if (!o(t, r.groupId)?.panes) throw new e(`Unknown target group: ${r.groupId}`);
	let i = a(t, n);
	if (!i) throw new e(`Unknown pane: ${n}`);
	let l = o(i.layout, r.groupId);
	if (!l?.panes) throw new e("Target group vanished");
	let u = Math.min(r.index ?? l.panes.length, l.panes.length);
	l.panes.splice(u, 0, i.pane), l.activePaneId = n;
	let d = s(i.layout).filter((e) => (e.root.panes?.length ?? 0) > 0);
	return c(i.layout, d);
}
function d(t, n) {
	let r = s(t), i = r.find((e) => e.id === n);
	if (!i) throw new e(`Unknown window: ${n}`);
	let a = Math.max(...r.map((e) => e.zIndex));
	return i.zIndex === a && r.filter((e) => e.zIndex === a).length === 1 ? t : c(t, r.map((e) => e.id === n ? {
		...e,
		zIndex: a + 1
	} : e));
}
export { t as a, e as c, s as i, u as n, a as o, l as r, o as s, d as t };
