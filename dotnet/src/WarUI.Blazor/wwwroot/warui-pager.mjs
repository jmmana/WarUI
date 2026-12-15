import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n, o as r } from "./warui-paging.mjs";
// packages/components/dist/components/data-list/features/pager.js
function i(i, a) {
	if (i.pagingMode !== "pages" || i.pagerPosition !== "both" && i.pagerPosition !== a) return t;
	let o = i.getPageInfo(), s = i.pagerLabels ?? {}, c = i.pageSizeOptions ?? [
		10,
		20,
		50,
		100
	];
	return e`<nav
    class="pager"
    part="pager"
    aria-label=${s.page ?? "Pagination"}
  >
    ${i.showRangeSummary ? e`<span class="range-summary" role="status"
            >${n({
		from: o.from,
		to: o.to,
		total: o.total
	}, i.rangeSummaryTemplate, i.groupLocale)}</span
          >` : t}
    <button
      type="button"
      ?disabled=${o.page <= 1}
      @click=${() => i.previousPage()}
    >
      ${s.previous ?? "Previous"}
    </button>
    ${r(o.page, o.pageCount, i.pagerMaxButtons).map((n) => n.type === "ellipsis" ? e`<span class="ellipsis" aria-hidden="true">…</span>` : e`<button
              type="button"
              aria-current=${n.current ? "page" : t}
              aria-label=${`Page ${n.page}`}
              @click=${() => i.goToPage(n.page)}
            >
              ${n.page}
            </button>`)}
    <button
      type="button"
      ?disabled=${o.page >= o.pageCount}
      @click=${() => i.nextPage()}
    >
      ${s.next ?? "Next"}
    </button>
    ${i.showPageSizeSelector ? e`<label
            >${s.pageSize ?? "Per page"}
            <select
              @change=${(e) => i.setPageSize(Number(e.target.value))}
            >
              ${c.map((t) => e`<option value=${t} ?selected=${t === o.pageSize}>${t}</option>`)}
            </select></label
          >` : t}
    ${i.showPageJump ? e`<label
            >${s.jump ?? "Go to page"}
            <input
              type="number"
              min="1"
              max=${o.pageCount}
              .value=${String(o.page)}
              @change=${(e) => i.goToPage(Number(e.target.value))}
          /></label>` : t}
  </nav>`;
}
export { i as render };
