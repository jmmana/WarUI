import { t as e } from "./warui-registration.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { r } from "./warui-lit.mjs";
import { Cn as i, Dn as a, On as o, Sn as s, ht as c, rt as l } from "./warui-window.mjs";
import { t as u } from "./warui-live-region.mjs";
import { t as d } from "./warui-converters.mjs";
import { n as f } from "./warui-dev-warn.mjs";
import { i as p } from "./warui-formatters.mjs";
import { t as m } from "./warui-pseudo-localize.mjs";
import { r as h, t as g } from "./warui-theme-scope.mjs";
import { t as _ } from "./warui-war-element.mjs";
// packages/components/dist/base/messages.js
var v = /* @__PURE__ */ new Map();
function y(e, t) {
	return Object.hasOwn(e, t) ? e[t] : void 0;
}
function b(e, t) {
	let n = v.get(e);
	return n || v.set(e, n = new Intl.PluralRules(e)), n.select(t);
}
function x(e, t, n, r) {
	if (typeof e == "string") return e.replace(/\{([\w-]+)\}|#/g, (e, i) => i ? String(y(t, i) ?? e) : r === void 0 ? e : p(r, n));
	let i = y(t, e.argument);
	if (e.type === "select") return x(y(e.variants, String(i)) ?? e.variants.other, t, n, r);
	let a = typeof i == "number" ? i : 0;
	return x(y(e.variants, `=${a}`) ?? y(e.variants, b(n, a)) ?? e.variants.other, t, n, a);
}
function S(e, t, n = {}) {
	let r = o(t), a = i(e, r);
	if (a !== void 0) return x(a, n, r);
	let s = i(e, "en");
	return s === void 0 ? e : x(s, n, "en");
}
// packages/components/dist/controllers/locale-controller.js
var C = class {
	host;
	observer;
	request = 0;
	requestedLocale;
	currentLocale = "en";
	currentDirection = "ltr";
	constructor(e) {
		this.host = e, e.addController(this);
	}
	get locale() {
		return this.currentLocale;
	}
	get direction() {
		return this.currentDirection;
	}
	hostConnected() {
		let e = this.host.ownerDocument.defaultView;
		if (e) {
			this.observer = new e.MutationObserver(() => {
				this.refresh(), this.host.requestUpdate();
			});
			let t = {
				attributes: !0,
				attributeFilter: ["lang", "dir"]
			};
			this.observer.observe(this.host, t), this.observer.observe(this.host.ownerDocument.documentElement, t);
		}
		this.refresh();
	}
	hostDisconnected() {
		this.observer?.disconnect(), this.observer = void 0, this.requestedLocale = void 0, this.request++;
	}
	refresh = () => {
		let e = this.host.ownerDocument, t = e.documentElement, n = o(this.host.getAttribute("lang"), t.lang, e.defaultView?.navigator.languages), r = a(n, this.host.getAttribute("dir"), t.dir);
		if ((n !== this.currentLocale || r !== this.currentDirection) && (this.currentLocale = n, this.currentDirection = r, this.host.requestUpdate()), n !== this.requestedLocale) {
			this.requestedLocale = n;
			let e = ++this.request;
			Promise.resolve().then(() => {
				e === this.request && this.host.isConnected && this.host.requestUpdate();
			});
		}
	};
};
function w(e) {
	throw Error(`WarUI: ${e} builds themes at runtime. Import '@warlockcode/warui/features/runtime-theme' once in the host application.`);
}
// packages/components/dist/base/war-kit-element.js
s("kit", "en", c);
var T = /* @__PURE__ */ new Map(), E, D = r`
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
`, O = class extends _ {
	static styles = [
		_.styles,
		g(),
		D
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
	localize = new C(this);
	live = new u(this);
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
		return w("createTheme()").createTheme(e);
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
			observers: +!!E,
			targets: T.size
		};
	}
	connectedCallback() {
		super.connectedCallback();
		let e = this.ownerDocument.defaultView;
		e?.ResizeObserver && (E ??= new e.ResizeObserver((e) => {
			for (let t of e) T.get(t.target)?.(t.contentRect.width);
		}), T.set(this, (e) => {
			e !== this.hostWidth && (this.hostWidth = e, this.requestUpdate());
		}), E.observe(this), this.disposables.add(() => {
			E?.unobserve(this), T.delete(this), T.size || (E?.disconnect(), E = void 0);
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
		if (n === void 0) r = S(e, this.language, t);
		else {
			r = n;
			for (let [e, n] of Object.entries(t)) r = r.split(`{${e}}`).join(String(n));
		}
		return this.pseudoLocale ? m(r, {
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
		return h(this, this.theme, !!e?.matchMedia?.("(prefers-color-scheme: dark)").matches);
	}
	exportTokens(e = ":root") {
		return w("exportTokens()").exportTokens(this.resolvedTheme, e);
	}
	swatches(e) {
		return w("swatches()").colorScale(this.palette || "okabe-ito", e);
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
		return this.brand, this.brand && !this.brandWarned && (this.brandWarned = !0, f(this.localName, "`brand` is ignored until '@warlockcode/warui/features/runtime-theme' is imported.")), this.fontScale && (i += `;--_font-scale:${this.fontScale}`), this.lineHeight && (i += `;line-height:${this.lineHeight}`), this.writingMode !== "horizontal-tb" && (i += `;writing-mode:${this.writingMode}`), t`<div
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
function k(e, t) {
	if (e === void 0) return "";
	if (typeof e == "string") return e;
	let n = t.split("-")[0] ?? t;
	return e[t] ?? e[n] ?? e.en ?? Object.values(e)[0] ?? "";
}
function A(e, t) {
	return !e?.length || e.some((e) => t.includes(e));
}
function j(e, t) {
	return e.filter((e) => A(e.roles, t)).map((e) => e.children ? {
		...e,
		children: j(e.children, t)
	} : e);
}
function M(e, t) {
	return e?.map((e) => ({
		...e,
		links: j(e.links, t)
	})).filter((e) => e.links.length);
}
function N(e, t) {
	return e.filter((e) => A(e.roles, t)).map((e) => ({
		...e,
		sections: M(e.sections, t),
		tabs: e.tabs?.map((e) => ({
			...e,
			sections: M(e.sections, t) ?? []
		})),
		footer: e.footer && j(e.footer, t)
	}));
}
function P(e, t, n) {
	return e >= (t ? Date.parse(t) : -1e400) && e <= (n ? Date.parse(n) : 1e400);
}
function F(e, t, n, r) {
	let i = (e, t, n) => (e.x - n.x) * (t.y - n.y) - (t.x - n.x) * (e.y - n.y), a = i(e, t, n), o = i(e, n, r), s = i(e, r, t);
	return !((a < 0 || o < 0 || s < 0) && (a > 0 || o > 0 || s > 0));
}
function I(e, t, n) {
	let r = t.trim().toLowerCase();
	if (!r) return [];
	let i = [], a = (e, t) => {
		for (let o of t) `${k(o.label, n)} ${o.description ?? ""}`.toLowerCase().includes(r) && i.push({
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
function L(e, t, n) {
	let r = t.toLowerCase();
	for (let t = 1; t <= e.length; t++) {
		let i = (n + t) % e.length;
		if (e[i].toLowerCase().startsWith(r)) return i;
	}
	return -1;
}
function R(e, t) {
	return e.map((e, t) => ({
		item: e,
		index: t
	})).sort((e, n) => (t[n.item.id] ?? 0) - (t[e.item.id] ?? 0) || e.index - n.index).map(({ item: e }) => e);
}
// packages/components/dist/components/mega-menu/mega-menu-styles.js
var z = r`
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
`;
// packages/components/dist/components/mega-menu/war-mega-menu.js
s("mega-menu", "en", l);
var B = /* @__PURE__ */ new Set(), V = class extends O {
	static features = {
		bottom: {
			props: { mobileMode: "accordion" },
			load: () => import("./warui-bottom.mjs")
		},
		mobile: {
			props: { mobileMode: "accordion" },
			load: () => import("./warui-mobile.mjs")
		}
	};
	static suffix = "mega-menu";
	static styles = [O.styles, z];
	static properties = {
		...O.properties,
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
		backdrop: { type: Boolean },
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
		searchable: { type: Boolean },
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
		},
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
	constructor() {
		super(), this.items = [], this.version = 1, this.pattern = "disclosure", this.trigger = "click", this.openDelay = 120, this.closeDelay = 200, this.safeTriangle = !0, this.openOnFocus = !1, this.closeOnScroll = !1, this.animation = "fade", this.backdrop = !1, this.sticky = "none", this.orientation = "horizontal", this.barStyle = "plain", this.variant = "solid", this.width = "contained", this.columns = 3, this.collapseBelow = 0, this.mobileMode = "accordion", this.moreItems = 4, this.fallback = !1, this.printLayout = !1, this.overflow = "none", this.searchable = !1, this.currentHref = "", this.matchMode = "exact", this.userRoles = [], this.orderBy = "source", this.trackUsage = !1, this.showRecent = !1, this.showTrail = !1, this.skipTarget = "", this.roving = !0, this.focusReturn = !0, this.safeAreas = !1, this.now = null;
	}
	connectedCallback() {
		super.connectedCallback(), B.add(this), this.usage = this.load(this.usage, ":usage"), this.addEventListener("keydown", this.onKey), this.addEventListener("focusout", this.onFocusOut), this.addEventListener("pointermove", this.onMove), this.ownerDocument.addEventListener("pointerdown", this.onOutside, !0), globalThis.addEventListener?.("scroll", this.onScroll, { passive: !0 });
		for (let e of [
			"popstate",
			"hashchange",
			"war-route-change"
		]) globalThis.addEventListener?.(e, this.onRoute);
		typeof ResizeObserver < "u" && (this.observer = new ResizeObserver(() => this.measure()), this.observer.observe(this)), typeof MutationObserver < "u" && (this.mutations = new MutationObserver(() => this.readMarkup()), this.mutations.observe(this, {
			childList: !0,
			subtree: !0,
			characterData: !0,
			attributes: !0
		})), this.readMarkup(), this.measure();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), B.delete(this), this.removeEventListener("keydown", this.onKey), this.removeEventListener("focusout", this.onFocusOut), this.removeEventListener("pointermove", this.onMove), this.ownerDocument.removeEventListener("pointerdown", this.onOutside, !0), globalThis.removeEventListener?.("scroll", this.onScroll);
		for (let e of [
			"popstate",
			"hashchange",
			"war-route-change"
		]) globalThis.removeEventListener?.(e, this.onRoute);
		this.observer?.disconnect(), this.mutations?.disconnect(), clearTimeout(this.timer);
	}
	willUpdate(e) {
		super.willUpdate(e), (e?.has("items") || e?.has("overflow")) && (this.visibleCount = -1);
	}
	updated(e) {
		super.updated(e), this.toggleAttribute("data-sticky", this.sticky !== "none"), e.has("collapseBelow") && this.hasUpdated && this.measure(), this.fit(), e.has("sticky") && this.sticky !== "hide-on-scroll" && this.removeAttribute("data-hidden");
	}
	measure() {
		this.hostW = this.getBoundingClientRect().width || this.clientWidth;
		let e = this.collapseBelow > 0 && this.hostW < this.collapseBelow;
		e !== this.collapsedNow && (this.collapsedNow = e, e || (this.mobileOpen = !1, this.drill = ""), this.closePanel("resize")), this.visibleCount = -1, this.requestUpdate();
	}
	fit() {
		if (this.overflow !== "more" || this.collapsedNow || this.orientation === "vertical") return;
		let e = this.renderRoot.querySelector(".items");
		if (!e || this.visibleCount !== -1) return;
		let t = Array.from(e.querySelectorAll(":scope > li[data-item]")), n = e.querySelector(":scope > li[data-more]"), r = e.clientWidth;
		if (!r) return;
		let i = 0, a = t.length, o = (n?.offsetWidth ?? 80) + 8;
		if (t.reduce((e, t) => e + t.offsetWidth + 4, 0) > r) {
			a = 0, i = 0;
			for (let e of t) {
				if (i += e.offsetWidth + 4, i + o > r) break;
				a++;
			}
		}
		this.visibleCount = a, this.requestUpdate();
	}
	readMarkup() {
		let e = [];
		for (let t of Array.from(this.children)) {
			if (!(t instanceof HTMLElement) || t.slot) continue;
			let n = t.dataset.item || t.id || `item-${e.length}`;
			if (t instanceof HTMLAnchorElement && !t.dataset.label) {
				e.push({
					id: n,
					label: t.textContent?.trim() ?? n,
					href: t.getAttribute("href") ?? void 0
				});
				continue;
			}
			let r = Array.from(t.querySelectorAll("[data-heading]")), i = (e) => Array.from(e.querySelectorAll("a")).map((e, t) => ({
				id: e.dataset.id || `${n}-${e.textContent?.trim()}-${t}`,
				label: e.textContent?.trim() ?? "",
				href: e.getAttribute("href") ?? void 0,
				description: e.dataset.description,
				badge: e.dataset.badge
			})), a = r.length ? r.map((e) => ({
				heading: e.dataset.heading,
				links: i(e)
			})) : [{ links: i(t) }];
			e.push({
				id: n,
				label: t.dataset.label ?? n,
				sections: a,
				columns: t.dataset.columns ? Number(t.dataset.columns) : void 0,
				trigger: t.dataset.trigger || void 0
			});
		}
		let t = JSON.stringify(e) === JSON.stringify(this.markup);
		this.markup = e, t || (this.visibleCount = -1, this.requestUpdate());
	}
	get model() {
		let e = N(this.items.length ? this.items : this.markup, this.userRoles);
		return this.orderBy === "frequent" && (e = R(e, this.usage.counts)), e;
	}
	textFor(e) {
		return k(e, this.language);
	}
	panelOf(e) {
		return {
			...e,
			...this.loaded.get(e.id)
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
		let e = this.model, t = this.visibleCount < 0 ? e.length : this.visibleCount;
		return {
			open: this.opened,
			tab: this.tabs.get(this.opened) ?? "",
			pinned: [...this.pins],
			collapsed: this.collapsedNow,
			mobileOpen: this.mobileOpen,
			drill: this.drill,
			visible: e.slice(0, t).map((e) => e.id),
			overflow: e.slice(t).map((e) => e.id),
			version: this.version
		};
	}
	get value() {
		return this.opened;
	}
	open(e, t = "api") {
		let n = this.model.find((t) => t.id === e);
		if (!n || !this.hasPanel(n)) return !1;
		if (this.opened === e) return !0;
		if (!this.send("before-open", {
			id: e,
			cause: t
		}, !0)) return !1;
		for (let e of B) e !== this && e.closePanel("other");
		clearTimeout(this.timer), this.opened = e, this.sub = "", this.remember(e);
		let r = this.tabLabel(n);
		return r && !this.tabs.has(e) && this.tabs.set(e, r), n.load && !this.loaded.has(e) && this.fetchPanel(n), this.send("menu-open", {
			id: e,
			cause: t
		}), this.speak(this.text("megaOpened", {
			name: this.textFor(n.label),
			count: this.linksOf(n).length
		}), "verbose"), this.requestUpdate(), !0;
	}
	tabLabel(e) {
		return e.tabs?.[0]?.id ?? "";
	}
	async fetchPanel(e) {
		this.loadState.set(e.id, "loading"), this.requestUpdate();
		try {
			let t = await e.load();
			this.loaded.set(e.id, t), this.loadState.delete(e.id), t.tabs?.[0] && !this.tabs.has(e.id) && this.tabs.set(e.id, t.tabs[0].id);
		} catch {
			this.loadState.set(e.id, "error");
		}
		this.requestUpdate();
	}
	closePanel(e = "api") {
		clearTimeout(this.timer);
		let t = this.opened;
		!t || this.pins.has(t) && e !== "api" && e !== "escape" || (this.opened = "", this.sub = "", this.card = null, this.send("menu-close", {
			id: t,
			cause: e
		}), e === "escape" && this.focusReturn && this.lastTrigger?.focus(), this.requestUpdate());
	}
	closeAll() {
		this.pins.clear(), this.closePanel("api"), this.mobileOpen = !1, this.drill = "", this.requestUpdate();
	}
	toggle(e, t = "api") {
		this.opened === e ? this.closePanel(t === "api" ? "api" : t) : this.open(e, t);
	}
	pin(e) {
		this.pins.add(e), this.open(e), this.requestUpdate();
	}
	unpin(e) {
		this.pins.delete(e), this.requestUpdate();
	}
	setItems(e, t = this.version + 1) {
		let n = this.model.length;
		this.items = e, this.version = t, this.send("menu-update", {
			version: t,
			before: n,
			after: e.length
		}), this.speak(this.text("megaUpdated"), "minimal");
	}
	setSearch(e) {
		return this.query = e, this.send("search", { query: e }), this.requestUpdate(), I(this.model, e, this.language).map((e) => e.link);
	}
	updateBadge(e, t) {
		let n = this.items.find((t) => t.id === e);
		n && (this.items = this.items.map((n) => n.id === e ? {
			...n,
			badge: t
		} : n), this.speak(this.text("megaBadge", {
			name: this.textFor(n.label),
			badge: String(t ?? 0)
		})));
	}
	recentLinks(e = 5) {
		return this.usage.recent.slice(0, e);
	}
	onOutside = (e) => {
		(this.opened || this.mobileOpen) && (e.composedPath().includes(this) || (this.closePanel("outside"), this.mobileOpen && this.mobileMode === "drawer" && (this.mobileOpen = !1, this.requestUpdate())));
	};
	onScroll = () => {
		let e = globalThis.scrollY ?? 0;
		this.closeOnScroll && this.opened && this.closePanel("scroll"), this.sticky === "hide-on-scroll" && (e > this.lastScroll + 8 && e > 40 && !this.opened ? this.setAttribute("data-hidden", "") : (e < this.lastScroll - 8 || e <= 40) && this.removeAttribute("data-hidden")), this.lastScroll = e;
	};
	onRoute = () => {
		this.closePanel("route"), this.mobileOpen = !1, this.requestUpdate();
	};
	onFocusOut = (e) => {
		let t = e.relatedTarget;
		t && this.contains(t) || t && this.shadowRoot?.contains(t) || this.opened && !this.pins.has(this.opened) && t && this.closePanel("blur");
	};
	onMove = (e) => {
		this.lastPointer = {
			x: e.clientX,
			y: e.clientY
		};
	};
	effectiveTrigger(e) {
		return e.trigger ?? this.trigger;
	}
	enter(e, t) {
		this.collapsedNow || t.pointerType === "touch" || this.hasPanel(e) && this.effectiveTrigger(e) !== "click" && (clearTimeout(this.timer), this.leavePoint = null, this.timer = setTimeout(() => this.open(e.id, "hover"), this.openDelay));
	}
	leave(e, t) {
		if (this.collapsedNow || e.pointerType === "touch" || !this.opened) return;
		let n = this.model.find((e) => e.id === this.opened);
		if (!n || this.effectiveTrigger(n) === "click") {
			clearTimeout(this.timer);
			return;
		}
		clearTimeout(this.timer), this.leavePoint = {
			x: e.clientX,
			y: e.clientY
		};
		let r = (e) => {
			let n = this.renderRoot.querySelector(".panel");
			if (this.safeTriangle && n && this.leavePoint && e < 6 && t === "item") {
				let t = n.getBoundingClientRect(), i = F(this.lastPointer, this.leavePoint, {
					x: t.left,
					y: t.top
				}, {
					x: t.right,
					y: t.top
				}), a = this.lastPointer.x >= t.left && this.lastPointer.x <= t.right && this.lastPointer.y >= t.top && this.lastPointer.y <= t.bottom;
				if (i || a) {
					this.timer = setTimeout(() => r(e + 1), this.closeDelay);
					return;
				}
			}
			this.closePanel("hover");
		};
		this.timer = setTimeout(() => r(0), this.closeDelay);
	}
	activate(e, t) {
		this.lastTrigger = t.currentTarget;
		let n = this.model.indexOf(e);
		n >= 0 && (this.active = n), this.collapsedNow || (this.effectiveTrigger(e) !== "hover" || this.opened !== e.id) && this.toggle(e.id, "click");
	}
	onLink(e, t, n) {
		let r = e.href ?? "", i = e.id ?? this.textFor(e.label);
		if (this.send("navigate", {
			id: i,
			href: r,
			item: t.id
		}, !0) || n.preventDefault(), this.send("link-click", {
			id: i,
			href: r,
			label: this.textFor(e.label),
			item: t.id
		}), this.trackUsage) {
			let n = {
				...this.usage.counts,
				[t.id]: (this.usage.counts[t.id] ?? 0) + 1
			}, a = [{
				id: i,
				label: this.textFor(e.label),
				href: r
			}, ...this.usage.recent.filter((e) => e.id !== i)].slice(0, 8);
			this.usage = {
				counts: n,
				recent: a
			}, this.store(this.usage, ":usage");
		}
		this.count("link"), this.pins.has(t.id) || (this.closePanel("route"), this.mobileMode === "drawer" && (this.mobileOpen = !1));
	}
	bar() {
		return Array.from(this.renderRoot.querySelectorAll(".items > li > .item"));
	}
	panelLinks() {
		return Array.from(this.renderRoot.querySelectorAll(".panel .link:not([aria-disabled=\"true\"]), .panel .tab"));
	}
	onKey = (e) => {
		let t = e.composedPath()[0], n = t.closest?.(".panel") !== null && t.closest?.(".panel") !== void 0, r = t.closest?.(".drawer") !== null && t.closest?.(".drawer") !== void 0;
		if (e.key === "Escape") {
			if (this.sub) {
				let t = this.sub;
				this.sub = "", this.requestUpdate(), e.preventDefault(), this.updateComplete.then(() => this.renderRoot.querySelector(`[data-sub="${t}"]`)?.focus());
				return;
			}
			this.opened ? (e.preventDefault(), this.closePanel("escape")) : this.mobileOpen && (this.mobileOpen = !1, this.drill = "", this.requestUpdate(), this.renderRoot.querySelector(".burger")?.focus());
			return;
		}
		if (t instanceof HTMLInputElement) return;
		let i = this.orientation === "vertical", a = this.direction === "rtl", o = i ? "ArrowDown" : a ? "ArrowLeft" : "ArrowRight", s = i ? "ArrowUp" : a ? "ArrowRight" : "ArrowLeft";
		if (n) {
			let n = this.panelLinks(), r = n.indexOf(t), i = e.key;
			if (i === "ArrowDown" || i === "ArrowUp") e.preventDefault(), n[(r + (i === "ArrowDown" ? 1 : -1) + n.length) % n.length]?.focus();
			else if (i === "ArrowRight" || i === "ArrowLeft") {
				let r = i === "ArrowRight" !== a, o = t.dataset.sub;
				if (r && o) e.preventDefault(), this.sub = o, this.requestUpdate(), this.updateComplete.then(() => this.renderRoot.querySelector(".sub .link")?.focus());
				else if (!r && this.sub) {
					e.preventDefault();
					let t = this.sub;
					this.sub = "", this.requestUpdate(), this.updateComplete.then(() => this.renderRoot.querySelector(`[data-sub="${t}"]`)?.focus());
				} else this.panelNeighbour(t, n, r) && e.preventDefault();
			} else i === "Home" || i === "End" ? (e.preventDefault(), (i === "Home" ? n[0] : n[n.length - 1])?.focus()) : i.length === 1 && !e.ctrlKey && !e.metaKey && this.typeahead(i, n);
			return;
		}
		if (r) return;
		let c = this.bar(), l = c.indexOf(t);
		if (l < 0) return;
		let u = this.model, d = this.visibleCount < 0 ? u : u.slice(0, this.visibleCount);
		if (e.key === o || e.key === s) {
			e.preventDefault();
			let t = c[(l + (e.key === o ? 1 : -1) + c.length) % c.length];
			if (this.focusItem(t, c), this.pattern === "menu" && this.opened) {
				let e = t.dataset.id;
				e && u.find((t) => t.id === e && this.hasPanel(t)) && this.open(e, "keyboard");
			}
		} else if (e.key === "Home" || e.key === "End") e.preventDefault(), this.focusItem(e.key === "Home" ? c[0] : c[c.length - 1], c);
		else if (e.key === "ArrowDown" && !i && t.dataset.id) {
			let n = d.find((e) => e.id === t.dataset.id) ?? u.find((e) => e.id === t.dataset.id);
			n && this.hasPanel(n) && (e.preventDefault(), this.lastTrigger = t, this.open(n.id, "keyboard"), this.updateComplete.then(() => this.panelLinks()[0]?.focus()));
		} else e.key.length === 1 && !e.ctrlKey && !e.metaKey && this.typeahead(e.key, c);
	};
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
		if (this.roving) for (let n of t) n.tabIndex = n === e ? 0 : -1;
		this.active = t.indexOf(e), e.focus();
	}
	typeahead(e, t) {
		let n = Date.now();
		this.typed = n - this.typedAt > 600 ? e : this.typed + e, this.typedAt = n;
		let r = L(t.map((e) => e.textContent?.trim() ?? ""), this.typed, Math.max(0, t.indexOf(this.shadowRoot?.activeElement)) - +(this.typed.length > 1));
		r >= 0 && t[r]?.focus();
	}
	asText() {
		return this.model.map((e) => `${this.textFor(e.label)}: ${this.linksOf(e).map((e) => this.textFor(e.label)).join(", ")}`);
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
	linkEl(e, r, i) {
		let a = this.textFor(e.label), o = e.id ?? a, s = /^https?:\/\//.test(e.href ?? "") && !(e.href ?? "").startsWith(globalThis.location?.origin ?? "\0"), c = !!e.children?.length, l = this.isCurrent(e.href), u = t`${e.icon ? t`<span aria-hidden="true">${e.icon}</span>` : n}<span>${this.isolate(a)}${e.description ? t`<small>${e.description}</small>` : n}</span>${this.badge(e.badge)}${s ? t`<span aria-hidden="true">↗</span><span class="sr-only">${this.text("megaExternal")}</span>` : n}`, d = e.preview ? {
			show: (t) => {
				let n = t.currentTarget.getBoundingClientRect(), r = this.getBoundingClientRect();
				this.card = {
					text: e.preview,
					x: n.left - r.left,
					y: n.bottom - r.top + 4
				}, this.requestUpdate();
			},
			hide: () => {
				this.card = null, this.requestUpdate();
			}
		} : null, f = d ? {
			onenter: d.show,
			onleave: d.hide
		} : null;
		return c ? t`<li class="flyout" role=${i ? "none" : n}>
        <button
          type="button"
          class="link"
          part="link"
          role=${i ? "menuitem" : n}
          data-sub=${o}
          aria-expanded=${this.sub === o ? "true" : "false"}
          aria-haspopup="true"
          @click=${() => {
			this.sub = this.sub === o ? "" : o, this.requestUpdate();
		}}
        >
          ${u}<span aria-hidden="true">▸</span>
        </button>
        ${this.sub === o ? t`<ul
                class="sub"
                data-flyout
                role=${i ? "menu" : n}
              >
                ${e.children.map((e) => this.linkEl(e, r, i))}
              </ul>` : n}
      </li>` : t`<li role=${i ? "none" : n}>
      <a
        class="link"
        part="link"
        role=${i ? "menuitem" : n}
        href=${e.href ?? "#"}
        target=${e.target ?? (s ? "_blank" : n)}
        rel=${s || e.target === "_blank" ? "noopener noreferrer" : n}
        aria-current=${l ? "page" : n}
        aria-disabled=${e.disabled ? "true" : n}
        data-link=${o}
        @click=${(t) => this.onLink(e, r, t)}
        @pointerenter=${f?.onenter ?? n}
        @focus=${f?.onenter ?? n}
        @pointerleave=${f?.onleave ?? n}
        @blur=${f?.onleave ?? n}
        >${u}</a
      >
    </li>`;
	}
	sectionEl(e, r, i) {
		let a = this.textFor(e.heading);
		return t`<section
      role=${i ? "group" : n}
      aria-label=${a || n}
    >
      ${a ? t`<h3>${this.isolate(a)}</h3>` : n}
      <ul role=${i ? "menu" : n}>
        ${e.links.map((e) => this.linkEl(e, r, i))}
      </ul>
    </section>`;
	}
	featuredEl(e, r) {
		return !e || !P(this.clockNow(), e.from, e.until) ? n : t`<aside class="featured" part="featured">
      ${e.image ? t`<img src=${e.image} alt="" loading="lazy" />` : n}
      <strong>${this.isolate(e.title)}</strong>
      ${e.text ? t`<p>${e.text}</p>` : n}
      ${e.href ? t`<a class="link" part="link" href=${e.href} @click=${(t) => this.onLink({
			id: e.title,
			label: e.title,
			href: e.href
		}, r, t)}>${e.cta ?? this.text("megaMore")}</a>` : n}
    </aside>`;
	}
	panelBody(e) {
		let r = this.pattern === "menu", i = this.panelOf(e), a = this.loadState.get(e.id);
		if (a === "loading") return t`<p role="status">${this.text("kitLoading")}</p>`;
		if (a === "error") return t`<p role="alert">
        ${this.text("kitFailed")}
        <button
          type="button"
          class="link"
          @click=${() => void this.fetchPanel(e)}
        >
          ${this.text("kitRetry")}
        </button>
      </p>`;
		let o = e.columns ?? this.columns, s = this.query.trim().toLowerCase(), c = (e) => (e ?? []).map((e) => ({
			...e,
			links: s ? e.links.filter((e) => `${this.textFor(e.label)} ${e.description ?? ""}`.toLowerCase().includes(s)) : e.links
		})).filter((e) => e.links.length), l, u = i.featured;
		if (i.tabs?.length) {
			let n = this.tabs.get(e.id) ?? i.tabs[0].id, a = i.tabs.find((e) => e.id === n) ?? i.tabs[0];
			u = a.featured ?? u, l = t`<div class="tabs">
        <div class="tablist" role="tablist" aria-orientation="vertical">
          ${i.tabs.map((n) => t`<button
                type="button"
                class="tab"
                role="tab"
                aria-selected=${n.id === a.id ? "true" : "false"}
                aria-controls="tp-${e.id}"
                @click=${() => {
				this.tabs.set(e.id, n.id), this.requestUpdate();
			}}
              >
                ${this.textFor(n.label)}
              </button>`)}
        </div>
        <div
          id="tp-${e.id}"
          role="tabpanel"
          class="body"
          style="--_cols:${o}"
        >
          ${c(a.sections).map((t) => this.sectionEl(t, e, r))}
        </div>
      </div>`;
		} else {
			let n = c(i.sections);
			l = n.length ? t`<div class="body" style="--_cols:${o}">
            ${n.map((t) => this.sectionEl(t, e, r))}
          </div>` : t`<p part="empty">
            ${s ? this.text("megaNoResults") : this.text("kitEmpty")}
          </p>`;
		}
		let d = this.featuredEl(u, e);
		return t`<div class="layout" ?data-featured=${d !== n}>
        ${l}${d}
      </div>
      ${i.footer?.length ? t`<ul
              class="footer"
              part="footer"
              role=${r ? "menu" : n}
            >
              ${i.footer.map((t) => this.linkEl(t, e, r))}
            </ul>` : n}
      <slot name="panel-${e.id}"></slot>`;
	}
	itemEl(e, r) {
		let i = this.textFor(e.label), a = this.hasPanel(e), o = this.pattern === "menu", s = this.opened === e.id, c = this.roving ? r === this.active ? 0 : -1 : 0, l = this.inTrail(e), u = t`${this.isolate(i)}${this.badge(e.badge)}${a ? t`<span aria-hidden="true">▾</span>` : n}`;
		return t`<li role=${o ? "none" : n} data-item=${e.id}>
      ${a ? t`<button
              type="button"
              class="item"
              part="item"
              data-id=${e.id}
              role=${o ? "menuitem" : n}
              aria-haspopup=${o ? "true" : n}
              aria-expanded=${s ? "true" : "false"}
              aria-controls=${s ? `panel-${e.id}` : n}
              ?data-trail=${l}
              tabindex=${c}
              @click=${(t) => this.activate(e, t)}
              @pointerenter=${(t) => this.enter(e, t)}
              @pointerleave=${(e) => this.leave(e, "item")}
              @focus=${() => {
			this.openOnFocus && !this.collapsedNow && this.open(e.id, "focus");
		}}
            >
              ${u}
            </button>` : t`<a
              class="item"
              part="item"
              data-id=${e.id}
              role=${o ? "menuitem" : n}
              href=${e.href ?? "#"}
              aria-current=${this.isCurrent(e.href) ? "page" : n}
              ?data-trail=${l}
              tabindex=${c}
              @click=${(t) => this.onLink({
			id: e.id,
			label: e.label,
			href: e.href
		}, e, t)}
              >${u}</a
            >`}
    </li>`;
	}
	mobile(e) {
		return this.renderFeature("mobile", e);
	}
	plainList(e, r) {
		let i = (e) => t`<ul>
      ${e.map((e) => t`<li>
            <a href=${e.href ?? "#"}>${this.textFor(e.label)}</a>${e.children?.length ? i(e.children) : n}
          </li>`)}
    </ul>`;
		return t`<nav
      class=${r}
      part="plain"
      aria-label=${this.label || this.text("megaLabel")}
    >
      <ul>
        ${e.map((e) => t`<li>
            ${e.href ? t`<a href=${e.href}>${this.textFor(e.label)}</a>` : t`<span>${this.textFor(e.label)}</span>`}
            ${this.linksOf(e).length ? i(this.linksOf(e)) : n}
          </li>`)}
      </ul>
    </nav>`;
	}
	bottomBar(e) {
		return this.renderFeature("bottom", e);
	}
	swipe(e) {
		if (this.mobileMode !== "drawer" || e.pointerType === "mouse") return;
		let t = e.clientX, n = (e) => {
			this.ownerDocument.removeEventListener("pointerup", n);
			let r = e.clientX - t;
			(this.direction === "rtl" ? r : -r) > 60 && (this.mobileOpen = !1, this.requestUpdate());
		};
		this.ownerDocument.addEventListener("pointerup", n);
	}
	searchBox() {
		return t`<input
      class="search"
      part="search"
      type="search"
      role="searchbox"
      aria-label=${this.text("megaSearch")}
      placeholder=${this.text("megaSearch")}
      .value=${this.query}
      @input=${(e) => {
			this.setSearch(e.target.value);
		}}
    />`;
	}
	render() {
		let e = this.model, r = this.visibleCount < 0 || this.overflow !== "more" ? e : e.slice(0, this.visibleCount), i = this.visibleCount < 0 || this.overflow !== "more" ? [] : e.slice(this.visibleCount), a = this.pattern === "menu", o = this.opened ? e.find((e) => e.id === this.opened) : void 0, s = this.error || this.loading || !e.length ? this.renderStatus(!e.length) : null, c = this.query && !this.collapsedNow ? I(e, this.query, this.language) : [], l = i.length ? {
			id: "__more",
			label: this.text("megaMore"),
			sections: [{ links: i.map((e) => ({
				id: e.id,
				label: e.label,
				href: e.href ?? "#",
				children: e.sections?.length ? e.sections.flatMap((e) => e.links) : void 0
			})) }],
			columns: 1
		} : null, u = this.opened === "__more" ? l : o;
		return this.fallback ? this.kit(t`${this.plainList(e, "plain")}${this.renderExtras()}`) : this.kit(t`<nav aria-label=${this.label || this.text("megaLabel")}>
          ${this.skipTarget ? t`<a class="skip" href=${this.skipTarget}>${this.text("megaSkip")}</a>` : n}
          <div
            class="bar"
            part="bar"
            data-orientation=${this.orientation}
            data-style=${this.barStyle}
          >
            <slot name="start"></slot>
            ${this.collapsedNow && this.mobileMode === "bottom" ? n : this.collapsedNow ? t`<button
                    type="button"
                    class="burger"
                    aria-expanded=${this.mobileOpen ? "true" : "false"}
                    aria-controls="mobile-menu"
                    @click=${() => {
			this.mobileOpen = !this.mobileOpen, this.drill = "", this.requestUpdate();
		}}
                  >
                    ☰ <span>${this.text("megaMenuButton")}</span>
                  </button>` : t`<ul
                    class="items"
                    role=${a ? "menubar" : n}
                    aria-label=${a ? this.label || this.text("megaLabel") : n}
                  >
                    ${r.map((e, t) => this.itemEl(e, t))}
                    ${l ? t`<li data-more role=${a ? "none" : n}>
                            <button
                              type="button"
                              class="item"
                              part="item"
                              data-id="__more"
                              aria-expanded=${this.opened === "__more" ? "true" : "false"}
                              @click=${() => this.toggle("__more", "click")}
                            >
                              ${this.text("megaMore")}
                              <span aria-hidden="true">▾</span>
                            </button>
                          </li>` : n}
                  </ul>`}
            ${this.searchable && !this.collapsedNow ? this.searchBox() : n}
            <slot name="end"></slot>
            <slot></slot>
          </div>
          ${this.showTrail ? t`<div class="trail" part="trail" aria-label=${this.text("megaTrail")}>${this.getTrail().join(" › ")}</div>` : n}
          ${this.showRecent && this.usage.recent.length ? t`<div class="recent" part="recent"><strong>${this.text("megaRecent")}</strong>${this.usage.recent.slice(0, 5).map((e) => t`<a href=${e.href}>${e.label}</a>`)}</div>` : n}
          ${s ?? n}
          ${c.length && this.query ? t`<div
                  class="panel"
                  part="panel"
                  role="region"
                  aria-label=${this.text("megaSearch")}
                  data-animation="none"
                >
                  <ul>
                    ${c.map((t) => this.linkEl(t.link, e.find((e) => e.id === t.item), !1))}
                  </ul>
                </div>` : this.query && !this.collapsedNow && !o ? t`<div class="panel" part="panel" role="status">
                    ${this.text("megaNoResults")}
                  </div>` : n}
          ${u && !this.collapsedNow ? t`${this.backdrop ? t`<div class="backdrop" part="backdrop" @click=${() => this.closePanel("outside")}></div>` : n}
                  <div
                    class="panel"
                    part="panel"
                    id="panel-${u.id}"
                    role=${a ? "menu" : "region"}
                    aria-label=${this.textFor(u.label)}
                    data-width=${u.width ?? this.width}
                    data-animation=${this.animation}
                    @pointerenter=${() => clearTimeout(this.timer)}
                    @pointerleave=${(e) => this.leave(e, "panel")}
                  >
                    ${this.panelBody(u)}
                  </div>` : n}
          ${this.collapsedNow && this.mobileMode === "bottom" ? this.bottomBar(e) : this.collapsedNow && this.mobileOpen ? t`${this.mobileMode === "drawer" ? t`<div
                        class="backdrop"
                        part="backdrop"
                        @click=${() => {
			this.mobileOpen = !1, this.requestUpdate();
		}}
                      ></div>` : n}${this.mobile(e)}` : n}
          ${this.card ? t`<div class="card" role="tooltip" part="card" style="inset-inline-start:${this.card.x}px;inset-block-start:${this.card.y}px">${this.card.text}</div>` : n}
        </nav>
        ${this.printLayout ? this.plainList(e, "plain print-only") : n}
        ${this.renderExtras()}`);
	}
};
e("mega-menu", V);
// packages/components/dist/components/mega-menu/mega-menu-extras.js
function H(e, t) {
	let n = Math.max(1, Math.floor(t));
	return e.length > n ? {
		main: e.slice(0, n - 1),
		more: e.slice(n - 1)
	} : {
		main: [...e],
		more: []
	};
}
function U(e, t) {
	let n = (t) => Math.max(e, Number.isFinite(t) ? t : 0);
	return {
		top: n(t.top),
		right: n(t.right),
		bottom: n(t.bottom),
		left: n(t.left)
	};
}
var W = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;"
};
function G(e) {
	return e.replace(/[&<>"]/g, (e) => W[e]);
}
function K(e, t) {
	return e.length ? `<ul>${e.map((e) => `<li><a href="${G(e.href ?? "#")}">${G(k(e.label, t))}</a>${K(e.children ?? [], t)}</li>`).join("")}</ul>` : "";
}
function q(e, t = "en") {
	return `<nav class="plain"><ul>${e.map((e) => {
		let n = G(k(e.label, t));
		return `<li>${e.href ? `<a href="${G(e.href)}">${n}</a>` : `<span>${n}</span>`}${K([...[...e.sections ?? [], ...(e.tabs ?? []).flatMap((e) => e.sections)].flatMap((e) => e.links), ...e.footer ?? []], t)}</li>`;
	}).join("")}</ul></nav>`;
}
function J(e) {
	return e.map((e) => `${e.id}:${e.href ?? ""}:${e.sections?.length ?? 0}`).join("|");
}
function Y(e, t, n = "en") {
	return e === q(t, n);
}
var X = {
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
function Z(e) {
	return {
		framework: e,
		...X[e]
	};
}
function Q(e, t) {
	return e.value === t ? "same" : t ? e.open(t) ? "opened" : "rejected" : (e.closePanel("api"), "closed");
}
function $(e) {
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
function ee(e) {
	let t = [], n = (e, r) => {
		for (let i of e) {
			let e = i.id ?? `${r}/${k(i.label, "en")}`;
			t.push({
				id: e,
				parentId: r,
				label: k(i.label, "en"),
				href: i.href
			}), n(i.children ?? [], e);
		}
	};
	for (let r of e) t.push({
		id: r.id,
		parentId: null,
		label: k(r.label, "en"),
		href: r.href
	}), n((r.sections ?? []).flatMap((e) => e.links), r.id);
	return t;
}
function te(t, n) {
	let r = `${t}-mega-menu`, i = n ?? globalThis.customElements;
	return i.get(r) ? r : e("mega-menu", class extends V {}, {
		prefix: t,
		registry: i
	});
}
function ne(e) {
	let t;
	return () => t ??= e();
}
var re = {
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
export { O as S, R as _, J as a, L as b, q as c, re as d, ee as f, P as g, F as h, $ as i, te as l, A as m, Z as n, Y as o, V as p, H as r, ne as s, Q as t, U as u, I as v, N as x, k as y };
