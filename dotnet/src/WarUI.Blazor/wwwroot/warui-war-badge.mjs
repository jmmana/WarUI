import { i as e, r as t } from "./warui-lit.mjs";
import { a as n, t as r } from "./warui-lit-html.mjs";
import { a as i, i as a, o, t as s } from "./warui-variants.mjs";
import { t as c } from "./warui-registration.mjs";
import { t as l } from "./warui-war-element.mjs";
import { Dn as u, En as d, On as f, Sn as p, ln as m } from "./warui-window.mjs";
import { t as ee } from "./warui-features.mjs";
import { t as h } from "./warui-if-defined.mjs";
import { t as te } from "./warui-repeat.mjs";
import { n as g, r as ne, t as _ } from "./warui-catalog.mjs";
import { a as re, i as v, r as ie } from "./warui-formatters.mjs";
import { t as ae } from "./warui-localize-controller.mjs";
import { t as y } from "./warui-digits.mjs";
import { n as oe, r as se } from "./warui-dev-warn.mjs";
import { t as ce } from "./warui-inherited-direction.mjs";
// packages/components/dist/base/reliability-kit.js
function le(e, t = !1) {
	let n = t ? e >>> 0 || 1 : e >>> 0;
	return () => {
		n = n + 0x6d2b79f5 >>> 0;
		let e = n;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
function ue(e, t, n = e.length) {
	let r = le(t), i = [...e];
	for (let e = i.length - 1; e > 0; --e) {
		let t = Math.floor(r() * (e + 1));
		[i[e], i[t]] = [i[t], i[e]];
	}
	return i.slice(0, Math.max(0, Math.min(n, i.length)));
}
function de(e = 0) {
	let t = e, n = 1, r = /* @__PURE__ */ new Map();
	return {
		now: () => t,
		setTimeout(e, i) {
			let a = n;
			return n += 1, r.set(a, {
				at: t + Math.max(0, Number(i) || 0),
				callback: e
			}), a;
		},
		clearTimeout(e) {
			r.delete(e);
		},
		get pending() {
			return r.size;
		},
		tick(e) {
			let n = t + Math.max(0, e);
			for (;;) {
				let e;
				for (let t of r) t[1].at <= n && (!e || t[1].at < e[1].at) && (e = t);
				if (!e) break;
				r.delete(e[0]), t = Math.max(t, e[1].at), e[1].callback();
			}
			t = n;
		}
	};
}
function fe() {
	let e = /* @__PURE__ */ new WeakMap(), t, n = 0, r = 0, i = /* @__PURE__ */ new WeakMap(), a, o = 0, s = 0;
	return {
		observeSize(i, a) {
			let o = globalThis.ResizeObserver;
			if (!o) return () => void 0;
			t ||= (n += 1, new o((t) => {
				for (let n of t) {
					let t = n.contentRect;
					for (let r of e.get(n.target) ?? []) r({
						width: t.width,
						height: t.height
					});
				}
			}));
			let s = e.get(i);
			return s || (s = /* @__PURE__ */ new Set(), e.set(i, s), t.observe(i), r += 1), s.add(a), () => {
				let n = e.get(i);
				!n?.delete(a) || n.size > 0 || (e.delete(i), t?.unobserve(i), --r, r === 0 && (t?.disconnect(), t = void 0));
			};
		},
		observeVisibility(e, t) {
			let n = globalThis.IntersectionObserver;
			if (!n) return t(!0), () => void 0;
			a ||= (o += 1, new n((e) => {
				for (let t of e) for (let e of i.get(t.target) ?? []) e(t.isIntersecting);
			}));
			let r = i.get(e);
			return r || (r = /* @__PURE__ */ new Set(), i.set(e, r), a.observe(e), s += 1), r.add(t), () => {
				let n = i.get(e);
				!n?.delete(t) || n.size > 0 || (i.delete(e), a?.unobserve(e), --s, s === 0 && (a?.disconnect(), a = void 0));
			};
		},
		stats: () => ({
			resizeObservers: n,
			resizeTargets: r,
			visibilityObservers: o,
			visibilityTargets: s
		})
	};
}
var pe = class e {
	durations = [];
	over = 0;
	budget;
	constructor(t = 16) {
		this.budget = e.validBudget(t);
	}
	static validBudget(e) {
		return typeof e == "number" && Number.isFinite(e) && e > 0 ? Math.min(e, 1e3) : 16;
	}
	record(e) {
		!Number.isFinite(e) || e < 0 || (this.durations.push(e), this.durations.length > 200 && this.durations.shift(), e > this.budget && (this.over += 1));
	}
	reset() {
		this.durations.length = 0, this.over = 0;
	}
	report() {
		let e = [...this.durations].sort((e, t) => e - t), t = e[Math.min(e.length - 1, Math.floor(e.length * .95))] ?? 0;
		return {
			samples: this.durations.length,
			last: this.durations.at(-1) ?? 0,
			p95: t,
			max: e.at(-1) ?? 0,
			budget: this.budget,
			overBudget: this.over,
			withinBudget: t <= this.budget
		};
	}
}, me = class {
	loader;
	onState;
	state = "idle";
	pending;
	constructor(e, t) {
		this.loader = e, this.onState = t;
	}
	set(e) {
		this.state = e, this.onState?.(e);
	}
	load() {
		return this.pending ??= (async () => {
			this.set("loading");
			try {
				let e = await this.loader();
				return this.set("ready"), e;
			} catch {
				this.pending = void 0, this.set("failed");
				return;
			}
		})(), this.pending;
	}
};
function he(e, { loading: t = !1 } = {}) {
	if (t) return {
		state: "loading",
		valid: [],
		invalid: 0,
		next: "Wait for the data to load."
	};
	if (!Array.isArray(e) || e.length === 0) return {
		state: "empty",
		valid: [],
		invalid: 0,
		next: "Add data or change the filter."
	};
	let n = e.filter((e) => typeof e == "number" && Number.isFinite(e) && e >= 0), r = e.length - n.length;
	return n.length ? r ? {
		state: "partial",
		valid: n,
		invalid: r,
		next: "Review the values marked invalid."
	} : {
		state: "ready",
		valid: n,
		invalid: 0,
		next: "Nothing to do."
	} : {
		state: "invalid",
		valid: n,
		invalid: r,
		next: "Correct the values and try again."
	};
}
function ge() {
	let e = /* @__PURE__ */ new WeakMap(), t = /* @__PURE__ */ new WeakMap(), n = 0;
	function r() {
		return n;
	}
	function i(e, t, r, i, a) {
		let o = e.get(t);
		if (!o) {
			let r = /* @__PURE__ */ new Map(), i = a((e) => {
				for (let t of e) for (let e of r.get(t.target) ?? []) e(t);
			});
			if (!i) return () => void 0;
			n += 1, o = {
				observer: i,
				targets: r
			}, e.set(t, o);
		}
		let { observer: s, targets: c } = o, l = c.get(r);
		return l || (l = /* @__PURE__ */ new Set(), c.set(r, l), s.observe(r)), l.add(i), () => {
			l.delete(i), l.size || (c.delete(r), s.unobserve(r), c.size || (s.disconnect(), e.delete(t), --n));
		};
	}
	function a(t, n) {
		let r = t.ownerDocument.defaultView;
		if (!r?.ResizeObserver) return () => void 0;
		let a = "";
		return i(e, r, t, (e) => {
			let { width: t, height: r } = e.contentRect, i = `${t}x${r}`;
			i !== a && (a = i, n({
				width: t,
				height: r
			}));
		}, (e) => new r.ResizeObserver((t) => e(t)));
	}
	function o(e, n) {
		let r = e.ownerDocument.defaultView;
		if (!r?.IntersectionObserver) return n(), () => void 0;
		let a = () => void 0, o = !1;
		return a = i(t, r, e, (e) => {
			e.isIntersecting && !o && (o = !0, n(), queueMicrotask(() => a()));
		}, (e) => new r.IntersectionObserver((t) => e(t))), () => a();
	}
	return {
		observeResize: a,
		observeVisible: o,
		sharedObserverCount: r
	};
}
function _e(e, t, n, r, i) {
	let a = e.now();
	try {
		r();
	} catch (e) {
		i(e);
	}
	let o = Math.max(0, e.now() - a);
	t.renders += 1, t.totalMs += o, t.lastMs = o, t.maxMs = Math.max(t.maxMs, o), o > n && (t.overBudget += 1);
}
function ve(e, t, n, r) {
	for (let [i, a] of Object.entries(n)) t[i] && !t[i].state ? e[i] = a : r(`updateData ignored unknown property "${i}".`);
}
function ye(e) {
	return Object.entries(e).reduce((e, [t, n]) => e.flatMap((e) => n.map((n) => ({
		...e,
		[t]: n
	}))), [{}]);
}
// packages/components/dist/base/states.js
function be(e, t, n, r) {
	n.length ? e.setAttribute("data-state", n.join(" ")) : e.removeAttribute("data-state");
	let i = t?.states;
	if (i) for (let e of r) try {
		n.includes(e) ? i.add(e) : i.delete(e);
	} catch {}
}
// packages/components/dist/components/badge/badge-styles-base.js
var xe = t`
      [part='items'] {
        display: inline-flex;
        flex-wrap: wrap;
        gap: var(--war-space-1, 0.25rem);
      }
      [part='item'] {
        padding-inline: var(--war-space-2, 0.5rem);
        border-radius: var(--war-radius-full, 999px);
        background: var(--war-color-surface-subtle, transparent);
        border: 1px solid currentcolor;
      }
      [part='item'][data-selected] {
        font-weight: 600;
      }
      [part='item'][data-disabled] {
        opacity: 0.5;
      }
      :host {
        display: inline-flex;
        max-inline-size: min(100%, var(--war-badge-max-inline-size, 20rem));
        vertical-align: middle;
        --war-badge-box: calc(
          var(--war-indicator-size-md) + var(--war-space-xs)
        );
        --war-badge-font: var(--war-font-size-sm);
        --war-badge-stack: 0px;
        --war-badge-edge-x: calc(
          var(--war-badge-box) / -2 + var(--war-badge-overlap, 0%)
        );
        --war-badge-edge-y: var(--war-badge-edge-x);
      }
      :host([overlap='circular']) {
        --war-badge-edge-x: calc(
          var(--war-badge-box) / -2 + var(--war-badge-overlap, 14.64%)
        );
        --war-badge-edge-y: var(--war-badge-edge-x);
      }
      :host([data-contained]) {
        --war-badge-edge-x: 0px;
        --war-badge-edge-y: 0px;
      }
      :host([data-flip-x]) {
        --war-badge-edge-x: 0px;
      }
      :host([data-flip-y]) {
        --war-badge-edge-y: 0px;
      }
      :host([secondary]) {
        --war-badge-stack: calc(var(--war-badge-box) + var(--war-space-xs));
      }
      :host([hidden]) {
        display: none;
      }
      :host([size='sm']) {
        --war-badge-box: var(--war-indicator-size-md);
        --war-badge-font: var(--war-font-size-xs);
      }
      :host([size='lg']) {
        --war-badge-box: var(--war-indicator-size-lg);
        --war-badge-font: var(--war-font-size-md);
      }
      [part='base'] {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(
          --war-badge-gap,
          var(--war-badge-density-gap, var(--war-space-xs))
        );
        min-block-size: var(--war-badge-box);
        max-inline-size: 100%;
        padding-inline: var(
          --war-badge-padding-inline,
          var(--war-badge-density-padding, var(--war-space-sm))
        );
        padding-block: 0;
        border: var(--war-badge-border-width, var(--war-border-width)) solid
          var(--war-badge-border, var(--war-badge-stroke));
        border-radius: var(--war-badge-radius, var(--war-radius-md));
        background: var(
          --war-badge-background,
          var(--war-badge-custom-fill, var(--war-badge-fill))
        );
        color: var(--war-badge-foreground, var(--war-badge-text));
        font-family: var(--war-badge-font-family, var(--war-font-family));
        font-size: var(--war-badge-font-size, var(--war-badge-font));
        font-weight: var(
          --war-badge-font-weight,
          var(--war-font-weight-semibold)
        );
        font-variant-numeric: var(--war-badge-numeric, tabular-nums);
        line-height: 1;
        white-space: nowrap;
        box-shadow:
          var(--war-badge-ring-shadow, 0 0 0 0 transparent),
          var(
            --war-badge-shadow,
            var(--war-badge-elevation-shadow, 0 0 0 0 transparent)
          ),
          var(--war-badge-state-shadow, 0 0 0 0 transparent);
      }
      [part='base'][data-shape='circle'],
      [part='base'][data-shape='pill'] {
        min-inline-size: var(--war-badge-box);
      }
      [part='base'][data-shape='circle'] {
        padding-inline: 0;
        border-radius: var(--war-badge-radius, var(--war-radius-full));
      }
      [part='base'][data-shape='pill'] {
        border-radius: var(--war-badge-radius, var(--war-radius-full));
      }
      :host([data-density='compact']) {
        --war-badge-density-padding: var(--war-space-xs);
        --war-badge-density-gap: var(--war-space-2xs);
      }
      :host([data-density='comfortable']) {
        --war-badge-density-padding: var(--war-space-sm);
        --war-badge-density-gap: var(--war-space-xs);
      }
      :host([data-density='spacious']) {
        --war-badge-density-padding: var(--war-space-md);
        --war-badge-density-gap: var(--war-space-sm);
      }
      [part='count'] {
        display: inline;
      }
      [part='suffix'],
      [part='delta'] {
        unicode-bidi: isolate;
      }
      [part='delta'] {
        font-size: 0.85em;
      }
      :host([data-hidden]) {
        visibility: hidden;
      }
      [part='base'][data-dot] [part='label'],
      [part='base'][data-dot] [part='icon'],
      [part='base'][data-dot] [part='suffix'],
      [part='base'][data-dot] [part='delta'] {
        display: none;
      }
      :host([data-pop]) [part='base'] {
        animation: war-badge-pop var(--war-duration-slow, 250ms) ease-out;
      }
      @keyframes war-badge-pop {
        0% {
          transform: scale(1);
        }
        40% {
          transform: scale(1.25);
        }
        100% {
          transform: scale(1);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host([data-pop]) [part='base'] {
          animation: none;
        }
      }
      [part='dot'] {
        display: inline-block;
        flex: none;
        inline-size: var(--war-indicator-size-xs);
        block-size: var(--war-indicator-size-xs);
        border-radius: var(--war-radius-full);
        background: currentcolor;
      }
      [part='dot'][hidden],
      [part='empty'][hidden],
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-start: calc(100% + var(--war-space-xs));
        inset-inline-start: 0;
        z-index: var(--war-z-dropdown);
        inline-size: max-content;
        max-inline-size: 16rem;
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-sm);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        box-shadow: var(--war-elevation-md);
        font-size: var(--war-font-size-sm);
        font-weight: var(--war-font-weight-normal);
        white-space: normal;
        overflow-wrap: anywhere;
        visibility: hidden;
      }
      :host(:hover:not([data-tooltip-dismissed])) [part='tooltip'],
      :host(:focus-within:not([data-tooltip-dismissed])) [part='tooltip'] {
        visibility: visible;
      }
      [part='base'][data-selected] {
        --war-badge-ring-shadow: 0 0 0 var(--war-focus-width)
          var(--war-color-focus-ring);
      }
      [part='base'][data-disabled][data-variant][data-appearance] {
        --war-badge-fill: var(--war-color-disabled);
        --war-badge-text: var(--war-color-on-disabled);
        --war-badge-stroke: var(--war-color-border-subtle);
      }
`;
// packages/components/dist/components/badge/badge-css-rules.js
function Se() {
	let e = (e) => `var(--war-color-${e})`, t = [];
	for (let n of a) {
		let r = {
			filled: [
				e(n),
				e(`on-${n}`),
				e(n)
			],
			outlined: [
				e("surface"),
				e(n),
				e(n)
			],
			soft: [
				e(`${n}-container`),
				e(`on-${n}-container`),
				e(`${n}-container`)
			]
		};
		for (let e of s) {
			let [i, a, o] = r[e];
			t.push(`[part='base'][data-variant='${n}'][data-appearance='${e}'] { --war-badge-fill: ${i}; --war-badge-text: ${a}; --war-badge-stroke: ${o}; }`);
		}
	}
	return t.join("\n");
}
function b(e) {
	return `
    ${e}[part='base'] {
      border-color: currentColor;
      background: Canvas;
      color: CanvasText;
      forced-color-adjust: none;
    }
    ${e}[part='base'][data-appearance='outlined'] {
      border-style: dashed;
    }
    ${e}[part='base'][data-ring] {
      outline: calc(var(--war-border-width) * 2) solid Canvas;
    }
    ${e}[part='base']:focus-visible {
      outline: calc(var(--war-border-width) * 2) solid Highlight;
      outline-offset: 2px;
    }
    ${e}[part='tooltip-content'] {
      border-color: CanvasText;
      background: Canvas;
      color: CanvasText;
      box-shadow: none;
    }
  `;
}
// packages/components/dist/components/badge/badge-styles-states.js
var Ce = t`
      [part='base'][data-loading] {
        cursor: progress;
      }
      :host([data-war-theme='high-contrast']) {
        --war-badge-border-width: calc(var(--war-border-width) * 2);
        --war-focus-ring-width: calc(var(--war-focus-width) * 2);
      }
      :host([data-war-theme='high-contrast']) [part='base'] {
        border-color: var(--war-badge-border, var(--war-color-border));
      }
      :host([data-war-theme='high-contrast'])
        [part='base'][data-variant='danger']:not([data-custom]),
      :host([data-war-theme='high-contrast'])
        [part='base'][data-variant='warning']:not([data-custom]) {
        background-image: repeating-linear-gradient(
          135deg,
          transparent 0 0.25rem,
          color-mix(in srgb, var(--war-badge-text) 35%, transparent) 0.25rem
            0.375rem
        );
      }
      [part='base'][data-custom-size] {
        --war-badge-box: var(--war-badge-custom-size);
        --war-badge-font: max(
          0.625rem,
          calc(var(--war-badge-custom-size) * 0.55)
        );
      }
      [part='status'],
      [part='icon'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
      }
      [part='icon'][hidden] {
        display: none;
      }
      [part='label'] {
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      [part='description'][hidden] {
        display: none;
      }
      .sr-only,
      [part='announcer'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='description'][data-visible] {
        margin-inline-start: var(--war-space-xs);
        font-weight: var(--war-font-weight-normal, normal);
      }
      [part='base'][tabindex] {
        cursor: default;
      }
      :host([touch-targets]) [part='base'][tabindex] {
        min-block-size: var(--war-badge-touch-size, 2.75rem);
        min-inline-size: var(--war-badge-touch-size, 2.75rem);
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-start: 0;
        z-index: var(--war-badge-z-index, var(--war-z-base));
        padding-block-start: var(--war-space-xs);
        inline-size: max-content;
        max-inline-size: min(20rem, 90vw);
        font-weight: var(--war-font-weight-normal, normal);
        white-space: normal;
        overflow-wrap: anywhere;
        text-align: start;
      }
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='tooltip-content'] {
        display: block;
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
        line-height: var(--war-line-height-normal);
        overflow-wrap: anywhere;
        box-shadow: var(--war-elevation-md);
      }
      ${e(Se())}
      [part='base'][data-custom='gradient'],
      [part='base'][data-custom='solid'][data-appearance='filled'] {
        --war-badge-custom-fill: var(--war-badge-custom-value);
        --war-badge-text: var(
          --war-badge-custom-foreground,
          var(--war-color-on-primary)
        );
        --war-badge-stroke: transparent;
      }
      [part='base'][data-custom='solid'][data-appearance='soft'] {
        --war-badge-custom-fill: color-mix(
          in srgb,
          var(--war-badge-custom-value) 18%,
          var(--war-color-surface)
        );
        --war-badge-text: var(
          --war-badge-custom-foreground,
          var(--war-color-on-surface)
        );
        --war-badge-stroke: transparent;
      }
      [part='base'][data-custom='solid'][data-appearance='outlined'] {
        --war-badge-text: var(
          --war-badge-custom-foreground,
          var(--war-badge-custom-value)
        );
        --war-badge-stroke: var(--war-badge-custom-value);
      }
      [part='base'][data-ring] {
        --war-badge-ring-shadow: 0 0 0
          var(--war-badge-ring-width, calc(var(--war-border-width) * 2))
          var(
            --war-badge-ring-custom,
            var(--war-badge-ring-color, var(--war-color-surface))
          );
      }
      [part='base'][data-elevation='1'] {
        --war-badge-elevation-shadow: var(--war-elevation-sm);
      }
      [part='base'][data-elevation='2'] {
        --war-badge-elevation-shadow: var(--war-elevation-md);
      }
      [part='base'][data-pulse]::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        animation: war-badge-pulse
          var(--war-badge-pulse-duration, calc(var(--war-duration-slow) * 4))
          var(--war-easing-enter) var(--war-badge-pulse-count, 3);
      }
      @keyframes war-badge-pulse {
        from {
          box-shadow: 0 0 0 0
            color-mix(in srgb, var(--war-badge-stroke) 70%, transparent);
        }
        to {
          box-shadow: 0 0 0 var(--war-space-sm)
            color-mix(in srgb, var(--war-badge-stroke) 0%, transparent);
        }
      }
      :host([ribbon]) {
        position: absolute;
        z-index: var(--war-z-base);
      }
      :host([ribbon^='top']) {
        inset-block-start: var(--war-badge-ribbon-offset, var(--war-space-md));
      }
      :host([ribbon^='bottom']) {
        inset-block-end: var(--war-badge-ribbon-offset, var(--war-space-md));
      }
      :host([ribbon$='start']) {
        inset-inline-start: calc(var(--war-space-xs) * -1);
      }
      :host([ribbon$='end']) {
        inset-inline-end: calc(var(--war-space-xs) * -1);
      }
      :host([ribbon][ribbon-style='corner']) {
        inset-inline: 0;
        inset-inline-end: auto;
        inset-block: 0;
        inset-block-end: auto;
      }
      :host([ribbon][ribbon-style='corner'][ribbon^='bottom']) {
        inset-block: auto 0;
      }
      :host([ribbon][ribbon-style='corner'][ribbon$='end']) {
        inset-inline: auto 0;
      }
      :host([ribbon]) [part='base'] {
        border-radius: var(--war-radius-sm);
      }
`, we = t`
      :host([ribbon$='start']:not([ribbon-style='corner'])) [part='base'] {
        border-start-start-radius: 0;
        border-end-start-radius: 0;
      }
      :host([ribbon$='end']:not([ribbon-style='corner'])) [part='base'] {
        border-start-end-radius: 0;
        border-end-end-radius: 0;
      }
      :host([ribbon='top-start'][ribbon-style='corner']) [part='base'] {
        border-start-start-radius: 0;
        border-start-end-radius: 0;
        border-end-start-radius: 0;
        border-end-end-radius: var(--war-radius-md);
      }
      :host([ribbon='top-end'][ribbon-style='corner']) [part='base'] {
        border-start-start-radius: 0;
        border-start-end-radius: 0;
        border-end-end-radius: 0;
        border-end-start-radius: var(--war-radius-md);
      }
      :host([ribbon='bottom-start'][ribbon-style='corner']) [part='base'] {
        border-start-start-radius: 0;
        border-end-start-radius: 0;
        border-end-end-radius: 0;
        border-start-end-radius: var(--war-radius-md);
      }
      :host([ribbon='bottom-end'][ribbon-style='corner']) [part='base'] {
        border-start-end-radius: 0;
        border-end-end-radius: 0;
        border-end-start-radius: 0;
        border-start-start-radius: var(--war-radius-md);
      }
      :host(
        [placement]:not([ribbon]):not([fixed]):not([standalone]):not([inline])
      ),
      :host([fixed]:not([ribbon]):not([standalone]):not([inline])) {
        position: absolute;
        z-index: var(--war-badge-z-index, var(--war-z-base));
      }
      :host(
        [placement][host='interactive']:not([ribbon]):not([fixed]):not(
            [standalone]
          ):not([inline])
      ) {
        pointer-events: none;
      }
      :host(
        [placement^='top']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-block-start: calc(
          var(--war-badge-edge-y) + var(--war-badge-offset-y, 0px) +
            var(--war-badge-stack)
        );
      }
      :host(
        [placement^='bottom']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-block-end: calc(
          var(--war-badge-edge-y) + var(--war-badge-offset-y, 0px) +
            var(--war-badge-stack)
        );
      }
      :host(
        [placement$='start']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-inline-start: calc(
          var(--war-badge-edge-x) + var(--war-badge-offset-x, 0px)
        );
      }
      :host(
        [placement$='end']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-inline-end: calc(
          var(--war-badge-edge-x) + var(--war-badge-offset-x, 0px)
        );
      }
      :host([fixed]:not([ribbon]):not([standalone]):not([inline])) {
        position: fixed;
        --war-badge-safe-inline: max(
          env(safe-area-inset-left, 0px),
          env(safe-area-inset-right, 0px)
        );
      }
      :host([fixed^='top']:not([ribbon]):not([standalone]):not([inline])) {
        inset-block-start: calc(
          var(--war-space-md) + env(safe-area-inset-top, 0px) +
            var(--war-badge-offset-y, 0px)
        );
      }
      :host([fixed^='bottom']:not([ribbon]):not([standalone]):not([inline])) {
        inset-block-end: calc(
          var(--war-space-md) + env(safe-area-inset-bottom, 0px) +
            var(--war-badge-offset-y, 0px)
        );
      }
      :host([fixed$='start']:not([ribbon]):not([standalone]):not([inline])) {
        inset-inline-start: calc(
          var(--war-space-md) + var(--war-badge-safe-inline) +
            var(--war-badge-offset-x, 0px)
        );
      }
      :host([fixed$='end']:not([ribbon]):not([standalone]):not([inline])) {
        inset-inline-end: calc(
          var(--war-space-md) + var(--war-badge-safe-inline) +
            var(--war-badge-offset-x, 0px)
        );
      }
      :host([standalone]) {
        position: static;
        margin-inline: var(--war-space-xs);
        vertical-align: baseline;
      }
      :host([inline]) {
        position: static;
        flex: 0 1 auto;
        min-inline-size: 0;
        margin-inline-start: var(--war-space-sm);
      }
      :host([dismissed]),
      :host([data-empty]) {
        display: none;
      }
      :host([column]) {
        justify-content: flex-end;
        inline-size: calc(
          var(--war-badge-box) + var(--war-badge-column-size, 1) * 1ch +
            var(--war-space-sm) * 2
        );
      }
      [part='base'][data-interactive] {
        pointer-events: auto;
      }
      [part='control'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: inherit;
        min-inline-size: 0;
        max-inline-size: 100%;
        margin: 0;
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-decoration: none;
        cursor: pointer;
      }
      [part='control']:disabled,
      [part='control'][aria-disabled='true'] {
        cursor: not-allowed;
      }
      [part='base'][data-disabled] {
        opacity: 0.6;
      }
      [part='dismiss'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        margin: 0;
        margin-inline-end: calc(var(--war-space-xs) * -1);
        padding: 0;
        inline-size: 1.25em;
        block-size: 1.25em;
        border: 0;
        border-radius: var(--war-radius-full);
        background: none;
        color: inherit;
        font: inherit;
        line-height: 1;
        cursor: pointer;
      }
      [part='dismiss']:disabled {
        cursor: not-allowed;
      }
      @media (hover: hover) {
        [part='base'][data-clickable]:hover {
          --war-badge-state-shadow: inset 0 0 0 100vmax
            color-mix(in srgb, currentcolor 14%, transparent);
        }
        [part='dismiss']:not(:disabled):hover {
          background: color-mix(in srgb, currentcolor 20%, transparent);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) [part='base'][data-pulse]::after {
          animation: none;
          box-shadow: 0 0 0 var(--war-border-width) var(--war-badge-stroke);
        }
      }
      :host([motion='reduce']) [part='base'][data-pulse]::after {
        animation: none;
        box-shadow: 0 0 0 var(--war-border-width) var(--war-badge-stroke);
      }
      @media print {
        [part='base'] {
          box-shadow: none;
          print-color-adjust: exact;
        }
        [part='base'][data-bordered] {
          box-shadow: var(--war-badge-ring-shadow);
        }
        [part='base'][data-pulse]::after {
          animation: none;
        }
      }
      @media (forced-colors: active) {
        ${e(b(""))}
      }
      ${e(b(":host([forced-preview]) "))}
`, Te = [
	"light",
	"dark",
	"auto",
	"high-contrast"
], Ee = [
	"compact",
	"comfortable",
	"spacious"
], x = [
	"hovered",
	"focused",
	"selected",
	"disabled",
	"loading",
	"empty"
];
function S(e) {
	let t = e;
	return e.parentNode ?? t.host ?? null;
}
function C(e, t) {
	for (let n = S(e); n; n = S(n)) {
		if (n.nodeType !== 1) continue;
		let e = t(n);
		if (e !== void 0) return e;
	}
}
function De(e, t, n) {
	return t === "auto" ? C(e, (e) => {
		let t = e.getAttribute("data-war-theme");
		return t === "light" || t === "dark" || t === "high-contrast" ? t : void 0;
	}) ?? (n ? "dark" : "light") : t;
}
function Oe(e) {
	let t = {
		compact: "compact",
		normal: "comfortable",
		comfortable: "spacious"
	};
	return C(e, (e) => {
		let n = e.getAttribute("data-war-density");
		return n === null ? void 0 : t[n];
	});
}
// packages/components/dist/components/collapse/collapse-locale-part-1.js
var ke = /* @__PURE__ */ new Set(["collapseMoreWords", "collapseFewerWords"]);
function w(e) {
	if (typeof e == "string" && e.trim()) try {
		return Intl.getCanonicalLocales(e.trim())[0];
	} catch {
		return;
	}
}
function T(e, t) {
	if (!t) return e;
	try {
		return new Intl.Locale(e, { numberingSystem: t }).toString();
	} catch {
		return e;
	}
}
function E(e, t) {
	if (e === "ArrowDown") return "next";
	if (e === "ArrowUp") return "previous";
	if (e === "ArrowRight" || e === "ArrowLeft") return e === "ArrowRight" == (t === "ltr") ? "next" : "previous";
}
function D(e) {
	return d(e);
}
function O(e) {
	let t = Intl.Segmenter;
	return t ? Array.from(new t(void 0, { granularity: "grapheme" }).segment(e), (e) => e.segment) : Array.from(e);
}
function k(e, t) {
	let n = O(e);
	if (!(t >= 2) || n.length <= t) return e;
	let r = t - 1, i = Math.ceil(r / 2);
	return `${n.slice(0, i).join("")}…${n.slice(n.length - (r - i)).join("")}`;
}
function Ae(e, t, n) {
	if (!(t >= 2) || O(e).length <= t) return e;
	let r = e.split(/\s+/).filter(Boolean);
	return r.length < 2 ? k(e, t) : r.map((e) => O(e)[0] ?? "").join("").toLocaleUpperCase(n);
}
function A(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
	if (typeof e != "string" || !e.trim()) return;
	let t = y(e.trim()).replace(/[٬  ,\s]/g, "").replace("٫", "."), n = Number(t);
	return Number.isFinite(n) ? n : void 0;
}
function j(e) {
	if (e == null || e === "") return;
	let t = typeof e == "string" ? y(e.trim()) : e, n = new Date(typeof t == "string" && /^-?\d+$/.test(t) ? Number(t) : t);
	return Number.isNaN(n.getTime()) ? void 0 : n;
}
var M = {
	kilometer: {
		to: "mile",
		system: "metric",
		by: (e) => e * .621371
	},
	mile: {
		to: "kilometer",
		system: "imperial",
		by: (e) => e * 1.609344
	},
	meter: {
		to: "foot",
		system: "metric",
		by: (e) => e * 3.28084
	},
	foot: {
		to: "meter",
		system: "imperial",
		by: (e) => e * .3048
	},
	centimeter: {
		to: "inch",
		system: "metric",
		by: (e) => e * .393701
	},
	inch: {
		to: "centimeter",
		system: "imperial",
		by: (e) => e * 2.54
	},
	kilogram: {
		to: "pound",
		system: "metric",
		by: (e) => e * 2.204623
	},
	pound: {
		to: "kilogram",
		system: "imperial",
		by: (e) => e * .453592
	},
	celsius: {
		to: "fahrenheit",
		system: "metric",
		by: (e) => e * 9 / 5 + 32
	},
	fahrenheit: {
		to: "celsius",
		system: "imperial",
		by: (e) => (e - 32) * 5 / 9
	}
};
function je(e, t, n) {
	let r = Object.hasOwn(M, t) ? M[t] : void 0;
	return !r || n !== "metric" && n !== "imperial" || r.system === n ? {
		value: e,
		unit: t
	} : {
		value: r.by(e),
		unit: r.to
	};
}
function N(e, t) {
	let n = A(e);
	if (n === void 0) return "";
	let r = t.unit;
	r && ({value: n, unit: r} = je(n, r, t.unitSystem));
	let i = { ...t.numberFormat }, a = [];
	t.currency && a.push({
		...i,
		style: "currency",
		currency: t.currency,
		currencyDisplay: t.long ? "name" : "symbol"
	}), r && a.push({
		...i,
		style: "unit",
		unit: r,
		unitDisplay: t.long ? "long" : "short"
	}), a.push(i, {});
	for (let e of a) for (let r of t.numberingSystem ? [t.numberingSystem, ""] : [""]) try {
		return v(n, t.locale, r ? {
			...e,
			numberingSystem: r
		} : e);
	} catch {}
	return String(n);
}
// packages/components/dist/components/collapse/collapse-locale-part-2.js
function P(e, t) {
	if (!e) return "";
	let n = {};
	if (t.numberingSystem && (n.numberingSystem = t.numberingSystem), t.relative) {
		let r = Math.round((e.getTime() - t.now.getTime()) / 864e5);
		try {
			return re(r, "day", t.locale, {
				numeric: "auto",
				...n
			});
		} catch {
			return re(r, "day", t.locale, { numeric: "auto" });
		}
	}
	let r = { ...n };
	t.calendar && (r.calendar = t.calendar), t.timeZone && (r.timeZone = t.timeZone);
	let i = Object.keys(t.dateFormat).length ? t.dateFormat : { dateStyle: "medium" }, a = [
		{
			...i,
			...r
		},
		{
			...i,
			...t.timeZone ? { timeZone: t.timeZone } : {}
		},
		i,
		{ dateStyle: "medium" }
	];
	for (let n of a) try {
		return ie(e, t.locale, n);
	} catch {}
	return e.toISOString();
}
var Me = {
	a: "à",
	e: "é",
	i: "î",
	o: "ö",
	u: "ü",
	c: "ç",
	n: "ñ",
	y: "ý",
	A: "Å",
	E: "É",
	I: "Î",
	O: "Ö",
	U: "Ü",
	C: "Ç",
	N: "Ñ",
	Y: "Ý"
};
function F(e, t, n) {
	if (t === "off") return e;
	let r = e;
	return t !== "mirror" && (r = `[${e.replace(/[aeioucnyAEIOUCNY]/g, (e) => Me[e] ?? e)}${"~".repeat(Math.ceil(e.length * .4))}]`), n ? `!! ${r}` : r;
}
var Ne = /* @__PURE__ */ new Set([
	"Arab",
	"Deva",
	"Beng",
	"Taml",
	"Telu",
	"Knda",
	"Mlym",
	"Thai",
	"Khmr",
	"Mymr",
	"Laoo",
	"Tibt",
	"Sinh",
	"Guru",
	"Gujr"
]);
function Pe(e) {
	try {
		let t = new Intl.Locale(e).maximize().script;
		return t && Ne.has(t) ? 1.7 : void 0;
	} catch {
		return;
	}
}
var Fe = class extends ae {
	catalog;
	options;
	constructor(e, t, n) {
		super(e, t), this.catalog = t, this.options = n;
	}
	message(e, t) {
		let { numberingSystem: n } = this.options();
		if (!n) return super.message(e, t);
		let r = T(this.locale, n), i = {};
		for (let [n, a] of Object.entries(t ?? {})) i[n] = typeof a == "number" && !ke.has(e) ? v(a, r) : a;
		return this.catalog.format(e, r, i);
	}
	visible(e, t) {
		let { pseudo: n } = this.options();
		return F(this.message(e, t), n, !this.catalog.has(e, this.locale) && this.locale.split("-")[0] !== "en");
	}
}, Ie = [
	"off",
	"expand",
	"mirror",
	"full"
], Le = [
	"horizontal-tb",
	"vertical-rl",
	"vertical-lr",
	"sideways-rl",
	"sideways-lr"
], Re = [
	"auto",
	"ltr",
	"rtl"
];
function ze(e, t, n) {
	if (!n) return e;
	let r = T(t, n), i = [];
	for (let e = 0; e < 10; e++) i.push(v(e, r, { useGrouping: !1 }));
	return e.replace(/[0-9]/g, (e) => i[Number(e)] ?? e);
}
var Be = class extends ae {
	catalog;
	options;
	constructor(e, t, n) {
		super(e, t), this.catalog = t, this.options = n;
	}
	message(e, t) {
		let { numberingSystem: n } = this.options(), r = n ? T(this.locale, n) : this.locale;
		return this.catalog.format(e, r, t);
	}
	visible(e, t) {
		let { pseudo: n } = this.options();
		return F(this.message(e, t), n, !this.catalog.has(e, this.locale) && this.locale.split("-")[0] !== "en");
	}
}, Ve = {
	now: () => globalThis.performance?.now?.() ?? Date.now(),
	setTimeout: (e, t) => globalThis.setTimeout(e, t),
	clearTimeout: (e) => globalThis.clearTimeout(e)
}, He = [
	"cap",
	"compact",
	"round"
], Ue = /* @__PURE__ */ new Map();
function I(e) {
	let t = e ?? "", n = Ue.get(t);
	if (!n) {
		try {
			n = new Intl.NumberFormat(e || void 0);
		} catch {
			n = new Intl.NumberFormat();
		}
		Ue.set(t, n);
	}
	return n;
}
function We(e, t = {}) {
	let n = He.includes(t.sampling ?? "") ? t.sampling : "cap", r = String(e), i = Math.trunc(Number(t.maxPoints));
	if (!Number.isFinite(e) || !(i > 0) || e <= i) return {
		summarised: !1,
		text: r,
		exact: r,
		method: n
	};
	if (n === "cap") return {
		summarised: !0,
		text: `${I(t.locale).format(i)}+`,
		exact: r,
		method: n
	};
	if (n === "compact") {
		let t = [
			"",
			"k",
			"M",
			"B",
			"T"
		], i = Math.min(Math.floor(Math.log10(e) / 3), t.length - 1);
		return {
			summarised: !0,
			text: `≈${Math.floor(e / 1e3 ** i * 10) / 10}${t[i]}`,
			exact: r,
			method: n
		};
	}
	let a = Math.floor(Math.log10(e)) + 1, o = 10 ** Math.max(0, a - 2);
	return {
		summarised: !0,
		text: `≈${I(t.locale).format(Math.round(e / o) * o)}`,
		exact: r,
		method: n
	};
}
function Ge(e) {
	return e == null || e === "" ? !1 : typeof e == "number" ? !Number.isFinite(e) || e < 0 : typeof e != "string" || !/^\s*\d+(?:\.\d+)?\s*$/.test(e);
}
var Ke = class {
	capacity;
	items = [];
	constructor(e) {
		this.capacity = e;
	}
	push(e) {
		this.items.push(e), this.items.length > this.capacity && this.items.splice(0, this.items.length - this.capacity);
	}
	clear() {
		this.items = [];
	}
	get entries() {
		return [...this.items];
	}
}, L = fe(), qe = L.observeSize, Je = L.observeVisibility, Ye = L.stats, Xe = [
	{
		id: "default",
		description: "Text only",
		props: { text: "New" }
	},
	{
		id: "count",
		description: "A small count",
		props: { count: 7 }
	},
	{
		id: "overflow",
		description: "Count above max",
		props: { count: 150 }
	},
	{
		id: "summarised",
		description: "Count summarised by maxPoints",
		props: {
			count: 25e5,
			maxPoints: 999,
			sampling: "compact"
		}
	},
	{
		id: "dot",
		description: "Dot only",
		props: {
			dot: !0,
			label: "New"
		}
	},
	{
		id: "status",
		description: "Status with glyph",
		props: { status: "online" }
	},
	{
		id: "loading",
		description: "Loading",
		props: {
			loading: !0,
			text: "…"
		}
	},
	{
		id: "empty",
		description: "No data with empty content",
		props: { emptyText: "No data" }
	},
	{
		id: "invalid",
		description: "Invalid count with invalid content",
		props: {
			count: "abc",
			invalidContent: "n/a"
		}
	},
	{
		id: "disabled",
		description: "Disabled",
		props: {
			text: "Off",
			disabled: !0
		}
	},
	{
		id: "selected",
		description: "Selected",
		props: {
			text: "On",
			selected: !0
		}
	}
], R = [
	"sm",
	"md",
	"lg"
], Ze = /^\+?\p{Nd}[\p{Nd}.,\s٫٬]*[+%kKmM]?$/u, Qe = [
	"circle",
	"rounded",
	"pill"
], z = [
	"top-start",
	"top-end",
	"bottom-start",
	"bottom-end"
], $e = ["ribbon", "corner"], et = ["rectangular", "circular"], tt = ["interactive", "static"], nt = 1e3, rt = 1e3, it = 4.5, at = [
	"none",
	"click",
	"focus",
	"visible"
], B = 1e9, ot = 5e3, st = "war-badge:", ct = /^(?:javascript|data|vbscript):/i, lt = [
	"auto",
	"reduce",
	"full"
], ut = [
	"sr",
	"visible",
	"hidden"
], dt = [
	"off",
	"concise",
	"verbose"
], ft = [
	{
		key: "Enter",
		action: "toggle-details",
		description: "Show or hide the details"
	},
	{
		key: " ",
		action: "toggle-details",
		description: "Show or hide the details"
	},
	{
		key: "Escape",
		action: "dismiss-details",
		description: "Dismiss the details"
	}
], V = /^-?\p{Nd}+$/u, pt = [
	"cap",
	"compact",
	"locale"
], mt = [
	"",
	"k",
	"M",
	"B",
	"T"
], H = {
	check: "✓",
	warning: "!",
	error: "✕",
	info: "i",
	star: "★"
}, U = {
	online: {
		tone: "success",
		glyph: "●"
	},
	busy: {
		tone: "danger",
		glyph: "⊘"
	},
	away: {
		tone: "warning",
		glyph: "◐"
	},
	error: {
		tone: "danger",
		glyph: "✕"
	},
	offline: {
		tone: "neutral",
		glyph: "○"
	}
}, ht = Object.keys(U), gt = /[;{}<>\\]|url\(|var\(|expression|@import|\/\*/i;
// packages/components/dist/components/badge/badge-host.js
function W(e) {
	return e;
}
function G(e) {
	return e.constructor;
}
function K(e) {
	return e;
}
// packages/components/dist/components/badge/badge-count.js
function q(e) {
	let t;
	if (typeof e == "number") t = e;
	else if (typeof e == "string" && /^\s*-?\d+(?:\.\d+)?\s*$/.test(e)) t = Number(e);
	else return;
	if (!Number.isNaN(t)) return t === 1e400 ? 2 ** 53 - 1 : t === -1e400 ? 0 : i(Math.trunc(t), 0, 2 ** 53 - 1);
}
var _t;
function vt(e) {
	let t = Intl.Segmenter;
	return t ? (_t ??= new t(void 0, { granularity: "grapheme" }), Array.from(_t.segment(e), (e) => e.segment)) : Array.from(e);
}
function J(e, t) {
	let n = i(Math.trunc(t), 1, 64, 12), r = vt(e);
	return r.length <= n ? e : r.slice(0, n - 1).join("") + "…";
}
function yt(e, t = {}) {
	let n = o(t.format, pt, "cap");
	if (n === "compact") {
		if (e < 1e3) return String(e);
		let t = Math.min(Math.floor(Math.log10(e) / 3), mt.length - 1);
		return `${Math.floor(e / 1e3 ** t * 10) / 10}${mt[t]}`;
	}
	if (n === "locale") try {
		return t.locale && Intl.getCanonicalLocales(t.locale), I(t.locale).format(e);
	} catch {
		return String(e);
	}
	let r = Math.trunc(i(t.max, 1, 2 ** 53 - 1, 99));
	return e > r ? `${r}+` : String(e);
}
// packages/components/dist/components/badge/badge-color.js
function bt() {
	try {
		return typeof CSS < "u" && typeof CSS.supports == "function" && CSS.supports("color", "currentcolor") && !CSS.supports("color", "not-a-colour");
	} catch {
		return !1;
	}
}
function Y(e) {
	if (typeof e != "string") return !1;
	let t = e.trim();
	if (!t || t.length > 100 || gt.test(t)) return !1;
	if (/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t)) return !0;
	let n = bt();
	return /^(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\([\d\s.,%/a-z+-]+\)$/i.test(t) ? !n || CSS.supports("color", t) : /^[a-z]+$/i.test(t) && n && CSS.supports("color", t);
}
function xt(e) {
	if (typeof e != "string") return !1;
	let t = e.trim();
	if (!t || t.length > 300 || gt.test(t) || !/^(?:repeating-)?(?:linear|radial|conic)-gradient\(.+\)$/is.test(t)) return !1;
	let n = 0;
	for (let e of t) if (e === "(" && (n += 1), e === ")" && --n, n < 0) return !1;
	return n === 0 ? !bt() || CSS.supports("background-image", t) : !1;
}
function St(e) {
	let t = e.trim(), n = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(t)?.[1];
	if (n) {
		let e = n.length <= 4 ? [...n].map((e) => e + e).join("") : n;
		return [
			0,
			2,
			4
		].map((t) => parseInt(e.slice(t, t + 2), 16));
	}
	let r = /^rgba?\(([^)]+)\)$/i.exec(t)?.[1];
	if (!r) return;
	let a = r.split(/[\s,/]+/).filter(Boolean).slice(0, 3).map((e) => e.endsWith("%") ? parseFloat(e) / 100 * 255 : parseFloat(e));
	return a.length === 3 && a.every((e) => Number.isFinite(e)) ? a.map((e) => i(e, 0, 255)) : void 0;
}
function Ct([e, t, n]) {
	let [r, i, a] = [
		e,
		t,
		n
	].map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * r + .7152 * i + .0722 * a;
}
function wt(e, t) {
	let n = St(e), r = St(t);
	if (!n || !r) return;
	let [i, a] = [Ct(n), Ct(r)].sort((e, t) => t - e);
	return (i + .05) / (a + .05);
}
function Tt(e) {
	return e.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi) ?? [];
}
function X(e) {
	let t = typeof e == "number" ? String(e) : e;
	if (typeof t != "string") return;
	let n = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(t);
	if (n) return i(Number(n[1]), 8, 96);
}
// packages/components/dist/components/badge/badge-view-state.js
function Et(e) {
	let t = e.statusName, n = t ? U[t] : void 0, r = X(e.size), i = o(e.size, R, void 0), a = e.visibleText, s = e.label.trim(), c = s !== "" && s.toLowerCase() !== a.toLowerCase(), l = e.counterText, u = e.suffixText, d = e.content, f = e.slottedText || l || e.text.trim() || t || "", p = `${d.full}${u}`;
	return {
		status: t,
		definition: n,
		variant: n?.tone ?? e.variant,
		custom: e.customFill,
		hasCustomSize: !i && r !== void 0,
		visible: a,
		label: s,
		replaced: c,
		spokenStatus: t !== void 0 && !c && a.toLowerCase() !== t,
		showIcon: e.icon !== "" || e.isSlottedIcon,
		isEmpty: e.isEmpty,
		hasParts: !e.lazyParts || e.isPartsReady,
		counter: l,
		delta: e.deltaInfo,
		suffix: u,
		isAsyncLoading: e.isAsync && e.asyncStatus === "loading",
		fullTitle: e.value == null && d.display !== "" && p !== d.display ? p : void 0,
		isNumeric: Ze.test(f),
		stateText: [e.selected ? "selected" : "", e.disabled ? "disabled" : ""].filter(Boolean).join(", ")
	};
}
function Dt(e, t) {
	let n = e.focusable, r = e.selfFocusable, i = e.isSlottedTooltip && !n, a = e.textAlternative, o = e.getDetails().join("; "), s = a === "hidden" ? "" : a === "visible" ? e.describe() : o, c = [s ? "description" : "", r || i ? "tooltip" : ""];
	return {
		control: e.isControl,
		focusable: n,
		selfFocusable: r,
		valueLive: e.live && t !== void 0,
		slotTip: i,
		describedby: n || i ? "tooltip" : void 0,
		mode: a,
		alternative: s,
		baseDescribedBy: c.filter(Boolean).join(" ") || void 0
	};
}
function Ot(e) {
	let t = Et(e);
	return {
		...t,
		...Dt(e, t.counter)
	};
}
// packages/components/dist/components/badge/badge-messages.js
var kt = new _();
function At(e, t) {
	return e ? t === "off" ? e : F(e, t, !1) : r;
}
// packages/components/dist/components/badge/badge-storage.js
function Z(e) {
	if (typeof e != "string") return;
	let t = e.trim(), n = t.replace(/[\u0000-\u0020]/g, "");
	if (t && !ct.test(n)) return t;
}
function jt(e) {
	if (typeof e != "string") return;
	let t = e.trim();
	return t && t.length <= 200 ? st + t : void 0;
}
function Q() {
	try {
		return globalThis.localStorage;
	} catch {
		return;
	}
}
function Mt(e) {
	let t = jt(e);
	if (!t) return 0;
	try {
		let e = Q()?.getItem(t);
		if (e == null) return 0;
		let n = JSON.parse(e), r = n?.seen;
		if (n?.v === 1 && typeof r == "number" && Number.isFinite(r) && r >= 0) return Math.min(Math.floor(r), B);
		Q()?.removeItem(t);
	} catch {}
	return 0;
}
function Nt(e, t) {
	let n = jt(e);
	if (n) try {
		t === void 0 ? Q()?.removeItem(n) : Q()?.setItem(n, JSON.stringify({
			v: 1,
			seen: t
		}));
	} catch {}
}
function $(e) {
	let t = typeof e == "number" ? String(e) : e;
	if (typeof t != "string") return;
	let n = /^\s*(-?\d+(?:\.\d+)?)(px|%)?\s*$/.exec(t);
	if (!n) return;
	let r = n[2] ?? "px", a = r === "%" ? 200 : nt;
	return `${i(Number(n[1]), -a, a)}${r}`;
}
function Pt(e, t, n, r, i) {
	return {
		x: r.endsWith("end") === i ? e.left - t.width / 2 < 0 : e.right + t.width / 2 > n.width,
		y: r.startsWith("top") ? e.top - t.height / 2 < 0 : e.bottom + t.height / 2 > n.height
	};
}
// packages/components/dist/components/badge/badge-view-render.js
function Ft(e, t) {
	let { status: i, definition: a, replaced: o, label: s, stateText: c, spokenStatus: l } = t;
	return n`${o ? n`<span class="sr-only">${s}</span>` : r}
    ${c ? n`<span class="sr-only">(${c}) </span>` : r}
    ${l && !o ? n`<span class="sr-only">${i}: </span>` : r}
    ${a ? n`<span part="status" aria-hidden="true">${a.glyph}</span>` : r}
    <span part="icon" aria-hidden="true" ?hidden=${!t.showIcon}
      ><slot name="icon" @slotchange=${e.handleSlot}>${e.iconGlyph}</slot></span
    >`;
}
function It(e, t, i) {
	let { counter: a, status: o, suffix: s, delta: c, hasParts: l } = t, u = a ?? At(J(e.text.trim(), e.maxCharsValue) || o, e.pseudoLocale);
	return n`<span
      part="label"
      data-testid=${h(i ? "war-badge-label" : void 0)}
      aria-hidden=${h(t.replaced || t.valueLive ? "true" : void 0)}
      ><span part=${h(t.isNumeric ? "count" : void 0)}
        ><slot @slotchange=${e.handleSlot}>${u}</slot></span
      ></span
    >${e.summarisedExact ? n`<span class="sr-only"> (${e.summarisedExact})</span>` : r}${s && !e.isCompact ? n`<span part="suffix">${s}</span>` : r}${c && l && !e.isCompact ? n`<span part="delta" aria-hidden="true">${c.text}</span>` : r}`;
}
function Lt(e, t, r) {
	let { isEmpty: i } = t;
	return n`${Ft(e, t)}${It(e, t, r)}
    <span part="dot" aria-hidden="true" ?hidden=${!i || e.isSlottedEmpty}></span>
    <span part="empty" ?hidden=${!i || !e.isSlottedEmpty}
      ><slot name="empty" @slotchange=${e.handleSlot}></slot
    ></span>`;
}
function Rt(e, t, r) {
	let { control: i, describedby: a } = t;
	return i && e.isLink ? n`<a
      part="control"
      href=${h(e.disabled ? void 0 : Z(e.href))}
      target=${h(e.target || void 0)}
      rel=${h(e.rel || (e.target === "_blank" ? "noopener" : void 0))}
      role=${h(e.disabled ? "link" : void 0)}
      tabindex=${h(e.disabled ? -1 : void 0)}
      aria-disabled=${h(e.disabled ? "true" : void 0)}
      aria-describedby=${h(a)}
      @click=${e.handleControlClick}
      >${r}</a
    >` : i ? n`<button
    part="control"
    type="button"
    ?disabled=${e.disabled}
    aria-describedby=${h(a)}
    @click=${e.handleControlClick}
  >
    ${r}
  </button>` : r;
}
function zt(e, t) {
	let { control: i, describedby: a, slotTip: o, focusable: s, valueLive: c } = t;
	return n`${c ? n`<span class="sr-only" role="status">${e.announced}</span>` : r}
    ${e.dismissible ? n`<button
          part="dismiss"
          type="button"
          aria-label=${e.dismissLabel.trim() || "Dismiss"}
          aria-describedby=${h(i ? void 0 : a)}
          ?disabled=${e.disabled}
          @click=${e.handleDismissClick}
        >
          <span aria-hidden="true">✕</span>
        </button>` : r}
    <span
      part=${o ? "tooltip" : "tooltip-slot"}
      id=${h(o ? "tooltip" : void 0)}
      role=${h(o ? "tooltip" : void 0)}
      ?hidden=${!o}
      ><slot name="tooltip" @slotchange=${e.handleSlot}></slot
    ></span>
    ${s ? n`<span id="tooltip" part="tooltip" role="tooltip" ?hidden=${!e.isTooltipOpen}
          ><span part="tooltip-content">${e.tooltip}</span></span
        >` : r}`;
}
function Bt(e, t) {
	let { alternative: i, mode: a } = t;
	return n`${i ? n`<span
          id="description"
          part="description"
          ?data-visible=${a === "visible"}
          ?hidden=${a !== "visible"}
          >${i}</span
        >` : r}
    <span part="announcer" aria-live="polite" aria-atomic="true">${e.announcement}</span>`;
}
function Vt(e, t, r, i) {
	let { control: a, focusable: o, selfFocusable: s, valueLive: c, slotTip: l, replaced: u, visible: d, isEmpty: f } = t, p = Rt(e, t, Lt(e, t, r)), m = e.loading || t.isAsyncLoading, ee = e.live && !c ? "status" : s ? "group" : void 0, te = t.fullTitle ?? (d && !u && !o && !l ? d : void 0), g = s && e.accessibleName ? e.accessibleName : void 0;
	return n`<span
      part="base"
      role=${h(ee)}
      tabindex=${h(s ? "0" : void 0)}
      aria-label=${h(g)}
      aria-describedby=${h(t.baseDescribedBy)}
      title=${h(te)}
      aria-busy=${h(m ? "true" : void 0)}
      ?data-empty=${f}
      ?data-selected=${e.selected}
      ?data-loading=${m}
      ?data-error=${e.isAsync && e.asyncStatus === "error"}
      ?data-dot=${e.dot}
      data-trend=${h(t.delta?.trend)}
      ?data-interactive=${a || e.dismissible || o}
      ?data-clickable=${a && !e.disabled}
      ?data-disabled=${e.disabled}
      @pointerenter=${e.handlePointerEnter}
      @pointerleave=${e.handlePointerLeave}
      @focus=${e.handleFocus}
      @focusin=${e.handleFocus}
      @blur=${e.handleBlur}
      @focusout=${e.handleBlur}
      @keydown=${e.handleKeydown}
      data-variant=${t.variant}
      data-appearance=${e.appearance}
      data-shape=${e.shape}
      data-elevation=${e.elevation}
      data-custom=${h(t.custom?.kind)}
      ?data-custom-size=${t.hasCustomSize}
      ?data-ring=${e.ring || e.bordered}
      ?data-bordered=${e.bordered}
      ?data-pulse=${e.pulse && t.hasParts}
      ?data-compact=${e.isCompact}
      data-testid=${h(r ? "war-badge" : void 0)}
    >
      ${p} ${i} ${zt(e, t)}
    </span>
    ${Bt(e, t)}`;
}
// packages/components/dist/components/badge/badge-source.js
function Ht(e) {
	return typeof e == "object" && !!e && typeof e.then == "function";
}
function Ut(e) {
	return typeof e == "object" && !!e && typeof e[Symbol.asyncIterator] == "function";
}
function Wt(e) {
	return typeof e == "object" && !!e && typeof e.subscribe == "function";
}
function Gt(e) {
	return Ht(e) || Ut(e) || Wt(e);
}
// packages/components/dist/components/badge/badge-base-state.js
var Kt = class extends l {
	catalog = new _();
	i18n = new Be(this, this.catalog, () => ({
		numberingSystem: W(this).numberingSystem,
		pseudo: W(this).pseudoLocale
	}));
	isLangOwned = !1;
	seenLocale;
	asyncSource;
	asyncToken = 0;
	cancelAsync;
	lastCount;
	autoDelta;
	lastSignature;
	reportedCount;
	popTimer;
	isOwnRole = !1;
	isOverflow = !1;
	hasBoundIntegration = !1;
	pendingOverflow;
	seen = 0;
	tipTimer;
	announceTimer;
	unbindAggregate;
	isHovered = !1;
	isFocused = !1;
	isPinned = !1;
	isDetailsDismissed = !1;
	messageTimer;
	pending = /* @__PURE__ */ new Map();
	lastDescription;
	baseline;
	unbindFlip;
	hostVars = /* @__PURE__ */ new Set();
	baseVars = /* @__PURE__ */ new Set();
	internals;
	isThemeApplied = !1;
	isStateHovered = !1;
	isStateFocused = !1;
	isInvalidValue = !1;
	pendingFault;
	faultCount = 0;
	lastGoodView;
	lastGoodDisplay;
	lastHealth;
	heldChanges = /* @__PURE__ */ new Map();
	log = new Ke(50);
	warnings = new Ke(50);
	stats = {
		renders: 0,
		totalMs: 0,
		lastMs: 0,
		maxMs: 0,
		overBudget: 0,
		layoutReads: 0
	};
	features = /* @__PURE__ */ new Map();
	stopSize;
	stopVisible;
	lastSize;
}, qt = class extends Kt {
	emit(e, t, n = {}) {
		let r = W(this);
		G(this).testHooks && r.log.push({
			type: `war-${e}`,
			at: this.activeClock.now()
		});
		try {
			return super.emit(e, t, n);
		} catch (e) {
			let t = globalThis.reportError;
			return t ? t(e) : console.error(e), !0;
		}
	}
	emitWarning(e) {
		let t = W(this);
		this.diagnosticsOn && t.warnings.push(e), oe("war-badge", e, G(this).development || se());
	}
	get diagnosticsOn() {
		return G(this).diagnosticsEnabled || se();
	}
	get activeClock() {
		return W(this).clock ?? Ve;
	}
	createTimer(e, t) {
		return this.activeClock.setTimeout(e, t);
	}
	closeTimer(e) {
		e !== void 0 && this.activeClock.clearTimeout(e);
	}
	getCatalogText(e, t, n) {
		let r = W(this), i = f(r.language);
		i !== "en" && kt.load(i);
		let a = kt.format(e, i, n);
		return a === e ? t : a;
	}
	willUpdate(e) {
		this.applyAppearanceRules(e), this.applyOffsetRules(e), this.applyContentRules(e), this.applyLocaleRules(e), this.applyAnnouncementRules(e), W(this).applyInteractionRules(e);
	}
	applyAppearanceRules(e) {
		let t = W(this);
		if (e.has("variant") && (t.variant = o(t.variant, a, "neutral")), e.has("appearance") && (t.appearance = o(t.appearance, s, "filled")), e.has("shape") && (t.shape = o(t.shape, Qe, "pill")), e.has("size")) {
			let e = o(t.size, R, void 0);
			e ? t.size = e : X(t.size) === void 0 && (t.size = "md");
		}
		if (e.has("status") && t.status !== void 0) {
			let e = o(t.status, ht, void 0);
			e === void 0 && this.emitWarning(`unknown status "${String(t.status)}" ignored.`), t.status = e;
		}
		e.has("ribbon") && t.ribbon !== void 0 && (t.ribbon = o(t.ribbon, z, void 0)), e.has("ribbonStyle") && (t.ribbonStyle = o(t.ribbonStyle, $e, "ribbon"));
		for (let t of ["placement", "fixed"]) {
			let n = W(this)[t];
			if (e.has(t) && n != null) {
				let e = o(n, z, void 0);
				e === void 0 && this.emitWarning(`invalid ${t} "${String(n)}" ignored.`), W(this)[t] = e;
			}
		}
		e.has("theme") && t.theme != null && (t.theme = o(t.theme, Te, "auto")), e.has("density") && t.density != null && (t.density = o(t.density, Ee, void 0)), e.has("overlap") && (t.overlap = o(t.overlap, et, "rectangular")), e.has("host") && (t.host = o(t.host, tt, "interactive"));
	}
	applyOffsetRules(e) {
		let t = W(this);
		for (let t of ["offsetX", "offsetY"]) {
			let n = W(this)[t];
			e.has(t) && n != null && $(n) === void 0 && (this.emitWarning(`invalid ${t} "${String(n)}" ignored.`), W(this)[t] = void 0);
		}
		if (e.has("zIndex") && t.zIndex != null) {
			let e = Number(t.zIndex);
			Number.isFinite(e) ? t.zIndex = Math.round(i(e, 0, rt)) : (this.emitWarning(`invalid z-index "${String(t.zIndex)}" ignored.`), t.zIndex = void 0);
		}
		e.has("elevation") && (t.elevation = Math.round(i(Number(t.elevation), 0, 2, 0))), e.has("pulseCount") && (t.pulseCount = Math.round(i(Number(t.pulseCount), 1, 10, 3)));
	}
	applyContentRules(e) {
		let t = W(this);
		(e.has("text") || e.has("icon") || e.has("label")) && (t.text = typeof t.text == "string" ? t.text : "", t.icon = typeof t.icon == "string" ? t.icon : "", t.label = typeof t.label == "string" ? t.label : ""), e.has("motion") && (t.motion = o(t.motion, lt, "auto"));
	}
	applyAnnouncementRules(e) {
		let t = W(this);
		e.has("textAlternative") && (t.textAlternative = o(t.textAlternative, ut, "sr")), e.has("announceLevel") && (t.announceLevel = o(t.announceLevel, dt, "concise")), e.has("tooltip") && (t.tooltip = typeof t.tooltip == "string" ? t.tooltip.trim() : ""), e.has("color") && t.color !== void 0 && !t.customFill && this.emitWarning(`invalid color "${String(t.color)}" ignored.`);
	}
	applyLocaleRules(e) {
		let t = W(this);
		e.has("pseudoLocale") && (t.pseudoLocale = o(t.pseudoLocale, Ie, "off")), e.has("bidi") && (t.bidi = o(t.bidi, Re, "auto")), e.has("writingMode") && (t.writingMode = o(t.writingMode, Le, "horizontal-tb"));
		for (let t of [
			"numberingSystem",
			"currency",
			"unit",
			"unitSystem",
			"calendar",
			"timeZone"
		]) e.has(t) && typeof W(this)[t] != "string" && (W(this)[t] = "");
		if (e.has("messages")) for (let [e, n] of Object.entries(t.messages ?? {})) {
			let r = t.catalog.register(e, n);
			for (let [t, n] of Object.entries(r)) this.emitWarning(`invalid message "${t}" for ${e}: ${n.join(", ")}.`);
		}
		if (e.has("messageFormat") && t.messageFormat != null) {
			let e = ne(t.messageFormat);
			e.length && (this.emitWarning(`invalid messageFormat ignored: ${e.join(", ")}.`), t.messageFormat = void 0);
		}
		if (e.has("locale")) {
			let e = w(t.locale);
			t.locale != null && t.locale !== "" && !e && this.emitWarning(`invalid locale "${String(t.locale)}" ignored.`), e ? (this.setAttribute("lang", e), t.isLangOwned = !0) : t.isLangOwned &&= (this.removeAttribute("lang"), !1), t.i18n.refresh();
		}
	}
}, Jt = class extends qt {
	applyInteractionRules(e) {
		let t = W(this);
		this.applyControlRules(e), this.applyValueRules(e), this.applySeenTotal(e), (e.has("value") || e.has("max") || e.has("live")) && t.live && t.counterText !== void 0 && t.setAnnouncementTimer(!this.hasUpdated), t.syncContent();
	}
	applyControlRules(e) {
		let t = W(this);
		if (e.has("href") && t.href != null && Z(t.href) === void 0 && (t.emitWarning("invalid or unsafe href ignored."), t.href = void 0), e.has("clearOn") && (t.clearOn = o(t.clearOn, at, "none")), e.has("tooltipDelay") && (t.tooltipDelay = Math.round(i(Number(t.tooltipDelay), 0, ot, 300))), e.has("tooltip") && t.tooltip.length > 500 && (t.tooltip = t.tooltip.slice(0, 500).trim()), e.has("dismissLabel") && typeof t.dismissLabel != "string" && (t.dismissLabel = "Dismiss"), e.has("column") && t.column != null) {
			let e = Number(t.column);
			!Number.isFinite(e) || e < 1 ? (t.emitWarning(`invalid column "${String(t.column)}" ignored.`), t.column = void 0) : t.column = Math.min(Math.round(e), 40);
		}
		e.has("text") && typeof t.text != "string" && (t.text = typeof t.text == "number" ? String(t.text) : "");
	}
	applyValueRules(e) {
		let t = W(this);
		if (e.has("value") && (Gt(t.value) ? (t.asyncSource = t.value, t.value = void 0, t.loadAsyncSource()) : t.asyncSource !== void 0 && (t.asyncSource = void 0, this.closeAsyncSource(), t.asyncStatus = "idle", t.resolved = void 0)), e.has("max") && (t.max = Math.round(i(Number(t.max), 1, B, 99))), t.value === null && (t.value = void 0), (e.has("value") || e.has("max")) && t.value != null) {
			let n = Number(t.value);
			if (!Number.isFinite(n)) t.emitWarning(`invalid value "${String(t.value)}" ignored.`), t.value = e.get("value"), t.pendingOverflow = void 0;
			else {
				let r = Math.round(n), a = r > t.max;
				t.value = i(r, 0, t.max), t.isOverflow = t.pendingOverflow ?? (e.has("value") ? a : t.isOverflow || a), t.pendingOverflow = void 0;
			}
		}
	}
	applySeenTotal(e) {
		let t = W(this);
		if (e.has("persistKey") && (t.seen = Mt(t.persistKey), t.seen > 0 && t.value != null)) {
			let e = t.value, n = Math.max(0, e - t.seen);
			n !== e && (t.value = n, t.isOverflow = !1, t.emit("change", {
				value: n,
				previous: e,
				reason: "restore"
			}));
		}
	}
	connectedCallback() {
		let e = W(this);
		super.connectedCallback(), this.disposables.add(this.closeTimers), this.disposables.add(() => this.closeAsyncSource()), this.disposables.add(() => {
			e.closeTimer(e.popTimer), e.popTimer = void 0, this.removeAttribute("data-pop");
		}), this.hasUpdated && e.asyncSource !== void 0 && e.loadAsyncSource(), this.hasUpdated && (e.syncAnchoring(), e.syncIntegration()), this.disposables.add(() => e.closeObservers()), e.syncObservers(), this.syncStateListeners();
	}
	syncStateListeners() {
		let e = W(this), t = (e, t) => {
			this.addEventListener(e, t), this.disposables.add(() => this.removeEventListener(e, t));
		}, n = () => this.removeAttribute("data-tooltip-dismissed");
		t("pointerenter", () => this.setInteraction({ hovered: !0 })), t("pointerleave", () => {
			n(), this.setInteraction({ hovered: !1 });
		}), t("focusin", () => this.setInteraction({ focused: !0 })), t("focusout", () => {
			n(), this.setInteraction({ focused: !1 });
		}), t("keydown", (t) => {
			t.key === "Escape" && e.isSlottedTooltip && this.setAttribute("data-tooltip-dismissed", "");
		});
	}
	setInteraction(e) {
		let t = W(this);
		t.isStateHovered = e.hovered ?? t.isStateHovered, t.isStateFocused = e.focused ?? t.isStateFocused, this.syncStates();
	}
	get isEmpty() {
		let e = W(this);
		return e.dot || !e.visibleText && e.icon === "" && !e.isSlottedIcon;
	}
	get states() {
		let e = W(this), t = {
			hovered: e.isStateHovered,
			focused: e.isStateFocused,
			selected: e.selected,
			disabled: e.disabled,
			loading: e.loading,
			empty: this.isEmpty
		};
		return x.filter((e) => t[e]);
	}
	syncStates() {
		let e = W(this);
		be(this, e.internals, this.states, x);
	}
	get resolvedTheme() {
		let e = W(this), t = this.ownerDocument.defaultView;
		return De(this, e.theme ?? "auto", t?.matchMedia?.("(prefers-color-scheme: dark)").matches ?? !1);
	}
	syncTheme() {
		let e = W(this);
		e.theme && e.theme !== "auto" ? (this.setAttribute("data-war-theme", e.theme), e.isThemeApplied = !0) : e.isThemeApplied &&= (this.removeAttribute("data-war-theme"), !1);
		let t = e.density ?? Oe(this);
		t ? this.setAttribute("data-density", t) : this.removeAttribute("data-density");
	}
	syncBaseVars() {
		let e = W(this), t = this.renderRoot.querySelector("[part=base]");
		if (!t) return;
		let n = e.customFill, r = X(e.size), i = String(e.ringColor ?? "").trim(), a = {
			"--war-badge-custom-size": !o(e.size, R, void 0) && r !== void 0 ? `${r}px` : void 0,
			"--war-badge-custom-value": n?.value,
			"--war-badge-custom-foreground": e.customForeground,
			"--war-badge-ring-custom": Y(i) ? i : void 0,
			"--war-badge-pulse-count": e.pulse ? String(e.pulseCount) : void 0
		};
		for (let [n, r] of Object.entries(a)) r === void 0 ? e.baseVars.delete(n) && t.style.removeProperty(n) : (t.style.getPropertyValue(n) !== r && t.style.setProperty(n, r), e.baseVars.add(n));
	}
	closeTimers = () => {
		let e = W(this);
		e.closeTimer(e.tipTimer), e.closeTimer(e.announceTimer), e.closeTimer(e.messageTimer), e.tipTimer = void 0, e.announceTimer = void 0, e.messageTimer = void 0;
	};
	closeAsyncSource() {
		let e = W(this);
		e.asyncToken += 1;
		let t = e.cancelAsync;
		e.cancelAsync = void 0, t?.();
	}
}, Yt = class extends Jt {
	loadAsyncSource() {
		let e = W(this);
		e.closeAsyncSource();
		let t = e.asyncSource, n = e.asyncToken, r = () => n === e.asyncToken, i = (t) => {
			r() && (e.resolved = t, e.asyncStatus = "ready");
		}, a = (t) => {
			r() && (e.asyncStatus = "error", e.emit("error", t));
		};
		if (e.asyncStatus = "loading", e.resolved = void 0, Ht(t)) t.then(i, a);
		else if (Ut(t)) {
			let n = t[Symbol.asyncIterator]();
			e.cancelAsync = () => {
				Promise.resolve(n.return?.()).catch(() => void 0);
			}, (async () => {
				try {
					for (;;) {
						let e = await n.next();
						if (!r() || e.done) return;
						i(e.value);
					}
				} catch (e) {
					a(e);
				}
			})();
		} else if (Wt(t)) try {
			let n = t.subscribe({
				next: i,
				error: a
			});
			typeof n == "function" ? e.cancelAsync = n : n && typeof n.unsubscribe == "function" && (e.cancelAsync = () => n.unsubscribe());
		} catch (e) {
			a(e);
		}
		else e.asyncStatus = "idle";
	}
	get isAsync() {
		return W(this).asyncSource !== void 0;
	}
	get language() {
		let e = W(this);
		return w(e.fixedLocale) || w(e.locale) || this.lang || this.ownerDocument.documentElement.lang || void 0;
	}
	get numberLocale() {
		let e = W(this);
		return w(this.language) ?? e.i18n.locale;
	}
	formatDigits(e) {
		let t = W(this);
		return t.numberingSystem ? ze(e, this.numberLocale, t.numberingSystem) : e;
	}
	get measured() {
		let e = W(this);
		return e.format === "locale" || e.currency !== "" || e.unit !== "" || Object.keys(e.numberFormat ?? {}).length > 0;
	}
	measure(e, t) {
		let n = W(this);
		return N(e, {
			locale: this.numberLocale,
			numberFormat: n.numberFormat ?? {},
			numberingSystem: n.numberingSystem,
			currency: n.currency,
			unit: n.unit,
			unitSystem: n.unitSystem,
			long: t
		});
	}
	formatShownCount(e) {
		let t = W(this);
		if (t.maxPoints > 0 && e > t.maxPoints) return this.formatDigits(We(e, {
			maxPoints: t.maxPoints,
			sampling: t.sampling,
			locale: this.language
		}).text);
		if (typeof t.formatter == "function") try {
			let n = t.formatter(e);
			if (typeof n == "string") return n;
		} catch (e) {
			t.handleFault("formatter", e);
		}
		return this.measured ? this.measure(e, !1) || String(e) : this.formatDigits(yt(e, {
			max: t.max,
			format: t.format,
			locale: this.language
		}));
	}
	get dateValue() {
		return j(W(this).date);
	}
	formatDateText(e) {
		let t = W(this);
		return P(this.dateValue, {
			locale: this.numberLocale,
			dateFormat: t.dateFormat ?? (e ? { dateStyle: "full" } : {}),
			calendar: t.calendar,
			timeZone: t.timeZone,
			numberingSystem: t.numberingSystem,
			relative: t.relativeDate,
			now: /* @__PURE__ */ new Date()
		});
	}
	get direction() {
		let e = W(this);
		if (e.pseudoLocale === "mirror" || e.pseudoLocale === "full") return "rtl";
		let t = this.getAttribute("dir")?.trim().toLowerCase();
		if (t === "ltr" || t === "rtl") return t;
		if (t === "auto") return D(this.directionText) ?? e.i18n.direction;
		let n = w(e.locale);
		return n ? u(n) : ce(this) ?? e.i18n.direction;
	}
	get directionText() {
		let e = W(this);
		return e.slottedText || e.text.trim() || e.label.trim();
	}
	arrowMove(e) {
		return E(e, this.direction);
	}
	setMessages(e, t) {
		let n = W(this).catalog.register(e, t);
		return this.requestUpdate(), n;
	}
	formatMessage(e, t) {
		return W(this).i18n.message(e, t);
	}
	pluralCategory(e) {
		let t = W(this);
		try {
			return new Intl.PluralRules(t.i18n.locale, t.pluralRules).select(e);
		} catch {
			return new Intl.PluralRules(t.i18n.locale).select(e);
		}
	}
	sortLabels(e) {
		let t = W(this), n;
		try {
			n = new Intl.Collator(this.numberLocale, t.collator);
		} catch {
			n = new Intl.Collator(this.numberLocale);
		}
		return e.map((e) => typeof e == "string" ? e : "").sort((e, t) => e && t ? n.compare(e, t) : Number(!e) - Number(!t));
	}
	get templateLabel() {
		let e = W(this);
		if (e.messageFormat == null) return "";
		let t = e.content.count ?? 0;
		try {
			return g(e.messageFormat, e.i18n.locale, { count: t });
		} catch {
			return "";
		}
	}
	get labelText() {
		return W(this).label.trim() || this.templateLabel;
	}
	getStatusText(e) {
		return W(this).i18n.message(`badgeStatus${e[0]?.toUpperCase()}${e.slice(1)}`);
	}
}, Xt = class extends Yt {
	getCornerText(e) {
		return W(this).i18n.message(`badgeCorner${e.split("-").map((e) => `${e[0]?.toUpperCase()}${e.slice(1)}`).join("")}`);
	}
	get maxCharsValue() {
		let e = W(this);
		return i(Math.trunc(Number(e.maxChars)), 1, 64, 12);
	}
	get content() {
		let e = W(this), t = this.baseContent, n = this.maxCharsValue;
		if (this.isInvalid && e.invalidContent.trim() !== "") {
			let t = e.invalidContent.trim();
			return {
				display: J(t, n),
				full: t,
				count: void 0
			};
		}
		if (t.display === "" && e.emptyText.trim() !== "" && this.hasNoContent) {
			let t = e.emptyText.trim();
			return {
				display: J(t, n),
				full: t,
				count: void 0
			};
		}
		return t;
	}
	get summarisedExact() {
		let e = W(this), t = this.baseContent.count;
		return e.maxPoints > 0 && t !== void 0 && t > e.maxPoints ? e.formatDigits(String(t)) : void 0;
	}
	get hasNoContent() {
		let e = W(this);
		return !e.dot && !e.isAsync && !e.slottedText && !e.text.trim() && !e.statusName && e.icon === "" && !e.isSlottedIcon;
	}
	get isInvalid() {
		let e = W(this);
		return e.isAsync ? !1 : typeof e.value == "number" && Number.isNaN(e.value) ? !0 : e.count != null && Ge(e.count);
	}
	getAsyncContent(e) {
		let t = W(this);
		if (t.isAsync) {
			if (t.asyncStatus === "loading") return {
				display: "…",
				full: "…",
				count: void 0
			};
			if (t.asyncStatus === "error") {
				let n = String(t.fallback ?? "");
				return {
					display: J(n, e),
					full: n,
					count: void 0
				};
			}
		}
	}
	get baseContent() {
		let e = W(this), t = this.maxCharsValue, n = {
			display: "",
			full: "",
			count: void 0
		}, r = (t) => {
			let n = e.measured ? e.measure(t, !0) : e.formatDigits(String(t));
			return n === String(t) ? void 0 : n;
		}, i = this.getAsyncContent(t);
		if (i) return i;
		if (e.value != null && !e.isAsync) {
			let n = e.value;
			return {
				display: J(e.isOverflow ? `${e.measured ? e.formatShownCount(e.max) : e.formatDigits(String(e.max))}+` : e.formatShownCount(n), t),
				full: String(n),
				count: n,
				spoken: r(n)
			};
		}
		if (typeof e.text == "string" && e.text.trim() !== "") return n;
		let a = q(e.isAsync ? e.resolved : e.count);
		if (a === void 0 || a === 0 && !e.showZero) {
			let t = a === void 0 && !e.isAsync ? e.formatDateText(!1) : "";
			return t ? {
				display: t,
				full: t,
				count: void 0,
				spoken: e.formatDateText(!0)
			} : n;
		}
		return {
			display: J(e.formatShownCount(a), t),
			full: String(a),
			count: a,
			spoken: r(a)
		};
	}
	get suffixText() {
		let e = W(this), t = typeof e.suffix == "string" ? e.suffix.trim().slice(0, 8) : "";
		return t !== "" && this.content.display !== "" ? t : "";
	}
	get deltaInfo() {
		let e = W(this), t;
		if (e.delta === "auto") t = e.autoDelta;
		else if (e.delta !== void 0 && e.delta !== null && e.delta !== "") {
			let n = Number(e.delta);
			t = Number.isFinite(n) ? Math.trunc(n) : void 0;
		}
		if (t === void 0) return;
		let n = t > 0 ? "up" : t < 0 ? "down" : "flat", r = J(e.formatDigits(yt(Math.min(Math.abs(t), 2 ** 53 - 1), {
			max: e.max,
			locale: e.language,
			format: e.format === "locale" ? "locale" : "compact"
		})), this.maxCharsValue);
		return {
			trend: n,
			text: n === "up" ? `▲ +${r}` : n === "down" ? `▼ −${r}` : "▬ 0",
			label: n === "flat" ? e.i18n.message("badgeDeltaNone") : e.i18n.message(n === "up" ? "badgeDeltaUp" : "badgeDeltaDown", { size: r })
		};
	}
	get contentActive() {
		let e = W(this);
		return e.dot || e.isAsync || e.count != null || e.dateValue !== void 0 || this.deltaInfo !== void 0;
	}
	get reducedMotion() {
		return this.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches === !0;
	}
	syncContent() {
		let e = W(this), t = e.isAsync ? q(e.resolved) : q(e.value ?? e.count);
		t !== e.lastCount && (t !== void 0 && e.lastCount !== void 0 && (e.autoDelta = t - e.lastCount), e.lastCount = t);
		let n = e.hideWhenEmpty && e.isEmpty && !e.dot && this.deltaInfo === void 0;
		this.toggleAttribute("data-hidden", n), e.isAsync && e.asyncStatus === "loading" ? this.setAttribute("aria-busy", "true") : e.loading || this.removeAttribute("aria-busy");
		let r = this.contentActive;
		r && !this.hasAttribute("role") ? (this.setAttribute("role", "status"), e.isOwnRole = !0) : !r && e.isOwnRole && (this.removeAttribute("role"), e.isOwnRole = !1);
		let i = this.content, a = this.deltaInfo, o = [
			e.dot && i.display === "" ? e.labelText || e.i18n.message("badgeNew") : e.labelText,
			i.display === "" ? "" : `${i.spoken ?? i.full}${this.suffixText}`,
			a?.label ?? ""
		].filter((e) => e).join(" ");
		r && o && !n ? this.setAttribute("aria-label", o) : this.isContentLabelSet && this.removeAttribute("aria-label"), this.isContentLabelSet = r && o !== "" && !n;
	}
	isContentLabelSet = !1;
	emitContentChange() {
		let e = W(this);
		if (e.value != null) {
			e.lastSignature = void 0;
			return;
		}
		let t = this.content, n = `${t.display}|${this.deltaInfo?.text ?? ""}`;
		e.lastSignature !== void 0 && n !== e.lastSignature && (e.emit("change", {
			value: t.count ?? 0,
			previous: e.reportedCount ?? 0,
			reason: "display",
			count: t.count,
			display: t.display,
			full: t.full
		}), this.applyPop()), e.lastSignature = n, e.reportedCount = t.count;
	}
	applyPop() {
		let e = W(this);
		e.animateChanges && !this.reducedMotion && e.popTimer === void 0 && (this.setAttribute("data-pop", ""), e.popTimer = e.createTimer(() => {
			e.popTimer = void 0, this.removeAttribute("data-pop");
		}, 250));
	}
}, Zt = class extends Xt {
	get counterText() {
		let e = W(this).content.display;
		return e === "" ? void 0 : e;
	}
	setAnnouncementTimer(e) {
		let t = W(this);
		t.closeTimer(t.announceTimer), t.announceTimer = void 0;
		let n = () => {
			t.announceTimer = void 0, t.announced = [this.counterText ?? "", t.labelText].join(" ").trim();
		};
		e ? n() : t.announceTimer = t.createTimer(n, 500);
	}
	get isLink() {
		let e = W(this);
		return e.href != null && Z(e.href) !== void 0;
	}
	get isControl() {
		let e = W(this);
		return this.isLink || e.clickable;
	}
	handleInteraction(e) {
		let t = W(this);
		t.emit("interaction", {
			action: e,
			value: t.value ?? null
		});
	}
	setValue(e, t) {
		let n = W(this);
		if (!Number.isFinite(e)) return !1;
		let r = Math.round(e), a = i(r, 0, n.max), o = r > n.max, s = n.value ?? 0;
		return a === n.value && o === n.isOverflow ? !1 : (n.pendingOverflow = o, n.isOverflow = o, n.value = a, n.emit("change", {
			value: a,
			previous: s,
			reason: t
		}), !0);
	}
	increment(e = 1) {
		let t = W(this);
		return typeof e == "number" && Number.isFinite(e) && this.setValue((t.value ?? 0) + e, "increment"), t.value ?? 0;
	}
	decrement(e = 1) {
		let t = W(this);
		return typeof e == "number" && Number.isFinite(e) && this.setValue((t.value ?? 0) - e, "decrement"), t.value ?? 0;
	}
	reset() {
		let e = W(this);
		return this.setValue(0, "reset"), e.value ?? 0;
	}
	clear() {
		let e = W(this);
		if (e.value == null || e.value === 0) return !1;
		let t = e.value, n = this.setValue(0, "clear");
		return n && (e.seen = Math.min(e.seen + t, B), e.persistKey && Nt(e.persistKey, e.seen), this.handleInteraction("clear")), n;
	}
	resetSeen() {
		let e = W(this);
		e.seen = 0, Nt(e.persistKey, void 0);
	}
	dismiss() {
		let e = W(this);
		return e.dismissed || e.disabled || !e.emit("dismiss", { value: e.value ?? null }, { cancelable: !0 }) ? !1 : (e.dismissed = !0, this.closeTip(), this.handleInteraction("dismiss"), !0);
	}
	restore() {
		let e = W(this);
		return e.dismissed ? (e.dismissed = !1, this.handleInteraction("restore"), !0) : !1;
	}
	closeTip() {
		let e = W(this);
		clearTimeout(e.tipTimer), e.tipTimer = void 0, e.isHovered = e.isFocused = e.isPinned = e.isDetailsDismissed = !1, e.isTooltipOpen = !1;
	}
	handleControlClick = (e) => {
		let t = W(this);
		if (t.disabled) {
			e.preventDefault(), e.stopImmediatePropagation();
			return;
		}
		let n = this.isLink ? "link" : "button";
		t.emit("click", { type: n }, { cancelable: !0 }) ? this.handleInteraction("click") : e.preventDefault();
	};
	handleDismissClick = (e) => {
		e.stopPropagation(), this.dismiss();
	};
	syncIntegration() {
		this.feature("clear")?.bindClear(K(this)), this.feature("aggregate")?.syncAggregate(K(this));
	}
	get placed() {
		let e = W(this);
		return e.placement != null && !e.ribbon && !e.fixed && !e.standalone && !e.inline;
	}
	setHostVar(e, t) {
		let n = W(this);
		t === void 0 ? n.hostVars.delete(e) && this.style.removeProperty(e) : (this.style.setProperty(e, t), n.hostVars.add(e));
	}
	isClippedByAncestor() {
		let e = this.ownerDocument.defaultView;
		if (!e) return !1;
		for (let t = this.parentElement; t; t = t.parentElement) {
			let n = e.getComputedStyle(t);
			if ([
				n.overflow,
				n.overflowX,
				n.overflowY
			].some((e) => e && e !== "visible")) return !0;
			if (n.position && n.position !== "static") return !1;
		}
		return !1;
	}
	syncAnchoring() {
		let e = W(this);
		this.setHostVar("--war-badge-offset-x", $(e.offsetX)), this.setHostVar("--war-badge-offset-y", $(e.offsetY)), this.setHostVar("--war-badge-z-index", e.zIndex == null ? void 0 : String(e.zIndex)), this.toggleAttribute("data-contained", this.placed && !e.clip && this.isClippedByAncestor()), this.feature("flip")?.syncFlip(K(this));
	}
	updated(e) {
		let t = W(this);
		this.setAttribute("data-health", t.health), (e.has("lazyParts") || e.has("resizeMode") || e.has("minSize")) && t.syncObservers(), t.emitContentChange(), t.syncTheme(), t.syncBaseVars(), t.syncStates(), this.syncAnchoring(), t.computeContrast(), (e.has("clearOn") || !t.hasBoundIntegration) && this.feature("clear")?.bindClear(K(this)), (e.has("aggregate") || !t.hasBoundIntegration) && this.feature("aggregate")?.syncAggregate(K(this)), t.hasBoundIntegration = !0, e.has("column") && this.setHostVar("--war-badge-column-size", t.column == null ? void 0 : String(t.column)), this.toggleAttribute("data-empty", t.hideZero && t.value === 0), this.syncDescription(e);
	}
	syncDescription(e) {
		let t = W(this);
		(e.has("label") || e.has("text") || e.has("icon") || e.has("status")) && !t.label.trim() && !t.visibleText && !t.icon && t.emitWarning("a badge without visible text needs a label."), !t.focusable && (t.isHovered || t.isFocused || t.isPinned) && this.closeTip(), t.baseline ??= t.getSnapshot();
		let n = t.describe();
		if (t.lastDescription === void 0) t.lastDescription = n;
		else if (n !== t.lastDescription && (t.lastDescription = n, t.announce && t.announceLevel !== "off")) {
			let e = t.announceLevel === "verbose" ? n : t.accessibleName;
			e && t.updateAnnouncement("content", e);
		}
	}
}, Qt = class extends Zt {
	get focusable() {
		return W(this).tooltip !== "";
	}
	get selfFocusable() {
		let e = W(this);
		return this.focusable && !e.isControl && !e.dismissible;
	}
	get accessibleName() {
		let e = W(this);
		return e.labelText || e.visibleText;
	}
	getDetails() {
		let e = W(this), t = e.visibleText, n = [];
		!t && !e.icon && !e.isSlottedIcon ? n.push(e.i18n.message("badgeDot")) : V.test(t) && n.push(e.i18n.message("badgeCount", { value: t }));
		let r = e.statusName;
		return r && e.getStatusText(r).toLowerCase() !== t.toLowerCase() && n.push(e.i18n.message("badgeStatusIs", { status: e.getStatusText(r) })), e.ribbon ? n.push(e.i18n.message("badgeRibbonAt", { corner: e.getCornerText(e.ribbon) })) : e.fixed ? n.push(e.i18n.message("badgeFixedTo", { corner: e.getCornerText(e.fixed) })) : e.placed && e.placement && n.push(e.i18n.message("badgeAnchoredTo", { corner: e.getCornerText(e.placement) })), n;
	}
	describe() {
		return [this.accessibleName, ...this.getDetails()].filter(Boolean).join("; ");
	}
	focus(e) {
		let t = this.renderRoot?.querySelector("[part=base]");
		this.selfFocusable && t ? t.focus(e) : super.focus(e);
	}
	get keymap() {
		return ft;
	}
	get keyboardAlternatives() {
		let e = W(this);
		return [{
			pointer: "hover",
			keys: [
				"Tab",
				"Enter",
				"Space"
			],
			label: e.i18n.message("badgeAltHover")
		}, {
			pointer: "leave",
			keys: ["Escape"],
			label: e.i18n.message("badgeAltLeave")
		}];
	}
	getSnapshot() {
		let e = W(this);
		return {
			text: e.visibleText,
			status: e.statusName ?? "",
			variant: e.statusName ? U[e.statusName].tone : e.variant,
			placement: e.placement ?? e.ribbon ?? e.fixed ?? ""
		};
	}
	getChangeList(e, t) {
		let n = W(this), r = [], i = n.i18n.message("badgeNone"), a = (e) => e ? n.getStatusText(e) : i;
		if (e.text !== t.text) {
			if (V.test(e.text) && V.test(t.text)) {
				let i = Number(y(t.text)) - Number(y(e.text));
				r.push(n.i18n.message(i > 0 ? "badgeChangeCountUp" : "badgeChangeCountDown", {
					delta: n.formatDigits(String(Math.abs(i))),
					from: e.text,
					to: t.text
				}));
			} else r.push(n.i18n.message("badgeChangeText", {
				from: e.text,
				to: t.text
			}));
		}
		return e.status !== t.status && r.push(e.status ? n.i18n.message("badgeChangeStatusFrom", {
			from: a(e.status),
			to: a(t.status)
		}) : n.i18n.message("badgeChangeStatusSet", { to: a(t.status) })), e.variant !== t.variant && r.push(n.i18n.message("badgeChangeTone", {
			from: e.variant,
			to: t.variant
		})), e.placement !== t.placement && r.push(n.i18n.message("badgeChangeAnchor", {
			from: e.placement ? n.getCornerText(e.placement) : i,
			to: t.placement ? n.getCornerText(t.placement) : i
		})), r;
	}
	describeChanges() {
		let e = W(this), t = e.baseline ?? this.getSnapshot(), n = this.getSnapshot(), r = this.getChangeList(t, n), i = r.slice(0, 3);
		r.length > i.length && i.push(e.i18n.message("badgeChangeMore", { n: r.length - i.length }));
		let a = i.length ? e.i18n.message("badgeChanged", { changes: i.join("; ") }) : e.i18n.message("badgeNoChanges");
		return e.baseline = n, e.changeSummary = a, this.updateAnnouncement("summary", a), a;
	}
	updateAnnouncement(e, t) {
		let n = W(this);
		n.pending.set(e, t), n.closeTimer(n.messageTimer), n.messageTimer = n.createTimer(() => {
			n.messageTimer = void 0;
			let e = [...n.pending.values()].join(". ");
			n.pending.clear(), n.announcement = e, e && n.emit("announce", { message: e });
		}, 150);
	}
	disconnectedCallback() {
		let e = W(this);
		clearTimeout(e.messageTimer), e.messageTimer = void 0, e.pending.clear(), super.disconnectedCallback();
	}
	updateTooltip() {
		let e = W(this), t = this.focusable && !e.dismissed && !e.isDetailsDismissed && (e.isHovered || e.isFocused && e.showOnFocus || e.isPinned), n = t && !e.isTooltipOpen;
		e.isTooltipOpen = t, n && e.handleInteraction("tooltip");
	}
	emitStep(e) {
		let t = W(this);
		t.announce && t.announceLevel !== "off" && this.updateAnnouncement("step", e);
	}
	handleKeydown = (e) => {
		let t = W(this);
		if (t.dismissible && (e.key === "Delete" || e.key === "Backspace")) {
			e.preventDefault(), this.dismiss();
			return;
		}
		if (!this.focusable || e.isComposing || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
		let n = ft.find((t) => t.key === e.key);
		if (n) {
			if (n.action === "dismiss-details") {
				if (!t.isTooltipOpen) return;
				t.isDetailsDismissed = !0, t.isPinned = !1, e.stopPropagation(), this.emitStep("Details dismissed");
			} else {
				if (!this.selfFocusable) return;
				e.preventDefault(), t.isTooltipOpen ? (t.isDetailsDismissed = !0, t.isPinned = !1, this.emitStep("Details hidden")) : (t.isDetailsDismissed = !1, t.isPinned = !0, this.emitStep(`Details shown: ${t.tooltip}`));
			}
			this.updateTooltip(), t.emit("key-action", {
				key: e.key,
				action: n.action
			});
		}
	};
}, $t = class extends Qt {
	handleFocus = () => {
		let e = W(this);
		e.isFocused = !0, e.isDetailsDismissed = !1, e.updateTooltip();
	};
	handleBlur = () => {
		let e = W(this);
		e.isFocused = e.isPinned = e.isDetailsDismissed = !1, e.updateTooltip();
	};
	handlePointerEnter = (e) => {
		let t = W(this);
		if (e.pointerType === "touch") return;
		t.isDetailsDismissed = !1, clearTimeout(t.tipTimer);
		let n = () => {
			t.tipTimer = void 0, t.isHovered = !0, t.updateTooltip();
		};
		t.tooltipDelay === 0 || !t.focusable ? n() : t.tipTimer = setTimeout(n, t.tooltipDelay);
	};
	handlePointerLeave = () => {
		let e = W(this);
		clearTimeout(e.tipTimer), e.tipTimer = void 0, e.isHovered = e.isDetailsDismissed = !1, e.updateTooltip();
	};
	get customFill() {
		let e = W(this), t = String(e.color ?? "").trim();
		if (Y(t)) return {
			value: t,
			kind: "solid"
		};
		if (xt(t)) return {
			value: t,
			kind: "gradient"
		};
	}
	get customForeground() {
		let e = W(this), t = String(e.foreground ?? "").trim();
		return Y(t) ? t : void 0;
	}
	get iconGlyph() {
		let e = W(this);
		return Object.prototype.hasOwnProperty.call(H, e.icon) ? H[e.icon] : e.icon;
	}
	get statusName() {
		let e = W(this);
		return e.status && e.status in U ? e.status : void 0;
	}
	get visibleText() {
		let e = W(this);
		return e.slottedText || e.counterText || e.text.trim() || this.statusName || "";
	}
	computeContrast() {
		let e = W(this), t = this.customFill, n = !1;
		if (t && (t.kind === "gradient" || e.appearance === "filled")) {
			let e = this.renderRoot.querySelector("[part=base]"), r = this.customForeground ?? (e ? this.ownerDocument.defaultView?.getComputedStyle(e).color : void 0);
			if (r) {
				let e = (t.kind === "gradient" ? Tt(t.value) : [t.value]).map((e) => wt(e, r)).filter((e) => e !== void 0);
				n = e.length > 0 && Math.min(...e) < 4.5;
			}
		}
		n !== this.hasAttribute("data-contrast-warning") && this.toggleAttribute("data-contrast-warning", n), n && e.emitWarning(`the custom colour has less than ${it}:1 contrast with its text.`);
	}
	handleSlot = (e) => {
		let t = W(this), n = e.target, r = n.assignedNodes({ flatten: !0 });
		n.name === "icon" ? t.isSlottedIcon = r.length > 0 : n.name === "tooltip" ? t.isSlottedTooltip = r.length > 0 : n.name === "empty" ? t.isSlottedEmpty = r.length > 0 : t.slottedText = r.map((e) => e.textContent ?? "").join("").trim();
	};
	get budget() {
		let e = W(this), t = Number(e.renderBudget);
		return Number.isFinite(t) && t > 0 ? t : 16;
	}
	get perf() {
		let { renders: e, totalMs: t, lastMs: n, maxMs: r, overBudget: i, layoutReads: a } = W(this).stats;
		return {
			renders: e,
			lastMs: n,
			maxMs: r,
			averageMs: e === 0 ? 0 : t / e,
			budgetMs: this.budget,
			overBudget: i,
			layoutReads: a
		};
	}
	shouldUpdate(e) {
		let t = W(this);
		if (!t.paused) return t.heldChanges.clear(), !0;
		for (let n of e.keys()) t.heldChanges.set(n, !0);
		return !1;
	}
	update(e) {
		let t = W(this);
		_e(t.activeClock, t.stats, this.budget, () => super.update(e), (e) => t.handleFault("update", e));
	}
	pause() {
		let e = W(this);
		e.paused = !0, this.setAttribute("paused", "");
	}
	resume() {
		let e = W(this);
		e.paused = !1, this.removeAttribute("paused"), this.requestUpdate();
	}
	updateData(e) {
		let t = W(this);
		return ve(this, Object.fromEntries(G(this).elementProperties), e, (e) => t.emitWarning(e)), this.updateComplete;
	}
	destroy() {
		let e = W(this), t = !1;
		try {
			t = this.matches(":focus-within");
		} catch {
			t = !1;
		}
		this.remove(), this.closeObservers(), e.log.clear(), t && e.focusReturn?.focus();
	}
	syncObservers() {
		let e = W(this);
		this.closeObservers(), e.lazyParts && !e.isPartsReady && (e.stopVisible = Je(this, (t) => {
			t && (e.isPartsReady = !0);
		}), e.isPartsReady && this.closeObservers()), (e.resizeMode === "observe" || e.resizeMode === "adapt") && (e.stopSize = qe(this, (t) => {
			e.lastSize = t, e.isCompact = e.resizeMode === "adapt" && e.minSize > 0 && t.width < e.minSize;
		}));
	}
	closeObservers() {
		let e = W(this);
		e.stopVisible?.(), e.stopVisible = void 0, e.stopSize?.(), e.stopSize = void 0;
	}
	get health() {
		let e = W(this);
		return e.errorInfo ? "error" : e.loading || e.isAsync && e.asyncStatus === "loading" ? "loading" : e.isInvalid ? "invalid" : e.isAsync && e.asyncStatus === "error" ? "partial" : e.baseContent.display === "" && e.hasNoContent ? "empty" : "ready";
	}
}, en = class extends $t {
	get errorState() {
		return W(this).errorInfo;
	}
	handleFault(e, t) {
		let n = W(this);
		n.pendingFault = {
			source: e,
			error: t
		}, queueMicrotask(() => this.emitFault());
	}
	emitFault() {
		let e = W(this), t = e.pendingFault;
		if (!t) return;
		e.pendingFault = void 0, e.faultCount += 1;
		let n = t.error instanceof Error ? t.error.message : String(t.error), r = e.errorInfo?.source === t.source && e.errorInfo.message === n;
		e.errorInfo = {
			source: t.source,
			message: n,
			count: e.faultCount
		}, e.emitWarning(`${t.source} fault: ${n}`), r || e.emit("error", {
			source: t.source,
			error: t.error,
			recoverable: !0
		});
	}
	retry() {
		let e = W(this), t = e.errorInfo !== void 0;
		return e.errorInfo = void 0, e.pendingFault = void 0, e.faultCount = 0, this.requestUpdate(), t;
	}
	registerFeature(e, t) {
		let n = W(this);
		n.features.set(e, {
			loader: t,
			state: "idle",
			loads: 0
		}), this.syncFeatures(), n.lazy || this.loadFeature(e);
	}
	async loadFeature(e) {
		let t = W(this).features.get(e);
		return t ? t.state === "ready" || (t.promise ||= (t.state = "loading", t.loads += 1, this.syncFeatures(), Promise.resolve().then(() => t.loader()).then((e) => {
			t.result = e, t.state = "ready";
		}).catch((n) => {
			t.state = "failed", t.promise = void 0, this.handleFault(`feature:${e}`, n);
		}).finally(() => this.syncFeatures())), await t.promise, t.state === "ready") : !1;
	}
	get featureList() {
		return [...W(this).features].map(([e, t]) => ({
			name: e,
			state: t.state,
			loads: t.loads
		}));
	}
	syncFeatures() {
		let e = W(this);
		e.featureStates = Object.fromEntries([...e.features].map(([e, t]) => [e, t.state]));
	}
	get eventLog() {
		return W(this).log.entries;
	}
	getState() {
		let e = W(this), t = e.content;
		return {
			health: this.health,
			display: t.display,
			full: t.full,
			value: e.value,
			count: e.count,
			text: e.text,
			status: e.status,
			variant: e.variant,
			disabled: e.disabled,
			dismissed: e.dismissed,
			loading: e.loading,
			paused: e.paused,
			summarised: e.maxPoints > 0 && (t.count ?? 0) > e.maxPoints,
			compact: e.isCompact,
			partsReady: e.isPartsReady,
			connected: this.isConnected,
			error: e.errorInfo,
			features: this.featureList,
			perf: this.perf
		};
	}
	diagnostics() {
		let e = W(this);
		return {
			perf: this.perf,
			events: e.log.entries,
			warnings: e.diagnosticsOn ? e.warnings.entries : [],
			state: this.getState()
		};
	}
}, tn = class extends en {
	get validItems() {
		let e = W(this), t = Array.isArray(this.items) ? this.items : [], n = /* @__PURE__ */ new Set(), r = [];
		return t.forEach((t, i) => {
			if (typeof t != "object" || !t) {
				e.emitWarning(`invalid item at ${i} ignored.`);
				return;
			}
			let a = t;
			if (a.hidden === !0) return;
			let o = String(a.key ?? i);
			for (; n.has(o);) o = `${o}~`;
			n.add(o), r.push({
				item: a,
				key: o
			});
		}), r;
	}
	getItemText(e) {
		let t = q(e.value);
		return (typeof e.text == "string" ? e.text.trim() : "") || (t === void 0 ? "" : String(t));
	}
	get itemStates() {
		let e = this.validItems;
		return e.map(({ item: t, key: n }, r) => {
			let i = typeof t.label == "string" ? t.label.trim() : "", a = String(t.variant ?? "neutral");
			return {
				key: n,
				name: i || this.getItemText(t),
				value: q(t.value),
				position: r + 1,
				size: e.length,
				state: [t.selected ? "selected" : "", t.disabled ? "disabled" : ""].filter(Boolean).join(", "),
				variant: /^[a-z-]+$/.test(a) ? a : "neutral"
			};
		});
	}
	renderItems() {
		let e = W(this), t = this.validItems, r = this.itemStates;
		return n`<span
      part="items"
      role="list"
      aria-label=${h(e.label.trim() || void 0)}
      >${te(r, (e) => e.key, (e, r) => {
			let i = t[r].item, a = this.getItemText(i);
			return n`<span
            part="item"
            role="listitem"
            aria-posinset=${e.position}
            aria-setsize=${e.size}
            aria-label=${h(e.name === a ? void 0 : e.name)}
            aria-disabled=${h(i.disabled ? "true" : void 0)}
            aria-current=${h(i.selected ? "true" : void 0)}
            data-key=${e.key}
            data-variant=${e.variant}
            ?data-selected=${i.selected === !0}
            ?data-disabled=${i.disabled === !0}
            >${a}</span
          >`;
		})}</span
    >`;
	}
	render() {
		let e = W(this);
		try {
			let t = this.renderView();
			return e.lastGoodView = t, t;
		} catch (t) {
			return e.handleFault("render", t), e.lastGoodView ?? n`<span part="base" data-error role="status"
          >${e.i18n.message("badgeError")}</span
        >`;
		}
	}
	renderStateMessage() {
		let e = W(this), t = this.health, i = Object.entries(e.featureStates), a = [];
		t === "loading" ? a.push(e.i18n.message("badgeLoading")) : t === "invalid" && !e.invalidContent.trim() ? a.push(e.i18n.message("badgeInvalid")) : t === "partial" ? a.push(e.i18n.message("badgePartial")) : t === "error" && a.push(e.i18n.message("badgeError"));
		for (let [t, n] of i) n === "loading" && a.push(e.i18n.message("badgeFeatureLoading", { name: t })), n === "failed" && a.push(e.i18n.message("badgeFeatureFailed", { name: t }));
		return a.length ? n`<span class="sr-only" part="state-message" role="status"
          >${a.join(" ")}</span
        >` : r;
	}
	renderView() {
		let e = W(this);
		return this.validItems.length > 0 ? this.renderItems() : Vt(e, Ot(e), G(this).testHooks, this.renderStateMessage());
	}
}, nn = class extends tn {
	static properties = {
		variant: { reflect: !0 },
		size: { reflect: !0 },
		appearance: { reflect: !0 },
		shape: { reflect: !0 },
		status: { reflect: !0 },
		pulse: {
			type: Boolean,
			reflect: !0
		},
		pulseCount: {
			type: Number,
			attribute: "pulse-count",
			reflect: !0
		},
		ring: {
			type: Boolean,
			reflect: !0
		},
		ringColor: {
			attribute: "ring-color",
			reflect: !0
		},
		color: { reflect: !0 },
		foreground: { reflect: !0 },
		elevation: {
			type: Number,
			reflect: !0
		},
		icon: { reflect: !0 },
		text: { reflect: !0 },
		ribbon: { reflect: !0 },
		ribbonStyle: {
			attribute: "ribbon-style",
			reflect: !0
		},
		placement: { reflect: !0 },
		overlap: { reflect: !0 },
		standalone: {
			type: Boolean,
			reflect: !0
		},
		host: { reflect: !0 },
		bordered: {
			type: Boolean,
			reflect: !0
		},
		inline: {
			type: Boolean,
			reflect: !0
		},
		offsetX: {
			attribute: "offset-x",
			reflect: !0
		},
		offsetY: {
			attribute: "offset-y",
			reflect: !0
		},
		autoFlip: {
			type: Boolean,
			attribute: "auto-flip",
			reflect: !0
		},
		secondary: {
			type: Boolean,
			reflect: !0
		},
		zIndex: {
			type: Number,
			attribute: "z-index",
			reflect: !0
		},
		clip: {
			type: Boolean,
			reflect: !0
		},
		fixed: { reflect: !0 },
		label: { reflect: !0 },
		live: {
			type: Boolean,
			reflect: !0
		},
		theme: { reflect: !0 },
		density: { reflect: !0 },
		selected: {
			type: Boolean,
			reflect: !0
		},
		loading: {
			type: Boolean,
			reflect: !0
		},
		href: { reflect: !0 },
		target: { reflect: !0 },
		rel: { reflect: !0 },
		clickable: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		}
	};
	constructor() {
		super(), this.variant = "neutral", this.size = "md", this.appearance = "filled", this.shape = "pill", this.pulse = !1, this.pulseCount = 3, this.ring = !1, this.elevation = 0, this.icon = "", this.text = "", this.ribbonStyle = "ribbon", this.overlap = "rectangular", this.standalone = !1, this.host = "interactive", this.bordered = !1, this.inline = !1, this.autoFlip = !1, this.secondary = !1, this.clip = !1, this.label = "", this.live = !1, this.clickable = !1, this.disabled = !1, this.selected = !1, this.loading = !1;
	}
}, rn = class extends nn {
	static properties = {
		dismissible: {
			type: Boolean,
			reflect: !0
		},
		dismissed: {
			type: Boolean,
			reflect: !0
		},
		dismissLabel: {
			attribute: "dismiss-label",
			reflect: !0
		},
		value: {
			type: Number,
			reflect: !0
		},
		max: {
			type: Number,
			reflect: !0
		},
		count: { reflect: !1 },
		dot: {
			type: Boolean,
			reflect: !0
		},
		showZero: {
			type: Boolean,
			attribute: "show-zero",
			reflect: !0
		},
		format: { reflect: !0 },
		locale: { reflect: !1 },
		numberingSystem: {
			attribute: "numbering-system",
			reflect: !1
		},
		currency: { reflect: !1 },
		unit: { reflect: !1 },
		unitSystem: {
			attribute: "unit-system",
			reflect: !1
		},
		date: { reflect: !1 },
		relativeDate: {
			type: Boolean,
			attribute: "relative-date",
			reflect: !1
		},
		calendar: { reflect: !1 },
		timeZone: {
			attribute: "time-zone",
			reflect: !1
		},
		bidi: { reflect: !1 },
		isolate: {
			attribute: "isolate",
			converter: { fromAttribute: (e) => e !== null && e !== "false" }
		},
		abbreviate: {
			type: Boolean,
			reflect: !1
		},
		pseudoLocale: {
			attribute: "pseudo-locale",
			reflect: !1
		},
		writingMode: {
			attribute: "writing-mode",
			reflect: !1
		},
		lineHeight: {
			type: Number,
			attribute: "line-height",
			reflect: !1
		},
		messages: { attribute: !1 },
		items: { attribute: !1 },
		numberFormat: { attribute: !1 },
		dateFormat: { attribute: !1 },
		collator: { attribute: !1 },
		pluralRules: { attribute: !1 },
		messageFormat: { attribute: !1 },
		animateChanges: {
			type: Boolean,
			attribute: "animate",
			reflect: !0
		},
		hideWhenEmpty: {
			attribute: "hide-when-empty",
			converter: { fromAttribute: (e) => e !== null && e !== "false" }
		},
		maxChars: {
			type: Number,
			attribute: "max-chars"
		},
		suffix: { reflect: !1 },
		delta: { reflect: !1 },
		fallback: { reflect: !1 },
		asyncStatus: { state: !0 },
		resolved: { state: !0 },
		hideZero: {
			type: Boolean,
			attribute: "hide-zero",
			reflect: !0
		}
	};
	constructor() {
		super(), this.dismissible = !1, this.dismissed = !1, this.dismissLabel = "Dismiss", this.max = 99, this.showZero = !1, this.dot = !1, this.format = "cap", this.numberingSystem = "", this.currency = "", this.unit = "", this.unitSystem = "", this.relativeDate = !1, this.calendar = "", this.timeZone = "", this.bidi = "auto", this.isolate = !0, this.abbreviate = !1, this.pseudoLocale = "off", this.writingMode = "horizontal-tb", this.lineHeight = 0, this.animateChanges = !1, this.hideWhenEmpty = !1, this.maxChars = 12, this.fallback = "–", this.asyncStatus = "idle", this.hideZero = !1;
	}
}, an = class extends rn {
	static properties = {
		clearOn: {
			attribute: "clear-on",
			reflect: !0
		},
		tooltip: { reflect: !0 },
		tooltipDelay: {
			type: Number,
			attribute: "tooltip-delay",
			reflect: !0
		},
		aggregate: { reflect: !0 },
		column: { reflect: !0 },
		persistKey: {
			attribute: "persist-key",
			reflect: !0
		},
		announced: { state: !0 },
		showOnFocus: {
			type: Boolean,
			attribute: "show-on-focus",
			reflect: !0
		},
		textAlternative: {
			attribute: "text-alternative",
			reflect: !0
		},
		announce: {
			type: Boolean,
			reflect: !0
		},
		announceLevel: {
			attribute: "announce-level",
			reflect: !0
		},
		motion: { reflect: !0 },
		touchTargets: {
			type: Boolean,
			attribute: "touch-targets",
			reflect: !0
		},
		forcedPreview: {
			type: Boolean,
			attribute: "forced-preview",
			reflect: !0
		},
		changeSummary: { state: !0 },
		announcement: { state: !0 },
		isTooltipOpen: { state: !0 },
		slottedText: { state: !0 },
		isSlottedIcon: { state: !0 },
		isSlottedTooltip: { state: !0 },
		isSlottedEmpty: { state: !0 },
		renderBudget: {
			type: Number,
			attribute: "render-budget"
		},
		maxPoints: {
			type: Number,
			attribute: "max-points",
			reflect: !0
		},
		sampling: { reflect: !0 },
		paused: {
			type: Boolean,
			reflect: !0
		},
		lazy: {
			type: Boolean,
			reflect: !0
		},
		lazyParts: {
			type: Boolean,
			attribute: "lazy-parts",
			reflect: !0
		},
		resizeMode: {
			attribute: "resize-mode",
			reflect: !0
		},
		minSize: {
			type: Number,
			attribute: "min-size",
			reflect: !0
		},
		fixedLocale: {
			attribute: "fixed-locale",
			reflect: !0
		},
		emptyText: { attribute: "empty-text" },
		invalidContent: { attribute: "invalid-content" },
		clock: { attribute: !1 },
		formatter: { attribute: !1 },
		focusReturn: { attribute: !1 },
		errorInfo: { state: !0 },
		isCompact: { state: !0 },
		isPartsReady: { state: !0 },
		featureStates: { state: !0 }
	};
	constructor() {
		super(), this.clearOn = "none", this.tooltipDelay = 300, this.announced = "", this.tooltip = "", this.showOnFocus = !0, this.textAlternative = "sr", this.announce = !1, this.announceLevel = "concise", this.motion = "auto", this.touchTargets = !1, this.forcedPreview = !1, this.changeSummary = "", this.announcement = "", this.isTooltipOpen = !1, this.slottedText = "", this.isSlottedIcon = !1, this.isSlottedTooltip = !1, this.isSlottedEmpty = !1, this.renderBudget = 16, this.maxPoints = 0, this.sampling = "cap", this.paused = !1, this.lazy = !0, this.lazyParts = !1, this.resizeMode = "none", this.minSize = 0, this.emptyText = "", this.invalidContent = "", this.isCompact = !1, this.isPartsReady = !1, this.featureStates = {};
	}
};
// packages/components/dist/components/badge/war-badge.js
p("badge", "en", m);
var on = class extends an {
	static development = !1;
	static testHooks = !0;
	static diagnosticsEnabled = !1;
	static features = ee({
		aggregate: {
			props: { aggregate: void 0 },
			load: () => import("./warui-aggregate.mjs")
		},
		clear: {
			props: { clearOn: "none" },
			load: () => import("./warui-clear.mjs")
		},
		flip: {
			props: { autoFlip: !1 },
			load: () => import("./warui-flip.mjs")
		}
	});
	static styles = [
		l.styles,
		xe,
		Ce,
		we
	];
	constructor() {
		super();
		let e = W(this);
		try {
			e.internals = this.attachInternals();
		} catch {
			e.internals = void 0;
		}
	}
	static observerStats() {
		return Ye();
	}
	static get referenceStates() {
		return Xe;
	}
};
c("badge", on);
export { ue as A, ve as C, fe as D, ge as E, _e as O, me as S, de as T, k as _, xt as a, be as b, P as c, Ae as d, E as f, A as g, j as h, Y as i, ye as j, le as k, F as l, D as m, Pt as n, H as o, N as p, wt as r, Fe as s, on as t, Pe as u, w as v, he as w, pe as x, T as y };
