import { parseShortcuts, wholeOr } from './paging.js';
import { groups } from './data-pager-groups.js';
import { devWarn } from '../../base/dev-warn.js';
import { getDataPagerHost } from './data-pager-host.js';
import { DataPagerBaseConfig } from './data-pager-base-config.js';
import type * as Prefetch from './features/prefetch.js';
import type * as Target from './features/target.js';

import type { WarDataPager } from './war-data-pager.js';
import { getCustomStates } from '../../functions/form/get-custom-states.js';
/** Keyboard, groups, jumping and DOM sync of the data pager. */
export abstract class DataPagerBaseSync extends DataPagerBaseConfig {
  /** @exception default-path */
  private readonly onKey = (event: KeyboardEvent): void => {
    const host = getDataPagerHost(this);
    if (host.shortcuts === undefined || event.defaultPrevented) return;
    const path = event.composedPath();
    const target = path[0] as HTMLElement | undefined;
    if (
      target?.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '')
    )
      return;
    const hit = parseShortcuts(host.shortcuts).find(
      (k) =>
        k.key.toLowerCase() === event.key.toLowerCase() &&
        k.alt === event.altKey &&
        k.ctrl === event.ctrlKey &&
        k.shift === event.shiftKey &&
        k.meta === event.metaKey,
    );
    if (!hit) return;
    event.preventDefault();
    getDataPagerHost(this)[hit.action]();
  };


  private joinGroup(): void {
    const host = getDataPagerHost(this);
    this.leaveGroup();
    if (!host.group) return;
    const set = groups.get(host.group) ?? new Set<WarDataPager>();
    const peer = [...set][0];
    set.add(this as unknown as WarDataPager);
    groups.set(host.group, set);
    host.registeredGroup = host.group;
    if (peer) {
      host.page = peer.page;
      host.pageSize = peer.pageSize;
    }
  }


  private leaveGroup(): void {
    const host = getDataPagerHost(this);
    if (!host.registeredGroup) return;
    groups.get(host.registeredGroup)?.delete(this as unknown as WarDataPager);
    host.registeredGroup = undefined;
  }


  /** Whether the compact layout applies, by option or narrow width. */
  private get isCompact(): boolean {
    const host = getDataPagerHost(this);
    return host.compact || host.narrow;
  }


  private loadMore(): void {
    const host = getDataPagerHost(this);
    if (host.loading || !host.state.hasNext) return;
    host.change('next', host.index + 1, host.perPage, 'ui');
  }


  private jump(input: HTMLInputElement): void {
    const host = getDataPagerHost(this);
    const state = host.state;
    const max = state.pageCount ?? 0;
    const value = Number(input.value);
    const ok =
      input.value.trim() !== '' &&
      Number.isInteger(value) &&
      value >= state.pageBase &&
      value <= max - 1 + state.pageBase;
    host.jumpInvalid = !ok;
    if (ok) {
      host.change('goto', value - host.base, host.perPage, 'ui');
      input.value = '';
    }
    this.requestUpdate();
  }


  /** Mirrors loading, error, empty and layout facts onto host attributes and states. */
  private syncDom(): void {
    const host = getDataPagerHost(this);
    const facts: [string, boolean][] = [
      ['loading', host.loading],
      ['error', Boolean(host.error)],
      ['empty', host.state.pageCount === 0],
      ['invalid', this.invalid],
      ['compact', this.isCompact],
    ];
    const names = facts.filter(([, on]) => on).map(([name]) => name);
    this.dataset.state = names.join(' ') || 'ready';
    const states = getCustomStates(host.internals);
    for (const [name, on] of facts) {
      try {
        if (on) states?.add(name);
        else states?.delete(name);
      } catch {
        /* older engines reject plain state names */
      }
    }
    const testid = this.dataset.testid;
    if (testid)
      for (const el of this.renderRoot.querySelectorAll<HTMLElement>('[part]'))
        el.dataset.testid = `${testid}-${el.getAttribute('part')!.split(' ')[0]}`;
    this.style.setProperty(
      'min-inline-size',
      host.minSize ? `${wholeOr(host.minSize, 0)}px` : '',
    );
    if (host.fontScale && host.fontScale > 0)
      this.style.setProperty(
        '--war-data-pager-font-scale',
        String(host.fontScale),
      );
  }


  /** Records render time, syncs host state and warns about broken label references. */
  protected override updated(): void {
    const host = getDataPagerHost(this);
    host.renders++;
    host.lastRenderMs =
      (host.clock?.() ?? performance.now()) - host.renderStart;
    this.syncDom();
    if (host.labelledBy && !host.referenced(host.labelledBy))
      devWarn('war-data-pager', 'aria-labelledby points to no text.');
    if (host.refocus) {
      host.refocus = false;
      const active = this.shadowRoot?.activeElement as
        HTMLButtonElement | null | undefined;
      if (!active || active.disabled) this.focus();
    }
    this.feature<typeof Target>('target')?.syncPageTarget(host);
    this.feature<typeof Prefetch>('prefetch')?.syncPrefetch(host);
    host.sentinel?.disconnect();
    host.sentinel = undefined;
    const mark = this.renderRoot.querySelector('.sentinel');
    if (
      host.variant === 'infinite' &&
      mark &&
      typeof IntersectionObserver !== 'undefined'
    ) {
      host.sentinel = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) this.loadMore();
      });
      host.sentinel.observe(mark);
    }
  }
}
