import { n as e, t } from "./warui-features2.mjs";
import { a as n, t as r } from "./warui-lit-html.mjs";
import { r as i } from "./warui-lit.mjs";
import { t as a } from "./warui-style-map.mjs";
import { t as o } from "./warui-repeat.mjs";
import { t as s } from "./warui-war-element.mjs";
import { a as c, t as l } from "./warui-features.mjs";
import { t as u } from "./warui-registration.mjs";
import { t as d } from "./warui-if-defined.mjs";
import { n as f } from "./warui-unsafe-html.mjs";
import { t as p } from "./warui-errors.mjs";
// packages/components/dist/components/data-view/data-view-host.js
function m(e) {
	return e;
}
function h(e) {
	return e;
}
// packages/components/dist/components/data-view/data-view-facets-search-layout.js
function g(e) {
	let n = e.getQueryState();
	e.onQueryStateChange?.(n), e.emit("query-state-change", n);
	let r = e.urlSync;
	if (r?.enabled === !1 || !r || typeof history > "u") return;
	let i = r.paramPrefix ?? "dv.", a = new URLSearchParams(location.search);
	for (let e of [...a.keys()]) e.startsWith(i) && a.delete(e);
	let o = n.sort.length || n.search || n.scope || Object.keys(n.facets).length || n.expression ? [a.toString(), t.serializeQueryState?.(n, i) ?? ""].filter(Boolean).join("&") : a.toString(), s = `${location.pathname}${o ? `?${o}` : ""}${location.hash}`;
	r.mode === "replace" ? history.replaceState(null, "", s) : history.pushState(null, "", s);
}
function _(e) {
	return structuredClone(e.facetState);
}
function ee(n, r, i, a = "api") {
	if (!n.facets.find((t) => e(t) === r)) {
		console.warn(`WarDataView: unknown facet "${r}"`);
		return;
	}
	let o = n.getFilters(), s = { ...n.facetState };
	if (i === null || !(t.isFacetActive?.(i) ?? !!i) ? delete s[r] : s[r] = i, JSON.stringify(s) === JSON.stringify(o)) return;
	n.facetState = s;
	let c = {
		filters: n.getFilters(),
		previousFilters: o,
		source: a
	};
	n.onFilterChange?.(c), n.emit("filter-change", c);
}
function te(e) {
	return e.renderFeature("facets");
}
function ne(e) {
	return e.itemCount;
}
function re(e, t, n = "api") {
	clearTimeout(e.searchTimer);
	let r = t;
	r.length > 500 && (console.warn("WarDataView: search query truncated to 500 characters"), r = r.slice(0, 500)), e.searchDraft = r;
	let i = e.searchText;
	if (i === r) return;
	e.searchText = r;
	let a = {
		query: r,
		previousQuery: i,
		source: n
	};
	e.onSearchChange?.(a), e.emit("search-change", a);
}
function ie(e) {
	e.setSearch("", "api");
}
function ae(e) {
	e.searchDraft !== e.searchText && e.setSearch(e.searchDraft, "user");
}
function oe(e, t) {
	let n = e.searchScope;
	if (n === t) return;
	e.searchScope = t;
	let r = {
		scope: t,
		previousScope: n
	};
	e.onSearchScopeChange?.(r), e.emit("search-scope-change", r);
}
function se(e) {
	return e.searchFields?.map((e) => typeof e == "string" ? { field: e } : e);
}
function ce(e, t) {
	e.searchDraft = t, e.onSearchInput?.({ query: t }), clearTimeout(e.searchTimer), e.searchOnEnter || (t === "" || e.searchDebounceMs <= 0 ? e.setSearch(t, "user") : e.searchTimer = setTimeout(() => e.setSearch(t, "user"), e.searchDebounceMs));
}
function v(e) {
	return e.renderFeature("search");
}
function y(e) {
	e.setSearch("", "api"), e.filter = void 0, e.filterExpression = void 0, e.updateComplete.then(() => {
		e.shadowRoot?.querySelector("[data-war-row][data-key]")?.focus();
	});
}
function b(e) {
	let r = e.layoutSkeletonTemplates?.[e.layout] ?? e.skeletonTemplate ?? t.defaultSkeleton?.(e);
	if (!r) return n`<div role="status">
      ${e.safeTemplate(e.loadingTemplate)}
    </div>`;
	let i = e.skeletonCount === "auto" ? Math.max(1, Math.min(e.pageSize || 10, 12)) : Math.max(0, Number(e.skeletonCount) || 0);
	return n`<div
    role="status"
    part="skeletons"
    data-animation=${e.skeletonAnimation}
  >
    <span class="war-visually-hidden">Loading</span>
    ${Array.from({ length: i }, (t, i) => n`<div aria-hidden="true" part="skeleton">${e.safeTemplate(() => r(i))}</div>`)}
  </div>`;
}
function x(e) {
	let t = e.emptyContext, r = t.reason === "filtered" ? e.noResultsTemplate ?? e.emptyTemplate : e.emptyTemplate;
	return n`<div role="status" part="empty">
    ${t.reason === "filtered" && t.query && !e.noResultsTemplate && e.emptyTemplate === e.defaultEmpty ? n`No results for “${t.query}”` : e.safeTemplate(() => r(t))}
  </div>`;
}
function S(e) {
	return e.state === "empty" || e.state === "loaded" && e.itemCount === 0;
}
function C(e) {
	return e.rows.length ? "filtered" : "no-data";
}
function w(e, t) {
	let n = {
		none: "0px",
		xs: "4px",
		sm: "8px",
		md: "16px",
		lg: "24px",
		xl: "32px"
	}, r = String(t ?? "md").trim();
	return r in n ? n[r] : /^\d+(\.\d+)?$/.test(r) ? `${r}px` : /^\d+(\.\d+)?(px|rem|em|%|vw|vh|ch)$/.test(r) ? r : (console.warn(`WarDataView: invalid gap "${r}", using md`), n.md);
}
function T(e, t) {
	if (t === void 0 || t === "none") return;
	let n = String(t).trim(), r = /^(\d+(?:\.\d+)?)\s*[/:]\s*(\d+(?:\.\d+)?)$/.exec(n);
	if (r && Number(r[1]) > 0 && Number(r[2]) > 0) return `${r[1]} / ${r[2]}`;
	if (/^\d+(\.\d+)?$/.test(n) && Number(n) > 0) return n;
	console.warn(`WarDataView: invalid media aspect ratio "${n}"`);
}
function E(e, t) {
	return e.renderFeature("media", t);
}
function D(e) {
	return e.layout;
}
function O(e, t, n = "api") {
	if (e.layoutModes.length && !e.layoutModes.includes(t)) return console.warn(`WarDataView: layout "${t}" is not in layoutModes`), !1;
	!e.applyingBreakpoint && e.breakpoints && (e.layoutOverridden = !0);
	let r = e.layout;
	if (r === t) return !0;
	e.layout = t, e.announcement = `Layout: ${t}`;
	let i = {
		previous: r,
		next: t,
		source: n
	};
	return e.onLayoutChange?.(i), e.emit("layout-change", i), !0;
}
// packages/components/dist/components/data-view/data-view-constants.js
var k = {
	idle: [
		"loading",
		"loaded",
		"empty"
	],
	loading: [
		"idle",
		"loaded",
		"empty",
		"error"
	],
	loaded: [
		"idle",
		"loading",
		"refreshing",
		"empty",
		"error"
	],
	empty: [
		"idle",
		"loading",
		"refreshing",
		"loaded",
		"error"
	],
	error: [
		"idle",
		"loading",
		"loaded",
		"empty"
	],
	refreshing: [
		"idle",
		"loading",
		"loaded",
		"empty",
		"error"
	]
}, A = (e) => typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : "", j = () => !1, M = (e) => {
	try {
		return JSON.stringify(e);
	} catch {
		return "";
	}
};
function N(e) {
	return typeof e == "string" || typeof e == "number" || typeof e == "boolean" || typeof e == "bigint" ? String(e) : "";
}
// packages/components/dist/components/data-view/data-view-sort-data-state.js
function P(e) {
	return e.source;
}
function F(e) {
	return e.state;
}
function I(e) {
	return e.failure;
}
function L(e) {
	return e.currentSignal;
}
function R(e) {
	return e.rows;
}
function z(e) {
	return e.sortDescriptors.map((e) => ({ ...e }));
}
function B(e, t, n) {
	e.comparators = {
		...e.comparators,
		[t]: n
	};
}
function V(e, t) {
	let n = {
		...e.collation,
		...t
	};
	if (!Object.keys(n).length && !e.locale) return;
	n.locale ??= e.locale || void 0, n.variant && n.locale && (n.locale = `${n.locale}-u-co-${n.variant}`);
	let r = JSON.stringify(n), i = e.collators.get(r);
	if (i === void 0) {
		try {
			let { locale: e, ...t } = n;
			delete t.variant, delete t.nullsPosition, i = new Intl.Collator(e, t), e && Intl.Collator.supportedLocalesOf(e).length === 0 && console.warn(`WarDataView: collation locale "${e}" unsupported`);
		} catch {
			console.warn("WarDataView: invalid collation options"), i = null;
		}
		e.collators.set(r, i);
	}
	return i ?? void 0;
}
function H(e, t, n, r, i) {
	let a = e.sortOptions.find((e) => e.field === t), o = typeof a?.comparator == "string" ? e.comparators[a.comparator] : a?.comparator, s = e.collation?.locale ?? a?.collation?.locale, c = a?.sortValue && !o ? a.sortValue(r) : r[t], l = a?.sortValue && !o ? a.sortValue(i) : i[t];
	if (o) try {
		let e = o(r[t], i[t], {
			field: t,
			direction: n,
			locale: s
		});
		return typeof e == "number" && !Number.isNaN(e) ? e : (console.warn("WarDataView: comparator returned a non-number"), 0);
	} catch (e) {
		console.error("WarDataView: comparator failed", e);
	}
	if (typeof c == "number" && typeof l == "number") return c - l;
	if (typeof c == "number") return -1;
	if (typeof l == "number") return 1;
	let u = e.collatorFor(a?.collation);
	return u ? u.compare(A(c), A(l)) : A(c).localeCompare(A(l));
}
function U(e, t, n = "api") {
	let r = t === null ? [] : Array.isArray(t) ? t : [t];
	if (e.sortOptions.length && r.some((t) => !e.sortOptions.some((e) => e.field === t.field))) {
		console.warn("WarDataView: setSort field is not in sortOptions");
		return;
	}
	if (new Set(r.map((e) => e.field)).size !== r.length) {
		console.warn("WarDataView: setSort fields must be unique");
		return;
	}
	let i = e.getSort();
	if (JSON.stringify(i) === JSON.stringify(r)) return;
	e.sortDescriptors = r.map((e) => ({ ...e }));
	let a = r[0], o = a ? e.sortOptions.find((e) => e.field === a.field)?.label ?? a.field : "";
	e.announcement = a ? `Sorted by ${o}, ${a.direction === "desc" ? "descending" : "ascending"}` : "Sorting cleared";
	let s = {
		sort: e.getSort(),
		previousSort: i,
		source: n
	};
	e.onSortChange?.(s), e.emit("sort-change", s);
}
function W(e) {
	e.setSort(null, "api");
}
function G(e, t, n = "asc", r = "api") {
	let i = e.getSort(), a = t ?? e.sortOptions.find((e) => !i.some((t) => t.field === e.field))?.field;
	!a || i.some((e) => e.field === a) ? console.warn("WarDataView: addSortLevel needs an unused field") : i.length >= Math.max(1, e.maxSortLevels) ? console.warn("WarDataView: addSortLevel exceeds maxSortLevels") : e.setSort([...i, {
		field: a,
		direction: n
	}], r);
}
function le(e, t, n = "api") {
	let r = e.getSort();
	t < 0 || t >= r.length || (r.splice(t, 1), e.setSort(r, n));
}
function ue(e, t, n, r = "api") {
	let i = e.getSort();
	t < 0 || t >= i.length || n < 0 || n >= i.length || (i.splice(n, 0, ...i.splice(t, 1)), e.setSort(i, r), e.announcement = `Sort level moved to position ${n + 1} of ${i.length}`);
}
function de(e) {
	return !!(e.fuzzy?.enabled && e.fuzzy.rankResults !== !1 && e.searchText.trim() && !e.sortDescriptors.length);
}
function fe(e, n, r) {
	let i = e.searchText.trim(), a = A(e.getFieldValue(n, r));
	if (!i || !a) return [];
	if (e.fuzzy?.enabled && i.length > 2) {
		let n = [];
		for (let r of (t.fuzzyMatch?.(a, i, e.fuzzy)?.ranges ?? []).sort((e, t) => e[0] - t[0])) {
			let e = n.at(-1);
			e && r[0] <= e[1] ? e[1] = Math.max(e[1], r[1]) : n.push([...r]);
		}
		return n;
	}
	let o = a.toLowerCase(), s = i.toLowerCase(), c = [];
	for (let e = o.indexOf(s); e !== -1; e = o.indexOf(s, e + s.length)) c.push([e, e + s.length]);
	return c;
}
function pe(e) {
	let t = e.sortDescriptors[0];
	if (!t && e.rankingActive()) return `${e.sortDropdownLabel}: Relevance`;
	if (!t) return `${e.sortDropdownLabel}: Unsorted`;
	let n = e.sortOptions.find((e) => e.field === t.field)?.label ?? t.field, r = e.sortDescriptors.length > 1 ? ` +${e.sortDescriptors.length - 1}` : "";
	return `${e.sortDropdownLabel}: ${n} ${t.direction === "desc" ? "↓" : "↑"}${r}`;
}
function me(e) {
	return e.renderFeature("sort");
}
function he(e) {
	return {
		layout: e.layout,
		selectedCount: e.selectedKeys.length,
		query: e.searchText,
		sort: e.sortDescriptors,
		setLayout: (t) => e.setLayout(t, "user"),
		setSort: (t, n = "asc") => e.setSort(t ? {
			field: t,
			direction: n
		} : null, "user"),
		setQuery: (t) => e.setSearch(t, "user")
	};
}
// packages/components/dist/components/data-view/data-view-slots-filter-expression.js
function ge(e, t) {
	let i = e.slots?.toolbar;
	if (!i || e.toolbarPosition !== t) return r;
	let a = e.safeTemplate(() => i(e.toolbarContext)), o = (e) => [...e.querySelectorAll("button, input, select, textarea, [tabindex]")].filter((e) => !e.hasAttribute("disabled")), s = (e, t) => o(e).forEach((e, n, r) => e.setAttribute("tabindex", (t ? e === t : n === 0) || r.length === 1 ? "0" : "-1"));
	return n`<div
    role="toolbar"
    aria-label="Toolbar"
    aria-orientation="horizontal"
    part="toolbar"
    @focusin=${(e) => s(e.currentTarget, e.target)}
    @keydown=${(e) => {
		let t = e.key;
		if (t !== "ArrowRight" && t !== "ArrowLeft") return;
		let n = e.currentTarget, r = o(n), i = r.indexOf(e.target);
		i < 0 || e.target.tagName !== "INPUT" && (e.preventDefault(), r[(i + (t === "ArrowRight" ? 1 : r.length - 1)) % r.length].focus());
	}}
  >
    ${a}
  </div>`;
}
function _e(e) {
	return {
		total: e.total ?? e.itemCount,
		visibleCount: e.itemCount,
		layout: e.layout
	};
}
function ve(e, t, i) {
	if (!i) return r;
	let a = e.slotTemplate(i);
	return n`<div role="group" aria-label=${t} part=${t.toLowerCase()}>
    ${a}
  </div>`;
}
function ye(e, t) {
	if (!t) return r;
	let i = e.slotContext, a = e.safeTemplate(() => t(i));
	return n`${a}`;
}
function be(e) {
	return e.visible().length;
}
function xe(e) {
	return {
		reason: e.emptyReason,
		query: e.searchText,
		layout: e.layout,
		clearFilters: () => e.clearFilters()
	};
}
function Se(e) {
	return {
		error: e.failure,
		retry: () => {
			e.retry();
		},
		partial: e.rows.length > 0,
		mode: e.errorMode
	};
}
function Ce(e, n) {
	let r = n ? t.validateFilterExpression?.(n, {
		...t.builtInOperators,
		...e.operators
	}) ?? [] : [];
	if (r.length) return r;
	let i = e.getFilters();
	e.filterExpression = n;
	let a = {
		filters: e.getFilters(),
		previousFilters: i,
		source: "api"
	};
	return e.onFilterChange?.(a), e.emit("filter-change", a), [];
}
function we(e) {
	return e.filterExpression && structuredClone(e.filterExpression);
}
function Te(e, n) {
	return t.validateFilterExpression?.(n, {
		...t.builtInOperators,
		...e.operators
	}) ?? [];
}
function Ee(e, t, n) {
	e.operators = {
		...e.operators,
		[t]: n
	};
}
function De(e) {
	let t = [], n = e.searchText.trim();
	return n && t.push({
		id: "search",
		kind: "search",
		label: `Search: "${n}"`
	}), Oe(e, t), t.map((t) => ({
		...t,
		label: e.chipFormatter?.(t) ?? t.label
	}));
}
function Oe(n, r) {
	for (let i of n.facets) {
		let a = e(i), o = n.facetState[a];
		if (!o || !(t.isFacetActive?.(o) ?? !!o)) continue;
		let s = i.label ?? i.field, c;
		if (Array.isArray(o)) c = o.map((e) => e === "\0empty" ? "(Empty)" : e);
		else if ("values" in o) c = o.values;
		else if ("preset" in o || "from" in o || "to" in o) {
			let e = o;
			c = [e.preset ?? `${e.from ?? ""}–${e.to ?? ""}`];
		} else {
			let e = o, t = i.formatValue ?? String;
			c = [`${e.min === void 0 ? "" : t(e.min)}–${e.max === void 0 ? "" : t(e.max)}`];
		}
		if (n.chipGrouping === "value" && c.length > 1) for (let e of c) r.push({
			id: `${a}:${e}`,
			kind: "facet",
			facetId: a,
			values: [e],
			label: `${s}: ${e}`
		});
		else r.push({
			id: a,
			kind: "facet",
			facetId: a,
			values: c,
			label: `${s}: ${c.join(", ")}`
		});
	}
	n.filterExpression && r.push({
		id: "expression",
		kind: "expression",
		label: "Custom filter"
	});
}
function ke(e, t, n = "api") {
	let r = e.getActiveFilters().find((e) => e.id === t);
	if (r) {
		if (r.kind === "search") e.setSearch("", n);
		else if (r.kind === "expression") e.setFilterExpression(void 0);
		else if (r.facetId) {
			let i = e.facetState[r.facetId], a = r.values && Array.isArray(i) && t.includes(":") ? i.filter((e) => !r.values.includes(e)) : r.values && i && !Array.isArray(i) && "values" in i && t.includes(":") ? {
				...i,
				values: i.values.filter((e) => !r.values.includes(e))
			} : null;
			e.setFacetValue(r.facetId, a, n);
		}
		e.onChipRemove?.(r);
	}
}
function Ae(e) {
	if (e.confirmClearAll && !globalThis.confirm("Clear all filters?")) return;
	let t = e.clearAllScope, n = e.getFilters();
	t.includes("search") && e.setSearch("", "user"), t.includes("expression") && (e.filterExpression = void 0), t.includes("facets") && (e.facetState = structuredClone(e.defaultFilters)), t.includes("sort") && e.setSort(null, "user");
	let r = {
		filters: e.getFilters(),
		previousFilters: n,
		source: "user"
	};
	e.onFilterChange?.(r), e.emit("filter-change", r), e.onClearAll?.({ scope: [...t] }), e.emit("clear-all", { scope: [...t] });
}
// packages/components/dist/components/data-view/data-view-presets-query-state.js
function je(e, t) {
	let n = e.getPresets().find((e) => e.id === t);
	if (!n) return !1;
	let r = { ...e.getQueryState() };
	for (let t of e.presetScope) t === "sort" && (r.sort = (n.state.sort ?? []).filter((t) => !e.sortOptions.length || e.sortOptions.some((e) => e.field === t.field))), t === "search" && (r.search = n.state.search ?? "", r.scope = n.state.scope ?? ""), t === "facets" && (r.facets = n.state.facets ?? {}), t === "expression" && (r.expression = n.state.expression);
	return e.setQueryState(r), e.activePresetId = t, e.onPresetChange?.({
		action: "apply",
		preset: n
	}), e.emit("preset-change", {
		action: "apply",
		preset: n
	}), !0;
}
async function Me(e, t, n) {
	let r = e.storedPresets.find((e) => e.id === t);
	if (!r || !n.trim() || e.getPresets().some((e) => e.name === n.trim())) return !1;
	let i = {
		...r,
		name: n.trim()
	};
	try {
		await e.presetsAdapter().save(i);
	} catch (t) {
		return e.presetError = t instanceof Error ? t.message : "Could not rename preset", !1;
	}
	return e.storedPresets = e.storedPresets.map((e) => e.id === t ? i : e), e.onPresetChange?.({
		action: "rename",
		preset: i
	}), !0;
}
async function Ne(e, t) {
	let n = e.storedPresets.find((e) => e.id === t);
	if (!n) return !1;
	try {
		await e.presetsAdapter().remove(t);
	} catch (t) {
		return e.presetError = t instanceof Error ? t.message : "Could not delete preset", !1;
	}
	return e.storedPresets = e.storedPresets.filter((e) => e.id !== t), e.activePresetId === t && (e.activePresetId = ""), e.onPresetChange?.({
		action: "delete",
		preset: n
	}), !0;
}
function Pe(e) {
	let n = e.getPresets().find((t) => t.id === e.activePresetId);
	return n ? JSON.stringify((t.scopedState ?? ((e) => e))(e.getQueryState(), e.presetScope)) !== JSON.stringify((t.scopedState ?? ((e) => e))({
		v: 1,
		sort: [],
		search: "",
		scope: "",
		facets: {},
		...n.state
	}, e.presetScope)) : !1;
}
function Fe(e) {
	return e.renderFeature("presets");
}
function Ie(e) {
	return {
		v: 1,
		sort: e.getSort(),
		search: e.searchText,
		scope: e.searchScope,
		facets: e.getFilters(),
		expression: e.getFilterExpression()
	};
}
function Le(t, n) {
	t.restoringState = !0;
	let r = n ?? {
		v: 1,
		sort: [],
		search: "",
		scope: "",
		facets: {}
	};
	t.sortDescriptors = r.sort.map((e) => ({ ...e })), t.searchText = r.search, t.searchDraft = r.search, t.searchScope = r.scope, t.facetState = Object.fromEntries(Object.entries(r.facets).filter(([n]) => t.facets.some((t) => e(t) === n))), t.filterExpression = r.expression, t.restoringState = !1, t.announcement = `${t.getActiveFilters().length} filters applied`, t.queryStateChanged();
}
function Re(e) {
	let t = e.getActiveFilters();
	return !e.showFilterChips && !e.showClearAll ? r : n`<div part="chips" role="group" aria-label="Active filters">
    ${e.showFilterChips ? t.map((t) => n`<span part="chip" data-kind=${t.kind}
                >${t.label}
                <button
                  type="button"
                  part="chip-remove"
                  aria-label=${`Remove filter ${t.label}`}
                  @click=${() => e.removeFilter(t.id, "user")}
                >
                  ×
                </button></span
              >`) : r}
    ${e.showClearAll ? n`<button
            type="button"
            part="clear-all"
            ?disabled=${!t.length && !e.sortDescriptors.length}
            @click=${() => e.clearAll()}
          >
            Clear all
          </button>` : r}
  </div>`;
}
function ze(e) {
	return e.presetStorage ??= t.localPresetStorage();
}
function Be(e) {
	return [...e.presets.map((e) => ({
		...e,
		builtIn: !0
	})), ...e.storedPresets];
}
async function Ve(e) {
	try {
		e.storedPresets = await e.presetsAdapter().list(), e.presetError = "";
	} catch (t) {
		e.presetError = t instanceof Error ? t.message : "Presets unavailable";
	}
	e.requestUpdate();
}
async function He(e, n, r = !1) {
	let i = n.trim(), a = e.getPresets().find((e) => e.name === i);
	if (!i || a?.builtIn || a && !r) return e.presetError = a ? "A preset with that name exists" : "Name is required", null;
	let o = {
		id: a?.id ?? `preset-${Date.now().toString(36)}-${e.storedPresets.length}`,
		name: i,
		v: 1,
		state: (t.scopedState ?? ((e) => e))(e.getQueryState(), e.presetScope)
	};
	try {
		await e.presetsAdapter().save(o);
	} catch (t) {
		return e.presetError = t instanceof Error ? t.message : "Could not save preset", null;
	}
	return e.storedPresets = [...e.storedPresets.filter((e) => e.id !== o.id), o], e.activePresetId = o.id, e.presetError = "", e.onPresetChange?.({
		action: "save",
		preset: o
	}), e.emit("preset-change", {
		action: "save",
		preset: o
	}), o;
}
// packages/components/dist/components/data-view/data-view-render-setters.js
function Ue(e) {
	let i = e.visible(), a = e.virtual ? e.computeWindow(i) : i, o = e.state === "loading" || e.state === "refreshing", s = e.state === "loaded" || e.state === "refreshing" || e.state === "error" && (e.keepDataOnError || e.errorMode === "inline");
	return n`${e.toolbarTemplate("top")}${t.renderPager?.(e, "top")}${t.renderSelectionBar?.(e)}${e.editing ? n`${t.renderEditorForm?.(e)}${t.renderDeleteDialog?.(e)}` : r}${e.layoutSwitcherTemplate()}${e.searchTemplate()}${e.presetsTemplate()}${e.facetPanel()}${t.renderGroupPanel?.(e)}${t.renderIndexBar?.(e)}${e.chipsTemplate()}${e.sortTemplate()}${e.slotWrapper("Header", e.slots?.header ?? e.headerTemplate)}
    <div
      role="grid"
      data-war-container
      aria-label="Data view"
      aria-rowcount=${e.itemCount + +!!e.columns.length}
      aria-colcount=${e.layout === "table" && e.rowColumns.length ? e.shownColumns().length : e.columns.length || 1}
      aria-busy=${String(o)}
    >
      ${e.layout === "table" && e.rowColumns.length && e.showRowHeader && !e.isStacked() ? n`<div role="row">${e.shownColumns().map((e) => n`<div role="columnheader" data-field=${e.field} data-align=${e.align ?? "start"}>${e.header ?? e.field}</div>`)}</div>` : r}
      ${e.columns.length ? n`<div role="row">${e.columns.map((e) => n`<div role="columnheader" data-field=${e.field}>${e.label ?? e.field}</div>`)}</div>` : r}
      ${e.state === "loading" && e.loadingShown ? e.loadingResult() : r}
      ${e.state === "refreshing" ? n`<div aria-hidden="true">${e.safeTemplate(e.refreshIndicator)}</div>` : r}
      ${e.attempt > 1 ? n`<div role="status">Retrying, attempt ${e.attempt} of ${Math.max(1, e.retryPolicy.maxAttempts)}</div>` : r}
      ${e.showEmpty ? e.emptyTemplateResult() : r}
      ${Ge(e)}
      ${Ke(s, e, a)}
    </div>
    ${We(e)}
    ${e.slotWrapper("Footer", e.slots?.footer ?? e.footerTemplate)}
    ${t.renderPager?.(e, "bottom")}${t.renderStates?.(e)}${e.toolbarTemplate("bottom")}
    <div role="status" aria-live="polite">${e.announcement}</div>`;
}
function We(e) {
	return e.layout === "strip" && e.showStripControls && !(e.stripAtStart && e.stripAtEnd) ? n`<div
            role="region"
            aria-label="Strip controls"
            part="strip-controls"
          >
            <button
              type="button"
              aria-label="Previous"
              ?disabled=${e.stripAtStart}
              @click=${() => e.stripPage(-1)}
            >
              Previous
            </button>
            <button
              type="button"
              aria-label="Next"
              ?disabled=${e.stripAtEnd}
              @click=${() => e.stripPage(1)}
            >
              Next
            </button>
          </div>` : r;
}
function Ge(e) {
	return e.state === "error" && e.failure ? n`<div
              role=${e.rows.length ? "status" : "alert"}
              part="error"
              data-partial=${String(e.rows.length > 0)}
            >
              ${e.errorTemplate ? e.safeTemplate(() => e.errorTemplate(e.failure, () => {
		e.retry();
	}, e.errorContext())) : n`${e.failure.message}<button
                        @click=${() => {
		e.retry();
	}}
                      >
                        Retry
                      </button>`}
            </div>` : r;
}
function Ke(e, t, i) {
	return e && t.grouped ? t.groupRows() : e ? n`<div
                class="items"
                part="items"
                role="presentation"
                style=${a(t.virtual ? {
		"padding-block-start": `${t.virtualWindow.before}px`,
		"padding-block-end": `${t.virtualWindow.after}px`
	} : {})}
                @scroll=${t.layout === "strip" ? () => t.stripScrolled() : r}
              >
                ${t.groupBy && !t.grouped ? t.localGroupsTemplate() : o(i, ([e]) => e, ([e, n], r) => t.rowTemplate(e, n, r + (t.virtual ? t.virtualWindow.start : 0), i[r - 1]?.[1]))}
              </div>` : r;
}
function qe(e, t) {
	let n = e.source;
	e.detachSource(), e.source = t, t instanceof Promise && t.catch(() => void 0), t != null && !Array.isArray(t) && e.remoteModule().catch(() => void 0), t === void 0 ? (e.rows = [], e.keyed.clear(), e.rowCache.clear(), e.setLoadState("idle", "unbound"), e.onDataChange?.(0)) : t === null || Array.isArray(t) ? e.accept(t ?? [], "assignment") : (e.setLoadState("idle", "source"), e.isConnected && e.autoLoad && e.load()), e.requestUpdate("data", n);
}
function Je(e, n) {
	t.setAnchorKey?.(e, n);
}
// packages/components/dist/components/data-view/data-view-masonry-strip-index.js
async function Ye(e) {
	(await c(e, "masonry"))?.packMasonry.call(e);
}
function Xe(e) {
	return e.renderRoot.querySelector(".items");
}
function Ze(e) {
	let t = e.layout === "strip" ? e.stripEl() : null;
	if (!t) return;
	getComputedStyle(e).direction;
	let n = Math.max(0, t.scrollWidth - t.clientWidth), r = Math.abs(t.scrollLeft), i = r <= 1, a = r >= n - 1;
	i !== e.stripAtStart && (e.stripAtStart = i), a !== e.stripAtEnd && (e.stripAtEnd = a);
}
function Qe(e) {
	e.syncStrip();
	let t = e.stripEl();
	e.onStripScroll?.({
		scrollLeft: t?.scrollLeft ?? 0,
		atStart: e.stripAtStart,
		atEnd: e.stripAtEnd
	});
}
function $e() {
	return globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}
