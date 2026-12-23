import { type TemplateResult, nothing, html } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { type PagingHost, remoteOf, type WarDataViewPagingOptions, type WarDataViewPageInfo } from './paging-options.js';
import { rawSizeOf, msg, setPageSize, num, getPageInfo, goToPagerPage, activeVariant, observeWidth, icon, pageLabel, pageWindow, stateOf, commitJump, pageSlice, setPagerContainerWidth, getPagedIndex } from './paging-state.js';

function sizeSelector(host: PagingHost): TemplateResult | typeof nothing {
  const options = host.paging;
  if (!options || options.showPageSizeSelector === false) return nothing;
  const list = options.pageSizeOptions;
  if (!list?.length) return nothing;
  const current = rawSizeOf(host);
  const shown = list.includes(current) ? list : [...list, current];
  if (!list.includes(current))
    console.warn(
      `[war-data-view] page size ${String(current)} is not in pageSizeOptions`,
    );
  return html`<label
    >${options.pageSizeLabel ?? msg(host, 'pager.rowsPerPage', 'Rows per page')}
    <select
      @change=${(event: Event) => {
        const value = (event.target as HTMLSelectElement).value;
        setPageSize(host, value === 'all' ? 'all' : Number(value));
      }}
    >
      ${shown.map(
        (size) =>
          html`<option value=${String(size)} ?selected=${size === current}>
            ${size === 'all' ? msg(host, 'pager.all', 'All') : num(host, size)}
          </option>`,
      )}
    </select></label
  >`;
}


type GoFn = (page: number) => () => void;

/** The "first page" pager button. */
function firstButton(host: PagingHost, disabled: boolean, go: GoFn): TemplateResult {
  return html`<button
    type="button"
    aria-label=${msg(host, 'pager.first', 'First page')}
    ?disabled=${disabled}
    @click=${go(1)}
  >
    ${icon('arrow-first', '«')}${msg(host, 'pager.firstText', 'First')}
  </button>`;
}

/** The "last page" pager button. */
function lastButton(host: PagingHost, disabled: boolean, go: GoFn, pageCount: number): TemplateResult {
  return html`<button
    type="button"
    aria-label=${msg(host, 'pager.last', 'Last page')}
    ?disabled=${disabled}
    @click=${go(pageCount)}
  >
    ${msg(host, 'pager.lastText', 'Last')}${icon('arrow-last', '»')}
  </button>`;
}

/** The numbered page buttons and ellipses. */
function pageButtons(
  host: PagingHost,
  items: ReturnType<typeof computeItems>['items'],
  current: number,
  go: GoFn,
): TemplateResult[] {
  return items.map((item) =>
    item.type === 'ellipsis'
      ? html`<span aria-hidden="true">…</span>`
      : html`<button
          type="button"
          aria-label=${msg(host, 'pager.page', `Page ${item.page}`, { page: num(host, item.page) })}
          aria-current=${item.page === current ? 'page' : nothing}
          @click=${go(item.page)}
        >
          ${num(host, item.page)}
        </button>`,
  );
}

/** The retry banner shown when a page fails to load. */
function pagerFailure(host: PagingHost): TemplateResult {
  return html`<div role="alert" part="pager-error">
    Could not load the page.
    <button type="button" @click=${() => refreshPaging(host)}>Retry</button>
  </div>`;
}

