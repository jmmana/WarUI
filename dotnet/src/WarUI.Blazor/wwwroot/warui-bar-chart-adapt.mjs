import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/bar-chart/bar-chart-adapt.js
var n = [
	"toolbar",
	"categoryTitle",
	"valueTitle",
	"legend",
	"dataLabels",
	"grid"
], r = {
	toolbar: [0, 34],
	legend: [0, 28],
	dataLabels: [0, 14],
	valueTitle: [18, 0],
	categoryTitle: [0, 18],
	grid: [0, 0]
};
function i(e, t, i) {
	let { minPlotSize: a } = i;
	if (!a) return [];
	let o = e - 48, s = t - 40;
	for (let [e, t] of Object.values(r)) o -= e, s -= t;
	let c = [];
	for (let e of i.hidePriority ?? n) {
		let t = [a.width && o < a.width ? `plot width ${o} < ${a.width}` : "", a.height && s < a.height ? `plot height ${s} < ${a.height}` : ""].filter(Boolean);
		if (!t.length) break;
		i.neverHide?.includes(e) || (c.push({
			element: e,
			reason: t.join(", ")
		}), o += r[e][0], s += r[e][1]);
	}
	return c;
}
var a = class {
	host;
	timer;
	frame;
	last = 0;
	resizing = !1;
	grows = [];
	previous = 0;
	suspended = !1;
	held;
	reported = "";
	point = "";
	state = {
		width: 0,
		height: 0,
		breakpoint: "",
		density: "normal",
		hidden: [],
		fallback: !1
	};
	constructor(e) {
		this.host = e;
	}
	get options() {
		return this.host.responsive ?? {};
	}
	resize(e, t) {
		let { resizeStrategy: n = "immediate", maxIterations: r } = this.options;
		if (r) {
			let t = Date.now();
			if (this.grows = this.grows.filter((e) => t - e < 1e3), e > this.previous && this.grows.push(t), this.previous = e, this.grows.length > r) {
				this.host.emit("layout-loop", {
					width: e,
					iterations: r
				});
				return;
			}
		}
		let i = () => {
			this.last = Date.now(), this.resizing = !1, t(), this.host.emit("resize-end", { width: e });
		};
		if (this.suspended) {
			this.held = i;
			return;
		}
		this.resizing || (this.resizing = !0, this.host.emit("resize-start", { width: e })), clearTimeout(this.timer);
		let a = this.options.resizeDelay ?? 150;
		n === "raf" ? (this.frame && cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(i)) : n === "debounce" ? this.timer = setTimeout(i, a) : n === "throttle" ? this.timer = setTimeout(i, Math.max(0, a - (Date.now() - this.last))) : i();
	}
	suspend() {
		this.suspended = !0;
	}
	resume() {
		this.suspended = !1, this.held?.(), this.held = void 0;
	}
	plan(e, t) {
		let n = this.options, r = n.breakpointSource === "viewport" ? window.innerWidth : e, a = [...n.breakpoints ?? []].sort((e, t) => e.maxWidth - t.maxWidth).find((e) => r <= e.maxWidth)?.name ?? "", o = n.density ?? "normal";
		return o === "auto" && (o = globalThis.matchMedia?.("(pointer: coarse)").matches ? "touch" : e < 360 ? "compact" : "normal"), this.state = {
			width: e,
			height: t,
			breakpoint: a,
			density: o,
			hidden: i(e, t, n),
			fallback: !!(n.fallback && e < n.fallback.below)
		}, this.state;
	}
	hides(e) {
		return this.state.hidden.some((t) => t.element === e);
	}
	rendered() {
		let { density: e, breakpoint: t, width: n } = this.state;
		this.host.dataset.density = e, this.host.toggleAttribute("data-sheet", n < (this.options.tooltipSheetBelow ?? 0)), t !== this.point && (this.point = t, this.host.emit("breakpoint-change", {
			breakpoint: t,
			width: n
		}));
		let r = JSON.stringify(this.state);
		r !== this.reported && (this.reported = r, this.host.emit("layout-change", structuredClone(this.state)));
	}
	fallback(t, n) {
		let r = this.options.fallback;
		if (r.render) return r.render(t);
		if (r.mode === "summary") {
			let r = [...t].sort((e, t) => t.total - e.total)[0];
			return e`<p class="fallback">
        ${n}: ${t.length} categories. Largest ${r?.category}
        (${r?.total}).
      </p>`;
		}
		return e`<table class="fallback" part="data-table">
      <caption>
        ${n}
      </caption>
      ${t.map((t) => e`<tr>
            <th scope="row">${t.category}</th>
            <td>${t.total}</td>
          </tr>`)}
    </table>`;
	}
	overlay() {
		if (!this.options.debug) return t;
		let { width: n, height: r, density: i, hidden: a } = this.state;
		return e`<pre class="layout-debug">
chart ${n}×${r} · density ${i}
${a.map((e) => `${e.element} hidden: ${e.reason}`).join("\n") || "nothing hidden"}</pre>`;
	}
	destroy() {
		clearTimeout(this.timer), this.frame && cancelAnimationFrame(this.frame);
	}
};
export { a as AdaptController };
