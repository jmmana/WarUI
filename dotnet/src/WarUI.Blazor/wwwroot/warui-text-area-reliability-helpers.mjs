import { t as e } from "./warui-rolldown-runtime.mjs";
// packages/components/dist/components/text-area/text-area-reliability-core.js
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
var o = 5e4;
function s(e) {
	return e === "head-tail" || e === "stride" || e === "summary" || e === "none" ? e : "none";
}
function c(e) {
	if (!e) return 0;
	let t = 1;
	for (let n = 0; n < e.length; n += 1) e.charCodeAt(n) === 10 && (t += 1);
	return t;
}
function l(e, t = {}) {
	let n = typeof e == "string" ? e : "", r = n.length, i = c(n), a = t.maxPoints, l = typeof a == "number" && Number.isFinite(a) && a > 0, u = l ? Math.max(1, Math.floor(a)) : o, d = s(t.sampling), f = !!t.windowing;
	if (r === 0 || !(r > u || l && i > u || d !== "none" && r > u) && !f) return {
		totalChars: r,
		totalLines: i,
		shownChars: r,
		shownLines: i,
		hiddenChars: 0,
		hiddenLines: 0,
		method: f ? "windowing" : d,
		summarized: !1,
		previewText: n,
		windowStartOffset: 0,
		windowEndOffset: r,
		accuracyRule: "Exact mode: all characters and lines are rendered without reduction."
	};
	if (f && r <= u) return {
		totalChars: r,
		totalLines: i,
		shownChars: r,
		shownLines: i,
		hiddenChars: 0,
		hiddenLines: 0,
		method: "windowing",
		summarized: !1,
		previewText: n,
		windowStartOffset: 0,
		windowEndOffset: r,
		accuracyRule: "Windowing enabled: full dataset fits within maxPoints budget."
	};
	let p = f || d === "none" ? "windowing" : d;
	if (p === "head-tail") {
		let e = Math.max(1, Math.floor(u / 2)), t = `${n.slice(0, e)}\n…\n${n.slice(Math.max(e, r - (u - e)))}`, a = Math.min(r, u), o = Math.min(i, c(t));
		return {
			totalChars: r,
			totalLines: i,
			shownChars: a,
			shownLines: o,
			hiddenChars: Math.max(0, r - a),
			hiddenLines: Math.max(0, i - o),
			method: "head-tail",
			summarized: !0,
			previewText: t,
			windowStartOffset: 0,
			windowEndOffset: r,
			accuracyRule: "Head-tail sampling preserves the leading and trailing slices up to maxPoints."
		};
	}
	if (p === "stride") {
		let e = Math.max(1, Math.ceil(r / u)), t = "";
		for (let i = 0; i < r && t.length < u; i += e) t += n[i] ?? "";
		let a = t.length, o = Math.min(i, c(t));
		return {
			totalChars: r,
			totalLines: i,
			shownChars: a,
			shownLines: o,
			hiddenChars: Math.max(0, r - a),
			hiddenLines: Math.max(0, i - o),
			method: "stride",
			summarized: !0,
			previewText: t,
			windowStartOffset: 0,
			windowEndOffset: r,
			accuracyRule: "Uniform stride sampling selects every Nth character to bound DOM work."
		};
	}
	if (p === "summary") {
		let e = Math.min(u, Math.min(240, r)), t = n.slice(0, e), a = Math.min(i, c(t));
		return {
			totalChars: r,
			totalLines: i,
			shownChars: e,
			shownLines: a,
			hiddenChars: Math.max(0, r - e),
			hiddenLines: Math.max(0, i - a),
			method: "summary",
			summarized: !0,
			previewText: t,
			windowStartOffset: 0,
			windowEndOffset: e,
			accuracyRule: "Aggregate summary reports exact total counts while rendering a short excerpt."
		};
	}
	let m = Math.max(0, Math.min(r, Math.floor(t.anchorOffset ?? 0))), h = Math.floor(u / 2), g = Math.max(0, m - h), _ = Math.min(r, g + u);
	_ - g < u && (g = Math.max(0, _ - u));
	let v = n.slice(g, _), y = v.length, b = Math.min(i, c(v));
	return {
		totalChars: r,
		totalLines: i,
		shownChars: y,
		shownLines: b,
		hiddenChars: Math.max(0, r - y),
		hiddenLines: Math.max(0, i - b),
		method: "windowing",
		summarized: !0,
		previewText: v,
		windowStartOffset: g,
		windowEndOffset: _,
		accuracyRule: "Viewport/caret windowing renders only maxPoints characters around the active position."
	};
}
function u(e, t, n = 0) {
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
function d(e, t) {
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
function f(e, t) {
	if (typeof t == "string") return t;
	if (typeof t.value == "string") return t.value;
	if (typeof t.append == "string") return `${e}${t.append}`;
	if (typeof t.text == "string") {
		let n = Math.max(0, Math.min(e.length, t.start ?? e.length)), r = Math.max(n, Math.min(e.length, t.end ?? n));
		return `${e.slice(0, n)}${t.text}${e.slice(r)}`;
	}
	return e;
}
var p = /* @__PURE__ */ new WeakMap();
function m(e) {
	let t = p.get(e);
	return t || (t = {
		resizeObserver: null,
		resizeCallbacks: /* @__PURE__ */ new Map(),
		intersectionObserver: null,
		intersectionCallbacks: /* @__PURE__ */ new Map()
	}, p.set(e, t)), t;
}
function h(e, t) {
	if (typeof ResizeObserver > "u") return () => {};
	let n = m(e.ownerDocument);
	return n.resizeObserver ||= new ResizeObserver((e) => {
		for (let t of e) {
			let e = n.resizeCallbacks.get(t.target);
			e && e(t);
		}
	}), n.resizeCallbacks.set(e, t), n.resizeObserver.observe(e), () => {
		n.resizeCallbacks.delete(e), n.resizeObserver?.unobserve(e), n.resizeCallbacks.size === 0 && (n.resizeObserver?.disconnect(), n.resizeObserver = null);
	};
}
function g(e, t) {
	if (typeof IntersectionObserver > "u") return t(!0), () => {};
	let n = m(e.ownerDocument);
	return n.intersectionObserver ||= new IntersectionObserver((e) => {
		for (let t of e) {
			let e = n.intersectionCallbacks.get(t.target);
			e && e(t.isIntersecting || t.intersectionRatio > 0);
		}
	}), n.intersectionCallbacks.set(e, t), n.intersectionObserver.observe(e), () => {
		n.intersectionCallbacks.delete(e), n.intersectionObserver?.unobserve(e), n.intersectionCallbacks.size === 0 && (n.intersectionObserver?.disconnect(), n.intersectionObserver = null);
	};
}
var _ = 64, v = /* @__PURE__ */ new Map();
function y(e, t) {
	if (v.has(e)) return v.get(e);
	if (v.size >= _) {
		let e = v.keys().next().value;
		e !== void 0 && v.delete(e);
	}
	let n = t();
	return v.set(e, n), n;
}
function b(e, t) {
	return y(`num:${e}:${t ? JSON.stringify(t) : ""}`, () => new Intl.NumberFormat(e, t));
}
function x(e, t) {
	return y(`pl:${e}:${t ? JSON.stringify(t) : ""}`, () => new Intl.PluralRules(e, t));
}
function S(e = globalThis.document) {
	let t = e ? p.get(e) : void 0;
	return {
		resizeObserverCount: +!!t?.resizeObserver,
		intersectionObserverCount: +!!t?.intersectionObserver,
		observedResizeTargets: t?.resizeCallbacks.size ?? 0,
		observedIntersectionTargets: t?.intersectionCallbacks.size ?? 0,
		cachedFormatterCount: v.size
	};
}
async function C(e, t) {
	if (typeof t == "function") return t(e);
	switch (e) {
		case "editing": return import("./warui-text-area-editing-helpers.mjs").then((e) => e.t);
		case "collaboration": return import("./warui-text-area-collaboration-helpers.mjs").then((e) => e.t);
		case "import-export": return import("./warui-text-area-i18n-helpers.mjs").then((e) => e.t);
		case "diagnostics": return Promise.resolve().then(() => N);
	}
}
function w(e) {
	return e instanceof Error && e.message.trim() ? e.message.trim() : typeof e == "string" && e.trim() ? e.trim() : "Unexpected component error";
}
function T(e) {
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
function E(e) {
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
function D(e) {
	return e === "auto" || e === "observer" || e === "compact" || e === "none" ? e : "auto";
}
function O(e) {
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
function k(e, t = 280) {
	if (e <= 0) return "compact";
	let n = Math.max(120, t);
	return e < n ? "compact" : e < Math.max(n + 120, 480) ? "medium" : "full";
}
var A = 50, j = /* @__PURE__ */ Object.freeze([
	"Grapheme counting uses Intl.Segmenter when available and falls back to Unicode code-point iteration in older JS engines.",
	"Date and number punctuation can vary slightly across ICU versions unless fixedLocale and explicit timeZone are provided.",
	"Animation and debounce tests should inject clock() or fake timers and set motion=\"reduce\" for deterministic completion."
]), M = Object.freeze([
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
]), N = /* @__PURE__ */ e({
	DEFAULT_COMPACT_WIDTH_PX: () => 280,
	DEFAULT_LARGE_DATA_THRESHOLD: () => o,
	DEFAULT_MEDIUM_WIDTH_PX: () => 480,
	DEFAULT_RENDER_BUDGET_MS: () => 16,
	MAX_EVENT_LOG_ENTRIES: () => 50,
	WAR_TEXT_AREA_ENGINE_NOTES: () => j,
	WAR_TEXT_AREA_REFERENCE_STATES: () => M,
	applyIncrementalPatch: () => f,
	computeIncrementalDiff: () => d,
	createPerfTracker: () => n,
	formatBoundaryError: () => w,
	getSharedNumberFormatter: () => b,
	getSharedObserverStats: () => S,
	getSharedPluralRules: () => x,
	loadTextAreaFeatureModule: () => C,
	normalizeRenderBudget: () => r,
	normalizeResizeMode: () => D,
	normalizeSamplingMode: () => s,
	observeSharedIntersection: () => g,
	observeSharedResize: () => h,
	parseMinSizeConstraint: () => O,
	recordRenderSample: () => i,
	resolveContainerTier: () => k,
	sanitizeNumericConstraint: () => E,
	sanitizeTextAreaValueInput: () => T,
	snapshotPerfMetrics: () => a,
	summarizeLargeText: () => l,
	windowLineSlice: () => u
});
export { T as C, u as E, E as S, l as T, g as _, M as a, i as b, n as c, S as d, x as f, s as g, D as h, j as i, w as l, r as m, t as n, f as o, C as p, A as r, d as s, o as t, b as u, h as v, a as w, k as x, O as y };
