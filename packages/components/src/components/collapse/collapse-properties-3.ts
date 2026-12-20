import { parseNumber } from './collapse-locale.js';
import { type PropertyDeclarations } from 'lit';
import { CollapseProperties2 } from './collapse-properties-2.js';

/** Reactive properties group 3 of the collapse. */
export class CollapseProperties3 extends CollapseProperties2 {
  static override properties: PropertyDeclarations = {
    openOnFocus: { type: Boolean, attribute: 'open-on-focus' },
    openOnHash: { type: Boolean, attribute: 'open-on-hash' },
    closeOnOutside: { type: Boolean, attribute: 'close-on-outside' },
    autoHeight: { type: Boolean, attribute: 'auto-height' },
    announceLevel: { type: String, attribute: 'announce-level' },
    textAlternative: { type: String, attribute: 'text-alternative' },
    motion: { type: String },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    keyHelp: { type: Boolean, attribute: 'key-help' },
    tooltip: { type: String },
    showOnFocus: {
      attribute: 'show-on-focus',
      converter: (value: string | null) => value !== 'false',
    },
    itemPosition: { type: Number, attribute: 'item-position' },
    itemCount: { type: Number, attribute: 'item-count' },
    accessibleLabel: { type: String, attribute: 'aria-label' },
    labelledby: { type: String },
    locale: { type: String },
    formatLocale: { type: String, attribute: 'format-locale' },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    amount: { converter: (value: string | null) => parseNumber(value) },
    currency: { type: String },
    unit: { type: String },
    unitSystem: { type: String, attribute: 'unit-system' },
    date: { type: String },
    relativeDate: { type: Boolean, attribute: 'relative-date' },
    calendar: { type: String },
    timeZone: { type: String, attribute: 'time-zone' },
    bidi: { type: String },
    isolate: {
      converter: (value: string | null) => value !== 'false',
    },
    maxLabelLength: { type: Number, attribute: 'max-label-length' },
  };

  declare openOnFocus: boolean;

  declare openOnHash: boolean;

  declare closeOnOutside: boolean;

  /** Recalculate the endpoint if content changes during height animation. */
  declare autoHeight: boolean;

  /** `off | brief | verbose`: how much of each change is announced. */
  declare announceLevel: 'off' | 'brief' | 'verbose';

  /** Expose the text form of the panel: `none | visible | assistive`. */
  declare textAlternative: 'none' | 'visible' | 'assistive';

  /** `auto` follows the system preference; `reduce` and `full` override it. */
  declare motion: 'auto' | 'reduce' | 'full';

  /** Guarantee a 44px minimum trigger size. */
  declare touchTargets: boolean;

  /** Add the key map to the trigger description. */
  declare keyHelp: boolean;

  /** Details shown on hover and focus. */
  declare tooltip: string;

  /** Show the tooltip when the trigger gains keyboard focus. */
  declare showOnFocus: boolean;

  /** 1-based position in a set (0 = none); exposes aria-posinset on the host. */
  declare itemPosition: number;

  declare itemCount: number;

  /** Accessible name from the aria-label attribute. */
  declare accessibleLabel: string;

  /** Id of an element, in the same tree as the host, that names the trigger. */
  declare labelledby: string;

  /** Language and formats of this element; defaults to the page language. */
  declare locale: string;

  /** Locale of numbers and dates when it differs from the language. */
  declare formatLocale: string;

  /** Digits to display, such as `arab`; data stays a plain number. */
  declare numberingSystem: string;

  /** Number shown next to the label. */
  declare amount: number | undefined;

  declare currency: string;

  declare unit: string;

  /** Converts known units to `metric` or `imperial`. */
  declare unitSystem: string;

  /** Timestamp or ISO date shown next to the label. */
  declare date: string | number;

  declare relativeDate: boolean;

  declare calendar: string;

  declare timeZone: string;

  declare bidi: 'auto' | 'ltr' | 'rtl';

  declare isolate: boolean;

  declare maxLabelLength: number;

  constructor() {
    super();
    this.openOnFocus = false;
    this.openOnHash = false;
    this.closeOnOutside = false;
    this.autoHeight = true;
    this.announceLevel = 'brief';
    this.textAlternative = 'none';
    this.motion = 'auto';
    this.touchTargets = false;
    this.keyHelp = false;
    this.tooltip = '';
    this.showOnFocus = true;
    this.accessibleLabel = '';
    this.itemPosition = 0;
    this.itemCount = 0;
    this.labelledby = '';
    this.locale = '';
    this.formatLocale = '';
    this.numberingSystem = '';
    this.currency = '';
    this.unit = '';
    this.unitSystem = '';
    this.date = '';
    this.relativeDate = false;
    this.calendar = '';
    this.timeZone = '';
    this.bidi = 'auto';
    this.isolate = true;
    this.maxLabelLength = 0;
  }
}
