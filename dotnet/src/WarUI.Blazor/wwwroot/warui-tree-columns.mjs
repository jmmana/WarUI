import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n } from "./warui-dev-warn.mjs";
import { a as r, i, r as a } from "./warui-tree-model.mjs";
// packages/components/dist/components/tree-grid/tree-theme.js
var o = [
	{
		name: "--war-tg-surface",
		tier: "global",
		default: "Canvas",
		description: "Background of the grid and its sticky regions"
	},
	{
		name: "--war-tg-text",
		tier: "global",
		default: "CanvasText",
		description: "Primary text colour"
	},
	{
		name: "--war-tg-muted",
		tier: "global",
		default: "GrayText",
		description: "Secondary text, icons and disabled content"
	},
	{
		name: "--war-tg-border",
		tier: "global",
		default: "ButtonBorder",
		description: "Borders and separators"
	},
	{
		name: "--war-tg-accent",
		tier: "global",
		default: "Highlight",
		description: "Accent for selection, focus and drop targets"
	},
	{
		name: "--war-tg-danger",
		tier: "global",
		default: "LinkText",
		description: "Error and invalid states"
	},
	{
		name: "--war-tg-font-family",
		tier: "global",
		default: "inherit",
		description: "Font family of the grid"
	},
	{
		name: "--war-tg-font-size",
		tier: "global",
		default: "0.9rem",
		description: "Base font size"
	},
	{
		name: "--war-tg-radius",
		tier: "global",
		default: "0",
		description: "Corner radius of the grid frame"
	},
	{
		name: "--war-tg-row-hover",
		tier: "semantic",
		default: "transparent",
		description: "Background of the row under the pointer"
	},
	{
		name: "--war-tg-row-selected",
		tier: "semantic",
		default: "color-mix(in srgb, var(--war-tg-accent) 14%, transparent)",
		description: "Background of selected rows"
	},
	{
		name: "--war-tg-row-stripe",
		tier: "semantic",
		default: "transparent",
		description: "Background of alternate rows"
	},
	{
		name: "--war-tg-focus",
		tier: "semantic",
		default: "var(--war-tg-accent)",
		description: "Focus ring colour"
	},
	{
		name: "--war-tg-guide",
		tier: "semantic",
		default: "var(--war-tg-border)",
		description: "Tree guide line colour"
	},
	{
		name: "--war-tg-row-height",
		tier: "component",
		default: "2rem",
		description: "Minimum row height; drives virtualization"
	},
	{
		name: "--war-tg-cell-padding",
		tier: "component",
		default: "0.5rem",
		description: "Inline padding of cells"
	},
	{
		name: "--war-tg-indent",
		tier: "component",
		default: "1rem",
		description: "Indent per tree level"
	},
	{
		name: "--war-tg-toggle-size",
		tier: "component",
		default: "1.5rem",
		description: "Hit area of the expand toggle (24px minimum)"
	},
	{
		name: "--war-tg-height",
		tier: "component",
		default: "24rem",
		description: "Maximum height of the scroll area"
	}
], s = /^--war-tg-[a-z0-9-]+$/;
function c(e) {
	let t = e.startsWith("--") ? e : `--war-tg-${e}`;
	return s.test(t) ? t : void 0;
}
function l(e) {
	for (let t of e.matchAll(/\b(?:fill|stroke|stop-color|color)\s*[=:]\s*["']?\s*([^"';\s>]+)/gi)) {
		let e = t[1].toLowerCase();
		if (!/^(currentcolor|none|inherit|transparent|url\(.*)$/.test(e) && !e.startsWith("var(")) return !1;
	}
	return !0;
}
var u = /^(--_|display$|position$|inset|overflow|flex|grid|inline-size$|block-size$|min-|max-|padding-inline|box-sizing$|align-|justify-|place-|z-index$|white-space$|text-overflow$|contain|content-visibility$|visibility$|direction$|unicode-bidi$|clip|aspect-ratio$|gap$|row-gap$|column-gap$|order$|writing-mode$|pointer-events$|user-select$|touch-action$|scroll-)/;
function d(e) {
	let t = [], n = 0;
	for (; n < e.length;) {
		let r = e.indexOf("{", n);
		if (r < 0) break;
		let i = e.slice(n, r).trim(), a = 1, o = r + 1;
		for (; o < e.length && a;) e[o] === "{" ? a++ : e[o] === "}" && a--, o++;
		let s = e.slice(r + 1, o - 1);
		if (n = o, i.startsWith("@media") || i.startsWith("@supports")) {
			let e = d(s);
			e && t.push(`${i} {\n${e}\n}`);
		} else if (i.startsWith("@")) continue;
		else {
			let e = s.split(";").map((e) => e.trim()).filter((e) => e && u.test(e.split(":")[0].trim()));
			e.length && t.push(`${i} { ${e.join("; ")}; }`);
		}
	}
	return t.join("\n");
}
function f(e, t = ":root") {
	return `${t} {\n${Object.entries(e).map(([e, t]) => [c(e), t]).filter((e) => !!e[0]).sort(([e], [t]) => e.localeCompare(t)).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}\n`;
}
function p(e) {
	let t = {
		tokens: {},
		unknown: {}
	}, n = /^[^{}]+\{([^{}]*)\}\s*$/.exec(e.trim());
	if (!n) return {
		...t,
		error: "invalidThemeCss"
	};
	for (let e of n[1].split(";")) {
		let n = e.trim();
		if (!n) continue;
		let r = /^(--[\w-]+)\s*:\s*(.+)$/.exec(n);
		if (!r) return {
			tokens: {},
			unknown: {},
			error: "invalidThemeCss"
		};
		c(r[1]) ? t.tokens[r[1]] = r[2].trim() : t.unknown[r[1]] = r[2].trim();
	}
	return t;
}
function m(e) {
	let t = e.trim().toLowerCase(), n = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(t);
	if (n) {
		let e = n[1].length === 3 ? [...n[1]].map((e) => e + e).join("") : n[1];
		return [
			0,
			2,
			4
		].map((t) => parseInt(e.slice(t, t + 2), 16));
	}
	let r = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(t);
	return r ? [
		Number(r[1]),
		Number(r[2]),
		Number(r[3])
	] : void 0;
}
function h(e, t) {
	let n = (t) => {
		let n = e[`--war-tg-${t}`] ?? e[t];
		return n === void 0 ? void 0 : m(n);
	};
	return [
		[
			"text on surface",
			"text",
			"surface",
			4.5
		],
		[
			"muted text on surface",
			"muted",
			"surface",
			4.5
		],
		[
			"icons (muted) on surface",
			"muted",
			"surface",
			3
		],
		[
			"focus ring on surface",
			"focus",
			"surface",
			3
		],
		[
			"accent on surface",
			"accent",
			"surface",
			3
		]
	].map(([e, r, i, a]) => {
		let o = n(r) ?? (r === "focus" ? n("accent") : void 0), s = n(i), c = o && s ? t(o, s) : void 0;
		return {
			pair: e,
			ratio: c,
			required: a,
			pass: c === void 0 ? void 0 : c >= a
		};
	});
}
// packages/components/dist/components/tree-grid/tree-a11y.js
var g = {
	expanded: "{label} expanded, {count, plural, one {# child} other {# children}}",
	collapsed: "{label} collapsed",
	loading: "Loading children of {label}",
	stillLoading: "Still loading children of {label}",
	loaded: "{label}: {count, plural, one {# child loaded} other {# children loaded}}",
	empty: "{label} has no children",
	loadError: "Could not load children of {label}. Press Enter to retry.",
	moved: "{label} moved to position {position} of {size}",
	moveBlocked: "{label} cannot move: {reason}",
	filtered: "{count, plural, one {# row matches} other {# rows match}}",
	sorted: "Sorted",
	noPreviousSibling: "there is no previous sibling",
	alreadyRoot: "it is already at the top level",
	helpTitle: "Keyboard shortcuts",
	viewApplied: "View applied",
	batchApplied: "Changes applied",
	helpClose: "Close",
	emptyState: "No rows",
	gridLabel: "Tree grid",
	levelDescription: "Level {level}",
	busy: "Loading"
}, _ = [
	[
		"1.1.1",
		"Non-text Content",
		"A",
		"partial"
	],
	[
		"1.2.1",
		"Audio-only and Video-only",
		"A",
		"manual"
	],
	[
		"1.2.2",
		"Captions (Prerecorded)",
		"A",
		"manual"
	],
	[
		"1.2.3",
		"Audio Description or Media Alternative",
		"A",
		"manual"
	],
	[
		"1.2.4",
		"Captions (Live)",
		"AA",
		"manual"
	],
	[
		"1.2.5",
		"Audio Description (Prerecorded)",
		"AA",
		"manual"
	],
	[
		"1.3.1",
		"Info and Relationships",
		"A",
		"automated"
	],
	[
		"1.3.2",
		"Meaningful Sequence",
		"A",
		"partial"
	],
	[
		"1.3.3",
		"Sensory Characteristics",
		"A",
		"manual"
	],
	[
		"1.3.4",
		"Orientation",
		"AA",
		"manual"
	],
	[
		"1.3.5",
		"Identify Input Purpose",
		"AA",
		"partial"
	],
	[
		"1.4.1",
		"Use of Color",
		"A",
		"partial"
	],
	[
		"1.4.2",
		"Audio Control",
		"A",
		"manual"
	],
	[
		"1.4.3",
		"Contrast (Minimum)",
		"AA",
		"partial"
	],
	[
		"1.4.4",
		"Resize Text",
		"AA",
		"manual"
	],
	[
		"1.4.5",
		"Images of Text",
		"AA",
		"manual"
	],
	[
		"1.4.10",
		"Reflow",
		"AA",
		"manual"
	],
	[
		"1.4.11",
		"Non-text Contrast",
		"AA",
		"partial"
	],
	[
		"1.4.12",
		"Text Spacing",
		"AA",
		"manual"
	],
	[
		"1.4.13",
		"Content on Hover or Focus",
		"AA",
		"partial"
	],
	[
		"2.1.1",
		"Keyboard",
		"A",
		"automated"
	],
	[
		"2.1.2",
		"No Keyboard Trap",
		"A",
		"automated"
	],
	[
		"2.1.4",
		"Character Key Shortcuts",
		"A",
		"partial"
	],
	[
		"2.2.1",
		"Timing Adjustable",
		"A",
		"partial"
	],
	[
		"2.2.2",
		"Pause, Stop, Hide",
		"A",
		"partial"
	],
	[
		"2.3.1",
		"Three Flashes or Below Threshold",
		"A",
		"partial"
	],
	[
		"2.4.1",
		"Bypass Blocks",
		"A",
		"manual"
	],
	[
		"2.4.2",
		"Page Titled",
		"A",
		"manual"
	],
	[
		"2.4.3",
		"Focus Order",
		"A",
		"automated"
	],
	[
		"2.4.4",
		"Link Purpose (In Context)",
		"A",
		"partial"
	],
	[
		"2.4.5",
		"Multiple Ways",
		"AA",
		"manual"
	],
	[
		"2.4.6",
		"Headings and Labels",
		"AA",
		"partial"
	],
	[
		"2.4.7",
		"Focus Visible",
		"AA",
		"partial"
	],
	[
		"2.4.11",
		"Focus Not Obscured (Minimum)",
		"AA",
		"partial"
	],
	[
		"2.5.1",
		"Pointer Gestures",
		"A",
		"partial"
	],
	[
		"2.5.2",
		"Pointer Cancellation",
		"A",
		"manual"
	],
	[
		"2.5.3",
		"Label in Name",
		"A",
		"partial"
	],
	[
		"2.5.4",
		"Motion Actuation",
		"A",
		"manual"
	],
	[
		"2.5.7",
		"Dragging Movements",
		"AA",
		"partial"
	],
	[
		"2.5.8",
		"Target Size (Minimum)",
		"AA",
		"partial"
	],
	[
		"3.1.1",
		"Language of Page",
		"A",
		"partial"
	],
	[
		"3.1.2",
		"Language of Parts",
		"AA",
		"partial"
	],
	[
		"3.2.1",
		"On Focus",
		"A",
		"automated"
	],
	[
		"3.2.2",
		"On Input",
		"A",
		"partial"
	],
	[
		"3.2.3",
		"Consistent Navigation",
		"AA",
		"manual"
	],
	[
		"3.2.4",
		"Consistent Identification",
		"AA",
		"manual"
	],
	[
		"3.2.6",
		"Consistent Help",
		"A",
		"manual"
	],
	[
		"3.3.1",
		"Error Identification",
		"A",
		"partial"
	],
	[
		"3.3.2",
		"Labels or Instructions",
		"A",
		"partial"
	],
	[
		"3.3.3",
		"Error Suggestion",
		"AA",
		"manual"
	],
	[
		"3.3.4",
		"Error Prevention (Legal, Financial, Data)",
		"AA",
		"manual"
	],
	[
		"3.3.7",
		"Redundant Entry",
		"A",
		"manual"
	],
	[
		"3.3.8",
		"Accessible Authentication (Minimum)",
		"AA",
		"manual"
	],
	[
		"4.1.2",
		"Name, Role, Value",
		"A",
		"automated"
	],
	[
		"4.1.3",
		"Status Messages",
		"AA",
		"partial"
	]
], v = (e) => e.replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]);
function y(e, t, n = "en", r = {}) {
	let i;
	try {
		i = new Intl.NumberFormat(n);
	} catch {
		i = new Intl.NumberFormat("en");
	}
	let a = (e) => {
		let t = typeof e == "number" ? i.format(e) : e;
		return r.escape ? v(t) : t;
	}, o = (e) => {
		let i = "";
		for (let s = 0; s < e.length; s++) {
			if (e[s] !== "{") {
				i += e[s];
				continue;
			}
			let c = 1, l = s + 1;
			for (; l < e.length && c;) e[l] === "{" ? c++ : e[l] === "}" && c--, l++;
			let u = e.slice(s + 1, l - 1), d = /^\s*(\w+)\s*(?:,\s*plural\s*,([\s\S]*))?$/.exec(u);
			if (!d) i += u;
			else if (d[2] === void 0) {
				let e = t[d[1]];
				e === void 0 && r.warn?.(`unknown placeholder "${d[1]}"`), i += e === void 0 ? "" : a(e);
			} else {
				let e = Number(t[d[1]] ?? 0), a = /* @__PURE__ */ new Map(), s = /(\w+|=\d+)\s*\{/g, c, l = d[2];
				for (; c = s.exec(l);) {
					let e = 1, t = s.lastIndex;
					for (; t < l.length && e;) l[t] === "{" ? e++ : l[t] === "}" && e--, t++;
					a.set(c[1], l.slice(s.lastIndex, t - 1)), s.lastIndex = t;
				}
				let u = "other";
				try {
					u = r.plural ? r.plural(e, n) : new Intl.PluralRules(n).select(e);
				} catch {}
				let f = a.get(`=${e}`) ?? (e === 0 ? a.get("zero") : void 0) ?? a.get(u) ?? a.get("other") ?? "";
				i += o(f.replace(/#/g, () => ` ${String(e)}`));
			}
			s = l - 1;
		}
		return i;
	};
	return o(e).replace(/\u0000(-?[\d.]+)/g, (e, t) => a(Number(t)));
}
function b(e, t) {
	let n = (e) => {
		let [t, n, r] = e.map((e) => {
			let t = e / 255;
			return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
		});
		return .2126 * t + .7152 * n + .0722 * r;
	}, [r, i] = [n(e), n(t)].sort((e, t) => t - e);
	return (r + .05) / (i + .05);
}
var x = {
	expandSiblings: "*",
	help: "?",
	moveUp: "Ctrl+Alt+ArrowUp",
	moveDown: "Ctrl+Alt+ArrowDown",
	indent: "Ctrl+Alt+ArrowRight",
	outdent: "Ctrl+Alt+ArrowLeft"
}, S = {
	expandSiblings: "Expand all siblings",
	help: "Show keyboard shortcuts",
	moveUp: "Move row up",
	moveDown: "Move row down",
	indent: "Indent row",
	outdent: "Outdent row"
}, C = [
	["ArrowUp / ArrowDown", "Previous or next row"],
	["ArrowRight / ArrowLeft", "Expand, collapse or move between parent and child"],
	["Home / End", "First or last row or cell"],
	["Page Up / Page Down", "Move by one page"],
	["Space", "Toggle selection"],
	["Enter / F2", "Edit the cell"]
], w = (e) => e.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(), T = class {
	grid;
	static properties = {
		ariaLabelledBy: { attribute: "labelled-by" },
		ariaDescribedBy: { attribute: "described-by" },
		rowHeaderColumn: { attribute: "row-header-column" },
		a11yDebugOverlay: {
			attribute: "a11y-debug-overlay",
			type: Boolean
		},
		childrenCountProvider: { attribute: !1 },
		a11yFilterMode: { attribute: "a11y-filter-mode" },
		navigationMode: { attribute: "navigation-mode" },
		expandOnRightArrow: { attribute: !1 },
		collapseOnLeftArrow: { attribute: !1 },
		wrapNavigation: {
			attribute: "wrap-navigation",
			type: Boolean
		},
		initialFocusTarget: { attribute: "initial-focus-target" },
		rowAccessibleName: { attribute: !1 },
		typeahead: { attribute: !1 },
		typeaheadTimeout: {
			attribute: "typeahead-timeout",
			type: Number
		},
		typeaheadColumn: { attribute: "typeahead-column" },
		typeaheadMatcher: { attribute: !1 },
		focusRecoveryStrategy: { attribute: !1 },
		preserveFocusOnRefresh: { attribute: !1 },
		enterInteractionKeys: { attribute: !1 },
		exitInteractionKeys: { attribute: !1 },
		announcements: { attribute: !1 },
		announcementMessages: { attribute: !1 },
		a11yMessages: { attribute: !1 },
		announcementDebounce: {
			attribute: "announcement-debounce",
			type: Number
		},
		announcementVerbosity: { attribute: "announcement-verbosity" },
		onAnnounce: { attribute: !1 },
		locale: { attribute: "locale" },
		motion: { attribute: "motion" },
		animationDuration: {
			attribute: "animation-duration",
			type: Number
		},
		scrollBehavior: { attribute: "scroll-behavior" },
		theme: {
			attribute: "theme",
			reflect: !0
		},
		forcedColorsAdjust: { attribute: "forced-colors-adjust" },
		highContrastTokens: { attribute: !1 },
		keyBindings: { attribute: !1 },
		helpDialog: { attribute: !1 },
		helpDialogKey: { attribute: "help-dialog-key" },
		minTargetSize: {
			attribute: "min-target-size",
			type: Number
		},
		scrollPadding: {
			attribute: "scroll-padding",
			type: Number
		},
		focusVisibleOnly: { attribute: !1 },
		auditProfiles: { attribute: !1 }
	};
	liveText = "";
	lastSource = "api";
	lastFocus = "";
	liveCategory = "";
	timers = /* @__PURE__ */ new Map();
	pending = /* @__PURE__ */ new Map();
	lastKeys = [];
	typeBuffer = "";
	typeTimer;
	composing = !1;
	hybridCell = !1;
	warned = /* @__PURE__ */ new Set();
	loadTimers = /* @__PURE__ */ new Map();
	loadAnnounced = /* @__PURE__ */ new Set();
	reducedQuery;
	reducedNow = !1;
	recovering;
	helpReturn;
	helpOpen = !1;
	interacting;
	politeness = "polite";
	lastAudit;
	constructor(e) {
		this.grid = e, e.addEventListener("war-row-expand", (e) => this.onExpansion(e, !0)), e.addEventListener("war-row-collapse", (e) => this.onExpansion(e, !1)), e.addEventListener("war-children-loaded", (e) => {
			let t = e.detail;
			this.finishLoad(t.id, t.count ? "loaded" : "empty", t.count);
		}), e.addEventListener("war-children-load-error", (e) => this.finishLoad(e.detail.id, "loadError", 0)), e.addEventListener("war-sort-changed", () => this.announce("sorted", {}, "sort")), e.addEventListener("war-filter-changed", (e) => {
			let t = e.detail;
			typeof t.matches == "number" && this.announce("filtered", { count: t.matches }, "filter");
		}), e.addEventListener("focusin", (e) => this.onFocusIn(e)), e.addEventListener("pointerdown", () => this.lastSource = "pointer", !0), e.addEventListener("compositionstart", () => this.composing = !0), e.addEventListener("compositionend", () => this.composing = !1);
	}
	onFocusIn(e) {
		let t = e.target;
		if (t === this.grid || !t.closest) return;
		let n = t.closest(".row[data-key]");
		if (!n || n.dataset.context || n.dataset.sticky) return;
		let r = t.closest(".cell[data-field]"), i = n.dataset.key, a = r?.dataset.field, o = `${i}|${a ?? ""}`;
		if (o === this.lastFocus) return;
		this.lastFocus = o;
		let s = this.lastSource;
		this.lastSource = "api", t === n && this.fire("row-focus", {
			rowId: i,
			source: s
		}), this.fire("cell-focus", {
			rowId: i,
			colId: a ?? this.grid.treeField,
			source: s
		});
	}
	get g() {
		return this.grid;
	}
	fire(e, t) {
		this.grid.emit(e, t, { cancelable: !1 });
	}
	dispose() {
		for (let e of this.timers.values()) clearTimeout(e);
		for (let e of this.loadTimers.values()) clearTimeout(e);
		clearTimeout(this.typeTimer), this.timers.clear(), this.loadTimers.clear(), this.reducedQuery?.removeEventListener("change", this.onMedia), this.reducedQuery = void 0;
	}
	warnOnce(e, t) {
		this.warned.has(e) || (this.warned.add(e), n("war-tree-grid", t, !0));
	}
	sync(e) {
		(e.has("motion") || !this.reducedQuery) && this.bindMedia(), (e.has("locale") || e.has("a11yMessages")) && this.checkMessages();
	}
	get lang() {
		return (this.g.locale ?? this.grid.closest("[lang]")?.getAttribute("lang") ?? (typeof document < "u" ? document.documentElement.lang : "") ?? "en") || "en";
	}
	msg(e, t = {}) {
		let n = {
			...this.g.a11yMessages,
			...this.g.announcementMessages
		}, r = n[e] ?? this.grid.intl.resolve(e);
		if (r === void 0) {
			if (r = this.grid.intl.template(e), r === void 0) return this.warnOnce(`missing:${e}`, `missing message "${e}"; using the key`), e;
			this.lang !== "en" && Object.keys(n).length && this.warnOnce(`fallback:${e}`, `no "${e}" message for locale "${this.lang}"; using English`);
		}
		return y(r, t, this.lang);
	}
	checkMessages() {}
	announce(e, t = {}, n = e, r = "polite") {
		this.g.announcements !== !1 && this.say(this.msg(e, t), n, r);
	}
	messageFor(e) {
		return this.msg(e);
	}
	say(e, t = "custom", n = "polite") {
		if (this.g.announcements === !1) return;
		let r = this.grid.apiState;
		if (r?.batching && t !== "batch") {
			r.pendingAnnounce = !0;
			return;
		}
		let i = e;
		i.length > 150 && (this.warnOnce(`long:${t}`, `announcement longer than 150 characters (${i.length})`), i = i.slice(0, 150)), this.pending.set(t, {
			msg: i,
			politeness: n
		}), clearTimeout(this.timers.get(t)), this.timers.set(t, setTimeout(() => this.flush(t), this.g.announcementDebounce ?? 0));
	}
	flush(e) {
		let t = this.pending.get(e);
		this.pending.delete(e), this.timers.delete(e), t && (this.liveText = "", this.grid.requestUpdate(), this.grid.updateComplete.then(() => {
			this.liveText = t.msg, this.politeness = t.politeness, this.liveCategory = e, this.grid.requestUpdate(), this.g.onAnnounce?.(t.msg), this.fire("announcement", {
				message: t.msg,
				category: e,
				politeness: t.politeness
			});
		}));
	}
	renderLive() {
		return e`<div
      class="sr-only"
      data-a11y-live
      role="status"
      aria-live=${this.politeness}
      aria-atomic="true"
      lang=${this.lang}
      dir=${U(this.lang)}
      data-category=${this.liveCategory || t}
    >
      ${this.liveText}
    </div>`;
	}
	gridLabel() {
		let e = this.grid.getAttribute("aria-label") ?? this.grid.ariaLabel, t = this.g.ariaLabelledBy;
		if (t) {
			let e = this.grid.getRootNode(), n = [];
			for (let r of t.split(/\s+/).filter(Boolean)) {
				let t = e.getElementById?.(r);
				t?.textContent?.trim() ? n.push(t.textContent.trim()) : this.warnOnce(`lb:${r}`, `aria-labelledby points to a missing id "${r}"`);
			}
			if (n.length) return n.join(" ");
		}
		return e || (this.grid.label?.trim() ? this.grid.label : (this.warnOnce("label", "war-tree-grid needs aria-label or ariaLabelledBy for an accessible name"), this.msg("gridLabel")));
	}
	describedBy() {
		let e = this.g.ariaDescribedBy;
		if (!e) return;
		let t = this.grid.getRootNode();
		return e.split(/\s+/).map((e) => t.getElementById?.(e)?.textContent?.trim()).filter(Boolean).join(" ") || void 0;
	}
	multiselectable() {
		return this.grid.selectionMode === "multiple" ? "true" : void 0;
	}
	levelOf(e) {
		return this.g.a11yFilterMode === "flatten" && this.filterActive() ? 1 : e.level;
	}
	filterActive() {
		return !!this.grid.query.view()?.visible;
	}
	setsizeOf(e) {
		let t = this.g.childrenCountProvider;
		if (t) {
			let n = a(e.node).parent;
			if (n) {
				let e = t(n.id);
				return e === void 0 ? -1 : e;
			}
		}
		return this.grid.rowModel === "server" && e.setsize <= 0 ? -1 : e.setsize;
	}
	rowDescription(e) {
		if (this.g.a11yFilterMode === "flatten" && this.filterActive()) return this.msg("levelDescription", { level: e.level });
	}
	rowLabel(e) {
		if (this.mode() === "cell") return;
		let t = this.g.rowAccessibleName;
		return t && t(e.node.row, e.node.id) || void 0;
	}
	rowHeaderField() {
		return this.g.rowHeaderColumn;
	}
	rowCountAttr(e, t) {
		return this.grid.server.infinite ? -1 : e + t;
	}
	getRowAriaAttributes(e) {
		let t = this.grid.getRows().find((t) => t.key === e && t.kind === "node");
		if (!t) return;
		let n = {
			"aria-level": this.levelOf(t),
			"aria-setsize": this.setsizeOf(t),
			"aria-posinset": t.posinset
		}, r = this.grid.model;
		r.isExpandable(t.node) && (n["aria-expanded"] = String(r.isExpanded(e)));
		let i = this.rowDescription(t);
		return i && (n["aria-description"] = i), n;
	}
	getAccessibilityTree() {
		let e = this.grid.shadowRoot?.querySelector("[role=treegrid]");
		return {
			role: "treegrid",
			label: this.gridLabel(),
			rowCount: Number(e?.getAttribute("aria-rowcount") ?? 0),
			colCount: Number(e?.getAttribute("aria-colcount") ?? 0),
			rows: [...e?.querySelectorAll(".row[role=row][data-key]") ?? []].map((e) => ({
				id: e.dataset.key,
				level: Number(e.getAttribute("aria-level")),
				setsize: Number(e.getAttribute("aria-setsize")),
				posinset: Number(e.getAttribute("aria-posinset")),
				expanded: e.getAttribute("aria-expanded") ?? void 0,
				rowindex: Number(e.getAttribute("aria-rowindex"))
			}))
		};
	}
	onExpansion(e, t) {
		let n = {
			id: e.detail.rowId,
			source: e.detail.source
		};
		if (this.fire(t ? "row-expanded" : "row-collapsed", {
			id: n.id,
			rowId: n.id,
			source: n.source ?? "api"
		}), n.source === "keyboard") return;
		let r = this.grid.getNodeById(n.id);
		if (!r) return;
		let i = this.labelOf(n.id);
		t ? r.children.length && this.announceExpanded(n.id, i, r.children.length) : this.announce("collapsed", { label: i }, "expansion");
	}
	announceExpanded(e, t, n) {
		let r = this.g.announcementVerbosity ?? "standard";
		if (r === "minimal") return this.announce("expandedMinimal", { label: t }, "expansion");
		if (r === "standard") return this.announce("expanded", {
			label: t,
			count: n
		}, "expansion");
		let i = this.getRowAriaAttributes(e) ?? {};
		this.announce("expandedVerbose", {
			label: t,
			count: n,
			level: Number(i["aria-level"] ?? 1),
			position: Number(i["aria-posinset"] ?? 1),
			size: Number(i["aria-setsize"] ?? 1)
		}, "expansion");
	}
	labelOf(e) {
		let t = this.grid.getNodeById(e);
		if (!t) return e;
		let n = i(t.row, this.grid.treeField);
		return this.g.rowAccessibleName?.(t.row, e) || (typeof n == "string" || typeof n == "number" ? String(n) : e);
	}
	get expandedRowIds() {
		return [...this.grid.getExpansionState().expanded];
	}
	expandRowChecked(e) {
		let t = this.grid.getNodeById(e);
		return t && !this.grid.model.isExpandable(t) ? (this.warnOnce(`leaf:${e}`, `expandRow("${e}") ignored: the row has no children`), !1) : !0;
	}
	mode() {
		return this.g.navigationMode;
	}
	focusMode() {
		let e = this.g.navigationMode;
		return e === "cell" ? "cell" : e === "row" ? "row" : e === "hybrid" ? this.hybridCell ? "cell" : "row" : this.grid.focusMode === "cell" ? "cell" : "row";
	}
	setNavigationMode(e) {
		let t = this.g.navigationMode ?? this.grid.focusMode ?? "row";
		this.g.navigationMode = e, this.hybridCell = !1, this.fire("navigation-mode-change", {
			previous: t,
			next: e
		});
		let n = this.grid.expansion.focusedId();
		this.grid.requestUpdate(), n && this.focusInside() && this.grid.expansion.focusRow(n, e === "cell" ? this.grid.expansion.focusField ?? this.grid.treeField : void 0);
	}
	focusInside() {
		try {
			return !!this.grid.shadowRoot?.activeElement;
		} catch {
			return !1;
		}
	}
	isRtl() {
		let e = this.grid.layoutDirection;
		if (e === "rtl") return !0;
		if (e === "ltr") return !1;
		let t = this.grid.closest("[dir]")?.getAttribute("dir");
		return t ? t === "rtl" : typeof getComputedStyle == "function" && getComputedStyle(this.grid).direction === "rtl";
	}
	rows() {
		return this.grid.getRows().filter((e) => e.kind === "node");
	}
	fields() {
		return this.grid.fieldsInOrder();
	}
	binding(e) {
		let t = this.g.keyBindings?.[e];
		return t === void 0 ? x[e] ? [x[e]] : [] : Array.isArray(t) ? [...t] : [t];
	}
	combo(e) {
		return [...[
			e.ctrlKey && "Ctrl",
			e.altKey && "Alt",
			e.metaKey && "Meta",
			e.shiftKey && e.key.length > 1 && "Shift"
		].filter(Boolean), e.key].join("+");
	}
	getKeyBindings() {
		let e = {};
		for (let t of Object.keys({
			...x,
			...this.g.keyBindings
		})) e[t] = this.binding(t);
		let t = /* @__PURE__ */ new Map();
		for (let [n, r] of Object.entries(e)) for (let e of r) {
			let r = t.get(e);
			r && r !== n && this.warnOnce(`conflict:${e}`, `key binding "${e}" is used by both "${r}" and "${n}"`), t.set(e, n);
		}
		return e;
	}
	onKeydown(e) {
		let t = e.target;
		if (this.helpOpen) return this.helpKey(e);
		if (this.interacting) return this.interactionKey(e, t);
		this.lastSource = "keyboard";
		let n = !!t.closest?.("input,select,textarea,[contenteditable],[data-custom-editor]"), r = t.closest?.(".row[data-key]");
		if (!r) return !1;
		if (n) return !!this.g.cellInteractionMode && this.maybeEnterInteraction(e, r, t);
		let i = r.dataset.key, o = t.closest(".cell[data-field]"), s = !!o && o === t, c = o?.dataset.field, l = this.rows(), u = l.findIndex((e) => e.key === i);
		if (u < 0) return !1;
		let d = this.combo(e), f = () => (e.preventDefault(), e.stopPropagation(), !0);
		if (this.keyboardReorder(e, d, i)) return f();
		if (this.binding("help").includes(d) && this.g.helpDialog !== !1) return this.openKeyboardHelp(t), f();
		let p = this.g.keyBindings?.expandSiblings === void 0 ? [] : this.binding("expandSiblings");
		if (p.includes(d) || e.key === "8" && e.shiftKey && p.includes("*")) return this.expandSiblings(i), f();
		if (this.g.cellInteractionMode && this.maybeEnterInteraction(e, r, t)) return !0;
		if (this.typeaheadKey(e, l, u)) return f();
		let m = this.mode(), h = this.isRtl(), g = e.key, _ = h ? "ArrowLeft" : "ArrowRight", v = h ? "ArrowRight" : "ArrowLeft", y = (e, t) => !e || (this.grid.expansion.focusRow(e.key, t), f()), b = m !== void 0 || !!this.g.wrapNavigation;
		if ((g === "ArrowDown" || g === "ArrowUp") && b) {
			if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return !1;
			let t = g === "ArrowDown" ? 1 : -1, n = l[u + t];
			return !n && this.g.wrapNavigation && (n = l[t > 0 ? 0 : l.length - 1]), n ? y(n, s ? c : void 0) : (this.fire("cell-focus", {
				rowId: i,
				colId: c ?? this.grid.treeField,
				source: "keyboard",
				edge: !0
			}), f());
		}
		let x = this.fields();
		if ((g === "Home" || g === "End") && m !== void 0) {
			let t = g === "Home";
			return e.ctrlKey || this.focusMode() === "row" && !s && m !== "cell" ? y(l[t ? 0 : l.length - 1], this.focusMode() === "cell" ? x[t ? 0 : x.length - 1] : void 0) : this.focusMode() === "cell" || s ? y(l[u], x[t ? 0 : x.length - 1]) : !1;
		}
		if (m === void 0 && this.g.expandOnRightArrow !== !1 && this.g.collapseOnLeftArrow !== !1 || g !== _ && g !== v) return !1;
		let S = g === _, C = this.grid.getNodeById(i), w = this.grid.model, T = !!C && w.isExpandable(C), E = T && w.isExpanded(i);
		if (this.focusMode() === "cell" && s) {
			let e = x.indexOf(c);
			if (S) {
				let t = x[e + 1];
				return t ? y(l[u], t) : f();
			}
			return e > 0 ? y(l[u], x[e - 1]) : (this.focusRowElement(i), f());
		}
		if (this.mode() === "hybrid" && s && !S) return x.indexOf(c) <= 0 ? (this.hybridCell = !1, this.grid.requestUpdate(), this.grid.expansion.focusRow(i), f()) : y(l[u], x[x.indexOf(c) - 1]);
		if (this.mode() === "hybrid" && s && S) {
			let e = x[x.indexOf(c) + 1];
			return e ? y(l[u], e) : f();
		}
		if (S) {
			if (T && !E) return this.g.expandOnRightArrow === !1 ? this.intoCell(i, x, f) : (w.setExpanded(i, !0, "keyboard"), f());
			if (E) {
				let e = l[u + 1];
				return e && a(e.node).parent?.id === i ? y(e) : f();
			}
			return (m === "cell" || m === "hybrid") && x.length > 1 ? this.intoCell(i, x, f) : f();
		}
		if (T && E && this.g.collapseOnLeftArrow !== !1) return w.setExpanded(i, !1, "keyboard"), f();
		let D = C ? a(C).parent : void 0;
		return D ? y(l.find((e) => e.key === D.id)) : f();
	}
	intoCell(e, t, n) {
		return this.mode() === "hybrid" && (this.hybridCell = !0, this.grid.requestUpdate()), this.grid.expansion.focusRow(e, t[0]), n();
	}
	focusRowElement(e) {
		this.grid.expansion.setFocus(e), this.grid.requestUpdate(), this.grid.updateComplete.then(() => {
			this.grid.shadowRoot?.querySelector(`.row[data-key="${CSS.escape(e)}"]`)?.focus();
		});
	}
	focusCell(e, t) {
		return this.grid.getNodeById(e) ? (this.grid.scrollToKey(e), this.grid.expansion.focusRow(e, t), this.fire("cell-focus", {
			rowId: e,
			colId: t,
			source: "api"
		}), !0) : !1;
	}
	get focusedCell() {
		let e = this.grid.expansion.focusedId();
		if (e) return {
			rowId: e,
			colId: this.grid.expansion.focusField ?? this.grid.treeField
		};
	}
	expandSiblings(e) {
		let t = this.grid.getNodeById(e);
		if (!t) return [];
		let n = a(t).parent, r = n ? n.children : this.grid.getRootNodes(), i = [];
		for (let e of r) this.grid.model.isExpandable(e) && !this.grid.model.isExpanded(e.id) && (this.grid.model.setExpanded(e.id, !0, "keyboard"), i.push(e.id));
		return i.length && this.announce("expanded", {
			label: `${i.length}`,
			count: i.length
		}, "siblings"), i;
	}
	typeaheadOn() {
		let e = this.g.typeahead;
		return e === void 0 ? !!this.grid.typeAheadSearch && !1 : e;
	}
	typeaheadKey(e, t, n) {
		if (!this.typeaheadOn() || this.composing || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || e.key.length !== 1 || e.key === " " && !this.typeBuffer || e.target.closest("input,select,textarea,[contenteditable]")) return !1;
		this.typeBuffer += e.key, clearTimeout(this.typeTimer), this.typeTimer = setTimeout(() => this.typeBuffer = "", this.g.typeaheadTimeout ?? 500);
		let r = this.typeBuffer, a = this.g.typeaheadColumn ?? this.grid.treeField, o = this.g.typeaheadMatcher ?? "prefix", s = (e, t) => typeof o == "function" ? o(r, e, t) : o === "accent-insensitive" ? w(e).startsWith(w(r)) : e.toLowerCase().startsWith(r.toLowerCase()), c = r.length > 1 ? n : n + 1;
		for (let e = 0; e < t.length; e++) {
			let n = t[(c + e) % t.length], o = i(n.node.row, a), l = typeof o == "string" || typeof o == "number" ? String(o) : "";
			if (l && s(l, n.key)) return this.grid.scale.setFocusedNode(n.key), this.grid.expansion.setFocus(n.key), this.fire("typeahead-match", {
				query: r,
				rowId: n.key
			}), !0;
		}
		return this.fire("typeahead-match", {
			query: r,
			rowId: null
		}), !0;
	}
	noteRows(e) {
		this.lastKeys = e.filter((e) => e.kind === "node").map((e) => e.key);
	}
	recover(e, t, n) {
		let r = t.filter((e) => e.kind === "node").map((e) => e.key);
		if (!r.length) {
			this.fire("focus-recovered", {
				reason: "empty",
				target: null
			});
			return;
		}
		let i = this.g.focusRecoveryStrategy ?? [
			"parent",
			"sibling",
			"first"
		], a = this.lastKeys.indexOf(e), o;
		for (let e of i) {
			if (e === "parent") o = n.find((e) => r.includes(e));
			else if (e === "sibling" && a >= 0) for (let e = 1; e < this.lastKeys.length && !o; e++) {
				let t = [this.lastKeys[a + e], this.lastKeys[a - e]].find((e) => e !== void 0 && r.includes(e));
				t && (o = t);
			}
			else e === "first" && (o = r[0]);
			if (o) break;
		}
		let s = o ?? r[0], c = n.includes(s) ? "collapsed" : "removed";
		return this.recovering = {
			reason: c,
			target: s
		}, s;
	}
	afterUpdate() {
		if (this.recovering) {
			let e = this.recovering;
			this.recovering = void 0, this.fire("focus-recovered", e);
		}
		let e = this.grid.shadowRoot?.querySelector(".scroller");
		if (e) {
			let t = this.g.scrollPadding;
			t !== void 0 && (e.style.scrollPaddingBlock = `${t}px`);
		}
		if (this.grid.forEachNode((e) => {
			e.loadState === "loading" && !this.loadTimers.has(e.id) && this.grid.model.isExpanded(e.id) && this.loadTimers.set(e.id, setTimeout(() => {
				this.grid.getNodeById(e.id)?.loadState === "loading" && (this.loadAnnounced.add(e.id), this.announce("loading", { label: this.labelOf(e.id) }, `load:${e.id}`), this.loadTimers.set(e.id, setTimeout(() => {
					this.grid.getNodeById(e.id)?.loadState === "loading" && this.announce("stillLoading", { label: this.labelOf(e.id) }, `load:${e.id}`);
				}, 1e4)));
			}, 400));
		}), this.g.initialFocusTarget && !this.initialDone && this.rows().length) {
			this.initialDone = !0;
			let e = this.g.initialFocusTarget, t = this.rows()[0], n = e === "first-row" || e === "first-cell" ? t.key : e;
			this.grid.getNodeById(n) && this.grid.expansion.setFocus(n, e === "first-cell" ? this.fields()[0] : void 0);
		}
	}
	initialDone = !1;
	finishLoad(e, t, n) {
		clearTimeout(this.loadTimers.get(e)), this.loadTimers.delete(e), this.loadAnnounced.delete(e), (this.grid.model.isExpanded(e) || t === "loadError") && this.announce(t, {
			label: this.labelOf(e),
			count: n
		}, `load:${e}`, t === "loadError" ? "assertive" : "polite");
	}
	maybeEnterInteraction(e, t, n) {
		let r = this.g.enterInteractionKeys ?? ["Enter", "F2"];
		if (n.closest("input,select,textarea,[contenteditable]")) {
			if ((this.g.exitInteractionKeys ?? ["Escape"]).includes(e.key)) {
				let e = n.closest(".cell[data-field]"), r = t.dataset.key, i = e?.dataset.field ?? "";
				return this.fire("cell-interaction-end", {
					rowId: r,
					colId: i,
					reason: "cancel"
				}), this.grid.expansion.focusRow(r, i), this.interacting = void 0, !0;
			}
			return !1;
		}
		if (!r.includes(e.key) || !e.target.matches(".cell[data-field]")) return !1;
		let i = e.target, a = i.querySelectorAll("input,select,textarea,button,a[href],[tabindex]");
		return a.length ? (this.interacting = {
			rowId: t.dataset.key,
			colId: i.dataset.field
		}, this.fire("cell-interaction-start", this.interacting), a[0].focus(), e.preventDefault(), !0) : !1;
	}
	interactionKey(e, t) {
		let n = this.interacting, r = this.grid.shadowRoot?.querySelector(`.row[data-key="${CSS.escape(n.rowId)}"] .cell[data-field="${CSS.escape(n.colId)}"]`), i = this.g.exitInteractionKeys ?? ["Escape"], a = (e) => {
			this.interacting = void 0, this.fire("cell-interaction-end", {
				...n,
				reason: e
			}), r?.focus();
		};
		if (i.includes(e.key)) return e.preventDefault(), e.stopPropagation(), a("cancel"), !0;
		if (e.key === "Enter" && t.matches("input,select")) return e.preventDefault(), a("commit"), !0;
		if (e.key === "Tab" && r) {
			let n = [...r.querySelectorAll("input,select,textarea,button,a[href],[tabindex]")];
			if (!n.length) return !1;
			let i = n[(n.indexOf(t) + (e.shiftKey ? -1 : 1) + n.length) % n.length];
			return e.preventDefault(), i.focus(), !0;
		}
		return e.key.startsWith("Arrow") || e.key === "Home" || e.key === "End" ? (e.stopPropagation(), !0) : !1;
	}
	openKeyboardHelp(e) {
		let t;
		try {
			t = this.grid.shadowRoot?.activeElement ?? void 0;
		} catch {}
		this.helpReturn = e ?? t, this.helpOpen = !0, this.grid.requestUpdate(), this.grid.updateComplete.then(() => {
			this.grid.shadowRoot?.querySelector("[data-help] button")?.focus();
		});
	}
	closeKeyboardHelp() {
		this.helpOpen = !1, this.grid.requestUpdate();
		let e = this.helpReturn;
		this.helpReturn = void 0, this.grid.updateComplete.then(() => e?.focus());
	}
	helpKey(e) {
		return e.key === "Escape" ? (e.preventDefault(), this.closeKeyboardHelp(), !0) : (e.key === "Tab" && (e.preventDefault(), this.grid.shadowRoot?.querySelector("[data-help] button")?.focus()), !0);
	}
	renderHelp() {
		if (!this.helpOpen) return t;
		let n = this.getKeyBindings();
		return e`<div
      class="help"
      data-help
      @keydown=${(e) => this.helpKey(e)}
      role="dialog"
      aria-modal="true"
      aria-label=${this.msg("helpTitle")}
    >
      <h2>${this.msg("helpTitle")}</h2>
      <dl>
        ${C.map(([t, n]) => e`<dt>${t}</dt>
              <dd>${n}</dd>`)}
        ${Object.entries(n).map(([t, n]) => e`<dt>${n.join(" / ")}</dt>
              <dd>${S[t] ?? t}</dd>`)}
        ${this.grid.commandRegistry.shortcutList().map((t) => e`<dt>${t.shortcut}</dt>
              <dd>${t.label}</dd>`)}
      </dl>
      <button type="button" @click=${() => this.closeKeyboardHelp()}>
        ${this.msg("helpClose")}
      </button>
    </div>`;
	}
	getMoveAvailability(e, t) {
		let n = this.grid.getNodeById(e);
		if (!n) return {
			enabled: !1,
			reason: "unknown row"
		};
		let r = a(n).parent, i = r ? r.children : this.grid.getRootNodes(), o = i.findIndex((t) => t.id === e);
		return t === "indent" && o <= 0 ? {
			enabled: !1,
			reason: this.msg("noPreviousSibling")
		} : t === "outdent" && !r ? {
			enabled: !1,
			reason: this.msg("alreadyRoot")
		} : t === "up" && o <= 0 ? {
			enabled: !1,
			reason: this.msg("noPreviousSibling")
		} : t === "down" && o >= i.length - 1 ? {
			enabled: !1,
			reason: "last sibling"
		} : { enabled: !0 };
	}
	moveRow(e, t, n = "inside") {
		let r = this.grid.getNodeById(e), i = this.grid.getNodeById(t);
		if (!r || !i || e === t || this.grid.isDescendantOf(t, e)) return !1;
		let o, s;
		if (n === "inside") o = t, s = i.children.length;
		else {
			let r = a(i).parent;
			o = r?.id ?? null;
			let c = r ? r.children : this.grid.getRootNodes();
			s = c.findIndex((e) => e.id === t) + +(n === "after");
			let l = c.findIndex((t) => t.id === e);
			l >= 0 && l < s && s--;
		}
		let c = this.grid.applyTransaction({ move: [{
			id: e,
			newParentId: o,
			...s === void 0 ? {} : { index: s }
		}] }).moved.length > 0;
		if (c) {
			let t = this.grid.getNodeById(e), n = a(t).parent, r = n ? n.children : this.grid.getRootNodes();
			this.announce("moved", {
				label: this.labelOf(e),
				position: r.findIndex((t) => t.id === e) + 1,
				size: r.length
			}, "move");
		}
		return c;
	}
	keyboardReorder(e, t, n) {
		for (let [e, r] of [
			["moveUp", "up"],
			["moveDown", "down"],
			["indent", "indent"],
			["outdent", "outdent"]
		]) {
			if (!this.binding(e).includes(t)) continue;
			let i = this.getMoveAvailability(n, r);
			if (!i.enabled) return this.announce("moveBlocked", {
				label: this.labelOf(n),
				reason: i.reason ?? ""
			}, "move"), !0;
			let o = this.grid.getNodeById(n), s = a(o).parent, c = s ? s.children : this.grid.getRootNodes(), l = c.findIndex((e) => e.id === n);
			return r === "up" ? this.moveRow(n, c[l - 1].id, "before") : r === "down" ? this.moveRow(n, c[l + 1].id, "after") : r === "indent" ? this.moveRow(n, c[l - 1].id, "inside") : this.moveRow(n, s.id, "after"), !0;
		}
		return !1;
	}
	onMedia = () => {
		this.reducedNow = !!this.reducedQuery?.matches, this.apply(), this.grid.requestUpdate();
	};
	bindMedia() {
		this.reducedQuery || typeof matchMedia != "function" || (this.reducedQuery = matchMedia("(prefers-reduced-motion: reduce)"), this.reducedNow = this.reducedQuery.matches, this.reducedQuery.addEventListener?.("change", this.onMedia)), this.apply();
	}
	effectiveMotion() {
		let e = this.g.motion ?? "system";
		return e === "reduce" ? "reduce" : e === "full" ? "full" : this.reducedNow ? "reduce" : "full";
	}
	effectiveScrollBehavior() {
		return this.effectiveMotion() === "reduce" ? "auto" : this.g.scrollBehavior ?? "auto";
	}
	lastMotion = "";
	apply() {
		let e = this.effectiveMotion();
		this.grid.dataset.motion = e, e !== this.lastMotion && (this.lastMotion && this.fire("motion-change", { motion: e }), this.lastMotion = e);
		let t = this.g.animationDuration;
		t === void 0 ? this.grid.style.removeProperty("--war-tree-animation-duration") : this.grid.style.setProperty("--war-tree-animation-duration", e === "reduce" ? "0ms" : `${t}ms`);
		let n = this.g.theme === "high-contrast" ? this.g.highContrastTokens : void 0;
		for (let [e, t] of Object.entries(n ?? {})) this.grid.style.setProperty(e, t);
		this.g.forcedColorsAdjust && this.grid.style.setProperty("forced-color-adjust", this.g.forcedColorsAdjust);
		let r = this.g.minTargetSize;
		r !== void 0 && this.grid.style.setProperty("--_target", `${r}px`), this.grid.toggleAttribute("data-a11y-debug", !!this.g.a11yDebugOverlay);
	}
	update() {
		this.apply();
	}
	runA11yAudit(e = {}) {
		let t = this.grid.shadowRoot, n = [], r = (e) => {
			let t = e.dataset?.key;
			return t ? `.row[data-key="${t}"]` : e.tagName.toLowerCase() + (e.getAttribute("role") ? `[role=${e.getAttribute("role")}]` : "");
		}, i = (e, t, i) => n.push({
			criterion: t,
			selector: r(e),
			message: i,
			attribution: e.closest("[data-custom-renderer]") ? "custom-renderer" : "core"
		}), a = t.querySelector("[role=treegrid]");
		if (!a) n.push({
			criterion: "4.1.2",
			selector: ":host",
			message: "no role=treegrid element",
			attribution: "core"
		});
		else {
			!a.getAttribute("aria-label") && !a.getAttribute("aria-labelledby") && i(a, "4.1.2", "treegrid has no accessible name");
			let t = [...a.querySelectorAll(".row[role=row][data-key]")].filter((e) => !e.dataset.context && !e.dataset.sticky), n = e.maxRows ?? 500, r = t.length > n, o = r ? t.slice(0, n) : t;
			for (let e of o) {
				for (let t of [
					"aria-level",
					"aria-setsize",
					"aria-posinset",
					"aria-rowindex"
				]) e.hasAttribute(t) || i(e, "1.3.1", `row is missing ${t}`);
				let t = Number(e.getAttribute("aria-posinset")), n = Number(e.getAttribute("aria-setsize"));
				n > 0 && (t < 1 || t > n) && i(e, "1.3.1", "aria-posinset is outside aria-setsize");
				let r = e.getAttribute("aria-expanded");
				r !== null && r !== "true" && r !== "false" && i(e, "4.1.2", "aria-expanded must be true or false");
				for (let t of e.children) {
					let e = t.getAttribute("role");
					t.classList.contains("cell") && e !== "gridcell" && e !== "rowheader" && e !== "columnheader" && i(t, "1.3.1", `cell has role "${e ?? "none"}"`);
				}
			}
			for (let e of a.querySelectorAll("[role=row]")) e.closest("[role=rowgroup],[role=treegrid],[role=grid]") || i(e, "1.3.1", "row is not owned by a rowgroup");
			let s = [...a.querySelectorAll(".row[data-key] [tabindex=\"0\"], .row[data-key][tabindex=\"0\"]")];
			s.length > 1 && i(s[1], "2.4.3", `${s.length} body tab stops; expected one`);
			let c = [...a.querySelectorAll("[role=treegrid] [role=gridcell]")].filter((e) => !e.closest("[role=row]"));
			for (let e of c) i(e, "1.3.1", "cell is outside a row");
			this.sampled = r;
		}
		let o = e.profile ? this.g.auditProfiles?.[e.profile] : void 0, s = new Set(n.map((e) => e.criterion)), c = _.filter(([e]) => !o || o.includes(e)).map(([e, t, n, r]) => ({
			id: e,
			title: t,
			level: n,
			coverage: r,
			status: s.has(e) ? "fail" : r === "manual" ? "manual" : "pass"
		})), l = {
			version: 1,
			date: new Date(this.grid.platform.currentTime).toISOString(),
			component: "war-tree-grid",
			browser: typeof navigator < "u" ? navigator.userAgent : "unknown",
			configuration: {
				navigationMode: this.g.navigationMode ?? "default",
				selectionMode: this.grid.selectionMode ?? "none",
				theme: this.g.theme ?? "default",
				locale: this.lang,
				rows: this.rows().length
			},
			criteria: c,
			violations: n,
			sampled: this.sampled,
			timedOut: !1,
			passed: n.length === 0
		};
		return this.lastAudit = l, this.fire("a11y-audit-result", l), l;
	}
	sampled = !1;
	exportA11yReport(e = "json") {
		let t = this.lastAudit ?? this.runA11yAudit();
		return e === "json" ? JSON.stringify(t, null, 2) : e === "csv" ? ["criterion,title,level,coverage,status", ...t.criteria.map((e) => `${e.id},"${e.title}",${e.level},${e.coverage},${e.status}`)].join("\n") : [
			"# Accessibility report",
			"",
			`Component: ${t.component} | Date: ${t.date} | Browser: ${t.browser}`,
			`Configuration: \`${JSON.stringify(t.configuration)}\``,
			t.sampled ? "Rows were sampled." : "",
			"",
			"| Criterion | Title | Level | Coverage | Status |",
			"| --- | --- | --- | --- | --- |",
			...t.criteria.map((e) => `| ${e.id} | ${e.title} | ${e.level} | ${e.coverage} | ${e.status} |`),
			"",
			...t.violations.length ? ["## Violations", ...t.violations.map((e) => `- ${e.criterion} \`${e.selector}\` ${e.message} (${e.attribution})`)] : ["No violations."]
		].join("\n");
	}
}, E = {
	...g,
	noRows: "No data",
	noItems: "No items",
	loadingText: "Loading",
	yes: "Yes",
	no: "No",
	pinned: "Pinned",
	pinnedRows: "Pinned rows",
	summary: "Summary",
	totals: "Totals",
	columns: "Columns",
	searchColumns: "Search columns",
	expandGroup: "Expand group",
	collapseGroup: "Collapse group",
	resizeColumn: "Resize {column}",
	loadMore: "Load more",
	loadMoreRemaining: "Load more ({count} remaining)",
	expand: "Expand",
	collapse: "Collapse",
	invalidThemeCss: "The theme file could not be read",
	expandedMinimal: "{label} expanded",
	expandedVerbose: "{label} expanded, {count, plural, one {# child} other {# children}}, level {level}, position {position} of {size}",
	invalidNumber: "Enter a number",
	selectedCount: "{count, plural, zero {Nothing selected} one {# row selected} other {# rows selected}}",
	childCount: "{count, plural, one {# child} other {# children}}",
	invalidDate: "Enter a valid date"
}, D = {
	expand: {
		usage: "Toggle of a collapsed row",
		mirrorInRtl: !0
	},
	collapse: {
		usage: "Toggle of an expanded row",
		mirrorInRtl: !1
	},
	loading: {
		usage: "Toggle while children load",
		mirrorInRtl: !1
	},
	sortAsc: {
		usage: "Column header, ascending sort",
		mirrorInRtl: !1
	},
	sortDesc: {
		usage: "Column header, descending sort",
		mirrorInRtl: !1
	},
	check: {
		usage: "Boolean cell, true",
		mirrorInRtl: !1
	},
	cross: {
		usage: "Boolean cell, false",
		mirrorInRtl: !1
	}
}, O = {
	scroller: "The scrolling frame",
	grid: "The treegrid element",
	header: "The header row group",
	"header-cell": "A column header cell",
	body: "The body row group",
	row: "A data row",
	cell: "A data cell",
	"tree-cell": "The cell that holds the tree column",
	toggle: "The expand and collapse toggle",
	icon: "A replaceable icon",
	expanded: "State part of an expanded row",
	collapsed: "State part of a collapsed expandable row",
	leaf: "State part of a row without children",
	selected: "State part of a selected row",
	"level-badge": "Level badge of rows deeper than the indent cap",
	"row-number": "Hierarchical row number",
	"count-badge": "Child count of a collapsed row",
	empty: "The empty state",
	footer: "The footer region",
	"summary-row": "Aggregate summary row",
	"filter-row": "The filter row",
	search: "The search box"
}, k = class {
	grid;
	static properties = {
		messages: { attribute: !1 },
		localeText: { attribute: !1 },
		messageFallback: { attribute: !1 },
		onMissingMessage: { attribute: !1 },
		onLocaleChange: { attribute: !1 },
		timeZone: { attribute: "time-zone" },
		calendar: {},
		onDirectionChange: { attribute: !1 },
		unstyled: {
			attribute: "unstyled",
			type: Boolean,
			reflect: !0
		},
		structuralStyles: { attribute: !1 },
		classNames: { attribute: !1 },
		levelTokens: { attribute: !1 },
		getRowTokens: { attribute: !1 },
		levelTint: {
			attribute: "level-tint",
			type: Number
		},
		rowClass: { attribute: !1 },
		emptyTemplate: { attribute: !1 },
		loadingTemplate: { attribute: !1 },
		templateMemo: { attribute: !1 },
		icons: { attribute: !1 },
		iconRenderer: { attribute: !1 },
		forcedColorsPreview: {
			attribute: "forced-colors-preview",
			type: Boolean
		},
		autoDensity: {
			attribute: "auto-density",
			type: Boolean
		},
		onDensityChange: { attribute: !1 },
		colorScheme: { attribute: "color-scheme" },
		onThemeChange: { attribute: !1 },
		themeTokens: { attribute: !1 },
		bidiIsolation: {
			attribute: "bidi-isolation",
			type: Boolean
		},
		maxIndentLevel: {
			attribute: "max-indent-level",
			type: Number
		},
		mirrorToggleIcons: { attribute: !1 },
		pluralRules: { attribute: !1 },
		messageArgs: { attribute: !1 }
	};
	missing = /* @__PURE__ */ new Set();
	pointerQuery;
	lastDensity;
	topRow;
	memo = /* @__PURE__ */ new Map();
	sheets;
	appliedClasses = /* @__PURE__ */ new WeakMap();
	appliedClassNames = !1;
	registry = /* @__PURE__ */ new Map();
	warnedIcons = /* @__PURE__ */ new Set();
	schemeQuery;
	lastScheme;
	appliedTokens = /* @__PURE__ */ new Set();
	lastLocale;
	lastDirection;
	keepScroll;
	constructor(e) {
		this.grid = e;
	}
	get g() {
		return this.grid;
	}
	sync(e) {
		e.has("themeTokens") && this.applyTokens(), (e.has("unstyled") || e.has("structuralStyles")) && this.applySheets(), e.has("forcedColorsPreview") && this.grid.toggleAttribute("data-forced-preview", !!this.g.forcedColorsPreview), (e.has("density") || e.has("autoDensity")) && this.beginDensity(e.get("density")), (e.has("theme") || e.has("colorScheme")) && this.applyScheme();
		let t = this.locale;
		if (this.lastLocale === void 0 && (this.lastLocale = t), !e.has("locale") || t === this.lastLocale) return;
		let n = {
			previous: this.lastLocale,
			next: t
		};
		this.lastLocale = t, this.g.onLocaleChange?.(n), this.grid.emit("locale-change", n, { cancelable: !1 });
	}
	afterUpdate() {
		let e = this.grid.colsUi.rtl ? "rtl" : "ltr", t = this.scroller();
		if (this.lastDirection === void 0) this.lastDirection = e;
		else if (e !== this.lastDirection) {
			let n = {
				previous: this.lastDirection,
				next: e
			};
			this.lastDirection = e, t && this.keepScroll !== void 0 && (t.scrollLeft = e === "rtl" ? -this.keepScroll : this.keepScroll), this.g.onDirectionChange?.(n), this.grid.emit("direction-change", n, { cancelable: !1 });
		}
		this.keepScroll = this.logicalScroll(), this.finishDensity(), (this.g.classNames || this.appliedClassNames) && this.applyClassNames(), this.appliedClassNames = !!this.g.classNames, this.g.unstyled && !this.sheets && this.applySheets();
	}
	scroller() {
		return this.grid.shadowRoot?.querySelector(".scroller") ?? null;
	}
	logicalScroll() {
		return Math.abs(this.scroller()?.scrollLeft ?? 0);
	}
	setLogicalScroll(e) {
		let t = this.scroller();
		t && (t.scrollLeft = this.grid.colsUi.rtl ? -e : e);
	}
	indentLevel(e) {
		let t = this.g.maxIndentLevel ?? 20;
		return Math.min(e, t);
	}
	levelBadge(n) {
		return n > (this.g.maxIndentLevel ?? 20) ? e`<span class="lvl-badge" part="level-badge" aria-hidden="true"
          >${n + 1}</span
        >` : t;
	}
	contentDir(e) {
		return e.textDirection ? e.textDirection : this.g.bidiIsolation === !1 ? void 0 : "auto";
	}
	keyMap() {
		let e = this.grid.a11y.isRtl();
		return {
			expand: e ? "ArrowLeft" : "ArrowRight",
			collapse: e ? "ArrowRight" : "ArrowLeft",
			parent: e ? "ArrowRight" : "ArrowLeft",
			child: e ? "ArrowLeft" : "ArrowRight"
		};
	}
	levelTokenSet(e) {
		let t = this.g.levelTokens;
		if (!t) return {};
		let n = [...Object.keys(t).map(Number).sort((e, t) => e - t)].reverse().find((t) => t <= e);
		return n === void 0 ? {} : t[n] ?? {};
	}
	rowTokens(e, t, n) {
		let r = (e) => {
			let t = {};
			for (let [n, r] of Object.entries(e ?? {})) {
				let e = c(n);
				e && (t[e] = r);
			}
			return t;
		};
		return {
			level: r(this.levelTokenSet(n)),
			row: r(this.g.getRowTokens?.({
				row: e,
				id: t,
				level: n
			}))
		};
	}
	rowClassOf(e, t, n) {
		let r = this.g.rowClass;
		return (typeof r == "function" ? r({
			row: e,
			id: t,
			level: n
		}) : r) ?? "";
	}
	rowParts(e, t, n, r) {
		return [
			"row",
			e ? t ? "expanded" : "collapsed" : "leaf",
			n ? "selected" : "",
			`level-${Math.min(r, 20)}`
		].filter(Boolean).join(" ");
	}
	templateContext() {
		return {
			locale: this.locale,
			direction: this.grid.colsUi.rtl ? "rtl" : "ltr",
			messages: (e, t) => this.getMessage(e, t)
		};
	}
	runTemplate(e, t, r, i, a = "") {
		let o = this.templateContext(), s = JSON.stringify([
			...r,
			o.locale,
			o.direction
		]);
		if (this.g.templateMemo !== !1) {
			let n = this.memo.get(e);
			if (n && n.row === t && n.sig === s) return n.out;
		}
		let c;
		try {
			c = i();
		} catch (t) {
			return n("war-tree-grid", `template "${e}" threw: ${String(t)}`, !0), a;
		}
		return this.memo.size > 3e3 && this.memo.clear(), this.memo.set(e, {
			row: t,
			sig: s,
			out: c
		}), c;
	}
	invalidateTemplates(e, t) {
		if (!e && !t) this.memo.clear();
		else for (let n of [...this.memo.keys()]) {
			let [r, i] = n.split("|");
			e && !e.includes(r) || t && !t.includes(i) || this.memo.delete(n);
		}
	}
	registerIcon(e, t) {
		this.registry.set(e, t), this.grid.requestUpdate();
	}
	icon(r, i = {}) {
		!Object.hasOwn(D, r) && !this.warnedIcons.has(r) && (this.warnedIcons.add(r), n("war-tree-grid", `unknown icon "${r}"`, !0));
		let a = this.g.iconRenderer?.(r, i), o = this.g.icons, s = a === void 0 ? o && Object.hasOwn(o, r) ? o[r] : this.registry.get(r) : a;
		if (s === void 0) return;
		let c = s, u = D[r]?.mirrorInRtl ?? !1;
		if (typeof s == "object" && s && "svg" in s) {
			c = s.svg;
			let e = s.mirrorInRtl;
			e !== void 0 && (u = e);
		}
		if (typeof c == "function" && (c = c(i)), typeof c == "string") {
			if (c === "") return e`${t}`;
			c.trimStart().startsWith("<") && (l(c) || n("war-tree-grid", `icon "${r}" does not use currentColor and will not follow the theme`, !0), c = this.grid.expansion.safeSvg(c) ?? "");
		}
		return e`<span
      class="icon"
      part="icon"
      data-icon=${r}
      data-mirror=${u ? "" : t}
      aria-hidden="true"
      >${c}</span
    >`;
	}
	density() {
		let e = this.grid.density;
		return this.g.autoDensity ? (!this.pointerQuery && typeof matchMedia == "function" && (this.pointerQuery = matchMedia("(pointer: coarse)"), this.pointerQuery.addEventListener("change", () => this.grid.requestUpdate())), this.pointerQuery?.matches ? "comfortable" : e) : e;
	}
	beginDensity(e) {
		let t = this.scroller(), n = Z(e ?? this.lastDensity)?.rowHeight;
		t && n && !this.topRow && (this.topRow = {
			index: t.scrollTop / n,
			height: n
		});
	}
	finishDensity() {
		let e = this.density();
		if (this.lastDensity === void 0 && (this.lastDensity = e), e !== this.lastDensity) {
			let t = {
				previous: this.lastDensity,
				next: e
			};
			this.lastDensity = e;
			let n = this.scroller(), r = Z(e)?.rowHeight;
			n && r && this.topRow && (n.scrollTop = Math.round(this.topRow.index * r), n.dispatchEvent(new Event("scroll"))), this.g.onDensityChange?.(t), this.grid.emit("density-change", t, { cancelable: !1 });
		}
		this.topRow = void 0;
	}
	schemeSetting() {
		let e = this.grid.theme;
		if (e === "light" || e === "dark" || e === "system") return e;
		if (e !== "default" && e !== "high-contrast") return this.g.colorScheme;
	}
	effectiveScheme() {
		let e = this.schemeSetting();
		if (!e) return;
		if (e !== "system") return e;
		let t = this.grid.closest("[data-theme=\"dark\"],[data-theme=\"light\"]")?.getAttribute("data-theme");
		return t === "dark" || t === "light" ? t : this.schemeQuery?.matches ? "dark" : "light";
	}
	applyScheme() {
		!this.schemeQuery && this.schemeSetting() === "system" && typeof matchMedia == "function" && (this.schemeQuery = matchMedia("(prefers-color-scheme: dark)"), this.schemeQuery.addEventListener("change", () => this.applyScheme()));
		let e = this.effectiveScheme();
		e ? this.grid.setAttribute("data-scheme", e) : this.grid.removeAttribute("data-scheme");
		let t = this.schemeSetting() ?? "host";
		this.lastScheme === void 0 && (this.lastScheme = `${t}|${e}`);
		let n = `${t}|${e}`;
		if (n === this.lastScheme) return;
		let r = this.lastScheme.split("|")[0];
		this.lastScheme = n;
		let i = {
			previous: r,
			next: t,
			effective: e ?? "light"
		};
		this.g.onThemeChange?.(i), this.grid.emit("theme-change", i, { cancelable: !1 });
	}
	applySheets() {
		let e = this.grid.shadowRoot;
		if (e && typeof CSSStyleSheet < "u") {
			if (!this.sheets) {
				let t = [...e.adoptedStyleSheets], n = t.map((e) => {
					let t = new CSSStyleSheet(), n = "";
					try {
						n = [...e.cssRules].map((e) => e.cssText).join("\n");
					} catch {}
					return t.replaceSync(d(n)), t;
				});
				this.sheets = {
					full: t,
					structural: n
				};
			}
			e.adoptedStyleSheets = this.g.unstyled ? this.g.structuralStyles === !1 ? [] : this.sheets.structural : this.sheets.full;
		}
	}
	applyClassNames() {
		let e = this.grid.shadowRoot;
		if (!e) return;
		let t = this.g.classNames ?? {};
		for (let n of e.querySelectorAll("[part]")) {
			let e = n.getAttribute("part").split(" ").flatMap((e) => (t[e] ?? "").split(/\s+/)).filter(Boolean), r = this.appliedClasses.get(n) ?? [];
			r.join(" ") !== e.join(" ") && (n.classList.remove(...r), n.classList.add(...e), this.appliedClasses.set(n, e));
		}
	}
	exportThemeCss(e = ":root") {
		return f(this.g.themeTokens ?? {}, e);
	}
	importThemeCss(e) {
		let t = p(e);
		return t.error ? {
			ok: !1,
			unknown: [],
			error: this.getMessage(t.error)
		} : (this.g.themeTokens = { ...t.tokens }, this.grid.requestUpdate(), {
			ok: !0,
			unknown: Object.keys(t.unknown)
		});
	}
	contrastReport(e = this.g.themeTokens ?? {}) {
		return h(e, b);
	}
	applyTokens() {
		let e = this.grid.style;
		for (let t of this.appliedTokens) e.removeProperty(t);
		this.appliedTokens.clear();
		for (let [t, r] of Object.entries(this.g.themeTokens ?? {})) {
			let i = c(t);
			i ? (e.setProperty(i, r), this.appliedTokens.add(i)) : n("war-tree-grid", `ignored invalid token "${t}"`, !0);
		}
	}
	getComputedTokens() {
		let e = getComputedStyle(this.grid);
		return Object.fromEntries(o.map((t) => [t.name, e.getPropertyValue(t.name).trim()]));
	}
	setLocale(e) {
		e !== this.locale && (this.grid.locale = e);
	}
	get locale() {
		return this.grid.locale || this.grid.closest("[lang]")?.getAttribute("lang") || "en";
	}
	chain(e = this.locale) {
		let t = e.split("-")[0];
		return [.../* @__PURE__ */ new Set([
			e,
			t,
			"en"
		])];
	}
	resolve(e) {
		let t = this.g.localeText;
		if (t && Object.hasOwn(t, e)) return t[e];
		let n = this.g.messages;
		if (n) {
			for (let t of this.chain()) if (t !== "en" || this.hasLocale(t)) {
				let r = n[t];
				if (r && typeof r == "object" && Object.hasOwn(r, e)) return r[e];
			}
			let t = n.aria;
			if (t && typeof t == "object" && Object.hasOwn(t, e)) return t[e];
			let r = n[e];
			if (typeof r == "string") return r;
		}
	}
	hasLocale(e) {
		let t = this.g.messages?.[e];
		return !!t && typeof t == "object";
	}
	template(e) {
		let t = this.resolve(e);
		if (t !== void 0) return t;
		this.expectsBundle() && this.noteMissing(e);
		let n = this.g.messageFallback;
		return n && Object.hasOwn(n, e) ? n[e] : E[e] ?? e;
	}
	expectsBundle() {
		let e = this.g.messages;
		return !!e && Object.values(e).some((e) => typeof e == "object") || this.locale.split("-")[0] !== "en";
	}
	noteMissing(e) {
		let t = `${this.locale}|${e}`;
		if (this.missing.has(t)) return;
		this.missing.add(t);
		let n = {
			key: e,
			locale: this.locale
		};
		this.g.onMissingMessage?.(n), this.grid.emit("missing-message", n, { cancelable: !1 });
	}
	getMessage(e, t = {}) {
		return this.formatMessage(this.template(e), t);
	}
	formatMessage(e, t = {}, r = {}) {
		return y(Object.hasOwn(E, e) || this.resolve(e) !== void 0 ? this.template(e) : e, {
			...this.g.messageArgs,
			...t
		}, this.locale, {
			plural: this.g.pluralRules,
			escape: r.escape,
			warn: (e) => n("war-tree-grid", e)
		});
	}
}, A = /* @__PURE__ */ new Map();
function j(e, t) {
	let n = `${e}|${JSON.stringify(t)}`, r = A.get(n);
	if (!r) {
		try {
			r = new Intl.NumberFormat(e, t);
		} catch {
			r = new Intl.NumberFormat("en", t);
		}
		A.set(n, r), A.size > 200 && A.delete(A.keys().next().value);
	}
	return r;
}
function M(e, t, n = {}) {
	if (e == null || e === "") return "";
	let r = typeof e == "number" ? e : Number(e);
	if (Number.isNaN(r)) return "";
	let { locale: i, ...a } = n;
	return j(i ?? t, a).format(r);
}
function N(e) {
	return e.replace(/\p{Nd}/gu, (e) => {
		let t = e.codePointAt(0), n = t;
		for (; /\p{Nd}/u.test(String.fromCodePoint(n - 1));) n--;
		return String((t - n) % 10);
	});
}
function P(e, t) {
	let n = N(e).trim();
	if (n === "") return null;
	let r = j(t, {}).formatToParts(12345.6), i = r.find((e) => e.type === "group")?.value ?? ",", a = r.find((e) => e.type === "decimal")?.value ?? ".", o = (e) => e.replace(/[\s   ']/g, " "), s = o(i), c = n.replace(/[−֊‒-―]/g, "-").replace(/[‎‏؜]/g, "").replace(/[^\d,.\s   '٫٬-]/g, "");
	c = o(c.replace(/٫/g, a).replace(/٬/g, i));
	let l = !1;
	if (c.startsWith("-") ? (l = !0, c = c.slice(1)) : /^\(.*\)$/.test(n) && (l = !0), c.includes("-")) return;
	let u = c.split(a);
	if (u.length > 2) return;
	let [d = "", f = ""] = u;
	if (f !== "" && !/^\d+$/.test(f)) return;
	let p = d;
	if (s === " " ? d.includes(" ") : d.includes(s)) {
		let e = d.split(s === " " ? " " : s), t = e[0];
		if (!/^\d{1,3}$/.test(t) || !e.slice(1).every((e) => /^\d{2,3}$/.test(e))) return;
		p = e.join("");
	} else if (!/^\d*$/.test(d)) return;
	if (p === "" && f === "") return;
	let m = Number(`${p || "0"}${f ? `.${f}` : ""}`);
	if (Number.isFinite(m)) return l ? -m : m;
}
var F = /^\d{4}-\d{2}-\d{2}$/, I = /* @__PURE__ */ new Map();
function L(e) {
	if (e == null || e === "") return;
	let t = e instanceof Date ? e : typeof e == "string" && F.test(e) ? /* @__PURE__ */ new Date(`${e}T00:00:00Z`) : new Date(e);
	return Number.isNaN(t.getTime()) ? void 0 : t;
}
var R = /* @__PURE__ */ new Set();
function z(e, t, n = {}, r = {}) {
	let i = L(e);
	if (!i) return "";
	let { locale: a, dateOnly: o, ...s } = n, c = o ?? (typeof e == "string" && F.test(e)), l = { ...s };
	l.dateStyle || l.timeStyle || Object.keys(s).length || Object.assign(l, {
		year: "numeric",
		month: "numeric",
		day: "numeric"
	}), l.timeZone = c ? "UTC" : s.timeZone ?? r.timeZone ?? "UTC";
	let u = s.calendar ?? r.calendar, d = (e) => {
		let n = e ? {
			...l,
			calendar: e
		} : l, r = `${a ?? t}|${JSON.stringify(n)}`, i = I.get(r);
		return i || (i = new Intl.DateTimeFormat(a ?? t, n), I.set(r, i), I.size > 200 && I.delete(I.keys().next().value)), i;
	};
	try {
		return d(u).format(i);
	} catch {
		u && !R.has(u) && (R.add(u), r.warn?.(`unsupported calendar "${u}"; using gregory`));
		try {
			return d("gregory").format(i);
		} catch {
			return "";
		}
	}
}
function B(e) {
	try {
		return new Intl.DateTimeFormat(e, {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
			timeZone: "UTC"
		}).formatToParts(new Date(Date.UTC(2001, 10, 23))).map((e) => e.type).filter((e) => e === "day" || e === "month" || e === "year");
	} catch {
		return [
			"year",
			"month",
			"day"
		];
	}
}
function V(e, t) {
	let n = N(e.trim()).split(/[^\d]+/).filter(Boolean);
	if (n.length !== 3) return;
	let r = B(t), i = {};
	r.forEach((e, t) => i[e] = Number(n[t]));
	let a = i.year;
	a < 100 && (a += 2e3);
	let o = new Date(Date.UTC(a, i.month - 1, i.day));
	if (o.getUTCFullYear() === a && o.getUTCMonth() === i.month - 1 && o.getUTCDate() === i.day) return o.toISOString().slice(0, 10);
}
var H = /* @__PURE__ */ new Set([
	"ar",
	"he",
	"fa",
	"ur",
	"ps",
	"sd",
	"yi",
	"dv",
	"ku",
	"ug"
]);
function U(e) {
	try {
		let t = new Intl.Locale(e), n = t.getTextInfo?.() ?? t.textInfo;
		if (n) return n.direction === "rtl" ? "rtl" : "ltr";
	} catch {}
	return H.has(e.split("-")[0].toLowerCase()) ? "rtl" : "ltr";
}
// packages/components/dist/components/tree-grid/tree-columns.js
var W = (e) => e === !0 || e === "left" || e === "start" ? "left" : e === "right" || e === "end" ? "right" : null, G = {
	text: {},
	number: { align: "end" },
	currency: { align: "end" },
	date: {},
	boolean: { align: "center" }
}, K = new Map(Object.entries(G));
function q(e, t, n = {}) {
	return K.has(e) && !n.override ? (n.warn?.(`column type "${e}" is already registered; pass override: true to replace it.`), !1) : (K.set(e, t), !0);
}
var J = /* @__PURE__ */ new Map([
	["compact", {
		rowHeight: 28,
		cellPadding: 4,
		target: 24
	}],
	["standard", {
		rowHeight: 36,
		cellPadding: 8,
		target: 32
	}],
	["comfortable", {
		rowHeight: 48,
		cellPadding: 12,
		target: 44
	}]
]), Y = () => Object.fromEntries(J);
function X(e, t) {
	J.set(e, t);
}
var Z = (e) => e ? J.get(e) : void 0, Q = (e) => e.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase(), $ = class {
	host;
	defs = [];
	defaultColumnWidth = 120;
	locale = "en";
	timeZone;
	calendar;
	warn;
	sizes = /* @__PURE__ */ new Map();
	hiddenUser = /* @__PURE__ */ new Set();
	autoHidden = /* @__PURE__ */ new Set();
	pins = /* @__PURE__ */ new Map();
	collapsed = /* @__PURE__ */ new Set();
	order = [];
	maxPinnedWidth = 1e400;
	responsive = !1;
	stateVersion = 1;
	onStateMigrate;
	columnTypes = {};
	stateTimer;
	byId = /* @__PURE__ */ new Map();
	parents = /* @__PURE__ */ new Map();
	warned = /* @__PURE__ */ new Set();
	constructor(e) {
		this.host = e;
	}
	idOf(e, t = 0) {
		return e.id ?? e.field ?? `col${t}`;
	}
	setDefs(e) {
		this.defs = e, this.byId.clear(), this.parents.clear();
		let t = [], n = (e, r) => e.forEach((e, i) => {
			let a = this.idOf(e, i);
			this.byId.set(a, e), this.parents.set(a, r), t.push(a), e.children && n(e.children, e), e.collapsed !== void 0 && !this.collapsedInit.has(a) && (this.collapsedInit.add(a), e.collapsed && this.collapsed.add(a)), e.children && e.collapsible && this.validateGroup(e, a);
		});
		n(e), this.order = t, this.host.changed();
	}
	collapsedInit = /* @__PURE__ */ new Set();
	validateGroup(e, t) {
		let n = e.children ?? [], r = n.some((e) => (e.showWhen ?? "always") !== "closed"), i = n.some((e) => (e.showWhen ?? "always") !== "open");
		r && i || this.host.warn(`column group "${t}" must keep at least one child visible in each state.`);
	}
	get(e) {
		return this.byId.get(e);
	}
	resolved(e) {
		let t = [], n = e.type ?? "text", r = /* @__PURE__ */ new Set();
		for (; n && !r.has(n);) {
			r.add(n);
			let e = this.columnTypes[n] ?? K.get(n);
			if (!e) {
				this.warned.has(n) || (this.warned.add(n), this.host.warn(`unknown column type "${n}"; using text.`));
				break;
			}
			t.unshift(e), n = e.extends ?? "";
		}
		let i = [...r].reverse().find((e) => e in G) ?? "text";
		return {
			...Object.assign({}, ...t.map((e) => {
				let t = { ...e };
				return delete t.extends, t;
			}), e),
			baseType: i
		};
	}
	isHidden(e) {
		let t = this.byId.get(e);
		if (this.hiddenUser.has(e) || this.autoHidden.has(e) || t.hidden && !this.shown.has(e)) return !0;
		let n = this.parents.get(e);
		if (n?.collapsible) {
			let e = this.collapsed.has(this.idOf(n)), r = t.showWhen ?? "always";
			if (e && r === "open" || !e && r === "closed") return !0;
		}
		return !1;
	}
	shown = /* @__PURE__ */ new Set();
	hiddenByGroup(e) {
		let t = this.byId.get(e), n = this.parents.get(e);
		if (!t || !n?.collapsible) return !1;
		let r = this.collapsed.has(this.idOf(n)), i = t.showWhen ?? "always";
		return r && i === "open" || !r && i === "closed";
	}
	leaves(e = !1) {
		let t = [], n = (r, i) => r.forEach((r, a) => {
			let o = this.idOf(r, a);
			r.children ? n(r.children, [...i, o]) : (e || !this.isHidden(o)) && t.push({
				id: o,
				def: r,
				path: i,
				field: r.field ?? o
			});
		});
		n(this.ordered(this.defs), []);
		let r = (e) => this.pinOf(e.id);
		return [
			...t.filter((e) => r(e) === "left"),
			...t.filter((e) => !r(e)),
			...t.filter((e) => r(e) === "right")
		];
	}
	ordered(e) {
		let t = (e, t) => {
			let n = this.order.indexOf(this.idOf(e, t));
			return n < 0 ? 1e6 + t : n;
		}, n = e.map((e, t) => ({
			def: e,
			i: t
		}));
		return n.sort((e, n) => t(e.def, e.i) - t(n.def, n.i)), n.map(({ def: e }) => e.children ? {
			...e,
			children: this.ordered(e.children)
		} : e);
	}
	pinOf(e) {
		return this.pins.has(e) ? this.pins.get(e) ?? null : W(this.byId.get(e)?.pinned);
	}
	minOf(e) {
		return e.minWidth ?? 40;
	}
	maxOf(e) {
		return e.maxWidth ?? 1e400;
	}
	clampWidth(e, t) {
		return Math.min(this.maxOf(e), Math.max(this.minOf(e), t));
	}
	layout(e) {
		let t = this.leaves(), n = /* @__PURE__ */ new Map(), r = [], i = 0;
		for (let e of t) {
			let t = this.resolved(e.def), a = this.sizes.get(e.id);
			if (a !== void 0) n.set(e.id, this.clampWidth(t, a));
			else if (t.flex && t.widthMode !== "fixed" && t.width === void 0) {
				r.push(e);
				continue;
			} else n.set(e.id, this.clampWidth(t, t.width ?? this.defaultColumnWidth));
			i += n.get(e.id);
		}
		let a = Math.max(0, e - i), o = [...r];
		for (;;) {
			let e = o.reduce((e, t) => e + (t.def.flex ?? 1), 0), t = !1;
			for (let r of [...o]) {
				let i = this.resolved(r.def), s = a * (r.def.flex ?? 1) / e, c = this.clampWidth(i, s);
				if (c !== s) {
					n.set(r.id, c), a -= c, o = o.filter((e) => e !== r), t = !0;
					break;
				}
			}
			if (!t) {
				for (let t of o) {
					let r = this.resolved(t.def);
					n.set(t.id, this.clampWidth(r, a * (t.def.flex ?? 1) / e));
				}
				break;
			}
			if (!o.length) break;
		}
		return {
			widths: n,
			scroll: [...n.values()].reduce((e, t) => e + t, 0) > e + .5
		};
	}
	groupCells(e) {
		let t = this.leaves(), n = [], r = 0, i = new Map(t.map((e, t) => [e.id, t])), a = (t, o, s) => {
			for (let [c, l] of this.ordered(t).entries()) {
				if (!l.children) continue;
				let t = this.idOf(l, c), u = this.leavesUnder(l).filter((e) => i.has(e));
				if (!u.length) continue;
				let d = u.map((e) => i.get(e)), f = Math.min(...d);
				n.push({
					id: t,
					def: l,
					depth: o,
					start: f,
					span: Math.max(...d) - f + 1,
					width: u.reduce((t, n) => t + (e.get(n) ?? 0), 0),
					path: s
				}), r = Math.max(r, o + 1), a(l.children, o + 1, [...s, t]);
			}
		};
		return a(this.defs, 0, []), {
			cells: n,
			depth: r
		};
	}
	leavesUnder(e) {
		let t = [], n = (e) => e.forEach((e, r) => e.children ? n(e.children) : t.push(this.idOf(e, r)));
		return n(e.children ?? []), t;
	}
	valueOf(e, t) {
		let n = this.resolved(e);
		return n.valueGetter ? n.valueGetter(t) : i(t, n.field ?? n.id ?? "");
	}
	text(e, t) {
		let n = this.resolved(e), i = this.valueOf(e, t);
		if (n.format) return n.format(i, t);
		if (n.valueFormatter) return n.valueFormatter(i, t);
		if (i == null) return "";
		switch (n.baseType) {
			case "number": return typeof i == "number" ? M(i, this.locale, n.numberFormat) : r(i);
			case "currency": return typeof i == "number" ? M(i, this.locale, {
				style: "currency",
				currency: n.currency ?? "USD",
				...n.numberFormat
			}) : r(i);
			case "date": return z(i, this.locale, n.dateFormat, {
				timeZone: this.timeZone,
				calendar: this.calendar,
				warn: this.warn
			});
			case "boolean": return i ? "Yes" : "No";
			default: return typeof i == "object" ? JSON.stringify(i) : r(i);
		}
	}
	alignOf(e) {
		return this.resolved(e).align ?? "start";
	}
	aggregateOf(e, t, n = 0) {
		let r = e.aggregate;
		if (!r) return;
		let i = Array.isArray(r) ? r[n] : r;
		if (!i) return;
		if (typeof i == "function") return i(t);
		let a = t.map((t) => this.valueOf(e, t)).filter((e) => typeof e == "number");
		switch (i) {
			case "count": return t.length;
			case "sum": return a.reduce((e, t) => e + t, 0);
			case "avg": return a.length ? a.reduce((e, t) => e + t, 0) / a.length : void 0;
			case "min": return a.length ? Math.min(...a) : void 0;
			case "max": return a.length ? Math.max(...a) : void 0;
			default: return;
		}
	}
	setWidth(e, t, n = "expand", r = 0) {
		let i = this.byId.get(e);
		if (!i) return 0;
		let a = this.resolved(i), o = this.layout(r || 1e9).widths.get(e) ?? this.defaultColumnWidth, s = this.clampWidth(a, t);
		if (this.sizes.set(e, s), n === "shift") {
			let t = this.leaves(), n = t[t.findIndex((t) => t.id === e) + 1];
			if (n) {
				let e = this.resolved(n.def), t = this.layout(r || 1e9).widths.get(n.id) ?? this.defaultColumnWidth;
				this.sizes.set(n.id, this.clampWidth(e, t - (s - o)));
			}
		}
		return this.stateChanged(), this.host.changed(), s;
	}
	canMove(e) {
		let t = this.byId.get(e);
		return !!t && t.reorderable !== !1 && !t.lockPosition;
	}
	move(e, t) {
		if (!this.canMove(e)) return !1;
		let n = this.siblingIds(e), r = n.indexOf(e);
		if (r < 0) return !1;
		let i = Math.max(0, Math.min(n.length - 1, t));
		if (n[i] && !this.canMove(n[i]) || i === r) return !1;
		let a = n.filter((t) => t !== e);
		a.splice(i, 0, e);
		let o = this.order.filter((e) => !n.includes(e));
		return this.order = [...o, ...a], this.host.emit("column-reorder", {
			id: e,
			from: r,
			to: i
		}), this.stateChanged(), this.host.changed(), !0;
	}
	siblingIds(e) {
		let t = this.parents.get(e)?.children ?? this.defs;
		return this.ordered(t).map((e, t) => this.idOf(e, t));
	}
	pin(e, t = "left") {
		let n = W(t) ?? "left";
		this.pins.set(e, n), this.enforcePinLimit(1e9), this.host.emit("column-pinned", {
			id: e,
			pinned: n
		}), this.stateChanged(), this.host.changed();
	}
	unpin(e) {
		this.pins.set(e, null), this.host.emit("column-pinned", {
			id: e,
			pinned: null
		}), this.stateChanged(), this.host.changed();
	}
	enforcePinLimit(e) {
		let t = this.layout(e).widths;
		for (;;) {
			let e = this.leaves().filter((e) => this.pinOf(e.id));
			if (e.reduce((e, n) => e + (t.get(n.id) ?? 0), 0) <= this.maxPinnedWidth || !e.length) return;
			let n = [...e].sort((e, t) => (e.def.priority ?? 0) - (t.def.priority ?? 0))[0];
			this.host.warn(`pinned columns exceed maxPinnedWidth; "${n.id}" is released.`), this.pins.set(n.id, null);
		}
	}
	isVisible(e) {
		return !this.isHidden(e);
	}
	setVisible(e, t) {
		let n = this.byId.get(e);
		if (!n) return !1;
		let r = n.children ? this.leavesUnder(n) : [e];
		if (!t && (n.hideable === !1 || !this.leaves().filter((e) => !r.includes(e.id)).length)) return !1;
		for (let e of r) t ? (this.hiddenUser.delete(e), this.byId.get(e)?.hidden && this.shown.add(e)) : (this.hiddenUser.add(e), this.shown.delete(e)), this.host.emit("column-visibility-change", {
			id: e,
			visible: t
		});
		return this.stateChanged(), this.host.changed(), !0;
	}
	groupState(e) {
		let t = this.byId.get(e);
		if (!t) return "none";
		let n = t.children ? this.leavesUnder(t) : [e];
		n.filter((e) => !this.isHidden(e) || this.hiddenByGroup(e)).length;
		let r = n.filter((e) => !this.isHidden(e)).length;
		return r === n.length ? "all" : r === 0 ? "none" : "some";
	}
	chooserItems(e = "") {
		let t = Q(e.trim()), n = [], r = (e, i) => this.ordered(e).forEach((e, a) => {
			let o = this.idOf(e, a), s = e.header ?? e.field ?? o, c = e.children, l = !t || Q(s).includes(t), u = c ? this.leavesUnder(e).some((e) => Q(this.byId.get(e)?.header ?? e).includes(t)) : !1;
			(l || u) && n.push({
				id: o,
				label: s,
				depth: i,
				state: this.groupState(o),
				group: !!c,
				byGroup: this.hiddenByGroup(o)
			}), c && r(c, i + 1);
		});
		return r(this.defs, 0), n;
	}
	toggleGroup(e) {
		if (!this.byId.get(e)?.collapsible) return !1;
		let t = !this.collapsed.has(e);
		return t ? this.collapsed.add(e) : this.collapsed.delete(e), this.host.emit("column-group-toggle", {
			id: e,
			collapsed: t
		}), this.stateChanged(), this.host.changed(), t;
	}
	applyResponsive(e) {
		if (!this.responsive) return this.autoHidden.size && this.autoHidden.clear(), [];
		let t = new Set(this.autoHidden);
		this.autoHidden.clear();
		let n = [...this.leaves()].sort((e, t) => (e.def.priority ?? 0) - (t.def.priority ?? 0)), r = () => this.leaves().reduce((e, t) => {
			let n = this.resolved(t.def);
			return e + (this.sizes.get(t.id) ?? n.width ?? this.minOf(n));
		}, 0);
		for (let t of n) {
			if (r() <= e || this.leaves().length <= 1) break;
			this.autoHidden.add(t.id);
		}
		let i = [...[...this.autoHidden].filter((e) => !t.has(e)), ...[...t].filter((e) => !this.autoHidden.has(e))];
		return i.length && this.host.emit("columns-auto-hidden", {
			ids: i,
			hidden: [...this.autoHidden]
		}), i;
	}
	getState() {
		let e = this.leaves(!0);
		return {
			version: this.stateVersion,
			columns: e.map((e) => ({
				id: e.id,
				...this.sizes.has(e.id) ? { width: this.sizes.get(e.id) } : {},
				hidden: this.hiddenUser.has(e.id),
				pinned: this.pinOf(e.id)
			})),
			order: [...this.order],
			collapsedGroups: [...this.collapsed]
		};
	}
	applyState(e) {
		let t = e, n = t.version ?? 0;
		n !== this.stateVersion && this.onStateMigrate && (t = this.onStateMigrate(e, n));
		let r = [];
		this.sizes.clear(), this.hiddenUser.clear(), this.pins = /* @__PURE__ */ new Map();
		for (let e of t.columns ?? []) this.byId.has(e.id) ? (e.width !== void 0 && this.sizes.set(e.id, e.width), e.hidden && this.hiddenUser.add(e.id), e.pinned !== void 0 && this.pins.set(e.id, e.pinned)) : r.push(e.id);
		return this.order = [...(t.order ?? []).filter((e) => this.byId.has(e)), ...this.order.filter((e) => !(t.order ?? []).includes(e))], this.collapsed = new Set((t.collapsedGroups ?? []).filter((e) => this.byId.has(e))), r.length && this.host.warn(`column state has unknown ids: ${r.join(", ")}.`), this.host.changed(), { ignored: r };
	}
	reset() {
		this.sizes.clear(), this.hiddenUser.clear(), this.autoHidden.clear(), this.pins = /* @__PURE__ */ new Map(), this.shown.clear(), this.collapsed = new Set([...this.byId].filter(([, e]) => e.collapsed).map(([e]) => e)), this.order = [], this.setDefs(this.defs), this.host.changed();
	}
	stateChanged() {
		clearTimeout(this.stateTimer), this.stateTimer = setTimeout(() => this.host.emit("column-state-change", this.getState()), 60);
	}
	dispose() {
		clearTimeout(this.stateTimer);
	}
}, ee = class {
	prefix = [0];
	constructor(e = []) {
		this.reset(e);
	}
	reset(e) {
		let t = Array(e.length + 1);
		t[0] = 0;
		for (let n = 0; n < e.length; n++) t[n + 1] = t[n] + e[n];
		this.prefix = t;
	}
	get count() {
		return this.prefix.length - 1;
	}
	get total() {
		return this.prefix[this.prefix.length - 1];
	}
	offset(e) {
		return this.prefix[Math.max(0, Math.min(e, this.count))];
	}
	heightOf(e) {
		return this.prefix[e + 1] - this.prefix[e];
	}
	indexAt(e) {
		let t = 0, n = this.count - 1;
		for (; t < n;) {
			let r = t + n + 1 >> 1;
			this.prefix[r] <= e ? t = r : n = r - 1;
		}
		return Math.max(0, t);
	}
};
export { Z as a, O as c, U as d, V as f, y as h, X as i, k as l, T as m, ee as n, Y as o, P as p, q as r, E as s, $ as t, M as u };
