import type { PropertyDeclarations } from 'lit';
import { DataPagerBaseRender } from './data-pager-base-render.js';

/** Formatting, performance and resize properties of the data pager.
 *
 * @attr {string} time-zone - Time zone of updated-at.
 * @attr {string} date-format - "short", "medium" or "long".
 * @attr {string} currency - Format the total as this currency.
 * @attr {string} unit - Format the total with this Intl unit.
 * @attr {boolean} abbreviate - Compact numbers such as 1.2K.
 * @attr {string} bidi - "isolate" or "plaintext" for mixed-direction labels.
 * @attr {boolean} pseudo-locale - Expand and accent every text to test layouts.
 * @attr {string} writing-mode - "horizontal-tb", "vertical-rl" or "vertical-lr".
 * @attr {number} max-options - Window the page select to this many options.
 * @attr {number} render-budget - Frame budget in milliseconds used by diagnostics (default 16).
 * @attr {boolean} lazy-parts - Skip rendering work while off screen.
 * @attr {string} resize-mode - "auto" reacts to the container; "none" does not.
 * @attr {number} min-size - Smallest width in px.
 */
export abstract class DataPagerBaseFormatProperties extends DataPagerBaseRender {
  static override properties: PropertyDeclarations = {
    timeZone: { attribute: 'time-zone' },

    dateFormat: { attribute: 'date-format' },

    currency: {},

    unit: {},

    abbreviate: { type: Boolean },

    bidi: {},

    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },

    writingMode: { attribute: 'writing-mode', reflect: true },

    maxOptions: { type: Number, attribute: 'max-options' },

    renderBudget: { type: Number, attribute: 'render-budget' },

    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },

    resizeMode: { attribute: 'resize-mode' },

    minSize: { type: Number, attribute: 'min-size' },

    clock: { attribute: false },
  };


  declare timeZone: string | undefined;

  declare dateFormat: 'short' | 'medium' | 'long' | undefined;

  declare currency: string | undefined;

  declare unit: string | undefined;

  declare abbreviate: boolean;

  declare bidi: 'isolate' | 'plaintext' | undefined;

  declare pseudoLocale: boolean;

  declare writingMode:
    'horizontal-tb' | 'vertical-rl' | 'vertical-lr' | undefined;

  declare maxOptions: number;

  declare renderBudget: number;

  declare lazyParts: boolean;

  declare resizeMode: 'auto' | 'none';

  declare minSize: number | undefined;

  /** Time source; replace it to get deterministic output. */
  declare clock: (() => number) | undefined;

  constructor() {
    super();
    this.timeZone = undefined;
    this.dateFormat = undefined;
    this.currency = undefined;
    this.unit = undefined;
    this.abbreviate = false;
    this.bidi = undefined;
    this.pseudoLocale = false;
    this.writingMode = undefined;
    this.maxOptions = 0;
    this.renderBudget = 16;
    this.lazyParts = false;
    this.resizeMode = 'auto';
    this.minSize = undefined;
    this.clock = undefined;
  }

}
