import { html, nothing } from 'lit';
import { VirtualScrollerPrint } from './virtual-scroller-print.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-api-types.js';

/** The fallback, found item and search track. */
export abstract class VirtualScrollerSearch extends VirtualScrollerPrint {
  protected readonly toggleAll = (): void => {
    this.showAll = !this.showAll;
    this.send('fallbackchange', {
      strategy: this.fallbackStrategy,
      showAll: this.showAll,
    });
    void this.updateComplete.then(() => {
      if (this.focusInside && this.focusKey !== undefined)
        void this.focusItem(this.focusKey);
    });
  };

  protected readonly onSearchInput = (event: Event): void => {
    const query = (event.target as HTMLInputElement).value.trim();
    const collator = new Intl.Collator(this.language, { sensitivity: 'base' });
    let first = -1;
    this.found = 0;
    if (query)
      for (let i = 0; i < this.totalItems; i++) {
        const text =
          this.getItemText?.(this.itemAt(i), i) ?? this.defaultText(i);
        if (this.collated(collator, text, query)) {
          this.found++;
          if (first < 0) first = i;
        }
      }
    if (first >= 0) {
      this.activeIndex = first;
      void this.scrollToIndex(first, 'center');
    }
    this.voice(this.t('searchResult', { count: this.found }), false, 0);
    this.requestUpdate();
  };

  protected renderFallback(): WarVirtualScrollerTemplateResult | typeof nothing {
    const strategy = this.fallbackStrategy;
    if (!strategy || this.fetchRange) return nothing;
    const big = this.totalItems > this.renderAllThreshold;
    return html`<div class="fallback" part="fallback">
      ${
        strategy === 'render-all'
          ? html`<button
                type="button"
                class="fallbacktoggle"
                aria-pressed=${String(this.allShown())}
                aria-describedby=${big ? `${this.uid}-big` : nothing}
                ?disabled=${big}
                @click=${this.toggleAll}
              >
                ${this.t('showAll')}
              </button>
              ${
                big
                  ? html`<span id="${this.uid}-big"
                      >${this.t('showAllTooLarge')}</span
                    >`
                  : nothing
              }`
          : nothing
      }
      ${
        strategy === 'search-box' || big
          ? html`<input
                type="search"
                class="fallbacksearch"
                aria-label=${this.t('search')}
                @input=${this.onSearchInput}
              /><span class="fallbackcount" role="status"
                >${this.found ? this.t('searchResult', { count: this.found }) : ''}</span
              >`
          : nothing
      }
    </div>`;
  }

  protected renderFound(
    indices: number[],
  ): WarVirtualScrollerTemplateResult | typeof nothing {
    const total = this.totalItems;
    if (
      this.fallbackStrategy !== 'hidden-until-found' ||
      this.fetchRange ||
      total > this.renderAllThreshold
    )
      return nothing;
    const mounted = new Set(indices);
    const out: WarVirtualScrollerTemplateResult[] = [];
    for (let i = 0; i < total; i++)
      if (!mounted.has(i))
        out.push(
          html`<div
            class="found"
            hidden="until-found"
            data-found=${i}
            @beforematch=${() => this.onFound(i)}
          >
            ${this.getItemText?.(this.itemAt(i), i) ?? this.defaultText(i)}
          </div>`,
        );
    return html`${out}`;
  }

  protected onFound(index: number): void {
    this.activeIndex = index;
    this.send('fallbackchange', { strategy: 'hidden-until-found', index });
    void this.scrollToIndex(index, 'center').then(() =>
      this.focusItem(this.keyOf(index)),
    );
  }

  protected renderTrack(): WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.customScrollbar) return nothing;
    return html`<div
      class="track"
      part="scrollbar track"
      aria-hidden="true"
      @pointerdown=${this.onTrack}
    >
      <div class="thumb" part="thumb"></div>
    </div>`;
  }

  protected readonly onTrack = (event: PointerEvent): void => {
    const track = event.currentTarget as HTMLElement;
    const box = track.getBoundingClientRect();
    const move = (e: MouseEvent) => {
      const ratio = Math.max(
        0,
        Math.min(1, (e.clientY - box.top) / Math.max(1, box.height)),
      );
      this.setScroll(
        ratio * Math.max(0, this.getTotalSize() - this.viewportSize),
      );
    };
    move(event);
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
  };
}
