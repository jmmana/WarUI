import type * as Prefetch from './features/prefetch.js';
import type { WarPageReason, WarPageSource, WarPagerState, WarPageChange } from './data-pager-types.js';
import { pageCountOf } from './paging.js';
import type { PropertyValues } from 'lit';
import { formatDataPagerNumber } from './data-pager-i18n.js';
import { getDataPagerHost } from './data-pager-host.js';
import { DataPagerBasePaging } from './data-pager-base-paging.js';

/** Page changes and the update lifecycle of the data pager. */
export abstract class DataPagerBaseChange extends DataPagerBasePaging {
  private change(
    reason: WarPageReason,
    wanted: number,
    size: number,
    source: WarPageSource,
  ): WarPagerState {
    const host = getDataPagerHost(this);
    const count = pageCountOf(host.knownTotal, size);
    let index = Math.max(0, wanted);
    if (count !== undefined) index = Math.min(index, Math.max(0, count - 1));
    const current = this.state;
    if (index === host.index && size === host.perPage) return current;
    if (count === undefined && reason === 'next' && !current.hasNext)
      return current;
    if (count === undefined && reason === 'previous' && !current.hasPrevious)
      return current;
    if (count === undefined && (reason === 'goto' || reason === 'last'))
      return current;
    const detail: WarPageChange = {
      page: index + host.base,
      pageSize: size,
      previousPage: current.page,
      previousPageSize: current.pageSize,
      cursor: host.cursor,
      reason,
      source,
      requestId: ++host.requests,
    };
    if (!host.emit('page-change', detail, { cancelable: true }))
      return this.state;
    if (host.controlled) return this.state;
    if (host.server) {
      host.confirmed ??= {
        page: host.index,
        pageSize: host.perPage,
        cursor: host.cursor,
      };
      host.pending = detail.requestId;
      host.loading = true;
    }
    host.changes = { from: detail.previousPage, to: detail.page };
    host.refocus = source === 'ui' && Boolean(this.shadowRoot?.activeElement);
    host.page = detail.page;
    host.pageSize = size;
    host.emit('page-changed', detail);
    host.afterApplied(detail);
    return this.state;
  }


  // --- lifecycle -----------------------------------------------------------

  /** Records render timing, applies the locale and normalises the paging state before an update. */
  protected override willUpdate(changed: PropertyValues): void {
    const host = getDataPagerHost(this);
    host.renderStart = host.clock?.() ?? performance.now();
    if (changed.has('locale') && host.locale) {
      this.lang = host.locale;
      host.i18n.refresh();
      host.emit('localechange', { locale: host.locale });
    }
    if (changed.has('config')) host.applyConfig();
    if (changed.has('persistKey')) host.restoreSize();
    if (changed.has('syncUrl') && host.syncUrl) host.restoreUrl();
    if (changed.has('group') && this.isConnected) host.joinGroup();
    this.syncResetKeys(changed);
    this.syncPageCorrection();
    this.syncAnnouncement();
  }

  /** Clears the cache and resets to the first page when a reset, filter or sort key changed. */
  private syncResetKeys(changed: PropertyValues): void {
    const host = getDataPagerHost(this);
    const reset = (name: 'resetKey' | 'filterKey' | 'sortKey') =>
      changed.has(name) && changed.get(name) !== undefined;
    const wants =
      (reset('resetKey') && host.resetOn !== 'never') ||
      (reset('filterKey') && ['change', 'filter'].includes(host.resetOn)) ||
      (reset('sortKey') && ['change', 'sort'].includes(host.resetOn));
    if (reset('resetKey') || reset('filterKey') || reset('sortKey')) {
      this.clearCache();
      this.feature<typeof Prefetch>('prefetch')?.closePrefetch(host);
    }
    if (wants && host.index > 0) this.change('reset', 0, host.perPage, 'data');
  }

  /** Moves an out-of-range or invalid page into range and reports the correction once. */
  private syncPageCorrection(): void {
    const host = getDataPagerHost(this);
    const index = host.index;
    if (host.rawIndex === index && Number(host.page) === index + host.base) {
      host.lastCorrection = '';
      return;
    }
    const from = Number(host.page);
    const key = `${from}>${index + host.base}`;
    if (key !== host.lastCorrection) {
      host.lastCorrection = key;
      host.emit('page-correct', {
        from,
        to: index + host.base,
        reason:
          Number.isFinite(from) && from >= host.base
            ? ('range' as const)
            : ('invalid' as const),
      });
    }
    if (!host.controlled) host.page = index + host.base;
  }

  /** Announces the page text when it changed since the last update. */
  private syncAnnouncement(): void {
    const host = getDataPagerHost(this);
    const state = this.state;
    const text = host.pageText(state);
    if (
      host.announced !== undefined &&
      host.announced !== text &&
      host.announceLevel !== 'off'
    ) {
      host.announcement = host.loading
        ? host.text('loading')
        : host.announceLevel === 'verbose'
          ? this.describe()
          : text;
      host.emit('announce', { message: host.announcement });
    }
    host.announced = text;
  }


  private num(value: number): string {
    const host = getDataPagerHost(this);
    return formatDataPagerNumber(value, host.i18n.locale, {
      numberingSystem: host.numberingSystem,
    });
  }
}
