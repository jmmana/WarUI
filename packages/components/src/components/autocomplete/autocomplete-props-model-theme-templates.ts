import type { LruCacheOptions } from '@warlockcode/warui-core/listbox/result-cache';
import type { PropertyDeclarations } from 'lit';
import { AutocompletePropsKeyboardCreateMulti } from './autocomplete-props-keyboard-create-multi.js';
import type { AutoCompleteAdornmentContext } from './autocomplete-types.js';
import { type AutoCompleteStandardSchema,type AutoCompleteValidationError } from './autocomplete-validation.js';

export class AutocompletePropsModelThemeTemplates extends AutocompletePropsKeyboardCreateMulti {
  static override properties: PropertyDeclarations = {
    cache: { attribute: false },
    cacheKey: { attribute: false },
    streamMode: { attribute: 'stream-mode' },
    staleWhileRevalidate: {
      type: Boolean,
      attribute: 'stale-while-revalidate',
    },
    defaultInputValue: { attribute: 'default-input-value' },
    compareWith: { attribute: false },
    beforeValueChange: { attribute: false },
    parseInput: { attribute: false },
    deserializeValue: { attribute: false },
    vetoTimeoutMs: { type: Number, attribute: 'veto-timeout-ms' },
    dataSource: { attribute: false },
    debounce: { type: Number },
    highlight: { type: Boolean },
    sectionTemplates: { attribute: false },
    sectionHeaderTemplate: { attribute: false },
    groupsResponseMapper: { attribute: false },
    isOptionDisabled: { attribute: false },
    arrowKeysNavigateGridWhenClosed: {
      type: Boolean,
      attribute: 'arrow-keys-navigate-grid-when-closed',
    },
    theme: { reflect: true },
    styles: { attribute: false },
    unstyled: { type: Boolean, reflect: true },
    reduceMotion: { attribute: 'reduce-motion', reflect: true },
    searchAliasesField: { attribute: 'search-aliases-field' },
    normalizeDigits: { type: Boolean, attribute: 'normalize-digits' },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    groupTotals: { attribute: false },
    maxLoadedItems: { type: Number, attribute: 'max-loaded-items' },
    schema: { attribute: false },
    schemaIssueMapper: { attribute: false },
    resolveValue: { attribute: false },
    unresolvedPolicy: { attribute: 'unresolved-policy' },
    prefixTemplate: { attribute: false },
    suffixTemplate: { attribute: false },
    clearTemplate: { attribute: false },
    toggleTemplate: { attribute: false },
    prefixInteractive: { type: Boolean, attribute: 'prefix-interactive' },
    clearButtonLabel: { attribute: 'clear-button-label' },
    mirrorIcons: { type: Boolean, attribute: 'mirror-icons' },
    fullWidth: { type: Boolean, attribute: 'full-width', reflect: true },
  };

  /** Caches query results (`true` or LRU options with `ttlMs`, `maxEntries`). */
  declare cache: boolean | LruCacheOptions | undefined;

  declare cacheKey:
    | ((
        query: string,
        context: import('@warlockcode/warui-core').FetchContext,
      ) => string)
    | undefined;

  /** For streaming sources: `append` keeps earlier batches, `replace` swaps them. */
  declare streamMode: 'append' | 'replace' | undefined;

  declare staleWhileRevalidate: boolean;

  declare defaultInputValue: string | undefined;

  /** `compareWith(option, value)` decides whether an option equals the committed value. */
  declare compareWith:
    ((option: unknown, value: unknown) => boolean) | undefined;

  /** Called before a user commit; `preventDefault()` or `false` vetoes (a promise may decide later). */
  declare beforeValueChange:
    | ((
        change: import('@warlockcode/warui-core').BeforeValueChange<unknown>,
      ) => unknown)
    | undefined;

  /** Parses typed free text into the committed value; `null` or a throw rejects it. */
  declare parseInput: ((text: string) => unknown) | undefined;

  /** Rebuilds the committed value from its serialized form (form state restore). */
  declare deserializeValue: ((serialized: string) => unknown) | undefined;

  declare vetoTimeoutMs: number | undefined;

  /** The value the field had when it was first connected; a form reset returns to it. */
  private initialValue: string | undefined;

  private isBaselined = false;

  /** Function that loads options for the typed text. When set, `options` is ignored. */
  declare dataSource:
    import('@warlockcode/warui-core').DataSourceFn<unknown> | undefined;

  declare debounce: number;

  /** Wrap the matched part of each label in a `mark` element. */
  declare highlight: boolean;

  /** Custom content per section id (`recent`, `pinned`, `popular`, or your provider id). */
  declare sectionTemplates:
    | Readonly<
        Record<string, (item: { text: string; section: string }) => unknown>
      >
    | undefined;

  declare sectionHeaderTemplate:
    | ((section: { id: string; label: string; count: number }) => unknown)
    | undefined;

  /** Turns each page of a grouped server response (`{ key, items }[]`) into flat items; set `groupBy` to the group field. */
  declare groupsResponseMapper:
    ((groups: readonly unknown[]) => readonly unknown[]) | undefined;

