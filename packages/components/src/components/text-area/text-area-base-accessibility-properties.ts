import { booleanDefaultTrue } from './text-area-converters.js';
import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseThemeProperties } from './text-area-base-theme-properties.js';

/** Accessibility, tooltip and motion properties of the text area.
 *
 * @attr {string} aria-describedby - ID reference(s) for external accessible description.
 * @attr {boolean} hide-label - Visually hides the linked label while keeping it accessible to screen readers.
 * @attr {'off' | 'brief' | 'verbose'} announce-level - Screen-reader announcement verbosity (`off`, `brief`, or `verbose`).
 * @attr {'hidden' | 'assistive' | 'visible'} text-alternative - Visibility of the readable text alternative (`hidden`, `assistive`, or `visible`).
 * @attr {boolean} line-semantics - Exposes semantic line items with `aria-posinset` and `aria-setsize`.
 * @attr {boolean} pointer-disabled - Disables pointer-only drag/hover interactions to test keyboard/button parity.
 * @attr {string} tooltip - Tooltip details shown on focus, hover, and `F1`/`Alt+H` key press.
 * @attr {number} tooltip-delay - Delay in milliseconds before showing hover tooltip.
 * @attr {boolean} show-on-focus - Whether tooltip appears on keyboard focus (defaults to `true`).
 * @attr {boolean} show-on-hover - Whether tooltip appears on pointer hover (defaults to `true`).
 * @attr {boolean} forced-colors - Previews high-contrast forced-colours styling.
 * @attr {'auto' | 'reduce' | 'full'} motion - Motion preference (`auto`, `reduce`, or `full`).
 * @attr {boolean} touch-targets - Enlarges interactive targets to at least 44px for touch and magnification.
 */
export abstract class TextAreaBaseAccessibilityProperties extends TextAreaBaseThemeProperties {
  static override properties: PropertyDeclarations = {
    ariaDescribedby: { type: String, attribute: 'aria-describedby' },

    hideLabel: { type: Boolean, attribute: 'hide-label', reflect: true },

    announceLevel: { type: String, attribute: 'announce-level', reflect: true },

    textAlternative: {
      type: String,
      attribute: 'text-alternative',
      reflect: true,
    },

    lineSemantics: { type: Boolean, attribute: 'line-semantics', reflect: true },

    pointerDisabled: {
      type: Boolean,
      attribute: 'pointer-disabled',
      reflect: true,
    },

    tooltip: { type: String, reflect: true },

    tooltipDelay: { type: Number, attribute: 'tooltip-delay', reflect: true },

    showOnFocus: { attribute: 'show-on-focus', converter: booleanDefaultTrue },

    showOnHover: { attribute: 'show-on-hover', converter: booleanDefaultTrue },

    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },

    motion: { type: String, reflect: true },

    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
  };

  declare ariaDescribedby: string | null;

  declare hideLabel: boolean;

  declare announceLevel: 'off' | 'brief' | 'verbose';

  declare textAlternative: 'hidden' | 'assistive' | 'visible';

  declare lineSemantics: boolean;

  declare pointerDisabled: boolean;

  declare tooltip: string;

  declare tooltipDelay: number;

  declare showOnFocus: boolean;

  declare showOnHover: boolean;

  declare forcedColors: boolean;

  declare motion: 'auto' | 'reduce' | 'full';

  declare touchTargets: boolean;

  constructor() {
    super();
    this.ariaDescribedby = null;
    this.hideLabel = false;
    this.announceLevel = 'brief';
    this.textAlternative = 'hidden';
    this.lineSemantics = true;
    this.pointerDisabled = false;
    this.tooltip = '';
    this.tooltipDelay = 200;
    this.showOnFocus = true;
    this.showOnHover = true;
    this.forcedColors = false;
    this.motion = 'auto';
    this.touchTargets = false;
  }

}
