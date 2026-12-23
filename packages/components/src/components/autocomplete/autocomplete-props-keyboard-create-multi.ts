import type { DataAdapter } from '@warlockcode/warui-core/listbox/adapter';
import type { AdapterHooks } from '@warlockcode/warui-core/listbox/interceptors';
import type { MultiValueModel } from '@warlockcode/warui-core/listbox/multi-value-model';
import type { PropertyDeclarations } from 'lit';
import type { AutoCompleteCaseMode,AutoCompleteCompletion,AutoCompleteCompletionMatcher } from './autocomplete-completion.js';
import type { AutoCompleteCompare } from './autocomplete-entry.js';
import type { AutoCompleteKeyAction } from './autocomplete-keys.js';
import { AutocompletePropsValidationPagingPlacement } from './autocomplete-props-validation-paging-placement.js';

export class AutocompletePropsKeyboardCreateMulti extends AutocompletePropsValidationPagingPlacement {
  static override properties: PropertyDeclarations = {
    adapter: { attribute: false },
    keyBindings: { attribute: false },
    beforeKeyAction: { attribute: false },
    autofill: { reflect: true },
    autofillCase: { attribute: 'autofill-case' },
    autofillOnPaste: { type: Boolean, attribute: 'autofill-on-paste' },
    completionMatcher: { attribute: false },
    ghostAcceptKeys: { attribute: false },
    preset: {},
    freeSolo: { type: Boolean, attribute: 'free-solo' },
    normalizeEntry: { attribute: false },
    trimEntries: { type: Boolean, attribute: 'trim-entries' },
    entryCase: { attribute: 'entry-case' },
    validateEntry: { attribute: false },
    duplicatePolicy: { attribute: 'duplicate-policy' },
    duplicateCompare: { attribute: false },
    matchExistingOnCreate: {
      type: Boolean,
      attribute: 'match-existing-on-create',
    },
    maxCreated: { type: Number, attribute: 'max-created' },
    maxEntryLength: { type: Number, attribute: 'max-entry-length' },
    creatable: { type: Boolean },
    createOptionLabel: { attribute: false },
    createPosition: { attribute: 'create-position' },
    onCreate: { attribute: false },
    invalidBehavior: { attribute: 'invalid-behavior' },
    tokenSeparatorPattern: { attribute: false },
    tokenizeOnPaste: { type: Boolean, attribute: 'tokenize-on-paste' },
    quoteChar: { attribute: 'quote-char' },
    maxPasteEntries: { type: Number, attribute: 'max-paste-entries' },
    commitOn: { attribute: false },
    selection: { attribute: false },
    hideSelected: { type: Boolean, attribute: 'hide-selected' },
    toggleOnReselect: { type: Boolean, attribute: 'toggle-on-reselect' },
    maxSelected: { type: Number, attribute: 'max-selected' },
    minSelected: { type: Number, attribute: 'min-selected' },
    maxVisibleTags: { type: Number, attribute: 'max-visible-tags' },
    closeOnPick: { type: Boolean, attribute: 'close-on-pick' },
    clearQueryOnSelect: { type: Boolean, attribute: 'clear-query-on-select' },
    tokenSeparators: { attribute: false },
    pasteSplit: { type: Boolean, attribute: 'paste-split' },
    backspaceMode: { attribute: 'backspace-mode' },
    reorderable: { type: Boolean },
    lockedField: { attribute: 'locked-field' },
    lockedTags: { attribute: false },
    showSelectAll: { type: Boolean, attribute: 'show-select-all' },
    selectAllText: { attribute: 'select-all-text' },
    deselectAllText: { attribute: 'deselect-all-text' },
    tagTemplate: { attribute: false },
    tagClass: { attribute: false },
    beforeTagAdd: { attribute: false },
    beforeTagRemove: { attribute: false },
    removeLabel: { attribute: 'remove-label' },
    overflowLabel: { attribute: false },
    serializeMode: { attribute: 'serialize-mode' },
    hooks: { attribute: false },
    extraParams: { attribute: false },
  };

  /** Overrides of the key map, e.g. `{ next: ['Ctrl+n'] }`. */
  declare keyBindings:
    Partial<Record<AutoCompleteKeyAction, readonly string[]>> | undefined;

  /** Called with the resolved action before it runs; return `false` to veto. */
  declare beforeKeyAction:
    | ((detail: {
        action: AutoCompleteKeyAction;
        key: string;
      }) => boolean | void)
    | undefined;

  /** `inline` completes in the input (suffix selected); `ghost` shows a dimmed hint. */
  declare autofill: 'none' | 'inline' | 'ghost';

  declare autofillCase: AutoCompleteCaseMode;

  declare autofillOnPaste: boolean;

  declare completionMatcher: AutoCompleteCompletionMatcher | undefined;

  /** Keys that accept a ghost hint at the end of the text. */
  declare ghostAcceptKeys: readonly string[];

