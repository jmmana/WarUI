import { CONFIG_KEYS, wholeOr } from './paging.js';
import type { WarPageChange } from './data-pager-types.js';
import { groups } from './data-pager-groups.js';
import { getDataPagerHost } from './data-pager-host.js';
import { DataPagerBaseCache } from './data-pager-base-cache.js';

import type { WarDataPager } from './war-data-pager.js';
/** Configuration, stored size and URL and applied changes of the data pager. */
export abstract class DataPagerBaseConfig extends DataPagerBaseCache {
  private applyConfig(): void {
    const host = getDataPagerHost(this);
    const unknown: string[] = [];
    const target = this as unknown as Record<string, unknown>;
    for (const [key, value] of Object.entries(host.config ?? {})) {
      if ((CONFIG_KEYS as readonly string[]).includes(key)) target[key] = value;
      else unknown.push(key);
    }
    if (unknown.length) host.emit('config-error', { keys: unknown });
  }


  private storageKey(): string | undefined {
    const host = getDataPagerHost(this);
    return host.persistKey?.trim()
      ? `war-data-pager:${host.persistKey}`
      : undefined;
  }


  private restoreSize(): void {
    const host = getDataPagerHost(this);
    const key = this.storageKey();
    if (!key) return;
    try {
      const raw = localStorage.getItem(key);
      const size = raw === null ? -1 : wholeOr(raw, -1);
      if (size >= 0) host.pageSize = size;
    } catch {
      /* storage is optional */
    }
  }


  private restoreUrl(): void {
    const host = getDataPagerHost(this);
    const params = new URLSearchParams(window.location.search);
    const page = params.get('page');
    const size = params.get('size');
    if (size !== null && wholeOr(size, -1) >= 0 && size.trim() !== '')
      host.pageSize = wholeOr(size, host.perPage);
    if (page !== null && page.trim() !== '' && wholeOr(page, -1) >= host.base)
      host.page = wholeOr(page, host.base);
  }


  private afterApplied(detail: WarPageChange): void {
    const host = getDataPagerHost(this);
    const state = host.state;
    const pageMoved = detail.page !== detail.previousPage;
    const sizeMoved = detail.pageSize !== detail.previousPageSize;
    const extra = { ...detail, range: state.range, total: state.total };
    if (pageMoved) host.emit('pagechange', extra);
    if (sizeMoved) host.emit('sizechange', extra);
    if (host.virtual)
      host.emit('page-rows', {
        rows: state.range?.count ?? 0,
        range: state.range,
      });
    const key = this.storageKey();
    if (key && sizeMoved) {
      try {
        localStorage.setItem(key, String(state.pageSize));
      } catch {
        /* storage is optional */
      }
    }
    if (host.syncUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set('page', String(state.page));
      url.searchParams.set('size', String(state.pageSize));
      window.history.replaceState(window.history.state, '', url);
    }
    if (host.group) {
      for (const other of groups.get(host.group) ?? []) {
        if (other === (this as unknown as WarDataPager)) continue;
        other.page = state.page;
        other.pageSize = state.pageSize;
      }
    }
  }


  private interact(event: Event): void {
    const host = getDataPagerHost(this);
    const path = event.composedPath() as HTMLElement[];
    const hit = path.find((n) => n.getAttribute?.('part'));
    const state = host.state;
    host.emit('interaction', {
      kind: event.type,
      control: hit?.getAttribute('part')?.split(' ')[0] ?? 'base',
      page: state.page,
      pageSize: state.pageSize,
    });
  }


  private narrow = false;

  private sentinel: IntersectionObserver | undefined;

  private jumpInvalid = false;

  private filter = '';
}