function et(e, t) {
	let n = e.stripEl();
	if (!n) return;
	let r = getComputedStyle(e).direction === "rtl";
	n.scrollBy({
		left: t * (r ? -1 : 1) * n.clientWidth,
		behavior: e.stripBehavior()
	});
}
function tt(e, t, n) {
	let r = e.state;
	if (r === t) return;
	if (!k[r].includes(t) && j()) throw Error(`Illegal data view transition: ${r} → ${t}`);
	e.state = t, clearTimeout(e.loadingTimer), e.loadingShown = !1, (t === "loading" || t === "refreshing") && (e.loadingDelay > 0 && t === "loading" ? e.loadingTimer = setTimeout(() => {
		e.loadingShown = !0, e.requestUpdate();
	}, e.loadingDelay) : e.loadingShown = !0), r === "loading" && t === "loaded" && e.itemCount && (e.announcement = `Loaded ${e.itemCount} items`);
	let i = {
		previous: r,
		current: t,
		reason: n
	};
	e.onLoadStateChange?.(i), e.emit("load-state-change", i), e.requestUpdate();
}
function nt(e, t, n) {
	let r = e.keyFn ? e.keyFn(t, n) : e.keyField ? t[e.keyField] : e.fieldMap?.key ? e.getFieldValue(t, "key") : n;
	return typeof r == "string" || typeof r == "number" ? r : n;
}
function rt(e) {
	e.keyed.clear(), (e.treeData ? t.flattenTree?.(e, e.rows) ?? e.rows : e.rows).forEach((t, n) => {
		let r = e.key(t, n);
		e.keyed.has(r) ? (e.onDuplicateKey?.(r), j() && console.warn("WarDataView duplicate key", r)) : e.keyed.set(r, t);
	}), e.selectedKeys = e.selectedKeys.filter((t) => e.keyed.has(t));
	for (let t of e.rowCache.keys()) e.keyed.has(t) || e.rowCache.delete(t);
}
function it(e, t) {
	return e.keyed.get(t);
}
function at(e) {
	return e.renderFeature("layoutSwitcher");
}
function ot(e) {
	e.layout === "masonry" ? (cancelAnimationFrame(e.masonryFrame), e.updateComplete.then(() => {
		e.masonryFrame = requestAnimationFrame(() => void e.packMasonry());
	})) : e.masonryObserver?.disconnect();
}
// packages/components/dist/components/data-view/data-view-remote-mutations.js
function st(e, t, n) {
	let r = e.source;
	if (!e.isConnected) return Promise.resolve();
	if (r == null || Array.isArray(r)) return r !== void 0 && e.accept(r ?? [], "load"), Promise.resolve();
	if (typeof r == "object" && ("subscribe" in r || Symbol.asyncIterator in r)) return e.bindStream(r), Promise.resolve();
	let i = { ...n };
	if (e.concurrency === "queue") {
		let n = e.generation, a = e.queueEpoch, o = e.queue.then(() => {
			if (n === e.generation && a === e.queueEpoch && e.isConnected) return e.request(r, t, i);
		});
		return e.queue = o, o;
	}
	return e.concurrency === "latest-wins" && e.cancel(), e.request(r, t, i);
}
async function ct(e) {
	return await c(e, "remote");
}
function lt(e) {
	return e.feature("remote");
}
function ut(e, t, n, r, i = !1) {
	let a = e.remoteLoaded(), o = (a) => (e.loadQueued = !1, a.request.call(e, t, n, r, i));
	return a ? o(a) : (e.loadQueued = !0, e.remoteModule().then(o));
}
function dt(e, t) {
	let n = !e.rows.length;
	e.failure = t, e.attempt = 0;
	let r = {
		error: t,
		request: { ...e.lastQuery }
	};
	e.loadError?.(r), e.emit("load-error", r), !e.keepDataOnError && e.errorMode !== "inline" && (e.rows = [], e.keyed.clear()), e.setLoadState("error", "rejected"), n && e.updateComplete.then(() => {
		e.state === "error" && e.isConnected && e.renderRoot.querySelector("[role=\"alert\"] button")?.focus();
	});
}
function ft(e) {
	e.queueEpoch++;
	let t = [...e.runs];
	e.runs.clear();
	for (let n of t) n.controller.abort(), e.onRequestCancelled?.(), e.emit("request-cancelled", {});
	t.length && (e.attempt = 0, e.setLoadState(t[0].previous, "cancelled"));
}
function pt(e) {
	e.generation++, e.cancel();
	let t = e.stopStream;
	e.stopStream = void 0, t?.(), e.frame !== void 0 && cancelAnimationFrame(e.frame), e.frame = void 0, e.emissions = [], e.paused = !1;
}
function mt(e, t) {
	for (let n of typeof t == "string" || typeof t == "number" ? [t] : t) e.keyed.has(n) ? e.dirty.add(n) : j() && console.warn("WarDataView unknown key", n);
	e.requestUpdate();
}
function ht(e, t, n, r) {
	let i = e.keyed.get(t);
	i ? (i[n] = r, e.notifyChanged(t), e.reindex()) : e.notifyChanged(t);
}
function gt(e, t) {
	e.batchFrame = !0;
	try {
		t();
	} finally {
		e.requestUpdate();
	}
}
function _t(e) {
	return [...e.pending.keys()];
}
function vt(e, t, n, r, i, a) {
	for (let t of n) {
		r === "pending" && !e.pending.has(t) && e.baseline.set(t, e.keyed.get(t));
		let n = (e.pending.get(t) ?? 0) + (r === "pending" ? 1 : -1);
		n > 0 ? e.pending.set(t, n) : e.pending.delete(t);
	}
	let o = {
		kind: t,
		keys: n,
		...i ? { error: i } : {},
		...a
	};
	(r === "pending" ? e.onMutationPending : r === "commit" ? e.onMutationCommit : e.onMutationRollback)?.(o), e.emit(`mutation-${r}`, o), e.requestUpdate();
}
function yt(e, t) {
	return e.dataProvider?.[t];
}
function bt(e, t) {
	let n = e.writer("insert");
	return n ? e.remoteAdd(t, n) : e.localAdd(t);
}
function xt(e, t, n) {
	let r = (r) => r.remoteAdd.call(e, t, n), i = e.remoteLoaded();
	return i ? r(i) : e.remoteModule().then(r);
}
function St(e, t, n = !1) {
	let r = e.writer("update");
	return r ? e.remoteUpdate(t, n, r) : e.localUpdate(t, n);
}
function Ct(e, t, n, r) {
	let i = (i) => i.remoteUpdate.call(e, t, n, r), a = e.remoteLoaded();
	return a ? i(a) : e.remoteModule().then(i);
}
function wt(e, t) {
	let n = e.writer("remove");
	return n ? e.remoteRemove(t, n) : e.localRemove(t);
}
function Tt(e, t, n) {
	let r = (r) => r.remoteRemove.call(e, t, n), i = e.remoteLoaded();
	return i ? r(i) : e.remoteModule().then(r);
}
// packages/components/dist/components/data-view/data-view-base-data-core-properties.js
var Et = class extends s {
	static properties = {
		keyField: { type: String },
		keyFn: { attribute: !1 },
		columns: { attribute: !1 },
		itemTemplate: { attribute: !1 },
		selectedKeys: { attribute: !1 },
		filter: { attribute: !1 },
		compare: { attribute: !1 },
		autoLoad: {
			type: Boolean,
			attribute: "auto-load"
		},
		emptyTemplate: { attribute: !1 },
		noResultsTemplate: { attribute: !1 },
		loadingTemplate: { attribute: !1 },
		skeletonTemplate: { attribute: !1 },
		layoutSkeletonTemplates: { attribute: !1 },
		skeletonCount: { attribute: "skeleton-count" },
		skeletonAnimation: {
			attribute: "skeleton-animation",
			reflect: !0
		},
		loadingDelay: {
			type: Number,
			attribute: "loading-delay"
		},
		errorTemplate: { attribute: !1 },
		refreshIndicator: { attribute: !1 },
		keepDataOnError: { type: Boolean },
		separatorTemplate: { attribute: !1 },
		showSeparators: {
			type: Boolean,
			attribute: "show-separators"
		},
		groupBy: { attribute: "group-by" },
		groupHeaderTemplate: { attribute: !1 },
		groupHeaderLabel: { attribute: !1 },
		groupKeyEquals: { attribute: !1 },
		maxGroupDepth: {
			type: Number,
			attribute: "max-group-depth"
		},
		groupIndent: {
			type: Number,
			attribute: "group-indent"
		},
		groupOptions: { attribute: !1 },
		virtualization: { attribute: !1 },
		keyboardNavigation: { attribute: !1 },
		scrollRestoration: { attribute: !1 },
		selectionOptions: { attribute: !1 },
		editing: { attribute: !1 },
		reorderable: { type: Boolean },
		a11y: { attribute: !1 },
		a11yRole: { attribute: "a11y-role" },
		messages: { attribute: !1 },
		formatting: { attribute: !1 },
		theme: { attribute: !1 },
		stateOptions: { attribute: !1 }
	};
	constructor() {
		super(), this.keyField = "", this.columns = [], this.itemTemplate = (e) => m(this).defaultItem(e), this.selectedKeys = [], this.autoLoad = !0, this.loadingTemplate = () => n`Loading`, this.refreshIndicator = () => n`Refreshing`, this.keepDataOnError = !1, this.showSeparators = !0, this.groupIndent = 16, this.skeletonCount = "auto", this.skeletonAnimation = "pulse", this.loadingDelay = 0;
	}
}, K = class extends Et {
	static properties = {
		indexBar: { attribute: !1 },
		itemInteractive: {
			type: Boolean,
			attribute: "item-interactive"
		},
		reorderOptions: { attribute: !1 },
		onSelectionChange: { attribute: !1 },
		paging: { attribute: !1 },
		virtualize: { attribute: !1 },
		groupDataSource: { attribute: !1 },
		groupPageSize: {
			type: Number,
			attribute: !1
		},
		groupLoadMode: { attribute: !1 },
		treeData: { attribute: !1 },
		detail: { attribute: !1 },
		expandedItems: { attribute: !1 },
		layoutGroupHeaderTemplates: { attribute: !1 },
		stickyGroupHeaders: {
			type: Boolean,
			attribute: "sticky-group-headers"
		},
		collapsedGroups: { attribute: !1 },
		expandedGroups: { attribute: !1 },
		groupToggle: { attribute: !1 },
		errorMode: { attribute: "error-mode" },
		loadError: { attribute: !1 },
		preserveScroll: { type: Boolean },
		updateMode: { type: String },
		streamMode: { type: String },
		concurrency: { type: String },
		insertPosition: { type: String },
		retryPolicy: { attribute: !1 },
		query: { attribute: !1 },
		pollingInterval: {
			type: Number,
			attribute: "polling-interval"
		},
		pauseWhenHidden: {
			type: Boolean,
			attribute: "pause-when-hidden"
		},
		cache: { attribute: !1 },
		dataProvider: { attribute: !1 },
		remoteOperations: { attribute: !1 },
		total: { attribute: !1 },
		pageSize: {
			type: Number,
			attribute: "page-size"
		},
		pageIndex: {
			type: Number,
			attribute: "page-index"
		},
		sortDescriptors: { attribute: !1 },
		sortOptions: { attribute: !1 },
		defaultSort: { attribute: !1 },
		sortDropdownLabel: {
			type: String,
			attribute: "sort-dropdown-label"
		},
		showUnsorted: {
			type: Boolean,
			attribute: "show-unsorted"
		},
		multiSort: {
			type: Boolean,
			attribute: "multi-sort"
		},
		comparators: { attribute: !1 },
		collation: { attribute: !1 }
	};
	loadingShown = !1;
	loadingTimer;
	groupsSeen = "";
	constructor() {
		super(), this.stickyGroupHeaders = !1, this.collapsedGroups = [], this.errorMode = "replace", this.preserveScroll = !0, this.updateMode = "immutable", this.streamMode = "snapshot", this.concurrency = "latest-wins", this.insertPosition = "end", this.retryPolicy = { maxAttempts: 1 }, this.query = {}, this.pollingInterval = 0, this.remoteOperations = {}, this.total = null, this.pageSize = 50, this.pageIndex = 0, this.sortDescriptors = [], this.sortOptions = [], this.sortDropdownLabel = "Sort", this.showUnsorted = !0, this.multiSort = !1, this.comparators = {}, this.collation = void 0, this.pauseWhenHidden = !0;
	}
}, Dt = class extends K {
	static properties = {
		maxSortLevels: {
			type: Number,
			attribute: "max-sort-levels"
		},
		showSortDirection: {
			type: Boolean,
			attribute: "show-sort-direction"
		},
		sortMenuOpen: { state: !0 },
		onSortChange: { attribute: !1 },
		filterExpression: { attribute: !1 },
		serializeFilter: { attribute: !1 },
		filterDebounce: {
			type: Number,
			attribute: "filter-debounce"
		},
		optimistic: { type: Boolean },
		layout: {
			type: String,
			reflect: !0
		},
		gridColumns: {
			type: Number,
			attribute: "grid-columns"
		},
		cardTemplate: { attribute: !1 },
		rowColumns: { attribute: !1 },
		showRowHeader: {
			type: Boolean,
			attribute: "show-row-header"
		},
		stripItemWidth: {
			type: Number,
			attribute: "strip-item-width"
		},
		snap: {
			type: String,
			reflect: !0
		},
		showStripControls: {
			type: Boolean,
			attribute: "show-strip-controls"
		},
		onStripScroll: { attribute: !1 },
		density: {
			type: String,
			reflect: !0
		},
		densityTokens: { attribute: !1 },
		mediaField: {
			type: String,
			attribute: "media-field"
		},
		mediaAltField: {
			type: String,
			attribute: "media-alt-field"
		},
		mediaAspectRatio: {
			type: String,
			attribute: "media-aspect-ratio"
		},
		mediaFit: {
			type: String,
			attribute: "media-fit"
		},
		mediaLazy: {
			type: Boolean,
			attribute: "media-lazy"
		},
		mediaFallbackSrc: {
			type: String,
			attribute: "media-fallback-src"
		},
		mediaPlaceholderTemplate: { attribute: !1 },
		mediaFallbackTemplate: { attribute: !1 },
		imageError: { attribute: !1 },
		mediaRootMargin: {
			type: String,
			attribute: "media-root-margin"
		},
		imageLoad: { attribute: !1 },
		mediaFocalPoint: { attribute: !1 },
		mediaPlaceholder: {
			type: String,
			attribute: "media-placeholder"
		},
		forceMediaRatio: {
			type: Boolean,
			attribute: "force-media-ratio"
		},
		layoutSwitcher: {
			type: Boolean,
			attribute: "layout-switcher"
		},
		layoutModes: { attribute: !1 }
	};
	constructor() {
		super(), this.maxSortLevels = 3, this.showSortDirection = !0, this.sortMenuOpen = !1, this.filterDebounce = 0, this.optimistic = !1, this.layout = "list", this.gridColumns = 3, this.rowColumns = [], this.showRowHeader = !0, this.stripItemWidth = 180, this.snap = "none", this.showStripControls = !0, this.density = "standard", this.densityTokens = {}, this.mediaFit = "cover", this.mediaLazy = !0, this.mediaRootMargin = "200px", this.forceMediaRatio = !1, this.layoutSwitcher = !1, this.layoutModes = [];
	}
}, q = class extends Dt {
	static properties = {
		layoutSwitcherPosition: {
			type: String,
			attribute: "layout-switcher-position"
		},
		onLayoutChange: { attribute: !1 },
		transition: { type: String },
		transitionDuration: {
			type: Number,
			attribute: "transition-duration"
		},
		transitionEasing: {
			type: String,
			attribute: "transition-easing"
		},
		transitionMaxItems: {
			type: Number,
			attribute: "transition-max-items"
		},
		onTransitionStart: { attribute: !1 },
		onTransitionEnd: { attribute: !1 },
		preserveFocus: {
			type: Boolean,
			attribute: "preserve-focus"
		},
		scrollAnchor: {
			type: String,
			attribute: "scroll-anchor"
		},
		responsiveMode: {
			type: String,
			attribute: "responsive-mode"
		},
		minItemWidth: {
			type: Number,
			attribute: "min-item-width"
		},
		maxColumns: {
			type: Number,
			attribute: "max-columns"
		},
		onColumnsChange: { attribute: !1 },
		breakpoints: { attribute: !1 },
		breakpointBasis: {
			type: String,
			attribute: "breakpoint-basis"
		},
		onBreakpointChange: { attribute: !1 },
		activeBreakpoint: { state: !0 },
		tableReflow: {
			type: String,
			attribute: "table-reflow",
			reflect: !0
		},
		reflowBelow: {
			type: Number,
			attribute: "reflow-below"
		},
		tableWidth: { state: !0 },
		stickyHeader: {
			type: Boolean,
			attribute: "sticky-header",
			reflect: !0
		},
		stickyFooter: {
			type: Boolean,
			attribute: "sticky-footer",
			reflect: !0
		},
		stickyOffset: {
			type: Number,
			attribute: "sticky-offset"
		},
		scrollContainer: {
			type: String,
			attribute: "scroll-container",
			reflect: !0
		},
		headerTemplate: { attribute: !1 },
		footerTemplate: { attribute: !1 },
		slots: { attribute: !1 },
		searchText: { attribute: !1 },
		searchable: { type: Boolean },
		searchPlaceholder: { attribute: "search-placeholder" },
		searchCaseSensitive: {
			type: Boolean,
			attribute: "search-case-sensitive"
		},
		searchSensitivity: {
			type: String,
			attribute: "search-sensitivity"
		},
		searchDebounceMs: {
			type: Number,
			attribute: "search-debounce-ms"
		},
		searchMinLength: {
			type: Number,
			attribute: "search-min-length"
		},
		searchOnEnter: {
			type: Boolean,
			attribute: "search-on-enter"
		}
	};
	mediaObserver;
	mediaObserverMargin;
	mediaLoaded = /* @__PURE__ */ new Set();
	flipFirst;
	flipRuns = [];
	restoreFocusKey;
	responsiveObserver;
	lastResponsiveWidth = -1;
	layoutOverridden = !1;
	applyingBreakpoint = !1;
	constructor() {
		super(), this.searchText = "", this.searchable = !1, this.searchPlaceholder = "Search", this.searchCaseSensitive = !1, this.searchDebounceMs = 0, this.searchMinLength = 0, this.searchOnEnter = !1, this.layoutSwitcherPosition = "toolbar-start", this.transition = "none", this.transitionDuration = 300, this.transitionEasing = "ease", this.transitionMaxItems = 50, this.preserveFocus = !0, this.scrollAnchor = "focused", this.responsiveMode = "none", this.minItemWidth = 200, this.maxColumns = 12, this.breakpointBasis = "container", this.tableReflow = "none", this.reflowBelow = 640, this.tableWidth = 0, this.stickyHeader = !1, this.stickyFooter = !1, this.stickyOffset = 0, this.scrollContainer = "internal";
	}
}, Ot = class extends q {
	static properties = {
		searchFields: { attribute: !1 },
		searchScopeSelector: {
			type: Boolean,
			attribute: "search-scope-selector"
		},
		searchScope: { attribute: "search-scope" },
		onSearchInput: { attribute: !1 },
		onSearchChange: { attribute: !1 },
		onSearchScopeChange: { attribute: !1 },
		fuzzy: { attribute: !1 },
		highlightMatches: {
			type: Boolean,
			attribute: "highlight-matches"
		},
		facets: { attribute: !1 },
		facetState: { attribute: !1 },
		now: { attribute: !1 },
		onFilterChange: { attribute: !1 },
		facetTick: { state: !0 },
		mode: { attribute: "mode" },
		dataSource: { attribute: !1 },
		serverCapabilities: { attribute: !1 },
		onQueryError: { attribute: !1 },
		requestFacetCounts: {
			type: Boolean,
			attribute: "request-facet-counts"
		},
		onFacetCountsChange: { attribute: !1 },
		serverFacets: { state: !0 },
		facetCountsLoading: { state: !0 },
		presets: { attribute: !1 },
		presetStorage: { attribute: !1 },
		presetScope: { attribute: !1 },
		defaultPresetId: { attribute: "default-preset-id" },
		onPresetChange: { attribute: !1 },
		activePresetId: { state: !0 },
		presetError: { state: !0 },
		presetSaving: { state: !0 },
		urlSync: { attribute: !1 },
		onQueryStateChange: { attribute: !1 },
		showFilterChips: {
			type: Boolean,
			attribute: "show-filter-chips"
		},
		chipGrouping: { attribute: "chip-grouping" },
		chipFormatter: { attribute: !1 },
		onChipRemove: { attribute: !1 }
	};
	constructor() {
		super(), this.searchFields = void 0, this.searchScopeSelector = !1, this.searchScope = "", this.fuzzy = void 0, this.facets = [], this.mode = "client", this.serverCapabilities = {}, this.requestFacetCounts = !1, this.serverFacets = {}, this.facetCountsLoading = !1, this.presets = [], this.presetStorage = void 0, this.presetScope = [
			"sort",
			"search",
			"facets",
			"expression"
		], this.defaultPresetId = "", this.activePresetId = "", this.presetError = "", this.presetSaving = !1, this.showFilterChips = !1, this.chipGrouping = "facet", this.facetState = {}, this.now = () => /* @__PURE__ */ new Date(), this.facetTick = 0, this.highlightMatches = !1;
	}
}, J = class extends Ot {
	static properties = {
		showClearAll: {
			type: Boolean,
			attribute: "show-clear-all"
		},
		clearAllScope: { attribute: !1 },
		confirmClearAll: {
			type: Boolean,
			attribute: "confirm-clear-all"
		},
		defaultFilters: { attribute: !1 },
		onClearAll: { attribute: !1 },
		expressionCombineMode: { attribute: "expression-combine-mode" },
		operators: { attribute: !1 },
		searchDraft: { state: !0 },
		toolbarPosition: {
			attribute: "toolbar-position",
			reflect: !0
		},
		layoutTemplates: { attribute: !1 },
		fieldMap: { attribute: !1 },
		templates: { attribute: !1 },
		itemClass: { attribute: !1 },
		itemStyle: { attribute: !1 },
		itemRendered: { attribute: !1 },
		itemUpdated: { attribute: !1 },
		itemRemoved: { attribute: !1 },
		viewRendered: { attribute: !1 },
		highlight: { attribute: !1 },
		selectionMode: {
			type: String,
			attribute: "selection-mode"
		},
		sanitizer: { attribute: !1 },
		allowUnsafeHtml: {
			type: Boolean,
			attribute: "allow-unsafe-html"
		},
		locale: { type: String },
		responsiveTemplates: { attribute: !1 },
		virtual: { type: Boolean },
		estimatedItemSize: {
			type: Number,
			attribute: "estimated-item-size"
		},
		itemSizeChange: { attribute: !1 },
		templateSelector: { attribute: !1 },
		fallbackTemplateKey: { attribute: "fallback-template-key" },
		persistLayout: {
			type: Boolean,
			attribute: "persist-layout"
		},
		persistKey: {
			type: String,
			attribute: "persist-key"
		},
		persistFields: { attribute: !1 },
		storageAdapter: { attribute: !1 },
		deviceProfiles: {
			type: String,
			attribute: "device-profiles"
		}
	};
	storedPresets = [];
	restoringState = !1;
	facetUi = {
		expanded: /* @__PURE__ */ new Set(),
		collapsed: /* @__PURE__ */ new Set(),
		search: {}
	};
	preFacet = [];
	scores = /* @__PURE__ */ new Map();
	defaultEmpty = () => n`No data`;
	searchTimer;
	hooked = /* @__PURE__ */ new Map();
	itemSizes = /* @__PURE__ */ new Map();
	virtualTotal = 0;
	virtualKeys = [];
	virtualWindow = {
		start: 0,
		end: 0,
		before: 0,
		after: 0
	};
	persistRestored = !1;
	constructor() {
		super(), this.searchDraft = "", this.showClearAll = !1, this.clearAllScope = [
			"search",
			"facets",
			"expression"
		], this.confirmClearAll = !1, this.defaultFilters = {}, this.expressionCombineMode = "and", this.operators = {}, this.toolbarPosition = "top", this.selectionMode = "multi", this.virtual = !1, this.estimatedItemSize = 48, this.allowUnsafeHtml = !1, this.templates = {}, this.layoutTemplates = {}, this.persistLayout = !1, this.persistKey = "default", this.persistFields = [
			"layout",
			"density",
			"columns"
		], this.deviceProfiles = "none";
	}
}, Y = class extends J {
	static properties = {
		pointerAdaptive: {
			type: Boolean,
			attribute: "pointer-adaptive"
		},
		coarsePointerSafeguard: {
			type: Boolean,
			attribute: "coarse-pointer-safeguard"
		},
		hoverActions: {
			type: String,
			attribute: "hover-actions",
			reflect: !0
		},
		gap: { type: String },
		rowGap: {
			type: String,
			attribute: "row-gap"
		},
		columnGap: {
			type: String,
			attribute: "column-gap"
		},
		masonryOrder: {
			type: String,
			attribute: "masonry-order"
		},
		onLayoutComplete: { attribute: !1 },
		stripAtStart: { state: !0 },
		stripAtEnd: { state: !0 },
		compactSlots: { attribute: !1 },
		denseSlots: { attribute: !1 },
		equalHeightRows: {
			type: Boolean,
			attribute: "equal-height-rows",
			reflect: !0
		},
		groupDescriptors: { attribute: !1 },
		expandedGroupKeys: { attribute: !1 }
	};
	pointerQuery;
	masonryObserver;
	masonryFrame = 0;
	onDataChange;
	onLoadStateChange;
	onDuplicateKey;
	onError;
	onRowsRendered;
	onItemsChanged;
	onStreamComplete;
	onStreamError;
	onRequestCancelled;
	onRetry;
	onPoll;
	onCacheHit;
	onMutationPending;
	onMutationCommit;
	onMutationRollback;
	onItemClick;
	onGroupExpand;
	onPageChange;
	onQueryChange;
	rowRenderCount = /* @__PURE__ */ new Map();
	constructor() {
		super(), this.groupDescriptors = [], this.pointerAdaptive = !1, this.coarsePointerSafeguard = !1, this.hoverActions = "hover", this.gap = "md", this.masonryOrder = "balanced", this.stripAtStart = !0, this.stripAtEnd = !1, this.compactSlots = [], this.denseSlots = [], this.equalHeightRows = !1, this.expandedGroupKeys = [];
	}
}, kt = class extends Y {
	source;
	rows = [];
	keyed = /* @__PURE__ */ new Map();
	rowCache = /* @__PURE__ */ new Map();
	dirty = /* @__PURE__ */ new Set();
	state = "idle";
	failure;
	runs = /* @__PURE__ */ new Set();
	loadQueued = !1;
	currentSignal;
	lastQuery = {};
	queue = Promise.resolve();
	generation = 0;
	queueEpoch = 0;
	stopStream;
	paused = !1;
	emissions = [];
	frame;
	streamDone = !1;
	attempt = 0;
	renderedKeys = [];
	focusedKey;
	announcement = "";
	batchFrame = !1;
	pollTimer;
	pollPaused = !1;
	pollCount = 0;
	reason = "initial";
	requeryQueued = !1;
	pending = /* @__PURE__ */ new Map();
	chains = /* @__PURE__ */ new Map();
	baseline = /* @__PURE__ */ new Map();
	groupStates = /* @__PURE__ */ new Map();
	requeryTimer;
	localCache = /* @__PURE__ */ new Map();
	cacheKeys = [];
}, X = class extends kt {
	static properties = { data: {
		attribute: !1,
		noAccessor: !0
	} };
	onVisibility;
	get data() {
		return P(m(this));
	}
	set data(e) {
		qe(m(this), e);
	}
	get loadState() {
		return F(m(this));
	}
	get error() {
		return I(m(this));
	}
	get signal() {
		return L(m(this));
	}
	get items() {
		return R(m(this));
	}
	getSort() {
		return z(m(this));
	}
	registerComparator(e, t) {
		B(m(this), e, t);
	}
	collators = /* @__PURE__ */ new Map();
	collatorFor(e) {
		return V(m(this), e);
	}
	compareField(e, t, n, r) {
		return H(m(this), e, t, n, r);
	}
	setSort(e, t = "api") {
		U(m(this), e, t);
	}
	clearSort() {
		W(m(this));
	}
	addSortLevel(e, t = "asc", n = "api") {
		G(m(this), e, t, n);
	}
	removeSortLevel(e, t = "api") {
		le(m(this), e, t);
	}
	moveSortLevel(e, t, n = "api") {
		ue(m(this), e, t, n);
	}
	rankingActive() {
		return de(m(this));
	}
}, At = class extends X {
	getMatchRanges(e, t) {
		return fe(m(this), e, t);
	}
	sortLabel() {
		return pe(m(this));
	}
	sortTemplate() {
		return me(m(this));
	}
	get toolbarContext() {
		return he(m(this));
	}
	toolbarTemplate(e) {
		return ge(m(this), e);
	}
	get slotContext() {
		return _e(m(this));
	}
	slotWrapper(e, t) {
		return ve(m(this), e, t);
	}
	slotTemplate(e) {
		return ye(m(this), e);
	}
	get itemCount() {
		return be(m(this));
	}
	get emptyContext() {
		return xe(m(this));
	}
	errorContext() {
		return Se(m(this));
	}
	setFilterExpression(e) {
		return Ce(m(this), e);
	}
	getFilterExpression() {
		return we(m(this));
	}
	validateFilterExpression(e) {
		return Te(m(this), e);
	}
	registerOperator(e, t) {
		Ee(m(this), e, t);
	}
	getActiveFilters() {
		return De(m(this));
	}
	removeFilter(e, t = "api") {
		ke(m(this), e, t);
	}
	clearAll() {
		Ae(m(this));
	}
	chipsTemplate() {
		return Re(m(this));
	}
	presetsAdapter() {
		return ze(m(this));
	}
	getPresets() {
		return Be(m(this));
	}
	loadPresets() {
		return Ve(m(this));
	}
	savePreset(e, t = !1) {
		return He(m(this), e, t);
	}
	applyPreset(e) {
		return je(m(this), e);
	}
	renamePreset(e, t) {
		return Me(m(this), e, t);
	}
	deletePreset(e) {
		return Ne(m(this), e);
	}
	get presetModified() {
		return Pe(m(this));
	}
	presetsTemplate() {
		return Fe(m(this));
	}
	getQueryState() {
		return Ie(m(this));
	}
	setQueryState(e) {
		Le(m(this), e);
	}
	queryStateChanged() {
		g(m(this));
	}
	getFilters() {
		return _(m(this));
	}
	setFacetValue(e, t, n = "api") {
		ee(m(this), e, t, n);
	}
	facetPanel() {
		return te(m(this));
	}
	get resultCount() {
		return ne(m(this));
	}
}, Z = class e extends At {
	static liveViews = /* @__PURE__ */ new Set();
	setSearch(e, t = "api") {
		re(m(this), e, t);
	}
	clearSearch() {
		ie(m(this));
	}
	flushSearch() {
		ae(m(this));
	}
	setSearchScope(e) {
		oe(m(this), e);
	}
	searchFieldList() {
		return se(m(this));
	}
	searchInput(e) {
		ce(m(this), e);
	}
	searchTemplate() {
		return v(m(this));
	}
	clearFilters() {
		y(m(this));
	}
	loadingResult() {
		return b(m(this));
	}
	emptyTemplateResult() {
		return x(m(this));
	}
	get showEmpty() {
		return S(m(this));
	}
	get emptyReason() {
		return C(m(this));
	}
	connectedCallback() {
		if (super.connectedCallback(), this.urlSync && this.urlSync.enabled !== !1) {
			let e = t.parseQueryState?.(location.search, this.urlSync.paramPrefix);
			e && this.setQueryState(e);
		}
		document.addEventListener("visibilitychange", this.onVisibility), e.liveViews.add(h(this)), this.addEventListener("scroll", m(this).onHostScroll), this.autoLoad && this.source && !Array.isArray(this.source) && m(this).load();
	}
	disconnectedCallback() {
		clearTimeout(this.searchTimer), document.removeEventListener("visibilitychange", this.onVisibility), this.responsiveObserver?.disconnect(), e.liveViews.delete(h(this)), this.removeEventListener("scroll", m(this).onHostScroll), m(this).clearPoll(), m(this).detachSource(), this.mediaObserver?.disconnect(), this.mediaObserver = void 0, m(this).runHooks(!0), super.disconnectedCallback();
	}
}, jt = i`
      [part='facet-histogram'] {
        display: flex;
        align-items: flex-end;
        block-size: 3rem;
        gap: 2px;
      }
      [part='facet-bar'] {
        flex: 1;
        background: currentcolor;
        opacity: 0.6;
        block-size: 0;
      }
      [part='facet-bar'][data-dim='true'] {
        opacity: 0.2;
      }
      [part='facet-bar'][data-level='1'] {
        block-size: 10%;
      }
      [part='facet-bar'][data-level='2'] {
        block-size: 20%;
      }
      [part='facet-bar'][data-level='3'] {
        block-size: 30%;
      }
      [part='facet-bar'][data-level='4'] {
        block-size: 40%;
      }
      [part='facet-bar'][data-level='5'] {
        block-size: 50%;
      }
      [part='facet-bar'][data-level='6'] {
        block-size: 60%;
      }
      [part='facet-bar'][data-level='7'] {
        block-size: 70%;
      }
      [part='facet-bar'][data-level='8'] {
        block-size: 80%;
      }
      [part='facet-bar'][data-level='9'] {
        block-size: 90%;
      }
      [part='facet-bar'][data-level='10'] {
        block-size: 100%;
      }
      [part='skeletons'][data-animation='pulse'] [part='skeleton'] {
        animation: war-dv-pulse 1.4s ease-in-out infinite;
      }
      [part='skeletons'][data-animation='wave'] [part='skeleton'] {
        animation: war-dv-pulse 0.9s linear infinite;
      }
      .war-visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      @keyframes war-dv-pulse {
        50% {
          opacity: 0.45;
        }
      }
      [part='group-header'][data-sticky='true'] {
        position: sticky;
        inset-block-start: 0;
        z-index: var(--war-data-view-sticky-z, 1);
        background: var(--war-data-view-group-header-bg, Canvas);
      }
      @media (prefers-reduced-motion: reduce) {
        [part='skeleton'] {
          animation: none !important;
        }
      }
`, Mt = i`
  :host {
    display: block;
  }
  .items {
    display: block;
  }
  :host([layout='grid']) .items {
    display: grid;
    gap: var(--war-data-view-row-gap, 1rem)
      var(--war-data-view-column-gap, 1rem);
    grid-template-columns: repeat(var(--war-data-view-columns, 3), 1fr);
  }
  :host([layout='grid']) .items > [part='group'] {
    grid-column: 1 / -1;
    margin-block-end: var(--war-data-view-section-spacing, 0);
  }
  :host([layout='grid']) [part='group'] > [role='group'] {
    display: grid;
    gap: var(--war-data-view-section-gap, var(--war-data-view-row-gap, 1rem));
    grid-template-columns: var(
      --war-data-view-section-columns,
      repeat(var(--war-data-view-columns, 3), 1fr)
    );
  }
  :host([layout='strip']) .items {
    display: flex;
    flex-wrap: nowrap;
    overflow-x: auto;
    overflow-y: hidden;
    column-gap: var(--war-data-view-column-gap, 0.75rem);
    scroll-behavior: var(--war-data-view-scroll-behavior, smooth);
    scroll-snap-type: var(--war-data-view-snap, none);
  }
  :host([layout='strip']) .items > [role='row'] {
    flex: 0 0 var(--war-data-view-strip-width, 180px);
    scroll-snap-align: var(--war-data-view-snap-align, none);
  }
  @media (prefers-reduced-motion: reduce) {
    :host([layout='strip']) .items {
      scroll-behavior: auto;
    }
  }
  :host([data-custom-layout]) .items {
    position: relative;
  }
  :host([data-custom-layout]) .items > [role='row'] {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0;
  }
  :host([layout='masonry']) .items {
    position: relative;
  }
  :host([layout='masonry']) .items > [role='row'] {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0;
    box-sizing: border-box;
  }
  :host([equal-height-rows]) .items {
    grid-auto-rows: 1fr;
  }
  [role='row'][tabindex] {
    cursor: pointer;
  }
  :host([layout='table']) [role='row'] {
    display: grid;
    grid-template-columns: var(--war-data-view-row-template, 1fr);
  }
  [data-align='end'] {
    text-align: end;
  }
  .media {
    position: relative;
    overflow: hidden;
    width: 100%;
    background: var(
      --war-data-view-media-placeholder,
      var(--war-color-surface-muted)
    );
    aspect-ratio: var(--war-data-view-media-ratio, auto);
  }
  .media img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: var(--war-data-view-media-fit, cover);
    object-position: var(--war-data-view-media-position, 50% 50%);
  }
  .media[data-state='loaded'] [part='placeholder'],
  .media:not([data-state='error']) [part='fallback'] {
    display: none;
  }
  .media [part='placeholder'],
  .media [part='fallback'] {
    position: absolute;
    inset: 0;
  }
  .media img {
    transition: opacity 200ms ease;
  }
  @media (prefers-reduced-motion: reduce) {
    .media img {
      transition: none;
    }
  }
  .media[data-state='error'] img {
    visibility: hidden;
  }
  :host([sticky-header]) [part='header'],
  :host([sticky-header]) [role='row']:has(> [role='columnheader']) {
    position: sticky;
    top: var(--war-data-view-sticky-offset, 0px);
    z-index: 2;
    background: var(
      --war-data-view-sticky-background,
      var(--war-color-surface)
    );
  }
  :host([sticky-footer]) [part='footer'] {
    position: sticky;
    bottom: 0;
    z-index: 2;
    background: var(
      --war-data-view-sticky-background,
      var(--war-color-surface)
    );
  }
  :host([data-stuck]) [part='header'] {
    box-shadow: var(--war-data-view-stuck-shadow, var(--war-shadow-sm));
  }
  :host([scroll-container='internal']) {
    overflow: auto;
    max-block-size: var(--war-data-view-max-height, none);
    scroll-padding-block: var(--war-data-view-sticky-padding, 0px);
  }
  :host([data-coarse]) [role='row'],
  :host([data-coarse]) button {
    min-block-size: 44px;
    min-inline-size: 44px;
  }
  [data-hover-action] {
    visibility: hidden;
  }
  :host([hover-actions='always']) [data-hover-action],
  :host([data-coarse]) [data-hover-action],
  [role='row']:hover [data-hover-action],
  [role='row']:focus-within [data-hover-action] {
    visibility: visible;
  }
  :host([hover-actions='never']) [data-hover-action] {
    display: none;
  }
  .stack > div {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  .stack dt {
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .stack dd {
    margin: 0;
  }
  :host([table-reflow='scroll'][layout='table']) .items {
    overflow-x: auto;
  }
  :host([table-reflow='scroll'][layout='table']) [role='row'] {
    min-width: max-content;
  }
  [data-align='center'] {
    text-align: center;
  }
  [role='gridcell'] {
    padding: var(--war-data-view-item-padding, 0.5rem 0.75rem);
    font-size: max(0.75rem, var(--war-data-view-font-size, 0.9375rem));
  }
  :host([layout='compact']) [role='gridcell'] {
    padding: var(--war-data-view-compact-padding, 0.25rem 0.5rem);
  }
  :host([layout='dense']) [role='gridcell'] {
    padding: var(--war-data-view-dense-padding, 0.125rem 0.375rem);
    font-size: 0.875em;
  }
`, Nt = {
	...X.properties,
	...K.properties,
	...q.properties,
	...J.properties,
	...Y.properties
};
// packages/components/dist/components/data-view/data-view-scroll-to-index.js
function Pt(e, n, r) {
	if (typeof n == "number" && r) return t.scrollToIndexAligned?.(e, n, r) ?? Promise.resolve();
	if (typeof n == "string") return t.scrollToIndex?.(e, n) ?? !1;
	let i = e.stripEl(), a = i?.querySelectorAll("[role=\"row\"]");
	i && a?.length && a[Math.max(0, Math.min(a.length - 1, Math.trunc(n)))].scrollIntoView({
		behavior: e.stripBehavior(),
		block: "nearest",
		inline: e.snap === "center" ? "center" : "start"
	});
}
// packages/components/dist/components/data-view/data-view-row-rendering.js
function Ft(e) {
	t.clearPersistedExpansion?.(e);
}
function It(e, t) {
	e.setGroups(void 0, !0, "api", t);
}
function Lt(e, t) {
	e.setGroups(void 0, !1, "api", t);
}
function Rt(e) {
	return e.renderFeature("localGroups");
}
function zt(e, t, i, a) {
	let o = e.separatorTemplate;
	if (!o || !e.showSeparators || !t) return r;
	let s = {
		prev: t,
		next: i,
		index: a
	}, c;
	try {
		c = o(s);
	} catch (e) {
		return j() && console.warn("WarDataView separatorTemplate threw", e), r;
	}
	return c == null || c === r ? r : n`<div role="separator" part="separator">${c}</div>`;
}
function Bt(e, i, a, o, s) {
	return n`${e.separatorResult(s, a, o)}${e.rowBody(i, a, o)}${e.detail ? t.renderDetail?.(e, i, a) : r}`;
}
function Vt(e, t, n, r) {
	let i = {
		selected: e.selectedKeys.includes(n),
		focused: e.focusedKey === n,
		index: r
	}, a = /* @__PURE__ */ new Set();
	try {
		let n = e.itemClass?.(t, i), r = (e) => {
			if (typeof e == "string") for (let t of e.split(/\s+/)) t && a.add(t);
		};
		if (typeof n == "string") r(n);
		else if (Array.isArray(n)) n.forEach(r);
		else if (n && typeof n == "object") for (let [e, t] of Object.entries(n)) t && r(e);
	} catch (e) {
		j() && console.warn("WarDataView itemClass threw", e);
	}
	return i.selected && a.add("selected"), i.focused && a.add("focused"), a.size ? [...a].join(" ") : void 0;
}
function Ht(e, t) {
	e.selectionMode === "none" || e.selectedKeys.includes(t) || e.setSelection(e.selectionMode === "single" ? [t] : [...e.selectedKeys, t]);
}
function Ut(e, t) {
	e.selectionMode !== "none" && (e.selectedKeys.includes(t) ? e.setSelection(e.selectedKeys.filter((e) => e !== t)) : e.selectItem(t));
}
function Wt(e, t) {
	e.selectedKeys = t, e.emit("selection-change", { keys: t });
}
function Gt(e, t) {
	let n = e.visible().map(([e]) => e), r = n.indexOf(t), i = n[r + 1] ?? n[r - 1], a = !!e.shadowRoot?.activeElement;
	Promise.resolve(e.removeItems(t)).then(async () => {
		await e.updateComplete, a && (i === void 0 ? e.renderRoot.querySelector("[part=\"empty\"]") : e.renderRoot.querySelector(`[data-war-row][data-key="${String(i)}"]`))?.focus();
	});
}
function Kt(e, t, n, r) {
	return qt(e, t, r, n);
}
function qt(e, i, o, s) {
	let c = e.treeData ? t.treeRowAttributes?.(e, i) : void 0;
	return n`<div
    role="row"
    tabindex=${e.selectionOptions ? t.rowTabindex?.(e, i) ?? "0" : "0"}
    aria-busy=${d(e.pending.has(i) || t.itemState?.(e, i) === "pending" ? "true" : void 0)}
    aria-level=${d(c?.level)}
    aria-expanded=${d(c?.expanded)}
    data-tree-indent=${d(c?.indent)}
    aria-setsize=${d(c?.size ?? (e.virtual ? e.virtualTotal : void 0))}
    aria-posinset=${d(c?.position ?? (e.virtual ? o + 1 : void 0))}
    class=${d(e.itemClasses(s, i, o))}
    style=${a(e.itemStyles(s, i, o))}
    data-war-row
    data-key=${String(i)}
    aria-keyshortcuts=${d(e.editing ? t.editShortcut?.(e) : void 0)}
    aria-label=${d(e.rowLabel(s))}
    aria-selected=${String(t.isSelected ? t.isSelected(e, i) : e.selectedKeys.includes(i))}
    @click=${(n) => {
		e.editing && t.editClick?.(e, i, n), e.selectionOptions && t.onRowClick?.(e, i, s, n), e.onItemClick?.(s, i), e.emit("item-click", {
			item: s,
			key: i
		});
	}}
    @contextmenu=${(n) => {
		e.selectionOptions && t.onRowContextMenu?.(e, i, n);
	}}
    @dblclick=${(n) => {
		e.editing && t.editDblClick?.(e, i, n), e.selectionOptions && t.onRowDoubleClick?.(e, i, s);
	}}
    @focusin=${() => {
		e.focusedKey = i, e.selectionOptions && t.onRowFocus?.(e, i);
	}}
    @keydown=${Yt(e, i, o, s)}
  >
    ${e.editing ? n`${t.renderEditor?.(e, i)}${t.renderDirty?.(e, i)}` : r}${e.reorderable ? t.renderReorderHandle?.(e, i, s) : r}${e.selectionOptions ? n`${t.renderSelectionCheckbox?.(e, i)}${t.renderItemLink?.(e, i, s)}` : r}${Jt(e, i, s, o, c)}
  </div>`;
}
function Jt(e, i, o, s, c) {
	return e.layout === "table" && e.rowColumns.length && !e.isStacked() ? e.rowContent(i, o, s) : n`<div
            role="gridcell"
            aria-colspan=${e.columns.length || 1}
            style=${a(c?.indent ? { "padding-inline-start": c.indent } : {})}
          >
            ${e.treeData || e.detail ? (t.renderRowPrefix ?? t.renderTreeToggle)?.(e, i, o) : r}${e.rowContent(i, o, s)}
          </div>`;
}
function Yt(e, n, r, i) {
	return (a) => {
		if (!(e.editing && t.editKeydown?.(e, a, n)) && !(e.selectionOptions && t.selectionKeydown?.(e, a, n))) {
			if (!(a.target instanceof HTMLElement && a.target !== a.currentTarget && /^(INPUT|TEXTAREA|SELECT)$/.test(a.target.tagName)) && (a.key === "ArrowDown" || a.key === "ArrowUp" || a.key === "Home" || a.key === "End" || [
				"strip",
				"grid",
				"masonry"
			].includes(e.layout) && (a.key === "ArrowLeft" || a.key === "ArrowRight"))) {
				if (a.preventDefault(), e.virtual) {
					let { goal: t, order: r } = Zt(e, n, a);
					if (t === void 0) return;
					Xt(e, t, r);
					return;
				}
				Qt(e, a, r);
			}
			if (a.key === " " || a.key === "Enter") {
				if (a.preventDefault(), e.selectionOptions) {
					if (a.key === "Enter" && t.onRowEnter?.(e, n, i)) return;
					t.applySelection?.(e, n, a, "keyboard");
				} else e.toggleSelection(n);
			}
		}
	};
}
function Xt(e, t, n) {
	let r = () => e.renderRoot.querySelector(`[data-war-row][data-key="${String(t)}"]`)?.focus();
	e.virtualKeys.includes(t) ? r() : (e.scrollToItem(n.indexOf(t)), e.updateComplete.then(r));
}
function Zt(e, t, n) {
	let r = e.visible().map(([e]) => e), i = r.indexOf(t), a = n.key === "ArrowDown" || n.key === "ArrowRight" ? 1 : -1, o = n.key === "Home" ? 0 : n.key === "End" ? r.length - 1 : i + a;
	return {
		goal: r[Math.max(0, Math.min(r.length - 1, o))],
		order: r
	};
}
function Qt(e, t, n) {
	let r = e.renderRoot.querySelectorAll("[data-war-row][tabindex]"), i = t.key === "Home" ? 0 : t.key === "End" ? r.length - 1 : n + (t.key === "ArrowDown" || t.key === "ArrowRight" && !e.isRtl() || t.key === "ArrowLeft" && e.isRtl() ? 1 : -1);
	r[Math.max(0, Math.min(r.length - 1, i))]?.focus();
}
// packages/components/dist/components/data-view/data-view-lazy-groups-view-state.js
function $t(e) {
	return t.lazyGroupsOf?.(e) ?? [];
}
function en(e, n) {
	t.expandLazyGroup?.(e, n);
}
function tn(e, n) {
	t.collapseLazyGroup?.(e, n);
}
function nn(e, n) {
	t.loadMoreGroup?.(e, n);
}
function rn(e, n) {
	return t.exportGroupedView?.(e, n) ?? "";
}
function an(e) {
	return t.getViewState?.(e);
}
function on(e, n) {
	t.setViewState?.(e, n);
}
function sn(e, n, r, i) {
	return t.parseValue?.(e, n, r, i) ?? {
		ok: !1,
		error: "format.parseNumber"
	};
}
function cn() {
	return t.getMessageKeys?.() ?? [];
}
function ln(e) {
	t.openShortcutHelp?.(e);
}
function un(e) {
	return t.getActiveItem?.(e);
}
function dn(e, n, r = "polite") {
	t.announce?.(e, n, r);
}
function fn(e) {
	return t.getColumnCount?.(e) ?? 1;
}
function pn(e) {
	return t.auditNames?.(e) ?? [];
}
function mn(e) {
	return t.resolveRole?.(e) ?? "grid";
}
function hn(e, n, r) {
	return t.moveItem?.(e, n, r) ?? !1;
}
function gn(e, n) {
	return t.retrySave?.(e, n) ?? !1;
}
function _n(e, n) {
	return t.itemState?.(e, n) ?? "idle";
}
function vn(e) {
	return t.undo?.(e) ?? !1;
}
function yn(e) {
	return t.redo?.(e) ?? !1;
}
function bn(e) {
	return t.canUndo?.(e) ?? !1;
}
function xn(e) {
	return t.canRedo?.(e) ?? !1;
}
function Sn(e) {
	t.clearHistory?.(e);
}
function Cn(e) {
	return t.saveChanges?.(e) ?? Promise.resolve(!1);
}
function wn(e) {
	t.cancelChanges?.(e);
}
function Tn(e) {
	return t.getChangeSet?.(e);
}
function En(e, n) {
	return t.deleteItems?.(e, n) ?? !1;
}
function Dn(e, n) {
	return t.addItem?.(e, n) ?? null;
}
function On(e) {
	return t.cancelEdit?.(e) ?? !1;
}
function kn(e, n) {
	return t.selectKeys?.(e, n) ?? 0;
}
function An(e, n) {
	return t.deselectKeys?.(e, n) ?? 0;
}
function jn(e, n, r) {
	return t.selectWhere?.(e, n, r) ?? 0;
}
function Mn(e, n) {
	return t.invertSelection?.(e, n) ?? !1;
}
function Nn(e, n) {
	return t.scrollToSelectedKey?.(e, n) ?? Promise.resolve(!1);
}
function Pn(e, n) {
	return t.batchSelection?.(e, n) ?? !1;
}
function Fn(e) {
	return t.selectAllState?.(e) ?? "none";
}
function In(e) {
	return t.toggleSelectAll?.(e) ?? !1;
}
function Ln(e) {
	return t.selectAll?.(e) ?? !1;
}
function Rn(e) {
	return t.clearSelection?.(e) ?? !1;
}
function zn(e) {
	t.selectEntireDataset?.(e);
}
function Bn(e) {
	return t.getSelectionModel?.(e);
}
function Vn(e, n) {
	return t.isSelected?.(e, n) ?? !1;
}
function Hn(e) {
	return t.anchorKeyOf?.(e);
}
function Un(e, n) {
	return t.focusIndex?.(e, n) ?? Promise.resolve();
}
function Wn(e) {
	t.runRetry?.(e);
}
function Gn(e) {
	t.loadNextCursor?.(e);
}
function Kn(e) {
	t.loadMore?.(e);
}
function qn(e) {
	return t.hasMore?.(e) ?? !1;
}
function Jn(e) {
	t.refreshPaging?.(e);
}
function Yn(e, n) {
	t.setPagerContainerWidth?.(e, n);
}
function Xn(e, n) {
	t.setPageSize?.(e, n);
}
function Zn(e, n) {
	t.goToPagerPage?.(e, n, "api");
}
// packages/components/dist/components/data-view/data-view-editing-selection-paging.js
function Qn(e, n) {
	t.scrollToGroupVirtual?.(e, n);
}
function $n(e, n) {
	t.scrollToItemVirtual?.(e, n);
}
function er(e, n, r) {
	return t.virtualGroupWindow?.(e, n, r);
}
function tr(e, n) {
	t.refreshGroup?.(e, n);
}
function nr(e) {
	t.refreshGroups?.(e);
}
// packages/components/dist/components/data-view/data-view-styles-theme-locale.js
function rr(e, n) {
	return t.adoptStyles?.(e, n) ?? 0;
}
function ir(e, n) {
	return t.portalTarget?.(e, n) ?? n;
}
function ar(e, n, r) {
	t.setTheme?.(e, n, r);
}
function or(e, n) {
	t.setDensity?.(e, n);
}
function sr(e, n, r) {
	return t.getRowProps?.(e, n, r) ?? {};
}
function cr(e, n, r) {
	return t.getCellProps?.(e, n, r) ?? {};
}
function lr(e, n, r) {
	return t.getHeaderProps?.(e, n, r) ?? {};
}
function ur(e) {
	return t.auditLayers?.(e) ?? {
		styles: 0,
		unlayered: 0,
		important: 0
	};
}
function dr(e) {
	t.refreshStyles?.(e);
}
function fr(e) {
	return t.resolveTheme?.(e) ?? "light";
}
function pr(e, n) {
	return t.getTokenValue?.(e, n) ?? "";
}
function mr(e, n, r) {
	return t.getMessage?.(e, n, r) ?? n;
}
function hr(e, n) {
	return t.setLocale?.(e, n) ?? Promise.resolve(n);
}
function gr(e) {
	return t.getResolvedLocale?.(e) ?? "en-US";
}
function _r(e, n, r) {
	return t.formatMessage?.(n, r, e.resolvedLocale) ?? n;
}
function vr(e, n, r) {
	return e.a11y && e.a11y.bidiIsolation !== !1 && t.bidiCell ? t.bidiCell(e, n, r) : r.format ? t.formatValue?.(e, n, r) ?? A(n[r.field]) : A(n[r.field]);
}
function yr(e) {
	return t.resolveDir?.(e) ?? "ltr";
}
// packages/components/dist/components/data-view/data-view-scroll-state-export.js
function br(e) {
	return t.getPageInfo?.(e);
}
function xr(e, n, r) {
	return t.scrollToItemKey?.(e, n, r) ?? Promise.resolve();
}
function Sr(e) {
	return t.getScrollState?.(e);
}
function Cr(e, n) {
	return t.restoreScrollState?.(e, n) ?? !1;
}
function wr(e) {
	t.remeasure?.(e);
}
function Tr(e, n, r) {
	return t.measureItemHeight?.(e, n, r) ?? 0;
}
function Er(e, n) {
	return t.getItemOffset?.(e, n) ?? 0;
}
function Dr(e, n = 0) {
	t.resetItemSizes?.(e, n);
}
function Or(e) {
	return t.getVisibleRange?.(e);
}
function kr(e) {
	return t.hasMoreBefore?.(e) ?? !1;
}
function Ar(e) {
	return t.hasMoreAfter?.(e) ?? !1;
}
function jr(e) {
	return t.unseenCount?.(e) ?? 0;
}
function Mr(e, n = 1, r = 0) {
	t.prefetchPages?.(e, n, r);
}
function Nr(e, n) {
	return t.applyTransaction?.(e, n) ?? {
		added: 0,
		updated: 0,
		removed: 0
	};
}
function Pr(e, n, r = {}, i = "pointer") {
	return t.applySelection?.(e, n, r, i) ?? !1;
}
function Fr(e, n, r) {
	return t.beginEdit?.(e, n, r) ?? !1;
}
function Ir(e) {
	let n = t.commitEdit?.(e) ?? !1;
	return {
		ok: n,
		errors: n ? [] : t.editErrors?.(e) ?? []
	};
}
function Lr(e) {
	return t.getChanges?.(e) ?? [];
}
function Rr(e, n) {
	return t.isDirty?.(e, n) ?? !1;
}
function zr(e) {
	return t.validateEdit?.(e) ?? Promise.resolve([]);
}
function Br(e, n) {
	return t.focusItem?.(e, n) ?? !1;
}
function Vr(e, n) {
	return t.getState?.(e, n) ?? { v: 1 };
}
function Hr(e, n, r) {
	return t.setState?.(e, n, r) ?? [];
}
function Ur(e) {
	return t.clearPersistedState?.(e) ?? Promise.resolve();
}
function Wr(e, n) {
	return t.exportData?.(e, n);
}
function Gr(e, n) {
	return t.exportDataAsync?.(e, n) ?? Promise.resolve(void 0);
}
function Kr(e, n) {
	return t.getExportRowCount?.(e, n) ?? 0;
}
function qr(e, n) {
	return t.copySelection?.(e, n) ?? Promise.resolve(void 0);
}
function Jr(e, n) {
	return t.getItemLink?.(e, n) ?? "";
}
function Yr(e, n, r) {
	return t.revealItem?.(e, n, r) ?? Promise.resolve(!1);
}
function Xr(e, n) {
	return t.saveView?.(e, n);
}
function Zr(e, n) {
	return t.applyView?.(e, n) ?? !1;
}
function Qr(e, n) {
	return t.deleteView?.(e, n) ?? !1;
}
function $r(e) {
	return t.listViews?.(e) ?? [];
}
function ei(e, n) {
	return t.getShareLink?.(e, n) ?? Promise.resolve("");
}
function ti(e, n, r) {
	return t.applyShareLink?.(e, n, r) ?? Promise.resolve(!1);
}
function ni(e, n) {
	t.printView?.(e, n);
}
// packages/components/dist/components/data-view/data-view-virtual-groups-detail.js
function ri(e, n) {
	t.setDetailOpen?.(e, n, !0, "api");
}
function ii(e, n) {
	t.setDetailOpen?.(e, n, !1, "api");
}
function ai(e, n) {
	t.setItemExpanded?.(e, [n], !0, "api");
}
function oi(e, n) {
	t.setItemExpanded?.(e, [n], !1, "api");
}
function si(e, n) {
	t.reloadChildren?.(e, n);
}
function ci(e, n) {
	t.expandToItem?.(e, n);
}
function li(e) {
	return e.visible().map(([e]) => e);
}
function ui(e, n) {
	t.selectGroup?.(e, n);
}
function di(e, n) {
	t.deselectGroup?.(e, n);
}
function fi(e) {
	return t.getSelection?.(e);
}
function pi(e, t) {
	if (!e.itemRendered && !e.itemUpdated && !e.itemRemoved && !e.viewRendered && !e.hooked.size) return;
	let n = new Map(e.visible().map(([e, t]) => [String(e), [e, t]])), r = /* @__PURE__ */ new Map();
	if (!t) for (let t of e.renderRoot.querySelectorAll("[data-war-row][data-key]")) {
		let e = t.dataset.key, i = n.get(e);
		i && r.set(e, {
			element: t,
			item: i[1],
			key: i[0]
		});
	}
	let i = [];
	for (let [t, n] of e.hooked) {
		let i = r.get(t);
		i && i.element === n.element || e.callHook(e.itemRemoved, n);
	}
	for (let [t, n] of r) {
		let r = e.hooked.get(t);
		!r || r.element !== n.element ? (e.callHook(e.itemRendered, n), i.push(n)) : r.item !== n.item && (e.callHook(e.itemUpdated, n), i.push(n));
	}
	if (e.hooked = r, i.length) try {
		e.viewRendered?.(i);
	} catch (e) {
		console.error("WarDataView viewRendered threw", e);
	}
}
function mi(e, t) {
	return e.itemSizes.get(t) ?? Math.max(1, e.estimatedItemSize || 48);
}
function hi(e, n) {
	let r = e.scrollTop, i = e.clientHeight || 600, a = e.virtualization?.enabled ? t.engineWindow?.(e, n.length, r, i) : void 0;
	if (a) return e.virtualWindow = a, e.virtualTotal = n.length, e.virtualKeys = n.slice(a.start, a.end).map(([e]) => e), n.slice(a.start, a.end);
	let o = 0, s = -1, c = n.length, l = 0;
	for (let t = 0; t < n.length; t++) {
		let a = e.sizeOf(n[t][0]);
		if (s === -1 && o + a > r && (s = t, l = o), o >= r + i) {
			c = t;
			break;
		}
		o += a;
	}
	s === -1 && (s = Math.max(0, n.length - 1));
	let u = Math.max(0, s - 4), d = Math.min(n.length, c + 4);
	for (let t = u; t < s; t++) l -= e.sizeOf(n[t][0]);
	let f = 0;
	for (let t = d; t < n.length; t++) f += e.sizeOf(n[t][0]);
	return e.virtualWindow = {
		start: u,
		end: d,
		before: l,
		after: f
	}, e.virtualTotal = n.length, e.virtualKeys = n.slice(u, d).map(([e]) => e), n.slice(u, d);
}
function gi(e, t) {
	let n = e.renderRoot.querySelector(`[data-war-row][data-key="${String(t)}"]`);
	if (!n) return;
	let r = Math.round(n.getBoundingClientRect().height || n.offsetHeight);
	if (r > 0 && Math.abs(r - e.sizeOf(t)) > 1) {
		let n = [...e.keyed.keys()].indexOf(t), i = r - e.sizeOf(t);
		e.itemSizes.set(t, r), n >= 0 && n < e.virtualWindow.start + 4 && e.scrollTop > 0 && (e.scrollTop += i), e.itemSizeChange?.({
			key: t,
			size: r
		}), e.emit("item-size-change", {
			key: t,
			size: r
		}), e.requestUpdate();
	}
	return r;
}
function _i(e, t) {
	let n = e.visible(), r = Math.max(0, Math.min(n.length - 1, Math.trunc(t))), i = 0;
	for (let t = 0; t < r; t++) i += e.sizeOf(n[t][0]);
	e.scrollTop = i, e.requestUpdate();
}
function vi(e) {
	let n = e.groupTree();
	return n ? t.flattenGroups?.(n, (t) => e.toggleLocalGroup(t), (n) => !!t.isGroupCollapsed?.(e, n), e.groupOptions) ?? [] : [];
}
function yi(e) {
	return !e.groupBy || e.grouped || !t.groupTreeFor ? null : t.groupTreeFor(e, e.visible(), {
		...e.groupOptions,
		groupBy: e.groupBy,
		groupHeaderLabel: e.groupHeaderLabel,
		groupKeyEquals: e.groupKeyEquals,
		maxGroupDepth: e.maxGroupDepth
	});
}
function bi(e) {
	let n = e.groupTree();
	return n ? t.listGroups?.(n) ?? [] : [];
}
function xi(e) {
	let n = e.getGroups(), r = t.groupsSignature?.(n) ?? "";
	r !== e.groupsSeen && (e.groupsSeen = r, e.emit("groups-change", { groups: n }), n.some((e) => e.aggregates) && e.emit("aggregates-change", { aggregates: Object.fromEntries(n.map((e) => [e.key, e.aggregates ?? {}])) }));
}
function Si(e, n, r, i, a) {
	let o = n?.map((e) => t.groupKeyOf?.(e));
	t.setGroupsExpanded?.(e, e.getGroups().filter((e) => o ? o.includes(e.key) : a == null || e.level === a), r, i);
}
function Ci(e, t) {
	let n = e.getGroups().find((e) => e.key === t);
	n && e.setGroups([n.keyPath], "toggle", "user");
}
function wi(e, t) {
	e.setGroups([t], !0, "api");
}
function Ti(e, t) {
	e.setGroups([t], !1, "api");
}
// packages/components/dist/components/data-view/data-view-flip-media-hooks.js
function Ei(e, t, n) {
	try {
		t?.(n);
	} catch (e) {
		console.error("WarDataView hook threw", e);
	}
}
function Di(e, t) {
	let i = e.getFieldValue(t, "title"), a = e.getFieldValue(t, "subtitle"), o = e.getFieldValue(t, "description"), s = e.getFieldValue(t, "image"), c = e.getFieldValue(t, "badge");
	return [
		i,
		a,
		o,
		s,
		c
	].every((e) => e === void 0) ? n`${Object.values(t).map(A).join(" · ")}` : n`${s ? n`<img part="image" alt="" src=${A(s)} />` : r}
    <span part="title">${e.highlighted(t, "title", i)}</span>
    <span part="subtitle">${e.highlighted(t, "subtitle", a)}</span>
    <span part="description"
      >${e.highlighted(t, "description", o)}</span
    >
    ${c === void 0 ? r : n`<span part="badge">${A(c)}</span>`}`;
}
function Oi(e, t) {
	if (!e.fieldMap?.title) return;
	let n = e.getFieldValue(t, "title");
	return n == null ? void 0 : N(n);
}
function ki(e) {
	if (!e.flipEnabled()) return;
	let t = e.getBoundingClientRect(), n = /* @__PURE__ */ new Map();
	for (let r of e.renderRoot.querySelectorAll(".items > [data-war-row]")) {
		if (n.size >= e.transitionMaxItems) break;
		let i = r.getBoundingClientRect();
		i.bottom >= t.top && i.top <= t.bottom + 4e3 && n.set(r, i);
	}
	e.flipFirst = n;
}
function Ai(e) {
	return e.transition !== "none" && e.transitionDuration > 0 && !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}
