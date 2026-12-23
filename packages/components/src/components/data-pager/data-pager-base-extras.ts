import type { WarPagerState } from './data-pager-types.js';
import { formatDataPagerDate } from './data-pager-i18n.js';
import { html } from 'lit';
import { totalOf, wholeOr } from './paging.js';
import { getDataPagerHost } from './data-pager-host.js';
import { hasFeatureFailed } from '../../base/feature-failure.js';
import { DataPagerBaseNav } from './data-pager-base-nav.js';

/** Jumper, updated text and extra controls rendering of the data pager. */
export abstract class DataPagerBaseExtras extends DataPagerBaseNav {
  /** The jumper feature, or a plain number input if it failed to load. */
  private renderJumper(state: WarPagerState) {
    if (!hasFeatureFailed(this, 'jumper'))
      return this.renderFeature('jumper', state);
    const host = getDataPagerHost(this);
    return html`<input
      type="number"
      part="jump-input"
      aria-label=${host.text('pagerJumpLabel')}
      @change=${(e: Event) => host.jump(e.target as HTMLInputElement)}
    />`;
  }


  private updatedText(): string {
    const host = getDataPagerHost(this);
    const date = new Date(
      host.updatedAt === 'now'
        ? (host.clock?.() ?? Date.now())
        : /^\d+$/.test(String(host.updatedAt))
          ? Number(host.updatedAt)
          : String(host.updatedAt),
    );
    return Number.isNaN(date.getTime())
      ? ''
      : formatDataPagerDate(date, host.i18n.locale, {
          calendar: host.calendar,
          timeZone: host.timeZone,
          dateStyle: host.dateFormat,
        });
  }


    /** Collects the optional blocks: totals, labels, spinner, progress, selection and update time. */
    private renderExtras(state: WarPagerState) {
    return [
      this.renderTotalInfo(state),
      this.renderPageLabel(state),
      this.renderFilteredInfo(),
      this.renderSpinner(),
      this.renderProgress(state),
      this.renderSelection(),
      this.renderUpdated(),
      this.renderSizeHint(state),
      this.renderExportButtons(),
      this.renderErrorRetry(),
    ].filter((bit) => bit !== undefined);
  }

  /** The total item count, or a note that it is unknown. */
  private renderTotalInfo(state: WarPagerState) {
    const host = getDataPagerHost(this);
    if (host.totalLabel !== undefined) return html`<span part="total"
          >${
            state.total === undefined
              ? host.text('pagerTotalUnknown')
              : `${host.totalText(state.total)} ${host.totalLabel}`.trim()
          }</span
        >`;
    return undefined;
  }

  /** The "page x of y" label. */
  private renderPageLabel(state: WarPagerState) {
    const host = getDataPagerHost(this);
    if (host.pageLabel && state.pageCount) return html`<span part="page-label"
          >${
            host.pageLabel === 'compact'
              ? host.text('pagerCompactPage', {
                  page: state.page,
                  count: state.pageCount,
                })
              : host.text('pagerPage', {
                  page: state.page,
                  count: state.pageCount,
                })
          }</span
        >`;
    return undefined;
  }

  /** The filtered count next to the full total. */
  private renderFilteredInfo() {
    const host = getDataPagerHost(this);
    const full = totalOf(host.total);
    if (host.filteredTotal !== undefined && full !== undefined) return html`<span part="filtered"
          >${host.text('pagerFiltered', {
            filtered: host.num(host.filteredTotal),
            total: host.num(full),
          })}</span
        >`;
    return undefined;
  }

  /** The loading spinner. */
  private renderSpinner() {
    const host = getDataPagerHost(this);
    if (host.busyIndicator || host.loading) return html`<span
          part="spinner"
          class="spinner"
          aria-hidden="true"
          ?data-idle=${!host.loading}
        ></span>`;
    return undefined;
  }

  /** The range slider that jumps to a page. */
  private renderProgress(state: WarPagerState) {
    const host = getDataPagerHost(this);
    if (host.progress && state.pageCount) return html`<input
          type="range"
          part="progress"
          aria-label=${host.text('pagerProgress')}
          min=${state.pageBase}
          max=${state.pageCount - 1 + state.pageBase}
          .value=${String(state.page)}
          @change=${(e: Event) =>
            host.change(
              'goto',
              Number((e.target as HTMLInputElement).value) - host.base,
              host.perPage,
              'ui',
            )}
        />`;
    return undefined;
  }

  /** The selected-item count with its clear button. */
  private renderSelection() {
    const host = getDataPagerHost(this);
    if (host.selectedCount > 0) return html`<span part="selected"
          >${host.text('pagerSelected', {
            count: host.num(host.selectedCount),
          })}
          <button
            type="button"
            part="clear-selection"
            @click=${() => host.emit('selection-clear', {})}
          >
            ${host.text('pagerClearSelection')}
          </button></span
        >`;
    return undefined;
  }

  /** The last update time with its refresh button. */
  private renderUpdated() {
    const host = getDataPagerHost(this);
    if (host.updatedAt !== undefined && this.updatedText()) return html`<span part="updated"
          >${host.text('pagerUpdated', { time: this.updatedText() })}
          <button
            type="button"
            part="refresh"
            @click=${() => host.emit('page-refresh', {})}
          >
            ${host.text('pagerRefresh')}
          </button></span
        >`;
    return undefined;
  }

  /** The hint shown when the page size is larger than recommended. */
  private renderSizeHint(state: WarPagerState) {
    const host = getDataPagerHost(this);
    if (wholeOr(host.maxRecommended, 0) > 0 &&
      (host.perPage > host.maxRecommended ||
        (host.perPage === 0 && (state.total ?? 0) > host.maxRecommended))) return html`<span part="hint" role="note"
          >${host.text('pagerLargeSize', {
            size: host.perPage === 0 ? host.text('pagerAll') : host.perPage,
            max: host.maxRecommended,
          })}</span
        >`;
    return undefined;
  }

  /** The buttons that export the page or every row. */
  private renderExportButtons() {
    const host = getDataPagerHost(this);
    if (host.exportOptions !== undefined) {
    const scopes = host.exportOptions.trim().toLowerCase();
    const page = scopes !== 'all';
    const all = scopes !== 'page';
      return html`<span part="export"
          >${
            page
              ? html`<button
                  type="button"
                  part="export-page"
                  @click=${() => this.requestExport('page')}
                >
                  ${host.text('pagerExportPage')}
                </button>`
              : ''
          }${
            all
              ? html`<button
                  type="button"
                  part="export-all"
                  @click=${() => this.requestExport('all')}
                >
                  ${host.text('pagerExportAll')}
                </button>`
              : ''
          }</span
        >`;
    }
    return undefined;
  }

  /** The error message with its retry button. */
  private renderErrorRetry() {
    const host = getDataPagerHost(this);
    if (host.error) return html`<span part="error" role="alert"
          >${host.error}
          <button type="button" part="retry" @click=${() => host.retry()}>
            ${host.text('pagerRetry')}
          </button></span
        >`;
    return undefined;
  }
}
