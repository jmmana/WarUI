import type { HistoryStore } from '@warlockcode/warui-core/listbox/history-store';
import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import type { Section,SectionComposer,SectionProvider } from '@warlockcode/warui-core/listbox/suggestion-sections';
import type { PropertyDeclarations } from 'lit';
import { AutoCompleteBus,type AutoCompletePlugin,type AutoCompleteQueryMiddleware,type AutoCompleteResultsMiddleware,type AutoCompleteSelectionMiddleware } from './autocomplete-extend.js';
import { AutocompletePropsOptionsCacheGroups } from './autocomplete-props-options-cache-groups.js';
import { type AutoCompletePasteOptions } from './autocomplete-security.js';
import type { WarAutocompleteHistoryConfig } from './autocomplete-types.js';

export class AutocompletePropsFieldAdornments extends AutocompletePropsOptionsCacheGroups {
  static override properties: PropertyDeclarations = {
    multiple: { type: Boolean },
    testId: { attribute: 'test-id' },
    testMode: { type: Boolean, attribute: 'test-mode' },
    sanitizePaste: { attribute: false },
    maxQueryLength: { type: Number, attribute: 'max-query-length' },
    sensitive: { type: Boolean, reflect: true },
    piiFilter: { type: Boolean, attribute: 'pii-filter' },
    queryMiddleware: { attribute: false },
    resultsMiddleware: { attribute: false },
    selectionMiddleware: { attribute: false },
    plugins: { attribute: false },
    recentSearches: { attribute: false },
    emptyQuery: { attribute: false },
    suggestionContext: { attribute: 'suggestion-context' },
    suggestionProviders: { attribute: false },
    keyboardMode: { attribute: 'keyboard-mode' },
    enterAction: { attribute: 'enter-action' },
    nativeAutocomplete: { attribute: 'native-autocomplete' },
    autoCapitalize: { attribute: 'auto-capitalize' },
    autoCorrect: { attribute: 'auto-correct' },
    spellCheck: { type: Boolean, attribute: 'spell-check' },
    minTouchTarget: { type: Number, attribute: 'min-touch-target' },
    tapMoveTolerance: { type: Number, attribute: 'tap-move-tolerance' },
    collate: { type: Boolean },
    collatorOptions: { attribute: false },
    displayNamesType: { attribute: 'display-names-type' },
    fieldDensity: { attribute: 'field-density', reflect: true },
    classNames: { attribute: false },
    getOptionClass: { attribute: false },
    fieldVariant: { attribute: 'field-variant', reflect: true },
    fieldSize: { attribute: 'field-size', reflect: true },
    labelPosition: { attribute: 'label-position', reflect: true },
    prefixText: { attribute: 'prefix-text' },
    suffixText: { attribute: 'suffix-text' },
    showToggle: { type: Boolean, attribute: 'show-toggle' },
    toggleButtonLabel: { attribute: 'toggle-button-label' },
    clearVisibility: { attribute: 'clear-visibility', reflect: true },
    fieldStatus: { attribute: 'field-status', reflect: true },
    helperText: { attribute: 'helper-text' },
    showSpinner: { type: Boolean, attribute: 'show-spinner' },
    spinnerMinMs: { type: Number, attribute: 'spinner-min-ms' },
    adornmentOrder: { attribute: false },
    stateKey: { attribute: 'state-key' },
    expandOnMatch: { type: Boolean, attribute: 'expand-on-match' },
    groupLimit: { type: Number, attribute: 'group-limit' },
    showGroupCount: { type: Boolean, attribute: 'show-group-count' },
    showMoreText: { attribute: 'show-more-text' },
  };

  declare stateKey: string;

  declare expandOnMatch: boolean;

  /** Options per group before a "Show more" row. */
  declare groupLimit: number | undefined;

  declare showGroupCount: boolean;

  declare showMoreText: string;

  /** Several values at once, shown as chips. Read them with `values`. */
  declare multiple: boolean;

  /** Stable `data-testid` of the root; parts get `<id>-input`, `-listbox`, `-clear`, `-toggle`, `-status`. */
  declare testId: string | undefined;

  /** Deterministic mode: no animations, debounce 0. */
  declare testMode: boolean;

  /** Paste pipeline options: `maxLength`, `overflow`, `steps`, `normalize`. */
  declare sanitizePaste: AutoCompletePasteOptions | undefined;

  declare maxQueryLength: number | undefined;

  /** Strictest privacy profile: no history, no cache, browser autofill and spellcheck off. */
  declare sensitive: boolean;

  /** Keep emails, phone numbers, card numbers and IBANs out of the history. */
  declare piiFilter: boolean;

  /** Runs before each search; return `null` to skip it. */
  declare queryMiddleware: readonly AutoCompleteQueryMiddleware[] | undefined;

  /** Runs on the matched options before they render. */
  declare resultsMiddleware:
    readonly AutoCompleteResultsMiddleware<OptionItem<unknown>>[] | undefined;

  /** Intercepts a pick: map the value or reject with `{ reject: message }`; may be async. */
  declare selectionMiddleware:
    readonly AutoCompleteSelectionMiddleware<unknown>[] | undefined;

