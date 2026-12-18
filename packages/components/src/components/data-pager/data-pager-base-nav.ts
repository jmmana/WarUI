import type { WarPagerState, WarPageReason } from './data-pager-types.js';
import { html } from 'lit';
import { wholeOr, pageTokens, gapTarget } from './paging.js';
import { windowDataPages } from './data-pager-perf.js';
import { getDataPagerHost } from './data-pager-host.js';
import { DataPagerBaseChange } from './data-pager-base-change.js';

/** Navigation buttons and page list rendering of the data pager.
 *
 * @csspart base - The navigation landmark.
 * @csspart previous - The previous button.
 * @csspart next - The next button.
 * @csspart status - The page text.
 * @csspart current - The current page marker (aria-current="page").
 * @csspart size - The page size label and select.
 * @csspart first - The first page button (show-edges).
 * @csspart last - The last page button (show-edges).
 * @csspart page - A numbered page button.
 * @csspart gap - The ellipsis button that jumps a block of pages.
 * @csspart jumper - The jump-to-page group.
 * @csspart summary - The range summary text (layout token summary).
 * @csspart total - The total count text (total-label).
 * @csspart page-label - The "Page x of y" text (page-label).
 * @csspart filtered - The filtered against full count (filtered-total).
 * @csspart spinner - The loading indicator.
 * @csspart progress - The position bar.
 * @csspart selected - The selected-across-pages text.
 * @csspart clear-selection - The clear selection button.
 * @csspart updated - The last updated text.
 * @csspart refresh - The refresh button.
 * @csspart hint - The large page size warning.
 * @csspart error - The error message.
 * @csspart retry - The retry button.
 * @csspart export - The export buttons group.
 * @csspart export-page - Export the current page.
 * @csspart export-all - Export the whole set.
 * @csspart load-more - The load more button.
 * @csspart list - The list of numbered pages.
 * @csspart tooltip - The details popup.
 * @csspart description - The visible text alternative.
 * @csspart invalid - The invalid data message.
 */
export abstract class DataPagerBaseNav extends DataPagerBaseChange {
  private pageText(state: WarPagerState): string {
    const host = getDataPagerHost(this);
    if (host.announce && state.pageCount !== 0)
      return host.announce.replace(/\{(\w+)\}/g, (_, key: string) => {
        const values: Record<string, number | undefined> = {
          page: state.page,
          count: state.pageCount,
          total: state.total,
          first: state.range?.first,
          last: state.range?.last,
        };
        const v = values[key];
        return v === undefined ? '' : host.num(v);
      });
    if (state.pageCount === 0) return host.text('pagerEmpty');
    return state.pageCount === undefined
      ? host.text('pagerPageOnly', { page: state.page })
      : host.text('pagerPage', {
          page: state.page,
          count: state.pageCount,
        });
  }


  private onSize(event: Event): void {
    const host = getDataPagerHost(this);
    const size = Number((event.target as HTMLSelectElement).value);
    host.change('size', host.pageFor(size), size, 'ui');
    // A refused change must not leave the select on the refused value.
    (event.target as HTMLSelectElement).value = String(host.perPage);
  }


  private button(
    part: string,
    label: string,
    glyph: string,
    disabled: boolean,
    action: () => void,
  ) {
    const host = getDataPagerHost(this);
    return html`<button
      type="button"
      part=${part}
      aria-label=${label}
      ?disabled=${disabled || (host.loading && host.loadingDisables)}
      @click=${action}
    >
      <span aria-hidden="true">${glyph}</span>
    </button>`;
  }


