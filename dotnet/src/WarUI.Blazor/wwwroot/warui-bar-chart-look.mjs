import { i as e } from "./warui-palettes.mjs";
import { s as t } from "./warui-lit-html.mjs";
import "./warui-lit.mjs";
import { a as n, l as r, n as i, t as a } from "./warui-bar-chart-theme.mjs";
// packages/components/dist/components/bar-chart/bar-chart-look.js
var o = [
	"light",
	"dark",
	"high-contrast"
], s = [
	"diagonal",
	"dots",
	"horizontal",
	"vertical",
	"backslash",
	"grid"
], c = class {
	host;
	applied = [];
	shown = "";
	dark = !1;
	media;
	roots = [];
	constructor(e) {
		this.host = e;
	}
	get options() {
		return this.host.appearance ?? {};
	}
	follow = () => this.apply();
	apply() {
		let { theme: e, preference: t, classNames: r } = this.options, a = e === "auto" ? t ?? globalThis.matchMedia?.("(prefers-color-scheme: dark)") : void 0;
		a !== this.media && (this.media?.removeEventListener("change", this.follow), a?.addEventListener("change", this.follow), this.media = a);
		let s = a ? a.matches ? "dark" : "light" : e, { base: c, tokens: l } = s && i.has(s) ? n(s) : {
			base: s,
			tokens: {}
		}, u = JSON.stringify([s, l]);
		if (u !== this.shown) {
			let e = !this.shown;
			this.shown = u;
			for (let e of this.applied) this.host.style.removeProperty(e);
			this.applied = Object.keys(l);
			for (let [e, t] of Object.entries(l)) this.host.style.setProperty(e, t);
			c && o.includes(c) ? this.host.dataset.warTheme = c : delete this.host.dataset.warTheme, this.host.toggleAttribute("data-themed", !!s), this.dark = c === "dark", (!e || s) && this.host.emit("theme-change", { theme: s ?? null }), this.host.requestUpdate();
		}
		let d = r?.root?.split(" ").filter(Boolean) ?? [];
		this.host.classList.remove(...this.roots), this.host.classList.add(...d), this.roots = d;
	}
	color(t) {
		let { palette: n } = this.options;
		if (!n) return;
		let r;
		if (Array.isArray(n)) r = n;
		else if (n === "cb-safe") r = e["okabe-ito"].colors;
		else if (n === "cb-safe-dark") r = e["okabe-ito"].colors.slice(0, -1);
		else {
			let e = a.get(n);
			r = this.dark ? e?.dark ?? e?.light : e?.light;
		}
		return r?.[t % r.length];
	}
	fill(e, t) {
		return this.options.gradient ? `url(#${t}-grad)` : this.options.autoPatterns ? `url(#${t}-auto${e.series})` : void 0;
	}
	defs(e, n, i, a, o) {
		let { gradient: c, autoPatterns: l } = this.options, u = (c?.direction ?? "along") === "along" === a, d = c?.units === "chart";
		return t`<defs>
      ${c ? t`<linearGradient id="${e}-grad"
              gradientUnits=${d ? "userSpaceOnUse" : "objectBoundingBox"}
              x1=${d ? o.x : 0}
              y1=${d ? u ? o.y : o.y + o.height : +!u}
              x2=${d ? u ? o.x + o.width : o.x : +!!u}
              y2=${d ? o.y : 0}>
              ${c.stops.map((e, n) => t`<stop offset=${n / Math.max(1, c.stops.length - 1)}
                    style="stop-color:${e}"></stop>`)}
            </linearGradient>` : ""}
      ${l ? Array.from({ length: n }, (t, n) => r(`${e}-auto${n}`, s[n % s.length], i(n))) : ""}
    </defs>`;
	}
	barClass(e, t, n) {
		let { classNames: r, barClass: i } = this.options;
		return [
			"war-barchart__bar",
			t && "war-barchart__bar--selected",
			n && "war-barchart__bar--hovered",
			e.value < 0 && "war-barchart__bar--negative",
			r?.bar,
			i?.(e.datum, e.category)
		].filter(Boolean).join(" ");
	}
	destroy() {
		this.media?.removeEventListener("change", this.follow), this.media = void 0, this.shown = "";
	}
};
export { c as LookController };
