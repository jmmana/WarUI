import { t as e } from "./warui-rolldown-runtime.mjs";
// packages/components/dist/components/text-area/text-area-reliability-perf.js
var t = 16;
function n() {
	return {
		lastRenderMs: 0,
		totalRenderMs: 0,
		maxRenderMs: 0,
		renderCount: 0,
		overBudgetCount: 0,
		layoutReadCount: 0,
		batchedUpdates: 0,
		yieldedFrames: 0
	};
}
function r(e) {
	let t = typeof e == "number" ? e : Number(e);
	return Number.isFinite(t) && t > 0 ? t : 16;
}
function i(e, t, n) {
	let r = Number.isFinite(t) && t >= 0 ? t : 0;
	e.lastRenderMs = r, e.totalRenderMs += r, r > e.maxRenderMs && (e.maxRenderMs = r), e.renderCount += 1;
	let i = r > n;
	return i && (e.overBudgetCount += 1), !i;
}
function a(e, t) {
	let n = r(t), i = e.renderCount > 0 ? e.totalRenderMs / e.renderCount : 0;
	return {
		renderBudgetMs: n,
		lastRenderMs: Math.round(e.lastRenderMs * 1e3) / 1e3,
		avgRenderMs: Math.round(i * 1e3) / 1e3,
		maxRenderMs: Math.round(e.maxRenderMs * 1e3) / 1e3,
		renderCount: e.renderCount,
		overBudgetCount: e.overBudgetCount,
		layoutReadCount: e.layoutReadCount,
		batchedUpdates: e.batchedUpdates,
		yieldedFrames: e.yieldedFrames,
		withinBudget: e.lastRenderMs <= n
	};
}
// packages/components/dist/components/text-area/text-area-reliability-sampling.js
function o(e, t, n, r) {
	let i = Math.max(1, Math.floor(t / 2)), a = `${e.slice(0, i)}\n…\n${e.slice(Math.max(i, n - (t - i)))}`, o = Math.min(n, t), s = Math.min(r, u(a));
	return {
		totalChars: n,
		totalLines: r,
		shownChars: o,
		shownLines: s,
		hiddenChars: Math.max(0, n - o),
		hiddenLines: Math.max(0, r - s),
		method: "head-tail",
		summarized: !0,
		previewText: a,
		windowStartOffset: 0,
		windowEndOffset: n,
		accuracyRule: "Head-tail sampling preserves the leading and trailing slices up to maxPoints."
	};
}
function s(e, t, n, r) {
	let i = Math.max(1, Math.ceil(n / t)), a = "";
	for (let r = 0; r < n && a.length < t; r += i) a += e[r] ?? "";
	let o = a.length, s = Math.min(r, u(a));
	return {
		totalChars: n,
		totalLines: r,
		shownChars: o,
		shownLines: s,
		hiddenChars: Math.max(0, n - o),
		hiddenLines: Math.max(0, r - s),
		method: "stride",
		summarized: !0,
		previewText: a,
		windowStartOffset: 0,
		windowEndOffset: n,
		accuracyRule: "Uniform stride sampling selects every Nth character to bound DOM work."
	};
}
function c(e, t, n, r) {
	let i = Math.min(t, Math.min(240, n)), a = e.slice(0, i), o = Math.min(r, u(a));
	return {
		totalChars: n,
		totalLines: r,
		shownChars: i,
		shownLines: o,
		hiddenChars: Math.max(0, n - i),
		hiddenLines: Math.max(0, r - o),
		method: "summary",
		summarized: !0,
		previewText: a,
		windowStartOffset: 0,
		windowEndOffset: i,
		accuracyRule: "Aggregate summary reports exact total counts while rendering a short excerpt."
	};
}
function l(e, t, n, r, i) {
	let a = Math.max(0, Math.min(n, Math.floor(i ?? 0))), o = Math.floor(t / 2), s = Math.max(0, a - o), c = Math.min(n, s + t);
	c - s < t && (s = Math.max(0, c - t));
	let l = e.slice(s, c), d = l.length, f = Math.min(r, u(l));
	return {
		totalChars: n,
		totalLines: r,
		shownChars: d,
		shownLines: f,
		hiddenChars: Math.max(0, n - d),
		hiddenLines: Math.max(0, r - f),
		method: "windowing",
		summarized: !0,
		previewText: l,
		windowStartOffset: s,
		windowEndOffset: c,
		accuracyRule: "Viewport/caret windowing renders only maxPoints characters around the active position."
	};
}
function u(e) {
	if (!e) return 0;
	let t = 1;
	for (let n = 0; n < e.length; n += 1) e.charCodeAt(n) === 10 && (t += 1);
	return t;
}
// packages/components/dist/components/text-area/text-area-reliability-large-data.js
var d = 5e4;
function f(e) {
	return e === "head-tail" || e === "stride" || e === "summary" || e === "none" ? e : "none";
}
function p(e) {
	let t = typeof e == "number" && Number.isFinite(e) && e > 0;
	return {
		limit: t ? Math.max(1, Math.floor(e)) : d,
		hasExplicitMax: t
	};
}
function m(e, t, n, r, i) {
	return e > n || r && t > n || i !== "none" && e > n;
}
function h(e, t, n) {
	let { limit: r, hasExplicitMax: i } = p(e.maxPoints), a = f(e.sampling);
	return {
		limit: r,
		requestedSampling: a,
		useWindowing: !!e.windowing,
		needsReduction: m(t, n, r, i, a)
	};
}
function g(e, t, n, r) {
	return {
		totalChars: e.length,
		totalLines: t,
		shownChars: e.length,
		shownLines: t,
		hiddenChars: 0,
		hiddenLines: 0,
		method: n,
		summarized: !1,
		previewText: e,
		windowStartOffset: 0,
		windowEndOffset: e.length,
		accuracyRule: r
	};
}
function _(e, t = {}) {
	let n = typeof e == "string" ? e : "", r = n.length, i = u(n), { limit: a, requestedSampling: d, useWindowing: f, needsReduction: p } = h(t, r, i);
	if (r === 0 || !p && !f) return g(n, i, f ? "windowing" : d, "Exact mode: all characters and lines are rendered without reduction.");
	if (f && r <= a) return g(n, i, "windowing", "Windowing enabled: full dataset fits within maxPoints budget.");
	switch (f ? "windowing" : d) {
		case "head-tail": return o(n, a, r, i);
		case "stride": return s(n, a, r, i);
		case "summary": return c(n, a, r, i);
		default: return l(n, a, r, i, t.anchorOffset);
	}
}
function v(e, t, n = 0) {
	let r = e.length;
	if (t <= 0 || r <= t) return {
		items: e,
		startIndex: 0,
		endIndex: r,
		total: r,
		windowed: !1
	};
	let i = Math.max(0, Math.min(r - 1, n)), a = Math.floor(t / 2), o = Math.max(0, i - a), s = Math.min(r, o + t);
	return s - o < t && (o = Math.max(0, s - t)), {
		items: e.slice(o, s),
		startIndex: o,
		endIndex: s,
		total: r,
		windowed: !0
	};
}
// packages/components/dist/components/text-area/text-area-reliability-incremental.js
function y(e, t) {
	if (e === t) return {
		start: 0,
		end: 0,
		inserted: "",
		changed: !1
	};
	let n = 0, r = Math.min(e.length, t.length);
	for (; n < r && e.charCodeAt(n) === t.charCodeAt(n);) n += 1;
	let i = e.length, a = t.length;
	for (; i > n && a > n && e.charCodeAt(i - 1) === t.charCodeAt(a - 1);) --i, --a;
	return {
		start: n,
		end: a,
		inserted: t.slice(n, a),
		changed: !0
	};
}
function b(e, t) {
	if (typeof t == "string") return t;
	if (typeof t.value == "string") return t.value;
	if (typeof t.append == "string") return `${e}${t.append}`;
	if (typeof t.text == "string") {
		let n = Math.max(0, Math.min(e.length, t.start ?? e.length)), r = Math.max(n, Math.min(e.length, t.end ?? n));
		return `${e.slice(0, n)}${t.text}${e.slice(r)}`;
	}
	return e;
}
// packages/components/dist/components/text-area/text-area-reliability-shared-observers.js
var x = /* @__PURE__ */ new WeakMap();
function S(e) {
	let t = x.get(e);
	return t || (t = {
		resizeObserver: null,
		resizeCallbacks: /* @__PURE__ */ new Map(),
		intersectionObserver: null,
		intersectionCallbacks: /* @__PURE__ */ new Map()
	}, x.set(e, t)), t;
}
function C(e, t) {
	if (typeof ResizeObserver > "u") return () => {};
	let n = S(e.ownerDocument);
	return n.resizeObserver ||= new ResizeObserver((e) => {
		for (let t of e) {
			let e = n.resizeCallbacks.get(t.target);
			e && e(t);
		}
	}), n.resizeCallbacks.set(e, t), n.resizeObserver.observe(e), () => {
		n.resizeCallbacks.delete(e), n.resizeObserver?.unobserve(e), n.resizeCallbacks.size === 0 && (n.resizeObserver?.disconnect(), n.resizeObserver = null);
	};
}
function w(e, t) {
	if (typeof IntersectionObserver > "u") return t(!0), () => {};
	let n = S(e.ownerDocument);
	return n.intersectionObserver ||= new IntersectionObserver((e) => {
		for (let t of e) {
			let e = n.intersectionCallbacks.get(t.target);
			e && e(t.isIntersecting || t.intersectionRatio > 0);
		}
	}), n.intersectionCallbacks.set(e, t), n.intersectionObserver.observe(e), () => {
		n.intersectionCallbacks.delete(e), n.intersectionObserver?.unobserve(e), n.intersectionCallbacks.size === 0 && (n.intersectionObserver?.disconnect(), n.intersectionObserver = null);
	};
}
var T = 64, E = /* @__PURE__ */ new Map();
function D(e, t) {
	if (E.has(e)) return E.get(e);
	if (E.size >= T) {
		let e = E.keys().next().value;
		e !== void 0 && E.delete(e);
	}
	let n = t();
	return E.set(e, n), n;
}
function O(e, t) {
	return D(`num:${e}:${t ? JSON.stringify(t) : ""}`, () => new Intl.NumberFormat(e, t));
}
function k(e, t) {
	return D(`pl:${e}:${t ? JSON.stringify(t) : ""}`, () => new Intl.PluralRules(e, t));
}
function A(e = globalThis.document) {
	let t = e ? x.get(e) : void 0;
	return {
		resizeObserverCount: +!!t?.resizeObserver,
		intersectionObserverCount: +!!t?.intersectionObserver,
		observedResizeTargets: t?.resizeCallbacks.size ?? 0,
		observedIntersectionTargets: t?.intersectionCallbacks.size ?? 0,
		cachedFormatterCount: E.size
	};
}
// packages/components/dist/components/text-area/text-area-reliability-boundary.js
async function j(e, t) {
	if (typeof t == "function") return t(e);
	switch (e) {
		case "editing": return import("./warui-text-area-editing-helpers.mjs").then((e) => e.t);
		case "collaboration": return import("./warui-text-area-collaboration-helpers.mjs").then((e) => e.t);
		case "import-export": return import("./warui-text-area-i18n-helpers.mjs").then((e) => e.t);
		case "diagnostics": return Promise.resolve().then(() => V);
	}
}
function M(e) {
	return e instanceof Error && e.message.trim() ? e.message.trim() : typeof e == "string" && e.trim() ? e.trim() : "Unexpected component error";
}
function N(e) {
	return e == null ? {
		value: "",
		invalidReason: null
	} : typeof e == "string" ? {
		value: e,
		invalidReason: null
	} : typeof e == "number" ? Number.isFinite(e) ? {
		value: String(e),
		invalidReason: null
	} : {
		value: "",
		invalidReason: "Non-finite numeric value"
	} : {
		value: "",
		invalidReason: "Unsupported non-string value"
	};
}
function P(e) {
	if (e == null || e === "") return {
		value: void 0,
		invalidReason: null
	};
	let t = typeof e == "number" ? e : Number(e);
	return !Number.isFinite(t) || t < 0 ? {
		value: void 0,
		invalidReason: "Invalid negative or NaN limit"
	} : {
		value: t,
		invalidReason: null
	};
}
function F(e) {
	return e === "auto" || e === "observer" || e === "compact" || e === "none" ? e : "auto";
}
function I(e) {
	let t = (e ?? "").trim();
	if (!t) return {
		minWidthPx: 280,
		minHeightPx: 0
	};
	let n = t.split(/[\sx,]+/i).filter(Boolean), r = (e, t) => {
		if (!e) return t;
		let n = Number.parseFloat(e);
		return !Number.isFinite(n) || n < 0 ? t : e.toLowerCase().endsWith("rem") ? n * 16 : n;
	};
	return {
		minWidthPx: r(n[0], 280),
		minHeightPx: r(n[1], 0)
	};
}
function L(e, t = 280) {
	if (e <= 0) return "compact";
	let n = Math.max(120, t);
	return e < n ? "compact" : e < Math.max(n + 120, 480) ? "medium" : "full";
}
// packages/components/dist/components/text-area/text-area-reliability-diagnostics.js
var R = 50, z = /* @__PURE__ */ Object.freeze([
	"Grapheme counting uses Intl.Segmenter when available and falls back to Unicode code-point iteration in older JS engines.",
	"Date and number punctuation can vary slightly across ICU versions unless fixedLocale and explicit timeZone are provided.",
	"Animation and debounce tests should inject clock() or fake timers and set motion=\"reduce\" for deterministic completion."
]), B = Object.freeze([
	{
		id: "default",
		label: "Default",
		description: "Resting outlined field with label and placeholder.",
		attributes: {
			label: "Notes",
			placeholder: "Enter notes…",
			variant: "outlined"
		},
		value: ""
	},
	{
		id: "filled",
		label: "Filled",
		description: "Field populated with multi-line text and counter.",
		attributes: {
			label: "Notes",
			"show-count": !0
		},
		value: "Line one\nLine two with details."
	},
	{
		id: "disabled",
		label: "Disabled",
		description: "Non-interactive disabled field with reason.",
		attributes: {
			label: "Notes",
			disabled: !0,
			"disabled-reason": "Locked for review"
		},
		value: "Locked content"
	},
	{
		id: "readonly",
		label: "Read only",
		description: "Focusable non-editable field.",
		attributes: {
			label: "Summary",
			readonly: !0
		},
		value: "Read-only summary text"
	},
	{
		id: "error",
		label: "Validation error",
		description: "Field displaying an explicit validation error.",
		attributes: {
			label: "Description",
			error: "Description is required"
		},
		value: ""
	},
	{
		id: "warning",
		label: "Warning",
		description: "Field with non-blocking warning guidance.",
		attributes: {
			label: "Description",
			warn: "Approaching recommended length"
		},
		value: "Draft text"
	},
	{
		id: "success",
		label: "Success",
		description: "Field showing valid confirmation feedback.",
		attributes: {
			label: "Description",
			success: "Looks good"
		},
		value: "Verified entry"
	},
	{
		id: "loading",
		label: "Loading",
		description: "Async loading state with status announcement.",
		attributes: {
			label: "Description",
			loading: !0
		},
		value: ""
	},
	{
		id: "empty",
		label: "Empty state",
		description: "Designed empty state with guidance message.",
		attributes: {
			label: "Description",
			"empty-message": "No content yet. Start typing below."
		},
		value: ""
	},
	{
		id: "partial",
		label: "Partial data",
		description: "Partial data notice while remaining chunks load.",
		attributes: {
			label: "Transcript",
			partial: !0
		},
		value: "First segment received…"
	},
	{
		id: "invalid-data",
		label: "Invalid data",
		description: "Invalid data state with recovery guidance.",
		attributes: {
			label: "Payload",
			invalid: !0,
			"invalid-message": "Payload contains invalid values."
		},
		value: "NaN"
	},
	{
		id: "compact",
		label: "Compact container",
		description: "Compact responsive tier for narrow containers.",
		attributes: {
			label: "Compact note",
			"resize-mode": "compact",
			"show-count": !0
		},
		value: "Compact text"
	},
	{
		id: "rtl",
		label: "RTL layout",
		description: "Right-to-left directional layout.",
		attributes: {
			label: "ملاحظات",
			dir: "rtl",
			lang: "ar"
		},
		value: "نص تجريبي"
	},
	{
		id: "high-contrast",
		label: "High contrast",
		description: "High-contrast theme with forced colors preview.",
		attributes: {
			label: "Accessible note",
			theme: "high-contrast",
			"forced-colors": !0
		},
		value: "High contrast content"
	}
]), V = /* @__PURE__ */ e({
	DEFAULT_COMPACT_WIDTH_PX: () => 280,
	DEFAULT_LARGE_DATA_THRESHOLD: () => d,
	DEFAULT_MEDIUM_WIDTH_PX: () => 480,
	DEFAULT_RENDER_BUDGET_MS: () => 16,
	MAX_EVENT_LOG_ENTRIES: () => 50,
	WAR_TEXT_AREA_ENGINE_NOTES: () => z,
	WAR_TEXT_AREA_REFERENCE_STATES: () => B,
	applyIncrementalPatch: () => b,
	computeIncrementalDiff: () => y,
	createPerfTracker: () => n,
	formatBoundaryError: () => M,
	getLargeTextSummary: () => _,
	getSharedNumberFormatter: () => O,
	getSharedObserverStats: () => A,
	getSharedPluralRules: () => k,
	loadTextAreaFeatureModule: () => j,
	normalizeRenderBudget: () => r,
	normalizeResizeMode: () => F,
	normalizeSamplingMode: () => f,
	observeSharedIntersection: () => w,
	observeSharedResize: () => C,
	parseMinSizeConstraint: () => I,
	recordRenderSample: () => i,
	resolveContainerTier: () => L,
	sanitizeNumericConstraint: () => P,
	sanitizeTextAreaValueInput: () => N,
	snapshotPerfMetrics: () => a,
	summarizeLargeText: () => _,
	windowLineSlice: () => v
});
export { a as C, i as E, t as S, r as T, y as _, L as a, v as b, j as c, w as d, C as f, b as g, k as h, I as i, P as l, A as m, z as n, F as o, O as p, B as r, M as s, R as t, N as u, d as v, n as w, f as x, _ as y };
