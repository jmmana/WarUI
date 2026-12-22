import { html, nothing } from 'lit';
import { loadFeature } from '../../base/features.js';
import { VirtualScrollerGridModel } from './virtual-scroller-grid-model.js';
import type * as Grid from './features/grid.js';
import type { WarVirtualScrollerResult } from './virtual-scroller-scroll.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-api-types.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';

/** The grid scroll call and the live regions; the grid itself is `features/grid`. */
export abstract class VirtualScrollerGridRender extends VirtualScrollerGridModel {
  /** Scrolls to a cell; `auto` moves only along the axes that need it. */
  scrollToCell(
    row: number,
    column: number,
    options: Grid.CellScrollOptions = 'auto',
  ): Promise<WarVirtualScrollerResult> {
    const host = this as unknown as WarVirtualScroller;
    const loaded = this.feature<typeof Grid>('grid');
    if (loaded) return loaded.handleCellScroll(host, row, column, options);
    return loadFeature<typeof Grid>(this, 'grid').then((grid) =>
      grid
        ? grid.handleCellScroll(host, row, column, options)
        : {
            status: 'cancelled',
            index: row,
            offset: this.scrollOffset,
            effectiveBehavior: 'instant',
            corrections: 0,
          },
    );
  }

  /** The live regions and the keyboard hint. */
  protected renderLiveRegions(): WarVirtualScrollerTemplateResult {
    return html`<div
        class="srlive"
        data-live="polite"
        aria-live="polite"
        aria-atomic="true"
      ></div>
      <div
        class="srlive"
        data-live="assertive"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      ></div>
      ${this.showKeyboardHint ? html`<div id="${this.uid}-hint" class=${this.keyboardHintVisible ? 'hint' : 'srlive'} part="hint">${this.t('keyboardHint')}</div>` : nothing}`;
  }

  protected abstract t(
    key: string,
    values?: Record<string, string | number>,
  ): string;
}
