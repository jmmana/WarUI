import "./warui-lit.mjs";
import { t as e } from "./warui-lit-html.mjs";
import { n as t, t as n } from "./warui-features2.mjs";
// packages/components/dist/components/data-view/features/facets.js
function r(r) {
	r.visible();
	let i = r.now();
	return n.renderFacetPanel?.({
		facets: r.facets,
		state: r.facetState,
		itemsFor: (e) => {
			let a = r.facetState[t(e)]?.mode ?? e.matchMode, o = e.disjunctive === !1 || a === "all";
			return r.preFacet.filter(([, a]) => r.facets.every((s) => s === e && !o || (n.matchesFacet ?? (() => !0))(a, s, r.facetState[t(s)], i))).map(([, e]) => e);
		},
		...r.facetUi,
		server: r.mode === "server" ? r.serverFacets : void 0,
		countsLoading: r.facetCountsLoading,
		loadOptions: (e, t) => void r.loadFacetOptions(e, t),
		set: (e, n) => r.setFacetValue(t(e), n, "user"),
		rerender: () => {
			r.facetTick += 1;
		}
	}, i) ?? e;
}
export { r as render };