function ji(e) {
	let t = e.flipFirst;
	e.flipFirst = void 0;
	for (let t of e.flipRuns.splice(0)) t.cancel();
	if (!t?.size) return;
	let n = [];
	for (let [r, i] of t) {
		if (!(r instanceof HTMLElement) || typeof r.animate != "function") continue;
		let t = r.getBoundingClientRect(), a = e.transition === "fade" ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: `translate(${i.left - t.left}px, ${i.top - t.top}px)` }, { transform: "none" }];
		n.push(r.animate(a, {
			duration: e.transitionDuration,
			easing: e.transitionEasing
		}));
	}
	n.length && (e.flipRuns = n, e.onTransitionStart?.(), e.emit("transition-start", {}), Promise.allSettled(n.map((e) => e.finished)).then(() => {
		e.flipRuns === n && (e.flipRuns = [], e.onTransitionEnd?.(), e.emit("transition-end", {}));
	}));
}
function Mi(e) {
	e.restoreLayoutFocus(), e.flipFirst && e.playFlip(), e.toggleAttribute("data-custom-layout", e.constructor.customLayouts.has(e.layout)), e.constructor.customLayouts.has(e.layout) && e.placeCustom(), (e.stickyHeader || e.stickyFooter) && e.warnShortContainer();
	let n = e.renderedKeys.splice(0);
	if (n.length && e.onRowsRendered?.(n), e.runHooks(!1), e.a11yRole && t.syncRoles?.(e), Ni(e), e.groupDataSource && t.syncLazyGroups?.(e), (e.groupBy || e.groupsSeen) && (e.notifyGroups(), t.syncSearchGroups?.(e)), e.stickyGroupHeaders && t.watchPinnedGroup?.(e), e.observeMedia(), e.virtual) for (let t of e.virtualKeys) e.measureItem(t);
}
function Ni(e) {
	e.a11y && (t.syncNames?.(e), t.syncFocus?.(e), t.syncNav?.(e), t.syncAnnouncer?.(e), t.syncRing?.(e), t.syncRestore?.(e), t.syncAction?.(e), t.syncPosition?.(e), t.syncMotion?.(e), t.syncForced?.(e), t.syncTarget?.(e), t.syncHelp?.(e)), t.syncTheme?.(e), t.syncDensity?.(e), e.theme && t.syncTokens?.(e), t.syncStates?.(e), t.syncMotion2?.(e), t.syncParts?.(e), t.syncConditional?.(e), t.syncUnstyled?.(e), t.syncScope?.(e), e.stateOptions && (t.syncState?.(e), t.syncClipboard?.(e), t.syncDeepLink?.(e), t.syncBus?.(e), t.syncShareLink?.(e)), e.indexBar && t.syncIndex?.(e), (e.hasAttribute("dir") || e.locale) && t.syncDir?.(e), e.formatting?.relativeRefreshInterval !== void 0 && t.syncRelative?.(e), e.selectionOptions && t.syncSelection?.(e), e.keyboardNavigation?.enabled && t.syncKeyboard?.(e), e.scrollRestoration?.enabled && t.syncScrollRestore?.(e), e.paging && (t.syncPagingState?.(e), t.syncPaging?.(e), t.syncLoadMore?.(e), t.syncCursor?.(e), t.syncBidi?.(e));
}
function Pi(e) {
	if (e.mediaLazy && typeof IntersectionObserver < "u") {
		e.mediaObserverMargin !== e.mediaRootMargin && (e.mediaObserver?.disconnect(), e.mediaObserver = void 0), e.mediaObserver ??= new IntersectionObserver((t) => {
			let n = !1;
			for (let r of t) {
				if (!r.isIntersecting) continue;
				let t = r.target;
				e.mediaObserver?.unobserve(t);
				let i = t.dataset.src ?? "";
				e.mediaLoaded.add(i);
				for (let [t, n] of e.keyed) A(n[e.mediaField ?? ""]) === i && e.rowCache.delete(t);
				n = !0;
			}
			n && e.requestUpdate();
		}, { rootMargin: e.mediaRootMargin }), e.mediaObserverMargin = e.mediaRootMargin;
		for (let t of e.renderRoot.querySelectorAll(".media img[data-src]:not([src])")) e.mediaObserver.observe(t);
	}
}
// packages/components/dist/components/data-view/data-view-persisted-highlight.js
function Fi(e) {
	if (e.persistLayout && !e.persistRestored) {
		e.persistRestored = !0;
		try {
			let t = e.storage()?.getItem(e.storageName());
			if (!t) return;
			let n = JSON.parse(t), r = e.layout;
			e.persistFields.includes("layout") && typeof n.layout == "string" && (!e.layoutModes.length || e.layoutModes.includes(n.layout)) && (e.layout = n.layout), e.persistFields.includes("density") && typeof n.density == "string" && (e.density = n.density), e.persistFields.includes("columns") && typeof n.columns == "number" && (e.gridColumns = n.columns), e.layout !== r && (e.announcement = `Layout: ${e.layout}`);
		} catch {
			j() && console.warn("WarDataView: persisted layout is unreadable");
			try {
				e.storage()?.removeItem(e.storageName());
			} catch {}
		}
	}
}
function Ii(e) {
	if (!e.persistLayout || !e.persistRestored) return;
	let t = {
		layout: e.layout,
		density: e.density,
		columns: e.gridColumns
	}, n = Object.fromEntries(e.persistFields.map((e) => [e, t[e]]));
	try {
		e.storage()?.setItem(e.storageName(), JSON.stringify(n));
	} catch {
		j() && console.warn("WarDataView: storage unavailable, not persisting");
	}
}
function Li(e) {
	try {
		e.storage()?.removeItem(e.storageName());
	} catch {}
}
function Ri(e) {
	return e.dir === "rtl" || e.dir !== "ltr" && getComputedStyle(e).direction === "rtl";
}
function zi(e) {
	let t = !!((e.pointerAdaptive || e.coarsePointerSafeguard) && globalThis.matchMedia?.("(any-pointer: coarse)").matches);
	e.toggleAttribute("data-coarse", t);
}
function Bi(e) {
	let t = e.constructor.customLayouts.get(e.layout), n = e.stripEl();
	if (!t || !n) return;
	let r = [...n.querySelectorAll(":scope > [role=\"row\"]")];
	try {
		let e = r.map((e) => t.measure ? t.measure(e) : {
			width: e.offsetWidth,
			height: e.offsetHeight
		}), i = t.place(e, { width: n.clientWidth });
		r.forEach((e, t) => {
			let n = i[t] ?? {
				x: 0,
				y: 0
			};
			e.style.setProperty("transform", `translate(${n.x}px, ${n.y}px)`);
		}), n.style.setProperty("height", `${Math.max(0, ...i.map((t, n) => t.y + (e[n]?.height ?? 0)))}px`);
	} catch (t) {
		console.error("WarDataView: custom layout failed, falling back to list", t), e.setLayout("list", "api");
	}
}
function Vi(e, t, n) {
	let r = e.fieldMap?.[n] ?? n;
	try {
		if (typeof r == "function") return r(t);
		let e = t;
		for (let t of N(r).split(".")) {
			if (e == null) return;
			e = e[t];
		}
		return e;
	} catch {
		j() && console.warn(`WarDataView: fieldMap accessor for "${n}" threw`);
		return;
	}
}
function Hi(e) {
	let t = e.highlight, n = typeof t == "object" ? t : {};
	return {
		on: !!t,
		fields: n.fields ?? [
			"title",
			"subtitle",
			"description"
		],
		caseSensitive: n.caseSensitive ?? !1,
		ignoreDiacritics: n.ignoreDiacritics ?? !0,
		className: n.className ?? ""
	};
}
function Ui(e, n, r) {
	let i = "", a = [], o = 0;
	for (let s of r) {
		let r = s;
		e.searchSensitivity && t.foldSearch ? r = t.foldSearch(e, s) : n.ignoreDiacritics && (r = r.normalize("NFD").replace(/\p{M}/gu, "")), !e.searchSensitivity && !n.caseSensitive && (r = r.toLowerCase());
		for (let e = 0; e < r.length; e++) a.push(o);
		i += r, o += s.length;
	}
	return a.push(o), {
		text: i,
		origin: a
	};
}
function Wi(e, t, n) {
	let r = e(t), i = [];
	for (let t of n) {
		let n = e(t).text;
		if (n) for (let e = r.text.indexOf(n); e !== -1; e = r.text.indexOf(n, e + n.length)) i.push([r.origin[e], r.origin[e + n.length]]);
	}
	return i;
}
function Gi(e) {
	e.sort((e, t) => e[0] - t[0]);
	let t = [];
	for (let n of e) {
		let e = t.at(-1);
		e && n[0] <= e[1] ? e[1] = Math.max(e[1], n[1]) : t.push([...n]);
	}
	return t;
}
function Ki(e, t, r = e.searchText) {
	let i = e.highlightOptions(), a = r.split(/\s+/).filter(Boolean);
	if (!a.length || !t) return n`${t}`;
	let o = Wi((t) => Ui(e, i, t), t, a);
	if (!o.length) return n`${t}`;
	let s = Gi(o), c = [], l = 0;
	for (let [e, r] of s) e > l && c.push(n`${t.slice(l, e)}`), c.push(n`<mark class=${i.className}>${t.slice(e, r)}</mark>`), l = r;
	return l < t.length && c.push(n`${t.slice(l)}`), n`${c}`;
}
function qi(e, t, r, i) {
	let a = e.highlightOptions(), o = A(i);
	if (e.highlightMatches && e.searchText.trim()) {
		let i = e.getMatchRanges(t, r);
		if (i.length) {
			let e = [], t = 0;
			for (let [r, a] of i) r > t && e.push(n`${o.slice(t, r)}`), e.push(n`<mark>${o.slice(r, a)}</mark>`), t = a;
			return e.push(n`${o.slice(t)}`), n`${e}`;
		}
	}
	return a.on && e.searchText.trim() && a.fields.includes(r) ? e.highlightText(o) : n`${o}`;
}
// packages/components/dist/components/data-view/data-view-responsive-templates.js
var Ji = {
	xs: 0,
	sm: 480,
	md: 768,
	lg: 1024,
	xl: 1280
};
function Yi(e, t, n) {
	let r = Object.entries(t).map(([e, t]) => [
		e,
		Ji[e] ?? Number(e),
		t
	]).filter(([, e]) => Number.isFinite(e)).sort((e, t) => e[1] - t[1]), i = e.activeBreakpoint, a = r.filter(([e, t]) => n >= t - (e === i ? 8 : 0)), o = {};
	for (let [, , e] of a) Object.assign(o, e);
	return {
		resolved: o,
		next: a.at(-1)?.[0]
	};
}
function Xi(e, t) {
	e.applyingBreakpoint = !0;
	try {
		t.layout && !e.layoutOverridden && (!e.layoutModes.length || e.layoutModes.includes(t.layout) ? e.setLayout(t.layout) : console.warn(`WarDataView: breakpoint layout "${t.layout}" is not in layoutModes`));
	} finally {
		e.applyingBreakpoint = !1;
	}
	t.columns !== void 0 && (e.gridColumns = t.columns), t.gap !== void 0 && (e.gap = t.gap), t.density !== void 0 && (e.density = t.density), t.mediaAspectRatio !== void 0 && (e.mediaAspectRatio = t.mediaAspectRatio);
}
function Zi(e, t = !1) {
	let n = e.breakpoints;
	if (!n) return;
	let r = e.breakpointBasis === "viewport" ? globalThis.innerWidth : e.getBoundingClientRect().width;
	if (!(r > 0) && !t) return;
	let { resolved: i, next: a } = Yi(e, n, r), o = e.activeBreakpoint;
	if (Xi(e, i), a === o) return;
	e.activeBreakpoint = a, e.responsiveTemplates && (e.rowCache.clear(), e.requestUpdate());
	let s = {
		previous: o,
		next: a,
		resolvedOptions: i
	};
	e.onBreakpointChange?.(s), e.emit("breakpoint-change", s);
}
function Qi(e) {
	if (e.tableReflow === "none") return;
	let t = Math.round(e.getBoundingClientRect().width);
	t > 0 && t !== e.tableWidth && (e.tableWidth = t);
}
function $i(e) {
	e.responsiveObserver?.disconnect(), e.responsiveObserver = void 0, e.responsiveMode === "none" && !e.breakpoints && e.tableReflow === "none" || typeof ResizeObserver > "u" || (e.responsiveObserver = new ResizeObserver(() => requestAnimationFrame(() => {
		e.updateResponsiveColumns(), e.updateBreakpoints(), e.measureTable();
	})), e.responsiveObserver.observe(e));
}
function ea(e) {
	return e.layout === "table" && e.tableReflow === "stack" && e.tableWidth > 0 && e.tableWidth < e.reflowBelow;
}
function ta(e) {
	let t = e.rowColumns;
	if (e.tableReflow === "none" || !e.tableWidth) return t;
	let n = t.filter((t) => !t.hideBelow || e.tableWidth >= t.hideBelow);
	return n.length || !t.length ? n : [[...t].sort((e, t) => (e.priority ?? 99) - (t.priority ?? 99))[0]];
}
function na(e) {
	let t = e.scrollTop > 0;
	e.toggleAttribute("data-stuck", t), e.virtual && e.requestUpdate();
}
function ra(e, t, n) {
	if (!e.templateSelector) return;
	let r;
	try {
		r = e.templateSelector(t, n, e.layout);
	} catch (e) {
		j() && console.warn("WarDataView templateSelector threw", e);
	}
	let i = r == null ? void 0 : e.templates[r];
	if (i) return {
		key: r,
		template: i
	};
	j() && console.warn(`WarDataView: no template for key "${String(r)}"`);
	let a = e.fallbackTemplateKey, o = a ? e.templates[a] : void 0;
	return a && o ? {
		key: a,
		template: o
	} : void 0;
}
function ia(e, t, n) {
	let r = e.key(t, n);
	return {
		item: t,
		index: n,
		layout: e.layout,
		density: e.density,
		columns: e.gridColumns,
		selected: e.selectedKeys.includes(r),
		focused: e.focusedKey === r,
		group: e.groupBy ? A((() => {
			let n = Array.isArray(e.groupBy) ? e.groupBy[0] : e.groupBy;
			return typeof n == "function" ? Array.isArray(e.groupBy) ? void 0 : n(t) : n ? t[n] : void 0;
		})() ?? "Ungrouped") : void 0,
		locale: e.locale,
		breakpoint: e.activeBreakpoint,
		actions: {
			select: () => e.selectItem(r),
			toggle: () => e.toggleSelection(r),
			remove: () => e.removeWithFocus(r)
		},
		format: e.formatHelpers(),
		html: (t) => e.safeHtml(t)
	};
}
function aa(e, r) {
	let i = A(r);
	if (e.allowUnsafeHtml && !e.sanitizer) return j() && console.warn("WarDataView: allowUnsafeHtml renders HTML unsanitized"), n`${f(i)}`;
	let a = e.sanitizer ?? t.sanitizeDataViewHtml;
	return a ? n`${f(a(i))}` : n`${i}`;
}
function oa(e) {
	let t = e.locale || void 0;
	return {
		date: (e, n) => {
			let r = e instanceof Date ? e : new Date(String(e));
			return Number.isNaN(r.getTime()) ? "" : new Intl.DateTimeFormat(t, n).format(r);
		},
		number: (e, n) => {
			let r = Number(e);
			return Number.isFinite(r) ? new Intl.NumberFormat(t, n).format(r) : "";
		},
		plural: (e, n) => new Intl.PluralRules(t).select(e) === "one" ? n.one : n.other
	};
}
function sa(e) {
	try {
		return e.storageAdapter ?? globalThis.localStorage;
	} catch {
		return;
	}
}
function ca(e) {
	return `war-data-view:${e.persistKey}`;
}
function la(e) {
	if (e.responsiveMode === "none") return;
	let t = e.responsiveMode === "viewport" ? globalThis.innerWidth : e.getBoundingClientRect().width;
	if (!(t > 0) || Math.abs(t - e.lastResponsiveWidth) < 1) return;
	e.lastResponsiveWidth = t;
	let n = Number.parseFloat(e.resolveGap(e.columnGap ?? e.gap)), r = e.computeColumns(t, Number.isFinite(n) ? n : 0);
	r !== e.gridColumns && (e.gridColumns = r, e.onColumnsChange?.(r), e.emit("columns-change", { columns: r }));
}
function ua(e) {
	e.layoutOverridden = !1, e.updateBreakpoints(!0);
}
// packages/components/dist/components/data-view/data-view-local-mutations.js
function da(e, t) {
	e.localAdd(t);
}
function fa(e, t, n, r) {
	let i = e.rows.map((r, i) => e.key(r, i) === t ? n : r);
	e.selectedKeys = e.selectedKeys.map((e) => e === t ? r : e), e.commitItems(i, {
		added: [r],
		updated: [],
		removed: [t]
	});
}
function pa(e, t) {
	try {
		return t();
	} catch {
		return n`Unable to display host content`;
	}
}
function ma(e, t, r) {
	let i = e.layout === "compact" ? e.compactSlots : e.layout === "dense" ? e.denseSlots : [];
	if (e.isStacked() && e.rowColumns.length) return n`<dl role="presentation" class="stack">
      ${e.shownColumns().map((r) => n`<div role="presentation">
            <dt>${r.header ?? r.field}</dt>
            <dd>${e.cellValue(t, r)}</dd>
          </div>`)}
    </dl>`;
	if (e.layout === "table" && e.rowColumns.length) return n`${e.shownColumns().map((r, i) => n`<div
            role="gridcell"
            data-align=${r.align ?? "start"}
            aria-colindex=${i + 1}
          >
            ${e.cellValue(t, r)}
          </div>`)}`;
	if (i.length) return n`${i.map((e) => A(t[e])).join(" · ")}`;
	let a = ha(e, t, r);
	return a == null ? (j() && console.warn(`WarDataView: template for "${e.layout}" returned nothing`), n`<span part="empty-item"></span>`) : e.mediaField ? n`${e.mediaBox(t)}${a}` : a;
}
function ha(e, t, n) {
	let r = e.selectTemplate(t, n);
	return (r?.template ?? (e.activeBreakpoint ? e.responsiveTemplates?.[e.activeBreakpoint] : void 0) ?? e.layoutTemplates[e.layout] ?? e.templates[e.layout] ?? (e.layout === "grid" && e.cardTemplate ? e.cardTemplate : e.itemTemplate))(t, n, {
		...e.templateContext(t, n),
		templateKey: r?.key
	});
}
function ga(e, t, n, r) {
	let i = e.rowCache.get(t), a = j() ? M(n) : "";
	if (i && i.item === n && !e.dirty.has(t)) return j() && e.updateMode === "immutable" && i.snapshot !== a && (console.warn("WarDataView: replace mutated items immutably or use notifyChanged", t), i.snapshot = a), i.template;
	e.dirty.delete(t);
	let o = e.safeTemplate(() => e.templateFor(n, r));
	return e.rowCache.set(t, {
		item: n,
		snapshot: a,
		template: o
	}), e.rowRenderCount.set(t, (e.rowRenderCount.get(t) ?? 0) + 1), e.renderedKeys.push(t), o;
}
function _a(e) {
	let t = e.restoreFocusKey;
	if (e.restoreFocusKey = void 0, t === void 0 || !e.preserveFocus) return;
	let n = e.visible().findIndex(([e]) => e === t), r = e.renderRoot.querySelectorAll("[data-war-row][tabindex]")[n];
	r && (r.focus({ preventScroll: !0 }), e.scrollAnchor === "focused" ? r.scrollIntoView?.({
		block: "nearest",
		inline: "nearest"
	}) : e.scrollAnchor === "top" && (e.scrollTop = 0));
}
function va(e, t, n) {
	return Math.min(Math.max(1, Math.trunc(e.maxColumns) || 1), Math.max(1, Math.floor((t + n) / (e.minItemWidth + n))));
}
function ya(e, t) {
	let n = Array.isArray(t) ? t : [t], r = new Set(e.keyed.keys()), i = [];
	for (let [t, a] of n.entries()) {
		let n = e.key(a, e.rows.length + t);
		if (r.has(n)) {
			if (j()) throw Error(`WarDataView duplicate key: ${n}`);
		} else r.add(n), i.push(n);
	}
	let a = e.insertPosition === "start" ? [...n, ...e.rows] : [...e.rows, ...n];
	e.commitItems(a, {
		added: i,
		updated: [],
		removed: []
	});
}
function ba(e, t, n = !1) {
	let r = new Map((Array.isArray(t) ? t : [t]).map((t, n) => [e.key(t, n), t])), i = [], a = e.rows.map((t, a) => {
		let o = e.key(t, a), s = r.get(o);
		return s ? (i.push(o), n ? s : {
			...t,
			...s
		}) : t;
	});
	e.commitItems(a, {
		added: [],
		updated: i,
		removed: []
	});
}
function xa(e, t) {
	let n = new Set((Array.isArray(t) ? t : [t]).map((t) => typeof t == "object" ? e.key(t, e.rows.indexOf(t)) : t)), r = [...e.keyed.keys()].filter((e) => n.has(e));
	e.commitItems(e.rows.filter((t, r) => !n.has(e.key(t, r))), {
		added: [],
		updated: [],
		removed: r
	});
}
function Sa(e, t) {
	let n = Array.isArray(t) ? t : [t], r = [...e.rows], i = new Map(r.map((t, n) => [e.key(t, n), n])), a = {
		added: [],
		updated: [],
		removed: []
	}, o = [];
	for (let t of n) {
		let n = e.key(t, r.length + o.length), s = i.get(n);
		s === void 0 ? (i.set(n, r.length), r.push(t), o.push(t), a.added.push(n)) : (r[s] = {
			...r[s],
			...t
		}, a.updated.push(n));
	}
	e.insertPosition === "start" && o.length && r.unshift(...r.splice(r.length - o.length)), e.commitItems(r, a);
}
function Ca(e, t, n) {
	e.accept(t, "items"), e.onItemsChanged?.(n), e.emit("items-changed", n);
}
// packages/components/dist/components/data-view/data-view-stream-control.js
function wa(e) {
	if (e.paused || !e.isConnected) return;
	let t = e.emissions.splice(0);
	for (let n of t) Array.isArray(n) ? e.accept(n, "stream") : (n.added?.length && e.addItems(n.added), n.updated?.length && e.updateItems(n.updated), n.removed?.length && e.removeItems(n.removed), e.state === "loading" && e.accept(e.rows, "stream"));
	e.streamDone && e.state === "loading" && e.accept([], "stream-complete");
}
function Ta(e, t) {
	let n = e.remoteLoaded();
	n ? n.bindStream.call(e, t) : e.remoteModule().then((n) => {
		e.source === t && n.bindStream.call(e, t);
	});
}
function Ea(e) {
	e.paused = !0;
}
function Da(e) {
	e.paused = !1, e.flushStream();
}
// packages/components/dist/components/data-view/data-view-remote-requery.js
function Oa(e) {
	e.requeryQueued && (e.requeryQueued = !1, e.requeryTimer = void 0, e.start(e.state === "loaded" || e.state === "empty", e.query));
}
function ka(e) {
	return !!(e.remoteOperations.grouping && e.groupDescriptors.length);
}
function Aa(e, n, r, i) {
	let { needle: a, fieldList: o, trimmed: s, fold: c } = r, l = (e.searchScope ? o?.filter((t) => t.field === e.searchScope) : o) ?? Object.keys(n).map((e) => ({ field: e })), u = 0;
	for (let e of l) {
		let r = e.accessor ? e.accessor(n) : n[e.field], o = Array.isArray(r) ? r.map(N).join(" ") : N(r);
		if (!o) continue;
		let l = e.weight ?? 1;
		if (i && a.length > 2) {
			let e = t.fuzzyMatch?.(o, s, i);
			e && (u = Math.max(u, e.score * l));
		} else c(o).includes(a) && (u = Math.max(u, l));
	}
	return u;
}
function ja(e, t, n) {
	let r = e.fuzzy?.enabled ? e.fuzzy : void 0, i = t.filter(([t, i]) => {
		let a = Aa(e, i, n, r);
		return a > 0 && e.scores.set(t, a), a > 0;
	});
	return e.fuzzy?.enabled && e.fuzzy.rankResults !== !1 && !e.sortDescriptors.length && i.sort((t, n) => (e.scores.get(n[0]) ?? 0) - (e.scores.get(t[0]) ?? 0)), i;
}
function Ma(e) {
	let n = [...e.keyed];
	if (e.mode === "server") return n;
	let { needle: r, fieldList: i, trimmed: a, fold: o, entries: s } = Na(e, n);
	n = s, r && (n = ja(e, n, {
		needle: r,
		fieldList: i,
		trimmed: a,
		fold: o
	})), n = Pa(e, e.remoteOperations.filter ? void 0 : e.filterExpression, n);
	let c = e.treeData ? t.treeVisible?.(e, n) ?? n : n;
	return e.paging ? t.pageSlice?.(e, c) ?? c : c;
}
function Na(e, n) {
	e.filter && (n = n.filter(([, t]) => e.filter?.(t)));
	let r = (n) => {
		if (e.searchSensitivity && t.foldSearch) return t.foldSearch(e, n);
		let r = n.normalize("NFC"), i = e.searchCaseSensitive ? r : r.toLowerCase();
		return e.highlightOptions().on && e.highlightOptions().ignoreDiacritics ? i.normalize("NFD").replace(/\p{M}/gu, "") : i;
	}, i = e.searchText.trim(), a = e.searchFieldList();
	a && !a.length && i && console.warn("WarDataView: searchFields is empty, search is disabled");
	let o = i.length >= e.searchMinLength && (!a || a.length) ? r(i) : "";
	return e.scores.clear(), {
		needle: o,
		fieldList: a,
		trimmed: i,
		fold: r,
		entries: n
	};
}
function Pa(n, r, i) {
	let a = {
		...t.builtInOperators,
		...n.operators
	};
	if (r && (i = i.filter(([, e]) => t.evaluateExpression?.(e, r, a) ?? !0)), n.preFacet = i, n.facets.length && !(r && n.expressionCombineMode === "replace")) {
		let r = n.now();
		i = i.filter(([, i]) => n.facets.every((a) => (t.matchesFacet ?? (() => !0))(i, a, n.facetState[e(a)], r)));
	}
	return n.sortDescriptors.length && !n.remoteOperations.sort && i.sort((e, t) => {
		for (let { field: r, direction: i } of n.sortDescriptors) {
			let a = n.sortOptions.find((e) => e.field === r), o = a?.sortValue ? a.sortValue(e[1]) : e[1][r], s = a?.sortValue ? a.sortValue(t[1]) : t[1][r], c = o == null, l = s == null;
			if (c || l) {
				if (c && l) continue;
				return c === ((a?.collation?.nullsPosition ?? n.collation?.nullsPosition) === "first") ? -1 : 1;
			}
			let u = n.compareField(r, i, e[1], t[1]);
			if (u) return i === "desc" ? -u : u;
		}
		return 0;
	}), n.compare && n.insertPosition === "sorted" && i.sort((e, t) => n.compare(e[1], t[1])), i;
}
function Fa(e, t, n) {
	if (!Array.isArray(t)) throw TypeError("WarDataView data must resolve to an array");
	let r = e.itemCount, i = e.state === "refreshing";
	e.rows = [...t], e.failure = void 0, e.attempt = 0, e.reindex(), e.setLoadState(e.itemCount ? "loaded" : "empty", n), r !== e.itemCount && (e.footerTemplate || e.slots?.footer ? e.announcement = `Showing ${e.itemCount} of ${e.total ?? e.itemCount}` : i && (e.announcement = `${e.itemCount} items`)), e.onDataChange?.(e.rows.length), e.emit("data-change", { count: e.rows.length }), e.requestUpdate();
}
function Ia(e) {
	(e.cache?.store ?? e.localCache).clear(), e.localCache.clear(), e.cacheKeys.length = 0;
}
function La(t) {
	let n = {};
	return t.mode === "server" && (t.searchText.trim() && (n.search = t.searchText.trim()), t.searchScope && (n.searchScope = t.searchScope), Object.keys(t.facetState).length && (n.facets = t.getFilters()), t.requestFacetCounts && (n.facetCounts = t.facets.map((t) => e(t)))), t.remoteOperations.paging && (n.pageIndex = t.pageIndex, n.pageSize = t.pageSize), t.remoteOperations.grouping && t.groupDescriptors.length && (n.group = t.groupDescriptors.map(({ field: e }) => ({ field: e }))), t.remoteOperations.sort && (n.sort = t.sortDescriptors.map(({ field: e, direction: t }) => ({
		field: e,
		direction: t === "desc" ? "desc" : "asc"
	}))), t.remoteOperations.sort && t.sortDescriptors.length && (n.locale = t.collation?.locale ?? (t.locale || void 0), t.collation && (n.collation = { ...t.collation })), t.remoteOperations.filter && t.filterExpression && (n.filter = t.serializeFilter ? t.serializeFilter(t.filterExpression) : t.filterExpression), n;
}
function Ra(e, t, n) {
	let r = {
		version: 1,
		...n.query,
		...e.remoteQuery()
	}, i = e.reason;
	return e.reason = "refresh", e.onQueryChange?.(r), e.emit("query-change", r), Promise.resolve(t.load({
		signal: n.signal,
		query: r
	}, { reason: i })).then((t) => {
		let n = Array.isArray(t) ? t : t?.items;
		if (!Array.isArray(n)) throw Object.assign(/* @__PURE__ */ Error("WarDataView dataProvider.load must resolve { items }"), { code: "schema" });
		return e.total = Array.isArray(t) ? null : t.total ?? null, !Array.isArray(t) && t.facets && (e.serverFacets = t.facets, e.facetCountsLoading = !1, e.onFacetCountsChange?.(t.facets)), n;
	});
}
function za(e, t, n = 0) {
	e.dataProvider && e.isConnected && (e.reason = t, n > 0 ? (clearTimeout(e.requeryTimer), e.requeryQueued = !0, e.requeryTimer = setTimeout(() => e.runRequery(), n)) : e.requeryQueued || (e.requeryQueued = !0, queueMicrotask(() => e.runRequery())));
}
// packages/components/dist/components/data-view/data-view-will-update-data.js
function Ba(e, n) {
	n.has("selectionMode") && n.get("selectionMode") !== void 0 && t.reconcileSelectionMode?.(e), n.has("virtualization") && e.virtualization?.enabled && (e.virtual = !0), Ua(e, n), !e.hasUpdated && (e.presetStorage || e.presets.length) && e.loadPresets().then(() => {
		e.defaultPresetId && e.applyPreset(e.defaultPresetId);
	}), Va(e, n);
}
function Va(e, n) {
	if (e.hasUpdated && n.has("urlSync") && e.urlSync?.enabled !== !1) {
		let n = t.parseQueryState?.(location.search, e.urlSync?.paramPrefix);
		n && e.setQueryState(n);
	}
	if (e.hasUpdated && !e.restoringState && (n.has("sortDescriptors") || n.has("searchText") || n.has("searchScope") || n.has("facetState") || n.has("filterExpression")) && queueMicrotask(() => e.queryStateChanged()), Ha(n, e), n.has("groupDescriptors") && e.remoteOperations.grouping && (e.groupStates.clear(), e.expandedGroupKeys = [], e.requery("group")), n.has("sortDescriptors") && e.remoteOperations.sort && e.requery("sort"), n.has("filterExpression") && e.remoteOperations.filter && (e.remoteOperations.paging && e.pageIndex !== 0 && (e.pageIndex = 0), e.requery("filter", e.filterDebounce)), (n.has("pageIndex") || n.has("pageSize")) && e.remoteOperations.paging && n.get("pageIndex") !== void 0) {
		let t = {
			pageIndex: e.pageIndex,
			pageSize: e.pageSize
		};
		e.onPageChange?.(t), e.emit("page-change", t), e.requery("page");
	}
}
function Ha(e, t) {
	if ((e.has("searchFields") || e.has("searchScope")) && t.searchScope && !t.searchFieldList()?.some((e) => e.field === t.searchScope) && (t.searchScope = ""), (e.has("multiSort") || e.has("maxSortLevels")) && t.hasUpdated) {
		let e = t.multiSort ? Math.max(1, t.maxSortLevels) : 1;
		t.sortDescriptors.length > e && t.setSort(t.getSort().slice(0, e), "api");
	}
	if (e.has("persistLayout") && t.restorePersisted(), (e.has("layout") && e.get("layout") !== void 0 || e.has("density") && e.get("density") !== void 0 || e.has("gridColumns") && e.get("gridColumns") !== void 0) && t.savePersisted(), e.has("layout") && e.get("layout") !== void 0) {
		t.recordFlip();
		let e = t.shadowRoot?.activeElement;
		t.restoreFocusKey = e ? t.focusedKey : void 0, t.preserveFocus || e?.blur(), t.announcement.startsWith("Layout:") || (t.announcement = `Layout: ${t.layout}`);
	}
	if ((e.has("keyField") || e.has("keyFn") || e.has("fieldMap")) && t.reindex(), e.has("dataProvider")) {
		let e = t.dataProvider;
		if (e) {
			if (typeof e.load != "function") throw TypeError("WarDataView dataProvider.load is required");
			t.reason = "initial", t.data = (n) => t.callProvider(e, n);
		}
	} else e.has("query") && t.dataProvider && t.requery("query");
}
function Ua(e, n) {
	if (e.groupOptions?.expansionPersistence && t.restoreExpansion?.(e), n.has("mode") && e.mode === "server" && (e.remoteOperations = {
		sort: !0,
		filter: !0,
		paging: !0,
		grouping: !0
	}), n.has("dataSource") && e.dataSource) {
		let t = e.dataSource;
		e.dataProvider = { load: async ({ signal: n, query: r }) => {
			e.facetCountsLoading = e.requestFacetCounts;
			try {
				let e = await t.query(r, { signal: n });
				if (!e || !Array.isArray(e.items) || e.total !== void 0 && e.total !== null && typeof e.total != "number") throw TypeError("dataSource.query must resolve { items, total }");
				return e;
			} catch (t) {
				throw e.facetCountsLoading = !1, n.aborted || e.onQueryError?.(t), t;
			}
		} };
	}
	e.mode === "server" && e.hasUpdated && (n.has("searchText") || n.has("searchScope") || n.has("facetState") || n.has("filterExpression")) && e.requery("filter");
}
// packages/components/dist/components/data-view/data-view-will-update-layout.js
function Wa(e, t) {
	(t.has("pollingInterval") || t.has("pauseWhenHidden")) && e.schedulePoll(), (t.has("rowColumns") || t.has("tableWidth")) && e.style.setProperty("--war-data-view-row-template", e.isStacked() ? "1fr" : e.shownColumns().map((e) => e.width ?? "1fr").join(" ") || "1fr"), Ga(t, e), (t.has("pointerAdaptive") || t.has("coarsePointerSafeguard")) && e.syncPointer(), t.has("tableReflow") && (e.syncResponsiveObserver(), e.measureTable()), (t.has("breakpoints") || t.has("breakpointBasis")) && (e.syncResponsiveObserver(), e.updateBreakpoints());
}
function Ga(e, t) {
	if (e.has("density") || e.has("densityTokens")) {
		let e = {
			comfortable: {
				"item-padding": "0.75rem 1rem",
				"font-size": "1rem",
				"media-size": "3rem"
			},
			standard: {
				"item-padding": "0.5rem 0.75rem",
				"font-size": "0.9375rem",
				"media-size": "2.5rem"
			},
			compact: {
				"item-padding": "0.25rem 0.5rem",
				"font-size": "0.875rem",
				"media-size": "2rem"
			}
		}, n = {
			...e[t.density] ?? e.standard,
			...t.densityTokens
		};
		for (let [e, r] of Object.entries(n)) t.style.setProperty(`--war-data-view-${e}`, String(r));
	}
	Ka(e, t), (e.has("stickyOffset") || e.has("stickyHeader") || e.has("stickyFooter")) && (t.style.setProperty("--war-data-view-sticky-offset", `${Math.max(0, Number(t.stickyOffset) || 0)}px`), t.style.setProperty("--war-data-view-sticky-padding", `${Math.max(0, Number(t.stickyOffset) || 0) + (t.stickyHeader ? 48 : 0)}px`)), e.has("deviceProfiles") && !t.breakpoints && t.deviceProfiles === "recommended" && (t.breakpoints = t.constructor.recommendedProfiles);
}
function Ka(e, t) {
	if ((e.has("gap") || e.has("rowGap") || e.has("columnGap")) && (t.style.setProperty("--war-data-view-row-gap", t.resolveGap(t.rowGap ?? t.gap)), t.style.setProperty("--war-data-view-column-gap", t.resolveGap(t.columnGap ?? t.gap)), t.scheduleMasonry()), e.has("mediaAspectRatio") || e.has("mediaFit") || e.has("mediaLazy") || e.has("mediaFallbackSrc") || e.has("mediaPlaceholderTemplate") || e.has("mediaFallbackTemplate") || e.has("mediaFocalPoint") || e.has("mediaPlaceholder")) {
		let e = t.parseRatio(t.mediaAspectRatio);
		t.style.setProperty("--war-data-view-media-ratio", e ?? "auto"), t.style.setProperty("--war-data-view-media-fit", t.mediaFit === "contain" ? "contain" : "cover");
		let n = t.mediaFocalPoint;
		t.style.setProperty("--war-data-view-media-position", n ? `${n.x * 100}% ${n.y * 100}%` : "50% 50%"), t.mediaPlaceholder ? t.style.setProperty("--war-data-view-media-placeholder", t.mediaPlaceholder) : t.style.removeProperty("--war-data-view-media-placeholder");
	}
}
// packages/components/dist/components/data-view/data-view-will-update.js
function qa(e, t) {
	Ba(e, t), Ja(e, t), (t.has("cardTemplate") || t.has("rowColumns") || t.has("tableWidth") || t.has("templates") || t.has("highlight") || t.has("sanitizer") || t.has("allowUnsafeHtml") || t.has("searchText") && (e.highlight || e.highlightMatches) || t.has("templateSelector") || t.has("fallbackTemplateKey") || t.has("fieldMap") || t.has("layoutTemplates") || t.has("tableReflow") || t.has("mediaField") || t.has("mediaLazy") || t.has("forceMediaRatio") || t.has("compactSlots") || t.has("denseSlots") || t.has("layout") || t.has("itemTemplate") || t.has("columns") || t.has("updateMode")) && e.rowCache.clear(), (t.has("filter") || t.has("keyField") || t.has("keyFn")) && (e.state === "loaded" || e.state === "empty") && e.setLoadState(e.itemCount ? "loaded" : "empty", "filter"), t.has("autoLoad") && e.autoLoad && e.state === "idle" && !e.loadQueued && e.source && !Array.isArray(e.source) && e.load();
}
function Ja(e, t) {
	if (Wa(e, t), (t.has("responsiveMode") || t.has("minItemWidth") || t.has("maxColumns")) && (e.lastResponsiveWidth = -1, e.syncResponsiveObserver(), e.updateResponsiveColumns()), t.has("stripItemWidth") && e.style.setProperty("--war-data-view-strip-width", `${Math.max(1, Number(e.stripItemWidth) || 180)}px`), t.has("snap")) {
		let t = e.snap === "start" || e.snap === "center" ? e.snap : "none";
		e.style.setProperty("--war-data-view-snap", t === "none" ? "none" : "x mandatory"), e.style.setProperty("--war-data-view-snap-align", t);
	}
	(t.has("layout") || t.has("data") || t.has("gridColumns") || t.has("masonryOrder")) && e.scheduleMasonry(), t.has("layoutModes") && e.layoutModes.length && !e.layoutModes.includes(e.layout) && e.setLayout(e.layoutModes[0]), (t.has("layout") || t.has("data")) && e.updateComplete.then(() => e.syncStrip()), t.has("gridColumns") && e.style.setProperty("--war-data-view-columns", String(Math.max(1, Math.floor(e.gridColumns) || 1)));
}
// packages/components/dist/components/data-view/data-view-group-paging-polling.js
async function Ya(e, t) {
	let n = e.dataProvider, r = e.groupStates.get(t);
	if (!n || r?.state === "loading" || r?.state === "loaded") return;
	let i = {
		state: "loading",
		items: []
	};
	e.groupStates.set(t, i), e.requestUpdate();
	try {
		let r = await n.load({
			signal: new AbortController().signal,
			query: {
				version: 1,
				...e.query,
				...e.remoteQuery(),
				groupKey: t
			}
		}, { reason: "group" });
		i.items = Array.isArray(r) ? r : r.items, i.state = "loaded";
	} catch (e) {
		i.state = "error", i.error = p(e);
	}
	e.requestUpdate();
}
function Xa(e, t) {
	if (Array.isArray(t)) return e.setGroups([t], "toggle", "api");
	let n = e.expandedGroupKeys.includes(t);
	e.expandedGroupKeys = n ? e.expandedGroupKeys.filter((e) => e !== t) : [...e.expandedGroupKeys, t], n || (e.onGroupExpand?.(t), e.emit("group-expand", { key: t }), e.loadGroup(t));
}
function Za(e) {
	return n`${e.rows.map((t) => {
		let i = t, a = String(i.groupKey), o = e.expandedGroupKeys.includes(a), s = e.groupStates.get(a);
		return n`<div role="row" aria-expanded=${String(o)}>
        <div role="gridcell">
          <button type="button" @click=${() => e.toggleGroup(a)}>
            ${a} (${i.count ?? 0})
          </button>
          ${i.aggregates ? n`<span data-part="aggregates"
                  >${Object.entries(i.aggregates).map(([e, t]) => `${e}: ${t}`).join(", ")}</span
                >` : r}
        </div>
      </div>
      ${o && s?.state === "loading" ? n`<div role="status">
              ${e.safeTemplate(e.loadingTemplate)}
            </div>` : r}
      ${o && s?.state === "error" ? n`<div role="alert">${s.error?.message}</div>` : r}
      ${o && s?.state === "loaded" ? s.items.map((t, r) => n`<div role="row">
                  <div role="gridcell">
                    ${e.itemTemplate(t, r, e.templateContext(t, r))}
                  </div>
                </div>`) : r}`;
	})}`;
}
function Qa(e) {
	return e.total === null ? null : Math.max(1, Math.ceil(e.total / e.pageSize));
}
function Q(e) {
	return e.total === null ? e.rows.length >= e.pageSize : e.pageIndex + 1 < e.pageCount;
}
function $a(e, t) {
	let n = e.pageCount === null ? 1e400 : e.pageCount - 1;
	e.pageIndex = Math.max(0, Math.min(n, Math.floor(t) || 0));
}
function eo(e) {
	e.hasNextPage && e.goToPage(e.pageIndex + 1);
}
function to(e) {
	e.goToPage(e.pageIndex - 1);
}
function no(e) {
	e.pageCount !== null && e.goToPage(e.pageCount - 1);
}
function ro(e) {
	e.pollPaused = !0, e.clearPoll();
}
function io(e) {
	e.pollPaused = !1, e.schedulePoll();
}
function ao(e) {
	return e.pollTimer !== void 0;
}
function oo(e) {
	e.pollTimer !== void 0 && clearTimeout(e.pollTimer), e.pollTimer = void 0;
}
function so(e) {
	e.clearPoll();
	let t = e.source, n = Number(e.pollingInterval);
	!(n > 0) || e.pollPaused || !e.isConnected || e.runs.size || typeof t != "function" || e.pauseWhenHidden && document.hidden || (e.pollTimer = setTimeout(() => {
		e.pollTimer = void 0, e.runs.size || (e.pollCount++, e.onPoll?.(e.pollCount), e.emit("poll", { count: e.pollCount }), e.start(!0, e.query));
	}, n));
}
function co(e) {
	return e.reason = e.state === "idle" ? "initial" : "refresh", e.start(!1, e.query);
}
function lo(e) {
	return e.load();
}
function uo(e) {
	return e.start(e.state === "loaded" || e.state === "empty" || e.state === "refreshing", e.query);
}
async function fo(e, t, n) {
	if (e.mode === "server" && e.dataSource) try {
		let r = (await e.dataSource.query({ facetOptions: {
			facet: t,
			query: n
		} }, { signal: new AbortController().signal })).facets?.[t]?.options;
		r && (e.serverFacets = {
			...e.serverFacets,
			[t]: {
				...e.serverFacets[t],
				options: r
			}
		});
	} catch (t) {
		e.onQueryError?.(t);
	}
}
function po(e) {
	return e.retry();
}
function mo(e) {
	return e.runs.size ? Promise.resolve() : e.start(!1, e.lastQuery);
}
// packages/components/dist/components/data-view/data-view-base-layout-scroll.js
var ho = class extends Z {
	resolveGap(e) {
		return w(m(this), e);
	}
	parseRatio(e) {
		return T(m(this), e);
	}
	mediaBox(e) {
		return E(m(this), e);
	}
	getLayout() {
		return D(m(this));
	}
	setLayout(e, t = "api") {
		return O(m(this), e, t);
	}
	layoutSwitcherTemplate() {
		return at(m(this));
	}
	scheduleMasonry() {
		ot(m(this));
	}
	packMasonry() {
		return Ye(m(this));
	}
	stripEl() {
		return Xe(m(this));
	}
	syncStrip() {
		Ze(m(this));
	}
	stripScrolled() {
		Qe(m(this));
	}
	stripBehavior() {
		return $e();
	}
	stripPage(e) {
		et(m(this), e);
	}
}, go = class extends ho {
	setLoadState(e, t) {
		tt(m(this), e, t);
	}
	key(e, t) {
		return nt(m(this), e, t);
	}
	reindex() {
		rt(m(this));
	}
	getItemByKey(e) {
		return it(m(this), e);
	}
	visible() {
		return Ma(m(this));
	}
	accept(e, t) {
		Fa(m(this), e, t);
	}
	willUpdate(e) {
		qa(m(this), e);
	}
	invalidateCache() {
		Ia(m(this));
	}
	remoteQuery() {
		return La(m(this));
	}
	callProvider(e, t) {
		return Ra(m(this), e, t);
	}
	requery(e, t = 0) {
		za(m(this), e, t);
	}
	runRequery() {
		Oa(m(this));
	}
	get grouped() {
		return ka(m(this));
	}
	loadGroup(e) {
		return Ya(m(this), e);
	}
	toggleGroup(e) {
		Xa(m(this), e);
	}
	groupRows() {
		return Za(m(this));
	}
	get pageCount() {
		return Qa(m(this));
	}
	get hasNextPage() {
		return Q(m(this));
	}
	goToPage(e) {
		$a(m(this), e);
	}
	nextPage() {
		eo(m(this));
	}
	previousPage() {
		to(m(this));
	}
	lastPage() {
		no(m(this));
	}
	pausePolling() {
		ro(m(this));
	}
	resumePolling() {
		io(m(this));
	}
	get polling() {
		return ao(m(this));
	}
	clearPoll() {
		oo(m(this));
	}
	schedulePoll() {
		so(m(this));
	}
	load() {
		return co(m(this));
	}
	reload() {
		return lo(m(this));
	}
	refresh() {
		return uo(m(this));
	}
	loadFacetOptions(e, t) {
		return fo(m(this), e, t);
	}
	retryQuery() {
		return po(m(this));
	}
	retry() {
		return mo(m(this));
	}
	start(e, t) {
		return st(m(this), e, t);
	}
	remoteModule() {
		return ct(m(this));
	}
	remoteLoaded() {
		return lt(m(this));
	}
	request(e, t, n, r = !1) {
		return ut(m(this), e, t, n, r);
	}
	fail(e) {
		dt(m(this), e);
	}
	cancel() {
		ft(m(this));
	}
	detachSource() {
		pt(m(this));
	}
	notifyChanged(e) {
		mt(m(this), e);
	}
	setItemField(e, t, n) {
		ht(m(this), e, t, n);
	}
	batchUpdates(e) {
		gt(m(this), e);
	}
	async scheduleUpdate() {
		this.batchFrame &&= (await new Promise((e) => requestAnimationFrame(() => e())), !1), await super.scheduleUpdate();
	}
}, _o = class extends go {
	get pendingMutations() {
		return _t(m(this));
	}
	settle(e, t, n, r, i) {
		vt(m(this), e, t, n, r, i);
	}
	writer(e) {
		return yt(m(this), e);
	}
	addItems(e) {
		return bt(m(this), e);
	}
	remoteAdd(e, t) {
		return xt(m(this), e, t);
	}
	updateItems(e, t = !1) {
		return St(m(this), e, t);
	}
	remoteUpdate(e, t, n) {
		return Ct(m(this), e, t, n);
	}
	removeItems(e) {
		return wt(m(this), e);
	}
	remoteRemove(e, t) {
		return Tt(m(this), e, t);
	}
	insertLocal(e) {
		da(m(this), e);
	}
	swapKey(e, t, n) {
		fa(m(this), e, t, n);
	}
	localAdd(e) {
		ya(m(this), e);
	}
	localUpdate(e, t = !1) {
		ba(m(this), e, t);
	}
	localRemove(e) {
		xa(m(this), e);
	}
	upsertItems(e) {
		Sa(m(this), e);
	}
	commitItems(e, t) {
		Ca(m(this), e, t);
	}
	pauseStream() {
		Ea(m(this));
	}
	resumeStream() {
		Da(m(this));
	}
	flushStream() {
		wa(m(this));
	}
	bindStream(e) {
		Ta(m(this), e);
	}
}, vo = class extends _o {
	safeTemplate(e) {
		return pa(m(this), e);
	}
	templateFor(e, t) {
		return ma(m(this), e, t);
	}
	rowContent(e, t, n) {
		return ga(m(this), e, t, n);
	}
	update(e) {
		let t = !!this.shadowRoot?.activeElement;
		if (super.update(e), t && !this.shadowRoot?.activeElement && this.focusedKey !== void 0) {
			let e = this.visible().findIndex(([e]) => e === this.focusedKey);
			this.renderRoot.querySelectorAll("[data-war-row][tabindex]")[e]?.focus();
		}
	}
	restoreLayoutFocus() {
		_a(m(this));
	}
	computeColumns(e, t) {
		return va(m(this), e, t);
	}
	updateResponsiveColumns() {
		la(m(this));
	}
	resetLayoutOverride() {
		ua(m(this));
	}
}, yo = class extends vo {
	updateBreakpoints(e = !1) {
		Zi(m(this), e);
	}
	measureTable() {
		Qi(m(this));
	}
	syncResponsiveObserver() {
		$i(m(this));
	}
	isStacked() {
		return ea(m(this));
	}
	shownColumns() {
		return ta(m(this));
	}
	onHostScroll = () => na(m(this));
	warnShortContainer() {
		this.feature("stickyWarn")?.warn(h(this));
	}
	selectTemplate(e, t) {
		return ra(m(this), e, t);
	}
	templateContext(e, t) {
		return ia(m(this), e, t);
	}
	safeHtml(e) {
		return aa(m(this), e);
	}
	formatHelpers() {
		return oa(m(this));
	}
	storage() {
		return sa(m(this));
	}
	storageName() {
		return ca(m(this));
	}
	restorePersisted() {
		Fi(m(this));
	}
	savePersisted() {
		Ii(m(this));
	}
	clearPersistedLayout() {
		Li(m(this));
	}
}, bo = class extends yo {
	isRtl() {
		return Ri(m(this));
	}
	syncPointer() {
		zi(m(this));
	}
	placeCustom() {
		Bi(m(this));
	}
	getFieldValue(e, t) {
		return Vi(m(this), e, t);
	}
	highlightOptions() {
		return Hi(m(this));
	}
	highlightText(e, t = this.searchText) {
		return Ki(m(this), e, t);
	}
	highlighted(e, t, n) {
		return qi(m(this), e, t, n);
	}
	defaultItem(e) {
		return Di(m(this), e);
	}
	rowLabel(e) {
		return Oi(m(this), e);
	}
	recordFlip() {
		ki(m(this));
	}
	flipEnabled() {
		return Ai(m(this));
	}
	playFlip() {
		ji(m(this));
	}
	updated() {
		Mi(m(this));
	}
	observeMedia() {
		Pi(m(this));
	}
}, xo = class extends bo {
	callHook(e, t) {
		Ei(m(this), e, t);
	}
	runHooks(e) {
		pi(m(this), e);
	}
	sizeOf(e) {
		return mi(m(this), e);
	}
	computeWindow(e) {
		return hi(m(this), e);
	}
	measureItem(e) {
		return gi(m(this), e);
	}
	scrollToItem(e) {
		_i(m(this), e);
	}
	get localGroups() {
		return vi(m(this));
	}
	groupTree() {
		return yi(m(this));
	}
	getGroups() {
		return bi(m(this));
	}
}, So = class extends xo {
	notifyGroups() {
		xi(m(this));
	}
	setGroups(e, t, n, r) {
		Si(m(this), e, t, n, r);
	}
	toggleLocalGroup(e) {
		Ci(m(this), e);
	}
	expandGroup(e) {
		wi(m(this), e);
	}
	collapseGroup(e) {
		Ti(m(this), e);
	}
	openDetail(e) {
		ri(m(this), e);
	}
	closeDetail(e) {
		ii(m(this), e);
	}
	expandItem(e) {
		ai(m(this), e);
	}
	collapseItem(e) {
		oi(m(this), e);
	}
	reloadChildren(e) {
		si(m(this), e);
	}
	expandToItem(e) {
		ci(m(this), e);
	}
	visibleKeys() {
		return li(m(this));
	}
	selectGroup(e) {
		ui(m(this), e);
	}
	deselectGroup(e) {
		di(m(this), e);
	}
	getSelection() {
		return fi(m(this));
	}
	getPageInfo() {
		return br(m(this));
	}
	scrollToItemKey(e, t) {
		return xr(m(this), e, t);
	}
	getScrollState() {
		return Sr(m(this));
	}
	restoreScrollState(e) {
		return Cr(m(this), e);
	}
	remeasure() {
		wr(m(this));
	}
	measureVirtualItem(e, t) {
		return Tr(m(this), e, t);
	}
	getItemOffset(e) {
		return Er(m(this), e);
	}
	resetItemSizes(e = 0) {
		Dr(m(this), e);
	}
	getVisibleRange() {
		return Or(m(this));
	}
	get hasMoreBefore() {
		return kr(m(this));
	}
	get hasMoreAfter() {
		return Ar(m(this));
	}
}, Co = class extends So {
	get unseenCount() {
		return jr(m(this));
	}
	prefetch(e = 1, t = 0) {
		Mr(m(this), e, t);
	}
	applyTransaction(e) {
		return Nr(m(this), e);
	}
	applySelection(e, t = {}, n = "pointer") {
		return Pr(m(this), e, t, n);
	}
	beginEdit(e, t) {
		return Fr(m(this), e, t);
	}
	commitEdit() {
		return Ir(m(this));
	}
	getChanges() {
		return Lr(m(this));
	}
	isDirty(e) {
		return Rr(m(this), e);
	}
	validate() {
		return zr(m(this));
	}
	focusItem(e) {
		return Br(m(this), e);
	}
	getState(e) {
		return Vr(m(this), e);
	}
	setState(e, t) {
		return Hr(m(this), e, t);
	}
	clearPersistedState() {
		return Ur(m(this));
	}
	exportData(e) {
		return Wr(m(this), e);
	}
	exportDataAsync(e) {
		return Gr(m(this), e);
	}
	getExportRowCount(e) {
		return Kr(m(this), e);
	}
	copySelection(e) {
		return qr(m(this), e);
	}
	getItemLink(e) {
		return Jr(m(this), e);
	}
	revealItem(e, t) {
		return Yr(m(this), e, t);
	}
	saveView(e) {
		return Xr(m(this), e);
	}
	applyView(e) {
		return Zr(m(this), e);
	}
	deleteView(e) {
		return Qr(m(this), e);
	}
	listViews() {
		return $r(m(this));
	}
	getShareLink(e) {
		return ei(m(this), e);
	}
	applyShareLink(e, t) {
		return ti(m(this), e, t);
	}
	print(e) {
		ni(m(this), e);
	}
}, wo = class extends Co {
	adoptStyles(e) {
		return rr(m(this), e);
	}
	mountOverlay(e) {
		return ir(m(this), e);
	}
	setTheme(e, t) {
		ar(m(this), e, t);
	}
	setDensity(e) {
		or(m(this), e);
	}
	getRowProps(e, t) {
		return sr(m(this), e, t);
	}
	getCellProps(e, t) {
		return cr(m(this), e, t);
	}
	getHeaderProps(e, t) {
		return lr(m(this), e, t);
	}
	auditLayers() {
		return ur(m(this));
	}
	refreshStyles() {
		dr(m(this));
	}
	getResolvedTheme() {
		return fr(m(this));
	}
	getTokenValue(e) {
		return pr(m(this), e);
	}
	getMessage(e, t) {
		return mr(m(this), e, t);
	}
	setLocale(e) {
		return hr(m(this), e);
	}
	get resolvedLocale() {
		return gr(m(this));
	}
	formatMessage(e, t) {
		return _r(m(this), e, t);
	}
	cellValue(e, t) {
		return vr(m(this), e, t);
	}
	get resolvedDir() {
		return yr(m(this));
	}
	parseValue(e, t, n) {
		return sn(m(this), e, t, n);
	}
	getMessageKeys() {
		return cn();
	}
	openShortcutHelp() {
		ln(m(this));
	}
	getActiveItem() {
		return un(m(this));
	}
	announce(e, t = "polite") {
		dn(m(this), e, t);
	}
	getColumnCount() {
		return fn(m(this));
	}
}, To = class extends wo {
	getA11yIssues() {
		return pn(m(this));
	}
	getResolvedRole() {
		return mn(m(this));
	}
	moveItem(e, t) {
		return hn(m(this), e, t);
	}
	retrySave(e) {
		return gn(m(this), e);
	}
	itemState(e) {
		return _n(m(this), e);
	}
	undo() {
		return vn(m(this));
	}
	redo() {
		return yn(m(this));
	}
	get canUndo() {
		return bn(m(this));
	}
	get canRedo() {
		return xn(m(this));
	}
	clearHistory() {
		Sn(m(this));
	}
	saveChanges() {
		return Cn(m(this));
	}
	cancelChanges() {
		wn(m(this));
	}
	getChangeSet() {
		return Tn(m(this));
	}
	deleteItems(e) {
		return En(m(this), e);
	}
	addItem(e) {
		return Dn(m(this), e);
	}
	cancelEdit() {
		return On(m(this));
	}
	selectKeys(e) {
		return kn(m(this), e);
	}
	deselectKeys(e) {
		return An(m(this), e);
	}
	selectWhere(e, t) {
		return jn(m(this), e, t);
	}
	invertSelection(e) {
		return Mn(m(this), e);
	}
	scrollToSelectedKey(e) {
		return Nn(m(this), e);
	}
	batchSelection(e) {
		return Pn(m(this), e);
	}
	get selectAllState() {
		return Fn(m(this));
	}
	toggleSelectAll() {
		return In(m(this));
	}
	selectAll() {
		return Ln(m(this));
	}
	clearSelection() {
		return Rn(m(this));
	}
	selectEntireDataset() {
		zn(m(this));
	}
	getSelectionModel() {
		return Bn(m(this));
	}
	isSelected(e) {
		return Vn(m(this), e);
	}
	get anchorKey() {
		return Hn(m(this));
	}
	set anchorKey(e) {
		Je(m(this), e);
	}
	focusIndex(e) {
		return Un(m(this), e);
	}
}, Eo = class extends To {
	retryBatch() {
		Wn(m(this));
	}
	loadNextCursor() {
		Gn(m(this));
	}
	loadMore() {
		Kn(m(this));
	}
	get hasMore() {
		return qn(m(this));
	}
	refreshPage() {
		Jn(m(this));
	}
	setPagerContainerWidth(e) {
		Yn(m(this), e);
	}
	setPageSize(e) {
		Xn(m(this), e);
	}
	goToPagerPage(e) {
		Zn(m(this), e);
	}
	scrollToGroup(e) {
		Qn(m(this), e);
	}
	scrollToGroupItem(e) {
		$n(m(this), e);
	}
	groupWindow(e, t) {
		return er(m(this), e, t);
	}
	refreshGroup(e) {
		tr(m(this), e);
	}
	refreshGroups() {
		nr(m(this));
	}
	getLazyGroups() {
		return $t(m(this));
	}
	expandLazyGroup(e) {
		en(m(this), e);
	}
	collapseLazyGroup(e) {
		tn(m(this), e);
	}
	loadMoreGroup(e) {
		nn(m(this), e);
	}
	exportGroupedView(e) {
		return rn(m(this), e);
	}
	getViewState() {
		return an(m(this));
	}
	setViewState(e) {
		on(m(this), e);
	}
	clearPersistedExpansion() {
		Ft(m(this));
	}
	expandAll(e) {
		It(m(this), e);
	}
	collapseAll(e) {
		Lt(m(this), e);
	}
}, Do = class e extends Eo {
	static reservedStyles = /^(position|inset|inset-.*|top|left|right|bottom|transform|translate|width|height|z-index)$/;
	localGroupsTemplate() {
		return Rt(m(this));
	}
	separatorResult(e, t, n) {
		return zt(m(this), e, t, n);
	}
	rowTemplate(e, t, n, r) {
		return Bt(m(this), e, t, n, r);
	}
	itemClasses(e, t, n) {
		return Vt(m(this), e, t, n);
	}
	itemStyles(t, n, r) {
		let i = {};
		if (!this.itemStyle) return i;
		try {
			let a = this.itemStyle(t, {
				selected: this.selectedKeys.includes(n),
				focused: this.focusedKey === n,
				index: r
			});
			if (a && typeof a == "object") for (let [t, n] of Object.entries(a)) typeof n != "string" && typeof n != "number" || e.reservedStyles.test(t.toLowerCase()) || (i[t] = String(n));
		} catch (e) {
			j() && console.warn("WarDataView itemStyle threw", e);
		}
		return i;
	}
	selectItem(e) {
		Ht(m(this), e);
	}
	toggleSelection(e) {
		Ut(m(this), e);
	}
	setSelection(e) {
		Wt(m(this), e);
	}
	removeWithFocus(e) {
		Gt(m(this), e);
	}
	rowBody(e, t, n) {
		return Kt(m(this), e, t, n);
	}
	render() {
		return Ue(m(this));
	}
}, $ = class e extends Do {
	static properties = Nt;
	constructor() {
		super(), this.onVisibility = () => {
			document.hidden || this.schedulePoll();
		}, this.emptyTemplate = m(this).defaultEmpty;
	}
	static features = l({
		sort: {
			props: {
				sortOptions: [],
				multiSort: !1
			},
			load: () => import("./warui-sort.mjs")
		},
		search: {
			props: { searchable: !1 },
			load: () => import("./warui-search.mjs")
		},
		layoutSwitcher: {
			props: { layoutSwitcher: !1 },
			load: () => import("./warui-layout-switcher.mjs")
		},
		presets: {
			props: {
				presets: [],
				presetStorage: void 0
			},
			load: () => import("./warui-presets2.mjs")
		},
		localGroups: {
			props: { groupBy: void 0 },
			load: () => import("./warui-local-groups.mjs")
		},
		media: {
			props: { mediaField: void 0 },
			load: () => import("./warui-media.mjs")
		},
		facets: {
			props: { facets: [] },
			load: () => import("./warui-facets.mjs")
		},
		remote: {
			props: [],
			load: () => import("./warui-remote.mjs")
		},
		masonry: {
			props: [],
			load: () => import("./warui-masonry.mjs")
		},
		stickyWarn: {
			props: {
				stickyHeader: !1,
				stickyFooter: !1
			},
			load: () => import("./warui-sticky-warn.mjs")
		}
	});
	static styles = [
		jt,
		s.styles,
		Mt
	];
	static recommendedProfiles = {
		0: { layout: "list" },
		600: {
			layout: "grid",
			columns: 3
		},
		1024: {
			layout: "grid",
			columns: 4,
			density: "compact"
		}
	};
	static customLayouts = /* @__PURE__ */ new Map();
	static registerLayout(t) {
		if ([
			"list",
			"grid",
			"compact",
			"dense",
			"table",
			"strip",
			"masonry"
		].includes(t.name) || e.customLayouts.has(t.name)) throw Error(`WarDataView: layout "${t.name}" is already registered`);
		e.customLayouts.set(t.name, t);
		for (let e of Z.liveViews) e.requestUpdate();
	}
	scrollToIndex(e, t) {
		return Pt(m(this), e, t);
	}
	static unregisterLayout(t) {
		if (e.customLayouts.delete(t)) for (let e of Z.liveViews) e.layout === t && e.setLayout("list", "api"), e.requestUpdate();
	}
};
u("data-view", $);
export { $ as t };
