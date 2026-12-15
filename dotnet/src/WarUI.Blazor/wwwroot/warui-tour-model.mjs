// packages/components/dist/components/tour/tour-model.js
function e(e, t, n, r) {
	if (!e) return "";
	let i = typeof e.role == "string" ? [e.role] : e.role;
	if (i && !i.includes(t.role ?? "")) return `role is not ${i.join(" or ")}`;
	if (e.flag && !t.flags?.includes(e.flag)) return `flag ${e.flag} is off`;
	if (e.exists && !n(e.exists)) return `${e.exists} is not on the page`;
	for (let [n, r] of Object.entries(e.equals ?? {})) if (t.values?.[n] !== r) return `${n} is not ${r}`;
	return e.from && r < Date.parse(e.from) ? `before ${e.from}` : e.until && r > Date.parse(e.until) ? `after ${e.until}` : "";
}
function t(e, t) {
	let n = [], r = /* @__PURE__ */ new Set();
	e.forEach((e, i) => {
		let a = `step ${i + 1}`;
		e.id && (r.has(e.id) && n.push(`${a}: duplicate id "${e.id}"`), r.add(e.id)), e.title || n.push(`${a}: no title`), typeof e.target == "string" && !t(e.target) && n.push(`${a}: target "${e.target}" not found`);
	});
	for (let t of e) for (let e of [t.next, ...(t.branches ?? []).map((e) => e.next)]) e && !r.has(e) && n.push(`unknown next step "${e}"`);
	return n;
}
function n(e, t, n, r, i = {}) {
	let { flip: a = !0, align: o = "center", gap: s = 12, rtl: c = !1 } = i, l = (e, t, n, r) => Math.max(t, Math.min(e, t + r - n));
	if (r === "center") return {
		x: n.x + (n.width - t.width) / 2,
		y: n.y + (n.height - t.height) / 2,
		side: "center"
	};
	let u = c ? "end" : "start", d = {
		top: e.y - n.y - s - t.height,
		bottom: n.y + n.height - e.y - e.height - s - t.height,
		[u]: e.x - n.x - s - t.width,
		[u === "start" ? "end" : "start"]: n.x + n.width - e.x - e.width - s - t.width
	}, f = {
		top: "bottom",
		bottom: "top",
		start: "end",
		end: "start"
	}, p = r;
	a && d[p] < 0 && d[f[p]] > d[p] && (p = f[p]);
	let m = (e, t, n) => o === "start" ? e : o === "end" ? e + t - n : e + (t - n) / 2, h, g;
	return p === "top" || p === "bottom" ? (h = m(e.x, e.width, t.width), g = p === "top" ? e.y - s - t.height : e.y + e.height + s) : (g = m(e.y, e.height, t.height), h = p === u ? e.x - s - t.width : e.x + e.width + s), {
		x: l(h, n.x, t.width, n.width),
		y: l(g, n.y, t.height, n.height),
		side: p
	};
}
function r(e, t, n, r = "") {
	let { x: i, y: a, width: o, height: s } = e;
	if (t === "path" && r) return r.replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g, (e, t, n) => `${i + Number(t) / 100 * o} ${a + Number(n) / 100 * s}`);
	if (t === "circle") {
		let e = Math.hypot(o, s) / 2, t = i + o / 2, n = a + s / 2;
		return `M${t - e} ${n}a${e} ${e} 0 1 0 ${e * 2} 0a${e} ${e} 0 1 0 ${-e * 2} 0Z`;
	}
	let c = Math.min(n, o / 2, s / 2);
	return `M${i + c} ${a}h${o - c * 2}a${c} ${c} 0 0 1 ${c} ${c}v${s - c * 2}a${c} ${c} 0 0 1 ${-c} ${c}h${-(o - c * 2)}a${c} ${c} 0 0 1 ${-c} ${-c}v${-(s - c * 2)}a${c} ${c} 0 0 1 ${c} ${-c}Z`;
}
function i(e, t, n = String) {
	return e.replace(/\{(\w+)(?:\|([^}]*))?\}/g, (e, r, i) => {
		let a = t[r];
		return a === void 0 || a === "" ? i ?? e : typeof a == "string" ? a : n(a);
	});
}
function a(e) {
	return /^(https?:|mailto:|#|\/|\.)/i.test(e.trim()) ? e.trim() : "";
}
function o(e) {
	return e.split("\n").filter((e) => e.trim()).map((e) => {
		let t = /^\s*[-*]\s+/.test(e), n = t ? e.replace(/^\s*[-*]\s+/, "") : e, r = [], i = /\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g, o = 0;
		for (let e of n.matchAll(i)) {
			if (e.index > o && r.push({
				kind: "text",
				text: n.slice(o, e.index)
			}), e[1]) r.push({
				kind: "bold",
				text: e[1]
			});
			else if (e[2]) r.push({
				kind: "italic",
				text: e[2]
			});
			else if (e[3]) r.push({
				kind: "code",
				text: e[3]
			});
			else {
				let t = a(e[5]);
				r.push(t ? {
					kind: "link",
					text: e[4],
					href: t
				} : {
					kind: "text",
					text: e[4]
				});
			}
			o = e.index + e[0].length;
		}
		return o < n.length && r.push({
			kind: "text",
			text: n.slice(o)
		}), {
			list: t,
			tokens: r
		};
	});
}
function s(e, t) {
	let n = t ? {
		Mod: "⌘",
		Alt: "⌥",
		Shift: "⇧",
		Enter: "↩"
	} : { Mod: "Ctrl" };
	return e.map((e) => n[e] ?? e);
}
function c(e, t = "Tour") {
	let n = (e) => e.replace(/[&<>"]/g, (e) => `&#${e.charCodeAt(0)};`), r = e[0];
	return `<war-tour label="${n(t)}" mode="inline"><template shadowrootmode="open"><div role="group" aria-label="${n(t)}"><h2>${n(r?.title ?? "")}</h2><p>${n(r?.text ?? "")}</p></div></template></war-tour>`;
}
function l(e) {
	return e.map((e, t) => ({
		id: `row-${t + 1}`,
		target: e.element ?? null,
		title: e.heading,
		text: e.body ?? ""
	}));
}
export { o as a, a as c, e as i, t as l, r as n, n as o, s as r, c as s, i as t, l as u };
