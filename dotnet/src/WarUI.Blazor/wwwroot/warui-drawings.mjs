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
function o(t, n, r, i, a, o, s) {
	let c = [];
	for (let t of this.drawings) {
		if (t.hidden) continue;
		let l = t.points.map((e) => ({
			x: s(this.indexOf(e.time)) + a / 2,
			y: o(e.price),
			price: e.price,
			time: e.time
		})), u = l[0], d = l[1], f = this.picked === t.id, p = `stroke:${f ? "var(--war-color-primary)" : "var(--war-color-on-surface)"};stroke-width:${f ? 3 : 1.5};fill:none`, m;
		if (t.type === "hline") m = e`<path d="M${n} ${u.y}H${n + r}" style=${p}></path><text x=${n + 4} y=${u.y - 3}>${this.formatValue(u.price)}</text>`;
		else if (t.type === "vline") m = e`<path d="M${u.x} ${i.top}V${i.top + i.height}" style=${p}></path>`;
		else if (t.type === "note") m = e`<circle cx=${u.x} cy=${u.y} r="4" style="fill:var(--war-color-warning);stroke:var(--war-color-on-surface)"></circle><text x=${u.x + 8} y=${u.y - 6}>${t.text ?? ""}</text>`;
		else if (d && t.type === "trend") m = e`<path d="M${u.x} ${u.y}L${d.x} ${d.y}" style=${p}></path>`;
		else if (d && t.type === "zone") m = e`<rect x=${Math.min(u.x, d.x)} y=${Math.min(u.y, d.y)} width=${Math.abs(d.x - u.x)} height=${Math.abs(d.y - u.y)} style="fill:var(--war-color-info);opacity:0.2;stroke:var(--war-color-info)"></rect>`;
		else if (d && t.type === "fib") m = e`${[
			0,
			.236,
			.382,
			.5,
			.618,
			.786,
			1
		].map((t) => {
			let i = u.price + (d.price - u.price) * t;
			return e`<path d="M${Math.min(u.x, d.x)} ${o(i)}H${n + r}" style="stroke:var(--war-color-secondary);stroke-dasharray:3 3"></path>
          <text x=${n + r - 4} y=${o(i) - 2} text-anchor="end">${t} · ${this.formatValue(Math.round(i * 100) / 100)}</text>`;
		})}`;
		else if (d && t.type === "measure") {
			let t = d.price - u.price, n = Math.round(this.indexOf(d.time) - this.indexOf(u.time));
			m = e`<path d="M${u.x} ${u.y}L${d.x} ${d.y}" style=${p}></path>
        <text part="measure" x=${(u.x + d.x) / 2} y=${(u.y + d.y) / 2 - 6} text-anchor="middle" style="font-weight:600">${t >= 0 ? "+" : ""}${this.formatValue(Math.round(t * 100) / 100)} (${(t / u.price * 100).toFixed(2)}%) · ${n} bars</text>`;
		}
		m && c.push(e`<g part="drawing" data-drawing=${t.id} data-type=${t.type} style="cursor:pointer" @click=${(e) => {
			this.tool === "none" && (e.stopPropagation(), this.picked = this.picked === t.id ? "" : t.id);
		}}>${m}</g>`);
	}
	t.push(e`<clipPath id="${this.uid}-plot"><rect x=${n} y=${i.top} width=${Math.max(0, r)} height=${Math.max(0, i.height)}></rect></clipPath><g clip-path="url(#${this.uid}-plot)">${c}</g>`);
	for (let [n, r] of this.pending.entries()) t.push(e`<circle aria-hidden="true" cx=${s(this.indexOf(r.time)) + a / 2} cy=${o(r.price)} r="4" style="fill:var(--war-color-primary)" data-pending=${n}></circle>`);
}
export { a as getDrawings, n as placePoint, i as removeDrawing, o as render, r as updateDrawing };
