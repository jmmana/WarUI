import type { WarPagerState } from './data-pager-types.js';
import { formatDataPagerDate } from './data-pager-i18n.js';
import { html } from 'lit';
import { totalOf, wholeOr } from './paging.js';
import { getDataPagerHost } from './data-pager-host.js';
import { DataPagerBaseNav } from './data-pager-base-nav.js';

/** Jumper, updated text and extra controls rendering of the data pager. */
export abstract class DataPagerBaseExtras extends DataPagerBaseNav {
  private renderJumper(state: WarPagerState) {
    return this.renderFeature('jumper', state);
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


  private renderExtras(state: WarPagerState) {
    const host = getDataPagerHost(this);
    const bits = [];
    if (host.totalLabel !== undefined)
      bits.push(
        html`<span part="total"
          >${
            state.total === undefined
              ? host.text('pagerTotalUnknown')
              : `${host.totalText(state.total)} ${host.totalLabel}`.trim()
          }</span
        >`,
      );
    if (host.pageLabel && state.pageCount) {
      bits.push(
        html`<span part="page-label"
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
        >`,
      );
    }
    const full = totalOf(host.total);
    if (host.filteredTotal !== undefined && full !== undefined)
      bits.push(
        html`<span part="filtered"
          >${host.text('pagerFiltered', {
            filtered: host.num(host.filteredTotal),
            total: host.num(full),
          })}</span
        >`,
      );
    if (host.busyIndicator || host.loading)
      bits.push(
        html`<span
          part="spinner"
          class="spinner"
          aria-hidden="true"
          ?data-idle=${!host.loading}
        ></span>`,
      );
    if (host.progress && state.pageCount)
      bits.push(
        html`<input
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
        />`,
      );
    if (host.selectedCount > 0)
      bits.push(
        html`<span part="selected"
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
        >`,
      );
    if (host.updatedAt !== undefined && this.updatedText())
      bits.push(
        html`<span part="updated"
          >${host.text('pagerUpdated', { time: this.updatedText() })}
          <button
            type="button"
            part="refresh"
            @click=${() => host.emit('page-refresh', {})}
          >
            ${host.text('pagerRefresh')}
          </button></span
        >`,
      );
    if (
      wholeOr(host.maxRecommended, 0) > 0 &&
      (host.perPage > host.maxRecommended ||
        (host.perPage === 0 && (state.total ?? 0) > host.maxRecommended))
    )
      bits.push(
        html`<span part="hint" role="note"
          >${host.text('pagerLargeSize', {
            size: host.perPage === 0 ? host.text('pagerAll') : host.perPage,
            max: host.maxRecommended,
          })}</span
        >`,
      );
    if (host.exportOptions !== undefined) {
      const scopes = host.exportOptions.trim().toLowerCase();
      const page = scopes !== 'all';
      const all = scopes !== 'page';
      bits.push(
        html`<span part="export"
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
        >`,
      );
    }
    if (host.error)
      bits.push(
        html`<span part="error" role="alert"
          >${host.error}
          <button type="button" part="retry" @click=${() => host.retry()}>
            ${host.text('pagerRetry')}
          </button></span
        >`,
      );
    return bits;
  }
}
