import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n, o as r } from "./warui-paging-pages.mjs";
// packages/components/dist/components/data-list/features/pager.js
function i(r, i) {
	return r.showRangeSummary ? e`<span class="range-summary" role="status"
        >${n({
		from: i.from,
		to: i.to,
		total: i.total
	}, r.rangeSummaryTemplate, r.groupLocale)}</span
      >` : t;
}
function a(n, i) {
	return r(i.page, i.pageCount, n.pagerMaxButtons).map((r) => r.type === "ellipsis" ? e`<span class="ellipsis" aria-hidden="true">…</span>` : e`<button
            type="button"
            aria-current=${r.current ? "page" : t}
            aria-label=${`Page ${r.page}`}
            @click=${() => n.goToPage(r.page)}
          >
            ${r.page}
          </button>`);
}
function o(n, r, i) {
	let a = n.pageSizeOptions ?? [
		10,
		20,
		50,
		100
	];
	return e`${n.showPageSizeSelector ? e`<label
          >${i.pageSize ?? "Per page"}
          <select
            @change=${(e) => n.setPageSize(Number(e.target.value))}
          >
            ${a.map((t) => e`<option value=${t} ?selected=${t === r.pageSize}>${t}</option>`)}
          </select></label
        >` : t}
    ${n.showPageJump ? e`<label
            >${i.jump ?? "Go to page"}
            <input
              type="number"
              min="1"
              max=${r.pageCount}
              .value=${String(r.page)}
              @change=${(e) => n.goToPage(Number(e.target.value))}
          /></label>` : t}`;
}
function s(n, r) {
	if (n.pagingMode !== "pages" || n.pagerPosition !== "both" && n.pagerPosition !== r) return t;
	let s = n.getPageInfo(), c = n.pagerLabels ?? {};
	return e`<nav
    class="pager"
    part="pager"
    aria-label=${c.page ?? "Pagination"}
  >
    ${i(n, s)}
    <button
      type="button"
      ?disabled=${s.page <= 1}
      @click=${() => n.previousPage()}
    >
      ${c.previous ?? "Previous"}
    </button>
    ${a(n, s)}
    <button
      type="button"
      ?disabled=${s.page >= s.pageCount}
      @click=${() => n.nextPage()}
    >
      ${c.next ?? "Next"}
    </button>
    ${o(n, s, c)}
  </nav>`;
}
export { s as render };