export function renderPager(
  host: PagingHost,
  position: 'top' | 'bottom',
): TemplateResult | typeof nothing {
  const options = host.paging;
  if (!options) return nothing;
  if (options.mode === 'loadMore')
    return position === 'bottom'
      ? (dataViewFeatures.renderLoadMore?.(host) ?? nothing)
      : nothing;
  const where = options.position ?? 'bottom';
  if (where !== 'both' && where !== position) return nothing;
  const info = getPageInfo(host);
  const failure = remoteOf(host).error ? pagerFailure(host) : nothing;
  if (!info.total) return failure;
  const go = (page: number) => () => goToPagerPage(host, page, 'user');
  const first = info.page <= 1;
  const last = info.page >= info.pageCount;
  const variant = activeVariant(host);
  observeWidth(host);
  if (variant === 'simple')
    return applyRenderPager(host, first, go, info, last);
  const { items, jump } = computeItems(info, options, host, variant);
  return html`<nav aria-label="Pagination" part="pager">
    ${options.showFirstLast === false ? nothing : firstButton(host, first, go)}
    <button
      type="button"
      aria-label=${msg(host, 'pager.previous', 'Previous page')}
      ?disabled=${first}
      @click=${go(info.page - 1)}
    >
      ${icon('arrow-previous', '‹')}${msg(host, 'pager.previousText', 'Previous')}
    </button>
    ${pageButtons(host, items, info.page, go)}
    <button
      type="button"
      aria-label=${msg(host, 'pager.next', 'Next page')}
      ?disabled=${last}
      @click=${go(info.page + 1)}
    >
      ${msg(host, 'pager.nextText', 'Next')}${icon('arrow-next', '›')}
    </button>
    ${options.showFirstLast === false ? nothing : lastButton(host, last, go, info.pageCount)}
    ${jump}${sizeSelector(host)}
    <span role="status" aria-live="polite" part="pager-status"
      >${stateOf(host).announcement}</span
    >
  </nav>`;
}


/** Applies render pager for renderPager. */
function applyRenderPager(host: PagingHost, first: boolean, go: (page: number) => () => void, info: WarDataViewPageInfo, last: boolean) {
  return html`<nav aria-label="Pagination" part="pager" data-variant="simple">
      <button
        type="button"
        aria-label=${msg(host, 'pager.previous', 'Previous page')}
        ?disabled=${first}
        @click=${go(info.page - 1)}
      >
        ${icon('arrow-previous', '‹')}${msg(host, 'pager.previousText', 'Previous')}
      </button>
      <span role="status" aria-live="polite" part="pager-status"
        >${pageLabel(host, info)}</span
      >
      <button
        type="button"
        aria-label=${msg(host, 'pager.next', 'Next page')}
        ?disabled=${last}
        @click=${go(info.page + 1)}
      >
        ${msg(host, 'pager.nextText', 'Next')}${icon('arrow-next', '›')}
      </button>
    </nav>`;
}

/** Computes items for renderPager. */
function computeItems(info: WarDataViewPageInfo, options: WarDataViewPagingOptions, host: PagingHost, variant: string) {
  const items = pageWindow(info.page, info.pageCount, options.maxVisiblePages);
  const error = stateOf(host).jumpError;
  const jump = variant === 'jumpTo'
    ? html`<label
            >${msg(host, 'pager.goTo', 'Go to page')}
            <input
              type="text"
              inputmode="numeric"
              aria-invalid=${error ? 'true' : 'false'}
              aria-describedby=${error ? 'war-dv-jump-error' : nothing}
              @keydown=${(event: KeyboardEvent) => {
        if (event.key === 'Enter' && options.jumpToCommit !== 'blur')
          commitJump(host, (event.target as HTMLInputElement).value);
      } }
              @blur=${(event: Event) => {
        if (options.jumpToCommit === 'blur')
          commitJump(host, (event.target as HTMLInputElement).value);
      } }
            />
          </label>
          ${error
        ? html`<span id="war-dv-jump-error" role="alert">${error}</span>`
        : nothing}`
    : nothing;
  return { items, jump };
}

/** Clears the page cache and reloads the current page. */
export function refreshPaging(host: PagingHost): void {
  const remote = remoteOf(host);
  remote.cache.clear();
  remote.signature = '';
  remote.error = undefined;
  host.requestUpdate();
}


registerDataViewFeatures({
  refreshPaging,
  pageSlice,
  pagedIndexOf: getPagedIndex,
  getPageInfo,
  goToPagerPage,
  setPageSize,
  commitJump,
  setPagerContainerWidth,
  activeVariant,
  renderPager,
  pageWindow,
});
