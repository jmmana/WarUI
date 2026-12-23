import { type PropertyDeclarations } from 'lit';
import { SwitchProperties3 } from './switch-properties-3.js';

/** Reactive properties group 4 of the switch. */
export class SwitchProperties4 extends SwitchProperties3 {
  static override properties: PropertyDeclarations = {
    clock: { attribute: false },
    errorState: { state: true },
    adapter: {},
    customAdapter: { attribute: false },
    messages: { attribute: false },
    numberFormat: { attribute: false },
    count: { type: Number },
    countForms: { attribute: false },
    dateFormat: { attribute: false },
    calendar: {},
    numberingSystem: { attribute: 'numbering-system' },
    bidi: { reflect: true },
    amount: { type: Number },
    currency: {},
    unit: {},
    collator: { attribute: false },
    abbreviate: { type: Boolean },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode' },
    lineHeight: { type: Number, attribute: 'line-height' },
    theme: { reflect: true },
    brand: {},
    palette: {},
    fontScale: { type: Number, attribute: 'font-scale' },
    tokens: { attribute: false },
    announceLevel: { attribute: 'announce-level' },
    textAlternative: { type: Boolean, attribute: 'text-alternative' },
    showOnFocus: { type: Boolean, attribute: 'show-on-focus' },
    motion: { reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    tooltipOpen: { state: true },
  };

  /** Replaces the system time, for deterministic tests. */
  declare clock: (() => number) | undefined;

  declare protected errorState: string;

  declare adapter: 'boolean' | 'number' | 'yesno' | 'onoff';

  /** A custom adapter; wins over `adapter`. */
  declare customAdapter:
    | {
        toModel(data: unknown): boolean;
        fromModel(checked: boolean): unknown;
      }
    | undefined;

  /** Per-instance message overrides; missing keys use the catalog. */
  declare messages: { [key: string]: string } | undefined;

  declare numberFormat: Intl.NumberFormatOptions | undefined;

  declare count: number | undefined;

  /** Plural templates of `count`; `#` is the number. */
  declare countForms: { [category: string]: string } | undefined;

  declare dateFormat: Intl.DateTimeFormatOptions | undefined;

  declare calendar: string;

  declare numberingSystem: string;

  declare bidi: 'auto' | 'ltr' | 'rtl';

  declare amount: number | undefined;

  declare currency: string;

  declare unit: string;

  declare collator: Intl.CollatorOptions | undefined;

  declare abbreviate: boolean;

  declare pseudoLocale: boolean;

  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

  declare lineHeight: number;

  declare theme: '' | 'light' | 'dark' | 'auto' | 'high-contrast';

  declare brand: string;

  declare palette: string;

  declare fontScale: number;

  declare tokens: { [name: string]: string } | undefined;

  declare announceLevel: 'off' | 'state' | 'verbose';

  declare textAlternative: boolean;

  declare showOnFocus: boolean;

  declare motion: 'auto' | 'reduce' | 'full';

  declare touchTargets: boolean;

  declare protected tooltipOpen: boolean;

  constructor() {
    super();
    this.clock = undefined;
    this.errorState = '';
    this.adapter = 'boolean';
    this.customAdapter = undefined;
    this.messages = undefined;
    this.numberFormat = undefined;
    this.count = undefined;
    this.countForms = undefined;
    this.dateFormat = undefined;
    this.calendar = '';
    this.numberingSystem = '';
    this.bidi = 'auto';
    this.amount = undefined;
    this.currency = '';
    this.unit = '';
    this.collator = undefined;
    this.abbreviate = false;
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
    this.lineHeight = 0;
    this.theme = '';
    this.brand = '';
    this.palette = '';
    this.fontScale = 1;
    this.tokens = undefined;
    this.announceLevel = 'state';
    this.textAlternative = false;
    this.showOnFocus = false;
    this.motion = 'auto';
    this.touchTargets = false;
    this.tooltipOpen = false;
  }
}
