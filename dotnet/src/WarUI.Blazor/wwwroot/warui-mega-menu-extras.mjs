import { t as e } from "./warui-registration.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { r } from "./warui-lit.mjs";
import { Cn as i, On as a, Sn as o, ht as s, rt as c } from "./warui-window.mjs";
import { t as l } from "./warui-live-region.mjs";
import { t as u } from "./warui-locale-controller.mjs";
import { n as d } from "./warui-converters.mjs";
import { n as ee } from "./warui-dev-warn.mjs";
import { i as f } from "./warui-formatters.mjs";
import { t as te } from "./warui-pseudo-localize.mjs";
import { r as p, t as m } from "./warui-theme-scope.mjs";
import { t as h } from "./warui-war-element.mjs";
import { t as g } from "./warui-features.mjs";
// packages/components/dist/base/messages.js
var _ = /* @__PURE__ */ new Map();
function v(e, t) {
	return Object.hasOwn(e, t) ? e[t] : void 0;
}
function y(e, t) {
	let n = _.get(e);
	return n || _.set(e, n = new Intl.PluralRules(e)), n.select(t);
}
function b(e, t, n, r) {
	if (typeof e == "string") return e.replace(/\{([\w-]+)\}|#/g, (e, i) => i ? String(v(t, i) ?? e) : r === void 0 ? e : f(r, n));
	let i = v(t, e.argument);
	if (e.type === "select") return b(v(e.variants, String(i)) ?? e.variants.other, t, n, r);
	let a = typeof i == "number" ? i : 0;
	return b(v(e.variants, `=${a}`) ?? v(e.variants, y(n, a)) ?? e.variants.other, t, n, a);
}
function ne(e, t, n = {}) {
	let r = a(t), o = i(e, r);
	if (o !== void 0) return b(o, n, r);
	let s = i(e, "en");
	return s === void 0 ? e : b(s, n, "en");
}
function x(e) {
	throw Error(`WarUI: ${e} builds themes at runtime. Import '@warlockcode/warui/features/runtime-theme' once in the host application.`);
}
// packages/components/dist/base/war-kit-element.js
o("kit", "en", s);
var S = /* @__PURE__ */ new Map(), C, re = r`
  :host {
    --_surface: var(--war-color-surface, var(--_theme-surface));
    --_text: var(--war-color-on-surface, var(--_theme-on-surface));
    --_border: var(--war-color-border, var(--_theme-border));
    --_accent: var(--war-color-primary, var(--_theme-primary));
    --_radius: var(--war-radius-md, 0.375rem);
    --_gap: 0.5rem;
    --_target: 2.25rem;
    color: var(--_text);
  }
  :host([size='sm']) {
    font-size: 0.875em;
  }
  :host([size='lg']) {
    font-size: 1.125em;
  }
  :host([density='compact']) {
    --_gap: 0.25rem;
    --_target: 1.75rem;
  }
  :host([density='spacious']) {
    --_gap: 1rem;
    --_target: 2.75rem;
  }
  .kit {
    font-size: calc(1em * var(--_font-scale, 1));
    font-variant-numeric: tabular-nums;
  }
  button {
    font: inherit;
    color: inherit;
    background: var(--_surface);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    min-block-size: var(--_target);
    min-inline-size: var(--_target);
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .kit[data-touch='large'] button {
    min-block-size: 2.75rem;
    min-inline-size: 2.75rem;
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .kit[data-motion='reduce'],
  .kit[data-motion='reduce'] * {
    transition: none !important;
    animation: none !important;
    scroll-behavior: auto !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .kit[data-motion='auto'],
    .kit[data-motion='auto'] * {
      transition: none !important;
      animation: none !important;
      scroll-behavior: auto !important;
    }
  }
  @media (forced-colors: active) {
    button {
      border: 1px solid ButtonText;
    }
    :focus-visible {
      outline-color: Highlight;
    }
    [aria-current='true'],
    [aria-selected='true'] {
      outline: 2px solid Highlight;
    }
  }
  .kit[data-forced='active'] button,
  .kit[data-theme='high-contrast'] button {
    border-width: 2px;
    border-color: currentColor;
  }
`, w = class extends h {
	static styles = [
		h.styles,
		m(),
		re
	];
	static properties = {
		label: {},
		locale: {},
		messages: { type: Object },
		numberFormat: { attribute: !1 },
		dateFormat: { attribute: !1 },
		calendar: {},
		timeZone: { attribute: "time-zone" },
		numberingSystem: { attribute: "numbering-system" },
		currency: {},
		unit: {},
		unitSystem: { attribute: "unit-system" },
		abbreviate: { type: Boolean },
		pseudoLocale: {
			type: Boolean,
			attribute: "pseudo-locale"
		},
		bidi: {},
		writingMode: { attribute: "writing-mode" },
		lineHeight: {
			type: Number,
			attribute: "line-height"
		},
		announce: { converter: d },
		announceLevel: { attribute: "announce-level" },
		textAlternative: { attribute: "text-alternative" },
		keymap: { type: Object },
		showKeymap: {
			type: Boolean,
			attribute: "show-keymap"
		},
		motion: {},
		forcedColors: { attribute: "forced-colors" },
		touchTargets: { attribute: "touch-targets" },
		theme: {},
		brand: {},
		palette: {},
		size: { reflect: !0 },
		density: { reflect: !0 },
		fontScale: {
			type: Number,
			attribute: "font-scale"
		},
		nonce: {},
		adapter: { attribute: !1 },
		persistKey: { attribute: "persist-key" },
		loading: { type: Boolean },
		error: {},
		emptyContent: { attribute: "empty-content" },
		loadFeature: { attribute: !1 },
		renderBudget: {
			type: Number,
			attribute: "render-budget"
		},
		testid: { attribute: "data-testid" },
		clock: { attribute: !1 }
	};
	localize = new u(this);
	live = new l(this);
	timers = /* @__PURE__ */ new Map();
	log = [];
	stats = {};
	history = [];
	thrown = "";
	renders = 0;
	renderStart = 0;
	lastRenderMs = 0;
	featureText = "";
	featureState = "idle";
	brandWarned = !1;
	hostWidth = 0;
	constructor() {
		super(), this.label = "", this.locale = "", this.messages = null, this.numberFormat = null, this.dateFormat = null, this.calendar = "", this.timeZone = "", this.numberingSystem = "", this.currency = "", this.unit = "", this.unitSystem = "metric", this.abbreviate = !1, this.pseudoLocale = !1, this.bidi = "auto", this.writingMode = "horizontal-tb", this.lineHeight = null, this.announce = !0, this.announceLevel = "normal", this.textAlternative = "hidden", this.keymap = null, this.showKeymap = !1, this.motion = "auto", this.forcedColors = "auto", this.touchTargets = "auto", this.theme = "auto", this.brand = "", this.palette = "", this.size = "md", this.density = "comfortable", this.fontScale = null, this.nonce = "", this.adapter = null, this.persistKey = "", this.loading = !1, this.error = "", this.emptyContent = "", this.loadFeature = null, this.renderBudget = 16, this.testid = null, this.clock = null;
	}
	static createTheme(e) {
		return x("createTheme()").createTheme(e);
	}
	static registerAs(t, n) {
		let r = this;
		return e(this.suffix, class extends r {}, {
			prefix: t,
			registry: n
		});
	}
	static getSharedObserverStats() {
		return {
			observers: +!!C,
			targets: S.size
		};
	}
	connectedCallback() {
		super.connectedCallback();
		let e = this.ownerDocument.defaultView;
		e?.ResizeObserver && (C ??= new e.ResizeObserver((e) => {
			for (let t of e) S.get(t.target)?.(t.contentRect.width);
		}), S.set(this, (e) => {
			e !== this.hostWidth && (this.hostWidth = e, this.requestUpdate());
		}), C.observe(this), this.disposables.add(() => {
			C?.unobserve(this), S.delete(this), S.size || (C?.disconnect(), C = void 0);
		})), this.disposables.add(() => {
			for (let e of this.timers.values()) clearTimeout(e);
			this.timers.clear();
		});
	}
	get pendingTimers() {
		return this.timers.size;
	}
	later(e, t, n) {
		this.cancelLater(e), this.timers.set(e, setTimeout(() => {
			this.timers.delete(e), t();
		}, n));
	}
	cancelLater(e) {
		clearTimeout(this.timers.get(e)), this.timers.delete(e);
	}
	get language() {
		return this.locale || this.localize.locale;
	}
	text(e, t = {}) {
		let n = this.messages?.[e], r;
		if (n === void 0) r = ne(e, this.language, t);
		else {
			r = n;
			for (let [e, n] of Object.entries(t)) r = r.split(`{${e}}`).join(String(n));
		}
		return this.pseudoLocale ? te(r, {
			expand: !0,
			accent: !0
		}) : r;
	}
	loadMessages(e) {
		this.requestUpdate();
	}
	format(e) {
		let t = this.numberingSystem || void 0;
		try {
			if (e instanceof Date) return new Intl.DateTimeFormat(this.language, {
				calendar: this.calendar || void 0,
				numberingSystem: t,
				timeZone: this.timeZone || void 0,
				...this.dateFormat ?? { dateStyle: "medium" }
			}).format(e);
			if (typeof e == "number") {
				let n = e, r = this.unit;
				return r === "kilometer" && this.unitSystem === "imperial" && (n = e * .621371, r = "mile"), new Intl.NumberFormat(this.language, {
					numberingSystem: t,
					...this.currency ? {
						style: "currency",
						currency: this.currency
					} : r ? {
						style: "unit",
						unit: r,
						maximumFractionDigits: 1
					} : {},
					...this.abbreviate ? { notation: "compact" } : {},
					...this.numberFormat ?? {}
				}).format(n);
			}
			return typeof e == "string" ? e : "";
		} catch (t) {
			return this.fail(t), String(e);
		}
	}
	sortLabels(e) {
		let t = new Intl.Collator(this.language, { numeric: !0 });
		return [...e].sort((e, n) => t.compare(e, n));
	}
	send(e, t, n = !1) {
		return this.log.push({
			type: `war-${e}`,
			at: this.clock ? this.clock() : Date.now(),
			detail: t
		}), this.log.length > 50 && this.log.shift(), this.emit(e, t, { cancelable: n });
	}
	getEventLog() {
		return [...this.log];
	}
	count(e) {
		this.stats[e] = (this.stats[e] ?? 0) + 1, this.send("interaction", { action: e });
	}
	getStats() {
		return { ...this.stats };
	}
	fail(e) {
		let t = e instanceof Error ? e.message : String(e);
		this.thrown !== t && (this.thrown = t, queueMicrotask(() => {
			this.send("error", { message: t }), this.requestUpdate();
		}));
	}
	retry() {
		this.thrown = "", this.error = "", this.featureState = "idle", this.requestUpdate();
	}
	speak(e, t = "normal") {
		let n = [
			"off",
			"minimal",
			"normal",
			"verbose"
		];
		!this.announce || n.indexOf(this.announceLevel) < n.indexOf(t) || (this.live.announce(e), this.send("announce", { message: e }));
	}
	remember(e) {
		this.history.at(-1) !== e && this.history.push(e), this.history.length > 20 && this.history.shift();
	}
	describeChanges() {
		let [e, t] = this.history.slice(-2);
		return t === void 0 ? this.text("kitUnchanged") : this.text("kitChanged", {
			from: e ?? "",
			to: t
		});
	}
	describe() {
		return this.asText().join(". ") || this.text("kitEmpty");
	}
	load(e, t = "") {
		if (!this.persistKey) return e;
		try {
			let n = this.ownerDocument.defaultView?.localStorage.getItem(this.persistKey + t);
			return n ? JSON.parse(n) : e;
		} catch {
			return e;
		}
	}
	store(e, t = "") {
		if (this.persistKey) try {
			let n = this.ownerDocument.defaultView?.localStorage;
			e === null ? n?.removeItem(this.persistKey + t) : n?.setItem(this.persistKey + t, JSON.stringify(e));
		} catch (e) {
			this.fail(e);
		}
	}
	adapt(e, t) {
		if (!this.adapter) return t;
		try {
			return this.adapter(e);
		} catch (e) {
			return this.fail(e), t;
		}
	}
	get resolvedTheme() {
		let e = this.ownerDocument.defaultView;
		return p(this, this.theme, !!e?.matchMedia?.("(prefers-color-scheme: dark)").matches);
	}
	exportTokens(e = ":root") {
		return x("exportTokens()").exportTokens(this.resolvedTheme, e);
	}
	swatches(e) {
		return x("swatches()").colorScale(this.palette || "okabe-ito", e);
	}
	getDiagnostics() {
		return {
			renders: this.renders,
			lastRenderMs: Math.round(this.lastRenderMs * 100) / 100,
			withinBudget: this.lastRenderMs <= this.renderBudget
		};
	}
	async useFeature() {
		if (!this.loadFeature || this.featureState === "ready") return this.featureText;
		this.featureState = "loading", this.requestUpdate();
		try {
			this.featureText = (await this.loadFeature())(this), this.featureState = "ready";
		} catch (e) {
			this.featureState = "failed", this.fail(e);
		}
		return this.requestUpdate(), this.featureText;
	}
	kit(e, r = "base") {
		let i = "";
		return this.brand, this.brand && !this.brandWarned && (this.brandWarned = !0, ee(this.localName, "`brand` is ignored until '@warlockcode/warui/features/runtime-theme' is imported.")), this.fontScale && (i += `;--_font-scale:${this.fontScale}`), this.lineHeight && (i += `;line-height:${this.lineHeight}`), this.writingMode !== "horizontal-tb" && (i += `;writing-mode:${this.writingMode}`), t`<div
      class="kit base"
      part=${r}
      dir=${this.direction}
      lang=${this.language}
      data-theme=${this.resolvedTheme}
      data-motion=${this.motion}
      data-forced=${this.forcedColors}
      data-touch=${this.touchTargets}
      style=${i || n}
    >
      ${e}
    </div>`;
	}
	isolate(e) {
		return this.bidi === "off" ? e : t`<bdi>${e}</bdi>`;
	}
	renderStatus(e) {
		return this.error ? t`<div part="error" role="alert">
        ${this.error}
        <button type="button" @click=${() => this.retry()}>
          ${this.text("kitRetry")}
        </button>
      </div>` : this.loading ? t`<div part="loading" role="status">
        ${this.text("kitLoading")}
      </div>` : e ? t`<div part="empty">
        <slot name="empty">${this.emptyContent || this.text("kitEmpty")}</slot>
      </div>` : null;
	}
	renderExtras() {
		return t`${this.textAlternative === "hidden" ? n : t`<ol
            part="text-alternative"
            class=${this.textAlternative === "sr-only" ? "sr-only" : ""}
            aria-label=${this.text("kitAsText")}
          >
            ${this.asText().map((e) => t`<li>${e}</li>`)}
          </ol>`}
    ${this.showKeymap ? t`<dl part="keymap" aria-label=${this.text("kitKeys")}>
            ${Object.entries(this.keys).map(([e, n]) => t`<dt><kbd>${e}</kbd></dt>
                  <dd>${n}</dd>`)}
          </dl>` : n}
    ${this.featureState === "idle" ? n : t`<output part="feature"
            >${this.featureState === "loading" ? this.text("kitLoading") : this.featureState === "failed" ? this.text("kitFailed") : this.featureText}</output
          >`}`;
	}
	get defaultKeys() {
		return {};
	}
	get keys() {
		let e = {
			...this.defaultKeys,
			...this.keymap
		};
		for (let [t, n] of Object.entries(e)) n || delete e[t];
		return e;
	}
	willUpdate(e) {
		this.renderStart = globalThis.performance?.now() ?? 0;
	}
	updated(e) {
		e.has("locale") && this.locale && Promise.resolve().then(() => this.requestUpdate()), this.renders++, this.lastRenderMs = (globalThis.performance?.now() ?? 0) - this.renderStart, this.testid && this.setAttribute("data-testid", this.testid);
	}
};
// packages/components/dist/components/mega-menu/mega-menu-model.js
function T(e, t) {
	if (e === void 0) return "";
	if (typeof e == "string") return e;
	let n = t.split("-")[0] ?? t;
	return e[t] ?? e[n] ?? e.en ?? Object.values(e)[0] ?? "";
}
function E(e, t) {
	return !e?.length || e.some((e) => t.includes(e));
}
function D(e, t) {
	return e.filter((e) => E(e.roles, t)).map((e) => e.children ? {
		...e,
		children: D(e.children, t)
	} : e);
}
function O(e, t) {
	return e?.map((e) => ({
		...e,
		links: D(e.links, t)
	})).filter((e) => e.links.length);
}
function k(e, t) {
	return e.filter((e) => E(e.roles, t)).map((e) => ({
		...e,
		sections: O(e.sections, t),
		tabs: e.tabs?.map((e) => ({
			...e,
			sections: O(e.sections, t) ?? []
		})),
		footer: e.footer && D(e.footer, t)
	}));
}
function A(e, t, n) {
	return e >= (t ? Date.parse(t) : -1e400) && e <= (n ? Date.parse(n) : 1e400);
}
function j(e, t, n, r) {
	let i = (e, t, n) => (e.x - n.x) * (t.y - n.y) - (t.x - n.x) * (e.y - n.y), a = i(e, t, n), o = i(e, n, r), s = i(e, r, t);
	return !((a < 0 || o < 0 || s < 0) && (a > 0 || o > 0 || s > 0));
}
function M(e, t, n) {
	let r = t.trim().toLowerCase();
	if (!r) return [];
	let i = [], a = (e, t) => {
		for (let o of t) `${T(o.label, n)} ${o.description ?? ""}`.toLowerCase().includes(r) && i.push({
			item: e,
			link: o
		}), o.children && a(e, o.children);
	};
	for (let t of e) {
		let e = [...t.sections ?? [], ...t.tabs?.flatMap((e) => e.sections) ?? []];
		for (let n of e) a(t.id, n.links);
		t.footer && a(t.id, t.footer);
	}
	return i;
}
function N(e, t, n) {
	let r = t.toLowerCase();
	for (let t = 1; t <= e.length; t++) {
		let i = (n + t) % e.length;
		if (e[i].toLowerCase().startsWith(r)) return i;
	}
	return -1;
}
function P(e, t) {
	return e.map((e, t) => ({
		item: e,
		index: t
	})).sort((e, n) => (t[n.item.id] ?? 0) - (t[e.item.id] ?? 0) || e.index - n.index).map(({ item: e }) => e);
}
// packages/components/dist/components/mega-menu/mega-menu-bar-styles.js
var F = r`
  :host {
    display: block;
    position: relative;
    z-index: 10;
    --war-mega-bg: var(--_surface);
    --war-mega-fg: var(--_text);
    --war-mega-border: var(--_border);
    --war-mega-accent: var(--_accent);
    --war-mega-radius: var(--_radius);
    --war-mega-panel-max: 64rem;
    --war-mega-duration: 160ms;
    --war-mega-item-gap: 0.25rem;
    --war-mega-pad: 0.5rem 0.9rem;
  }
  :host([data-sticky]) {
    position: sticky;
    inset-block-start: 0;
  }
  :host([data-hidden]) {
    transform: translateY(-100%);
  }
  :host([variant='overlay']) {
    position: absolute;
    inset-inline: 0;
    inset-block-start: 0;
    --war-mega-bg: transparent;
    --war-mega-border: transparent;
  }
  .kit {
    color: var(--war-mega-fg);
    position: relative;
  }
  .skip {
    position: absolute;
    inset-inline-start: 0.5rem;
    inset-block-start: -3rem;
    background: var(--war-mega-bg);
    padding: 0.5rem 0.75rem;
    border: 2px solid var(--war-mega-accent);
    z-index: 5;
  }
  .skip:focus {
    inset-block-start: 0.25rem;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: var(--war-mega-bg);
    border-block-end: 1px solid var(--war-mega-border);
    padding: 0.25rem 0.5rem;
    box-sizing: border-box;
  }
  .bar[data-orientation='vertical'] {
    flex-direction: column;
    align-items: stretch;
    border-block-end: 0;
    border-inline-end: 1px solid var(--war-mega-border);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .items {
    display: flex;
    gap: var(--war-mega-item-gap);
    flex: 1;
    min-inline-size: 0;
  }
  .bar[data-orientation='vertical'] .items {
    flex-direction: column;
  }
  .item,
  .link,
  .burger,
  .back,
  .tab {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    cursor: pointer;
    text-decoration: none;
    text-align: start;
  }
  .item,
  .burger {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: var(--war-mega-pad);
    border-radius: var(--war-mega-radius);
  }
  .item:hover,
  .item[aria-expanded='true'],
  .burger:hover {
    background: color-mix(in srgb, var(--war-mega-accent) 14%, transparent);
  }
  .item[data-trail] {
    font-weight: 600;
  }
  .bar[data-style='underline'] .item[aria-expanded='true'],
  .bar[data-style='underline'] .item[data-trail] {
    background: none;
    box-shadow: inset 0 -2px 0 var(--war-mega-accent);
    border-radius: 0;
  }
  .bar[data-style='pills'] .item[aria-expanded='true'] {
    background: var(--war-mega-accent);
    color: var(--war-mega-bg);
    border-radius: 999px;
  }
  .item:focus-visible,
  .link:focus-visible,
  .burger:focus-visible,
  .tab:focus-visible,
  .back:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--war-mega-accent);
    outline-offset: 1px;
  }
  .badge {
    background: var(--war-mega-accent);
    color: var(--war-mega-bg);
    border-radius: 999px;
    padding: 0 0.4rem;
    font-size: 0.75em;
    line-height: 1.4;
  }
  .backdrop {
    position: fixed;
    inset: 0;
    background: color-mix(in srgb, var(--_text) 35%, transparent);
    z-index: -1;
  }
`, I = r`
  .panel {
    position: absolute;
    inset-inline-start: 0;
    inset-block-start: 100%;
    z-index: 3;
    box-sizing: border-box;
    inline-size: min(100%, var(--war-mega-panel-max));
    max-block-size: 80vh;
    overflow: auto;
    background: var(--war-mega-bg);
    border: 1px solid var(--war-mega-border);
    border-radius: 0 0 var(--war-mega-radius) var(--war-mega-radius);
    box-shadow: 0 8px 24px color-mix(in srgb, var(--_text) 18%, transparent);
    padding: 1rem;
    display: grid;
    gap: 1rem;
  }
  .panel[data-width='full'] {
    inline-size: 100%;
    max-inline-size: none;
  }
  .panel[data-animation='fade'] {
    animation: fade var(--war-mega-duration) ease-out;
  }
  .panel[data-animation='slide'] {
    animation: slide var(--war-mega-duration) ease-out;
  }
  [data-motion='reduce'] .panel,
  [data-motion='reduce'] .drawer {
    animation: none;
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes slide {
    from {
      opacity: 0;
      transform: translateY(-0.5rem);
    }
  }
  .body {
    display: grid;
    gap: 1rem;
    grid-template-columns: repeat(var(--_cols, 3), minmax(0, 1fr));
  }
  .layout {
    display: grid;
    gap: 1rem;
    grid-template-columns: 1fr;
  }
  .layout[data-featured] {
    grid-template-columns: minmax(0, 1fr) 14rem;
  }
  .tabs {
    display: grid;
    grid-template-columns: 11rem minmax(0, 1fr);
    gap: 1rem;
  }
  .tablist {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    border-inline-end: 1px solid var(--war-mega-border);
    padding-inline-end: 0.5rem;
  }
  .tab {
    padding: 0.4rem 0.6rem;
    border-radius: var(--war-mega-radius);
  }
  .tab[aria-selected='true'] {
    background: color-mix(in srgb, var(--war-mega-accent) 18%, transparent);
    font-weight: 600;
  }
  h3 {
    margin: 0 0 0.35rem;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    opacity: 0.75;
  }
  .link {
    display: flex;
    align-items: baseline;
    gap: 0.4rem;
    inline-size: 100%;
    box-sizing: border-box;
    padding: 0.3rem 0.45rem;
    border-radius: var(--war-mega-radius);
  }
  .link:hover {
    background: color-mix(in srgb, var(--war-mega-accent) 12%, transparent);
  }
  .link[aria-current='page'] {
    font-weight: 600;
    box-shadow: inset 2px 0 0 var(--war-mega-accent);
  }
  .link[aria-disabled='true'] {
    opacity: 0.5;
    pointer-events: none;
  }
  .link small {
    display: block;
    opacity: 0.7;
  }
  .sub {
    margin-inline-start: 1rem;
    border-inline-start: 2px solid var(--war-mega-border);
    padding-inline-start: 0.25rem;
  }
  .flyout {
    position: relative;
  }
  .flyout > .sub[data-flyout] {
    position: absolute;
    inset-inline-start: 100%;
    inset-block-start: 0;
    min-inline-size: 11rem;
    background: var(--war-mega-bg);
    border: 1px solid var(--war-mega-border);
    border-radius: var(--war-mega-radius);
    padding: 0.25rem;
    margin: 0;
    z-index: 4;
  }
  .featured {
    background: color-mix(
      in srgb,
      var(--war-mega-accent) 10%,
      var(--war-mega-bg)
    );
    border-radius: var(--war-mega-radius);
    padding: 0.75rem;
    align-self: start;
  }
  .featured img {
    max-inline-size: 100%;
    border-radius: var(--war-mega-radius);
  }
  .footer {
    display: flex;
    gap: 1rem;
    border-block-start: 1px solid var(--war-mega-border);
    padding-block-start: 0.5rem;
  }
  .footer .link {
    inline-size: auto;
  }
`, L = r`
  .card {
    position: absolute;
    z-index: 6;
    max-inline-size: 16rem;
    padding: 0.5rem 0.7rem;
    background: var(--_text);
    color: var(--_surface);
    border-radius: var(--war-mega-radius);
    font-size: 0.85rem;
    pointer-events: none;
  }
  .search {
    inline-size: 12rem;
    padding: 0.35rem 0.6rem;
    font: inherit;
    border: 1px solid var(--war-mega-border);
    border-radius: var(--war-mega-radius);
    background: var(--war-mega-bg);
    color: inherit;
  }
  .drawer {
    background: var(--war-mega-bg);
    border: 1px solid var(--war-mega-border);
    padding: 0.5rem;
    max-block-size: 70vh;
    overflow: auto;
  }
  .drawer[data-mode='drawer'] {
    position: fixed;
    inset-block: 0;
    inset-inline-start: 0;
    inline-size: min(20rem, 85vw);
    max-block-size: none;
    z-index: 20;
    animation: slide-in var(--war-mega-duration) ease-out;
    padding-block-start: env(safe-area-inset-top, 0);
  }
  @keyframes slide-in {
    from {
      transform: translateX(-100%);
    }
  }
  .drawer .link,
  .drawer .item {
    min-block-size: 2.5rem;
  }
  .drawer .item {
    inline-size: 100%;
    justify-content: space-between;
  }
  [data-touch='large'] .item,
  [data-touch='large'] .link,
  [data-touch='large'] .burger,
  [data-touch='large'] .tab {
    min-block-size: 44px;
    min-inline-size: 44px;
  }
  :host([safe-areas]) .bar {
    padding-inline: max(0.5rem, env(safe-area-inset-left, 0))
      max(0.5rem, env(safe-area-inset-right, 0));
    padding-block-start: max(0.25rem, env(safe-area-inset-top, 0));
  }
  .trail {
    font-size: 0.8rem;
    opacity: 0.8;
    padding: 0.25rem 0.75rem;
  }
  .recent {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding: 0.25rem 0.75rem;
    font-size: 0.85rem;
  }
  .kit[data-density='compact'] {
    --war-mega-pad: 0.25rem 0.5rem;
  }
  .kit[data-density='spacious'] {
    --war-mega-pad: 0.8rem 1.2rem;
  }
  .kit[data-forced='active'] .panel,
  .kit[data-forced='active'] .bar {
    border-color: CanvasText;
  }
  @media (forced-colors: active) {
    .panel,
    .bar {
      border-color: CanvasText;
    }
    .item[aria-expanded='true'] {
      outline: 2px solid Highlight;
    }
  }
  .drawer[data-mode='bottom'] {
    position: fixed;
    inset-inline: 0;
    inset-block-end: 0;
    z-index: 20;
    padding-block-end: env(safe-area-inset-bottom, 0);
  }
  .drawer[data-mode='bottom'] ul {
    display: flex;
    justify-content: space-around;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .drawer[data-mode='bottom'] ul.more {
    flex-direction: column;
  }
  .plain ul {
    list-style: disc;
    padding-inline-start: 1.25rem;
  }
  .print-only {
    display: none;
  }
  @media print {
    :host([print-layout]) nav:not(.plain),
    :host([print-layout]) .bar {
      display: none;
    }
    .print-only {
      display: block;
    }
    .panel,
    .drawer {
      position: static;
      box-shadow: none;
    }
    .burger,
    .backdrop {
      display: none;
    }
  }
`, R = r`${F}${I}${L}`, z = /* @__PURE__ */ new Set();
// packages/components/dist/components/mega-menu/mega-menu-host.js
function B(e) {
	return e;
}
// packages/components/dist/components/mega-menu/mega-menu-base-keyboard-properties.js
var V = class extends w {
	static properties = {
		...w.properties,
		skipTarget: { attribute: "skip-target" },
		roving: { type: Boolean },
		focusReturn: {
			type: Boolean,
			attribute: "focus-return"
		},
		safeAreas: {
			type: Boolean,
			attribute: "safe-areas",
			reflect: !0
		},
		moreItems: {
			type: Number,
			attribute: "more-items"
		},
		fallback: {
			type: Boolean,
			reflect: !0
		},
		printLayout: {
			type: Boolean,
			attribute: "print-layout",
			reflect: !0
		},
		now: { attribute: !1 }
	};
	constructor() {
		super(), this.moreItems = 4, this.fallback = !1, this.printLayout = !1, this.skipTarget = "", this.roving = !0, this.focusReturn = !0, this.safeAreas = !1, this.now = null;
	}
}, H = class extends V {
	static properties = {
		...w.properties,
		currentHref: { attribute: "current-href" },
		matchMode: { attribute: "match-mode" },
		userRoles: { attribute: !1 },
		orderBy: { attribute: "order-by" },
		trackUsage: {
			type: Boolean,
			attribute: "track-usage"
		},
		showRecent: {
			type: Boolean,
			attribute: "show-recent"
		},
		showTrail: {
			type: Boolean,
			attribute: "show-trail"
		}
	};
	constructor() {
		super(), this.currentHref = "", this.matchMode = "exact", this.userRoles = [], this.orderBy = "source", this.trackUsage = !1, this.showRecent = !1, this.showTrail = !1;
	}
}, U = class extends H {
	static properties = {
		...w.properties,
		sticky: { reflect: !0 },
		orientation: { reflect: !0 },
		barStyle: { attribute: "bar-style" },
		variant: { reflect: !0 },
		width: {},
		columns: { type: Number },
		collapseBelow: {
			type: Number,
			attribute: "collapse-below"
		},
		mobileMode: { attribute: "mobile-mode" },
		overflow: {},
		searchable: { type: Boolean }
	};
	constructor() {
		super(), this.sticky = "none", this.orientation = "horizontal", this.barStyle = "plain", this.variant = "solid", this.width = "contained", this.columns = 3, this.collapseBelow = 0, this.mobileMode = "accordion", this.overflow = "none", this.searchable = !1;
	}
}, W = class extends U {
	moreOpen = !1;
	opened = "";
	tabs = /* @__PURE__ */ new Map();
	pins = /* @__PURE__ */ new Set();
	loaded = /* @__PURE__ */ new Map();
	loadState = /* @__PURE__ */ new Map();
	collapsedNow = !1;
	mobileOpen = !1;
	drill = "";
	sub = "";
	query = "";
	card = null;
	visibleCount = -1;
	fitKey = "";
	hostW = 0;
	timer = 0;
	typed = "";
	typedAt = 0;
	lastPointer = {
		x: 0,
		y: 0
	};
	leavePoint = null;
	lastScroll = 0;
	markup = [];
	observer;
	mutations;
	usage = {
		counts: {},
		recent: []
	};
	active = 0;
	lastTrigger = null;
}, G = class extends W {
	measure() {
		let e = B(this);
		e.hostW = this.getBoundingClientRect().width || this.clientWidth;
		let t = this.collapseBelow > 0 && e.hostW < this.collapseBelow;
		t !== e.collapsedNow && (e.collapsedNow = t, t || (e.mobileOpen = !1, e.drill = ""), e.closePanel("resize")), e.visibleCount = -1, this.requestUpdate();
	}
	fit() {
		let e = B(this);
		if (this.overflow !== "more" || e.collapsedNow || this.orientation === "vertical") return;
		let t = this.renderRoot.querySelector(".items");
		if (!t || e.visibleCount !== -1) return;
		let n = Array.from(t.querySelectorAll(":scope > li[data-item]")), r = t.querySelector(":scope > li[data-more]"), i = t.clientWidth;
		if (!i) return;
		let a = 0, o = n.length, s = (r?.offsetWidth ?? 80) + 8;
		if (n.reduce((e, t) => e + t.offsetWidth + 4, 0) > i) {
			o = 0, a = 0;
			for (let e of n) {
				if (a += e.offsetWidth + 4, a + s > i) break;
				o++;
			}
		}
		e.visibleCount = o, this.requestUpdate();
	}
	readMarkup() {
		let e = B(this), t = [];
		for (let e of Array.from(this.children)) {
			if (!(e instanceof HTMLElement) || e.slot) continue;
			let n = e.dataset.item || e.id || `item-${t.length}`;
			if (e instanceof HTMLAnchorElement && !e.dataset.label) {
				t.push({
					id: n,
					label: e.textContent?.trim() ?? n,
					href: e.getAttribute("href") ?? void 0
				});
				continue;
			}
			let r = Array.from(e.querySelectorAll("[data-heading]")), i = (e) => Array.from(e.querySelectorAll("a")).map((e, t) => ({
				id: e.dataset.id || `${n}-${e.textContent?.trim()}-${t}`,
				label: e.textContent?.trim() ?? "",
				href: e.getAttribute("href") ?? void 0,
				description: e.dataset.description,
				badge: e.dataset.badge
			})), a = r.length ? r.map((e) => ({
				heading: e.dataset.heading,
				links: i(e)
			})) : [{ links: i(e) }];
			t.push({
				id: n,
				label: e.dataset.label ?? n,
				sections: a,
				columns: e.dataset.columns ? Number(e.dataset.columns) : void 0,
				trigger: e.dataset.trigger || void 0
			});
		}
		let n = JSON.stringify(t) === JSON.stringify(e.markup);
		e.markup = t, n || (e.visibleCount = -1, this.requestUpdate());
	}
	get model() {
		let e = B(this), t = k(e.items.length ? e.items : e.markup, this.userRoles);
		return this.orderBy === "frequent" && (t = P(t, e.usage.counts)), t;
	}
	textFor(e) {
		return T(e, this.language);
	}
	panelOf(e) {
		let t = B(this);
		return {
			...e,
			...t.loaded.get(e.id)
		};
	}
	hasPanel(e) {
		return !!(e.sections?.length || e.tabs?.length || e.load || e.featured || e.footer?.length);
	}
	clockNow() {
		return this.now ? this.now() : this.clock ? this.clock() : Date.now();
	}
	isCurrent(e) {
		return !e || !this.currentHref ? !1 : this.matchMode === "prefix" && e !== "/" ? this.currentHref.startsWith(e) : this.currentHref === e;
	}
	linksOf(e) {
		let t = this.panelOf(e), n = [...t.sections ?? [], ...t.tabs?.flatMap((e) => e.sections) ?? []], r = (e) => e.flatMap((e) => [e, ...e.children ? r(e.children) : []]);
		return r([...n.flatMap((e) => e.links), ...t.footer ?? []]);
	}
	inTrail(e) {
		return this.isCurrent(e.href) || this.linksOf(e).some((e) => this.isCurrent(e.href));
	}
	getTrail() {
		for (let e of this.model) {
			if (this.isCurrent(e.href)) return [this.textFor(e.label)];
			let t = this.linksOf(e).find((e) => this.isCurrent(e.href));
			if (t) return [this.textFor(e.label), this.textFor(t.label)];
		}
		return [];
	}
	getState() {
		let e = B(this), t = this.model, n = e.visibleCount < 0 ? t.length : e.visibleCount;
		return {
			open: e.opened,
			tab: e.tabs.get(e.opened) ?? "",
			pinned: [...e.pins],
			collapsed: e.collapsedNow,
			mobileOpen: e.mobileOpen,
			drill: e.drill,
			visible: t.slice(0, n).map((e) => e.id),
			overflow: t.slice(n).map((e) => e.id),
			version: e.version
		};
	}
	get value() {
		return B(this).opened;
	}
}, K = class extends G {
	open(e, t = "api") {
		let n = B(this), r = this.model.find((t) => t.id === e);
		if (!r || !n.hasPanel(r)) return !1;
		if (n.opened === e) return !0;
		if (!this.send("before-open", {
			id: e,
			cause: t
		}, !0)) return !1;
		for (let e of z) e !== this && e.closePanel("other");
		clearTimeout(n.timer), n.opened = e, n.sub = "", this.remember(e);
		let i = this.tabLabel(r);
		return i && !n.tabs.has(e) && n.tabs.set(e, i), r.load && !n.loaded.has(e) && this.fetchPanel(r), this.send("menu-open", {
			id: e,
			cause: t
		}), this.speak(this.text("megaOpened", {
			name: n.textFor(r.label),
			count: n.linksOf(r).length
		}), "verbose"), this.requestUpdate(), !0;
	}
	tabLabel(e) {
		return e.tabs?.[0]?.id ?? "";
	}
	async fetchPanel(e) {
		let t = B(this);
		t.loadState.set(e.id, "loading"), this.requestUpdate();
		try {
			let n = await e.load();
			t.loaded.set(e.id, n), t.loadState.delete(e.id), n.tabs?.[0] && !t.tabs.has(e.id) && t.tabs.set(e.id, n.tabs[0].id);
		} catch {
			t.loadState.set(e.id, "error");
		}
		this.requestUpdate();
	}
	closePanel(e = "api") {
		let t = B(this);
		clearTimeout(t.timer);
		let n = t.opened;
		!n || t.pins.has(n) && e !== "api" && e !== "escape" || (t.opened = "", t.sub = "", t.card = null, this.send("menu-close", {
			id: n,
			cause: e
		}), e === "escape" && this.focusReturn && t.lastTrigger?.focus(), this.requestUpdate());
	}
	closeAll() {
		let e = B(this);
		e.pins.clear(), this.closePanel("api"), e.mobileOpen = !1, e.drill = "", this.requestUpdate();
	}
	toggle(e, t = "api") {
		B(this).opened === e ? this.closePanel(t === "api" ? "api" : t) : this.open(e, t);
	}
	pin(e) {
		B(this).pins.add(e), this.open(e), this.requestUpdate();
	}
	unpin(e) {
		B(this).pins.delete(e), this.requestUpdate();
	}
	setItems(e, t = B(this).version + 1) {
		let n = B(this), r = this.model.length;
		n.items = e, n.version = t, this.send("menu-update", {
			version: t,
			before: r,
			after: e.length
		}), this.speak(this.text("megaUpdated"), "minimal");
	}
	setSearch(e) {
		let t = B(this);
		return t.query = e, this.send("search", { query: e }), this.requestUpdate(), M(this.model, e, this.language).map((e) => e.link);
	}
	updateBadge(e, t) {
		let n = B(this), r = n.items.find((t) => t.id === e);
		r && (n.items = n.items.map((n) => n.id === e ? {
			...n,
			badge: t
		} : n), this.speak(this.text("megaBadge", {
			name: n.textFor(r.label),
			badge: String(t ?? 0)
		})));
	}
	recentLinks(e = 5) {
		return B(this).usage.recent.slice(0, e);
	}
}, q = class extends K {
	onOutside = (e) => {
		let t = B(this);
		(t.opened || t.mobileOpen) && (e.composedPath().includes(this) || (this.closePanel("outside"), t.mobileOpen && this.mobileMode === "drawer" && (t.mobileOpen = !1, this.requestUpdate())));
	};
	onScroll = () => {
		let e = B(this), t = globalThis.scrollY ?? 0;
		e.closeOnScroll && e.opened && this.closePanel("scroll"), this.sticky === "hide-on-scroll" && (t > e.lastScroll + 8 && t > 40 && !e.opened ? this.setAttribute("data-hidden", "") : (t < e.lastScroll - 8 || t <= 40) && this.removeAttribute("data-hidden")), e.lastScroll = t;
	};
	onRoute = () => {
		let e = B(this);
		this.closePanel("route"), e.mobileOpen = !1, this.requestUpdate();
	};
	onFocusOut = (e) => {
		let t = B(this), n = e.relatedTarget;
		n && this.contains(n) || n && this.shadowRoot?.contains(n) || t.opened && !t.pins.has(t.opened) && n && this.closePanel("blur");
	};
	onMove = (e) => {
		let t = B(this);
		t.lastPointer = {
			x: e.clientX,
			y: e.clientY
		};
	};
	effectiveTrigger(e) {
		let t = B(this);
		return e.trigger ?? t.trigger;
	}
	enter(e, t) {
		let n = B(this);
		n.collapsedNow || t.pointerType === "touch" || n.hasPanel(e) && this.effectiveTrigger(e) !== "click" && (clearTimeout(n.timer), n.leavePoint = null, n.timer = setTimeout(() => this.open(e.id, "hover"), n.openDelay));
	}
	leave(e, t) {
		let n = B(this);
		if (n.collapsedNow || e.pointerType === "touch" || !n.opened) return;
		let r = this.model.find((e) => e.id === n.opened);
		if (!r || this.effectiveTrigger(r) === "click") {
			clearTimeout(n.timer);
			return;
		}
		clearTimeout(n.timer), n.leavePoint = {
			x: e.clientX,
			y: e.clientY
		};
		let i = (e) => {
			let r = this.renderRoot.querySelector(".panel");
			if (n.safeTriangle && r && n.leavePoint && e < 6 && t === "item") {
				let t = r.getBoundingClientRect(), a = j(n.lastPointer, n.leavePoint, {
					x: t.left,
					y: t.top
				}, {
					x: t.right,
					y: t.top
				}), o = n.lastPointer.x >= t.left && n.lastPointer.x <= t.right && n.lastPointer.y >= t.top && n.lastPointer.y <= t.bottom;
				if (a || o) {
					n.timer = setTimeout(() => i(e + 1), n.closeDelay);
					return;
				}
			}
			this.closePanel("hover");
		};
		n.timer = setTimeout(() => i(0), n.closeDelay);
	}
	activate(e, t) {
		let n = B(this);
		n.lastTrigger = t.currentTarget;
		let r = this.model.indexOf(e);
		r >= 0 && (n.active = r), n.collapsedNow || (this.effectiveTrigger(e) !== "hover" || n.opened !== e.id) && this.toggle(e.id, "click");
	}
	onLink(e, t, n) {
		let r = B(this), i = e.href ?? "", a = e.id ?? r.textFor(e.label);
		this.send("navigate", {
			id: a,
			href: i,
			item: t.id
		}, !0) || n.preventDefault(), this.send("link-click", {
			id: a,
			href: i,
			label: r.textFor(e.label),
			item: t.id
		}), this.trackUsage && (r.usage = {
			counts: {
				...r.usage.counts,
				[t.id]: (r.usage.counts[t.id] ?? 0) + 1
			},
			recent: [{
				id: a,
				label: r.textFor(e.label),
				href: i
			}, ...r.usage.recent.filter((e) => e.id !== a)].slice(0, 8)
		}, this.store(r.usage, ":usage")), this.count("link"), r.pins.has(t.id) || (this.closePanel("route"), this.mobileMode === "drawer" && (r.mobileOpen = !1));
	}
}, J = class extends q {
	bar() {
		return Array.from(this.renderRoot.querySelectorAll(".items > li > .item"));
	}
	panelLinks() {
		return Array.from(this.renderRoot.querySelectorAll(".panel .link:not([aria-disabled=\"true\"]), .panel .tab"));
	}
	onKey = (e) => {
		let t = e.composedPath()[0];
		e.key === "Escape" ? this.handleEscapeKey(e) : t instanceof HTMLInputElement || (t.closest?.(".panel") == null ? t.closest?.(".drawer") ?? this.handleBarKey(e, t) : this.handlePanelKey(e, t));
	};
	closeSubmenu() {
		let e = B(this), t = e.sub;
		e.sub = "", this.requestUpdate(), this.updateComplete.then(() => this.renderRoot.querySelector(`[data-sub="${t}"]`)?.focus());
	}
	handleEscapeKey(e) {
		let t = B(this);
		t.sub ? (e.preventDefault(), this.closeSubmenu()) : t.opened ? (e.preventDefault(), this.closePanel("escape")) : t.mobileOpen && (t.mobileOpen = !1, t.drill = "", this.requestUpdate(), this.renderRoot.querySelector(".burger")?.focus());
	}
	handlePanelKey(e, t) {
		let n = this.panelLinks(), r = n.indexOf(t), i = e.key;
		i === "ArrowDown" || i === "ArrowUp" ? (e.preventDefault(), n[(r + (i === "ArrowDown" ? 1 : -1) + n.length) % n.length]?.focus()) : i === "ArrowRight" || i === "ArrowLeft" ? this.handlePanelSideKey(e, t, n) : i === "Home" || i === "End" ? (e.preventDefault(), (i === "Home" ? n[0] : n[n.length - 1])?.focus()) : i.length === 1 && !e.ctrlKey && !e.metaKey && this.typeahead(i, n);
	}
	handlePanelSideKey(e, t, n) {
		let r = B(this), i = e.key === "ArrowRight" != (this.direction === "rtl"), a = t.dataset.sub;
		i && a ? (e.preventDefault(), r.sub = a, this.requestUpdate(), this.updateComplete.then(() => this.renderRoot.querySelector(".sub .link")?.focus())) : !i && r.sub ? (e.preventDefault(), this.closeSubmenu()) : this.panelNeighbour(t, n, i) && e.preventDefault();
	}
	handleBarKey(e, t) {
		let n = B(this), r = this.bar(), i = r.indexOf(t);
		if (i < 0) return;
		let a = this.orientation === "vertical", o = this.direction === "rtl", s = a ? "ArrowDown" : o ? "ArrowLeft" : "ArrowRight", c = a ? "ArrowUp" : o ? "ArrowRight" : "ArrowLeft", l = this.model;
		if (e.key === s || e.key === c) {
			e.preventDefault();
			let t = r[(i + (e.key === s ? 1 : -1) + r.length) % r.length];
			if (this.focusItem(t, r), n.pattern === "menu" && n.opened) {
				let e = t.dataset.id;
				e && l.find((t) => t.id === e && n.hasPanel(t)) && this.open(e, "keyboard");
			}
		} else e.key === "Home" || e.key === "End" ? (e.preventDefault(), this.focusItem(e.key === "Home" ? r[0] : r[r.length - 1], r)) : e.key === "ArrowDown" && !a && t.dataset.id ? this.openBarPanel(e, t, l) : e.key.length === 1 && !e.ctrlKey && !e.metaKey && this.typeahead(e.key, r);
	}
	openBarPanel(e, t, n) {
		let r = B(this), i = (r.visibleCount < 0 ? n : n.slice(0, r.visibleCount)).find((e) => e.id === t.dataset.id) ?? n.find((e) => e.id === t.dataset.id);
		i && r.hasPanel(i) && (e.preventDefault(), r.lastTrigger = t, this.open(i.id, "keyboard"), this.updateComplete.then(() => this.panelLinks()[0]?.focus()));
	}
	panelNeighbour(e, t, n) {
		let r = e.getBoundingClientRect(), i, a = 1e400;
		for (let o of t) {
			if (o === e) continue;
			let t = o.getBoundingClientRect(), s = t.left + t.width / 2 - (r.left + r.width / 2), c = n ? s : -s;
			if (c <= 4) continue;
			let l = c + Math.abs(t.top - r.top) * 3;
			l < a && (a = l, i = o);
		}
		return i?.focus(), !!i;
	}
	focusItem(e, t) {
		let n = B(this);
		if (this.roving) for (let n of t) n.tabIndex = n === e ? 0 : -1;
		n.active = t.indexOf(e), e.focus();
	}
	typeahead(e, t) {
		let n = B(this), r = Date.now();
		n.typed = r - n.typedAt > 600 ? e : n.typed + e, n.typedAt = r;
		let i = N(t.map((e) => e.textContent?.trim() ?? ""), n.typed, Math.max(0, t.indexOf(this.shadowRoot?.activeElement)) - +(n.typed.length > 1));
		i >= 0 && t[i]?.focus();
	}
}, ie = class extends J {
	asText() {
		let e = B(this);
		return this.model.map((t) => `${e.textFor(t.label)}: ${e.linksOf(t).map((t) => e.textFor(t.label)).join(", ")}`);
	}
	get defaultKeys() {
		return {
			"Arrow Left / Right": this.text("megaKeyBar"),
			"Arrow Down": this.text("megaKeyOpen"),
			"Arrow keys in a panel": this.text("megaKeyPanel"),
			Letters: this.text("megaKeyType"),
			Escape: this.text("megaKeyClose")
		};
	}
	badge(e) {
		return e === void 0 || e === "" ? n : t`<span class="badge" part="badge">${e}</span>`;
	}
	linkEl(e, t, n) {
		let r = B(this).textFor(e.label), i = e.id ?? r, a = /^https?:\/\//.test(e.href ?? "") && !(e.href ?? "").startsWith(globalThis.location?.origin ?? "\0"), o = this.renderLinkBody(e, r, a);
		return e.children?.length ? this.renderFlyout(e, t, n, i, o) : this.renderAnchor(e, t, n, i, a, o);
	}
	renderLinkBody(e, r, i) {
		return t`${e.icon ? t`<span aria-hidden="true">${e.icon}</span>` : n}<span>${this.isolate(r)}${e.description ? t`<small>${e.description}</small>` : n}</span>${this.badge(e.badge)}${i ? t`<span aria-hidden="true">↗</span><span class="sr-only">${this.text("megaExternal")}</span>` : n}`;
	}
	getLinkPreview(e) {
		if (!e.preview) return null;
		let t = B(this);
		return {
			onenter: (n) => {
				let r = n.currentTarget.getBoundingClientRect(), i = this.getBoundingClientRect();
				t.card = {
					text: e.preview,
					x: r.left - i.left,
					y: r.bottom - i.top + 4
				}, this.requestUpdate();
			},
			onleave: () => {
				t.card = null, this.requestUpdate();
			}
		};
	}
	renderFlyout(e, r, i, a, o) {
		let s = B(this);
		return t`<li class="flyout" role=${i ? "none" : n}>
      <button
        type="button"
        class="link"
        part="link"
        role=${i ? "menuitem" : n}
        data-sub=${a}
        aria-expanded=${s.sub === a ? "true" : "false"}
        aria-haspopup="true"
        @click=${() => {
			s.sub = s.sub === a ? "" : a, this.requestUpdate();
		}}
      >
        ${o}<span aria-hidden="true">▸</span>
      </button>
      ${s.sub === a ? t`<ul
              class="sub"
              data-flyout
              role=${i ? "menu" : n}
            >
              ${e.children.map((e) => this.linkEl(e, r, i))}
            </ul>` : n}
    </li>`;
	}
	renderAnchor(e, r, i, a, o, s) {
		let c = B(this), l = this.getLinkPreview(e);
		return t`<li role=${i ? "none" : n}>
      <a
        class="link"
        part="link"
        role=${i ? "menuitem" : n}
        href=${e.href ?? "#"}
        target=${e.target ?? (o ? "_blank" : n)}
        rel=${o || e.target === "_blank" ? "noopener noreferrer" : n}
        aria-current=${c.isCurrent(e.href) ? "page" : n}
        aria-disabled=${e.disabled ? "true" : n}
        data-link=${a}
        @click=${(t) => c.onLink(e, r, t)}
        @pointerenter=${l?.onenter ?? n}
        @focus=${l?.onenter ?? n}
        @pointerleave=${l?.onleave ?? n}
        @blur=${l?.onleave ?? n}
        >${s}</a
      >
    </li>`;
	}
}, Y = class extends ie {
	sectionEl(e, r, i) {
		let a = B(this), o = a.textFor(e.heading);
		return t`<section
      role=${i ? "group" : n}
      aria-label=${o || n}
    >
      ${o ? t`<h3>${this.isolate(o)}</h3>` : n}
      <ul role=${i ? "menu" : n}>
        ${e.links.map((e) => a.linkEl(e, r, i))}
      </ul>
    </section>`;
	}
	featuredEl(e, r) {
		let i = B(this);
		return !e || !A(i.clockNow(), e.from, e.until) ? n : t`<aside class="featured" part="featured">
      ${e.image ? t`<img src=${e.image} alt="" loading="lazy" />` : n}
      <strong>${this.isolate(e.title)}</strong>
      ${e.text ? t`<p>${e.text}</p>` : n}
      ${e.href ? t`<a class="link" part="link" href=${e.href} @click=${(t) => i.onLink({
			id: e.title,
			label: e.title,
			href: e.href
		}, r, t)}>${e.cta ?? this.text("megaMore")}</a>` : n}
    </aside>`;
	}
	panelBody(e) {
		let r = B(this), i = r.pattern === "menu", a = r.panelOf(e), o = r.loadState.get(e.id);
		if (o === "loading") return t`<p role="status">${this.text("kitLoading")}</p>`;
		if (o === "error") return this.renderPanelError(e);
		let s = e.columns ?? this.columns, { content: c, featured: l } = a.tabs?.length ? this.renderPanelTabs(e, a, s, i) : {
			content: this.renderPanelSections(e, a, s, i),
			featured: a.featured
		}, u = this.featuredEl(l, e);
		return t`<div class="layout" ?data-featured=${u !== n}>
        ${c}${u}
      </div>
      ${a.footer?.length ? t`<ul
              class="footer"
              part="footer"
              role=${i ? "menu" : n}
            >
              ${a.footer.map((t) => r.linkEl(t, e, i))}
            </ul>` : n}
      <slot name="panel-${e.id}"></slot>`;
	}
	renderPanelError(e) {
		let n = B(this);
		return t`<p role="alert">
      ${this.text("kitFailed")}
      <button
        type="button"
        class="link"
        @click=${() => void n.fetchPanel(e)}
      >
        ${this.text("kitRetry")}
      </button>
    </p>`;
	}
	filterPanelSections(e) {
		let t = B(this), n = t.query.trim().toLowerCase();
		return (e ?? []).map((e) => ({
			...e,
			links: n ? e.links.filter((e) => `${t.textFor(e.label)} ${e.description ?? ""}`.toLowerCase().includes(n)) : e.links
		})).filter((e) => e.links.length);
	}
	renderPanelTabs(e, n, r, i) {
		let a = B(this), o = n.tabs, s = a.tabs.get(e.id) ?? o[0].id, c = o.find((e) => e.id === s) ?? o[0];
		return {
			content: t`<div class="tabs">
      <div class="tablist" role="tablist" aria-orientation="vertical">
        ${o.map((n) => t`<button
              type="button"
              class="tab"
              role="tab"
              aria-selected=${n.id === c.id ? "true" : "false"}
              aria-controls="tp-${e.id}"
              @click=${() => {
				a.tabs.set(e.id, n.id), this.requestUpdate();
			}}
            >
              ${a.textFor(n.label)}
            </button>`)}
      </div>
      <div
        id="tp-${e.id}"
        role="tabpanel"
        class="body"
        style="--_cols:${r}"
      >
        ${this.filterPanelSections(c.sections).map((t) => this.sectionEl(t, e, i))}
      </div>
    </div>`,
			featured: c.featured ?? n.featured
		};
	}
	renderPanelSections(e, n, r, i) {
		let a = B(this), o = this.filterPanelSections(n.sections);
		return o.length ? t`<div class="body" style="--_cols:${r}">
        ${o.map((t) => this.sectionEl(t, e, i))}
      </div>` : t`<p part="empty">
      ${a.query.trim() ? this.text("megaNoResults") : this.text("kitEmpty")}
    </p>`;
	}
	itemEl(e, r) {
		let i = B(this), a = i.textFor(e.label), o = i.hasPanel(e), s = i.pattern === "menu", c = i.opened === e.id, l = this.roving ? r === i.active ? 0 : -1 : 0, u = i.inTrail(e), d = t`${this.isolate(a)}${i.badge(e.badge)}${o ? t`<span aria-hidden="true">▾</span>` : n}`;
		return t`<li role=${s ? "none" : n} data-item=${e.id}>
      ${o ? t`<button
              type="button"
              class="item"
              part="item"
              data-id=${e.id}
              role=${s ? "menuitem" : n}
              aria-haspopup=${s ? "true" : n}
              aria-expanded=${c ? "true" : "false"}
              aria-controls=${c ? `panel-${e.id}` : n}
              ?data-trail=${u}
              tabindex=${l}
              @click=${(t) => i.activate(e, t)}
              @pointerenter=${(t) => i.enter(e, t)}
              @pointerleave=${(e) => i.leave(e, "item")}
              @focus=${() => {
			i.openOnFocus && !i.collapsedNow && this.open(e.id, "focus");
		}}
            >
              ${d}
            </button>` : t`<a
              class="item"
              part="item"
              data-id=${e.id}
              role=${s ? "menuitem" : n}
              href=${e.href ?? "#"}
              aria-current=${i.isCurrent(e.href) ? "page" : n}
              ?data-trail=${u}
              tabindex=${l}
              @click=${(t) => i.onLink({
			id: e.id,
			label: e.label,
			href: e.href
		}, e, t)}
              >${d}</a
            >`}
    </li>`;
	}
}, ae = class extends Y {
	mobile(e) {
		return this.renderFeature("mobile", e);
	}
	plainList(e, r) {
		let i = B(this), a = (e) => t`<ul>
      ${e.map((e) => t`<li>
            <a href=${e.href ?? "#"}>${i.textFor(e.label)}</a>${e.children?.length ? a(e.children) : n}
          </li>`)}
    </ul>`;
		return t`<nav
      class=${r}
      part="plain"
      aria-label=${this.label || this.text("megaLabel")}
    >
      <ul>
        ${e.map((e) => t`<li>
            ${e.href ? t`<a href=${e.href}>${i.textFor(e.label)}</a>` : t`<span>${i.textFor(e.label)}</span>`}
            ${i.linksOf(e).length ? a(i.linksOf(e)) : n}
          </li>`)}
      </ul>
    </nav>`;
	}
	bottomBar(e) {
		return this.renderFeature("bottom", e);
	}
	swipe(e) {
		let t = B(this);
		if (this.mobileMode !== "drawer" || e.pointerType === "mouse") return;
		let n = e.clientX, r = (e) => {
			this.ownerDocument.removeEventListener("pointerup", r);
			let i = e.clientX - n;
			(this.direction === "rtl" ? i : -i) > 60 && (t.mobileOpen = !1, this.requestUpdate());
		};
		this.ownerDocument.addEventListener("pointerup", r);
	}
	searchBox() {
		let e = B(this);
		return t`<input
      class="search"
      part="search"
      type="search"
      role="searchbox"
      aria-label=${this.text("megaSearch")}
      placeholder=${this.text("megaSearch")}
      .value=${e.query}
      @input=${(e) => {
			this.setSearch(e.target.value);
		}}
    />`;
	}
}, oe = class extends ae {
	renderNavigation(e) {
		let r = B(this), i = r.visibleCount < 0 || this.overflow !== "more", a = i ? e : e.slice(0, r.visibleCount), o = i ? [] : e.slice(r.visibleCount), s = r.opened ? e.find((e) => e.id === r.opened) : void 0, c = this.error || this.loading || !e.length ? this.renderStatus(!e.length) : null, l = o.length ? this.buildMoreItem(o) : null, u = r.opened === "__more" ? l : s;
		return t`<nav aria-label=${this.label || this.text("megaLabel")}>
        ${this.skipTarget ? t`<a class="skip" href=${this.skipTarget}>${this.text("megaSkip")}</a>` : n}
        ${this.renderBar(a, l)}
        ${this.showTrail ? t`<div class="trail" part="trail" aria-label=${this.text("megaTrail")}>${this.getTrail().join(" › ")}</div>` : n}
        ${this.showRecent && r.usage.recent.length ? t`<div class="recent" part="recent"><strong>${this.text("megaRecent")}</strong>${r.usage.recent.slice(0, 5).map((e) => t`<a href=${e.href}>${e.label}</a>`)}</div>` : n}
        ${c ?? n}
        ${this.renderSearchResults(e, s)}
        ${this.renderOpenPanel(u)}
        ${this.renderMobileLayer(e)}
        ${r.card ? t`<div class="card" role="tooltip" part="card" style="inset-inline-start:${r.card.x}px;inset-block-start:${r.card.y}px">${r.card.text}</div>` : n}
      </nav>
      ${this.printLayout ? r.plainList(e, "plain print-only") : n}
      ${this.renderExtras()}`;
	}
	buildMoreItem(e) {
		return {
			id: "__more",
			label: this.text("megaMore"),
			sections: [{ links: e.map((e) => ({
				id: e.id,
				label: e.label,
				href: e.href ?? "#",
				children: e.sections?.length ? e.sections.flatMap((e) => e.links) : void 0
			})) }],
			columns: 1
		};
	}
	renderBar(e, r) {
		let i = B(this);
		return t`<div
      class="bar"
      part="bar"
      data-orientation=${this.orientation}
      data-style=${this.barStyle}
    >
      <slot name="start"></slot>
      ${this.renderBarItems(e, r)}
      ${this.searchable && !i.collapsedNow ? i.searchBox() : n}
      <slot name="end"></slot>
      <slot></slot>
    </div>`;
	}
	renderBarItems(e, r) {
		let i = B(this), a = i.pattern === "menu";
		return i.collapsedNow && this.mobileMode === "bottom" ? n : i.collapsedNow ? t`<button
        type="button"
        class="burger"
        aria-expanded=${i.mobileOpen ? "true" : "false"}
        aria-controls="mobile-menu"
        @click=${() => {
			i.mobileOpen = !i.mobileOpen, i.drill = "", this.requestUpdate();
		}}
      >
        ☰ <span>${this.text("megaMenuButton")}</span>
      </button>` : t`<ul
      class="items"
      role=${a ? "menubar" : n}
      aria-label=${a ? this.label || this.text("megaLabel") : n}
    >
      ${e.map((e, t) => i.itemEl(e, t))}
      ${r ? this.renderMoreButton() : n}
    </ul>`;
	}
	renderMoreButton() {
		let e = B(this), r = e.pattern === "menu";
		return t`<li data-more role=${r ? "none" : n}>
      <button
        type="button"
        class="item"
        part="item"
        data-id="__more"
        aria-expanded=${e.opened === "__more" ? "true" : "false"}
        @click=${() => this.toggle("__more", "click")}
      >
        ${this.text("megaMore")}
        <span aria-hidden="true">▾</span>
      </button>
    </li>`;
	}
	renderSearchResults(e, r) {
		let i = B(this), a = i.query && !i.collapsedNow ? M(e, i.query, this.language) : [];
		return a.length && i.query ? t`<div
        class="panel"
        part="panel"
        role="region"
        aria-label=${this.text("megaSearch")}
        data-animation="none"
      >
        <ul>
          ${a.map((t) => i.linkEl(t.link, e.find((e) => e.id === t.item), !1))}
        </ul>
      </div>` : i.query && !i.collapsedNow && !r ? t`<div class="panel" part="panel" role="status">
        ${this.text("megaNoResults")}
      </div>` : n;
	}
	renderOpenPanel(e) {
		let r = B(this);
		if (!e || r.collapsedNow) return n;
		let i = r.pattern === "menu";
		return t`${r.backdrop ? t`<div class="backdrop" part="backdrop" @click=${() => this.closePanel("outside")}></div>` : n}
      <div
        class="panel"
        part="panel"
        id="panel-${e.id}"
        role=${i ? "menu" : "region"}
        aria-label=${r.textFor(e.label)}
        data-width=${e.width ?? this.width}
        data-animation=${r.animation}
        @pointerenter=${() => clearTimeout(r.timer)}
        @pointerleave=${(e) => r.leave(e, "panel")}
      >
        ${r.panelBody(e)}
      </div>`;
	}
	renderMobileLayer(e) {
		let r = B(this);
		return r.collapsedNow && this.mobileMode === "bottom" ? r.bottomBar(e) : !r.collapsedNow || !r.mobileOpen ? n : t`${this.mobileMode === "drawer" ? t`<div
            class="backdrop"
            part="backdrop"
            @click=${() => {
			r.mobileOpen = !1, this.requestUpdate();
		}}
          ></div>` : n}${r.mobile(e)}`;
	}
};
// packages/components/dist/components/mega-menu/war-mega-menu.js
o("mega-menu", "en", c);
var X = class extends oe {
	static features = g({
		bottom: {
			props: { mobileMode: "accordion" },
			load: () => import("./warui-bottom.mjs")
		},
		mobile: {
			props: { mobileMode: "accordion" },
			load: () => import("./warui-mobile.mjs")
		}
	});
	static suffix = "mega-menu";
	static styles = [w.styles, R];
	static properties = {
		...w.properties,
		items: { attribute: !1 },
		version: { type: Number },
		pattern: {},
		trigger: {},
		openDelay: {
			type: Number,
			attribute: "open-delay"
		},
		closeDelay: {
			type: Number,
			attribute: "close-delay"
		},
		safeTriangle: {
			type: Boolean,
			attribute: "safe-triangle"
		},
		openOnFocus: {
			type: Boolean,
			attribute: "open-on-focus"
		},
		closeOnScroll: {
			type: Boolean,
			attribute: "close-on-scroll"
		},
		animation: {},
		backdrop: { type: Boolean }
	};
	constructor() {
		super(), this.items = [], this.version = 1, this.pattern = "disclosure", this.trigger = "click", this.openDelay = 120, this.closeDelay = 200, this.safeTriangle = !0, this.openOnFocus = !1, this.closeOnScroll = !1, this.animation = "fade", this.backdrop = !1;
	}
	connectedCallback() {
		let e = B(this);
		super.connectedCallback(), z.add(this), e.usage = this.load(e.usage, ":usage"), this.addEventListener("keydown", e.onKey), this.addEventListener("focusout", e.onFocusOut), this.addEventListener("pointermove", e.onMove), this.ownerDocument.addEventListener("pointerdown", e.onOutside, !0), globalThis.addEventListener?.("scroll", e.onScroll, { passive: !0 });
		for (let t of [
			"popstate",
			"hashchange",
			"war-route-change"
		]) globalThis.addEventListener?.(t, e.onRoute);
		typeof ResizeObserver < "u" && (e.observer = new ResizeObserver(() => e.measure()), e.observer.observe(this)), typeof MutationObserver < "u" && (e.mutations = new MutationObserver(() => e.readMarkup()), e.mutations.observe(this, {
			childList: !0,
			subtree: !0,
			characterData: !0,
			attributes: !0
		})), e.readMarkup(), e.measure();
	}
	disconnectedCallback() {
		let e = B(this);
		super.disconnectedCallback(), z.delete(this), this.removeEventListener("keydown", e.onKey), this.removeEventListener("focusout", e.onFocusOut), this.removeEventListener("pointermove", e.onMove), this.ownerDocument.removeEventListener("pointerdown", e.onOutside, !0), globalThis.removeEventListener?.("scroll", e.onScroll);
		for (let t of [
			"popstate",
			"hashchange",
			"war-route-change"
		]) globalThis.removeEventListener?.(t, e.onRoute);
		e.observer?.disconnect(), e.mutations?.disconnect(), clearTimeout(e.timer);
	}
	willUpdate(e) {
		let t = B(this);
		super.willUpdate(e), (e?.has("items") || e?.has("overflow")) && (t.visibleCount = -1);
	}
	updated(e) {
		let t = B(this);
		super.updated(e), this.toggleAttribute("data-sticky", this.sticky !== "none"), e.has("collapseBelow") && this.hasUpdated && t.measure(), t.fit(), e.has("sticky") && this.sticky !== "hide-on-scroll" && this.removeAttribute("data-hidden");
	}
	render() {
		let e = B(this), n = this.model;
		return this.fallback ? this.kit(t`${e.plainList(n, "plain")}${this.renderExtras()}`) : this.kit(e.renderNavigation(n));
	}
};
e("mega-menu", X);
// packages/components/dist/components/mega-menu/mega-menu-extras.js
function se(e, t) {
	let n = Math.max(1, Math.floor(t));
	return e.length > n ? {
		main: e.slice(0, n - 1),
		more: e.slice(n - 1)
	} : {
		main: [...e],
		more: []
	};
}
function ce(e, t) {
	let n = (t) => Math.max(e, Number.isFinite(t) ? t : 0);
	return {
		top: n(t.top),
		right: n(t.right),
		bottom: n(t.bottom),
		left: n(t.left)
	};
}
var le = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;"
};
function Z(e) {
	return e.replace(/[&<>"]/g, (e) => le[e]);
}
function Q(e, t) {
	return e.length ? `<ul>${e.map((e) => `<li><a href="${Z(e.href ?? "#")}">${Z(T(e.label, t))}</a>${Q(e.children ?? [], t)}</li>`).join("")}</ul>` : "";
}
function $(e, t = "en") {
	return `<nav class="plain"><ul>${e.map((e) => {
		let n = Z(T(e.label, t));
		return `<li>${e.href ? `<a href="${Z(e.href)}">${n}</a>` : `<span>${n}</span>`}${Q([...[...e.sections ?? [], ...(e.tabs ?? []).flatMap((e) => e.sections)].flatMap((e) => e.links), ...e.footer ?? []], t)}</li>`;
	}).join("")}</ul></nav>`;
}
function ue(e) {
	return e.map((e) => `${e.id}:${e.href ?? ""}:${e.sections?.length ?? 0}`).join("|");
}
function de(e, t, n = "en") {
	return e === $(t, n);
}
var fe = {
	react: {
		valueProp: "value",
		changeEvent: "onChange",
		snippet: "<WarMegaMenu items={items} value={open} onChange={(e) => setOpen(e.detail.value)} />"
	},
	angular: {
		valueProp: "[value]",
		changeEvent: "(valueChange)",
		snippet: "<war-mega-menu [items]=\"items\" [value]=\"open\" (valueChange)=\"open = $event\" />"
	},
	vue: {
		valueProp: "v-model",
		changeEvent: "@change",
		snippet: "<WarMegaMenu :items=\"items\" v-model=\"open\" @change=\"onChange\" />"
	},
	blazor: {
		valueProp: "@bind-Value",
		changeEvent: "OnChange",
		snippet: "<WarMegaMenu Items=\"items\" @bind-Value=\"open\" OnChange=\"HandleChange\" />"
	}
};
function pe(e) {
	return {
		framework: e,
		...fe[e]
	};
}
function me(e, t) {
	return e.value === t ? "same" : t ? e.open(t) ? "opened" : "rejected" : (e.closePanel("api"), "closed");
}
function he(e) {
	let t = (n) => e.filter((e) => e.parentId === n).map((e) => {
		let n = t(e.id);
		return {
			id: e.id,
			label: e.label,
			href: e.href,
			...n.length ? { children: n } : {}
		};
	});
	return e.filter((e) => !e.parentId).map((e) => {
		let n = t(e.id);
		return {
			id: e.id,
			label: e.label,
			href: e.href,
			...n.length ? { sections: [{ links: n }] } : {}
		};
	});
}
function ge(e) {
	let t = [], n = (e, r) => {
		for (let i of e) {
			let e = i.id ?? `${r}/${T(i.label, "en")}`;
			t.push({
				id: e,
				parentId: r,
				label: T(i.label, "en"),
				href: i.href
			}), n(i.children ?? [], e);
		}
	};
	for (let r of e) t.push({
		id: r.id,
		parentId: null,
		label: T(r.label, "en"),
		href: r.href
	}), n((r.sections ?? []).flatMap((e) => e.links), r.id);
	return t;
}
function _e(t, n) {
	let r = `${t}-mega-menu`, i = n ?? globalThis.customElements;
	return i.get(r) ? r : e("mega-menu", class extends X {}, {
		prefix: t,
		registry: i
	});
}
function ve(e) {
	let t;
	return () => t ??= e();
}
var ye = {
	async setData(e, t) {
		e.setItems(t), await e.updateComplete;
	},
	async interact(e, t, n = "") {
		return t === "open" ? e.open(n) : t === "toggle" ? e.toggle(n) : e.closePanel("api"), await e.updateComplete, e.value;
	},
	state(e) {
		return e.getState();
	}
};
export { w as S, P as _, ue as a, N as b, $ as c, ye as d, ge as f, A as g, j as h, he as i, _e as l, E as m, pe as n, de as o, X as p, se as r, ve as s, me as t, ce as u, M as v, k as x, T as y };