  /** Named option bundle: `search`, `form-field` or `command`. */
  declare preset: 'search' | 'form-field' | 'command' | undefined;

  private pendingCompletion: AutoCompleteCompletion | undefined;

  private lastInputType = '';

  /** Any typed text can become the value (same as `allow-custom`). */
  declare freeSolo: boolean;

  declare normalizeEntry: ((text: string) => string) | undefined;

  declare trimEntries: boolean;

  declare entryCase: 'none' | 'lower' | 'upper';

  /** Returns `true`, or a message / `false` to reject; may be async. */
  declare validateEntry:
    | ((text: string) => boolean | string | Promise<boolean | string>)
    | undefined;

  declare duplicatePolicy: 'reject' | 'allow' | 'highlight';

  declare duplicateCompare: AutoCompleteCompare;

  declare matchExistingOnCreate: boolean;

  declare maxCreated: number | undefined;

  declare maxEntryLength: number | undefined;

  /** Show a "Create ..." row when the text matches no option. */
  declare creatable: boolean;

  declare createOptionLabel: ((text: string) => string) | undefined;

  declare createPosition: 'top' | 'bottom';

  /** Called for a created entry; a promise makes the tag pending until it settles. */
  declare onCreate: ((text: string) => unknown) | undefined;

  declare invalidBehavior: 'reject' | 'keep';

  declare tokenSeparatorPattern: RegExp | undefined;

  declare tokenizeOnPaste: boolean;

  declare quoteChar: string;

  declare maxPasteEntries: number | undefined;

  declare commitOn: readonly ('enter' | 'tab' | 'blur')[] | undefined;

  private readonly createdValues = new Set<unknown>();

  private readonly pendingTags = new Set<unknown>();

  private readonly invalidTags = new Map<unknown, string>();

  declare selection: readonly unknown[];

  declare hideSelected: boolean;

  declare toggleOnReselect: boolean;

  declare maxSelected: number | undefined;

  declare minSelected: number | undefined;

  /** Chips shown before the "+N" summary. */
  declare maxVisibleTags: number | undefined;

  /** Close the list after each pick (default: stay open in multiple mode). */
  declare closeOnPick: boolean;

  declare clearQueryOnSelect: boolean;

  /** Typed characters that turn the text into a tag (needs `allow-custom`). */
  declare tokenSeparators: readonly string[];

  declare pasteSplit: boolean;

  declare backspaceMode: 'remove' | 'two-step' | 'recall' | 'off';

  declare reorderable: boolean;

  declare lockedField: string | undefined;

  declare lockedTags: readonly unknown[];

  declare showSelectAll: boolean;

  declare selectAllText: string;

  declare deselectAllText: string;

  declare tagTemplate:
    | ((ctx: {
        value: unknown;
        label: string;
        item: unknown;
        locked: boolean;
      }) => unknown)
    | undefined;

  declare tagClass: ((value: unknown) => string) | undefined;

  declare beforeTagAdd: ((value: unknown) => unknown) | undefined;

  declare beforeTagRemove: ((value: unknown) => unknown) | undefined;

  declare removeLabel: string;

  declare overflowLabel: ((hidden: number) => string) | undefined;

  declare serializeMode: 'multiple' | 'delimited' | 'json';

  private multiState: MultiValueModel<unknown> | undefined;

  private readonly tagLabels = new Map<unknown, string>();

  private activeTag = -1;

  private pendingRemoval = -1;

  /** A data adapter (REST, OData, GraphQL or custom); used when there is no `dataSource`. */
  declare adapter: DataAdapter<unknown> | undefined;

  /** Request/response hooks wrapped around `adapter`. */
  declare hooks: AdapterHooks<unknown> | undefined;

  /** Extra request parameters sent by the adapter (and part of the cache key). */
  declare extraParams: Readonly<Record<string, unknown>> | undefined;

  constructor() {
    super();
    this.autofill = 'none';
    this.autofillCase = 'preserve-typed';
    this.autofillOnPaste = false;
    this.ghostAcceptKeys = ['ArrowRight', 'End'];
    this.freeSolo = false;
    this.trimEntries = true;
    this.entryCase = 'none';
    this.duplicatePolicy = 'reject';
    this.duplicateCompare = 'case-insensitive';
    this.matchExistingOnCreate = true;
    this.createPosition = 'bottom';
    this.invalidBehavior = 'reject';
    this.tokenizeOnPaste = true;
    this.quoteChar = '"';
    this.selection = [];
    this.hideSelected = false;
    this.toggleOnReselect = true;
    this.closeOnPick = false;
    this.clearQueryOnSelect = true;
    this.tokenSeparators = [','];
    this.pasteSplit = true;
    this.backspaceMode = 'remove';
    this.reorderable = false;
    this.lockedTags = [];
    this.showSelectAll = false;
    this.selectAllText = 'Select all';
    this.deselectAllText = 'Deselect all';
    this.removeLabel = 'Remove';
    this.serializeMode = 'multiple';
  }
}