  declare plugins: readonly AutoCompletePlugin[] | undefined;

  private readonly bus = new AutoCompleteBus();

  private installedPlugins: readonly AutoCompletePlugin[] = [];

  private lastHighlight = '';

  /** Recent searches: `{ maxItems, ttlMs, namespace, storage, recordOn, isSensitive, private, label, limit, showWhileTyping }`. */
  declare recentSearches:
    | (WarAutocompleteHistoryConfig & {
        label?: string;
        limit?: number;
        showWhileTyping?: boolean;
        syncTabs?: boolean;
      })
    | undefined;

  /** Static `pinned` / `popular` items shown on an empty query, and the section order. */
  declare emptyQuery:
    | {
        pinned?: readonly string[];
        pinnedLabel?: string;
        popular?: readonly string[] | (() => readonly string[]);
        popularLabel?: string;
        popularLimit?: number;
        dedupeAcross?: boolean;
        order?: readonly string[];
        maxTotal?: number;
      }
    | undefined;

  /** Active context key; providers with `contexts` only run for it. */
  declare suggestionContext: string | undefined;

  declare suggestionProviders: readonly SectionProvider[] | undefined;

  private history: HistoryStore | undefined;

  private composer: SectionComposer | undefined;

  private sectionRows: readonly Section[] = [];

  /** Native `inputmode` (virtual keyboard type): `text`, `numeric`, `email`, `search`... */
  declare keyboardMode: string | undefined;

  /** Native `enterkeyhint`; defaults to `search` for async sources. */
  declare enterAction: string | undefined;

  /** Native `autocomplete` token of the input; default `off`. */
  declare nativeAutocomplete: string;

  declare autoCapitalize: string | undefined;

  declare autoCorrect: 'on' | 'off' | undefined;

  declare spellCheck: boolean;

  /** Minimum height in pixels of options and buttons (touch targets). */
  declare minTouchTarget: number | undefined;

  /** Pixels a finger may move on an option and still count as a tap. */
  declare tapMoveTolerance: number;

  private tapStart: { x: number; y: number } | undefined;

  /** Sort the suggestions with `Intl.Collator` of the active `locale`. */
  declare collate: boolean;

  declare collatorOptions: Intl.CollatorOptions | undefined;

  /** Group headers are codes: show their `Intl.DisplayNames` of this type. */
  declare displayNamesType:
    'region' | 'language' | 'currency' | 'script' | undefined;

  private appliedLocale: string | undefined;

  /** `compact`, `comfortable` or `spacious`: scales height, padding and gaps together. */
  declare fieldDensity: 'compact' | 'comfortable' | 'spacious';

  /** Extra class names per part: `root`, `input`, `listbox`, `option`, `clear`, `toggle`. */
  declare classNames:
    | Partial<
        Record<
          'root' | 'input' | 'listbox' | 'option' | 'clear' | 'toggle',
          string
        >
      >
    | undefined;

  declare getOptionClass:
    | ((
        option: unknown,
        state: { active: boolean; selected: boolean; disabled: boolean },
      ) => string)
    | undefined;

  private themeTokens: Record<string, string> = {};

  /** Field look: `outlined` (default), `filled`, `underlined` or `search`. */
  declare fieldVariant: 'outlined' | 'filled' | 'underlined' | 'search';

  declare fieldSize: 'sm' | 'md' | 'lg';

  /** `top` (static label above), `floating` (inside, floats up) or `none`. */
  declare labelPosition: 'top' | 'floating' | 'none';

  declare prefixText: string;

  declare suffixText: string;

  /** A chevron button that opens/closes the list. */
  declare showToggle: boolean;

  declare toggleButtonLabel: string;

  declare clearVisibility: 'always' | 'hover' | 'focus' | 'never';

  declare fieldStatus: 'none' | 'error' | 'warning' | 'success';

  declare helperText: string;

  /** Show a spinner while the source loads. */
  declare showSpinner: boolean;

  /** Keep the spinner at least this long once shown (no flicker). */
  declare spinnerMinMs: number;

  /** Order of the end-side items. */
  declare adornmentOrder: readonly (
    'suffix' | 'spinner' | 'clear' | 'toggle'
  )[];

  constructor() {
    super();
    this.stateKey = 'war-autocomplete-groups';
    this.expandOnMatch = true;
    this.showGroupCount = false;
    this.showMoreText = 'Show more';
    this.multiple = false;
    this.testMode = false;
    this.nativeAutocomplete = 'off';
    this.spellCheck = false;
    this.tapMoveTolerance = 10;
    this.collate = false;
    this.fieldDensity = 'comfortable';
    this.fieldVariant = 'outlined';
    this.fieldSize = 'md';
    this.labelPosition = 'none';
    this.prefixText = '';
    this.suffixText = '';
    this.showToggle = false;
    this.toggleButtonLabel = 'Toggle suggestions';
    this.clearVisibility = 'always';
    this.fieldStatus = 'none';
    this.helperText = '';
    this.showSpinner = true;
    this.spinnerMinMs = 0;
    this.adornmentOrder = ['suffix', 'spinner', 'clear', 'toggle'];
  }
}
