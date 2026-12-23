/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';
import { formatRangeSummary, pagerButtons } from '../paging.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Host = Record<string, any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

/** Renders the range summary text. */
function renderRangeSummary(host: Host, info: Row) {
  return host.showRangeSummary
    ? html`<span class="range-summary" role="status"
        >${formatRangeSummary(
          { from: info.from, to: info.to, total: info.total },
          host.rangeSummaryTemplate,
          host.groupLocale,
        )}</span
      >`
    : nothing;
}

/** Renders the numbered page buttons and ellipses. */
function renderPageButtons(host: Host, info: Row) {
  return pagerButtons(info.page, info.pageCount, host.pagerMaxButtons).map(
    (button: Row) =>
      button.type === 'ellipsis'
        ? html`<span class="ellipsis" aria-hidden="true">…</span>`
        : html`<button
            type="button"
            aria-current=${button.current ? 'page' : nothing}
            aria-label=${`Page ${button.page}`}
            @click=${() => host.goToPage(button.page)}
          >
            ${button.page}
          </button>`,
  );
}

/** Renders the page-size selector and the page-jump input. */
function renderPageControls(host: Host, info: Row, labels: Row) {
  const options = host.pageSizeOptions ?? [10, 20, 50, 100];
  return html`${
    host.showPageSizeSelector
      ? html`<label
          >${labels.pageSize ?? 'Per page'}
          <select
            @change=${(event: Event) => host.setPageSize(Number((event.target as HTMLSelectElement).value))}
          >
            ${options.map((option: Row) => html`<option value=${option} ?selected=${option === info.pageSize}>${option}</option>`)}
          </select></label
        >`
      : nothing
  }
    ${
      host.showPageJump
        ? html`<label
            >${labels.jump ?? 'Go to page'}
            <input
              type="number"
              min="1"
              max=${info.pageCount}
              .value=${String(info.page)}
              @change=${(event: Event) => host.goToPage(Number((event.target as HTMLInputElement).value))}
          /></label>`
        : nothing
    }`;
}

/** Pager: page navigation, range summary and page-size selector. */
export function render(host: Host, position: 'top' | 'bottom') {
  if (host.pagingMode !== 'pages') return nothing;
  if (host.pagerPosition !== 'both' && host.pagerPosition !== position)
    return nothing;
  const info = host.getPageInfo();
  const labels = host.pagerLabels ?? {};
  return html`<nav
    class="pager"
    part="pager"
    aria-label=${labels.page ?? 'Pagination'}
  >
    ${renderRangeSummary(host, info)}
    <button
      type="button"
      ?disabled=${info.page <= 1}
      @click=${() => host.previousPage()}
    >
      ${labels.previous ?? 'Previous'}
    </button>
    ${renderPageButtons(host, info)}
    <button
      type="button"
      ?disabled=${info.page >= info.pageCount}
      @click=${() => host.nextPage()}
    >
      ${labels.next ?? 'Next'}
    </button>
    ${renderPageControls(host, info, labels)}
  </nav>`;
}
