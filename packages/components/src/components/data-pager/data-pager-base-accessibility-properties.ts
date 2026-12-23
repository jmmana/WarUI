import { bool } from './data-pager-converters.js';
import type { PropertyDeclarations } from 'lit';
import { DataPagerBaseFormatProperties } from './data-pager-base-format-properties.js';

/** Accessibility, appearance and locale properties of the data pager.
 *
 * @attr {string} announce-level - "off", "polite" or "verbose" (adds the range); fires war-announce.
 * @attr {boolean} text-alternative - Show describe() as visible text.
 * @attr {boolean} tooltip - Show range details on hover and focus (slot "tooltip" replaces the text).
 * @attr {boolean} show-on-focus - Show the tooltip on focus too (default true; "false" disables).
 * @attr {string} motion - "auto" (follow the system), "reduce" or "full".
 * @attr {boolean} touch-targets - Controls of at least 44px.
 * @attr {string} size - "sm", "md" or "lg".
 * @attr {string} density - "compact", "comfortable" or "spacious".
 * @attr {string} theme - "light", "dark", "auto" or "high-contrast".
 * @attr {string} palette - "default", "sequential", "diverging" or "categorical".
 * @attr {number} font-scale - Multiplies the text size.
 * @attr {string} locale - BCP 47 tag; sets lang and fires war-localechange.
 * @attr {string} numbering-system - Digits, for example "arab".
 * @attr {string} calendar - Calendar of updated-at, for example "buddhist".
 */
export abstract class DataPagerBaseAccessibilityProperties extends DataPagerBaseFormatProperties {
  static override properties: PropertyDeclarations = {
    ariaLabelText: { attribute: 'aria-label' },

    labelledBy: { attribute: 'aria-labelledby' },

    describedBy: { attribute: 'aria-describedby' },

    announceLevel: { attribute: 'announce-level' },

    textAlternative: { type: Boolean, attribute: 'text-alternative' },

    tooltip: { type: Boolean },

    showOnFocus: { attribute: 'show-on-focus', converter: bool },

    motion: { reflect: true },

    touchTargets: {
      type: Boolean,
      attribute: 'touch-targets',
      reflect: true,
    },

    size: { reflect: true },

    density: { reflect: true },

    theme: { reflect: true },

    palette: { reflect: true },

    fontScale: { type: Number, attribute: 'font-scale' },

    locale: {},

    messages: { attribute: false },

    numberingSystem: { attribute: 'numbering-system' },

    calendar: {},
  };


  /** Host `aria-label`; names the landmark when `label` is empty. */
  declare ariaLabelText: string | undefined;

  /** Ids of elements that name the landmark. */
  declare labelledBy: string | undefined;

  /** Ids of elements added to the description. */
  declare describedBy: string | undefined;

  declare announceLevel: 'off' | 'polite' | 'verbose';

  declare textAlternative: boolean;

  declare tooltip: boolean;

  declare showOnFocus: boolean;

  declare motion: 'auto' | 'reduce' | 'full';

  declare touchTargets: boolean;

  declare size: 'sm' | 'md' | 'lg' | undefined;

  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;

  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast' | undefined;

  declare palette:
    'default' | 'sequential' | 'diverging' | 'categorical' | undefined;

  declare fontScale: number | undefined;

  declare locale: string | undefined;

  /** Text overrides for this pager, keyed like the message catalog. */
  declare messages: Record<string, string> | undefined;

  declare numberingSystem: string | undefined;

  declare calendar: string | undefined;

  constructor() {
    super();
    this.ariaLabelText = undefined;
    this.labelledBy = undefined;
    this.describedBy = undefined;
    this.announceLevel = 'polite';
    this.textAlternative = false;
    this.tooltip = false;
    this.showOnFocus = true;
    this.motion = 'auto';
    this.touchTargets = false;
    this.size = undefined;
    this.density = undefined;
    this.theme = undefined;
    this.palette = undefined;
    this.fontScale = undefined;
    this.locale = undefined;
    this.messages = undefined;
    this.numberingSystem = undefined;
    this.calendar = undefined;
  }

}
