import type { PropertyDeclarations } from 'lit';
import { DataPagerBaseDataProperties } from './data-pager-base-data-properties.js';

/** Page list, compact, layout and summary properties of the data pager.
 *
 * @attr {boolean} numbered - Show numbered page buttons with ellipses.
 * @attr {number} sibling-count - Numbered pages shown each side of the current one (default 1).
 * @attr {number} boundary-count - Numbered pages always shown at each end (default 1).
 * @attr {boolean} jumper - Show an input to type a page number.
 * @attr {string} variant - "default", "select", "simple", "loadMore" or "infinite".
 * @attr {boolean} compact - Show only arrows and the current page.
 * @attr {number} compact-below - Width in px under which compact mode applies.
 * @attr {string} appearance - "outlined", "ghost" or "segmented".
 * @attr {string} layout - Order of "nav", "size" and "summary" (default "nav size").
 * @attr {string} shortcuts - Keyboard shortcuts, for example "alt+ArrowLeft:previous"; empty uses the defaults.
 * @attr {boolean} summary - Show the range summary text, such as "11-20 of 243".
 * @attr {string} total-label - Show the total with this unit, for example "rows".
 * @attr {string} page-label - "text" for Page 3 of 25, "compact" for 3 / 25.
 * @attr {boolean} busy-indicator - Reserve space for the loading spinner so width does not jump.
 * @attr {boolean} loading-disables - Disable the buttons while loading.
 * @attr {string} error - Failure message; shows it with a Retry button.
 * @attr {boolean} empty-content - When empty, hide the controls and show the "empty" slot.
 * @attr {boolean} progress - Show a position bar that jumps on change.
 */
export abstract class DataPagerBaseLayoutProperties extends DataPagerBaseDataProperties {
  static override properties: PropertyDeclarations = {
    numbered: { type: Boolean, reflect: true },

    siblingCount: { type: Number, attribute: 'sibling-count' },

    boundaryCount: { type: Number, attribute: 'boundary-count' },

    jumper: { type: Boolean, reflect: true },

    variant: { reflect: true },

    compact: { type: Boolean, reflect: true },

    compactBelow: { type: Number, attribute: 'compact-below' },

    appearance: { reflect: true },

    layout: { reflect: true },

    shortcuts: { reflect: true },

    summary: { type: Boolean, reflect: true },

    totalLabel: { attribute: 'total-label' },

    pageLabel: { attribute: 'page-label', reflect: true },

    busyIndicator: { type: Boolean, attribute: 'busy-indicator' },

    loadingDisables: { type: Boolean, attribute: 'loading-disables' },

    error: { reflect: true },

    emptyContent: { type: Boolean, attribute: 'empty-content' },

    progress: { type: Boolean, reflect: true },
  };


  declare numbered: boolean;

  declare siblingCount: number;

  declare boundaryCount: number;

  declare jumper: boolean;

  declare variant: 'default' | 'select' | 'simple' | 'loadMore' | 'infinite';

  declare compact: boolean;

  declare compactBelow: number;

  declare appearance: 'outlined' | 'ghost' | 'segmented';

  declare layout: string;

  declare shortcuts: string | undefined;

  declare summary: boolean;

  declare totalLabel: string | undefined;

  declare pageLabel: 'text' | 'compact' | undefined;

  declare busyIndicator: boolean;

  declare loadingDisables: boolean;

  declare error: string | undefined;

  declare emptyContent: boolean;

  declare progress: boolean;

  constructor() {
    super();
    this.numbered = false;
    this.siblingCount = 1;
    this.boundaryCount = 1;
    this.jumper = false;
    this.variant = 'default';
    this.compact = false;
    this.compactBelow = 0;
    this.appearance = 'outlined';
    this.layout = 'nav size';
    this.shortcuts = undefined;
    this.summary = false;
    this.totalLabel = undefined;
    this.pageLabel = undefined;
    this.busyIndicator = false;
    this.loadingDisables = false;
    this.error = undefined;
    this.emptyContent = false;
    this.progress = false;
  }

}
