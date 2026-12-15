// packages/components/dist/components/icon-button/icon-button-actions.js
function e(e, t = 6e4) {
	let n = Number(e);
	return Number.isFinite(n) && n > 0 ? Math.min(n, t) : 0;
}
function t(e) {
	if (typeof e != "string" || !e.trim() || e.length > 40) return;
	let t = {
		key: "",
		ctrl: !1,
		meta: !1,
		alt: !1,
		shift: !1
	};
	for (let n of e.split("+")) {
		let e = n.trim().toLowerCase();
		if (!e) return;
		if (e === "ctrl" || e === "control") t.ctrl = !0;
		else if (e === "cmd" || e === "meta") t.meta = !0;
		else if (e === "mod") t.ctrl = !0;
		else if (e === "alt" || e === "option") t.alt = !0;
		else if (e === "shift") t.shift = !0;
		else if (t.key) return;
		else t.key = e === "esc" ? "escape" : e;
	}
	return t.key ? t : void 0;
}
function n(e, t) {
	let n = t.ctrl && !t.meta ? e.ctrlKey || e.metaKey : e.ctrlKey === t.ctrl && e.metaKey === t.meta;
	return e.key.toLowerCase() === t.key && n && e.altKey === t.alt && e.shiftKey === t.shift;
}
function r(e) {
	return [
		e.ctrl && "c",
		e.meta && "m",
		e.alt && "a",
		e.shift && "s",
		e.key
	].filter(Boolean).join("+");
}
var i = /* @__PURE__ */ new WeakMap();
function a(e, t, n) {
	let r = i.get(e);
	r || i.set(e, r = /* @__PURE__ */ new Map());
	let a = r.get(t) ?? [];
	return a.push(n), r.set(t, a), {
		owners: a,
		release: () => {
			let e = r.get(t);
			if (!e) return;
			let i = e.indexOf(n);
			i >= 0 && e.splice(i, 1), e.length || r.delete(t);
		}
	};
}
function o(e) {
	if (typeof e != "string") return [];
	let t = [];
	for (let n of e.split(",")) {
		let [e, r] = n.split(":").map((e) => e.trim()), i = Number(e);
		Number.isFinite(i) && i > 0 && i < 1e4 && r && [
			"xs",
			"sm",
			"md",
			"lg",
			"xl",
			"hidden"
		].includes(r) && t.push({
			max: i,
			value: r
		});
	}
	return t;
}
export { r as a, t as i, n, e as o, o as r, a as t };
