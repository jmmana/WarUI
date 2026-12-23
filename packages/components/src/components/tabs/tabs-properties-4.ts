import { type WarTabsBrand, type WarTabsAdapter } from './types.js';
import type { Message } from '@warlockcode/warui-core';
import { type PropertyDeclarations } from 'lit';
import { TabsProperties3 } from './tabs-properties-3.js';

/** Reactive properties group 4 of the tabs. */
export class TabsProperties4 extends TabsProperties3 {
  static override properties: PropertyDeclarations = {
    announceLevel: { type: String, attribute: 'announce-level' },
    textAlternative: { type: String, attribute: 'text-alternative' },
    motion: { type: String, reflect: true },
    touchTargets: {
      type: Boolean,
      reflect: true,
      attribute: 'touch-targets',
    },
    brand: { attribute: false },
    palette: { type: String },
    fontScale: { type: Number, attribute: 'font-scale' },
    messages: { attribute: false },
    locale: { type: String },
    numberFormat: { attribute: false },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    dateFormat: { attribute: false },
    calendar: { type: String },
    timeZone: { type: String, attribute: 'time-zone' },
    relativeDates: { type: Boolean, attribute: 'relative-dates' },
    unitSystem: { type: String, attribute: 'unit-system' },
    sortTabs: { type: Boolean, attribute: 'sort-tabs' },
    abbreviate: { type: Number },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { type: String, attribute: 'writing-mode' },
    adapter: { attribute: false },
    data: { attribute: false },
    maxRendered: { type: Number, attribute: 'max-rendered' },
    animateChanges: { type: Boolean, attribute: 'animate-changes' },
    renderBudget: { type: Number, attribute: 'render-budget' },
    loading: { type: Boolean },
    clock: { attribute: false },
    testIds: { type: Boolean, attribute: 'test-ids' },
  };

  /** How much is announced. */
  declare announceLevel: 'minimal' | 'verbose';

  /** Where the text version of the tabs is shown. */
  declare textAlternative: 'off' | 'hidden' | 'visible';

  /** Motion preference override. */
  declare motion: 'auto' | 'reduce' | 'full';

  /** Always use finger sized targets. */
  declare touchTargets: boolean;

  /** Brand values turned into theme tokens on the element. */
  declare brand: WarTabsBrand | undefined;

  /** Palette used by tab groups. */
  declare palette: 'blues' | 'orange-blue' | 'okabe-ito' | 'brand';

  /** Multiplier of the font size. */
  declare fontScale: number;

  /** Replacements of built-in texts, by key. */
  declare messages: Record<string, Message>;

  /** Locale of texts and formats; empty follows the page. */
  declare locale: string;

  /** Number format of counts and amounts. */
  declare numberFormat: Intl.NumberFormatOptions;

  /** Numbering system such as `arab` or `deva`. */
  declare numberingSystem: string;

  /** Format of item dates. */
  declare dateFormat: Intl.DateTimeFormatOptions;

  /** Calendar such as `islamic` or `buddhist`. */
  declare calendar: string;

  /** Time zone of item dates. */
  declare timeZone: string;

  /** Show item dates relative to now. */
  declare relativeDates: boolean;

  /** Adds an imperial conversion hint to metric amounts. */
  declare unitSystem: 'metric' | 'imperial';

  /** Order tabs by label with locale rules. */
  declare sortTabs: boolean;

  /** Longest label in characters; 0 keeps labels whole. */
  declare abbreviate: number;

  /** Lengthen and mark texts to find layout problems. */
  declare pseudoLocale: boolean;

  /** Writing mode of the labels. */
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

  /** Converts `data` into items. */
  declare adapter: WarTabsAdapter | undefined;

  /** Source data of `adapter`. */
  declare data: unknown;

  /** Most tabs in the DOM; 0 renders all. */
  declare maxRendered: number;

  /** Animate added tabs. */
  declare animateChanges: boolean;

  /** Milliseconds an update may take before it is reported. */
  declare renderBudget: number;

  /** The tab data is still loading. */
  declare loading: boolean;

  /** Time source for tests. */
  declare clock: (() => number) | undefined;

  /** Add `data-testid` hooks. */
  declare testIds: boolean;

  constructor() {
    super();
    this.announceLevel = 'minimal';
    this.textAlternative = 'off';
    this.motion = 'auto';
    this.touchTargets = false;
    this.palette = 'okabe-ito';
    this.fontScale = 1;
    this.messages = {};
    this.locale = '';
    this.numberFormat = {};
    this.numberingSystem = '';
    this.dateFormat = { dateStyle: 'medium' };
    this.calendar = '';
    this.timeZone = '';
    this.relativeDates = false;
    this.unitSystem = 'metric';
    this.sortTabs = false;
    this.abbreviate = 0;
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
    this.maxRendered = 0;
    this.animateChanges = false;
    this.renderBudget = 0;
    this.loading = false;
    this.testIds = false;
  }
}
