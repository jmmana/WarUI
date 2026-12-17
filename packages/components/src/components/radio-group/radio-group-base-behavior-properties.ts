import { RadioGroupBaseOptionsProperties } from './radio-group-base-options-properties.js';
import { pseudo, type WarRadioGroupMessages } from './logic.js';
import type { WarRadioGroupOption } from './types.js';
import { text, items, visible } from './radio-group-items.js';
import { history } from './radio-group-state.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de teclados, atajos, persistencia, enlaces, carga remota y analítica de `WarRadioGroup`. */
export class RadioGroupBaseBehaviorProperties extends RadioGroupBaseOptionsProperties {
  static override properties: PropertyDeclarations = {
    exclusive: { type: String },
    persistKey: { type: String, attribute: 'persist-key' },
    sensitive: { type: Boolean },
    saveChoice: { attribute: false },
    busy: { type: Boolean, reflect: true },
    submitValue: { attribute: false },
    loadItems: { attribute: false },
    cacheKey: { type: String, attribute: 'cache-key' },
    loading: { type: Boolean, reflect: true },
    errorState: { type: String, attribute: 'error-state' },
    searchable: { type: Boolean },
    filter: { type: String },
    sortBy: { type: String, attribute: 'sort-by' },
    comparer: { attribute: false },
    virtual: { type: Boolean },
    itemHeight: { type: Number, attribute: 'item-height' },
    maxItems: { type: Number, attribute: 'max-items' },
    presets: { attribute: false },
    summary: { type: Boolean },
    summaryTemplate: { attribute: false },
    historyLimit: { type: Number, attribute: 'history-limit' },
    announce: { type: String },
    textAlternative: { type: String, attribute: 'text-alternative' },
    motion: { type: String, reflect: true },
    theme: { type: String, reflect: true },
    palette: { attribute: 'palette', reflect: true },
    fontScale: { type: Number, attribute: 'font-scale' },
    messages: { attribute: false },
    locale: { type: String },
    currency: { type: String },
    unit: { type: String },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { type: String, reflect: true, attribute: 'writing-mode' },
    testId: { type: String, attribute: 'test-id' },
    clock: { attribute: false },
    debug: { type: Boolean },
    query: { state: true },
    pending: { state: true },
    tip: { state: true },
    announcement: { state: true },
    collapsed: { state: true },
    scrollStart: { state: true },
    asyncError: { state: true },
    panel: { state: true },
  };

  /** Id of a group that must not hold the same value. */
  declare exclusive: string;

  declare persistKey: string;

  /** Never stored, even with `persistKey`. */
  declare sensitive: boolean;

  declare saveChoice: ((value: string) => Promise<void>) | undefined;

  declare busy: boolean;

  declare submitValue: ((value: string) => string) | undefined;

  declare loadItems:
    | ((signal: AbortSignal) => Promise<readonly WarRadioGroupOption[]>)
    | undefined;

  declare cacheKey: string;

  declare loading: boolean;

  declare errorState: string;

  declare searchable: boolean;

  declare filter: string;

  declare sortBy: 'none' | 'label' | 'value' | 'price';

  declare comparer:
    ((a: WarRadioGroupOption, b: WarRadioGroupOption) => number) | undefined;

  declare virtual: boolean;

  declare itemHeight: number;

  /** Caps rendered options; the rest is announced as hidden. */
  declare maxItems: number;

  declare presets: Readonly<Record<string, string>> | undefined;

  declare summary: boolean;

  declare summaryTemplate:
    ((option: WarRadioGroupOption | undefined) => unknown) | undefined;

  declare historyLimit: number;

  declare announce: 'off' | 'polite' | 'verbose';

  declare textAlternative: 'none' | 'hidden' | 'visible';

  declare motion: 'auto' | 'reduce' | 'full';

  declare theme: '' | 'high-contrast';

  declare palette: '' | 'semantic' | 'safe';

  declare fontScale: number;

  declare messages: WarRadioGroupMessages | undefined;

  declare locale: string;

  declare currency: string;

  declare unit: string;

  declare numberFormat: Intl.NumberFormatOptions | undefined;

  declare dateFormat: Intl.DateTimeFormatOptions | undefined;

  declare numberingSystem: string;

  declare pseudoLocale: boolean;

  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

  /** Prefix of the `data-testid` attributes; empty removes them. */
  declare testId: string;

  /** Time source in milliseconds, replaceable in tests. */
  declare clock: () => number;

  declare debug: boolean;

  declare private query: string;

  declare private pending: string | undefined;

  declare private tip: string;

  declare private announcement: string;

  declare private collapsed: ReadonlySet<string>;

  declare private scrollStart: number;

  declare private asyncError: string;

  declare private panel: string;
}
