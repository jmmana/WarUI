import { WarAccordionPrint } from './accordion-list-print.js';
import { devWarn } from '../../base/dev-warn.js';
import { resolveTestIds } from './accordion-testids.js';
import { WarAccordionItem } from './war-accordion-item.js';
import type { WarAccordion } from './war-accordion.js';

/** The accordions that share each test id prefix. */
export const testIdRegistry = new Map<string, Set<unknown>>();

/** Item offset, test ids and scroll-into-view; pinning is `features/sticky`. */
export abstract class WarAccordionSticky extends WarAccordionPrint {
  protected getItemOffset(): string {
    return this.stickySections && this.stickyStacking === 'stack'
      ? `calc(${this.stickyOffset}px + var(--war-accordion-section-height, 0px))`
      : `${this.stickyOffset}px`;
  }
  protected hasTestIds(): boolean {
    return resolveTestIds(this.testIds, this.testIdsEnvironment);
  }
  protected syncTestIds(): void {
    const on = this.hasTestIds();
    if (on) this.setAttribute('data-testid', this.testIdPrefix);
    else this.removeAttribute('data-testid');
    const previous = this.registeredPrefix;
    const next = on ? this.testIdPrefix : undefined;
    if (previous === next) return;
    if (previous !== undefined) testIdRegistry.get(previous)?.delete(this);
    this.registeredPrefix = next;
    if (next === undefined) return;
    const peers = testIdRegistry.get(next) ?? new Set<WarAccordion>();
    testIdRegistry.set(next, peers);
    if (peers.size > 0)
      devWarn(
        'war-accordion-list',
        `Test ID collision: another accordion already uses the prefix "${next}". Set testIdPrefix to keep IDs unique.`,
      );
    peers.add(this);
  }
  /** Scrolls an opened item into view; returns the applied delta in px. */
  protected override async applyOpenedScroll(
    item: WarAccordionItem,
    force = false,
  ): Promise<number> {
    await item.updateComplete;
    const view = this.ownerDocument.defaultView;
    if (!view) return 0;
    const top =
      this.scrollOffset +
      (this.stickySections
        ? parseFloat(
            this.style.getPropertyValue('--war-accordion-section-height'),
          ) || 0
        : 0);
    const rect = item.getBoundingClientRect();
    const heading =
      item.shadowRoot?.querySelector('.heading')?.getBoundingClientRect() ??
      rect;
    const height = view.innerHeight;
    const always = force || this.scrollIntoViewOnOpen === 'always';
    const panelFits =
      this.scrollBlock === 'panel' && rect.height <= height - top;
    const start = rect.top - top;
    const bottom = (panelFits ? rect.bottom : heading.bottom) - height;
    const needed = start < 0 || bottom > 0;
    if (!always && !needed) return 0;
    let delta = start;
    if (this.scrollBlock === 'nearest' || panelFits)
      delta =
        start < 0
          ? start
          : bottom > 0
            ? Math.min(bottom, start)
            : always
              ? 0
              : 0;
    if (delta === 0) return 0;
    const reduced = view.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    view.scrollBy({
      top: delta,
      behavior: reduced ? 'auto' : this.scrollBehavior,
    });
    return delta;
  }
}
