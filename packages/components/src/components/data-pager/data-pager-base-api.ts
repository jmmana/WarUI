import type * as Prefetch from './features/prefetch.js';
import { totalOf } from './paging.js';
import type { WarPagerState } from './data-pager-types.js';
import { getDataPagerHost } from './data-pager-host.js';
import { DataPagerBaseDescription } from './data-pager-base-description.js';

import type { WarDataPager } from './war-data-pager.js';
/** Validation, state reports, patching and events of the data pager.
 *
 * @fires {CustomEvent<{ requestId: number; page: number; message: string }>} war-page-error - A server request failed.
 * @fires {CustomEvent<{ page: number }>} war-page-retry - Retry was pressed.
 * @fires {CustomEvent<Record<string, never>>} war-page-refresh - Refresh was pressed.
 * @fires {CustomEvent<Record<string, never>>} war-selection-clear - Clear selection was pressed.
 * @fires {CustomEvent<{ page: number; pageSize: number; previousPage: number; previousPageSize: number; reason: string; source: string; total: number | undefined; range: { first: number; last: number; count: number } | undefined }>} war-pagechange - The page number changed (after war-page-changed).
 * @fires {CustomEvent<{ page: number; pageSize: number; previousPage: number; previousPageSize: number; reason: string; source: string; total: number | undefined; range: { first: number; last: number; count: number } | undefined }>} war-sizechange - The page size changed (after war-pagechange).
 * @fires {CustomEvent<{ kind: string; control: string; page: number; pageSize: number }>} war-interaction - A control was used; plain data for the host's own analytics.
 * @fires {CustomEvent<{ scope: 'page' | 'all'; page: number; pageSize: number; total: number | undefined }>} war-export - Export requested; the host does the work.
 * @fires {CustomEvent<{ page: number; pageSize: number; cursor: string | undefined }>} war-page-prefetch - The next page may be fetched ahead of time.
 * @fires {CustomEvent<Record<string, never>>} war-page-prefetch-cancel - A pending prefetch is stale.
 * @fires {CustomEvent<{ rows: number }>} war-page-rows - Row count of the page (virtual).
 * @fires {CustomEvent<{ keys: string[] }>} war-config-error - `config` had unknown keys.
 * @fires {CustomEvent<{ page: number; pageSize: number; previousPage: number; previousPageSize: number; cursor: string | undefined; reason: 'first' | 'previous' | 'next' | 'last' | 'goto' | 'size' | 'reset'; source: 'ui' | 'api' | 'data'; requestId: number }>} war-page-change - A change is requested; cancelable. In controlled mode the host applies it.
 * @fires {CustomEvent<{ page: number; pageSize: number; previousPage: number; previousPageSize: number; cursor: string | undefined; reason: 'first' | 'previous' | 'next' | 'last' | 'goto' | 'size' | 'reset'; source: 'ui' | 'api' | 'data'; requestId: number }>} war-page-changed - The pager applied a change (uncontrolled mode).
 * @fires {CustomEvent<{ from: number; to: number; reason: 'range' | 'invalid' | 'failed' }>} war-page-correct - The page was corrected to a valid one.
 * @fires {CustomEvent<{ message: string }>} war-announce - A message was sent to screen readers.
 * @fires {CustomEvent<{ locale: string }>} war-localechange - The locale changed.
 */
export abstract class DataPagerBaseApi extends DataPagerBaseDescription {
  // --- reliability ---------------------------------------------------------

  /** True when `total` is set but is not a whole number of items. */
  get invalid(): boolean {
    const host = getDataPagerHost(this);
    const total: unknown = host.total;
    return (
      !host.items &&
      total !== undefined &&
      total !== null &&
      totalOf(total) === undefined
    );
  }


  /** The message and page of the failed load, if the last one failed. */
  get errorState(): { message: string; page: number } | undefined {
    const host = getDataPagerHost(this);
    return host.error
      ? { message: host.error, page: host.failed?.page ?? host.state.page }
      : undefined;
  }


  /** The current pager state. */
  getState(): WarPagerState {
    const host = getDataPagerHost(this);
    return host.state;
  }


  /** Render count, last render time, budget check and number of parts. */
  diagnostics(): {
    renders: number;
    lastRenderMs: number;
    withinBudget: boolean;
    parts: number;
  } {
    const host = getDataPagerHost(this);
    return {
      renders: host.renders,
      lastRenderMs: host.lastRenderMs,
      withinBudget: host.lastRenderMs <= host.renderBudget,
      parts: this.shadowRoot?.querySelectorAll('[part]').length ?? 0,
    };
  }


  /**
   * Applies several properties in one render.
   */
  patch(values: Partial<WarDataPager>): Promise<boolean> {
    Object.assign(this, values);
    return this.updateComplete;
  }


  /**
   * Stops repainting until `resume()`; state keeps changing.
   */
  pause(): void {
    const host = getDataPagerHost(this);
    host.paused = true;
  }


  /** Clears the paused flag set by `pause()`. */
  resume(): void {
    const host = getDataPagerHost(this);
    host.paused = false;
    this.requestUpdate();
  }


  /** Cancels prefetching, clears the cache and event log, and removes the element. */
  destroy(): void {
    const host = getDataPagerHost(this);
    this.feature<typeof Prefetch>('prefetch')?.closePrefetch(host);
    host.clearCache();
    this.eventLog.length = 0;
    this.remove();
  }


  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    this.eventLog?.push({ type: `war-${name}`, detail });
    if (this.eventLog?.length > 50) this.eventLog.shift();
    return super.emit(name, detail, options);
  }


  /** Skips rendering while the pager is paused. */
  protected override shouldUpdate(): boolean {
    const host = getDataPagerHost(this);
    return !host.paused;
  }
}
