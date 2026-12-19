import "./warui-lit.mjs";
import { s as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/candlestick-chart/features/drawings.js
var t = {
	trend: 2,
	fib: 2,
	zone: 2,
	measure: 2,
	hline: 1,
	vline: 1,
	note: 1
};
function n(e, n) {
	if (this.tool === "none") return;
	let r = n, i = this.series[Math.round(this.indexOf(e))];
	this.magnet && i && (r = [
		i.o,
		i.h,
		i.l,
		i.c
	].reduce((e, t) => Math.abs(t - n) < Math.abs(e - n) ? t : e));
	let a = [...this.pending, {
		time: e,
		price: r
	}];
	if (a.length < t[this.tool]) {
		this.pending = a;
		return;
	}
	let o = {
		id: `d${++this.ids}`,
		type: this.tool,
		points: a,
		...this.tool === "note" ? { text: "Note" } : {}
	};
	this.pending = [], this.drawings = [...this.drawings, o], this.emit("drawing-add", o);
}
function r(e, t) {
	this.drawings = this.drawings.map((n) => n.id === e && (!n.locked || "locked" in t) ? {
		...n,
		...t
	} : n), this.emit("drawing-change", {
		id: e,
		...t
	});
}
function i(e) {
	this.drawings.find((t) => t.id === e)?.locked || (this.drawings = this.drawings.filter((t) => t.id !== e), this.picked === e && (this.picked = ""), this.emit("drawing-change", {
		id: e,
		removed: !0
	}));
}
function a() {
	return this.drawings.map((e) => ({
		...e,
		points: [...e.points]
	}));
}
function o(t, n, r, i, a, o, s, c, l) {
	let u;
	if (n.type === "hline") u = e`<path d="M${o} ${r.y}H${o + s}" style=${a}></path><text x=${o + 4} y=${r.y - 3}>${t.formatValue(r.price)}</text>`;
	else if (n.type === "vline") u = e`<path d="M${r.x} ${c.top}V${c.top + c.height}" style=${a}></path>`;
	else if (n.type === "note") u = e`<circle cx=${r.x} cy=${r.y} r="4" style="fill:var(--war-color-warning);stroke:var(--war-color-on-surface)"></circle><text x=${r.x + 8} y=${r.y - 6}>${n.text ?? ""}</text>`;
	else if (i && n.type === "trend") u = e`<path d="M${r.x} ${r.y}L${i.x} ${i.y}" style=${a}></path>`;
	else if (i && n.type === "zone") u = e`<rect x=${Math.min(r.x, i.x)} y=${Math.min(r.y, i.y)} width=${Math.abs(i.x - r.x)} height=${Math.abs(i.y - r.y)} style="fill:var(--war-color-info);opacity:0.2;stroke:var(--war-color-info)"></rect>`;
	else if (i && n.type === "fib") u = e`${[
		0,
		.236,
		.382,
		.5,
		.618,
		.786,
		1
	].map((n) => {
		let a = r.price + (i.price - r.price) * n;
		return e`<path d="M${Math.min(r.x, i.x)} ${l(a)}H${o + s}" style="stroke:var(--war-color-secondary);stroke-dasharray:3 3"></path>
          <text x=${o + s - 4} y=${l(a) - 2} text-anchor="end">${n} · ${t.formatValue(Math.round(a * 100) / 100)}</text>`;
	})}`;
	else if (i && n.type === "measure") {
		let n = i.price - r.price, o = Math.round(t.indexOf(i.time) - t.indexOf(r.time));
		u = e`<path d="M${r.x} ${r.y}L${i.x} ${i.y}" style=${a}></path>
        <text part="measure" x=${(r.x + i.x) / 2} y=${(r.y + i.y) / 2 - 6} text-anchor="middle" style="font-weight:600">${n >= 0 ? "+" : ""}${t.formatValue(Math.round(n * 100) / 100)} (${(n / r.price * 100).toFixed(2)}%) · ${o} bars</text>`;
	}
	return u;
}
function s(t, n, r, i, a, s, c) {
	let l = [];
	for (let t of this.drawings) {
		if (t.hidden) continue;
		let u = t.points.map((e) => ({
			x: c(this.indexOf(e.time)) + a / 2,
			y: s(e.price),
			price: e.price,
			time: e.time
		})), d = u[0], f = u[1], p = this.picked === t.id, m = `stroke:${p ? "var(--war-color-primary)" : "var(--war-color-on-surface)"};stroke-width:${p ? 3 : 1.5};fill:none`, h = o(this, t, d, f, m, n, r, i, s);
		h && l.push(e`<g part="drawing" data-drawing=${t.id} data-type=${t.type} style="cursor:pointer" @click=${(e) => {
			this.tool === "none" && (e.stopPropagation(), this.picked = this.picked === t.id ? "" : t.id);
		}}>${h}</g>`);
	}
	t.push(e`<clipPath id="${this.uid}-plot"><rect x=${n} y=${i.top} width=${Math.max(0, r)} height=${Math.max(0, i.height)}></rect></clipPath><g clip-path="url(#${this.uid}-plot)">${l}</g>`);
	for (let [n, r] of this.pending.entries()) t.push(e`<circle aria-hidden="true" cx=${c(this.indexOf(r.time)) + a / 2} cy=${s(r.price)} r="4" style="fill:var(--war-color-primary)" data-pending=${n}></circle>`);
}
export { a as getDrawings, n as placePoint, i as removeDrawing, s as render, r as updateDrawing };
