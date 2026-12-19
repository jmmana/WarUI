import type { Message } from '@warlockcode/warui-core';
import type { PropertyDeclarations } from 'lit';
import { PinInputBaseFormProperties } from './pin-input-base-form-properties.js';

/** Tooltip, theme, locale and format properties of the pin input.
 *
 * @attr {string} tooltip - Help text shown on hover and focus; Escape dismisses it.
 * @attr {boolean} show-on-focus - Opens the tooltip on focus (default true).
 * @attr {string} motion - `auto` (default, follows the system), `reduce` or `full`.
 * @attr {boolean} touch-targets - Enlarges boxes and buttons to at least 2.75rem.
 * @attr {string} theme - `light`, `dark`, `auto` (follows the system) or `high-contrast`; unset inherits the page.
 * @attr {string} density - `compact`, `comfortable` (default) or `spacious`; independent of `size`.
 * @attr {string} palette - Group border colours: `default`, `sequential`, `diverging` or `categorical`.
 * @attr {number} font-scale - Multiplies the text size inside the boxes (default 1).
 * @attr {string} locale - Language tag; same as `lang`. Direction follows `dir` (`ltr`, `rtl`, `auto`) or the language.
 * @attr {boolean} pseudo-locale - Expands and accents every built-in text for layout testing.
 * @attr {string} numbering-system - Displays digits natively (`arab`, `deva`...); the value stays ASCII.
 * @attr {string} expiry-format - `countdown` (default) or `time` (clock time of expiry).
 * @attr {string} calendar - Calendar for the expiry time, such as `buddhist`.
 * @attr {string} time-zone - Time zone for the expiry time.
 * @attr {number} amount - Optional amount being confirmed, shown with `currency` or `unit`.
 * @attr {string} currency - ISO 4217 code for `amount`.
 * @attr {string} unit - Intl unit for `amount`.
 * @attr {boolean} abbreviate - Short countdown texts.
 * @attr {string} writing-mode - `horizontal-tb` (default), `vertical-rl` or `vertical-lr`.
 * @attr {number} render-budget - Milliseconds per update; slower updates fire `war-perf`. 0 (default) is off.
 */
export abstract class PinInputBaseLocaleProperties extends PinInputBaseFormProperties {
  static override properties: PropertyDeclarations = {
    tooltip: { reflect: true },

    showOnFocus: {
      attribute: 'show-on-focus',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },

    tooltipOpen: { state: true },

    motion: { reflect: true },

    touchTargets: { attribute: 'touch-targets', type: Boolean, reflect: true },

    theme: { reflect: true },

    density: { reflect: true },

    palette: { reflect: true },

    fontScale: { attribute: 'font-scale', type: Number, reflect: true },

    locale: { reflect: true },

    messages: { attribute: false },

    pseudoLocale: {
      attribute: 'pseudo-locale',
      type: Boolean,
      reflect: true,
    },

    numberingSystem: { attribute: 'numbering-system', reflect: true },

    expiryFormat: { attribute: 'expiry-format', reflect: true },

    calendar: { reflect: true },

    timeZone: { attribute: 'time-zone', reflect: true },

    amount: { type: Number, reflect: true },

    currency: { reflect: true },

    unit: { reflect: true },

    abbreviate: { type: Boolean, reflect: true },

    writingMode: { attribute: 'writing-mode', reflect: true },

    clock: { attribute: false },

    renderBudget: { attribute: 'render-budget', type: Number, reflect: true },
  };


  declare tooltip: string;

  declare showOnFocus: boolean;

  declare private tooltipOpen: boolean;

  declare motion: 'auto' | 'reduce' | 'full';

  declare touchTargets: boolean;

  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast' | undefined;

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare palette: 'default' | 'sequential' | 'diverging' | 'categorical';

  declare fontScale: number;

  declare locale: string;

  declare messages: Readonly<Record<string, Message>> | undefined;

  declare pseudoLocale: boolean;

  declare numberingSystem: string;

  declare expiryFormat: 'countdown' | 'time';

  declare calendar: string;

  declare timeZone: string;

  declare amount: number | undefined;

  declare currency: string;

  declare unit: string;

  declare abbreviate: boolean;

  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

  declare clock:
    | {
        setInterval(run: () => void, ms: number): unknown;
        clearInterval(handle: unknown): void;
      }
    | undefined;

  declare renderBudget: number;

  constructor() {
    super();
    this.tooltip = '';
    this.showOnFocus = true;
    this.tooltipOpen = false;
    this.motion = 'auto';
    this.touchTargets = false;
    this.theme = undefined;
    this.density = 'comfortable';
    this.palette = 'default';
    this.fontScale = 1;
    this.locale = '';
    this.messages = undefined;
    this.pseudoLocale = false;
    this.numberingSystem = '';
    this.expiryFormat = 'countdown';
    this.calendar = '';
    this.timeZone = '';
    this.amount = undefined;
    this.currency = '';
    this.unit = '';
    this.abbreviate = false;
    this.writingMode = 'horizontal-tb';
    this.clock = undefined;
    this.renderBudget = 0;
  }

}