  private renderNav(state: WarPagerState, empty: boolean) {
    const host = getDataPagerHost(this);
    const ui = (reason: WarPageReason, to: number) => () =>
      host.change(reason, to, host.perPage, 'ui');
    const count = state.pageCount;
    const edges = host.showEdges && count !== undefined;
    const prev = this.button(
      'previous',
      host.text('pagerPrevious'),
      '\u2039',
      !state.hasPrevious,
      ui('previous', host.index - 1),
    );
    const next = this.button(
      'next',
      host.text('pagerNext'),
      '\u203a',
      !state.hasNext,
      ui('next', host.index + 1),
    );
    const first = edges
      ? this.button(
          'first',
          host.text('pagerFirst'),
          '\u00ab',
          !state.hasPrevious,
          ui('first', 0),
        )
      : '';
    const last = edges
      ? this.button(
          'last',
          host.text('pagerLast'),
          '\u00bb',
          !state.hasNext,
          ui('last', Math.max(0, (count ?? 1) - 1)),
        )
      : '';
    if (host.variant === 'simple') {
      return html`<span part="nav" class="group"
        >${prev}<span part="status"
          >${host.text('pagerPageOnly', { page: state.page })}</span
        >${next}</span
      >`;
    }
    if (host.variant === 'select' && count !== undefined && count > 0) {
      const needle = host.filter.trim();
      const max = wholeOr(host.maxOptions, 0);
      const pages = needle
        ? Array.from({ length: count }, (_, i) => i + host.base)
        : windowDataPages(count, state.page, max, host.base).pages;
      const shown = pages.filter(
        (n) => !needle || String(n).includes(needle) || n === state.page,
      );
      return html`<span part="nav" class="group"
        >${prev}${
          count > 50
            ? html`<input
                type="search"
                part="filter"
                aria-label=${host.text('pagerFilterPages')}
                .value=${host.filter}
                @input=${(e: Event) => {
                  host.filter = (e.target as HTMLInputElement).value;
                  this.requestUpdate();
                }}
              />`
            : ''
        }<select
          part="page-select"
          aria-label=${host.text('pagerSelectLabel')}
          @change=${(e: Event) => {
            const sel = e.target as HTMLSelectElement;
            host.change(
              'goto',
              Number(sel.value) - host.base,
              host.perPage,
              'ui',
            );
            sel.value = String(this.state.page);
          }}
        >
          ${shown.map(
            (n) =>
              html`<option value=${n} ?selected=${n === state.page}>
                ${n}
              </option>`,
          )}</select
        >${next}</span
      >`;
    }
    if (host.variant === 'loadMore' || host.variant === 'infinite') {
      const loaded =
        host.perPage === 0
          ? (state.total ?? 0)
          : Math.min(state.total ?? Infinity, (host.index + 1) * host.perPage);
      const remaining =
        state.total === undefined
          ? undefined
          : Math.max(0, state.total - loaded);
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
    let middle;
    if (host.isCompact) {
      middle = html`<span part="status"
        ><span part="current" aria-current="page">${state.page}</span
        >${count === undefined ? '' : html` / ${count}`}</span
      >`;
    } else if (host.numbered && count !== undefined && count > 0) {
      const sib = wholeOr(host.siblingCount, 1);
      const bnd = wholeOr(host.boundaryCount, 1);
      middle = html`<span part="pages list" class="pages"
        >${pageTokens(host.index, count, sib, bnd).map((t) =>
          typeof t === 'string'
            ? html`<button
                type="button"
                part="gap"
                aria-label=${host.text('pagerMorePages', {
                  page: gapTarget(t, host.index, count, sib) + host.base,
                })}
                @click=${ui('goto', gapTarget(t, host.index, count, sib))}
              >
                <span aria-hidden="true">&hellip;</span>
              </button>`
            : html`<button
                type="button"
                part=${t === host.index ? 'page current' : 'page'}
                aria-current=${t === host.index ? 'page' : 'false'}
                aria-posinset=${t + 1}
                aria-setsize=${count}
                aria-label=${host.text('pagerGoToPage', {
                  page: t + host.base,
                })}
                @click=${ui('goto', t)}
              >
                ${t + host.base}
              </button>`,
        )}</span
      >`;
    } else {
      middle = html`<span part="status">
        ${
          empty
            ? host.text('pagerEmpty')
            : html`<span part="current" aria-current="page">${state.page}</span
                >${count === undefined ? '' : html` / ${count}`}`
        }
      </span>`;
    }
    return html`<span part="nav" class="group"
      >${first}${prev}${middle}${next}${last}</span
    >`;
  }
}
