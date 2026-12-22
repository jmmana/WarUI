import type { PropertyValues } from 'lit';
import type { WarAccordion } from './war-accordion.js';
import type { WarAccordionItem } from './war-accordion-item.js';

/** What the pinning uses of the accordion, protected members included. */
export interface AccordionStickyHost extends HTMLElement {
  readonly renderRoot: WarAccordion['renderRoot'];
  readonly stickyContainer: string;
  readonly stickySections: boolean;
  readonly stickyHeaders: boolean;
  readonly stickyOffset: number;
  readonly stickyStacking: WarAccordion['stickyStacking'];
  readonly stuck: Set<string>;
  getItems(): WarAccordionItem[];
  getItemOffset(): string;
  emit(name: string, detail: unknown): boolean;
}

/** Sticky headings of one accordion; `features/sticky` creates it. */
export class AccordionStickyHeaders {
  readonly #host: AccordionStickyHost;
  #target?: EventTarget;
  #sections?: ResizeObserver;
  #frame = 0;
  constructor(host: AccordionStickyHost) {
    this.#host = host;
  }
  /** Stops listening and observing. */
  release(): void {
    this.#target?.removeEventListener('scroll', this.#handleScroll);
    cancelAnimationFrame(this.#frame);
    this.#sections?.disconnect();
  }
  /** The element that scrolls and its top edge. */
  #getStickyScroller(): { target: EventTarget; top: number } {
    const custom =
      this.#host.stickyContainer !== 'window'
        ? (this.#host.ownerDocument.querySelector(this.#host.stickyContainer) ??
          this.#host.closest(this.#host.stickyContainer))
        : null;
    return custom
      ? { target: custom, top: custom.getBoundingClientRect().top }
      : { target: this.#host.ownerDocument.defaultView ?? this.#host, top: 0 };
  }
  /** Measures pinned section headings so item headers stack beneath them. */
  #measureStickySections = (): void => {
    const headings = [
      ...(this.#host.renderRoot?.querySelectorAll<HTMLElement>('.section') ??
        []),
    ];
    const height = this.#host.stickySections
      ? Math.max(
          0,
          ...headings.map((node) => node.getBoundingClientRect().height),
        )
      : 0;
    this.#host.style.setProperty(
      '--war-accordion-section-height',
      `${height}px`,
    );
    this.#host.style.setProperty(
      '--war-accordion-top',
      `${this.#host.stickyOffset}px`,
    );
    const header = Math.max(
      0,
      ...this.#host
        .getItems()
        .map(
          (item) =>
            item.shadowRoot?.querySelector('.heading')?.getBoundingClientRect()
              .height ?? 0,
        ),
    );
    const stacked =
      this.#host.stickySections || this.#host.stickyHeaders
        ? `calc(${this.#host.stickyOffset}px + ${this.#host.stickyStacking === 'stack' ? height : Math.max(height, 0)}px + ${header}px)`
        : '';
    this.#host.style.scrollPaddingTop = stacked;
    for (const item of this.#host.getItems())
      item.style.setProperty(
        '--war-accordion-sticky-offset',
        this.#host.getItemOffset(),
      );
  };
  /** Measures again and watches section heading sizes. */
  syncSections(changed: PropertyValues): void {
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
    this.#sections?.disconnect();
    this.#measureStickySections();
    if (!this.#host.stickySections || typeof ResizeObserver === 'undefined')
      return;
    this.#sections ??= new ResizeObserver(this.#measureStickySections);
    for (const node of this.#host.renderRoot?.querySelectorAll('.section') ??
      [])
      this.#sections.observe(node);
  }
  /** Marks the items pinned at the top. */
  #updateStuckState = (): void => {
    const { top } = this.#getStickyScroller();
    const line = top + this.#host.stickyOffset;
    for (const item of this.#host.getItems()) {
      const rect = item.getBoundingClientRect();
      const stuck =
        this.#host.stickyHeaders &&
        item.expanded &&
        rect.top < line - 0.5 &&
        rect.bottom > line;
      if (stuck === this.#host.stuck.has(item.value)) continue;
      if (stuck) {
        this.#host.stuck.add(item.value);
        item.setAttribute('data-stuck', '');
      } else {
        this.#host.stuck.delete(item.value);
        item.removeAttribute('data-stuck');
      }
      item.closest('.section-block')?.toggleAttribute(
        'data-item-stuck',
        this.#host
          .getItems()
          .some(
            (other) =>
              other.hasAttribute('data-stuck') &&
              other.closest('.section-block') ===
                item.closest('.section-block'),
          ),
      );
      this.#host.emit('sticky-change', { itemId: item.value, stuck });
    }
  };
  /** Follows the scroller while item headings are sticky. */
  syncListeners(changed: PropertyValues): void {
    if (
      !changed.has('stickyHeaders') &&
      !changed.has('stickyContainer') &&
      !changed.has('stickyOffset')
    )
      return;
    this.#target?.removeEventListener('scroll', this.#handleScroll);
    this.#target = undefined;
    for (const item of this.#host.getItems()) {
      item.sticky = this.#host.stickyHeaders;
      item.style.setProperty(
        '--war-accordion-sticky-offset',
        this.#host.getItemOffset(),
      );
    }
    if (!this.#host.stickyHeaders) {
      this.#updateStuckState();
      return;
    }
    this.#target = this.#getStickyScroller().target;
    this.#target.addEventListener('scroll', this.#handleScroll, {
      passive: true,
    });
    this.#updateStuckState();
  }
  #handleScroll = (): void => {
    cancelAnimationFrame(this.#frame);
    this.#frame = requestAnimationFrame(this.#updateStuckState);
  };
}
