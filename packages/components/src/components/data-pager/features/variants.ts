/** The `select`, `simple`, `loadMore` and `infinite` navs. Loaded once `variant` is set. */
import { html, type TemplateResult } from 'lit';
import { wholeOr } from '../paging.js';
import { windowDataPages } from '../data-pager-perf.js';
import type { WarDataPagerHost } from '../data-pager-host.js';
import type { WarPagerState } from '../data-pager-types.js';

/** The `simple` variant: previous, the current page number and next. */
function renderSimpleNav(
  host: WarDataPagerHost,
  state: WarPagerState,
  prev: TemplateResult,
  next: TemplateResult,
) {
  return html`<span part="nav" class="group"
    >${prev}<span part="status"
      >${host.text('pagerPageOnly', { page: state.page })}</span
    >${next}</span
  >`;
}

/** The `select` variant: a select of page numbers with an optional filter. */
function renderSelectNav(
  host: WarDataPagerHost,
  state: WarPagerState,
  count: number,
  prev: TemplateResult,
  next: TemplateResult,
) {
  const needle = host.filter.trim();
  const max = wholeOr(host.maxOptions, 0);
  const pages = needle
    ? Array.from({ length: count }, (_, i) => i + host.base)
    : windowDataPages(count, state.page, max, host.base).pages;
  const shown = pages.filter(
    (n) => !needle || String(n).includes(needle) || n === state.page,
  );
  return html`<span part="nav" class="group"
    >${prev}${renderPageFilter(host, count)}<select
      part="page-select"
      aria-label=${host.text('pagerSelectLabel')}
      @change=${(e: Event) => {
        const sel = e.target as HTMLSelectElement;
        host.change('goto', Number(sel.value) - host.base, host.perPage, 'ui');
        sel.value = String(host.state.page);
      }}
    >
      ${shown.map(
        (n) =>
          html`<option value=${n} ?selected=${n === state.page}>${n}</option>`,
      )}</select
    >${next}</span
  >`;
}

/** The `loadMore` and `infinite` variants: one button that loads the next page. */
function renderLoadMoreNav(host: WarDataPagerHost, state: WarPagerState) {
  const loaded =
    host.perPage === 0
      ? (state.total ?? 0)
      : Math.min(state.total ?? Infinity, (host.index + 1) * host.perPage);
  const remaining =
    state.total === undefined ? undefined : Math.max(0, state.total - loaded);
  const label =
    remaining === undefined
      ? host.text('pagerLoadMore')
      : host.text('pagerLoadMoreRemaining', { count: remaining });
  return html`<span part="nav" class="group"
    ><button
      type="button"
      part="load-more"
      ?disabled=${!state.hasNext || host.loading}
      aria-busy=${host.loading ? 'true' : 'false'}
      @click=${() => host.loadMore()}
    >
      ${host.loading ? host.text('loading') : label}</button
    >${
      host.variant === 'infinite'
        ? html`<span class="sentinel" aria-hidden="true"></span>`
        : ''
    }</span
  >`;
}

/** The search input that narrows the page select, shown for long page lists. */
function renderPageFilter(host: WarDataPagerHost, count: number) {
  return count > 50
    ? html`<input
        type="search"
        part="filter"
        aria-label=${host.text('pagerFilterPages')}
        .value=${host.filter}
        @input=${(e: Event) => {
          host.filter = (e.target as HTMLInputElement).value;
          host.requestUpdate();
        }}
      />`
    : '';
}

/** Draws the nav of a non-default variant; `renderNav` picks the kind. */
export function render(
  host: WarDataPagerHost,
  state: WarPagerState,
  prev: TemplateResult,
  next: TemplateResult,
): unknown {
  if (host.variant === 'simple')
    return renderSimpleNav(host, state, prev, next);
  if (host.variant === 'select')
    return renderSelectNav(host, state, state.pageCount!, prev, next);
  return renderLoadMoreNav(host, state);
}