  /** Disables an option for the current context (for example by row); pair with `disabled-reason-field`. */
  declare isOptionDisabled: ((item: unknown) => boolean) | undefined;

  /** When the list is closed, ArrowUp/ArrowDown are left to the host (a grid) instead of opening it. */
  declare arrowKeysNavigateGridWhenClosed: boolean;

  private lastCommitted = '';

  private undoStack: string[] = [];

  private redoStack: string[] = [];

  private isReplaying = false;

  /** `high-contrast` and `high-contrast-dark` use thick borders and no soft shadows. */
  declare theme:
    'light' | 'dark' | 'high-contrast' | 'high-contrast-dark' | undefined;

  /** Inline styles per part, as `{ listbox: { maxHeight: '12rem' } }`. */
  declare styles:
    Readonly<Record<string, Readonly<Record<string, string>>>> | undefined;

  /** Drop the built-in look and keep the structure. */
  declare unstyled: boolean;

  /** `always` turns animation off, `never` ignores the user's setting, `auto` follows it. */
  declare reduceMotion: 'auto' | 'always' | 'never';

  /** Option field holding alternate spellings or scripts that also match the typed text. */
  declare searchAliasesField: string | undefined;

  /** Read Arabic-Indic, Persian and fullwidth digits in the typed text as 0-9. */
  declare normalizeDigits: boolean;

  /** Show every option label pseudo-localized (accents and padding) to find untranslated text. */
  declare pseudoLocale: boolean;

  /** Server-side item count per group key; headers then show `loaded of total`. */
  declare groupTotals: Readonly<Record<string, number>> | undefined;

  /** Cap on loaded async items: the oldest are dropped from the list and `page-evicted` fires. */
  declare maxLoadedItems: number | undefined;

  private evictedTotal = 0;

  private eventSeq = 0;

  private readonly eventLog: {
    name: string;
    sequence: number;
    timestamp: number;
    detail?: unknown;
  }[] = [];

  private isConsentGranted = true;

  private storageSync: ((e: StorageEvent) => void) | undefined;

  private evictSrc: readonly unknown[] | undefined;

  private evictSlice: readonly unknown[] | undefined;

  /** A Standard Schema validated against the value (or the values in multiple mode). */
  declare schema: AutoCompleteStandardSchema | undefined;

  declare schemaIssueMapper:
    | ((issue: {
        message: string;
        path?: readonly unknown[];
      }) => AutoCompleteValidationError | string)
    | undefined;

  /** Looks up the item for a preset value that is not in the loaded options; the field is `hydrating` meanwhile. */
  declare resolveValue: ((value: string) => Promise<unknown>) | undefined;

  /** When the resolver finds nothing: `keep` the value (default) or `clear` it. */
  declare unresolvedPolicy: 'keep' | 'clear';

  hydrating = false;

  private hydratedFor = '';

  /** Custom content for the adornments; each gets `{ open, loading, value, disabled }`. */
  declare prefixTemplate:
    ((ctx: AutoCompleteAdornmentContext) => unknown) | undefined;

  declare suffixTemplate:
    ((ctx: AutoCompleteAdornmentContext) => unknown) | undefined;

  declare clearTemplate:
    ((ctx: AutoCompleteAdornmentContext) => unknown) | undefined;

  declare toggleTemplate:
    ((ctx: AutoCompleteAdornmentContext) => unknown) | undefined;

  /** Make the prefix a button that fires `prefix-action` (for a scope selector). */
  declare prefixInteractive: boolean;

  /** Accessible name of the clear button. Default `Clear`. */
  declare clearButtonLabel: string;

  /** Flip the arrow and clear icons in right-to-left layouts. */
  declare mirrorIcons: boolean;

  /** Stretch the field to the width of its container. */
  declare fullWidth: boolean;

  constructor() {
    super();
    this.dataSource = undefined;
    this.debounce = 250;
    this.highlight = false;
    this.sectionTemplates = undefined;
    this.sectionHeaderTemplate = undefined;
    this.groupsResponseMapper = undefined;
    this.isOptionDisabled = undefined;
    this.arrowKeysNavigateGridWhenClosed = false;
    this.theme = undefined;
    this.styles = undefined;
    this.unstyled = false;
    this.reduceMotion = 'auto';
    this.searchAliasesField = undefined;
    this.normalizeDigits = false;
    this.pseudoLocale = false;
    this.groupTotals = undefined;
    this.maxLoadedItems = undefined;
    this.schema = undefined;
    this.schemaIssueMapper = undefined;
    this.resolveValue = undefined;
    this.unresolvedPolicy = 'keep';
    this.prefixTemplate = undefined;
    this.suffixTemplate = undefined;
    this.clearTemplate = undefined;
    this.toggleTemplate = undefined;
    this.prefixInteractive = false;
    this.clearButtonLabel = 'Clear';
    this.mirrorIcons = true;
    this.fullWidth = false;
  }
}
