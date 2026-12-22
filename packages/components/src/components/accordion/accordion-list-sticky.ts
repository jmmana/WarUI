import { WarAccordionPrint } from './accordion-list-print.js';
import { type PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { resolveTestIds } from './accordion-testids.js';
import { WarAccordionItem } from './war-accordion-item.js';
import type { WarAccordion } from './war-accordion.js';

/** The accordions that share each test id prefix. */
export const testIdRegistry = new Map<string, Set<unknown>>();

/** Sticky headers, test ids and section state. */
export abstract class WarAccordionSticky extends WarAccordionPrint {
  #getStickyScroller(): { target: EventTarget; top: number } {
    const custom =
      this.stickyContainer !== 'window'
        ? (this.ownerDocument.querySelector(this.stickyContainer) ??
          this.closest(this.stickyContainer))
        : null;
    return custom
      ? { target: custom, top: custom.getBoundingClientRect().top }
      : { target: this.ownerDocument.defaultView ?? this, top: 0 };
  }
  protected getItemOffset(): string {
    return this.stickySections && this.stickyStacking === 'stack'
      ? `calc(${this.stickyOffset}px + var(--war-accordion-section-height, 0px))`
      : `${this.stickyOffset}px`;
  }
  /** Measures pinned section headings so item headers stack beneath them. */
  #measureStickySections = (): void => {
    const headings = [
      ...(this.renderRoot?.querySelectorAll<HTMLElement>('.section') ?? []),
    ];
    const height = this.stickySections
      ? Math.max(
          0,
          ...headings.map((node) => node.getBoundingClientRect().height),
        )
      : 0;
    this.style.setProperty('--war-accordion-section-height', `${height}px`);
    this.style.setProperty('--war-accordion-top', `${this.stickyOffset}px`);
    const header = Math.max(
      0,
      ...this.getItems().map(
        (item) =>
          item.shadowRoot?.querySelector('.heading')?.getBoundingClientRect()
            .height ?? 0,
      ),
    );
    const stacked =
      this.stickySections || this.stickyHeaders
        ? `calc(${this.stickyOffset}px + ${this.stickyStacking === 'stack' ? height : Math.max(height, 0)}px + ${header}px)`
        : '';
    this.style.scrollPaddingTop = stacked;
    for (const item of this.getItems())
      item.style.setProperty(
        '--war-accordion-sticky-offset',
        this.getItemOffset(),
      );
  };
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
  protected syncSectionState(changed: PropertyValues): void {
    if (
      ![
        'stickySections',
        'stickyStacking',
        'stickyOffset',
        'stickyHeaders',
        'items',
        'groups',
      ].some((key) => changed.has(key))
    )
      return;
    this.sectionObserver?.disconnect();
    this.#measureStickySections();
    if (!this.stickySections || typeof ResizeObserver === 'undefined') return;
    this.sectionObserver ??= new ResizeObserver(this.#measureStickySections);
    for (const node of this.renderRoot?.querySelectorAll('.section') ?? [])
      this.sectionObserver.observe(node);
  }
  #updateStuckState = (): void => {
    const { top } = this.#getStickyScroller();
    const line = top + this.stickyOffset;
    for (const item of this.getItems()) {
      const rect = item.getBoundingClientRect();
      const stuck =
        this.stickyHeaders &&
        item.expanded &&
        rect.top < line - 0.5 &&
        rect.bottom > line;
      if (stuck === this.stuck.has(item.value)) continue;
      if (stuck) {
        this.stuck.add(item.value);
        item.setAttribute('data-stuck', '');
      } else {
        this.stuck.delete(item.value);
        item.removeAttribute('data-stuck');
      }
      item.closest('.section-block')?.toggleAttribute(
        'data-item-stuck',
        this.getItems().some(
          (other) =>
            other.hasAttribute('data-stuck') &&
            other.closest('.section-block') === item.closest('.section-block'),
        ),
      );
      this.emit('sticky-change', { itemId: item.value, stuck });
    }
  };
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
  protected syncStickyListeners(changed: PropertyValues): void {
    if (
      !changed.has('stickyHeaders') &&
      !changed.has('stickyContainer') &&
      !changed.has('stickyOffset')
    )
      return;
    this.stickyTarget?.removeEventListener('scroll', this.handleStickyScroll);
    this.stickyTarget = undefined;
    for (const item of this.getItems()) {
      item.sticky = this.stickyHeaders;
      item.style.setProperty(
        '--war-accordion-sticky-offset',
        this.getItemOffset(),
      );
    }
    if (!this.stickyHeaders) {
      this.#updateStuckState();
      return;
    }
    this.stickyTarget = this.#getStickyScroller().target;
    this.stickyTarget.addEventListener('scroll', this.handleStickyScroll, {
      passive: true,
    });
    this.#updateStuckState();
  }
  protected handleStickyScroll = (): void => {
    cancelAnimationFrame(this.stickyFrame);
    this.stickyFrame = requestAnimationFrame(this.#updateStuckState);
  };
}
