import { type PropertyValues } from 'lit';
import { clampPage } from './pagination-navigation.js';
import { bindController, pushController } from './pagination-loading.js';
import { getPaginationHost } from './pagination-host.js';
import { type WarPaginationState } from './pagination-types.js';
import { devWarn } from '../../base/dev-warn.js';
import { PaginationApiBase } from './pagination-base-api.js';
import type { WarPagination } from './war-pagination.js';

/** Holds the update hooks and controller binding members of the pagination. */
export class PaginationUpdateBase extends PaginationApiBase {
  /** Normalises the page and remembers focus before an update. */
  protected override willUpdate(changed: PropertyValues<WarPagination>): void {
    super.willUpdate(changed);
    if (changed.has('page') && this.hasUpdated)
      getPaginationHost(this).refocus = (this.shadowRoot?.activeElement as HTMLElement | null)
        ?.dataset.key;
    if (changed.has('controller')) this.bindController();
    if (
      this.hasUpdated &&
      changed.has('resetKey') &&
      !Object.is(changed.get('resetKey'), getPaginationHost(this).resetKey)
    ) {
      const previous = getPaginationHost(this).getState();
      if (previous.page !== 1) {
        getPaginationHost(this).page = 1;
        this.emit('page-change', {
          index: getPaginationHost(this).toIndex(1),
          reason: 'reset',
          page: 1,
          previousPage: previous.page,
          source: 'reset',
        });
        this.emit('change', {
          ...getPaginationHost(this).getState(),
          previous,
          reasons: ['page'],
          source: 'reset',
        });
        getPaginationHost(this).write();
        this.pushController(getPaginationHost(this).getState());
      }
    }
    if (
      getPaginationHost(this).onTotalChange === 'reset' &&
      changed.get('totalItems') !== undefined
    )
      getPaginationHost(this).page = 1;
  }

  protected bindController(): void { bindController(getPaginationHost(this)); }

  protected pushController(state: WarPaginationState): void { pushController(getPaginationHost(this), state); }

  /** Page limited to the valid range. */
  protected clampPage(page: number): number { return clampPage(getPaginationHost(this), page); }

  /** Announces page changes and syncs focus and observers after an update. */
  protected override updated(changed: PropertyValues<WarPagination>): void {
    super.updated(changed);
    const { totalItems, totalPages } = getPaginationHost(this);
    let message = '';
    if (totalItems !== undefined && totalPages !== undefined)
      message = 'totalItems and totalPages are both set; totalItems is used.';
    else if (totalItems !== undefined && totalItems < 0)
      message = 'totalItems is negative; it is treated as 0.';
    else if (totalPages !== undefined && !Number.isInteger(totalPages))
      message = 'totalPages is fractional; it is rounded down.';
    if (message && message !== getPaginationHost(this).warned) {
      devWarn('war-pagination', message);
      this.emit('config-warning', { message });
    }
    getPaginationHost(this).warned = message;

    if (changed.has('dataSource')) {
      getPaginationHost(this).pages.clear();
      void getPaginationHost(this).load(undefined);
    }
    getPaginationHost(this).announce();
    getPaginationHost(this).watchSentinel();
    getPaginationHost(this).loadLocale();
    if (getPaginationHost(this).refocus) {
      // Keep keyboard focus when the activated control moved or disabled.
      const root = this.shadowRoot!;
      const same = root.querySelector<HTMLElement>(
        `[data-key="${getPaginationHost(this).refocus}"]:not(:disabled)`,
      );
      if (!root.activeElement || root.activeElement.matches(':disabled'))
        (same ?? root.querySelector<HTMLElement>('[aria-current]'))?.focus();
      getPaginationHost(this).refocus = undefined;
    }

    // Without a total the requested page cannot be judged yet.
    if (totalItems === undefined && totalPages === undefined) return;
    const requested = getPaginationHost(this).page;
    const applied = this.clampPage(requested);
    if (Object.is(applied, requested)) return;
    getPaginationHost(this).page = applied;
    if (getPaginationHost(this).clampPolicy === 'clamp-and-emit')
      this.emit('page-corrected', { requested, applied });
  }
}
