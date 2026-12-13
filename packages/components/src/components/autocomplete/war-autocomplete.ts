import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import {
  ActiveTracker,
  type AdapterHooks,
  type DataAdapter,
  type LruCacheOptions,
  type HistoryStore,
  type SectionComposer,
  type HistoryConfig,
  type Section,
  type SectionItem,
  type SectionProvider,
  type AsyncMessages,
  type Page,
  OptionModel,
  SearchEngine,
  type AsyncSource,
  type GroupModel,
  type VirtualAxis,
  type GroupHeaderRow,
  type GroupModelConfig,
  type MultiValueModel,
  type MultiChange,
  type MultiBeforeChange,
  type GroupRow,
  ValueModel,
  type OptionItem,
  type ValueChangeDetail,
} from '@warlockcode/warui-core';
import {
  autoCompleteAvatar,
  autoCompleteHighlightText,
  autoCompleteSelectedMark,
  type AutoCompleteGroupContext,
  type AutoCompleteOptionContext,
} from './autocomplete-templates.js';
import { AutoCompleteMetrics } from './autocomplete-perf.js';
import {
  AutoCompleteAsyncValidation,
  autoCompleteSchemaValidator,
  autoCompleteValidate,
  type AutoCompleteStandardSchema,
  type AutoCompleteAsyncValidator,
  type AutoCompleteMessages,
  type AutoCompleteValidationError,
  type AutoCompleteValidator,
} from './autocomplete-validation.js';
import {
  autoCompleteRedactQuery,
  autoCompleteRenderHtml,
  type AutoCompleteHtmlRenderResult,
  type AutoCompleteRedactMode,
  type AutoCompletePasteOptions,
} from './autocomplete-security.js';
import {
  AutoCompleteBus,
  autoCompleteResolvePlugins,
  autoCompleteRunQuery,
  autoCompleteRunResults,
  autoCompleteRunSelection,
  type AutoCompletePlugin,
  type AutoCompleteQueryMiddleware,
  type AutoCompleteResultsMiddleware,
  type AutoCompleteSelectionMiddleware,
  type AutoCompleteListener,
} from './autocomplete-extend.js';
import {
  autoCompleteDisplayName,
  autoCompleteMatchesWordStart,
  autoCompleteSafeLocale,
  autoCompleteLoadLocale,
  autoCompleteStrings,
} from './autocomplete-i18n.js';
import {
  autoCompletePosition,
  type AutoCompletePlacement,
} from './autocomplete-position.js';
import {
  autoCompleteDefaultKeys,
  autoCompleteKeyCombo,
  autoCompleteResolveKeyAction,
  autoCompleteTypeToJump,
  type AutoCompleteKeyAction,
} from './autocomplete-keys.js';
import {
  autoCompleteCompletionText,
  autoCompleteFindCompletion,
  autoCompletePresets,
  type AutoCompleteCaseMode,
  type AutoCompleteCompletion,
  type AutoCompleteCompletionMatcher,
} from './autocomplete-completion.js';
import {
  autoCompleteEntryKey,
  autoCompleteNormalizeEntry,
  autoCompleteTokenize,
  type AutoCompleteCompare,
} from './autocomplete-entry.js';
import {
  autoCompleteCacheStore,
  type AutoCompleteCacheAdapter,
  type AutoCompleteCacheStore,
} from './autocomplete-cache.js';
import type { AutoCompleteScope } from './autocomplete-scope.js';
import { autoCompleteFeature } from './autocomplete-features.js';
import type { autoCompleteDebugSnapshot } from './autocomplete-devtools.js';
import type { AutoCompleteTreeRow } from './autocomplete-tree.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

/** What an adornment template receives. */
/** Accents vowels and pads the text so untranslated strings stand out. */
function autoCompletePseudo(text: string): string {
  const body = text.replace(
    /[aeiouAEIOU]/g,
    (c) => 'áéíóúÁÉÍÓÚ'['aeiouAEIOU'.indexOf(c)] ?? c,
  );
  return `[${body}${'~'.repeat(Math.ceil(text.length * 0.3))}]`;
}

export interface AutoCompleteAdornmentContext {
  open: boolean;
  loading: boolean;
  value: string;
  disabled: boolean;
}

let nextId = 0;
/** Joins several group fields (`['region', 'country']`) into one `Europe › Germany` section key. */
function nestedGroupKey(
  fields: readonly string[],
): (item: unknown) => string | null {
  return (item) => {
    const parts: string[] = [];
    for (const field of fields) {
      const value = (item as Record<string, unknown> | null)?.[field];
      if (value === undefined || value === null || value === '') break;
      parts.push(String(value));
    }
    return parts.length > 0 ? parts.join(' › ') : null;
  };
}

const prefixed = new Map<string, number>();

/** Restarts the id counters, for example before rendering a page on the server. */
export function resetAutocompleteIds(): void {
  nextId = 0;
  prefixed.clear();
}

/** Custom matcher: return true to keep the option for the typed text. */
/** Recent-search history options of the core history store, named for the generated wrappers. */
export type WarAutocompleteHistoryConfig = HistoryConfig;

export type WarAutocompleteFilterFn = (
  option: OptionItem<unknown>,
  query: string,
) => boolean;

/**
 * Text field with a filtered list of suggestions (WAI-ARIA combobox with a listbox popup).
 * @tag war-autocomplete
 * @attr {string} value - Committed value (the option value, as a string).
 * @attr {string} placeholder - Placeholder text of the input.
 * @attr {string} label - Accessible name of the input.
 * @attr {string} name - Form field name.
 * @attr {boolean} disabled - Disable the control.
 * @attr {boolean} readonly - Show the value but block changes.
 * @attr {boolean} required - The control needs a value to be valid.
 * @attr {boolean} clearable - Show a clear button when there is a value.
 * @attr {boolean} allow-custom - Accept text that is not an option.
 * @attr {string} escape-behavior - What Escape does once the list is closed: close-only, revert (restore the committed text) or clear.
 * @attr {string} blur-behavior - What leaving the field does with uncommitted text: revert, keep, commit (needs allow-custom) or clear.
 * @attr {string} text-field - Field of an option object used as its label.
 * @attr {string} value-field - Field of an option object used as its value.
 * @attr {string} description-field - Field used as secondary text.
 * @attr {string} disabled-field - Field that disables an option.
 * @attr {number} min-length - Characters needed before the list opens while typing.
 * @attr {string} match - Matching strategy: substring, tokens, wordStart or fuzzy.
 * @attr {boolean} ignore-diacritics - Match "cafe" with "café".
 * @attr {boolean} auto-highlight - Highlight the first option when the list opens.
 * @attr {string} no-results-text - Text shown when nothing matches.

 * @attr {string} group-by - Option field that names each option's group; options are shown under group headings.
 * @attr {boolean} virtual-scroll - Render only the visible options (fixed height rows) so very long lists stay fast.
 * @attr {number} item-height - Height in pixels of each option when `virtual-scroll` is set. Default 32.
 * @attr {number} list-height - Height in pixels of the list when `virtual-scroll` is set. Default 320.
 * @attr {number} overscan - Extra options rendered above and below the visible ones. Default 5.
 * @fires {CustomEvent<{startIndex: number, endIndex: number}>} war-virtual-range - The rendered window changed (end is exclusive).
 * @attr {string} match-mode - Where the typed text may match: contains (default) or startsWith.
 * @attr {boolean} case-sensitive - Match upper and lower case as different letters.
 * @attr {boolean} ignore-width - Match full-width and half-width forms of the same character.
 * @attr {boolean} collapse-whitespace - Treat runs of spaces as one space. Default true.
 * @attr {boolean} no-trim-query - Keep leading and trailing spaces of the typed text.
 * @attr {string} locale - Locale used for case folding, for example `tr`.
 * @attr {number} fuzzy-threshold - Fuzzy matching: minimum score (0-100) to keep a match.
 * @attr {number} fuzzy-max-distance - Fuzzy matching: most typos tolerated.
 * @attr {number} max-results - Most options shown; the rest stay hidden (see `totalMatches`).
 * @attr {boolean} highlight - Mark the part of each option label that matches the typed text.
 * @attr {number} debounce - Milliseconds to wait after typing before calling `dataSource`.
 * @attr {string} loading-text - Text shown while `dataSource` is loading.
 * @attr {string} error-text - Text shown when `dataSource` fails.
 * @attr {number} loading-delay - Milliseconds a request must take before the loading row shows (avoids flicker).
 * @attr {string} input-rate-mode - How typing is rate limited: debounce (default) or throttle.
 * @attr {string} throttle-edges - Throttle only: both, leading or trailing.
 * @attr {string} retry-text - Label of the retry button shown after a failed request.
 * @attr {number} retry-attempts - Automatic retries after a failed request, with exponential backoff.
 * @attr {number} retry-base-ms - Delay before the first automatic retry.
 * @attr {number} timeout-ms - Fail a request that takes longer than this (0 = no timeout).
 * @attr {boolean} cancel-on-close - Abort the pending request when the list closes.
 * @attr {number} page-size - Items per page; passed to `dataSource` as `pageSize`. Enables paging.
 * @attr {string} load-mode - How more pages load: scroll (near the end of the list) or button.
 * @attr {number} load-threshold - Pixels from the end of the list at which the next page loads.
 * @attr {string} load-more-text - Label of the load-more button.
 * @attr {string} loading-more-text - Text of the row shown while a next page loads.
 * @attr {string} end-text - Text shown after the last page (empty = hidden).
 * @attr {boolean} show-total - Show "Showing N of T" when the source reports a total.
 * @attr {boolean} open-on-focus - Open the list when the field gets focus.
 * @attr {boolean} click-toggle - Clicking the field while the list is open closes it.
 * @attr {boolean} select-on-tab - Tab commits the highlighted option before focus moves on.
 * @attr {string} icon-field - Option field with a leading icon (text or emoji).
 * @attr {string} meta-field - Option field shown as trailing text (a badge or shortcut).
 * @attr {boolean} dividers - Draw a line between options.
 * @attr {string} header-text - Fixed text row above the options.
 * @attr {string} footer-text - Fixed text row below the options.
 * @attr {string} disabled-reason-field - Option field explaining why an option is disabled.
 * @attr {boolean} truncate - Cut long labels with an ellipsis and show the full text as a tooltip.
 * @attr {string} popup-placement - Where the list opens: bottom (default) or top.
 * @attr {number} list-max-height - Height in pixels of the list before it scrolls.
 * @attr {number} popup-gap - Pixels between the field and the list.
 * @attr {string} list-width - List width: match (the field, default), auto (content) or min (at least the field).
 * @csspart header - Fixed header row of the list.
 * @csspart footer-text - Fixed footer row of the list.
 * @csspart icon - Leading icon of an option.
 * @csspart meta - Trailing text of an option.
 * @csspart reason - Why an option is disabled.
 * @cssprop --war-autocomplete-gap - Space between the field and the list.
 * @fires {CustomEvent<{scope: string}>} war-scope-change - A scope chip was chosen.
 * @fires {CustomEvent<{key: string}>} war-node-expand - A tree branch expanded.
 * @fires {CustomEvent<{key: string}>} war-node-collapse - A tree branch collapsed.
 * @fires {CustomEvent<{key: string, error: unknown}>} war-child-load-error - `loadNodeChildren` failed.
 * @fires {CustomEvent<{key: string, selected: boolean, count: number}>} war-group-selection-change - A group was selected or cleared as a whole.
 * @fires {CustomEvent<{oldIndex: number, newIndex: number}>} war-tag-reorder - A tag was dragged to a new place.
 * @fires {CustomEvent<{hidden: number}>} war-overflow-change - Auto overflow hid or showed tags.
 * @fires {CustomEvent<Record<string, never>>} war-overflow-popup-open - The hidden-tag list opened.
 * @fires {CustomEvent<Record<string, never>>} war-overflow-popup-close - The hidden-tag list closed.
 * @fires {CustomEvent<{values: unknown[], resolved: unknown[]}>} war-values-resolved - `resolveValues` settled.
 * @fires {CustomEvent<{text: string}>} war-token-recall - Backspace moved a token back into the input.
 * @fires {CustomEvent<{text: string}>} war-tokenize-undo - The last tokenization was undone.
 * @fires {CustomEvent<{from: string, to: string}>} war-token-edit - A token was edited in place.
 * @fires {CustomEvent<{rows: {text: string, status: string, selected: boolean}[]}>} war-paste-preview - A large paste awaits confirmation.
 * @fires {CustomEvent<{buffer: string, index: number}>} war-type-to-jump - A key press moved the active option in a select-only field.
 * @fires {CustomEvent<{presentation: string}>} war-presentation-change - The list switched between dropdown, sheet and fullscreen.
 * @fires {CustomEvent<{inset: number}>} war-viewport-change - The on-screen keyboard height changed (`keyboard-aware`).
 * @fires {CustomEvent<{presentation: string}>} war-sheet-opened - The sheet opened.
 * @fires {CustomEvent<{reason: string}>} war-sheet-closed - The sheet closed, with the reason.
 * @fires {CustomEvent<{zone: string}>} war-swipe-start - A swipe on the sheet began.
 * @fires {CustomEvent<{distance: number, velocity: number, dismissed: boolean}>} war-swipe-end - A swipe ended.
 * @fires {CustomEvent<{index: number, height: number}>} war-detent-change - The sheet moved to another detent.
 * @fires {CustomEvent<Record<string, never>>} war-keyboard-hidden - Scrolling the results hid the keyboard.
 * @fires {CustomEvent<{value: string}>} war-autofill - The browser filled the field.
 * @fires {CustomEvent<{scrolling: boolean}>} war-scroll-state-change - The list started or stopped scrolling (`placeholder-while-scrolling`).
 * @fires {CustomEvent<{value: string, resolved: boolean}>} war-hydrated - `resolveValue` settled for a preset value.
 * @fires {CustomEvent<{count: number}>} war-page-evicted - Old items were dropped to stay within `max-loaded-items`.
 * @fires {CustomEvent<{type: string, text?: string}>} war-recent-add - An entry was added to the recent list.
 * @fires {CustomEvent<{type: string, text?: string}>} war-recent-remove - An entry was removed from the recent list.
 * @fires {CustomEvent<{type: string}>} war-recent-sync - Another tab changed the history.
 * @fires {CustomEvent<{type: string, error: unknown}>} war-recent-error - The history could not be stored.
 * @fires {CustomEvent<{id: string, error: unknown}>} war-provider-error - A suggestion provider failed.
 * @fires {CustomEvent<{seed?: string}>} war-edit-start - `startEdit()` opened the field as a grid cell editor.
 * @fires {CustomEvent<{value: string}>} war-history-step - `undo()` or `redo()` changed the value.
 * @fires {CustomEvent<{loading: boolean}>} war-loading-change - A request started or settled.
 * @fires {CustomEvent<{phase: string, query: string, ok?: boolean}>} war-request - A request started, ended or failed.
 * @fires {CustomEvent<{value: unknown, reason: string}>} war-change - The committed value changed.
 * @fires {CustomEvent<{text: string, reason: string}>} war-input - The text changed.
 * @fires {CustomEvent<void>} war-open - The list opened.
 * @fires {CustomEvent<void>} war-close - The list closed.
 * @csspart base - Wrapper of the field.
 * @csspart input - Native input.
 * @csspart clear - Clear button.
 * @csspart listbox - The popup list.
 * @csspart option - One option.
 * @csspart option-active - The highlighted option.
 * @csspart description - Secondary text of an option.
 * @csspart empty - The no-results row.
 * @csspart scopes - The row of scope chips.
 * @csspart scope - One scope chip (`scope-active` when chosen).
 * @csspart scope-count - The match count on a chip.
 * @csspart node-toggle - The expand/collapse arrow of a tree branch.
 * @csspart node-indent - The depth indentation of a tree node.
 * @csspart node-path - The ancestor path under a flat tree match.
 * @csspart group-select - The tri-state checkbox in a group header (`group-select-all`).
 * @csspart overflow-popup - The list of hidden tags (`overflow-popup`).
 * @csspart overflow-item - One hidden tag in that list.
 * @csspart tag-edit - The input of a token being edited.
 * @csspart paste-preview - The paste review list.
 * @csspart sheet-header - The header row of the sheet (title, done, close).
 * @csspart sheet-title - The sheet title.
 * @csspart sheet-close - The sheet close button.
 * @csspart sheet-done - The sheet done button (multiple mode).
 * @csspart sheet-handle - The drag handle at the top of the sheet.
 * @csspart debug-overlay - The counts and timings panel (`debug-overlay`).
 * @csspart placeholder - A row placeholder shown while scrolling.
 * @csspart match - The highlighted part of an option label.
 * @csspart group - Wrapper of one group of options.
 * @csspart group-label - Heading of a group.
 * @csspart status - Visually hidden live region.
 * @cssprop --war-autocomplete-max-height - Height of the popup before it scrolls.
 */
export class WarAutocomplete extends WarElement {
  static readonly formAssociated = true;
  static override properties = {
    options: { attribute: false },
    value: { reflect: true },
    placeholder: { reflect: true },
    label: { reflect: true },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    clearable: { type: Boolean, reflect: true },
    allowCustom: { type: Boolean, attribute: 'allow-custom', reflect: true },
    escapeBehavior: { attribute: 'escape-behavior' },
    blurBehavior: { attribute: 'blur-behavior' },
    adapter: { attribute: false },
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
    validators: { attribute: false },
    asyncValidators: { attribute: false },
    asyncDebounce: { type: Number, attribute: 'async-debounce' },
    pattern: { attribute: false },
    patternMessage: { attribute: 'pattern-message' },
    mustMatch: { type: Boolean, attribute: 'must-match' },
    minItems: { type: Number, attribute: 'min-items' },
    maxItems: { type: Number, attribute: 'max-items' },
    validationMessages: { attribute: false },
    errorTiming: { attribute: 'error-timing' },
    externalErrors: { attribute: false },
    validationContext: { attribute: false },
    autoLoadPageLimit: { type: Number, attribute: 'auto-load-page-limit' },
    totalCountKind: { attribute: 'total-count-kind' },
    preserveScrollOnLoad: {
      type: Boolean,
      attribute: 'preserve-scroll-on-load',
    },
    memoizeFilter: { type: Boolean, attribute: 'memoize-filter' },
    filterCacheSize: { type: Number, attribute: 'filter-cache-size' },
    filterDelayMs: { type: Number, attribute: 'filter-delay-ms' },
    maxRendered: { type: Number, attribute: 'max-rendered' },
    lazyMount: { type: Boolean, attribute: 'lazy-mount' },
    enableMetrics: { type: Boolean, attribute: 'enable-metrics' },
    metricsSampleRate: { type: Number, attribute: 'metrics-sample-rate' },
    scrollRestoration: { type: Boolean, attribute: 'scroll-restoration' },
    itemKey: { attribute: false },
    listPlacement: { attribute: 'list-placement' },
    flip: { type: Boolean },
    flipMinSpace: { type: Number, attribute: 'flip-min-space' },
    shift: { type: Boolean },
    collisionBoundary: { attribute: false },
    collisionPadding: { type: Number, attribute: 'collision-padding' },
    fitToAvailableSpace: { type: Boolean, attribute: 'fit-to-available-space' },
    minPopupHeight: { type: Number, attribute: 'min-popup-height' },
    scrollBehavior: { attribute: 'scroll-behavior' },
    hideWhenDetached: { type: Boolean, attribute: 'hide-when-detached' },
    zIndex: { type: Number, attribute: 'z-index' },
    animation: { reflect: true },
    hint: {},
    errorMessage: { attribute: 'error-message' },
    invalidState: { type: Boolean, attribute: 'invalid', reflect: true },
    spokenMessages: { attribute: false },
    formatResultsMessage: { attribute: false },
    ariaLabelText: { attribute: 'aria-label-text' },
    respectReducedMotion: {
      type: Boolean,
      attribute: 'respect-reduced-motion',
      reflect: true,
    },
    touchTargetMode: {
      type: Boolean,
      attribute: 'touch-target-mode',
      reflect: true,
    },
    homeEndTarget: { attribute: 'home-end-target' },
    pageJump: { type: Number, attribute: 'page-jump' },
    loopNavigation: { type: Boolean, attribute: 'loop-navigation' },
    tabBehavior: { attribute: 'tab-behavior' },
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
    groupOrder: { attribute: false },
    groupItemSort: { attribute: false },
    groupLabel: { attribute: false },
    fallbackGroupLabel: { attribute: 'fallback-group-label' },
    hideFallbackGroup: { type: Boolean, attribute: 'hide-fallback-group' },
    knownGroups: { attribute: false },
    emptyGroupMode: { attribute: 'empty-group-mode' },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    collapsedGroups: { attribute: false },
    persistGroupState: { type: Boolean, attribute: 'persist-group-state' },
    stateKey: { attribute: 'state-key' },
    expandOnMatch: { type: Boolean, attribute: 'expand-on-match' },
    groupLimit: { type: Number, attribute: 'group-limit' },
    showGroupCount: { type: Boolean, attribute: 'show-group-count' },
    showMoreText: { attribute: 'show-more-text' },
    optionTemplate: { attribute: false },
    optionTemplates: { attribute: false },
    templateKeyField: { attribute: 'template-key-field' },
    selectOptionTemplate: { attribute: false },
    groupHeaderTemplate: { attribute: false },
    noResultsTemplate: { attribute: false },
    stickyGroupHeaders: {
      type: Boolean,
      attribute: 'sticky-group-headers',
      reflect: true,
    },
    selectedIndicator: { type: Boolean, attribute: 'selected-indicator' },
    avatarField: { attribute: 'avatar-field' },
    avatarShape: { attribute: 'avatar-shape' },
    cacheAdapter: { attribute: false },
    cacheNamespace: { attribute: 'cache-namespace' },
    localRefinement: { type: Boolean, attribute: 'local-refinement' },
    dedupeInFlight: { type: Boolean, attribute: 'dedupe-in-flight' },
    prefetchOnFocus: { type: Boolean, attribute: 'prefetch-on-focus' },
    prefetchOnHover: { type: Boolean, attribute: 'prefetch-on-hover' },
    prefetchQuery: { attribute: 'prefetch-query' },
    announcements: { attribute: false },
    isOffline: { attribute: false },
    offlineText: { attribute: 'offline-text' },
    filterSide: { attribute: 'filter-side' },
    filterPredicate: { attribute: false },
    trackBy: { attribute: false },
    loadingTemplate: { attribute: false },
    emptyTemplate: { attribute: false },
    errorTemplate: { attribute: false },
    textAccessor: { attribute: false },
    valueAccessor: { attribute: false },
    itemToString: { attribute: false },
    hooks: { attribute: false },
    extraParams: { attribute: false },
    cache: { attribute: false },
    cacheKey: { attribute: false },
    streamMode: { attribute: 'stream-mode' },
    staleWhileRevalidate: {
      type: Boolean,
      attribute: 'stale-while-revalidate',
    },
    inputValue: { attribute: 'input-value', noAccessor: true },
    defaultInputValue: { attribute: 'default-input-value' },
    compareWith: { attribute: false },
    beforeValueChange: { attribute: false },
    parseInput: { attribute: false },
    deserializeValue: { attribute: false },
    vetoTimeoutMs: { type: Number, attribute: 'veto-timeout-ms' },
    textField: { attribute: 'text-field' },
    valueField: { attribute: 'value-field' },
    descriptionField: { attribute: 'description-field' },
    disabledField: { attribute: 'disabled-field' },
    minLength: { type: Number, attribute: 'min-length' },
    match: { reflect: true },
    ignoreDiacritics: { type: Boolean, attribute: 'ignore-diacritics' },
    autoHighlight: { type: Boolean, attribute: 'auto-highlight' },
    noResultsText: { attribute: 'no-results-text' },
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
    minInputWidth: { type: Number, attribute: 'min-input-width' },
    debugOverlay: { type: Boolean, attribute: 'debug-overlay' },
    debugEvents: { type: Boolean, attribute: 'debug-events' },
    placeholderWhileScrolling: {
      type: Boolean,
      attribute: 'placeholder-while-scrolling',
    },
    placeholderTemplate: { attribute: false },
    scrollIdleMs: { type: Number, attribute: 'scroll-idle-ms' },
    autofillBehavior: { attribute: 'autofill-behavior' },
    optionMatcher: { attribute: false },
    sheetTitle: { attribute: 'sheet-title' },
    sheetCloseLabel: { attribute: 'sheet-close-label' },
    showSheetCloseButton: {
      type: Boolean,
      attribute: 'show-sheet-close-button',
    },
    sheetDoneLabel: { attribute: 'sheet-done-label' },
    sheetAutoFocus: { type: Boolean, attribute: 'sheet-auto-focus' },
    sheetRestoreFocus: { type: Boolean, attribute: 'sheet-restore-focus' },
    sheetAnimation: { attribute: 'sheet-animation' },
    sheetAnimationDuration: {
      type: Number,
      attribute: 'sheet-animation-duration',
    },
    swipeToDismiss: { type: Boolean, attribute: 'swipe-to-dismiss' },
    swipeDismissThreshold: {
      type: Number,
      attribute: 'swipe-dismiss-threshold',
    },
    swipeVelocityThreshold: {
      type: Number,
      attribute: 'swipe-velocity-threshold',
    },
    swipeHandle: { attribute: 'swipe-handle' },
    swipeFromContent: { attribute: 'swipe-from-content' },
    lockBodyScroll: { type: Boolean, attribute: 'lock-body-scroll' },
    closeOnHistoryBack: { type: Boolean, attribute: 'close-on-history-back' },
    hideKeyboardOnScroll: {
      type: Boolean,
      attribute: 'hide-keyboard-on-scroll',
    },
    respectSafeArea: { type: Boolean, attribute: 'respect-safe-area' },
    presentationLockWhileOpen: {
      type: Boolean,
      attribute: 'presentation-lock-while-open',
    },
    initialDetent: { type: Number, attribute: 'initial-detent' },
    expandOnInputFocus: { type: Boolean, attribute: 'expand-on-input-focus' },
    haptics: { attribute: 'haptics' },
    scrollIntoViewOnFocus: {
      type: Boolean,
      attribute: 'scroll-into-view-on-focus',
    },
    sheetDetents: { attribute: false },
    positionStrategy: { attribute: 'position-strategy' },
    portal: { reflect: true },
    loadLocale: { attribute: false },
    renderMode: { attribute: 'render-mode' },
    htmlSanitizer: { attribute: false },
    cspNonce: { attribute: 'csp-nonce' },
    redactQuery: { attribute: 'redact-query' },
    emptyPanelSummary: { attribute: false },
    ariaPopup: { attribute: 'aria-popup' },
    anchorElement: { attribute: false },
    keyboardAware: { type: Boolean, attribute: 'keyboard-aware' },
    presentationMode: { attribute: 'presentation-mode' },
    mobileBreakpoint: { type: Number, attribute: 'mobile-breakpoint' },
    editable: { type: Boolean },
    typeaheadTimeout: { type: Number, attribute: 'typeahead-timeout' },
    typeaheadMatcher: { attribute: 'typeahead-matcher' },
    touchAutofill: { attribute: 'touch-autofill' },
    ghostTapToAccept: { type: Boolean, attribute: 'ghost-tap-to-accept' },
    editableTokens: { attribute: 'editable-tokens' },
    undoTokenize: { type: Boolean, attribute: 'undo-tokenize' },
    pastePreviewThreshold: {
      type: Number,
      attribute: 'paste-preview-threshold',
    },
    resolveValues: { attribute: false },
    unknownValue: { attribute: 'unknown-value' },
    tagOverflow: { attribute: 'tag-overflow' },
    reserveInputWidth: { type: Number, attribute: 'reserve-input-width' },
    overflowPopup: { type: Boolean, attribute: 'overflow-popup' },
    overflowPopupOpen: {
      type: Boolean,
      attribute: 'overflow-popup-open',
      reflect: true,
    },
    groupSelectAll: { type: Boolean, attribute: 'group-select-all' },
    treeData: { attribute: false },
    childrenField: { attribute: 'children-field' },
    hasChildrenField: { attribute: 'has-children-field' },
    expandedNodeKeys: { attribute: false },
    treeFilterMode: { attribute: 'tree-filter-mode' },
    showNodePath: { type: Boolean, attribute: 'show-node-path' },
    pathSeparator: { attribute: 'path-separator' },
    selectableNodeKind: { attribute: 'selectable-node-kind' },
    isNodeSelectable: { attribute: false },
    loadNodeChildren: { attribute: false },
    scopes: { attribute: false },
    activeScope: { attribute: 'active-scope', reflect: true },
    scopeField: { attribute: 'scope-field' },
    showScopeCounts: { type: Boolean, attribute: 'show-scope-counts' },
    scopePrefixes: { attribute: false },
    stripPrefixFromQuery: {
      type: Boolean,
      attribute: 'strip-prefix-from-query',
    },
    highlighter: { attribute: false },
    isolateBidi: { type: Boolean, attribute: 'isolate-bidi' },
    matchMode: { attribute: 'match-mode' },
    caseSensitive: { type: Boolean, attribute: 'case-sensitive' },
    ignoreWidth: { type: Boolean, attribute: 'ignore-width' },
    collapseWhitespace: { type: Boolean, attribute: 'collapse-whitespace' },
    noTrimQuery: { type: Boolean, attribute: 'no-trim-query' },
    locale: {},
    fuzzyThreshold: { type: Number, attribute: 'fuzzy-threshold' },
    fuzzyMaxDistance: { type: Number, attribute: 'fuzzy-max-distance' },
    maxResults: { type: Number, attribute: 'max-results' },
    searchFields: { attribute: false },
    fieldWeights: { attribute: false },
    sortByScore: { attribute: false },
    sortComparer: { attribute: false },
    filterFn: { attribute: false },
    normalizer: { attribute: false },
    normalizerPosition: { attribute: 'normalizer-position' },
    virtualScroll: { type: Boolean, attribute: 'virtual-scroll' },
    idPrefix: { attribute: 'id-prefix' },
    itemHeight: { type: Number, attribute: 'item-height' },
    getOptionHeight: { attribute: false },
    estimatedOptionHeight: {
      type: Number,
      attribute: 'estimated-option-height',
    },
    listHeight: { type: Number, attribute: 'list-height' },
    overscan: { type: Number },
    listScroll: { state: true },
    groupBy: { attribute: 'group-by' },
    loadingText: { attribute: 'loading-text' },
    errorText: { attribute: 'error-text' },
    open: { state: true },
    tick: { state: true },
    loadingDelay: { type: Number, attribute: 'loading-delay' },
    inputRateMode: { attribute: 'input-rate-mode' },
    throttleEdges: { attribute: 'throttle-edges' },
    retryText: { attribute: 'retry-text' },
    retryAttempts: { type: Number, attribute: 'retry-attempts' },
    retryBaseMs: { type: Number, attribute: 'retry-base-ms' },
    timeoutMs: { type: Number, attribute: 'timeout-ms' },
    cancelOnClose: { type: Boolean, attribute: 'cancel-on-close' },
    adaptiveDebounce: { attribute: false },
    pageSize: { type: Number, attribute: 'page-size' },
    loadMode: { attribute: 'load-mode' },
    loadThreshold: { type: Number, attribute: 'load-threshold' },
    loadMoreText: { attribute: 'load-more-text' },
    loadingMoreText: { attribute: 'loading-more-text' },
    endText: { attribute: 'end-text' },
    showTotal: { type: Boolean, attribute: 'show-total' },
    dedupeKey: { attribute: false },
    listMaxHeight: { type: Number, attribute: 'list-max-height' },
    popupGap: { type: Number, attribute: 'popup-gap' },
    openOnFocus: { type: Boolean, attribute: 'open-on-focus' },
    clickToggle: { type: Boolean, attribute: 'click-toggle' },
    selectOnTab: { type: Boolean, attribute: 'select-on-tab' },
    iconField: { attribute: 'icon-field' },
    metaField: { attribute: 'meta-field' },
    dividers: { type: Boolean, reflect: true },
    headerText: { attribute: 'header-text' },
    footerText: { attribute: 'footer-text' },
    disabledReasonField: { attribute: 'disabled-reason-field' },
    truncate: { type: Boolean, reflect: true },
    popupPlacement: { attribute: 'popup-placement', reflect: true },
    listWidth: { attribute: 'list-width', reflect: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      @layer war.base, war.theme, war.components;
      @layer war.components {
        :host {
          display: inline-block;
          position: relative;
          min-inline-size: 12rem;
        }
        :host([hidden]) {
          display: none;
        }
        [part='base'] {
          position: relative;
          display: flex;
          align-items: center;
          gap: var(--war-space-xs);
        }
        [part='input'] {
          flex: 1;
          min-inline-size: 0;
          min-block-size: var(--war-control-block-size);
          padding-inline: var(--war-control-padding-inline);
          border: var(--war-border-width) solid var(--war-color-border);
          border-radius: var(--war-radius-md);
          background: var(--war-color-surface);
          color: inherit;
          font: inherit;
        }
        [part='input']:disabled {
          background: var(--war-color-disabled);
          color: var(--war-color-on-disabled);
        }
        [part='clear'] {
          border: 0;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        [part='listbox'] {
          position: absolute;
          inset-inline: 0;
          z-index: var(--war-autocomplete-z, var(--war-z-dropdown, 10));
          margin-block-start: var(--war-space-xs);
          translate: var(--war-autocomplete-shift, 0) 0;
          transform-origin: top center;
          max-block-size: var(--war-autocomplete-max-height, 16rem);
          overflow-y: auto;
          border: var(--war-ac-border-width, var(--war-border-width)) solid
            var(--war-color-border);
          border-radius: var(--war-ac-radius, var(--war-radius-md));
          background: var(--war-color-surface);
          box-shadow: var(--war-ac-popup-shadow, var(--war-elevation-md));
        }
        [part='listbox'][hidden] {
          display: none;
        }
        [part='listbox'] {
          margin-block-start: var(--war-autocomplete-gap, var(--war-space-xs));
        }
        :host([data-placement='top']) [part='listbox'] {
          inset-block-end: 100%;
          margin-block-start: 0;
          margin-block-end: var(--war-autocomplete-gap, var(--war-space-xs));
          transform-origin: bottom center;
        }
        :host([data-anchor-hidden]) [part='listbox'] {
          visibility: hidden;
        }
        [part='input'] {
          min-inline-size: var(--war-ac-min-input, 0);
        }
        :host([theme='high-contrast']) [part='listbox'],
        :host([theme='high-contrast-dark']) [part='listbox'],
        :host([theme='high-contrast']) [part='base'],
        :host([theme='high-contrast-dark']) [part='base'] {
          border-width: 2px;
          box-shadow: none;
        }
        :host([theme='high-contrast']) [part~='option-active'],
        :host([theme='high-contrast-dark']) [part~='option-active'] {
          outline: 3px solid var(--war-color-focus, var(--war-color-text));
          outline-offset: -3px;
        }
        :host([unstyled]) [part] {
          all: revert;
        }
        :host([unstyled]) [hidden] {
          display: none;
        }
        :host([reduce-motion='always']) * {
          animation: none !important;
          transition: none !important;
        }
        :host([full-width]) {
          display: block;
          inline-size: 100%;
        }
        :host(:dir(rtl)) [part='toggle'],
        :host([dir='rtl']) [part='toggle'] {
          scale: var(--war-ac-mirror, 1) 1;
        }
        :host([data-presentation='sheet']) [part='listbox'] {
          position: fixed;
          inset-inline: 0;
          inset-block-start: auto;
          inset-block-end: var(--war-keyboard-inset, 0px);
          margin: 0;
          translate: none;
          max-block-size: min(
            60vh,
            calc(100dvh - var(--war-keyboard-inset, 0px))
          );
          border-end-start-radius: 0;
          border-end-end-radius: 0;
        }
        :host([data-presentation='sheet']) [part='listbox'],
        :host([data-presentation='fullscreen']) [part='listbox'] {
          overscroll-behavior: contain;
          touch-action: pan-y;
        }
        :host([data-presentation='sheet']) [part='listbox'] {
          block-size: var(--war-sheet-height, auto);
          max-block-size: min(
            var(--war-sheet-height, 60vh),
            calc(100dvh - var(--war-keyboard-inset, 0px))
          );
        }
        :host([data-presentation='sheet']:not([data-no-safe-area]))
          [part='listbox'],
        :host([data-presentation='fullscreen']:not([data-no-safe-area]))
          [part='listbox'] {
          padding-block-end: var(
            --war-ac-safe-bottom,
            env(safe-area-inset-bottom, 0px)
          );
        }
        :host([data-presentation='fullscreen']:not([data-no-safe-area]))
          [part='listbox'] {
          padding-block-start: var(
            --war-ac-safe-top,
            env(safe-area-inset-top, 0px)
          );
        }
        [part='sheet-header'] {
          display: flex;
          align-items: center;
          gap: var(--war-space-sm);
          padding: var(--war-space-sm);
          position: sticky;
          inset-block-start: 0;
          background: var(--war-color-surface);
        }
        [part='sheet-title'] {
          flex: 1;
          font-weight: var(--war-font-weight-semibold, 600);
        }
        [part='sheet-close'],
        [part='sheet-done'] {
          min-inline-size: var(--war-ac-touch-target, 44px);
          min-block-size: var(--war-ac-touch-target, 44px);
          background: transparent;
          border: 0;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        [part='sheet-handle'] {
          inline-size: 2.5rem;
          block-size: 0.25rem;
          margin: var(--war-space-xs) auto 0;
          border-radius: var(--war-radius-full, 999px);
          background: var(--war-color-border);
        }
        :host([data-presentation='sheet'][data-sheet-animation='slide'])
          [part='listbox']:not([hidden]) {
          animation: war-ac-sheet-slide var(--war-sheet-duration, 250ms)
            ease-out;
        }
        :host([data-presentation='sheet'][data-sheet-animation='fade'])
          [part='listbox']:not([hidden]),
        :host([data-presentation='fullscreen'][data-sheet-animation='fade'])
          [part='listbox']:not([hidden]) {
          animation: war-ac-fade var(--war-sheet-duration, 250ms) ease-out;
        }
        @keyframes war-ac-sheet-slide {
          from {
            transform: translateY(100%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          :host([data-respect-motion]) [part='listbox'] {
            animation: none !important;
          }
        }
        :host([data-presentation='fullscreen']) [part='listbox'] {
          position: fixed;
          inset: 0;
          inset-block-end: var(--war-keyboard-inset, 0px);
          margin: 0;
          translate: none;
          max-block-size: none;
          border-radius: 0;
        }
        :host([animation='fade']) [part='listbox'] {
          animation: war-ac-fade 120ms ease-out;
        }
        :host([animation='scale']) [part='listbox'] {
          animation: war-ac-scale 120ms ease-out;
        }
        @keyframes war-ac-fade {
          from {
            opacity: 0;
          }
        }
        @keyframes war-ac-scale {
          from {
            opacity: 0;
            transform: scale(0.96);
          }
        }
        :host([popup-placement='top']) [part='listbox'] {
          inset-block-end: 100%;
          margin-block-start: 0;
          margin-block-end: var(--war-autocomplete-gap, var(--war-space-xs));
        }
        :host([list-width='auto']) [part='listbox'] {
          inset-inline-end: auto;
          min-inline-size: max-content;
        }
        :host([list-width='min']) [part='listbox'] {
          inset-inline-end: auto;
          min-inline-size: 100%;
          inline-size: max-content;
        }
        :host([dividers]) [part~='option'] + [part~='option'] {
          border-block-start: var(--war-border-width) solid
            var(--war-color-border);
        }
        [part='header'],
        [part='footer-text'] {
          padding: var(--war-space-xs) var(--war-control-padding-inline);
          font-size: var(--war-font-size-sm);
          opacity: 0.8;
        }
        [part='icon'] {
          margin-inline-end: var(--war-space-xs);
        }
        [part='meta'] {
          float: inline-end;
          margin-inline-start: var(--war-space-sm);
          font-size: var(--war-font-size-sm);
          opacity: 0.8;
        }
        [part='reason'] {
          display: block;
          font-size: var(--war-font-size-sm);
          font-style: italic;
        }
        :host([truncate]) [part~='option'] {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        [part='spacer'] {
          inline-size: 100%;
        }
        [part~='option'] {
          padding: var(--war-space-xs) var(--war-control-padding-inline);
          cursor: pointer;
        }
        [part='hint'],
        [part='error-message'] {
          position: absolute;
          inset-block-start: 100%;
          font-size: 0.85em;
        }
        :host([touch-target-mode]) [part='input'],
        :host([touch-target-mode]) [part~='option'],
        :host([touch-target-mode]) [part='clear'],
        :host([touch-target-mode]) [part='tag-remove'] {
          min-block-size: 44px;
          min-inline-size: 44px;
        }
        [part='clear'],
        [part='tag-remove'],
        [part~='option'] {
          min-block-size: var(--war-autocomplete-touch, 24px);
        }
        [part='clear'],
        [part='tag-remove'] {
          min-inline-size: 24px;
        }
        [part='input']:focus-visible {
          outline: var(--war-focus-ring-width, 2px) solid
            var(--war-color-focus, var(--war-color-primary));
          outline-offset: 1px;
        }
        @media (forced-colors: active) {
          [part='base'],
          [part='listbox'] {
            border: 1px solid CanvasText;
          }
          [part~='option-active'] {
            outline: 2px solid Highlight;
            forced-color-adjust: none;
            background: Highlight;
            color: HighlightText;
          }
          [part='selected-indicator'] {
            forced-color-adjust: none;
            color: CanvasText;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          :host([respect-reduced-motion]) * {
            transition: none !important;
            animation: none !important;
            scroll-behavior: auto !important;
          }
        }
        :host([field-variant='filled']) [part='base'] {
          background: var(
            --war-color-surface-variant,
            var(--war-color-surface)
          );
          border: 0;
          border-block-end: 2px solid var(--war-color-border);
        }
        :host([field-variant='underlined']) [part='base'] {
          background: transparent;
          border: 0;
          border-block-end: 1px solid var(--war-color-border);
          border-radius: 0;
        }
        :host([field-variant='search']) [part='base']::before {
          content: '\\1F50D';
          padding-inline-start: var(--war-space-sm);
        }
        :host([field-size='sm']) [part='input'] {
          min-block-size: calc(var(--war-control-block-size) * 0.8);
          font-size: var(--war-font-size-sm);
        }
        :host([field-size='lg']) [part='input'] {
          min-block-size: calc(var(--war-control-block-size) * 1.25);
          font-size: var(--war-font-size-lg, 1.125em);
        }
        :host([label-position='floating']) [part='label'] {
          position: absolute;
          inset-inline-start: var(--war-control-padding-inline);
          inset-block-start: 50%;
          translate: 0 -50%;
          pointer-events: none;
          transition: all 120ms ease;
        }
        :host([label-position='floating']:focus-within) [part='label'],
        :host([label-position='floating'][data-filled]) [part='label'] {
          inset-block-start: 0;
          font-size: 0.75em;
        }
        :host([field-status='error']) [part='base'] {
          border-color: var(--war-color-danger, var(--war-color-border));
        }
        :host([field-status='warning']) [part='base'] {
          border-color: var(--war-color-warning, var(--war-color-border));
        }
        :host([field-status='success']) [part='base'] {
          border-color: var(--war-color-success, var(--war-color-border));
        }
        :host([clear-visibility='hover']:not(:hover):not(:focus-within))
          [part='clear'],
        :host([clear-visibility='focus']:not(:focus-within)) [part='clear'] {
          visibility: hidden;
        }
        [part='spinner'] {
          inline-size: 1em;
          block-size: 1em;
          border: 2px solid var(--war-color-border);
          border-block-start-color: var(--war-color-primary);
          border-radius: 50%;
          animation: war-ac-spin 0.8s linear infinite;
        }
        @keyframes war-ac-spin {
          to {
            transform: rotate(360deg);
          }
        }
        :host([field-density='compact']) {
          --war-density-scale: 0.8;
        }
        :host([field-density='spacious']) {
          --war-density-scale: 1.25;
        }
        :host([field-density='compact']) [part~='option'],
        :host([field-density='spacious']) [part~='option'] {
          padding-block: calc(var(--war-space-xs) * var(--war-density-scale));
        }
        :host([field-density='compact']) [part='input'],
        :host([field-density='spacious']) [part='input'] {
          min-block-size: calc(
            var(--war-control-block-size) * var(--war-density-scale)
          );
        }
        mark[part='match'] {
          background: var(--war-ac-match-bg, transparent);
          color: var(--war-ac-match-color, inherit);
          font-weight: var(--war-ac-match-weight, 600);
        }
        [part='input']:focus-visible,
        [part~='option-active'] {
          outline-color: var(--war-ac-focus-color, var(--war-color-primary));
          outline-width: var(--war-ac-focus-width, 2px);
          outline-offset: var(--war-ac-focus-offset, 1px);
        }
        [part='ghost'] {
          position: absolute;
          inset-inline-start: var(--war-control-padding-inline);
          inset-block: 0;
          display: flex;
          align-items: center;
          pointer-events: none;
          color: var(--war-color-on-disabled);
          white-space: pre;
        }
        [part='ghost-typed'] {
          visibility: hidden;
        }
        [part~='avatar'] {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          inline-size: 1.75em;
          block-size: 1.75em;
          margin-inline-end: var(--war-space-xs);
          overflow: hidden;
          border-radius: 50%;
          background: var(--war-color-border);
          font-size: 0.75em;
        }
        [part~='avatar-square'] {
          border-radius: var(--war-radius-sm, 4px);
        }
        [part='avatar-image'] {
          inline-size: 100%;
          block-size: 100%;
          object-fit: cover;
        }
        [part='selected-indicator'] {
          margin-inline-end: var(--war-space-xs);
        }
        [part='group-label'] {
          position: static;
        }
        :host([sticky-group-headers]) [part='group-label'] {
          position: sticky;
          inset-block-start: 0;
          background: var(--war-color-surface);
        }
        [part~='option-active'] {
          background: var(--war-color-primary);
          color: var(--war-color-on-primary);
        }
        [part~='option'][aria-selected='true'] {
          font-weight: var(--war-font-weight-semibold);
        }
        [part~='option'][aria-disabled='true'] {
          color: var(--war-color-on-disabled);
          cursor: default;
        }
        [part='description'] {
          display: block;
          font-size: var(--war-font-size-sm);
          opacity: 0.8;
        }
        [part='match'] {
          background: transparent;
          color: inherit;
          font-weight: var(--war-font-weight-semibold);
          text-decoration: underline;
        }
        [part='group-label'] {
          padding: var(--war-space-xs) var(--war-control-padding-inline);
          font-size: var(--war-font-size-sm);
          font-weight: var(--war-font-weight-semibold);
          opacity: 0.8;
        }
        [part='empty'] {
          padding: var(--war-space-xs) var(--war-control-padding-inline);
          font-style: italic;
        }
        [part='status'] {
          position: absolute;
          inline-size: 1px;
          block-size: 1px;
          overflow: hidden;
          clip-path: inset(50%);
          white-space: nowrap;
        }
      }
    `,
  ];

  declare options: readonly unknown[];
  declare value: string;
  declare placeholder: string;
  declare label: string;
  declare name: string;
  declare disabled: boolean;
  declare readonly: boolean;
  declare required: boolean;
  declare clearable: boolean;
  declare allowCustom: boolean;
  declare textField: string | undefined;
  declare valueField: string | undefined;
  declare descriptionField: string | undefined;
  declare disabledField: string | undefined;
  declare minLength: number;
  declare match: import('@warlockcode/warui-core').SearchStrategy;
  declare ignoreDiacritics: boolean;
  declare autoHighlight: boolean;
  declare noResultsText: string;
  declare escapeBehavior: 'close-only' | 'revert' | 'clear';
  declare blurBehavior: 'revert' | 'keep' | 'commit' | 'clear';
  /** Seeds the text box on mount without committing a value (wins over the text of `value`). */
  /** Reads the option text with a function (`textField` also accepts nested paths such as `owner.name`). */
  declare textAccessor: ((item: unknown, index: number) => unknown) | undefined;
  declare valueAccessor:
    ((item: unknown, index: number) => unknown) | undefined;
  /** Text of any item (mixed primitives, objects); wins when the item has no text field. */
  declare itemToString: ((item: unknown) => string) | undefined;
  /** `client` filters in the component (default for static options); `server` trusts the source. */
  declare filterSide: 'client' | 'server' | undefined;
  /** Client-mode predicate on the raw item; overrides the text matching. */
  declare filterPredicate:
    ((item: unknown, query: string) => boolean) | undefined;
  /** Identity of an item; keeps the active option stable across live updates. */
  declare trackBy: ((item: unknown) => unknown) | undefined;
  declare loadingTemplate: (() => unknown) | undefined;
  declare emptyTemplate: ((query: string) => unknown) | undefined;
  declare errorTemplate:
    ((error: unknown, retry: () => void) => unknown) | undefined;
  /** Storage backend of the cache (memory by default; see `autoCompleteStorageAdapter`). */
  declare cacheAdapter: AutoCompleteCacheAdapter<Page<unknown>> | undefined;
  /** Instances with the same namespace share one cache. */
  declare cacheNamespace: string | undefined;
  /** Narrow complete results locally when the query only grows (skips the request). */
  declare localRefinement: boolean;
  /** Identical in-flight queries share one request (default on). */
  declare dedupeInFlight: boolean;
  declare prefetchOnFocus: boolean;
  declare prefetchOnHover: boolean;
  /** Query prefetched on focus/hover (needs `cache`). */
  declare prefetchQuery: string;
  /** Live-region control: `enabled: false` silences it, `messages` localises the async texts. */
  declare announcements:
    { enabled?: boolean; messages?: Partial<AsyncMessages> } | undefined;
  declare isOffline: (() => boolean) | undefined;
  declare offlineText: string;
  private cacheStore: AutoCompleteCacheStore<Page<unknown>> | undefined;
  /** Replaces the row content; the component keeps the row, ARIA and keyboard. */
  declare optionTemplate:
    ((ctx: AutoCompleteOptionContext) => unknown) | undefined;
  /** Templates by type (`templateKeyField` or `selectOptionTemplate` picks the key). */
  declare optionTemplates:
    | Readonly<Record<string, (ctx: AutoCompleteOptionContext) => unknown>>
    | undefined;
  declare templateKeyField: string | undefined;
  declare selectOptionTemplate: ((item: unknown) => string) | undefined;
  declare groupHeaderTemplate:
    ((ctx: AutoCompleteGroupContext) => unknown) | undefined;
  /** Alias of `emptyTemplate` with the same query context. */
  declare noResultsTemplate: ((query: string) => unknown) | undefined;
  declare stickyGroupHeaders: boolean;
  declare selectedIndicator: boolean;
  /** Item field with the avatar image URL; initials show when it is empty or fails. */
  declare avatarField: string | undefined;
  declare avatarShape: 'circle' | 'square';
  /** Explicit group key order, or a comparator; unlisted groups follow. */
  declare groupOrder:
    readonly string[] | ((a: string, b: string) => number) | undefined;
  /** Sort inside each group. */
  declare groupItemSort:
    ((a: OptionItem<unknown>, b: OptionItem<unknown>) => number) | undefined;
  declare groupLabel: ((key: string) => string) | undefined;
  declare fallbackGroupLabel: string;
  declare hideFallbackGroup: boolean;
  /** Groups that always get a header, even without matches (see `emptyGroupMode`). */
  declare knownGroups: readonly string[] | undefined;
  declare emptyGroupMode: 'hide' | 'show';
  declare collapsibleGroups: boolean;
  /** Group keys collapsed at start: an array, or `'all'`. */
  declare collapsedGroups: readonly string[] | 'all' | undefined;
  /** Keep the collapse state in localStorage under `stateKey`. */
  declare persistGroupState: boolean;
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
  /** Ordered synchronous validators; each returns `null`, a message or `{ key, message }`. */
  declare validators: readonly AutoCompleteValidator[] | undefined;
  declare asyncValidators: readonly AutoCompleteAsyncValidator[] | undefined;
  declare asyncDebounce: number;
  /** Rule for typed free text (needs `free-solo` or `allow-custom`). */
  declare pattern: RegExp | undefined;
  declare patternMessage: string | undefined;
  /** Typed text must equal an option. */
  declare mustMatch: boolean;
  declare minItems: number | undefined;
  declare maxItems: number | undefined;
  /** Message dictionary with `{min}`, `{max}`, `{count}` placeholders. */
  declare validationMessages: AutoCompleteMessages | undefined;
  /** When errors become visible: `input`, `blur`, `submit` or `touched` (after blur, then on change). */
  declare errorTiming: 'input' | 'blur' | 'submit' | 'touched';
  declare externalErrors: readonly AutoCompleteValidationError[] | undefined;
  /** Values of sibling fields for cross-field validators. */
  declare validationContext: Readonly<Record<string, unknown>> | undefined;
  private asyncRun: AutoCompleteAsyncValidation | undefined;
  private asyncErrors: readonly AutoCompleteValidationError[] = [];
  private asyncPending = false;
  private submitAttempted = false;
  /** Pages loaded by scrolling before the list switches to a "Load more" row. */
  declare autoLoadPageLimit: number | undefined;
  /** How the source's `total` reads: exact, `estimate` ("about N") or `lower-bound` ("N+"). */
  declare totalCountKind: 'exact' | 'estimate' | 'lower-bound';
  /** Keep the visible rows still when a page is appended. */
  declare preserveScrollOnLoad: boolean;
  private autoPages = 0;
  /** Reuse filter results per query (cleared when options or matching options change). */
  declare memoizeFilter: boolean;
  declare filterCacheSize: number;
  /** Debounce for local filtering while typing (0 = immediate). */
  declare filterDelayMs: number;
  /** Render budget: options drawn at most; the rest are reported in `war-budget`. */
  declare maxRendered: number | undefined;
  /** Create the option rows only after the first open. */
  declare lazyMount: boolean;
  declare enableMetrics: boolean;
  declare metricsSampleRate: number;
  /** Keep the list scroll offset across close/open. */
  declare scrollRestoration: boolean;
  /** Stable key of an item (kept for recycling the option rows). */
  declare itemKey: ((item: unknown) => unknown) | undefined;
  private readonly metrics = new AutoCompleteMetrics();
  private everOpened = false;
  private memoStore:
    | Map<string, ReturnType<WarAutocomplete['engine']['search']>['hits']>
    | undefined;
  private readonly memoStats = { hits: 0, misses: 0 };
  private savedScroll = 0;
  private filterPending = false;
  private queryFilterTimer: ReturnType<typeof setTimeout> | undefined;
  /** Where the list opens: `bottom-start` (default), `bottom-end`, `top-start`, `top-end`. */
  declare listPlacement: AutoCompletePlacement;
  /** Open on the opposite side when the preferred one lacks room. */
  declare flip: boolean;
  declare flipMinSpace: number;
  /** Slide the list sideways to stay inside the boundary. */
  declare shift: boolean;
  /** Element whose box limits the list instead of the viewport. */
  declare collisionBoundary: HTMLElement | undefined;
  declare collisionPadding: number;
  declare fitToAvailableSpace: boolean;
  declare minPopupHeight: number;
  /** Page scroll while open: follow the input, close, or leave the list alone. */
  declare scrollBehavior: 'reposition' | 'close' | 'block';
  declare hideWhenDetached: boolean;
  declare zIndex: number | undefined;
  declare animation: 'fade' | 'scale' | 'none';
  private lastPlacement = '';
  /** Helper text linked with `aria-describedby`. */
  declare hint: string;
  /** Error text linked with `aria-errormessage`; shown while `invalid`. */
  declare errorMessage: string;
  declare invalidState: boolean;
  /** Overrides of the spoken strings (`noResults`, `loading`, `error`, `selected`, `results`). */
  declare spokenMessages:
    | Partial<{
        noResults: string;
        loading: string;
        error: string;
        selected: (count: number) => string;
        results: (count: number, locale: string) => string;
      }>
    | undefined;
  declare formatResultsMessage:
    ((count: number, locale: string) => string) | undefined;
  declare ariaLabelText: string;
  declare respectReducedMotion: boolean;
  /** Grow every control to a 44px target. */
  declare touchTargetMode: boolean;
  /** Home/End move the text caret (`caret`) or jump to the first/last option (`list`). */
  declare homeEndTarget: 'caret' | 'list';
  /** Options skipped by PageUp/PageDown (default: the visible rows, at least 5). */
  declare pageJump: number | undefined;
  declare loopNavigation: boolean;
  /** What Tab does with the active option: commit it, discard it or keep the typed text. */
  declare tabBehavior: 'commit' | 'discard' | 'keep' | undefined;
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
  private baselined = false;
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
  private replaying = false;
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
  private consentGranted = true;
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
  /** Smallest width in px the input keeps while adornments collapse. */
  declare minInputWidth: number | undefined;
  private adornmentCtx(): AutoCompleteAdornmentContext {
    return {
      open: this.open,
      loading: this.requestPending,
      value: this.model.inputValue,
      disabled: this.disabled,
    };
  }
  /** Show a small panel with counts and timings (rendered rows, total, last filter time). */
  declare debugOverlay: boolean;
  /** Record every event with a sequence number and time for `getEventLog()`. */
  declare debugEvents: boolean;
  /** While the list scrolls, rows render `placeholderTemplate` instead of the (heavy) option template. */
  declare placeholderWhileScrolling: boolean;
  declare placeholderTemplate:
    ((ctx: { index: number; label: string }) => unknown) | undefined;
  /** Quiet time in ms after the last scroll before real rows return. Default 120. */
  declare scrollIdleMs: number;
  private scrolling = false;
  private scrollIdleTimer: ReturnType<typeof setTimeout> | undefined;
  private lastFilterMs = 0;
  /** What to do when the browser autofills the field: keep the text (`acceptAsText`), pick the matching option (`resolveToOption`) or `ignore` it. */
  declare autofillBehavior: 'acceptAsText' | 'resolveToOption' | 'ignore';
  /** Finds the option for autofilled text; default is a case-insensitive label match. */
  declare optionMatcher:
    ((text: string, options: readonly unknown[]) => unknown) | undefined;
  /** Sheet mode (see `mobile-mode`): header title, close button, done button, focus, animation, swipe, scroll lock, history back, detents and haptics. */
  declare sheetTitle: string;
  declare sheetCloseLabel: string;
  declare showSheetCloseButton: boolean;
  declare sheetDoneLabel: string;
  declare sheetAutoFocus: boolean;
  declare sheetRestoreFocus: boolean;
  declare sheetAnimation: 'slide' | 'fade' | 'none';
  declare sheetAnimationDuration: number;
  declare swipeToDismiss: boolean;
  declare swipeDismissThreshold: number;
  declare swipeVelocityThreshold: number;
  declare swipeHandle: 'header' | 'handle' | 'sheet';
  declare swipeFromContent: 'never' | 'whenScrolledToTop';
  declare lockBodyScroll: boolean;
  declare closeOnHistoryBack: boolean;
  declare hideKeyboardOnScroll: boolean;
  declare respectSafeArea: boolean;
  declare presentationLockWhileOpen: boolean;
  declare sheetDetents: readonly number[] | undefined;
  declare initialDetent: number;
  declare expandOnInputFocus: boolean;
  declare haptics: 'off' | 'selection' | 'threshold' | 'all';
  declare scrollIntoViewOnFocus: boolean;
  private sheetOpen = false;
  private sheetReturnFocus: Element | null = null;
  private closeReason = 'programmatic';
  private bodyOverflow = '';
  private popHandler: (() => void) | undefined;
  private detentIndex = 0;
  private swipe: { y: number; t: number; dy: number } | undefined;
  /** `fixed` positions the list against the viewport (for transformed or clipped parents); `auto` picks it. Default `absolute`. */
  declare positionStrategy: 'absolute' | 'fixed' | 'auto';
  /** Where the list is drawn: `inline`, `body` (top layer, above any clipping ancestor) or `auto` (top layer inside dialogs and transformed or clipped ancestors). */
  declare portal: 'inline' | 'body' | 'auto';
  /** Loads the strings of `locale` on demand (a dynamic `import()`); English shows until it resolves. */
  /** Builds the spoken summary of the empty-query sections from their ids, labels and counts. */
  declare emptyPanelSummary:
    | ((
        sections: readonly { id: string; label: string; count: number }[],
      ) => string)
    | undefined;
  /** `text` (default) shows labels as text; `html` renders them as HTML and needs `htmlSanitizer`. */
  declare renderMode: 'text' | 'html';
  /** Cleans an HTML label before it is rendered (for example a DOMPurify call); without it `html` falls back to text. */
  declare htmlSanitizer: ((html: string) => unknown) | undefined;
  private htmlCacheFor: unknown;
  private readonly htmlCache = new Map<string, AutoCompleteHtmlRenderResult>();
  /** CSP nonce put on the style elements the component creates (when adopted stylesheets are unavailable). */
  declare cspNonce: string | undefined;
  /** How the typed text appears in events and the debug log: `length-only`, `hash` or `none` (default). */
  declare redactQuery: AutoCompleteRedactMode;
  declare loadLocale:
    | ((
        locale: string,
      ) => Promise<import('./autocomplete-i18n.js').AutoCompleteStrings>)
    | undefined;
  /** ARIA popup type (`aria-haspopup`): `listbox` (default), `grid` for multi-column results or `dialog` for an advanced picker. */
  declare ariaPopup: 'listbox' | 'grid' | 'dialog';
  /** What the list aligns to: the field row (`wrapper`, default), the `input`, or any element. */
  declare anchorElement: 'wrapper' | 'input' | HTMLElement;
  /** Track the on-screen keyboard and expose its height as `--war-keyboard-inset`. */
  declare keyboardAware: boolean;
  /** How the list is presented: `dropdown`, a bottom `sheet`, `fullscreen`, or `auto` (sheet on narrow viewports). */
  declare presentationMode: 'popup' | 'sheet' | 'fullscreen' | 'auto';
  declare mobileBreakpoint: number;
  private presentation = 'dropdown';
  private viewportBound = false;
  /** `false` makes a select-only field: typing jumps to the next matching option instead of filtering. Default true. */
  declare editable: boolean;
  /** How long a type-to-jump buffer lives, in ms. Default 700. */
  declare typeaheadTimeout: number;
  declare typeaheadMatcher: 'prefix' | 'word-prefix';
  private jumpBuffer = '';
  private jumpTimer: ReturnType<typeof setTimeout> | undefined;
  /** Autofill mode used on coarse-pointer (touch) devices: `same` keeps `autofill`, `ghost` or `none` replaces it. */
  declare touchAutofill: 'same' | 'ghost' | 'none';
  /** Tapping the ghost hint accepts the completion. */
  declare ghostTapToAccept: boolean;
  /** Tokens that can be edited in place with F2 or a double click. Default `off`. */
  declare editableTokens: 'off' | 'created' | 'all';
  /** Ctrl/Cmd+Z in an empty input undoes the last tokenization. */
  declare undoTokenize: boolean;
  /** Pastes that split into more entries than this open a preview to confirm. */
  declare pastePreviewThreshold: number | undefined;
  private tagEditing = -1;
  private tagEditError = '';
  private tokenizeSnapshot:
    { values: readonly unknown[]; text: string } | undefined;
  protected pastePreview:
    | {
        rows: {
          text: string;
          status: 'new' | 'existing' | 'duplicate' | 'invalid';
          selected: boolean;
        }[];
      }
    | undefined;
  /** Fetches display items for selected values that are not in the loaded options; their tags show as pending meanwhile. */
  declare resolveValues:
    ((values: readonly unknown[]) => Promise<readonly unknown[]>) | undefined;
  /** What a value the resolver did not return shows as: `id` (default), `hide` or `error`. */
  declare unknownValue: 'id' | 'hide' | 'error';
  private readonly resolving = new Set<unknown>();
  /** `auto` fits as many tags as the width allows and shows `+N` for the rest; otherwise `maxVisibleTags` applies. */
  declare tagOverflow: 'wrap' | 'count' | 'auto';
  /** Width in px kept free for the input when `tag-overflow` is `auto`. Default 80. */
  declare reserveInputWidth: number;
  /** Clicking `+N` lists the hidden tags, each with a remove button. */
  declare overflowPopup: boolean;
  declare overflowPopupOpen: boolean;
  private autoVisible: number | undefined;
  private autoCount = -1;
  private autoWidth = 0;
  private tagWidths: number[] = [];
  private resizeObs: ResizeObserver | undefined;
  private dragFrom = -1;
  /** In multiple mode, give each group header a tri-state checkbox that selects or clears the whole group. */
  declare groupSelectAll: boolean;
  /** Hierarchical data; rendered as an expandable tree (each node needs the `valueField` key). */
  declare treeData: readonly unknown[] | undefined;
  /** Node field that holds the child array. Default `children`. */
  declare childrenField: string;
  /** Node field that marks a branch whose children are not loaded yet. */
  declare hasChildrenField: string | undefined;
  /** Keys of the expanded branches. */
  declare expandedNodeKeys: readonly string[];
  /** While typing: `ancestors` keeps matches under their ancestor chain, `flat` lists matches only. */
  declare treeFilterMode: 'ancestors' | 'flat';
  /** In `flat` mode, show each match's ancestor path. */
  declare showNodePath: boolean;
  declare pathSeparator: string;
  /** Which nodes can be chosen. Default `all`. */
  declare selectableNodeKind: 'all' | 'leaves' | 'branches';
  /** Overrides `selectableNodeKind` for a node. */
  declare isNodeSelectable: ((item: unknown) => boolean) | undefined;
  /** Fetches the children of a branch the first time it expands. */
  declare loadNodeChildren:
    ((item: unknown) => Promise<readonly unknown[]>) | undefined;
  private acTreeFlat: AutoCompleteTreeRow[] | undefined;
  private acTreeByItem = new Map<unknown, AutoCompleteTreeRow>();
  private acTreeLoaded = new Set<string>();
  /** Scope chips above the list; each narrows the options to `scopeField === id`. */
  declare scopes: readonly AutoCompleteScope[] | undefined;
  /** The chosen scope id; empty means all. */
  declare activeScope: string;
  /** Option field (dot path) that holds the scope id. Default `scope`. */
  declare scopeField: string;
  /** Show the number of matches on each chip. */
  declare showScopeCounts: boolean;
  /** Typed prefixes that pick a scope, as `{ '@': 'people' }`. */
  declare scopePrefixes: Readonly<Record<string, string>> | undefined;
  /** Remove the scope prefix from the text used for matching. Default true. */
  declare stripPrefixFromQuery: boolean;
  /** Custom match ranges for the highlight: `[start, end)` pairs into the label. Overrides the built-in matching. */
  declare highlighter:
    | ((label: string, query: string) => readonly (readonly [number, number])[])
    | undefined;
  /** Wrap each label in a `bdi` so mixed-direction text cannot reorder its surroundings. */
  declare isolateBidi: boolean;
  declare matchMode: 'contains' | 'startsWith';
  declare caseSensitive: boolean;
  declare ignoreWidth: boolean;
  declare collapseWhitespace: boolean;
  declare noTrimQuery: boolean;
  declare locale: string | undefined;
  declare fuzzyThreshold: number | undefined;
  declare fuzzyMaxDistance: number | undefined;
  declare maxResults: number | undefined;
  /** Option fields searched: `label`, `description` and/or `value`. Default `['label']`. */
  declare searchFields:
    readonly ('label' | 'description' | 'value')[] | undefined;
  /** Weight per entry of `searchFields`, same order. */
  declare fieldWeights: readonly number[] | undefined;
  /** Order matches by relevance (default true); false keeps the source order. */
  declare sortByScore: boolean;
  declare sortComparer:
    | ((
        a: import('@warlockcode/warui-core').SearchHit<unknown>,
        b: import('@warlockcode/warui-core').SearchHit<unknown>,
      ) => number)
    | undefined;
  /** Replaces the built-in matching: return true to keep the option for the typed text. */
  declare filterFn: WarAutocompleteFilterFn | undefined;
  declare normalizer:
    | import('@warlockcode/warui-core').Normalizer
    | readonly import('@warlockcode/warui-core').Normalizer[]
    | undefined;
  declare normalizerPosition: 'before' | 'after' | undefined;
  /** How many options matched the last typed text, before `maxResults` cut the list. */
  totalMatches = 0;
  declare virtualScroll: boolean;
  /** Prefix for generated ids (listbox, options, groups). */
  declare idPrefix: string;
  declare itemHeight: number;
  /** Height in pixels of one option when rows differ (rich templates); `virtual-scroll` then uses variable heights. */
  declare getOptionHeight:
    ((item: unknown, index: number) => number) | undefined;
  /** Height used for rows that `getOptionHeight` does not size. Defaults to `itemHeight`. */
  declare estimatedOptionHeight: number | undefined;
  private axisCache:
    { results: readonly unknown[]; key: string; axis: VirtualAxis } | undefined;
  declare listHeight: number;
  declare overscan: number;
  declare protected listScroll: number;
  /** Option field (or function) that names each option's group. Headers are not focusable. */
  declare groupBy:
    | string
    | readonly string[]
    | ((item: unknown) => string | null | undefined)
    | undefined;
  declare loadingText: string;
  declare errorText: string;
  declare protected open: boolean;
  declare private tick: number;
  declare loadingDelay: number;
  declare listMaxHeight: number | undefined;
  declare popupGap: number | undefined;
  declare openOnFocus: boolean;
  declare clickToggle: boolean;
  declare selectOnTab: boolean;
  declare iconField: string | undefined;
  declare metaField: string | undefined;
  declare dividers: boolean;
  declare headerText: string;
  declare footerText: string;
  declare disabledReasonField: string | undefined;
  declare truncate: boolean;
  declare popupPlacement: 'bottom' | 'top';
  declare listWidth: 'match' | 'auto' | 'min';
  declare inputRateMode: 'debounce' | 'throttle';
  declare throttleEdges: 'both' | 'leading' | 'trailing';
  declare retryText: string;
  declare retryAttempts: number;
  declare retryBaseMs: number;
  declare timeoutMs: number;
  declare cancelOnClose: boolean;
  /** Adapt the debounce to the observed latency of `dataSource`. */
  declare adaptiveDebounce:
    { minMs: number; maxMs: number; factor?: number } | undefined;
  declare pageSize: number;
  declare loadMode: 'scroll' | 'button';
  declare loadThreshold: number;
  declare loadMoreText: string;
  declare loadingMoreText: string;
  declare endText: string;
  declare showTotal: boolean;
  /** Identity of an item; a page never repeats an item with the same key. */
  declare dedupeKey: ((item: unknown) => unknown) | undefined;

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private readonly serial = ++nextId;
  private idCache: { key: string; value: string } | undefined;

  /** Base of every generated id: the element's `id`, else `idPrefix`-n, else a serial. */
  protected get uid(): string {
    const key = `${this.id}|${this.idPrefix}`;
    if (this.idCache?.key === key) return this.idCache.value;
    let value: string;
    if (this.id) value = this.id;
    else if (this.idPrefix) {
      const n = (prefixed.get(this.idPrefix) ?? 0) + 1;
      prefixed.set(this.idPrefix, n);
      value = `${this.idPrefix}-${n}`;
    } else value = `war-autocomplete-${this.serial}`;
    this.idCache = { key, value };
    return value;
  }

  /** The DOM id of an option. Subclasses may derive it from the option's key. */
  protected optionDomId(option: OptionItem<unknown>): string {
    return `${this.uid}-opt-${option.id}`;
  }
  protected optionModel = new OptionModel<unknown>([]);
  protected engine = new SearchEngine<unknown>(this.optionModel);
  protected results: readonly OptionItem<unknown>[] = [];
  protected readonly tracker = new ActiveTracker<unknown>({
    same: (a, b) =>
      this.trackBy
        ? this.trackBy(a.item) === this.trackBy(b.item)
        : this.optionModel.sameOption(a, b),
  });
  protected typed = false;
  protected announcement = '';
  private lastRange = '';
  protected readonly matchRanges = new Map<string, [number, number][]>();
  private groupModel: GroupModel<unknown> | undefined;
  protected groupRows: readonly GroupRow<unknown>[] | undefined;
  protected source: AsyncSource<unknown> | undefined;
  private unsubscribeSource: (() => void) | undefined;
  private sourceItems: readonly unknown[] | undefined;
  protected syncingValue = false;
  protected readonly model: ValueModel<unknown>;

  constructor() {
    super();
    this.options = [];
    this.value = '';
    this.placeholder = '';
    this.label = '';
    this.name = '';
    this.disabled = false;
    this.readonly = false;
    this.required = false;
    this.clearable = false;
    this.allowCustom = false;
    this.minLength = 0;
    this.sortByScore = true;
    this.collapseWhitespace = true;
    this.escapeBehavior = 'close-only';
    this.blurBehavior = 'revert';
    this.match = 'substring';
    this.ignoreDiacritics = false;
    this.autoHighlight = false;
    this.noResultsText = 'No results';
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
    this.minInputWidth = undefined;
    this.debugOverlay = false;
    this.debugEvents = false;
    this.placeholderWhileScrolling = false;
    this.placeholderTemplate = undefined;
    this.scrollIdleMs = 120;
    this.autofillBehavior = 'acceptAsText';
    this.optionMatcher = undefined;
    this.sheetTitle = '';
    this.sheetCloseLabel = 'Close';
    this.showSheetCloseButton = true;
    this.sheetDoneLabel = '';
    this.sheetAutoFocus = true;
    this.sheetRestoreFocus = true;
    this.sheetAnimation = 'slide';
    this.sheetAnimationDuration = 250;
    this.respectReducedMotion = true;
    this.swipeToDismiss = false;
    this.swipeDismissThreshold = 80;
    this.swipeVelocityThreshold = 0.5;
    this.swipeHandle = 'header';
    this.swipeFromContent = 'never';
    this.lockBodyScroll = false;
    this.closeOnHistoryBack = false;
    this.hideKeyboardOnScroll = false;
    this.respectSafeArea = true;
    this.presentationLockWhileOpen = false;
    this.sheetDetents = undefined;
    this.initialDetent = 0;
    this.expandOnInputFocus = false;
    this.haptics = 'off';
    this.scrollIntoViewOnFocus = false;
    this.positionStrategy = 'absolute';
    this.portal = 'inline';
    this.loadLocale = undefined;
    this.renderMode = 'text';
    this.htmlSanitizer = undefined;
    this.cspNonce = undefined;
    this.redactQuery = 'none';
    this.emptyPanelSummary = undefined;
    this.ariaPopup = 'listbox';
    this.anchorElement = 'wrapper';
    this.keyboardAware = false;
    this.presentationMode = 'popup';
    this.mobileBreakpoint = 640;
    this.editable = true;
    this.typeaheadTimeout = 700;
    this.typeaheadMatcher = 'prefix';
    this.touchAutofill = 'same';
    this.ghostTapToAccept = false;
    this.editableTokens = 'off';
    this.undoTokenize = false;
    this.pastePreviewThreshold = undefined;
    this.resolveValues = undefined;
    this.unknownValue = 'id';
    this.tagOverflow = 'wrap';
    this.reserveInputWidth = 80;
    this.overflowPopup = false;
    this.overflowPopupOpen = false;
    this.groupSelectAll = false;
    this.treeData = undefined;
    this.childrenField = 'children';
    this.hasChildrenField = undefined;
    this.expandedNodeKeys = [];
    this.treeFilterMode = 'ancestors';
    this.showNodePath = false;
    this.pathSeparator = ' / ';
    this.selectableNodeKind = 'all';
    this.isNodeSelectable = undefined;
    this.loadNodeChildren = undefined;
    this.scopes = undefined;
    this.activeScope = '';
    this.scopeField = 'scope';
    this.showScopeCounts = false;
    this.scopePrefixes = undefined;
    this.stripPrefixFromQuery = true;
    this.highlighter = undefined;
    this.isolateBidi = false;
    this.virtualScroll = false;
    this.idPrefix = '';
    this.itemHeight = 32;
    this.getOptionHeight = undefined;
    this.estimatedOptionHeight = undefined;
    this.listHeight = 320;
    this.overscan = 5;
    this.listScroll = 0;
    this.groupBy = undefined;
    this.loadingText = 'Loading…';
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
    this.asyncDebounce = 300;
    this.errorTiming = 'blur';
    this.totalCountKind = 'exact';
    this.preserveScrollOnLoad = true;
    this.memoizeFilter = false;
    this.filterCacheSize = 50;
    this.filterDelayMs = 0;
    this.lazyMount = false;
    this.enableMetrics = false;
    this.metricsSampleRate = 1;
    this.scrollRestoration = false;
    this.listPlacement = 'bottom-start';
    this.flip = true;
    this.flipMinSpace = 0;
    this.shift = true;
    this.collisionPadding = 8;
    this.fitToAvailableSpace = false;
    this.minPopupHeight = 80;
    this.scrollBehavior = 'reposition';
    this.hideWhenDetached = false;
    this.animation = 'none';
    this.hint = '';
    this.errorMessage = '';
    this.invalidState = false;
    this.ariaLabelText = '';
    this.touchTargetMode = false;
    this.homeEndTarget = 'list';
    this.loopNavigation = true;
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
    this.localRefinement = false;
    this.fallbackGroupLabel = 'Other';
    this.hideFallbackGroup = false;
    this.emptyGroupMode = 'hide';
    this.collapsibleGroups = false;
    this.persistGroupState = false;
    this.stateKey = 'war-autocomplete-groups';
    this.expandOnMatch = true;
    this.showGroupCount = false;
    this.showMoreText = 'Show more';
    this.stickyGroupHeaders = false;
    this.selectedIndicator = false;
    this.avatarShape = 'circle';
    this.dedupeInFlight = true;
    this.prefetchOnFocus = false;
    this.prefetchOnHover = false;
    this.prefetchQuery = '';
    this.offlineText = 'Offline: showing saved results';
    this.errorText = 'Could not load results';
    this.open = false;
    this.tick = 0;
    this.loadingDelay = 0;
    this.openOnFocus = false;
    this.clickToggle = false;
    this.selectOnTab = false;
    this.dividers = false;
    this.headerText = '';
    this.footerText = '';
    this.truncate = false;
    this.popupPlacement = 'bottom';
    this.listWidth = 'match';
    this.inputRateMode = 'debounce';
    this.throttleEdges = 'both';
    this.retryText = 'Retry';
    this.retryAttempts = 0;
    this.retryBaseMs = 200;
    this.timeoutMs = 0;
    this.cancelOnClose = false;
    this.adaptiveDebounce = undefined;
    this.pageSize = 0;
    this.loadMode = 'scroll';
    this.loadThreshold = 48;
    this.loadMoreText = 'Load more';
    this.loadingMoreText = 'Loading more…';
    this.endText = '';
    this.showTotal = false;
    this.dedupeKey = undefined;
    this.model = new ValueModel<unknown>({
      ...this.modelProps(),
      onValueChange: (value, detail) => this.handleValueChange(value, detail),
      onInputValueChange: (text, { reason }) => {
        this.emit('input', { text, reason });
      },
    });
    this.model.subscribe(() => {
      this.tick++;
      this.syncForm();
    });
  }

  /** A request is pending. */
  get requestPending(): boolean {
    return this.source?.loading ?? false;
  }

  /** The source has more pages to load. */
  get hasMore(): boolean {
    return this.source?.hasMore ?? false;
  }

  /** The total reported by the source, when known. */
  get total(): number | undefined {
    return this.source?.total;
  }

  /** Loads the next page (paged `dataSource`). */
  loadMore(): void {
    this.source?.loadMore();
  }

  /** Repeats the last request. */
  retry(): void {
    this.source?.retry();
  }

  /** Aborts the pending request. */
  cancelPending(): void {
    this.source?.cancel();
  }

  /** The committed value, or `null` when empty. */
  get selectedValue(): unknown {
    return this.model.value;
  }

  /** Text currently in the input. Setting it replaces the text silently (no `war-input`). */
  get inputValue(): string {
    return this.model.inputValue;
  }

  set inputValue(text: string) {
    if (text === undefined || text === null) return;
    this.typed = false;
    this.model.setInputValue(String(text), { emitEvent: false });
  }

  /** The value differs from the baseline (judged with `compareWith`); typing alone never sets it. */
  get dirty(): boolean {
    return this.model.dirty;
  }

  /** The field blurred at least once since `markAsUntouched()`. */
  get touched(): boolean {
    return this.model.touched;
  }

  get pristine(): boolean {
    return !this.model.dirty;
  }

  markAsPristine(): void {
    this.model.markAsPristine();
  }

  markAsUntouched(): void {
    this.model.markAsUntouched();
  }

  /** The option matching the committed value, if it is in the list. */
  get selectedOption(): unknown {
    return this.optionModel.selectedItem(this.model.value);
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  /** "N results available" with locale-aware plural rules and number format. */
  protected resultsMessage(count: number): string {
    const locale = this.locale ?? (this.lang || 'en');
    if (this.formatResultsMessage)
      return this.formatResultsMessage(count, locale);
    if (this.spokenMessages?.results)
      return this.spokenMessages.results(count, locale);
    let safe = 'en';
    try {
      safe = Intl.NumberFormat.supportedLocalesOf(locale)[0] ?? 'en';
    } catch {
      safe = 'en';
    }
    const n = new Intl.NumberFormat(safe).format(count);
    return new Intl.PluralRules(safe).select(count) === 'one'
      ? `${n} result available`
      : `${n} results available`;
  }

  private get describedBy(): string | undefined {
    const ids = [
      this.hint ? `${this.uid}-hint` : '',
      this.shownError ? `${this.uid}-error` : '',
    ].filter(Boolean);
    return ids.length > 0 ? ids.join(' ') : undefined;
  }

  /** Opens the list. */
  show(): void {
    this.setOpen(true);
  }

  /** Closes the list. */
  hide(): void {
    this.setOpen(false);
  }

  /** Clears the value and the text. */
  clear(): void {
    if (this.multiple) {
      this.multiModel.clear();
      this.resetQuery();
      return;
    }
    this.model.clear();
  }

  override focus(options?: FocusOptions): void {
    this.input?.focus(options);
  }

  formResetCallback(): void {
    this.model.reset();
    this.multiState?.reset();
    this.typed = false;
    if (this.initialValue) this.value = this.initialValue;
  }

  formDisabledCallback(disabled: boolean): void {
    this.model.update({ disabled: disabled || this.disabled });
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.model.restore(state);
  }

  protected get input(): HTMLInputElement | null {
    return this.renderRoot.querySelector<HTMLInputElement>('[part=input]');
  }

  protected modelProps(): import('@warlockcode/warui-core').ValueModelProps<unknown> {
    return {
      getOptionLabel: (value: unknown) =>
        this.optionModel.find(value)?.label ??
        (typeof value === 'string' ? value : String(value)),
      allowCustomValue: this.freeText,
      ...(this.compareWith ? { compareWith: this.compareWith } : {}),
      ...(this.beforeValueChange
        ? { beforeValueChange: this.beforeValueChange }
        : {}),
      ...(this.parseInput ? { parseInput: this.parseInput } : {}),
      ...(this.deserializeValue
        ? { deserializeValue: this.deserializeValue }
        : {}),
      ...(this.vetoTimeoutMs !== undefined
        ? { vetoTimeoutMs: this.vetoTimeoutMs }
        : {}),
      onStateChange: (state: { dirty: boolean; touched: boolean }) =>
        this.emit('state-change', state),
      onCleared: (detail: { hadValue: boolean }) =>
        this.emit('cleared', detail),
      escapeBehavior: this.escapeBehavior,
      blurBehavior: this.blurBehavior,
      clearable: this.clearable,
      readOnly: this.readonly,
      disabled: this.disabled,
      required: this.required,
      name: this.name,
      findOptionByLabel: (text: string) => {
        const folded = text.trim().toLowerCase();
        const hit = this.optionModel.options.find(
          (o) => o.label.toLowerCase() === folded && !o.disabled,
        );
        return hit ? this.optionModel.committedOf(hit) : undefined;
      },
    };
  }

  protected handleValueChange(
    value: unknown,
    detail: ValueChangeDetail<unknown>,
  ): void {
    this.syncingValue = true;
    this.value =
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean'
        ? String(value)
        : '';
    this.syncingValue = false;
    this.typed = false;
    if (!this.replaying) {
      this.undoStack.push(this.lastCommitted);
      if (this.undoStack.length > 100) this.undoStack.shift();
      this.redoStack = [];
    }
    this.lastCommitted = this.value;
    this.afterEdit();
    this.emit('change', { value, reason: detail.reason });
  }

  private readonly onConnectivity = (): void => {
    const online = this.isOffline ? !this.isOffline() : navigator.onLine;
    this.emit('connectivity-change', { online });
    this.requestUpdate();
    if (online && this.source?.offlineFallback) this.source.refresh();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener('scroll', this.onScrollOrResize, true);
    window.addEventListener('resize', this.onScrollOrResize);
    window.addEventListener('online', this.onConnectivity);
    window.addEventListener('offline', this.onConnectivity);
    this.initialValue ??= this.value;
    if (this.effectiveDataSource() && !this.source) this.setupSource();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('scroll', this.onScrollOrResize, true);
    window.removeEventListener('resize', this.onScrollOrResize);
    window.removeEventListener('online', this.onConnectivity);
    window.removeEventListener('offline', this.onConnectivity);
    this.teardownSource();
    this.resizeObs?.disconnect();
    if (this.storageSync)
      window.removeEventListener('storage', this.storageSync);
    this.storageSync = undefined;
    this.viewportOff?.();
    this.resizeObs = undefined;
  }

  private setupSource(): void {
    this.teardownSource();
    const dataSource = this.effectiveDataSource();
    if (!dataSource) return;
    const source = new (autoCompleteFeature('async').AsyncSource)<unknown>({
      dataSource,
      debounceMs: this.debounce,
      minLength: this.minLength,
      ...this.asyncOptions(),
      ...this.sourceOptionsOverride(),
    });
    this.source = source;
    this.unsubscribeSource = source.subscribe(() => this.requestUpdate());
  }

  /** Async source options set through attributes of this element. */
  private asyncOptions(): Partial<
    import('@warlockcode/warui-core').AsyncSourceOptions<unknown>
  > {
    const edges = this.throttleEdges;
    return {
      loadingDelayMs: this.loadingDelay,
      inputRateMode:
        this.inputRateMode === 'throttle' ? 'throttle' : 'debounce',
      throttleLeading: edges !== 'trailing',
      throttleTrailing: edges !== 'leading',
      ...(this.timeoutMs > 0 ? { timeoutMs: this.timeoutMs } : {}),
      ...(this.retryAttempts > 0
        ? { retry: { attempts: this.retryAttempts, baseMs: this.retryBaseMs } }
        : {}),
      ...(this.pageSize > 0 ? { pageSize: this.pageSize } : {}),
      ...(this.adaptiveDebounce
        ? { adaptiveDebounce: this.adaptiveDebounce }
        : {}),
      ...(this.dedupeKey ? { dedupeKey: this.dedupeKey } : {}),
      ...(this.cache && !this.sensitive
        ? {
            cache: {
              ...(this.cache === true ? {} : this.cache),
              store: this.buildCacheStore(),
            },
          }
        : {}),
      ...(this.dedupeInFlight ? {} : { dedupe: false }),
      ...(this.localRefinement ? { refine: this.refineLocally } : {}),
      ...(this.isOffline ? { isOffline: this.isOffline } : {}),
      ...(this.announcements?.messages
        ? { messages: this.announcements.messages }
        : {}),
      ...(this.cacheKey ? { cacheKey: this.cacheKey } : {}),
      ...(this.streamMode ? { streamMode: this.streamMode } : {}),
      ...(this.staleWhileRevalidate ? { staleWhileRevalidate: true } : {}),
      onBatchReceived: ({ count }) => {
        this.emit('batch', { count });
      },
      onSourceComplete: () => {
        this.emit('source-complete', {});
      },
      onLoadingChange: (loading) => {
        this.emit('loading-change', { loading });
      },
      onRequestStart: ({ query }) => {
        this.emit('request', { phase: 'start', query });
      },
      onRequestEnd: ({ query, ok }) => {
        this.emit('request', { phase: 'end', query, ok });
      },
      onRequestError: ({ query }) => {
        this.emit('request', { phase: 'error', query, ok: false });
      },
    };
  }

  /** `dataSource`, or the one built from `adapter` + `hooks` + `extraParams`. */
  private effectiveDataSource():
    NonNullable<WarAutocomplete['dataSource']> | undefined {
    if (this.dataSource) return this.mapGroups(this.dataSource);
    if (!this.adapter) return undefined;
    const adapter = this.hooks
      ? autoCompleteFeature('async').withHooks(this.adapter, this.hooks)
      : this.adapter;
    return autoCompleteFeature('async').adapterDataSource<unknown>(
      adapter,
      () => ({
        ...(this.extraParams ? { extraParams: this.extraParams } : {}),
      }),
    );
  }

  private mapGroups(
    ds: NonNullable<WarAutocomplete['dataSource']>,
  ): NonNullable<WarAutocomplete['dataSource']> {
    const map = this.groupsResponseMapper;
    const locale = this.locale;
    if (!map && !locale) return ds;
    return (async (ctx: Parameters<typeof ds>[0]) => {
      // With `locale` set the source also receives `locale` and `normalizedQuery`.
      const res = await ds(
        locale
          ? ({
              ...ctx,
              locale,
              normalizedQuery: ctx.query
                .normalize('NFKC')
                .toLocaleLowerCase(locale),
            } as typeof ctx)
          : ctx,
      );
      if (!map) return res;
      return Array.isArray(res)
        ? map(res as readonly unknown[])
        : { ...res, items: map((res as { items: readonly unknown[] }).items) };
    }) as typeof ds;
  }

  /** The failure of the last request, if any. */
  get requestError(): unknown {
    return this.source?.error;
  }

  /** The highlighted item, or `undefined`. */
  get activeItem(): unknown {
    return this.tracker.active?.item;
  }

  private buildCacheStore(): AutoCompleteCacheStore<Page<unknown>> {
    const options = this.cache === true || !this.cache ? {} : this.cache;
    this.cacheStore = autoCompleteCacheStore<Page<unknown>>({
      ...(options.maxEntries !== undefined
        ? { maxEntries: options.maxEntries }
        : {}),
      ...(options.ttlMs !== undefined ? { ttlMs: options.ttlMs } : {}),
      ...(this.cacheNamespace ? { namespace: this.cacheNamespace } : {}),
      ...(this.cacheAdapter ? { adapter: this.cacheAdapter } : {}),
      onHit: (key) => this.emit('cache-hit', { key }),
      onSet: (key) => this.emit('cache-set', { key }),
      onInvalidated: (keys) => this.emit('cache-invalidated', { keys }),
    });
    return this.cacheStore;
  }

  private readonly refineLocally = (
    items: readonly unknown[],
    query: string,
  ): readonly unknown[] => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) =>
      (this.itemToString
        ? this.itemToString(item)
        : String(
            typeof item === 'object' && item && this.textField
              ? (item as Record<string, unknown>)[this.textField]
              : item,
          )
      )
        .toLowerCase()
        .includes(needle),
    );
  };

  /** Invalidates cached queries by key or predicate; returns how many were dropped. */
  invalidateCache(match: string | ((key: string) => boolean)): number {
    return this.cacheStore?.invalidate(match) ?? 0;
  }

  /** Loads a query into the cache without showing it (needs `cache`). */
  prefetch(query = this.prefetchQuery): void {
    this.source?.prefetch(query);
  }

  /** The visible results come from the cache because the network is unavailable. */
  get offlineFallback(): boolean {
    return this.source?.offlineFallback ?? false;
  }

  /** Drops every cached query result. */
  clearCache(): void {
    this.source?.clearCache();
  }

  /** Drops the cache and refetches the current query. */
  refresh(): void {
    this.source?.refresh();
  }

  /** Streaming: a batch has arrived and the source has not finished. */
  get partialLoading(): boolean {
    return this.source?.partialLoading ?? false;
  }

  /** Cached results are shown while a refetch runs. */
  get revalidating(): boolean {
    return this.source?.revalidating ?? false;
  }

  private teardownSource(): void {
    this.unsubscribeSource?.();
    this.unsubscribeSource = undefined;
    this.source?.dispose();
    this.source = undefined;
    this.sourceItems = undefined;
  }

  /** More options for the async source. */
  protected sourceOptionsOverride(): Partial<
    import('@warlockcode/warui-core').AsyncSourceOptions<unknown>
  > {
    return {};
  }

  /** Content at the top and bottom of the list. */
  protected renderListStart(): unknown {
    return html`${this.renderSheetHeader()}${this.renderPastePreview()}${this.renderScopes()}`;
  }

  private scopeCountMap: Record<string, number> = {};

  /** Chooses a scope chip (empty string for all) and fires `scope-change`. */
  setScope(id: string): void {
    if (id === this.activeScope) return;
    this.activeScope = id;
    this.emit('scope-change', { scope: id });
    this.requestUpdate();
  }

  private renderScopes(): unknown {
    if (!this.scopes || this.scopes.length === 0) return nothing;
    const all: AutoCompleteScope[] = [{ id: '', label: 'All' }, ...this.scopes];
    return html`<div part="scopes" role="group" aria-label="Scope">
      ${all.map((s) => {
        const count = s.id ? this.scopeCountMap[s.id] : undefined;
        return html`<button
          part=${this.activeScope === s.id ? 'scope scope-active' : 'scope'}
          type="button"
          tabindex="-1"
          aria-pressed=${String(this.activeScope === s.id)}
          @mousedown=${(e: Event) => e.preventDefault()}
          @click=${() => this.setScope(s.id)}
        >
          ${s.label}${count === undefined ? nothing : html` <span part="scope-count">${count}</span>`}
        </button>`;
      })}
    </div>`;
  }

  protected renderListEnd(): unknown {
    return nothing;
  }

  /** Shown when nothing matches. */
  protected renderEmpty(): unknown {
    return this.noResultsText;
  }

  /** Extra part names of one option. */
  protected optionParts(option: OptionItem<unknown>): string {
    void option;
    return '';
  }

  protected renderGroupHeader(header: GroupHeaderRow): unknown {
    if (this.displayNamesType && !this.groupHeaderTemplate)
      return autoCompleteDisplayName(
        header.label,
        this.displayNamesType,
        this.locale,
      );
    if (this.groupHeaderTemplate)
      return this.groupHeaderTemplate({
        key: header.key,
        label: header.label,
        count: header.count,
        total: header.total,
      });
    return header.label;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('treeData') || changed.has('childrenField'))
      this.acSyncTree();
    if (changed.has('preset')) this.applyPreset();
    if (changed.has('testMode') && this.testMode) {
      this.debounce = 0;
      this.animation = 'none';
    }
    if ((changed as Map<string, unknown>).has('plugins')) this.syncPlugins();
    if (
      changed.has('recentSearches') ||
      changed.has('sensitive') ||
      changed.has('piiFilter') ||
      changed.has('emptyQuery') ||
      changed.has('suggestionProviders') ||
      changed.has('suggestionContext')
    ) {
      this.ensureSections();
      this.refreshSections();
    }
    if (changed.has('locale') && this.locale) this.applyLocaleStrings();
    if (
      changed.has('dataSource') ||
      changed.has('debounce') ||
      changed.has('minLength') ||
      changed.has('loadingDelay') ||
      changed.has('inputRateMode') ||
      changed.has('throttleEdges') ||
      changed.has('timeoutMs') ||
      changed.has('retryAttempts') ||
      changed.has('retryBaseMs') ||
      changed.has('pageSize') ||
      changed.has('adaptiveDebounce') ||
      changed.has('dedupeKey') ||
      changed.has('adapter') ||
      changed.has('groupsResponseMapper') ||
      changed.has('locale') ||
      changed.has('hooks') ||
      changed.has('cache') ||
      changed.has('cacheAdapter') ||
      changed.has('cacheNamespace') ||
      changed.has('localRefinement') ||
      changed.has('dedupeInFlight') ||
      changed.has('isOffline') ||
      changed.has('announcements') ||
      changed.has('cacheKey') ||
      changed.has('streamMode') ||
      changed.has('staleWhileRevalidate')
    ) {
      if (this.effectiveDataSource()) this.setupSource();
      else this.teardownSource();
    }
    let asyncItems = this.source?.results;
    if (
      asyncItems &&
      this.maxLoadedItems !== undefined &&
      asyncItems.length > this.maxLoadedItems
    ) {
      const drop = asyncItems.length - this.maxLoadedItems;
      if (this.evictSrc !== asyncItems) {
        this.evictSrc = asyncItems;
        this.evictSlice = asyncItems.slice(drop);
      }
      asyncItems = this.evictSlice ?? asyncItems;
      if (drop !== this.evictedTotal) {
        this.evictedTotal = drop;
        this.emit('page-evicted', { count: drop });
      }
    }
    const asyncChanged =
      this.source !== undefined && asyncItems !== this.sourceItems;
    if (asyncChanged) this.sourceItems = asyncItems;
    const rebuild =
      asyncChanged ||
      changed.has('options') ||
      changed.has('textField') ||
      changed.has('textAccessor') ||
      changed.has('valueAccessor') ||
      changed.has('itemToString') ||
      changed.has('valueField') ||
      changed.has('descriptionField') ||
      changed.has('disabledField') ||
      changed.has('isOptionDisabled') ||
      changed.has('searchFields');
    if (rebuild) {
      this.optionModel = new OptionModel<unknown>(
        this.source ? (asyncItems ?? []) : this.optionItems(),
        this.optionConfig(),
      );
      this.engine = new SearchEngine<unknown>(this.optionModel);
    }
    if (
      rebuild ||
      changed.has('memoizeFilter') ||
      changed.has('match') ||
      changed.has('ignoreDiacritics') ||
      changed.has('minLength') ||
      changed.has('matchMode') ||
      changed.has('caseSensitive') ||
      changed.has('ignoreWidth') ||
      changed.has('collapseWhitespace') ||
      changed.has('noTrimQuery') ||
      changed.has('locale') ||
      changed.has('fuzzyThreshold') ||
      changed.has('fuzzyMaxDistance') ||
      changed.has('fieldWeights') ||
      changed.has('sortByScore') ||
      changed.has('sortComparer') ||
      changed.has('normalizer') ||
      changed.has('normalizerPosition')
    ) {
      this.engine.update({
        strategy: this.match,
        ignoreDiacritics: this.ignoreDiacritics,
        minQueryLength: 0,
        matchMode: this.matchMode === 'startsWith' ? 'startsWith' : 'contains',
        caseSensitive: this.caseSensitive,
        ignoreWidth: this.ignoreWidth,
        collapseWhitespace: this.collapseWhitespace,
        trim: !this.noTrimQuery,
        rank: this.sortByScore,
        ...(this.locale ? { locale: this.locale } : {}),
        ...(this.fuzzyThreshold !== undefined
          ? { fuzzyThreshold: this.fuzzyThreshold }
          : {}),
        ...(this.fuzzyMaxDistance !== undefined
          ? { maxDistance: this.fuzzyMaxDistance }
          : {}),
        ...(this.fieldWeights ? { fieldWeights: this.fieldWeights } : {}),
        ...(this.sortComparer ? { sortComparer: this.sortComparer } : {}),
        ...(this.normalizer ? { normalizer: this.normalizer } : {}),
        ...(this.normalizerPosition
          ? { normalizerPosition: this.normalizerPosition }
          : {}),
      });
    }
    this.model.update(this.modelProps());
    if (changed.has('value') && !this.syncingValue) {
      const next = this.optionModel.options.find(
        (o) => String(o.value) === this.value,
      );
      this.model.setValue(
        this.value === ''
          ? null
          : next
            ? this.optionModel.committedOf(next)
            : this.value,
        { emitEvent: false },
      );
      if (!this.baselined) {
        this.baselined = true;
        this.model.markAsPristine();
        if (this.defaultInputValue) {
          this.model.setInputValue(this.defaultInputValue, {
            emitEvent: false,
          });
        }
      }
    } else if (rebuild && this.value !== '') {
      const next = this.optionModel.options.find(
        (o) => String(o.value) === this.value,
      );
      if (next)
        this.model.setValue(this.optionModel.committedOf(next), {
          emitEvent: false,
        });
    }
    if (rebuild || changed.size > 1) this.memoStore?.clear();
    if (!this.filterPending) this.results = this.computeResults();
    this.tracker.update(this.results);
    if (
      this.open &&
      this.autoHighlight &&
      this.tracker.index < 0 &&
      this.results.length > 0
    ) {
      this.tracker.setActiveIndex(0);
    }
    const asyncState = this.source?.state;
    this.announcement =
      this.announcements?.enabled === false
        ? ''
        : this.open && this.source && this.announcements
          ? this.source.announcement
          : this.open
            ? asyncState === 'loading'
              ? (this.spokenMessages?.loading ?? this.loadingText)
              : this.source?.loadingMoreItems
                ? this.loadingMoreText
                : asyncState === 'error'
                  ? (this.spokenMessages?.error ?? this.errorText)
                  : this.results.length === 0
                    ? (this.spokenMessages?.noResults ?? this.noResultsText)
                    : this.resultsMessage(this.results.length)
            : '';
  }

  /** How raw items become options. */
  protected optionConfig(): import('@warlockcode/warui-core').OptionModelConfig<unknown> {
    return {
      ...(this.textAccessor ? { textAccessor: this.textAccessor } : {}),
      ...(this.valueAccessor ? { valueAccessor: this.valueAccessor } : {}),
      ...(this.itemToString ? { itemToString: this.itemToString } : {}),
      ...(this.textField ? { textField: this.textField } : {}),
      ...(this.valueField ? { valueField: this.valueField } : {}),
      ...(this.descriptionField
        ? { descriptionField: this.descriptionField }
        : {}),
      ...(this.disabledField ? { disabledField: this.disabledField } : {}),
      ...(this.isOptionDisabled
        ? { disabledAccessor: this.isOptionDisabled }
        : {}),
      ...(this.searchFields ? { filterFields: this.searchFields } : {}),
    };
  }

  /** Whether the option is part of the committed value. */
  protected isSelected(option: OptionItem<unknown>): boolean {
    if (this.multiple)
      return this.multiModel.has(this.optionModel.committedOf(option));
    return this.optionModel.isSelected(option, this.model.value);
  }

  /** Role of the popup element and value of `aria-haspopup`. */
  protected get popupRole(): string {
    return this.ariaPopup;
  }

  /** Id the input points to with `aria-activedescendant`. */
  protected activeDescendant(active: OptionItem<unknown>): string {
    return this.optionDomId(active);
  }

  /** Lets a subclass draw the rows itself (tree, grid). `undefined` keeps the default. */
  protected renderCustomRows(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ): unknown {
    void results;
    void active;
    return undefined;
  }

  /** The items the option model is built from. */
  protected optionItems(): readonly unknown[] {
    return this.options;
  }

  private acSyncTree(): void {
    if (!this.treeData) {
      this.acTreeFlat = undefined;
      this.acTreeByItem = new Map();
      return;
    }
    this.acTreeFlat = autoCompleteFeature('tree').autoCompleteFlattenTree(
      this.treeData,
      {
        childrenField: this.childrenField,
        keyField: this.valueField || 'id',
        labelField: this.textField || 'label',
        hasChildrenField: this.hasChildrenField,
      },
    );
    this.acTreeByItem = new Map(this.acTreeFlat.map((r) => [r.item, r]));
    this.options = this.acTreeFlat.map((r) => r.item);
  }

  private acTreeVisible(
    flat: readonly OptionItem<unknown>[],
    query: string,
  ): readonly OptionItem<unknown>[] {
    const rows = this.acTreeFlat ?? [];
    const matched =
      query.trim() === ''
        ? undefined
        : new Set(
            flat.flatMap((o) => {
              const r = this.acTreeByItem.get(o.item);
              return r ? [r.key] : [];
            }),
          );
    const keep = new Set(
      autoCompleteFeature('tree')
        .autoCompleteVisibleTreeRows(
          rows,
          new Set(this.expandedNodeKeys),
          matched,
          this.treeFilterMode,
        )
        .map((r) => r.key),
    );
    return this.optionModel.options.filter((o) => {
      const r = this.acTreeByItem.get(o.item);
      return r !== undefined && keep.has(r.key);
    });
  }

  private acTreeSelectable(row: AutoCompleteTreeRow): boolean {
    return this.isNodeSelectable
      ? this.isNodeSelectable(row.item)
      : autoCompleteFeature('tree').autoCompleteNodeSelectable(
          row,
          this.selectableNodeKind,
        );
  }

  /** Expands or collapses a branch by key; fires `node-expand` / `node-collapse`. */
  toggleTreeNode(key: string, expand?: boolean): void {
    const open = new Set(this.expandedNodeKeys);
    const next = expand ?? !open.has(key);
    if (next === open.has(key)) return;
    if (next) open.add(key);
    else open.delete(key);
    this.expandedNodeKeys = [...open];
    this.emit(next ? 'node-expand' : 'node-collapse', { key });
    const row = this.acTreeFlat?.find((r) => r.key === key);
    if (next && row && this.loadNodeChildren && !this.acTreeLoaded.has(key)) {
      this.acTreeLoaded.add(key);
      const kids = (row.item as Record<string, unknown>)[this.childrenField];
      if (!Array.isArray(kids) || kids.length === 0)
        void this.loadNodeChildren(row.item).then(
          (loaded) => {
            (row.item as Record<string, unknown>)[this.childrenField] = loaded;
            this.acSyncTree();
            this.requestUpdate();
          },
          (error: unknown) => {
            this.acTreeLoaded.delete(key);
            this.emit('child-load-error', { key, error });
          },
        );
    }
    this.requestUpdate();
  }

  /** Loads a branch's children again on its next expand. */
  reloadTreeNode(key: string): void {
    this.acTreeLoaded.delete(key);
    const row = this.acTreeFlat?.find((r) => r.key === key);
    if (row) (row.item as Record<string, unknown>)[this.childrenField] = [];
    this.acSyncTree();
    this.toggleTreeNode(key, false);
    this.toggleTreeNode(key, true);
  }

  private renderAcTreePrefix(option: OptionItem<unknown>): unknown {
    const row = this.acTreeByItem.get(option.item);
    if (!row) return nothing;
    const flatMode =
      this.treeFilterMode === 'flat' &&
      this.typed &&
      this.model.inputValue.trim();
    const open =
      this.expandedNodeKeys.includes(row.key) ||
      Boolean(this.typed && this.model.inputValue.trim() && !flatMode);
    return html`<span
        part="node-indent"
        aria-hidden="true"
        data-depth=${String(row.depth)}
        >${flatMode ? '' : '\u2003'.repeat(row.depth)}</span
      >${
        row.hasChildren
          ? html`<span
              part="node-toggle"
              aria-hidden="true"
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${(e: Event) => {
                e.stopPropagation();
                this.toggleTreeNode(row.key);
              }}
              >${open ? '\u25be' : '\u25b8'}</span
            >`
          : nothing
      }`;
  }

  /** The inside of one option row. */
  protected renderOptionContent(option: OptionItem<unknown>): unknown {
    const field = (name: string | undefined): string => {
      const item = option.item;
      if (!name || item === null || typeof item !== 'object') return '';
      const raw = (item as Record<string, unknown>)[name];
      return typeof raw === 'string' || typeof raw === 'number'
        ? String(raw)
        : '';
    };
    const icon = field(this.iconField);
    const meta = field(this.metaField);
    const reason = option.disabled ? field(this.disabledReasonField) : '';
    if (this.placeholderWhileScrolling && this.scrolling) {
      return this.placeholderTemplate
        ? this.placeholderTemplate({
            index: this.results.indexOf(option),
            label: option.label,
          })
        : html`<span part="placeholder" aria-hidden="true"
            >${option.label}</span
          >`;
    }
    const template =
      (this.optionTemplates
        ? this.optionTemplates[
            this.selectOptionTemplate
              ? this.selectOptionTemplate(option.item)
              : field(this.templateKeyField)
          ]
        : undefined) ?? this.optionTemplate;
    if (template) {
      return template({
        item: option.item,
        label: option.label,
        index: this.results.indexOf(option),
        active: this.tracker.active?.id === option.id,
        selected: this.isSelected(option),
        disabled: option.disabled ?? false,
        query: this.typed ? this.model.inputValue : '',
        highlight: this.renderLabel(option),
      });
    }
    const avatar = this.avatarField
      ? autoCompleteAvatar(
          option.label,
          field(this.avatarField) || undefined,
          this.avatarShape,
        )
      : nothing;
    const mark =
      this.selectedIndicator && this.isSelected(option)
        ? autoCompleteSelectedMark()
        : nothing;
    const row = this.acTreeByItem.get(option.item);
    const nodePath =
      row &&
      this.showNodePath &&
      this.treeFilterMode === 'flat' &&
      this.typed &&
      this.model.inputValue.trim() &&
      row.path.length > 0
        ? html`<span part="node-path"
            >${row.path.join(this.pathSeparator)}</span
          >`
        : nothing;
    return html`${this.renderAcTreePrefix(option)}${avatar}${mark}${icon ? html`<span part="icon" aria-hidden="true">${icon}</span>` : nothing}${meta ? html`<span part="meta">${meta}</span>` : nothing}${this.renderLabel(option)}${nodePath}
    ${option.description ? html`<span part="description">${option.description}</span>` : nothing}${reason ? html`<span part="reason">${reason}</span>` : nothing}`;
  }

  /** Content before the input, inside the field row. */
  protected renderPrefix(): unknown {
    return nothing;
  }

  /** Content below the field row. */
  protected renderAfter(): unknown {
    return this.debugOverlay
      ? html`<div part="debug-overlay" aria-hidden="true">
          rows ${this.shadowRoot?.querySelectorAll('[role=option]').length ?? 0}
          / ${this.results.length} (matches ${this.totalMatches}) · filter
          ${this.lastFilterMs.toFixed(1)} ms
        </div>`
      : nothing;
  }

  protected get clearLabel(): string {
    return this.clearButtonLabel;
  }

  protected renderClearIcon(): unknown {
    return '×';
  }

  /** Whether the option rows are in the DOM. */
  protected get listMounted(): boolean {
    return !this.lazyMount || this.everOpened;
  }

  protected get showClear(): boolean {
    if (this.multiple)
      return (
        this.clearable &&
        this.selection.length > 0 &&
        !this.disabled &&
        !this.readonly
      );
    return this.model.showClearButton;
  }

  protected get listMultiselectable(): boolean {
    return this.multiple;
  }

  protected get inputReadOnly(): boolean {
    return this.readonly || !this.editable;
  }

  /** The error text under the field: the static one, or the first visible rule error. */
  protected get shownError(): string {
    if (this.invalidState && this.errorMessage) return this.errorMessage;
    return this.visibleErrors[0]?.message ?? '';
  }

  protected get inputInvalid(): boolean {
    return this.invalidState || this.visibleErrors.length > 0;
  }

  protected get inputDescription(): string {
    return '';
  }

  protected get ariaAutocomplete(): string {
    return this.effectiveAutofill === 'inline'
      ? 'both'
      : this.effectiveAutofill === 'ghost'
        ? 'list'
        : 'list';
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('cspNonce') && this.cspNonce) {
      for (const style of this.renderRoot.querySelectorAll('style'))
        style.setAttribute('nonce', this.cspNonce);
    }
    if (changed.has('locale') && this.loadLocale) {
      void autoCompleteLoadLocale(this.locale, this.loadLocale).then((ok) => {
        if (ok) this.requestUpdate();
      });
    }
    if (!this.open && this.portal !== 'inline') {
      const list =
        this.shadowRoot?.querySelector<HTMLElement>('[part=listbox]');
      if (list) this.syncTopLayer(list, false);
    }
    if (changed.has('styles') || this.styles) this.applyPartStyles();
    if (
      !this.multiple &&
      this.resolveValue &&
      this.value !== '' &&
      this.value !== this.hydratedFor &&
      !this.optionModel.find(this.model.value)
    )
      this.hydrate(this.value, this.resolveValue);
    this.toggleAttribute('data-no-safe-area', !this.respectSafeArea);
    this.style.setProperty('--war-ac-mirror', this.mirrorIcons ? '-1' : '1');
    if (this.minInputWidth !== undefined)
      this.style.setProperty('--war-ac-min-input', `${this.minInputWidth}px`);
    this.toggleAttribute('data-respect-motion', this.respectReducedMotion);
    this.setAttribute('data-sheet-animation', this.sheetAnimation);
    this.style.setProperty(
      '--war-sheet-duration',
      `${this.sheetAnimationDuration}ms`,
    );
    if (this.keyboardAware) this.bindViewport();
    else if (this.viewportOff) {
      this.viewportOff();
      this.viewportOff = undefined;
    }
    if (this.multiple && this.resolveValues)
      this.resolvePending(this.resolveValues);
    if (this.multiple && this.tagOverflow === 'auto') {
      this.measureTags();
      const base = this.shadowRoot?.querySelector<HTMLElement>('[part=base]');
      if (base && !this.resizeObs && typeof ResizeObserver !== 'undefined') {
        this.resizeObs = new ResizeObserver(() => {
          const w = base.clientWidth;
          if (w === this.autoWidth) return;
          this.autoWidth = w;
          this.autoCount = -1;
          this.requestUpdate();
        });
        this.resizeObs.observe(base);
      }
    }
    const done = this.pendingCompletion;
    if (done && this.effectiveAutofill === 'inline' && this.input) {
      const full = autoCompleteCompletionText(done, this.autofillCase);
      this.input.value = full;
      this.input.setSelectionRange(done.typed.length, full.length);
    }
    const hl = this.tracker.active ? this.tracker.active.id : '';
    if (hl !== this.lastHighlight) {
      this.lastHighlight = hl;
      this.emit('highlight-change', {
        option: this.tracker.active?.item,
        index: this.tracker.index,
      });
    }
    if (this.testId) this.setAttribute('data-testid', this.testId);
    else this.removeAttribute('data-testid');
    this.toggleAttribute('data-open', this.open);
    this.toggleAttribute('data-loading', this.requestPending);
    this.toggleAttribute('data-invalid', this.inputInvalid);
    this.toggleAttribute('data-disabled', this.disabled);
    this.toggleAttribute(
      'data-filled',
      this.model.inputValue !== '' || this.selection.length > 0,
    );
    if (this.open || (changed as Map<string, unknown>).has('open')) {
      if (this.open) this.reposition();
      else {
        this.removeAttribute('data-placement');
        this.removeAttribute('data-flipped');
      }
    }
    if (changed.has('minTouchTarget')) {
      if (this.minTouchTarget === undefined)
        this.style.removeProperty('--war-autocomplete-touch');
      else
        this.style.setProperty(
          '--war-autocomplete-touch',
          `${this.minTouchTarget}px`,
        );
    }
    if (changed.has('zIndex')) {
      if (this.zIndex === undefined)
        this.style.removeProperty('--war-autocomplete-z');
      else this.style.setProperty('--war-autocomplete-z', String(this.zIndex));
    }
    if (changed.has('listMaxHeight') || changed.has('popupGap')) {
      const set = (name: string, value: number | undefined): void => {
        if (value === undefined || !(value >= 0))
          this.style.removeProperty(name);
        else this.style.setProperty(name, `${value}px`);
      };
      set('--war-autocomplete-max-height', this.listMaxHeight);
      set('--war-autocomplete-gap', this.popupGap);
    }
    if (this.virtualActive && this.open) {
      const { visible } = this.axis().visibleRange(
        this.listScroll,
        this.listHeight,
      );
      const key = `${visible.start}:${visible.end}`;
      if (key !== this.lastRange) {
        this.lastRange = key;
        this.emit('virtual-range', {
          startIndex: visible.start,
          endIndex: visible.end,
        });
      }
    }
    if (
      changed.has('name') ||
      changed.has('required') ||
      changed.has('disabled')
    )
      this.syncForm();
  }

  protected computeResults(): readonly OptionItem<unknown>[] {
    const started =
      this.enableMetrics || this.debugOverlay ? performance.now() : 0;
    const out = this.computeResultsCore();
    if (this.debugOverlay) this.lastFilterMs = performance.now() - started;
    if (this.enableMetrics) {
      this.metrics.enabled = true;
      this.metrics.sampleRate = this.metricsSampleRate;
      const ms = performance.now() - started;
      if (this.metrics.record({ phase: 'filter', ms, count: out.length }))
        this.emit('metrics', { phase: 'filter', ms, count: out.length });
    }
    const chain = [
      ...(this.resultsMiddleware ?? []),
      ...this.installedPlugins.flatMap((p) =>
        p.resultsMiddleware
          ? [
              p.resultsMiddleware as AutoCompleteResultsMiddleware<
                OptionItem<unknown>
              >,
            ]
          : [],
      ),
    ];
    if (chain.length > 0)
      return autoCompleteRunResults(
        chain,
        out,
        this.typed ? this.model.inputValue : '',
      );
    if (this.maxRendered && out.length > this.maxRendered) {
      this.emit('budget', { rendered: this.maxRendered, total: out.length });
      return out.slice(0, this.maxRendered);
    }
    return out;
  }

  /** Aggregated timings (`filter`, `open`, `render`, `scroll`) when `enable-metrics` is on. */
  getMetricsSnapshot(): ReturnType<AutoCompleteMetrics['snapshot']> {
    return this.metrics.snapshot();
  }

  /** Cached filter results: hits, misses and narrowed lookups. */
  getFilterCacheStats(): { hits: number; misses: number; size: number } {
    return {
      hits: this.memoStats.hits,
      misses: this.memoStats.misses,
      size: this.memoStore?.size ?? 0,
    };
  }

  /** The list scroll offset, for restoring it later. */
  getScrollState(): { scrollTop: number; activeIndex: number } {
    const list = this.shadowRoot?.querySelector<HTMLElement>('[part=listbox]');
    return {
      scrollTop: list?.scrollTop ?? this.savedScroll,
      activeIndex: this.tracker.index,
    };
  }

  setScrollState(state: { scrollTop: number; activeIndex?: number }): void {
    this.savedScroll = state.scrollTop;
    if (state.activeIndex !== undefined && state.activeIndex >= 0)
      this.tracker.setActiveIndex(state.activeIndex);
    const list = this.shadowRoot?.querySelector<HTMLElement>('[part=listbox]');
    if (list) list.scrollTop = state.scrollTop;
    this.requestUpdate();
  }

  protected computeResultsCore(): readonly OptionItem<unknown>[] {
    const rawQuery = this.typed ? this.model.inputValue : '';
    this.matchRanges.clear();
    const parsed = this.scopePrefixes
      ? autoCompleteFeature('scope').autoCompleteParseScope(
          rawQuery,
          this.scopePrefixes,
          this.stripPrefixFromQuery,
        )
      : { scope: undefined, query: rawQuery };
    const query = this.normalizeDigits
      ? parsed.query
          .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660))
          .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
          .replace(/[\uff10-\uff19]/g, (d) => String(d.charCodeAt(0) - 0xff10))
      : parsed.query;
    const scope = parsed.scope ?? this.activeScope;
    let flat = this.filterOptions(query);
    this.scopeCountMap =
      this.showScopeCounts && this.scopes
        ? autoCompleteFeature('scope').autoCompleteScopeCounts(
            flat.map((o) => o.item),
            this.scopes,
            this.scopeField,
          )
        : {};
    if (scope)
      flat = flat.filter((o) =>
        autoCompleteFeature('scope').autoCompleteInScope(
          o.item,
          scope,
          this.scopeField,
        ),
      );
    if (this.searchAliasesField && query.trim()) {
      const field = this.searchAliasesField;
      const needle = query.trim().toLowerCase();
      const have = new Set(flat);
      const extra = this.optionModel.options.filter((o) => {
        if (have.has(o)) return false;
        const raw = (o.item as Record<string, unknown> | null)?.[field];
        return (
          Array.isArray(raw) &&
          raw.some(
            (a) => typeof a === 'string' && a.toLowerCase().includes(needle),
          )
        );
      });
      if (extra.length > 0) {
        const all = this.optionModel.options;
        const keep = new Set([...flat, ...extra]);
        flat = all.filter((o) => keep.has(o));
      }
    }
    if (this.acTreeFlat) flat = this.acTreeVisible(flat, query);
    if (this.multiple && this.hideSelected)
      flat = flat.filter(
        (o) => !this.multiModel.has(this.optionModel.committedOf(o)),
      );
    if (
      !this.groupBy ||
      (Array.isArray(this.groupBy) && this.groupBy.length === 0)
    ) {
      this.groupModel = undefined;
      this.groupRows = undefined;
      return flat;
    }
    this.groupModel ??= new (autoCompleteFeature('groups').GroupModel)<unknown>(
      {
        ...this.groupConfig(),
        ...(this.persistGroupState ? { storage: this.groupStorage() } : {}),
        ...(this.collapsedGroups
          ? {
              initialCollapsed:
                this.collapsedGroups === 'all' ? 'all' : this.collapsedGroups,
            }
          : {}),
      },
    );
    this.groupModel.update(this.groupConfig());
    this.groupRows = this.groupModel.setItems(flat, query);
    return this.groupModel.options;
  }

  /** The multiple-mode value model (created on demand). */
  protected get multiModel(): MultiValueModel<unknown> {
    this.multiState ??= new (autoCompleteFeature(
      'multi',
    ).MultiValueModel)<unknown>({
      defaultValue: this.selection,
      ...(this.maxSelected !== undefined
        ? { maxSelected: this.maxSelected }
        : {}),
      ...(this.minSelected !== undefined
        ? { minSelected: this.minSelected }
        : {}),
      reorderable: this.reorderable,
      serializeMode: this.serializeMode,
      locked: (v: unknown) => this.isTagLocked(v),
      beforeChange: (change: MultiBeforeChange<unknown>) => {
        const hook =
          change.added.length > 0
            ? this.beforeTagAdd
            : change.removed.length > 0
              ? this.beforeTagRemove
              : undefined;
        if (!hook) return;
        const target = change.added[0] ?? change.removed[0];
        return hook(target) === false ? false : undefined;
      },
      onChange: (c: MultiChange<unknown>) => this.handleMultiChange(c),
      onLimitReached: ({ kind, limit }) => this.emit('limit', { kind, limit }),
    });
    return this.multiState;
  }

  private handleMultiChange(c: MultiChange<unknown>): void {
    this.selection = [...c.value];
    for (const a of c.added) this.emit('tag-add', { value: a });
    for (const r of c.removed) this.emit('tag-remove', { value: r });
    this.emit('change', {
      value: [...c.value],
      added: [...c.added],
      removed: [...c.removed],
      reason: c.reason,
    });
    this.announcement =
      this.announcements?.enabled === false
        ? ''
        : `${c.added.length > 0 ? 'Added' : 'Removed'} ${this.tagText(c.added[0] ?? c.removed[0])}. ${c.value.length} selected.`;
    this.syncForm();
    this.requestUpdate();
  }

  private optionMatches(): boolean {
    const text = this.model.inputValue.trim().toLowerCase();
    return (
      text === '' ||
      this.optionModel.options.some((o) => o.label.toLowerCase() === text)
    );
  }

  /** Clears server errors and starts the async validators after the user edits. */
  private afterEdit(): void {
    if (this.externalErrors) this.externalErrors = undefined;
    if (this.asyncValidators?.length) this.revalidate();
  }

  /** Every current error (sync rules, async results and external errors). */
  get errors(): readonly AutoCompleteValidationError[] {
    const values = this.multiple
      ? this.selection
      : this.model.value === null
        ? []
        : [this.model.value];
    return [
      ...autoCompleteValidate(
        {
          required: this.required,
          ...(this.pattern ? { pattern: this.pattern } : {}),
          ...(this.patternMessage
            ? { patternMessage: this.patternMessage }
            : {}),
          mustMatch: this.mustMatch,
          optionMatch: this.optionMatches(),
          ...((this.minItems ?? this.minSelected) !== undefined
            ? { minItems: this.minItems ?? this.minSelected }
            : {}),
          ...((this.maxItems ?? this.maxSelected) !== undefined
            ? { maxItems: this.maxItems ?? this.maxSelected }
            : {}),
          ...(this.validators || this.schema
            ? {
                validators: [
                  ...(this.validators ?? []),
                  ...(this.schema
                    ? [
                        autoCompleteSchemaValidator(
                          this.schema,
                          this.schemaIssueMapper,
                          this.multiple,
                        ),
                      ]
                    : []),
                ],
              }
            : {}),
          ...(this.validationMessages
            ? { messages: this.validationMessages }
            : {}),
          ...(this.externalErrors
            ? { externalErrors: this.externalErrors }
            : {}),
        },
        {
          text: this.model.inputValue,
          values,
          ...(this.validationContext ? { form: this.validationContext } : {}),
        },
      ),
      ...this.asyncErrors,
    ];
  }

  /** An async validator is running. */
  get validationPending(): boolean {
    return this.asyncPending;
  }

  /** Errors the user may see now, according to `error-timing`. */
  protected get visibleErrors(): readonly AutoCompleteValidationError[] {
    const show =
      this.errorTiming === 'input'
        ? this.model.dirty || this.typed || this.submitAttempted
        : this.errorTiming === 'submit'
          ? this.submitAttempted
          : this.model.touched || this.submitAttempted;
    return show ? this.errors : [];
  }

  /** Server errors; they stay until the value changes or `setExternalErrors([])`. */
  setExternalErrors(errors: readonly AutoCompleteValidationError[]): void {
    this.externalErrors = errors;
    this.requestUpdate();
  }

  /** Re-runs every validator, including the async ones. */
  revalidate(): readonly AutoCompleteValidationError[] {
    if (this.asyncValidators?.length) {
      this.asyncRun?.cancel();
      this.asyncRun = new AutoCompleteAsyncValidation(
        this.asyncValidators,
        this.asyncDebounce,
        { ...(this.validationMessages ?? {}) },
      );
      this.asyncPending = true;
      void this.asyncRun
        .run({
          text: this.model.inputValue,
          values: this.multiple
            ? this.selection
            : this.model.value === null
              ? []
              : [this.model.value],
        })
        .then((res) => {
          if (res === undefined) return;
          this.asyncPending = false;
          this.asyncErrors = res;
          this.emit('validity-change', { errors: this.errors });
          this.requestUpdate();
        });
    }
    this.emit('validity-change', { errors: this.errors });
    this.requestUpdate();
    return this.errors;
  }

  /** Marks a submit attempt: errors show and the input takes focus when invalid. */
  reportValidity(): boolean {
    this.submitAttempted = true;
    const ok = this.errors.length === 0;
    if (!ok) this.input?.focus();
    this.requestUpdate();
    return ok;
  }

  /** Whether a value cannot be removed. */
  isTagLocked(value: unknown): boolean {
    if (this.lockedTags.some((l) => Object.is(l, value))) return true;
    if (!this.lockedField) return false;
    const raw = this.optionModel.find(value)?.item as
      Record<string, unknown> | undefined;
    return raw?.[this.lockedField] === true;
  }

  protected tagText(value: unknown): string {
    const found = this.optionModel.find(value)?.label;
    if (found !== undefined) {
      this.tagLabels.set(value, found);
      return found;
    }
    return this.tagLabels.get(value) ?? String(value);
  }

  /** Selected items, resolved against the options where possible. */
  getSelectedItems(): unknown[] {
    return this.selection.map((v) => this.optionModel.find(v)?.item ?? v);
  }
  addValue(value: unknown): boolean {
    return this.multiModel.select(value, 'api');
  }
  removeValue(value: unknown): boolean {
    return this.multiModel.deselect(value, 'api');
  }
  toggleValue(value: unknown): boolean {
    return this.multiModel.toggle(value);
  }
  setValues(values: readonly unknown[]): void {
    this.multiModel.setValue(values, { reason: 'api' } as never);
  }
  clearSelection(): void {
    this.multiModel.clear();
  }
  /** Selects every option currently listed. */
  selectAllListed(): void {
    this.multiModel.selectMany(
      this.results
        .filter((o) => !o.disabled)
        .map((o) => this.optionModel.committedOf(o)),
      'selectAll',
    );
  }
  /** The listed, enabled options of one group. */
  protected groupOptionsOf(key: string): OptionItem<unknown>[] {
    const out: OptionItem<unknown>[] = [];
    let inside = false;
    for (const row of this.groupRows ?? []) {
      if (row.type === 'header') inside = row.key === key;
      else if (row.type === 'option' && inside && !row.option.disabled)
        out.push(row.option);
    }
    return out;
  }

  /** Selects every listed option of a group and fires `group-selection-change`. */
  selectGroup(key: string): void {
    const opts = this.groupOptionsOf(key);
    this.multiModel.selectMany(
      opts.map((o) => this.optionModel.committedOf(o)),
      'selectAll',
    );
    this.emit('group-selection-change', {
      key,
      selected: true,
      count: opts.length,
    });
  }

  /** Clears every listed option of a group and fires `group-selection-change`. */
  deselectGroup(key: string): void {
    const opts = this.groupOptionsOf(key);
    for (const o of opts)
      this.multiModel.deselect(this.optionModel.committedOf(o));
    this.emit('group-selection-change', {
      key,
      selected: false,
      count: opts.length,
    });
  }

  /** `true`, `false` or `'mixed'` for how much of a group is selected. */
  groupSelectionState(key: string): boolean | 'mixed' {
    const opts = this.groupOptionsOf(key);
    const on = opts.filter((o) => this.isSelected(o)).length;
    return on === 0 ? false : on === opts.length ? true : 'mixed';
  }

  /** Selects every option that matches the typed text, not just the rendered ones; returns how many. */
  selectAllMatching(): number {
    const all = this.filterOptions(
      this.typed ? this.model.inputValue : '',
    ).filter((o) => !o.disabled);
    this.multiModel.selectMany(
      all.map((o) => this.optionModel.committedOf(o)),
      'selectAll',
    );
    return all.length;
  }

  /** The selected values, as keys. */
  getSelectedKeys(): readonly unknown[] {
    return [...this.selection];
  }

  deselectAll(): void {
    for (const o of this.results)
      this.multiModel.deselect(this.optionModel.committedOf(o));
  }
  /** Fails when fewer than `min-selected` values are chosen. */
  validate(): boolean {
    const min = this.minSelected ?? (this.required ? 1 : 0);
    return !this.multiple || this.selection.length >= min;
  }
  get invalid(): boolean {
    return !this.validate();
  }

  /** Free-text values are accepted (`free-solo` or `allow-custom`). */
  protected get freeText(): boolean {
    return this.allowCustom || this.freeSolo || this.creatable;
  }

  private entryText(raw: string): string {
    return autoCompleteNormalizeEntry(raw, {
      trim: this.trimEntries,
      collapseWhitespace: true,
      entryCase: this.entryCase,
      ...(this.normalizeEntry ? { normalize: this.normalizeEntry } : {}),
    });
  }

  private announce(text: string): void {
    if (this.announcements?.enabled !== false) this.announcement = text;
  }

  private reject(text: string, reason: string, message?: string): false {
    this.emit('entry-rejected', { text, reason, message });
    this.announce(`${text}: ${message ?? reason}`);
    return false;
  }

  /** Runs one entry through the pipeline (normalise, match, limits, duplicates, validation). */
  private addTag(raw: string): boolean {
    const text = this.entryText(raw);
    if (!text) return false;
    const key = (t: string) => autoCompleteEntryKey(t, this.duplicateCompare);
    const known = this.optionModel.options.find(
      (o) => key(o.label) === key(text),
    );
    if (known && this.matchExistingOnCreate) {
      const value = this.optionModel.committedOf(known);
      if (this.multiModel.has(value) && this.duplicatePolicy !== 'allow') {
        this.emit('duplicate', { text, policy: this.duplicatePolicy });
        return this.reject(text, 'duplicate');
      }
      return this.multiModel.select(value);
    }
    if (!this.freeText) return false;
    if (this.maxEntryLength && text.length > this.maxEntryLength)
      return this.reject(text, 'max-length');
    if (
      this.maxCreated !== undefined &&
      this.createdValues.size >= this.maxCreated
    ) {
      this.emit('limit', { kind: 'created', limit: this.maxCreated });
      return this.reject(text, 'max-created');
    }
    if (
      this.duplicatePolicy !== 'allow' &&
      this.selection.some((v) => key(this.tagText(v)) === key(text))
    ) {
      this.emit('duplicate', { text, policy: this.duplicatePolicy });
      this.activeTag = this.selection.findIndex(
        (v) => key(this.tagText(v)) === key(text),
      );
      return this.reject(text, 'duplicate');
    }
    const verdict = this.validateEntry?.(text);
    if (verdict instanceof Promise) {
      void verdict.then((v) => this.finishEntry(text, v));
      return true;
    }
    return this.finishEntry(text, verdict ?? true);
  }

  private finishEntry(text: string, verdict: boolean | string): boolean {
    if (verdict !== true) {
      const message = typeof verdict === 'string' ? verdict : undefined;
      if (this.invalidBehavior === 'keep') {
        this.invalidTags.set(text, message ?? 'invalid');
        this.tagLabels.set(text, text);
        this.multiModel.select(text, 'create');
        return true;
      }
      return this.reject(text, 'invalid', message);
    }
    this.tagLabels.set(text, text);
    this.createdValues.add(text);
    const added = this.multiModel.select(text, 'create');
    if (added && this.onCreate) {
      const result = this.onCreate(text);
      if (result instanceof Promise) {
        this.pendingTags.add(text);
        this.requestUpdate();
        result.then(
          () => {
            this.pendingTags.delete(text);
            this.requestUpdate();
          },
          () => {
            this.pendingTags.delete(text);
            this.createdValues.delete(text);
            this.multiModel.deselect(text, 'api');
            this.emit('create-error', { text });
          },
        );
      }
    }
    if (added) {
      this.emit('create', { text });
      this.announce(`${text} created`);
    }
    return added;
  }

  /** Adds one entry through the same pipeline as typing. */
  createItem(text: string): boolean {
    return this.addTag(text);
  }

  /** Splits text on the separators and adds every part; returns how many were added. */
  tokenize(text: string): number {
    const parts = autoCompleteTokenize(
      text,
      this.tokenSeparatorPattern ?? this.tokenSeparators,
      {
        quote: this.quoteChar,
        ...(this.maxPasteEntries ? { maxEntries: this.maxPasteEntries } : {}),
      },
    );
    if (
      this.pastePreviewThreshold !== undefined &&
      parts.length > this.pastePreviewThreshold
    ) {
      const have = new Set(
        this.selection.map((v) => this.tagText(v).toLowerCase()),
      );
      const seen = new Set<string>();
      const rows = parts.map((text) => {
        const k = text.trim().toLowerCase();
        const status: 'new' | 'existing' | 'duplicate' | 'invalid' = !k
          ? 'invalid'
          : have.has(k)
            ? 'existing'
            : seen.has(k)
              ? 'duplicate'
              : 'new';
        seen.add(k);
        return { text, status, selected: status === 'new' };
      });
      this.pastePreview = { rows };
      this.emit('paste-preview', { rows: rows.map((r) => ({ ...r })) });
      this.requestUpdate();
      return 0;
    }
    return this.commitTokens(text, parts);
  }

  private commitTokens(text: string, parts: readonly string[]): number {
    const before = this.selection;
    let n = 0;
    for (const part of parts) if (this.addTag(part)) n++;
    if (n > 0) this.tokenizeSnapshot = { values: before, text };
    this.announce(`${n} of ${parts.length} entries added`);
    return n;
  }

  /** Adds the checked rows of the paste preview. */
  confirmPastePreview(): number {
    const rows = this.pastePreview?.rows.filter((r) => r.selected) ?? [];
    this.pastePreview = undefined;
    const n = this.commitTokens(
      rows.map((r) => r.text).join('\n'),
      rows.map((r) => r.text),
    );
    this.requestUpdate();
    return n;
  }

  /** Drops the paste preview without adding anything. */
  cancelPastePreview(): void {
    this.pastePreview = undefined;
    this.requestUpdate();
  }

  private tagEditable(value: unknown): boolean {
    return (
      (this.editableTokens === 'all' ||
        (this.editableTokens === 'created' && this.createdValues.has(value))) &&
      !this.isTagLocked(value)
    );
  }

  private startTagEdit(index: number): void {
    this.tagEditing = index;
    this.tagEditError = '';
    this.requestUpdate();
    void this.updateComplete.then(() =>
      this.shadowRoot
        ?.querySelector<HTMLInputElement>('[part=tag-edit]')
        ?.focus(),
    );
  }

  private finishTagEdit(save: boolean, text: string): void {
    const index = this.tagEditing;
    const old = this.selection[index];
    if (!save || text.trim() === this.tagText(old)) {
      this.tagEditing = -1;
      this.requestUpdate();
      return;
    }
    this.multiModel.deselect(old, 'api');
    if (this.addTag(text)) {
      this.emit('token-edit', { from: this.tagText(old), to: text });
      this.tagEditing = -1;
    } else {
      this.multiModel.select(old, 'api');
      this.tagEditError = this.invalidTags.get(text) ?? 'Invalid entry';
    }
    this.requestUpdate();
  }

  private renderPastePreview(): unknown {
    const preview = this.pastePreview;
    if (!preview) return nothing;
    return html`<div
      part="paste-preview"
      role="group"
      aria-label="Paste preview"
    >
      ${preview.rows.map(
        (row) =>
          html`<label part="paste-row" data-status=${row.status}
            ><input
              type="checkbox"
              .checked=${row.selected}
              @change=${(e: Event) => {
                row.selected = (e.target as HTMLInputElement).checked;
              }}
            />${row.text}<span part="paste-status">${row.status}</span></label
          >`,
      )}
      <button
        part="paste-confirm"
        type="button"
        @click=${() => this.confirmPastePreview()}
      >
        Add selected
      </button>
      <button
        part="paste-cancel"
        type="button"
        @click=${() => this.cancelPastePreview()}
      >
        Cancel
      </button>
    </div>`;
  }

  /** Current tokens with their created / invalid / pending flags. */
  getTokens(): {
    value: unknown;
    label: string;
    created: boolean;
    invalid: boolean;
    pending: boolean;
  }[] {
    return this.selection.map((value) => ({
      value,
      label: this.tagText(value),
      created: this.createdValues.has(value),
      invalid: this.invalidTags.has(value),
      pending: this.pendingTags.has(value),
    }));
  }

  /** Removes the tokens kept as invalid. */
  clearInvalid(): void {
    for (const value of [...this.invalidTags.keys()]) {
      this.invalidTags.delete(value);
      this.multiModel.deselect(value, 'api');
    }
  }

  /** Whether the value was typed by the user rather than picked from options. */
  isCreated(value: unknown): boolean {
    return this.createdValues.has(value);
  }

  private multiKeydown(event: KeyboardEvent): boolean {
    const input = this.input;
    const empty = this.model.inputValue === '';
    const m = this.multiModel;
    const values = this.selection;
    if (
      event.key === 'Backspace' &&
      empty &&
      this.backspaceMode !== 'off' &&
      values.length > 0
    ) {
      const last = values.length - 1;
      if (this.backspaceMode === 'two-step' && this.pendingRemoval !== last) {
        this.pendingRemoval = last;
        this.activeTag = last;
        this.requestUpdate();
        return true;
      }
      const target = this.activeTag >= 0 ? this.activeTag : last;
      if (this.backspaceMode === 'recall') {
        const text = this.tagText(values[target]);
        m.deselect(values[target], 'backspace');
        this.typed = true;
        this.model.setInputValue(text, { emitEvent: true });
        this.emit('token-recall', { text });
        event.preventDefault();
        return true;
      }
      m.deselect(values[target], 'backspace');
      this.pendingRemoval = -1;
      this.activeTag = -1;
      return true;
    }
    if (
      this.undoTokenize &&
      this.tokenizeSnapshot &&
      empty &&
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === 'z'
    ) {
      const snap = this.tokenizeSnapshot;
      this.tokenizeSnapshot = undefined;
      this.setValues(snap.values);
      this.typed = true;
      this.model.setInputValue(snap.text, { emitEvent: false });
      this.emit('tokenize-undo', { text: snap.text });
      event.preventDefault();
      return true;
    }
    if (
      this.editableTokens !== 'off' &&
      event.key === 'F2' &&
      this.activeTag >= 0 &&
      this.tagEditable(values[this.activeTag])
    ) {
      this.startTagEdit(this.activeTag);
      event.preventDefault();
      return true;
    }
    if (
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
      values.length > 0 &&
      (this.activeTag >= 0 || (input?.selectionStart === 0 && empty))
    ) {
      if (event.altKey && this.reorderable && this.activeTag >= 0) {
        const to = this.activeTag + (event.key === 'ArrowLeft' ? -1 : 1);
        if (m.reorder(this.activeTag, to)) this.activeTag = to;
        event.preventDefault();
        this.requestUpdate();
        return true;
      }
      const step = (event.key === 'ArrowLeft') !== this.isRtl ? -1 : 1;
      const from = this.activeTag < 0 ? values.length : this.activeTag;
      const next = from + step;
      this.activeTag = next >= values.length || next < 0 ? -1 : next;
      this.emit('tag-focus', { index: this.activeTag });
      event.preventDefault();
      this.requestUpdate();
      return true;
    }
    if (
      (event.key === 'Delete' || event.key === 'Backspace') &&
      this.activeTag >= 0
    ) {
      m.deselect(values[this.activeTag], 'api');
      this.activeTag = -1;
      event.preventDefault();
      return true;
    }
    if (
      event.key === 'Enter' &&
      !(this.open && this.tracker.active) &&
      this.model.inputValue.trim()
    ) {
      event.preventDefault();
      if (this.addTag(this.model.inputValue)) this.resetQuery();
      return true;
    }
    return false;
  }

  private resetQuery(): void {
    this.typed = false;
    this.model.setInputValue('', { emitEvent: false });
  }

  private multiChoose(option: OptionItem<unknown>): void {
    const value = this.optionModel.committedOf(option);
    if (this.multiModel.has(value)) {
      if (this.toggleOnReselect) this.multiModel.deselect(value);
    } else this.multiModel.select(value);
    if (this.clearQueryOnSelect) this.resetQuery();
    if (this.closeOnPick) this.setOpen(false);
    this.input?.focus();
    this.requestUpdate();
  }

  private renderTags(): unknown {
    if (!this.multiple) return nothing;
    const values = this.selection;
    if (this.tagOverflow === 'auto' && values.length !== this.autoCount) {
      this.autoCount = values.length;
      this.autoVisible = undefined;
    }
    const limit =
      this.tagOverflow === 'auto'
        ? (this.autoVisible ?? values.length)
        : (this.maxVisibleTags ?? values.length);
    const shown = values.slice(0, limit);
    const hidden = values.length - shown.length;
    return html`${shown.map((value, index) => {
      const locked = this.isTagLocked(value);
      const label = this.tagText(value);
      const custom = this.tagTemplate?.({
        value,
        label,
        item: this.optionModel.find(value)?.item ?? value,
        locked,
      });
      return html`<span
        part=${`tag${index === this.activeTag ? ' tag-active' : ''}${locked ? ' tag-locked' : ''}${this.createdValues.has(value) ? ' tag-created' : ''}${this.invalidTags.has(value) ? ' tag-invalid' : ''}${this.pendingTags.has(value) ? ' tag-pending' : ''} ${this.tagClass?.(value) ?? ''}`.trim()}
        data-index=${index}
        draggable=${ifDefined(this.reorderable && !locked ? 'true' : undefined)}
        @dragstart=${(e: DragEvent) => {
          this.dragFrom = index;
          e.dataTransfer?.setData('text/plain', label);
        }}
        @dragover=${(e: DragEvent) => {
          if (this.dragFrom >= 0) e.preventDefault();
        }}
        @drop=${(e: DragEvent) => {
          e.preventDefault();
          this.dropTag(index);
        }}
        @dragend=${() => {
          this.dragFrom = -1;
        }}
        @dblclick=${() => {
          if (this.editableTokens !== 'off' && this.tagEditable(value))
            this.startTagEdit(index);
        }}
        >${
          this.tagEditing === index
            ? html`<input
                  part="tag-edit"
                  .value=${label}
                  aria-invalid=${ifDefined(this.tagEditError ? 'true' : undefined)}
                  @keydown=${(e: KeyboardEvent) => {
                    e.stopPropagation();
                    if (e.key === 'Enter')
                      this.finishTagEdit(
                        true,
                        (e.target as HTMLInputElement).value,
                      );
                    else if (e.key === 'Escape') this.finishTagEdit(false, '');
                  }}
                />${
                  this.tagEditError
                    ? html`<span part="tag-edit-error" role="alert"
                        >${this.tagEditError}</span
                      >`
                    : nothing
                }`
            : (custom ?? label)
        }${
          !locked && !this.disabled && !this.readonly
            ? html`<button
                part="tag-remove"
                type="button"
                tabindex="-1"
                aria-label=${`${this.removeLabel} ${label}`}
                @mousedown=${(e: Event) => e.preventDefault()}
                @click=${() => this.multiModel.deselect(value)}
              >
                ×
              </button>`
            : nothing
        }</span
      >`;
    })}${hidden > 0 ? this.renderOverflowChip(hidden, values.slice(limit)) : nothing}`;
  }

  private resolvePending(
    resolver: (values: readonly unknown[]) => Promise<readonly unknown[]>,
  ): void {
    const todo = this.selection.filter(
      (v) =>
        !this.optionModel.find(v) &&
        !this.tagLabels.has(v) &&
        !this.resolving.has(v),
    );
    if (todo.length === 0) return;
    for (const v of todo) {
      this.resolving.add(v);
      this.pendingTags.add(v);
    }
    const key = this.valueField || 'value';
    const label = this.textField || 'label';
    void resolver(todo).then(
      (items) => {
        const found = new Set<unknown>();
        for (const item of items) {
          if (item === null || typeof item !== 'object') continue;
          const rec = item as Record<string, unknown>;
          found.add(rec[key]);
          this.tagLabels.set(rec[key], String(rec[label] ?? rec[key]));
        }
        for (const v of todo) {
          this.pendingTags.delete(v);
          this.resolving.delete(v);
          if (!found.has(v)) {
            if (this.unknownValue === 'error')
              this.invalidTags.set(v, 'unknown');
            if (this.unknownValue === 'hide') this.multiModel.deselect(v);
            this.tagLabels.set(v, String(v));
          }
        }
        this.emit('values-resolved', { values: todo, resolved: [...found] });
        this.requestUpdate();
      },
      () => {
        for (const v of todo) {
          this.pendingTags.delete(v);
          this.resolving.delete(v);
          this.tagLabels.set(v, String(v));
        }
        this.requestUpdate();
      },
    );
    this.requestUpdate();
  }

  private jumpTo(char: string): void {
    clearTimeout(this.jumpTimer);
    this.jumpBuffer += char;
    this.jumpTimer = setTimeout(() => {
      this.jumpBuffer = '';
    }, this.typeaheadTimeout);
    const labels = this.results.map((o) => o.label);
    const at = autoCompleteTypeToJump(
      labels,
      this.tracker.index,
      this.jumpBuffer,
      this.typeaheadMatcher,
      (t) =>
        this.ignoreDiacritics
          ? t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
          : t.toLowerCase(),
    );
    if (at < 0) return;
    if (!this.open) this.setOpen(true);
    this.tracker.setActiveIndex(at);
    this.emit('type-to-jump', { buffer: this.jumpBuffer, index: at });
    this.requestUpdate();
  }

  /**
   * The combobox's ARIA wiring as it is now, plus a list of audit failures
   * (missing name, dangling `aria-controls` / `aria-activedescendant`, rows without a role).
   */
  getA11yState(): {
    role: string | null;
    expanded: string | null;
    controls: string | null;
    activeDescendant: string | null;
    autocomplete: string | null;
    name: string;
    issues: { rule: string; message: string }[];
  } {
    const root = this.shadowRoot;
    const input = root?.querySelector<HTMLInputElement>('[part=input]');
    const issues: { rule: string; message: string }[] = [];
    const attr = (n: string): string | null => input?.getAttribute(n) ?? null;
    const name =
      attr('aria-label') ??
      root?.querySelector('label[for]')?.textContent.trim() ??
      '';
    if (!input)
      issues.push({ rule: 'input', message: 'No input is rendered.' });
    else {
      if (attr('role') !== 'combobox')
        issues.push({
          rule: 'role',
          message: 'The input must have role combobox.',
        });
      if (!name)
        issues.push({
          rule: 'name',
          message: 'The input has no accessible name (set label).',
        });
      const controls = attr('aria-controls');
      if (!controls || !root?.getElementById(controls))
        issues.push({
          rule: 'controls',
          message: 'aria-controls does not point at the list.',
        });
      const active = attr('aria-activedescendant');
      if (active && !root?.getElementById(active))
        issues.push({
          rule: 'activedescendant',
          message: 'aria-activedescendant points at a missing option.',
        });
      if (
        this.open &&
        root?.querySelectorAll('[role=option]').length === 0 &&
        !root?.querySelector('[role=status]')
      )
        issues.push({
          rule: 'empty',
          message: 'An open list with no options needs a status message.',
        });
    }
    return {
      role: attr('role'),
      expanded: attr('aria-expanded'),
      controls: attr('aria-controls'),
      activeDescendant: attr('aria-activedescendant'),
      autocomplete: attr('aria-autocomplete'),
      name,
      issues,
    };
  }

  private hydrate(
    value: string,
    resolver: (value: string) => Promise<unknown>,
  ): void {
    this.hydratedFor = value;
    this.hydrating = true;
    this.requestUpdate();
    void resolver(value).then(
      (item) => {
        this.hydrating = false;
        if (item === undefined || item === null) {
          if (this.unresolvedPolicy === 'clear') this.clear();
        } else {
          const rec = item as Record<string, unknown>;
          const raw =
            typeof item === 'string' ? item : rec[this.textField || 'label'];
          const label =
            typeof raw === 'string' || typeof raw === 'number'
              ? String(raw)
              : value;
          this.model.setInputValue(label, { emitEvent: false });
        }
        this.emit('hydrated', {
          value,
          resolved: item !== undefined && item !== null,
        });
        this.requestUpdate();
      },
      () => {
        this.hydrating = false;
        this.emit('hydrated', { value, resolved: false });
        this.requestUpdate();
      },
    );
  }

  private styledParts = new Set<HTMLElement>();

  private applyPartStyles(): void {
    for (const el of this.styledParts) el.removeAttribute('style');
    this.styledParts.clear();
    for (const [part, rules] of Object.entries(this.styles ?? {}))
      for (const el of this.shadowRoot?.querySelectorAll<HTMLElement>(
        `[part~="${part}"]`,
      ) ?? []) {
        for (const [prop, value] of Object.entries(rules))
          el.style.setProperty(
            prop.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
            value,
          );
        this.styledParts.add(el);
      }
  }

  /** The locale the field resolved to, after fallback to a supported one. */
  getResolvedLocale(): string {
    return autoCompleteSafeLocale(this.locale);
  }

  /** Browser autofill fires `input` without a typing `inputType`. */
  private isBrowserAutofill(event: InputEvent): boolean {
    const type = event.inputType;
    return (
      type === 'insertReplacementText' ||
      (type === undefined && event.isTrusted)
    );
  }

  /** Whether the primary pointer is coarse (touch). */
  protected get coarsePointer(): boolean {
    return (
      typeof matchMedia === 'function' &&
      matchMedia('(pointer: coarse)').matches
    );
  }

  /** The autofill mode in effect, after `touch-autofill` on touch devices. */
  protected get effectiveAutofill(): 'none' | 'inline' | 'ghost' {
    return this.touchAutofill !== 'same' && this.coarsePointer
      ? this.touchAutofill
      : this.autofill;
  }

  /** Whether text is laid out right to left. */
  protected get isRtl(): boolean {
    if (this.dir === 'rtl') return true;
    if (this.dir === 'ltr') return false;
    return (
      typeof getComputedStyle === 'function' &&
      getComputedStyle(this).direction === 'rtl'
    );
  }

  /** Whether a key accepts the ghost: `ArrowRight` follows the text direction. */
  private acceptsGhostKey(key: string): boolean {
    const mapped = this.isRtl
      ? key === 'ArrowLeft'
        ? 'ArrowRight'
        : key === 'ArrowRight'
          ? ''
          : key
      : key;
    return this.ghostAcceptKeys.includes(mapped);
  }

  private dropTag(to: number): void {
    const from = this.dragFrom;
    this.dragFrom = -1;
    if (from < 0 || from === to) return;
    if (this.multiModel.reorder(from, to)) {
      this.emit('tag-reorder', { oldIndex: from, newIndex: to });
      this.requestUpdate();
    }
  }

  private renderOverflowChip(
    hidden: number,
    rest: readonly unknown[],
  ): unknown {
    const text = this.overflowLabel?.(hidden) ?? `+${hidden}`;
    if (!this.overflowPopup)
      return html`<span part="tag tag-overflow">${text}</span>`;
    return html`<button
        part="tag tag-overflow"
        type="button"
        tabindex="-1"
        aria-haspopup="true"
        aria-expanded=${String(this.overflowPopupOpen)}
        @mousedown=${(e: Event) => e.preventDefault()}
        @click=${() => this.setOverflowPopup(!this.overflowPopupOpen)}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'Escape' && this.overflowPopupOpen) {
            e.stopPropagation();
            this.setOverflowPopup(false);
          }
        }}
      >
        ${text}</button
      >${
        this.overflowPopupOpen
          ? html`<div
              part="overflow-popup"
              role="group"
              aria-label="Hidden tags"
            >
              ${rest.map(
                (value) =>
                  html`<span part="overflow-item"
                    >${this.tagText(value)}<button
                      part="tag-remove"
                      type="button"
                      tabindex="-1"
                      aria-label=${`${this.removeLabel} ${this.tagText(value)}`}
                      @mousedown=${(e: Event) => e.preventDefault()}
                      @click=${() => this.multiModel.deselect(value)}
                    >
                      ×
                    </button></span
                  >`,
              )}
            </div>`
          : nothing
      }`;
  }

  /** Opens or closes the list of hidden tags; fires `overflow-popup-open` / `overflow-popup-close`. */
  setOverflowPopup(open: boolean): void {
    if (open === this.overflowPopupOpen) return;
    this.overflowPopupOpen = open;
    this.emit(open ? 'overflow-popup-open' : 'overflow-popup-close', {});
  }

  private measureTags(): void {
    const base = this.shadowRoot?.querySelector<HTMLElement>('[part=base]');
    if (!base || this.autoVisible !== undefined) return;
    const tags = [
      ...base.querySelectorAll<HTMLElement>(
        '[part~=tag]:not([part~=tag-overflow])',
      ),
    ];
    const total = base.clientWidth;
    if (total === 0 || tags.length === 0) return;
    this.tagWidths = tags.map((t) => t.offsetWidth + 4);
    const chip = 40;
    let used = 0;
    let fit = 0;
    for (const w of this.tagWidths) {
      const after = used + w;
      const room =
        total - this.reserveInputWidth - (fit + 1 < tags.length ? chip : 0);
      if (after > room) break;
      used = after;
      fit++;
    }
    if (fit >= tags.length) return;
    this.autoVisible = Math.max(0, fit);
    this.emit('overflow-change', { hidden: tags.length - this.autoVisible });
    this.requestUpdate();
  }

  private renderCreateRow(): unknown {
    if (!this.creatable) return nothing;
    const text = this.entryText(this.model.inputValue);
    if (!text || !this.typed) return nothing;
    const key = (t: string) => autoCompleteEntryKey(t, this.duplicateCompare);
    if (this.optionModel.options.some((o) => key(o.label) === key(text)))
      return nothing;
    return html`<div
      part="create-row"
      role="option"
      aria-selected="false"
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${() => this.commitCreate(text)}
    >
      ${this.createOptionLabel?.(text) ?? `Create "${text}"`}
    </div>`;
  }

  private commitCreate(text: string): void {
    if (this.multiple) {
      if (this.addTag(text)) this.resetQuery();
    } else {
      this.model.select(text);
      this.createdValues.add(text);
      this.onCreate?.(text);
      this.emit('create', { text });
      this.setOpen(false);
    }
    this.requestUpdate();
  }

  private renderSelectAll(): unknown {
    if (!this.multiple || !this.showSelectAll) return nothing;
    const all =
      this.results.length > 0 &&
      this.results.every((o) =>
        this.multiModel.has(this.optionModel.committedOf(o)),
      );
    return html`<div
      part="select-all"
      role="presentation"
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${() => (all ? this.deselectAll() : this.selectAllListed())}
    >
      ${all ? this.deselectAllText : this.selectAllText}
    </div>`;
  }

  private groupConfig(): GroupModelConfig<unknown> {
    return {
      groupBy: Array.isArray(this.groupBy)
        ? nestedGroupKey(this.groupBy as readonly string[])
        : (this.groupBy as
            string | ((item: unknown) => string | null | undefined)),
      fallbackGroup: this.hideFallbackGroup ? false : this.fallbackGroupLabel,
      collapsible: this.collapsibleGroups,
      autoExpandOnMatch: this.expandOnMatch,
      showEmptyGroups: this.emptyGroupMode === 'show',
      ...(this.groupOrder ? { groupOrder: this.groupOrder } : {}),
      ...(this.groupItemSort ? { sortWithin: this.groupItemSort } : {}),
      ...(this.groupLabel ? { groupLabel: this.groupLabel } : {}),
      ...(this.knownGroups ? { knownGroups: this.knownGroups } : {}),
      ...(this.groupLimit ? { maxPerGroup: this.groupLimit } : {}),
    };
  }

  private groupStorage(): import('@warlockcode/warui-core').CollapseStorage {
    return {
      load: () => {
        try {
          const raw = localStorage.getItem(this.stateKey);
          return raw ? (JSON.parse(raw) as string[]) : undefined;
        } catch {
          return undefined;
        }
      },
      save: (keys) => {
        try {
          localStorage.setItem(this.stateKey, JSON.stringify(keys));
        } catch {
          /* storage unavailable */
        }
      },
    };
  }

  /** Collapses a group (needs `collapsible-groups`). */
  collapseGroup(key: string): void {
    this.groupModel?.collapse(key);
    this.emit('group-toggle', { key, collapsed: true });
    this.requestUpdate();
  }

  expandGroup(key: string): void {
    this.groupModel?.expand(key);
    this.emit('group-toggle', { key, collapsed: false });
    this.requestUpdate();
  }

  toggleGroup(key: string): void {
    if (this.groupModel?.isCollapsed(key)) this.expandGroup(key);
    else this.collapseGroup(key);
  }

  /** Reveals every option of a group cut by `group-limit`. */
  showMoreInGroup(key: string): void {
    this.groupModel?.showMore(key);
    this.emit('group-show-more', { key });
    this.requestUpdate();
  }

  /** Collapsed group keys. */
  getGroupState(): readonly string[] {
    return this.groupModel?.collapsedKeys ?? [];
  }

  /** The options that match the query, before grouping. Subclasses may filter differently. */
  protected filterOptions(query: string): readonly OptionItem<unknown>[] {
    const mode = this.filterSide ?? (this.source ? 'server' : 'client');
    if (mode === 'server') return this.optionModel.options;
    if (
      this.matchMode === ('wordStart' as 'contains') &&
      !this.filterPredicate &&
      !this.filterFn
    ) {
      const all = this.optionModel.options.filter(
        (o) =>
          query.trim() === '' ||
          autoCompleteMatchesWordStart(o.label, query, this.locale),
      );
      this.totalMatches = all.length;
      return this.collated(all);
    }
    if (this.filterPredicate) {
      const fn = this.filterPredicate;
      const all = this.optionModel.options.filter((o) => {
        try {
          return query.trim() === '' || fn(o.item, query);
        } catch {
          return false;
        }
      });
      this.totalMatches = all.length;
      return (this.maxResults ?? 0) > 0 ? all.slice(0, this.maxResults) : all;
    }
    if (this.filterFn) {
      const fn = this.filterFn;
      const all = this.optionModel.options.filter((o) => fn(o, query));
      this.totalMatches = all.length;
      return (this.maxResults ?? 0) > 0 ? all.slice(0, this.maxResults) : all;
    }
    const key = `${query}\u0000${this.maxResults ?? ''}`;
    let hits: ReturnType<typeof this.engine.search>['hits'];
    if (this.memoizeFilter) {
      this.memoStore ??= new Map();
      const cached = this.memoStore.get(key);
      if (cached) {
        this.memoStats.hits++;
        hits = cached;
      } else {
        this.memoStats.misses++;
        hits = this.engine.search(query).hits;
        this.memoStore.set(key, hits);
        if (this.memoStore.size > this.filterCacheSize) {
          const first = this.memoStore.keys().next().value;
          if (first !== undefined) this.memoStore.delete(first);
        }
      }
    } else hits = this.engine.search(query).hits;
    this.totalMatches = hits.length;
    if ((this.maxResults ?? 0) > 0) hits = hits.slice(0, this.maxResults);
    const labelField = (this.searchFields ?? ['label']).indexOf('label');
    for (const hit of hits)
      if (labelField >= 0 && hit.field === labelField && hit.ranges.length > 0)
        this.matchRanges.set(hit.option.id, hit.ranges);
    return this.collated(hits.map((h) => h.option));
  }

  private collated(
    options: readonly OptionItem<unknown>[],
  ): readonly OptionItem<unknown>[] {
    if (!this.collate) return options;
    const collator = new Intl.Collator(
      autoCompleteSafeLocale(this.locale),
      this.collatorOptions,
    );
    return [...options].sort((a, b) => collator.compare(a.label, b.label));
  }

  /** Extra controls after the clear button. */
  protected renderSuffix(): unknown {
    return nothing;
  }

  protected syncForm(): void {
    if (!this.internals) return;
    const disabled = this.disabled;
    const entries =
      disabled || this.name === ''
        ? []
        : this.multiple
          ? this.multiModel.formEntries(this.name)
          : this.model.formEntries();
    if (entries.length === 0) this.internals.setFormValue(null);
    else if (this.multiple) {
      const data = new FormData();
      for (const [k, v] of entries) data.append(k, v);
      this.internals.setFormValue(data);
    } else this.internals.setFormValue(entries[0]?.[1] ?? '');
    if (this.multiple) {
      if (!this.validate()) {
        this.internals.setValidity(
          { valueMissing: true },
          'Select at least ' + String(this.minSelected ?? 1) + '.',
          this.input ?? undefined,
        );
      } else this.internals.setValidity({});
      return;
    }
    const validity = this.model.validity;
    if (validity.valueMissing) {
      this.internals.setValidity(
        { valueMissing: true },
        this.model.validationMessage || 'Please fill in this field.',
        this.input ?? undefined,
      );
    } else this.internals.setValidity({});
  }

  protected setOpen(open: boolean): void {
    if (open === this.open) return;
    if (open && (this.disabled || this.readonly)) return;
    if (
      !this.emit(open ? 'before-open' : 'before-close', undefined, {
        cancelable: true,
      })
    )
      return;
    this.open = open;
    if (open) {
      this.everOpened = true;
      if (this.scrollRestoration)
        queueMicrotask(() =>
          this.setScrollState({ scrollTop: this.savedScroll }),
        );
      const selected = this.optionModel.find(this.model.value);
      const at = selected ? this.results.indexOf(selected) : -1;
      this.tracker.setActiveIndex(this.autoHighlight && at < 0 ? 0 : at);
      this.emit('open', undefined);
      queueMicrotask(() => this.sheetOpened());
    } else {
      if (this.scrollRestoration)
        this.savedScroll = this.getScrollState().scrollTop;
      this.tracker.setActiveIndex(-1);
      if (this.cancelOnClose && this.source?.loading) this.source.cancel();
      this.emit('close', undefined);
      this.sheetClosed();
    }
  }

  /** Whether the list is shown as a bottom sheet or full screen. */
  get inSheetMode(): boolean {
    return this.presentation === 'sheet' || this.presentation === 'fullscreen';
  }

  /** `dropdown`, `sheet` or `fullscreen`, as last decided. */
  getPresentation(): string {
    return this.presentation;
  }

  private buzz(kind: 'selection' | 'threshold'): void {
    if (
      this.haptics === 'off' ||
      (this.haptics !== 'all' && this.haptics !== kind) ||
      typeof navigator === 'undefined' ||
      typeof navigator.vibrate !== 'function'
    )
      return;
    navigator.vibrate(kind === 'selection' ? 10 : 20);
  }

  private sheetOpened(): void {
    if (!this.open) return;
    if (!this.presentationLockWhileOpen || this.presentation === 'dropdown')
      this.syncPresentation();
    if (!this.inSheetMode || this.sheetOpen) return;
    this.sheetOpen = true;
    this.sheetReturnFocus = this.input ?? null;
    if (this.sheetDetents?.length)
      this.setDetent(
        Math.min(this.initialDetent, this.sheetDetents.length - 1),
      );
    if (this.lockBodyScroll) {
      this.bodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    if (this.closeOnHistoryBack && typeof history !== 'undefined') {
      history.pushState({ warAutocompleteSheet: true }, '');
      this.popHandler = () => {
        this.popHandler = undefined;
        this.closeSheet('back');
      };
      window.addEventListener('popstate', this.popHandler, { once: true });
    }
    if (this.sheetAutoFocus) this.input?.focus();
    this.emit('sheet-opened', { presentation: this.presentation });
  }

  private sheetClosed(): void {
    if (!this.sheetOpen) return;
    this.sheetOpen = false;
    if (this.lockBodyScroll) document.body.style.overflow = this.bodyOverflow;
    if (this.popHandler) {
      window.removeEventListener('popstate', this.popHandler);
      this.popHandler = undefined;
      if (this.closeReason !== 'back' && typeof history !== 'undefined')
        history.back();
    }
    const list = this.shadowRoot?.querySelector<HTMLElement>('[part=listbox]');
    list?.style.removeProperty('transform');
    this.emit('sheet-closed', { reason: this.closeReason });
    this.buzz('threshold');
    if (this.sheetRestoreFocus && this.closeReason !== 'outside')
      (this.sheetReturnFocus as HTMLElement | null)?.focus?.();
    this.closeReason = 'programmatic';
  }

  /** Closes the sheet and reports why (`close-button`, `done`, `swipe`, `back`, ...). */
  closeSheet(reason = 'api'): void {
    this.closeReason = reason;
    this.setOpen(false);
  }

  /** Moves the sheet to one of `sheet-detents` (fractions of the viewport height). */
  setDetent(index: number): void {
    const d = this.sheetDetents;
    if (!d?.length) return;
    const at = Math.max(0, Math.min(index, d.length - 1));
    this.detentIndex = at;
    this.style.setProperty('--war-sheet-height', `${d[at]! * 100}dvh`);
    this.emit('detent-change', { index: at, height: d[at] });
  }

  private readonly onSheetPointerDown = (event: PointerEvent): void => {
    if (!this.swipeToDismiss || !this.inSheetMode) return;
    const target = event.target as Element;
    const zone = target.closest('[part=sheet-header]')
      ? 'header'
      : target.closest('[part=sheet-handle]')
        ? 'handle'
        : 'content';
    const list = event.currentTarget as HTMLElement;
    const ok =
      zone !== 'content' ||
      (this.swipeHandle === 'sheet' &&
        this.swipeFromContent === 'whenScrolledToTop' &&
        list.scrollTop === 0);
    if (!ok) return;
    if (zone === 'header' && this.swipeHandle === 'handle') return;
    this.swipe = { y: event.clientY, t: event.timeStamp, dy: 0 };
    this.emit('swipe-start', { zone });
    const move = (e: PointerEvent): void => {
      if (!this.swipe) return;
      this.swipe.dy = Math.max(0, e.clientY - this.swipe.y);
      list.style.transform = `translateY(${this.swipe.dy}px)`;
    };
    const up = (e: PointerEvent): void => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      const sw = this.swipe;
      this.swipe = undefined;
      if (!sw) return;
      const velocity = sw.dy / Math.max(1, e.timeStamp - sw.t);
      const dismiss =
        sw.dy >= this.swipeDismissThreshold ||
        velocity >= this.swipeVelocityThreshold;
      this.emit('swipe-end', { distance: sw.dy, velocity, dismissed: dismiss });
      list.style.removeProperty('transform');
      if (dismiss) this.closeSheet('swipe');
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  private renderSheetHeader(): unknown {
    if (!this.inSheetMode || !this.open) return nothing;
    const detents = this.sheetDetents;
    return html`${
        this.swipeToDismiss || detents?.length
          ? html`<div
              part="sheet-handle"
              aria-hidden="true"
              @click=${() => {
                if (detents?.length)
                  this.setDetent((this.detentIndex + 1) % detents.length);
              }}
            ></div>`
          : nothing
      }
      <div part="sheet-header" role="presentation">
        ${this.sheetTitle ? html`<span part="sheet-title">${this.sheetTitle}</span>` : nothing}
        ${
          this.multiple && this.sheetDoneLabel
            ? html`<button
                part="sheet-done"
                type="button"
                @mousedown=${(e: Event) => e.preventDefault()}
                @click=${() => this.closeSheet('done')}
              >
                ${this.sheetDoneLabel}
              </button>`
            : nothing
        }
        ${
          this.showSheetCloseButton
            ? html`<button
                part="sheet-close"
                type="button"
                aria-label=${this.sheetCloseLabel}
                @mousedown=${(e: Event) => e.preventDefault()}
                @click=${() => this.closeSheet('close-button')}
              >
                ×
              </button>`
            : nothing
        }
      </div>`;
  }

  /** Computes the inline/ghost completion for the text just typed. */
  private updateCompletion(text: string, event: InputEvent): void {
    this.pendingCompletion = undefined;
    if (
      this.effectiveAutofill === 'none' ||
      this.model.isComposing ||
      event.isComposing
    )
      return;
    const type = event.inputType ?? '';
    if (type.startsWith('delete')) return;
    if (type === 'insertFromPaste' && !this.autofillOnPaste) return;
    const labels = this.results.filter((o) => !o.disabled).map((o) => o.label);
    this.pendingCompletion = autoCompleteFindCompletion(
      text,
      labels,
      this.completionMatcher,
      this.autofillCase,
    );
    if (this.pendingCompletion)
      this.announce(
        `${this.pendingCompletion.label}, press ${this.effectiveAutofill === 'ghost' ? 'Right Arrow' : 'Enter'} to accept`,
      );
  }

  /** Sets design tokens (CSS custom properties) on this field only; fires `war-theme-change`. */
  setTokens(tokens: Readonly<Record<string, string>>): void {
    for (const [k, v] of Object.entries(tokens)) {
      const name = k.startsWith('--') ? k : `--${k}`;
      this.themeTokens[name] = v;
      this.style.setProperty(name, v);
    }
    this.emit('theme-change', { tokens: { ...this.themeTokens } });
  }

  getThemeTokens(): Readonly<Record<string, string>> {
    return { ...this.themeTokens };
  }

  /** Applies a named theme to this field (`data-war-theme`) and tells listeners. */
  setTheme(name: string): void {
    this.setAttribute('data-war-theme', name);
    const tokens = autoCompleteFeature('theme').autoCompleteResolveTheme(name);
    if (tokens) this.setTokens(tokens);
    this.emit('theme-change', { theme: name });
  }

  /** The tokens set on this field as `json`, `css` or a `defineTheme` snippet. */
  exportTokens(format: 'css' | 'json' | 'snippet' = 'json'): string {
    return autoCompleteFeature('theme').autoCompleteExportTokens(
      this.themeTokens,
      format,
    );
  }

  /** Applies tokens from `exportTokens('json')`; returns whether the data was valid. */
  importTokens(json: string): boolean {
    const tokens = autoCompleteFeature('theme').autoCompleteImportTokens(json);
    if (!tokens) return false;
    this.setTokens(tokens);
    return true;
  }

  private ensureSections(): void {
    const rc = this.recentSearches;
    const eq = this.emptyQuery;
    if (!rc && !eq && !this.suggestionProviders) {
      this.composer = undefined;
      return;
    }
    if (rc) {
      const cfg: HistoryConfig = { ...rc };
      if (this.piiFilter) {
        const prev = cfg.isSensitive;
        cfg.isSensitive = (t) =>
          autoCompleteFeature('security').autoCompleteDetectPii(t).length > 0 ||
          (prev?.(t) ?? false);
      }
      if (this.sensitive) cfg.private = true;
      delete (cfg as Record<string, unknown>).label;
      delete (cfg as Record<string, unknown>).limit;
      delete (cfg as Record<string, unknown>).showWhileTyping;
      delete (cfg as Record<string, unknown>).syncTabs;
      const userConsent = cfg.hasConsent;
      this.history = new (autoCompleteFeature('history').HistoryStore)({
        ...cfg,
        hasConsent: () =>
          this.consentGranted && (userConsent ? userConsent() : true),
        onEvent: (ev) => {
          const names: Record<string, string> = {
            record: 'recent-add',
            remove: 'recent-remove',
            clear: 'history-clear',
            pin: 'pin-change',
            sync: 'recent-sync',
            storageError: 'recent-error',
          };
          const name = names[ev.type];
          if (name) this.emit(name, ev);
          cfg.onEvent?.(ev);
        },
        ...(this.suggestionContext ? { context: this.suggestionContext } : {}),
      });
    }
    const composer = new (autoCompleteFeature('history').SectionComposer)({
      ...(eq?.maxTotal ? { totalLimit: eq.maxTotal } : {}),
      ...(eq?.dedupeAcross === false ? { dedupe: false } : {}),
      onProviderError: (detail) => this.emit('provider-error', detail),
    });
    if (rc?.syncTabs && !this.storageSync && typeof window !== 'undefined') {
      this.storageSync = () => {
        this.history?.reload();
        this.refreshSections();
      };
      window.addEventListener('storage', this.storageSync);
    }
    const providers: SectionProvider[] = [];
    if (eq?.pinned?.length)
      providers.push({
        id: 'pinned',
        label: eq.pinnedLabel ?? 'Pinned',
        when: 'empty',
        items: () =>
          (eq.pinned ?? []).map((text) => ({ text, section: 'pinned' })),
      });
    if (this.history)
      providers.push({
        ...autoCompleteFeature('history').recentsProvider(
          this.history,
          rc?.label ?? 'Recent',
          rc?.limit ?? 5,
        ),
        when: rc?.showWhileTyping ? 'always' : 'empty',
      });
    if (eq?.popular)
      providers.push({
        id: 'popular',
        label: eq.popularLabel ?? 'Popular',
        when: 'empty',
        limit: eq.popularLimit ?? 5,
        items: () =>
          (typeof eq.popular === 'function'
            ? eq.popular()
            : (eq.popular ?? [])
          ).map((text): SectionItem => ({ text, section: 'popular' })),
      });
    for (const p of this.suggestionProviders ?? []) providers.push(p);
    const order = eq?.order;
    if (order)
      providers.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    for (const p of providers) composer.register(p);
    this.composer = composer;
  }

  private refreshSections(): void {
    if (!this.composer) return;
    void this.composer
      .compose(this.typed ? this.model.inputValue : '', this.suggestionContext)
      .then((sections) => {
        if (!sections) return;
        this.sectionRows = sections;
        this.requestUpdate();
      });
  }

  /** The remembered recent searches, newest first. */
  getRecent(): readonly string[] {
    return this.history?.recents().map((e) => e.text) ?? [];
  }

  removeRecent(text: string): boolean {
    const done = this.history?.remove(text) ?? false;
    if (done) this.refreshSections();
    return done;
  }

  /** Records an entry as if it had been searched; returns whether it was stored. */
  addRecent(text: string): boolean {
    const done = this.history?.record(text, 'select') ?? false;
    if (done) this.refreshSections();
    return done;
  }

  /** Replaces the recent list with these texts (newest first). */
  setRecent(list: readonly string[]): void {
    this.history?.clear();
    for (const text of [...list].reverse())
      this.history?.record(text, 'select');
    this.refreshSections();
  }

  /** The history as JSON text, to save or move. */
  exportRecent(): string {
    return this.history?.export() ?? '[]';
  }

  /** Loads a history from `exportRecent()`; `merge` (default) keeps what is there. */
  importRecent(
    json: string,
    options: { mode?: 'replace' | 'merge' } = {},
  ): boolean {
    const ok = this.history?.import(json, options.mode ?? 'merge') ?? false;
    if (ok) this.refreshSections();
    return ok;
  }

  /** Starts an edit from a grid cell: opens the list and optionally seeds the input with the key that began the edit. */
  startEdit(seed?: string): void {
    if (seed !== undefined) {
      this.typed = true;
      this.model.setInputValue(seed, { emitEvent: true });
    }
    this.setOpen(true);
    this.input?.focus();
    this.emit('edit-start', { seed });
  }

  /** Steps the value back to the one before the last change; returns whether it moved. */
  undo(): boolean {
    const prev = this.undoStack.pop();
    if (prev === undefined) return false;
    this.redoStack.push(this.value);
    return this.replay(prev);
  }

  /** Re-applies a value that `undo()` stepped back from. */
  redo(): boolean {
    const next = this.redoStack.pop();
    if (next === undefined) return false;
    this.undoStack.push(this.value);
    return this.replay(next);
  }

  private replay(value: string): boolean {
    this.replaying = true;
    this.value = value;
    this.lastCommitted = value;
    const hit = this.optionModel.options.find((o) => String(o.value) === value);
    this.model.setValue(hit ? this.optionModel.committedOf(hit) : value, {
      emitEvent: false,
    });
    this.replaying = false;
    this.requestUpdate();
    this.emit('history-step', { value });
    return true;
  }

  /** Allows or blocks writing the history to persistent storage (memory is always kept). */
  setConsent(granted: boolean): void {
    this.consentGranted = granted;
    this.history?.reload();
    this.refreshSections();
  }

  clearRecent(options: { includePins?: boolean } = {}): void {
    this.history?.clear(options.includePins === false);
    this.refreshSections();
  }

  pinRecent(text: string, pinned = true): boolean {
    return this.history?.pin(text, pinned) ?? false;
  }

  /** Records a search in the history (used on select / Enter / blur). */
  recordRecent(
    text: string,
    trigger: 'select' | 'enter' | 'blur' | 'create' = 'select',
  ): void {
    if (this.history?.record(text, trigger)) this.refreshSections();
  }

  private renderSections(): unknown {
    if (this.sectionRows.length === 0) return nothing;
    return this.sectionRows.map(
      (section) =>
        html`<div part="section" role="group" aria-label=${section.label}>
          <div part="section-label" role="presentation">
            ${this.sectionHeaderTemplate ? this.sectionHeaderTemplate({ id: section.id, label: section.label, count: section.items.length }) : section.label}
            ${
              section.id === 'recent' && this.recentSearches
                ? html`<button
                    part="history-clear"
                    type="button"
                    tabindex="-1"
                    @mousedown=${(e: Event) => e.preventDefault()}
                    @click=${() => this.clearRecent()}
                  >
                    Clear
                  </button>`
                : nothing
            }
          </div>
          ${section.items.map(
            (item) =>
              html`<div
                part="option section-item"
                role="option"
                aria-selected="false"
                data-section=${section.id}
                @mousedown=${(e: Event) => e.preventDefault()}
                @click=${() => this.pickSectionItem(item)}
              >
                ${this.sectionTemplates?.[section.id]?.(item) ?? item.text}
                ${
                  section.id === 'recent'
                    ? html`<button
                        part="recent-remove"
                        type="button"
                        tabindex="-1"
                        aria-label=${`Remove ${item.text}`}
                        @mousedown=${(e: Event) => e.preventDefault()}
                        @click=${(e: Event) => {
                          e.stopPropagation();
                          this.removeRecent(item.text);
                        }}
                      >
                        ×
                      </button>`
                    : nothing
                }
              </div>`,
          )}
        </div>`,
    );
  }

  private pickSectionItem(item: SectionItem): void {
    const known = this.optionModel.options.find(
      (o) => o.label.toLowerCase() === item.text.toLowerCase(),
    );
    if (known) this.choose(known);
    else if (this.freeText) {
      if (this.multiple) this.addTag(item.text);
      else this.model.select(item.text);
      this.setOpen(false);
    } else this.setInput(item.text);
    this.emit('section-pick', { section: item.section, text: item.text });
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (
      this.redactQuery !== 'none' &&
      detail !== null &&
      typeof detail === 'object' &&
      typeof (detail as { query?: unknown }).query === 'string'
    ) {
      detail = {
        ...(detail as object),
        query: autoCompleteRedactQuery(
          (detail as unknown as { query: string }).query,
          this.redactQuery,
        ),
      } as unknown as T;
    }
    if (this.debugEvents) {
      this.eventLog.push({
        name,
        sequence: ++this.eventSeq,
        timestamp: performance.now(),
        ...(name === 'request' ? { detail } : {}),
      });
      if (this.eventLog.length > 200) this.eventLog.shift();
    }
    this.bus.emit(name, detail);
    return super.emit(name, detail, options);
  }

  /** The field as a state machine: `closed`, `open`, `loading`, `empty` or `error`. */
  getMachineState(): 'closed' | 'open' | 'loading' | 'empty' | 'error' {
    if (this.requestError) return 'error';
    if (!this.open) return 'closed';
    if (this.requestPending) return 'loading';
    return this.results.length === 0 ? 'empty' : 'open';
  }

  /** Whether `send(event)` would do something in the current state. */
  canSend(event: 'open' | 'close' | 'clear' | 'select'): boolean {
    const state = this.getMachineState();
    switch (event) {
      case 'open':
        return state === 'closed' || state === 'error';
      case 'close':
        return state !== 'closed';
      case 'clear':
        return this.model.inputValue !== '' || this.value !== '';
      case 'select':
        return state === 'open' && this.tracker.index >= 0;
    }
  }

  /** Moves the machine: `open`, `close`, `clear` or `select` (the highlighted option). */
  send(event: 'open' | 'close' | 'clear' | 'select'): boolean {
    if (!this.canSend(event)) return false;
    if (event === 'open') this.setOpen(true);
    else if (event === 'close') this.setOpen(false);
    else if (event === 'clear') this.clear();
    else if (this.tracker.active) this.choose(this.tracker.active);
    return true;
  }

  /** A bug-report snapshot: configuration, state and warnings. The query text is redacted unless `includeQuery`. */
  async getDebugSnapshot(
    options: { includeQuery?: boolean } = {},
  ): Promise<ReturnType<typeof autoCompleteDebugSnapshot>> {
    const snapshot = autoCompleteFeature('devtools').autoCompleteDebugSnapshot;
    return snapshot(
      {
        options: this.options,
        dataSource: this.dataSource,
        multiple: this.multiple,
        freeSolo: this.freeSolo,
        debounce: this.debounce,
        label: this.label,
        placeholder: this.placeholder,
        disabled: this.disabled,
        readonly: this.readonly,
        virtualized: this.virtualScroll,
        maxResults: this.maxResults,
        autoHighlight: this.autoHighlight,
      },
      {
        query: this.model.inputValue,
        open: this.open,
        resultCount: this.results.length,
        activeIndex: this.tracker.index,
      },
      options,
    );
  }

  /** With `debug` on: request start, end and error events with their times, oldest first. */
  getDebugTimeline(): { phase: string; query: string; at: number }[] {
    return this.eventLog
      .filter((e) => e.name === 'request')
      .map((e) => {
        const d = e.detail as { phase: string; query: string };
        return { phase: d.phase, query: d.query, at: e.timestamp };
      });
  }

  /** The key bindings and the ARIA state the field uses right now. */
  getKeyboardMap(): {
    keys: Record<string, readonly string[]>;
    aria: ReturnType<WarAutocomplete['getA11yState']>;
    emptyPanel: Record<string, string>;
  } {
    return {
      keys: { ...autoCompleteDefaultKeys, ...(this.keyBindings ?? {}) },
      aria: this.getA11yState(),
      emptyPanel: {
        ArrowDown: 'Next suggestion',
        ArrowUp: 'Previous suggestion',
        Enter: 'Search for the suggestion',
        Delete: 'Remove the highlighted recent search',
        Escape: 'Close the panel',
      },
    };
  }

  /** Spoken summary of the empty-query sections, such as `3 recent, 2 pinned suggestions available`. Override with `emptyPanelSummary`. */
  getEmptyPanelSummary(): string {
    const counts = this.sectionRows
      .filter((section) => section.items.length > 0)
      .map((section) => ({
        id: section.id,
        label: section.label,
        count: section.items.length,
      }));
    if (counts.length === 0) return '';
    if (this.emptyPanelSummary) return this.emptyPanelSummary(counts);
    return `${counts.map((c) => `${c.count} ${c.label.toLowerCase()}`).join(', ')} suggestions available`;
  }

  /** Announces the empty-query summary to screen readers; returns the text. */
  announceEmptyPanel(): string {
    const text = this.getEmptyPanelSummary();
    if (text) this.announce(text);
    return text;
  }

  /** With `debug` on: the last 200 events with their order and time, oldest first. */
  getEventLog(): readonly {
    name: string;
    sequence: number;
    timestamp: number;
  }[] {
    return [...this.eventLog];
  }

  /** Subscribes to an event by its short name (`change`, `open`, ...): same payload as `war-*`. */
  on(name: string, listener: AutoCompleteListener): () => void {
    return this.bus.on(name, listener);
  }

  off(name: string, listener: AutoCompleteListener): void {
    this.bus.off(name, listener);
  }

  /** Registers a plugin; hooks and middleware join the chains in resolved order. */
  use(plugin: AutoCompletePlugin): this {
    this.plugins = [...(this.plugins ?? []), plugin];
    return this;
  }

  /** Errors found when ordering the plugins (missing requires, conflicts, cycles). */
  get pluginErrors(): readonly string[] {
    return autoCompleteResolvePlugins(this.plugins ?? []).errors;
  }

  private syncPlugins(): void {
    for (const p of this.installedPlugins) p.destroy?.();
    const { order, errors } = autoCompleteResolvePlugins(this.plugins ?? []);
    this.installedPlugins = order;
    for (const p of order) p.install?.(this);
    for (const e of errors) this.emit('plugin-error', { message: e });
  }

  private allQuery(): readonly AutoCompleteQueryMiddleware[] {
    return [
      ...(this.queryMiddleware ?? []),
      ...this.installedPlugins.flatMap((p) =>
        p.queryMiddleware ? [p.queryMiddleware] : [],
      ),
    ];
  }

  private allSelection(): readonly AutoCompleteSelectionMiddleware<unknown>[] {
    return [
      ...(this.selectionMiddleware ?? []),
      ...this.installedPlugins.flatMap((p) =>
        p.selectionMiddleware ? [p.selectionMiddleware] : [],
      ),
    ];
  }

  /** Moves the active option to an index or key and fires `highlight-change`. */
  setHighlight(keyOrIndex: number | string): boolean {
    const index =
      typeof keyOrIndex === 'number'
        ? keyOrIndex
        : this.results.findIndex(
            (o) => String(o.value) === keyOrIndex || o.label === keyOrIndex,
          );
    if (index < 0 || index >= this.results.length) return false;
    this.tracker.setActiveIndex(index);
    this.revealActive();
    this.requestUpdate();
    return true;
  }

  /** Brings an option into view (and highlights it). */
  scrollToOption(key: number | string): boolean {
    const ok = this.setHighlight(key);
    if (ok)
      void this.updateComplete.then(() =>
        this.shadowRoot
          ?.querySelector('[part~=option-active]')
          ?.scrollIntoView?.({ block: 'nearest' }),
      );
    return ok;
  }

  /** The closest dialog, drawer or modal overlay that contains the field (looking through shadow roots), if any. */
  protected overlayAncestor(): Element | undefined {
    let node: Node | null = this;
    while (node) {
      const el: Element | null =
        node instanceof Element
          ? node.parentElement
          : ((node as ShadowRoot).host ?? null);
      if (!el) {
        const root = node.getRootNode();
        node = root instanceof ShadowRoot ? root.host : null;
        if (node && node.nodeType === 1 && this.isOverlay(node as Element))
          return node as Element;
        continue;
      }
      if (this.isOverlay(el)) return el;
      node = el;
    }
    return undefined;
  }

  private isOverlay(el: Element): boolean {
    return el.matches(
      'dialog, [role=dialog], [role=alertdialog], [aria-modal=true], war-dialog, war-drawer, war-modal, war-sheet',
    );
  }

  /** Where the popup lives: the document, a shadow root or a same-origin iframe. */
  getPortalContext(): {
    kind: 'document' | 'shadow-root' | 'iframe';
    root: Node;
  } {
    const root = this.getRootNode();
    if (root instanceof ShadowRoot) return { kind: 'shadow-root', root };
    const win = this.ownerDocument.defaultView;
    const inFrame = Boolean(win && win.frameElement);
    return { kind: inFrame ? 'iframe' : 'document', root };
  }

  /** Whether the popup is drawn in the top layer with viewport positioning. */
  protected get portalActive(): boolean {
    if (this.portal === 'body') return true;
    if (this.portal !== 'auto') return false;
    return Boolean(this.overlayAncestor()) || this.hasTransformedAncestor();
  }

  private syncTopLayer(list: HTMLElement, on: boolean): void {
    const el = list as HTMLElement & {
      showPopover?: () => void;
      hidePopover?: () => void;
    };
    if (typeof el.showPopover !== 'function') return;
    try {
      if (on && !list.matches(':popover-open')) {
        list.setAttribute('popover', 'manual');
        el.showPopover();
      } else if (!on && list.hasAttribute('popover')) {
        if (list.matches(':popover-open')) el.hidePopover?.();
        list.removeAttribute('popover');
      }
    } catch {
      /* selector or popover unsupported: stay inline */
    }
  }

  private hasTransformedAncestor(): boolean {
    for (
      let el: Element | null = this.parentElement;
      el;
      el = el.parentElement
    ) {
      const cs = getComputedStyle(el);
      if (cs.transform !== 'none' || cs.contain.includes('paint')) return true;
    }
    return false;
  }

  /** Picks `dropdown`, `sheet` or `fullscreen` and fires `presentation-change` on a change. */
  private syncPresentation(): void {
    if (this.presentationLockWhileOpen && this.sheetOpen) return;
    const narrow = window.innerWidth <= this.mobileBreakpoint;
    const next =
      this.presentationMode === 'auto'
        ? narrow
          ? 'sheet'
          : 'dropdown'
        : this.presentationMode === 'popup'
          ? 'dropdown'
          : this.presentationMode;
    if (next === this.presentation) return;
    this.presentation = next;
    this.setAttribute('data-presentation', next);
    this.emit('presentation-change', { presentation: next });
    this.requestUpdate();
  }

  private bindViewport(): void {
    const vv = typeof visualViewport === 'undefined' ? null : visualViewport;
    if (!vv || this.viewportBound) return;
    this.viewportBound = true;
    const update = (): void => {
      const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      this.style.setProperty('--war-keyboard-inset', `${inset}px`);
      this.emit('viewport-change', { inset });
      if (this.open) this.reposition();
    };
    vv.addEventListener('resize', update);
    this.viewportOff = () => {
      vv.removeEventListener('resize', update);
      this.viewportBound = false;
    };
    update();
  }

  private viewportOff: (() => void) | undefined;

  /** Recomputes the list position (flip, shift, fit) from the current boxes. */
  reposition(): void {
    const list = this.shadowRoot?.querySelector<HTMLElement>('[part=listbox]');
    const base = this.shadowRoot?.querySelector<HTMLElement>('[part=base]');
    if (!list || !base || !this.open) return;
    this.syncPresentation();
    const anchorEl =
      this.anchorElement === 'input'
        ? (this.input ?? base)
        : this.anchorElement === 'wrapper'
          ? base
          : this.anchorElement;
    const a = anchorEl.getBoundingClientRect();
    const boundary = this.collisionBoundary?.getBoundingClientRect() ?? {
      top: 0,
      left: 0,
      right: window.innerWidth,
      bottom: window.innerHeight,
    };
    const cap =
      this.listMaxHeight ??
      parseFloat(
        getComputedStyle(this).getPropertyValue(
          '--war-autocomplete-max-height',
        ),
      ) ??
      256;
    const legacy = this.popupPlacement === 'top' ? 'top-start' : undefined;
    const result = autoCompletePosition({
      anchor: a,
      popup: { width: list.offsetWidth, height: list.scrollHeight },
      boundary,
      placement: legacy ?? this.listPlacement,
      flip: this.flip,
      minSpace: this.flipMinSpace,
      shift: this.shift,
      padding: this.collisionPadding,
      gap: this.popupGap ?? 4,
      ...(Number.isFinite(cap) ? { maxHeight: cap } : {}),
      fitToAvailableSpace: this.fitToAvailableSpace,
      minHeight: this.minPopupHeight,
      rtl: getComputedStyle(this).direction === 'rtl',
    });
    const portalled = this.presentation === 'dropdown' && this.portalActive;
    this.syncTopLayer(list, portalled);
    const fixed =
      this.presentation === 'dropdown' &&
      (portalled ||
        this.positionStrategy === 'fixed' ||
        (this.positionStrategy === 'auto' && this.hasTransformedAncestor()));
    if (fixed) {
      const above = result.placement.startsWith('top');
      const gap = this.popupGap ?? 4;
      list.style.position = 'fixed';
      list.style.insetInlineStart = `${a.left + result.shiftX}px`;
      list.style.insetInlineEnd = 'auto';
      list.style.inlineSize = `${a.width}px`;
      list.style.insetBlockStart = above
        ? `${Math.max(0, a.top - gap - Math.min(list.scrollHeight, result.maxHeight))}px`
        : `${a.bottom + gap}px`;
      list.style.insetBlockEnd = 'auto';
      list.style.translate = 'none';
      list.style.margin = '0';
    } else if (list.style.position === 'fixed') {
      for (const p of [
        'position',
        'inset-inline-start',
        'inset-inline-end',
        'inline-size',
        'inset-block-start',
        'inset-block-end',
        'translate',
        'margin',
      ])
        list.style.removeProperty(p);
    }
    this.setAttribute(
      'data-placement',
      result.placement.split('-')[0] ?? 'bottom',
    );
    this.toggleAttribute('data-flipped', result.flipped);
    this.toggleAttribute('data-shifted', result.shifted);
    this.toggleAttribute(
      'data-anchor-hidden',
      this.hideWhenDetached &&
        (a.bottom < boundary.top || a.top > boundary.bottom),
    );
    this.style.setProperty('--war-autocomplete-shift', `${result.shiftX}px`);
    if (this.fitToAvailableSpace)
      this.style.setProperty(
        '--war-autocomplete-max-height',
        `${result.maxHeight}px`,
      );
    if (result.placement !== this.lastPlacement) {
      this.lastPlacement = result.placement;
      this.emit('placement-change', {
        placement: result.placement,
        flipped: result.flipped,
      });
    }
    this.emit('position-update', result);
  }

  private readonly onScrollOrResize = (event: Event): void => {
    if (!this.open) return;
    const inside =
      event.target instanceof Node && this.shadowRoot?.contains(event.target);
    if (inside) return;
    if (this.scrollBehavior === 'close' && event.type === 'scroll')
      this.setOpen(false);
    else if (this.scrollBehavior === 'reposition' || event.type === 'resize')
      this.reposition();
    else if (this.scrollBehavior === 'block') event.preventDefault();
  };

  /** The pending completion, if any. */
  getCompletion(): AutoCompleteCompletion | undefined {
    return this.pendingCompletion;
  }

  /** Accepts the completion into the text. */
  acceptCompletion(): boolean {
    const c = this.pendingCompletion;
    if (!c) return false;
    this.pendingCompletion = undefined;
    this.typed = true;
    this.model.input(autoCompleteCompletionText(c, this.autofillCase));
    this.requestUpdate();
    return true;
  }

  /** Drops the completion and keeps what was typed. */
  dismissCompletion(): boolean {
    if (!this.pendingCompletion) return false;
    this.pendingCompletion = undefined;
    this.requestUpdate();
    return true;
  }

  /** Replaces the text and recomputes the list without committing. */
  setInput(text: string): void {
    this.typed = true;
    this.pendingCompletion = undefined;
    this.model.input(text);
    this.source?.input(text, false);
    this.requestUpdate();
  }

  /** Cleans pasted text; `null` means the paste was cancelled. */
  private cleanPaste(raw: string): string | null {
    const opts: AutoCompletePasteOptions = {
      ...(this.maxQueryLength !== undefined
        ? { maxLength: this.maxQueryLength }
        : {}),
      ...this.sanitizePaste,
      singleLine: !this.multiple || this.sanitizePaste?.singleLine !== false,
    };
    const res = autoCompleteFeature('security').autoCompleteSanitizePaste(
      raw,
      opts,
    );
    if (res.notes.length > 0)
      this.emit('paste-sanitized', { notes: res.notes });
    return res.text;
  }

  /** Items the security audit would flag in the current configuration. */
  securityReport(): string[] {
    const report = autoCompleteFeature('security').autoCompleteSecurityReport({
      historyEnabled: this.recentSearches !== undefined,
      historyPersistent: this.recentSearches?.storage !== undefined,
      sensitive: this.sensitive,
      ...(this.maxQueryLength !== undefined
        ? { maxQueryLength: this.maxQueryLength }
        : {}),
    });
    for (const r of report) this.emit('security-warning', { message: r });
    return report;
  }

  private readonly onPaste = (event: ClipboardEvent): void => {
    const plain = event.clipboardData?.getData('text/plain');
    if (
      plain !== undefined &&
      (this.sanitizePaste ||
        this.maxQueryLength !== undefined ||
        /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/.test(
          plain,
        ))
    ) {
      const cleaned = this.cleanPaste(plain);
      event.preventDefault();
      if (cleaned === null || !this.input) return;
      const field = this.input;
      const start = field.selectionStart ?? field.value.length;
      const end = field.selectionEnd ?? start;
      let next = field.value.slice(0, start) + cleaned + field.value.slice(end);
      if (this.maxQueryLength !== undefined)
        next = next.slice(0, this.maxQueryLength);
      field.value = next;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    if (!this.multiple || !this.freeText || !this.tokenizeOnPaste) return;
    const text = event.clipboardData?.getData('text') ?? '';
    const seps = this.tokenSeparatorPattern ?? this.tokenSeparators;
    const multi = autoCompleteTokenize(text, seps, { quote: this.quoteChar });
    if (multi.length < 2 && !/[\n\r]/.test(text)) return;
    event.preventDefault();
    const added = this.tokenize(text);
    this.emit('paste-tokens', { text, added });
  };

  /** Swaps the default texts for the locale's; texts you set yourself are kept. */
  private applyLocaleStrings(): void {
    const from = autoCompleteStrings(this.appliedLocale);
    const to = autoCompleteStrings(autoCompleteSafeLocale(this.locale));
    const swap = (current: string, a: string, b: string): string =>
      current === a ? b : current;
    this.noResultsText = swap(this.noResultsText, from.noResults, to.noResults);
    this.loadingText = swap(this.loadingText, from.loading, to.loading);
    this.errorText = swap(this.errorText, from.error, to.error);
    this.retryText = swap(this.retryText, from.retry, to.retry);
    this.appliedLocale = this.locale;
  }

  private applyPreset(): void {
    if (!this.preset) return;
    const p = autoCompletePresets[this.preset];
    this.autofill = p.autofill;
    this.autofillCase = p.autofillCase;
  }

  private readonly onInput = (event: Event): void => {
    let text = (event.target as HTMLInputElement).value;
    if (this.isBrowserAutofill(event as InputEvent)) {
      this.emit('autofill', { value: text });
      if (this.autofillBehavior === 'ignore') {
        (event.target as HTMLInputElement).value = this.model.inputValue;
        return;
      }
      if (this.autofillBehavior === 'resolveToOption') {
        const hit = this.optionMatcher
          ? this.optionMatcher(
              text,
              this.optionModel.options.map((o) => o.item),
            )
          : this.optionModel.options.find(
              (o) => o.label.toLowerCase() === text.trim().toLowerCase(),
            )?.item;
        const option = this.optionModel.options.find((o) => o.item === hit);
        if (option) {
          this.choose(option);
          return;
        }
      }
    }
    if (
      this.multiple &&
      this.freeText &&
      !(event as InputEvent).isComposing &&
      !this.model.isComposing
    ) {
      const isSep = (c: string): boolean =>
        this.tokenSeparatorPattern
          ? new RegExp(this.tokenSeparatorPattern.source).test(c)
          : this.tokenSeparators.includes(c) ||
            this.tokenSeparators.includes(
              (
                { '，': ',', '；': ';', '、': ',', '　': ' ' } as Record<
                  string,
                  string
                >
              )[c] ?? '\u0000',
            );
      const chars = [...text];
      const last = chars
        .map((c, i) => (isSep(c) ? i : -1))
        .reduce((a, b) => Math.max(a, b), -1);
      if (last >= 0) {
        const head = chars.slice(0, last + 1).join('');
        text = chars.slice(last + 1).join('');
        this.tokenize(head);
        (event.target as HTMLInputElement).value = text;
      }
    }
    this.typed = true;
    this.lastInputType = (event as InputEvent).inputType ?? '';
    this.model.input(text);
    this.autoPages = 0;
    this.afterEdit();
    const mapped = autoCompleteRunQuery(this.allQuery(), text);
    if (this.composer) this.refreshSections();
    if (mapped !== null) this.source?.input(mapped, this.model.isComposing);
    if (this.filterDelayMs > 0 && !this.source) {
      clearTimeout(this.queryFilterTimer);
      const latest = text;
      this.filterPending = true;
      this.queryFilterTimer = setTimeout(() => {
        this.filterPending = false;
        if (this.model.inputValue !== latest) return;
        this.results = this.computeResults();
        this.tracker.update(this.results);
        this.requestUpdate();
      }, this.filterDelayMs);
    } else this.results = this.computeResults();
    this.updateCompletion(text, event as InputEvent);
    this.tracker.update(this.results);
    this.tracker.setActiveIndex(
      this.autoHighlight && this.results.length > 0 ? 0 : -1,
    );
    const long = text.trim().length >= this.minLength;
    this.setOpen(long);
    this.requestUpdate();
  };

  protected choose(option: OptionItem<unknown>): void {
    if (option.disabled) return;
    this.buzz('selection');
    const node = this.acTreeByItem.get(option.item);
    if (node && !this.acTreeSelectable(node)) {
      if (node.hasChildren) this.toggleTreeNode(node.key);
      return;
    }
    if (
      !this.emit(
        'before-select',
        { value: this.optionModel.committedOf(option) },
        { cancelable: true },
      )
    )
      return;
    const chain = this.allSelection();
    if (chain.length > 0 && !this.multiple) {
      void autoCompleteRunSelection(
        chain,
        this.optionModel.committedOf(option),
      ).then((r) => {
        if ('reject' in r) {
          this.emit('select-rejected', { message: r.reject });
          return;
        }
        this.model.select(r.value);
        this.setOpen(false);
      });
      return;
    }
    this.recordRecent(option.label, 'select');
    if (this.multiple) {
      this.multiChoose(option);
      return;
    }
    this.model.select(this.optionModel.committedOf(option));
    this.setOpen(false);
    this.restoreFocus();
  }

  /** Puts focus back on the input with the caret after the text. */
  protected restoreFocus(): void {
    const field = this.input;
    if (!field) return;
    field.focus();
    const end = field.value.length;
    field.setSelectionRange(end, end);
  }

  protected move(direction: 1 | -1): void {
    const count = this.results.length;
    if (count === 0) return;
    let next = this.tracker.index + direction;
    if (!this.loopNavigation) {
      next = Math.min(count - 1, Math.max(0, next));
      if (this.results[next]?.disabled) return;
    }
    for (let i = 0; i < count; i++) {
      if (next < 0) next = count - 1;
      if (next >= count) next = 0;
      if (!this.results[next]?.disabled) break;
      next += direction;
    }
    this.tracker.setActiveIndex(next);
    this.revealActive();
    this.requestUpdate();
  }

  /** The effective key map (defaults plus `keyBindings`). */
  getKeyMap(): Record<AutoCompleteKeyAction, readonly string[]> {
    return { ...autoCompleteDefaultKeys, ...(this.keyBindings ?? {}) };
  }

  private jumpBy(delta: number): void {
    const count = this.results.length;
    if (count === 0) return;
    const page =
      this.pageJump ??
      Math.max(
        5,
        Math.floor(this.listHeight / Math.max(1, this.itemHeight)) || 5,
      );
    const from =
      this.tracker.index < 0 ? (delta > 0 ? -1 : count) : this.tracker.index;
    let next = Math.min(count - 1, Math.max(0, from + delta * page));
    while (this.results[next]?.disabled && next > 0 && next < count - 1)
      next += delta;
    this.tracker.setActiveIndex(next);
    this.revealActive();
    this.requestUpdate();
  }

  /** Runs the configurable keyboard actions; returns `true` when the key was handled. */
  private runKeyAction(event: KeyboardEvent): boolean {
    const action = autoCompleteResolveKeyAction(
      autoCompleteKeyCombo(event),
      this.getKeyMap(),
    );
    if (!action) return false;
    if (this.beforeKeyAction?.({ action, key: event.key }) === false) {
      event.preventDefault();
      return true;
    }
    const veto = !this.emit(
      'before-key-action',
      { action, key: event.key },
      { cancelable: true },
    );
    if (veto) {
      event.preventDefault();
      return true;
    }
    switch (action) {
      case 'pageNext':
      case 'pagePrevious':
        event.preventDefault();
        if (!this.open) this.setOpen(true);
        this.jumpBy(action === 'pageNext' ? 1 : -1);
        return true;
      case 'first':
      case 'last':
        if (
          this.homeEndTarget === 'caret' ||
          !this.open ||
          this.results.length === 0
        )
          return false;
        event.preventDefault();
        this.tracker.setActiveIndex(
          action === 'first' ? 0 : this.results.length - 1,
        );
        this.revealActive();
        this.requestUpdate();
        return true;
      case 'open':
        event.preventDefault();
        this.setOpen(true);
        return true;
      case 'closeAlt':
        event.preventDefault();
        this.setOpen(false);
        return true;
      case 'next':
        if (event.key !== 'ArrowDown') {
          event.preventDefault();
          if (!this.open) this.setOpen(true);
          this.move(1);
          return true;
        }
        return false;
      case 'previous':
        if (event.key !== 'ArrowUp') {
          event.preventDefault();
          if (!this.open) this.setOpen(true);
          this.move(-1);
          return true;
        }
        return false;
      default:
        return false;
    }
  }

  protected onKeydown = (event: KeyboardEvent): void => {
    if (
      this.disabled ||
      this.readonly ||
      this.model.isComposing ||
      event.isComposing
    )
      return;
    if (this.runKeyAction(event)) return;
    if (
      !this.editable &&
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      event.key !== ' '
    ) {
      this.jumpTo(event.key);
      event.preventDefault();
      return;
    }
    if (this.pendingCompletion) {
      const caretEnd =
        this.input?.selectionStart === this.input?.value.length ||
        this.effectiveAutofill === 'ghost';
      if (event.key === 'Escape') {
        event.preventDefault();
        this.dismissCompletion();
        return;
      }
      if (
        this.effectiveAutofill === 'ghost' &&
        this.acceptsGhostKey(event.key) &&
        caretEnd
      ) {
        event.preventDefault();
        this.acceptCompletion();
        return;
      }
      if (
        this.effectiveAutofill === 'inline' &&
        (event.key === 'Enter' || event.key === 'Tab')
      ) {
        this.acceptCompletion();
      }
    }
    if (this.multiple && this.multiKeydown(event)) return;
    switch (event.key) {
      case 'ArrowDown':
        if (this.arrowKeysNavigateGridWhenClosed && !this.open) break;
        event.preventDefault();
        if (
          this.open &&
          this.source?.hasMore &&
          this.tracker.index === this.results.length - 1
        ) {
          this.source.loadMore();
          break;
        }
        if (!this.open) {
          this.setOpen(true);
          if (!event.altKey) this.move(1);
        } else this.move(1);
        break;
      case 'ArrowUp':
        if (this.arrowKeysNavigateGridWhenClosed && !this.open) break;
        event.preventDefault();
        if (!this.open) {
          this.setOpen(true);
          this.move(-1);
        } else this.move(-1);
        break;
      case 'Home':
      case 'End':
        if (
          this.homeEndTarget === 'list' &&
          this.open &&
          this.tracker.index >= 0
        ) {
          event.preventDefault();
          this.tracker.setActiveIndex(
            event.key === 'Home' ? 0 : this.results.length - 1,
          );
          this.revealActive();
          this.requestUpdate();
        }
        break;
      case 'Enter': {
        const active = this.tracker.active;
        if (this.open && active) {
          event.preventDefault();
          this.choose(active);
        } else {
          this.model.commit();
          this.setOpen(false);
        }
        break;
      }
      case 'Escape': {
        const result = this.model.escape(this.open);
        if (this.open) {
          event.preventDefault();
          this.setOpen(false);
        } else if (result === 'cleared') event.preventDefault();
        break;
      }
      case 'Tab': {
        const active = this.tracker.active;
        const tab =
          this.tabBehavior ?? (this.selectOnTab ? 'commit' : 'discard');
        if (tab === 'commit' && this.open && active && !active.disabled) {
          if (this.multiple) this.multiChoose(active);
          else this.model.select(this.optionModel.committedOf(active));
        }
        this.setOpen(false);
        break;
      }
    }
  };

  protected onFocusout = (event: FocusEvent): void => {
    if (this.renderRoot.contains(event.relatedTarget as Node | null)) return;
    if (
      this.multiple &&
      this.freeText &&
      this.commitOn?.includes('blur') &&
      this.model.inputValue.trim()
    ) {
      if (this.addTag(this.model.inputValue)) this.resetQuery();
    }
    this.model.blur();
    this.setOpen(false);
  };

  protected get virtualActive(): boolean {
    return this.virtualScroll && !this.groupRows;
  }

  /** Virtual scrolling over a grouped list: headers and options are rows of one window. */
  protected get groupVirtual(): boolean {
    return this.virtualScroll && this.groupRows !== undefined;
  }

  /** Header and option rows of the grouped list, in order (the "more" rows are left out). */
  private flatGroupRows(): (GroupHeaderRow | OptionItem<unknown>)[] {
    const rows: (GroupHeaderRow | OptionItem<unknown>)[] = [];
    for (const row of this.groupRows ?? []) {
      if (row.type === 'header') rows.push(row);
      else if (row.type === 'option') rows.push(row.option);
    }
    return rows;
  }

  protected renderVirtualGroups(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    const rows = this.flatGroupRows();
    const height = Math.max(1, Math.floor(this.itemHeight) || 32);
    const overscan = Math.max(0, Math.floor(this.overscan) || 0);
    const axis = new (autoCompleteFeature('virtual').VirtualAxis)({
      count: rows.length,
      estimate: height,
      overscan: overscan * height,
    });
    const { visible } = axis.visibleRange(this.listScroll, this.listHeight);
    let sticky: GroupHeaderRow | undefined;
    for (let i = Math.min(visible.start, rows.length - 1); i >= 0; i--) {
      const row = rows[i];
      if (row && 'type' in row && row.type === 'header') {
        sticky = row;
        break;
      }
    }
    const optionIndex = (option: OptionItem<unknown>): number =>
      results.indexOf(option);
    return html`${
        this.stickyGroupHeaders && sticky
          ? html`<div
              part="group-sticky"
              role="presentation"
              style=${styleMap({
                position: 'sticky',
                insetBlockStart: '0',
                blockSize: '0',
                overflow: 'visible',
                zIndex: '1',
              })}
            >
              <div
                part="group-label group-label-sticky"
                role="presentation"
                style=${styleMap({ blockSize: `${height}px`, boxSizing: 'border-box' })}
              >
                ${this.renderGroupHeader(sticky)}
              </div>
            </div>`
          : nothing
      }
      <div
        part="spacer"
        role="presentation"
        style=${styleMap({ position: 'relative', blockSize: `${axis.totalSize}px` })}
      >
        <div
          part="window"
          role="presentation"
          style=${styleMap({
            position: 'absolute',
            insetInline: '0',
            insetBlockStart: `${axis.offset(visible.start)}px`,
          })}
        >
          ${rows.slice(visible.start, visible.end).map((row) =>
            'type' in row && row.type === 'header'
              ? html`<div
                  part="group-label"
                  role="presentation"
                  style=${styleMap({ blockSize: `${height}px`, boxSizing: 'border-box' })}
                >
                  ${this.renderGroupHeader(row)}
                </div>`
              : this.renderOption(row as OptionItem<unknown>, results, active, {
                  index: optionIndex(row as OptionItem<unknown>),
                  total: results.length,
                  height,
                }),
          )}
        </div>
      </div>`;
  }

  private axis(): VirtualAxis {
    const height = Math.max(
      1,
      Math.floor(this.estimatedOptionHeight ?? this.itemHeight) || 32,
    );
    const overscan = Math.max(0, Math.floor(this.overscan) || 0);
    if (!this.getOptionHeight) {
      return new (autoCompleteFeature('virtual').VirtualAxis)({
        count: this.results.length,
        estimate: height,
        overscan: overscan * height,
      });
    }
    const key = `${this.results.length}:${height}:${overscan}`;
    const cached = this.axisCache;
    if (cached && cached.results === this.results && cached.key === key)
      return cached.axis;
    const axis = new (autoCompleteFeature('virtual').VirtualAxis)({
      count: this.results.length,
      estimate: height,
      overscan: overscan * height,
    });
    this.axisCache = { results: this.results, key, axis };
    return axis;
  }

  /** Height of one row: from `getOptionHeight`, else the estimate or `itemHeight`. */
  protected optionHeightFor(
    option: OptionItem<unknown>,
    index: number,
  ): number {
    const fallback = Math.max(
      1,
      Math.floor(this.estimatedOptionHeight ?? this.itemHeight) || 32,
    );
    const custom = this.getOptionHeight?.(option.item, index);
    return custom !== undefined && Number.isFinite(custom) && custom > 0
      ? custom
      : fallback;
  }

  private readonly onScroll = (event: Event): void => {
    const list = event.target as HTMLElement;
    this.loadNearEnd(list);
    if (this.placeholderWhileScrolling) {
      if (!this.scrolling) {
        this.scrolling = true;
        this.emit('scroll-state-change', { scrolling: true });
        this.requestUpdate();
      }
      clearTimeout(this.scrollIdleTimer);
      this.scrollIdleTimer = setTimeout(() => {
        this.scrolling = false;
        this.emit('scroll-state-change', { scrolling: false });
        this.requestUpdate();
      }, this.scrollIdleMs);
    }
    if (!this.virtualActive && !this.groupVirtual) return;
    this.listScroll = list.scrollTop;
  };

  /** `scroll`, or `button` once `auto-load-page-limit` pages were loaded by scrolling. */
  private get effectiveLoadMode(): 'scroll' | 'button' {
    if (
      this.loadMode === 'scroll' &&
      this.autoLoadPageLimit &&
      this.autoPages >= this.autoLoadPageLimit
    )
      return 'button';
    return this.loadMode;
  }

  /** Loads the next page when the list is scrolled within `loadThreshold` of its end. */
  private loadNearEnd(list: HTMLElement): void {
    if (this.effectiveLoadMode !== 'scroll' || !this.source?.hasMore) return;
    const left = list.scrollHeight - list.scrollTop - list.clientHeight;
    if (left <= this.loadThreshold && !this.source.loadingMoreItems) {
      this.autoPages++;
      const top = list.scrollTop;
      this.source.loadMore();
      if (this.preserveScrollOnLoad)
        void this.updateComplete.then(() => {
          if (!this.virtualActive && list.scrollTop !== top)
            list.scrollTop = top;
        });
      if (this.autoLoadPageLimit && this.autoPages >= this.autoLoadPageLimit)
        this.requestUpdate();
    }
  }

  /** Rows for paging state after the options. */
  private renderPaging(count: number): unknown {
    const source = this.source;
    if (!source || count === 0) return nothing;
    const rows: unknown[] = [];
    if (source.loadingMoreItems)
      rows.push(
        html`<div part="empty loading-more" role="presentation">
          ${this.loadingMoreText}
        </div>`,
      );
    else if (source.pageError !== undefined)
      rows.push(
        html`<div part="empty page-error" role="presentation">
          ${this.errorText}
          <button
            part="retry"
            type="button"
            tabindex="-1"
            @mousedown=${(e: Event) => e.preventDefault()}
            @click=${() => source.loadMore()}
          >
            ${this.retryText}
          </button>
        </div>`,
      );
    else if (source.hasMore && this.effectiveLoadMode === 'button')
      rows.push(
        html`<div part="footer" role="presentation">
          <button
            part="load-more"
            type="button"
            tabindex="-1"
            @mousedown=${(e: Event) => e.preventDefault()}
            @click=${() => source.loadMore()}
          >
            ${this.loadMoreText}
          </button>
        </div>`,
      );
    else if (!source.hasMore && this.endText !== '')
      rows.push(
        html`<div part="empty end" role="presentation">${this.endText}</div>`,
      );
    if (this.showTotal && source.total !== undefined)
      rows.push(
        html`<div part="empty total" role="presentation">
          Showing ${count} of
          ${this.totalCountKind === 'estimate' ? 'about ' : ''}${source.total}${this.totalCountKind === 'lower-bound' ? '+' : ''}
        </div>`,
      );
    return rows;
  }

  protected revealActive(): void {
    if (this.groupVirtual && this.tracker.index >= 0) {
      const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
      const target = this.tracker.active;
      if (!list || !target) return;
      const rows = this.flatGroupRows();
      const row = rows.indexOf(target);
      const height = Math.max(1, Math.floor(this.itemHeight) || 32);
      const axis = new (autoCompleteFeature('virtual').VirtualAxis)({
        count: rows.length,
        estimate: height,
      });
      const top = axis.scrollToIndex(
        Math.max(0, row),
        'nearest',
        list.scrollTop,
        this.listHeight,
      );
      if (top !== list.scrollTop) list.scrollTop = top;
      this.listScroll = top;
      return;
    }
    if (!this.virtualActive || this.tracker.index < 0) return;
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (!list) return;
    const axis = this.axis();
    const target = this.results[this.tracker.index];
    if (this.getOptionHeight && target)
      axis.measure(
        this.tracker.index,
        this.optionHeightFor(target, this.tracker.index),
        list.scrollTop,
        this.listHeight,
      );
    const top = axis.scrollToIndex(
      this.tracker.index,
      'nearest',
      list.scrollTop,
      this.listHeight,
    );
    if (top !== list.scrollTop) list.scrollTop = top;
    this.listScroll = top;
  }

  protected renderVirtual(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    const axis = this.axis();
    const { visible } = axis.visibleRange(this.listScroll, this.listHeight);
    const height = Math.max(1, Math.floor(this.itemHeight) || 32);
    if (this.getOptionHeight) {
      for (let i = visible.start; i < visible.end; i++) {
        const option = results[i];
        if (option)
          axis.measure(
            i,
            this.optionHeightFor(option, i),
            this.listScroll,
            this.listHeight,
          );
      }
    }
    const slice = results.slice(visible.start, visible.end);
    return html`<div
      part="spacer"
      role="presentation"
      style=${styleMap({
        position: 'relative',
        blockSize: `${axis.totalSize}px`,
      })}
    >
      <div
        part="window"
        role="presentation"
        style=${styleMap({
          position: 'absolute',
          insetInline: '0',
          insetBlockStart: `${axis.offset(visible.start)}px`,
        })}
      >
        ${slice.map((option, i) =>
          this.renderOption(option, results, active, {
            index: visible.start + i,
            total: results.length,
            height: this.getOptionHeight
              ? this.optionHeightFor(option, visible.start + i)
              : height,
          }),
        )}
      </div>
    </div>`;
  }

  protected renderLabel(option: OptionItem<unknown>): unknown {
    if (this.renderMode === 'html') {
      if (this.htmlCacheFor !== this.htmlSanitizer) {
        this.htmlCache.clear();
        this.htmlCacheFor = this.htmlSanitizer;
      }
      const rendered = autoCompleteRenderHtml(option.label, {
        renderMode: 'html',
        htmlSanitizer: this.htmlSanitizer,
        cache: this.htmlCache,
      });
      if (rendered.mode === 'html') return unsafeHTML(rendered.value);
    }
    const custom =
      this.highlight && this.highlighter
        ? this.highlighter(option.label, this.model.inputValue)
        : undefined;
    const ranges = custom
      ? custom.map((r): [number, number] => [r[0], r[1]])
      : this.highlight
        ? this.matchRanges.get(option.id)
        : undefined;
    const text = this.pseudoLocale
      ? autoCompletePseudo(option.label)
      : option.label;
    const body =
      !ranges || ranges.length === 0 || this.pseudoLocale
        ? text
        : autoCompleteHighlightText(option.label, ranges);
    return this.isolateBidi ? html`<bdi>${body}</bdi>` : body;
  }

  protected renderOption(
    option: OptionItem<unknown>,
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
    position?: { index: number; total: number; height?: number },
  ) {
    const isActive = active?.id === option.id;
    return html`<div
      style=${styleMap(
        position
          ? position.height === undefined
            ? { boxSizing: 'border-box' }
            : {
                blockSize: `${position.height}px`,
                boxSizing: 'border-box',
                overflow: 'hidden',
              }
          : {},
      )}
      aria-setsize=${ifDefined(position ? String(position.total) : undefined)}
      aria-posinset=${ifDefined(position ? String(position.index + 1) : undefined)}
      part=${`${isActive ? 'option option-active' : 'option'}${this.optionParts(option)}`}
      class=${classMap({ [this.classNames?.option ?? '']: Boolean(this.classNames?.option), [this.getOptionClass?.(option.item, { active: isActive, selected: this.isSelected(option), disabled: Boolean(option.disabled) }) ?? '']: Boolean(this.getOptionClass) })}
      data-testid=${ifDefined(this.testId ? `${this.testId}-option-${String(option.value)}` : undefined)}
      data-active=${ifDefined(isActive ? '' : undefined)}
      data-selected=${ifDefined(this.isSelected(option) ? '' : undefined)}
      data-disabled=${ifDefined(option.disabled ? '' : undefined)}
      role=${this.ariaPopup === 'grid' ? 'row' : this.ariaPopup === 'dialog' ? 'button' : 'option'}
      id=${this.optionDomId(option)}
      title=${ifDefined(this.truncate ? option.label : undefined)}
      aria-selected=${String(this.isSelected(option))}
      aria-disabled=${ifDefined(option.disabled ? 'true' : undefined)}
      @mousedown=${(e: Event) => e.preventDefault()}
      @pointerdown=${(e: PointerEvent) => {
        this.tapStart = { x: e.clientX, y: e.clientY };
      }}
      @click=${(e: MouseEvent) => {
        const t = this.tapStart;
        this.tapStart = undefined;
        if (
          t &&
          e.detail !== 0 &&
          Math.hypot(e.clientX - t.x, e.clientY - t.y) > this.tapMoveTolerance
        )
          return;
        this.choose(option);
      }}
      @mousemove=${() => {
        if (!isActive && !option.disabled) {
          this.tracker.setActiveIndex(results.indexOf(option));
          this.requestUpdate();
        }
      }}
    >
      ${
        this.ariaPopup === 'grid'
          ? html`<div role="gridcell" part="option-cell">
              ${this.renderOptionContent(option)}
            </div>`
          : this.renderOptionContent(option)
      }
    </div>`;
  }

  protected renderGroups(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    const groups: {
      header: GroupHeaderRow;
      options: OptionItem<unknown>[];
      more?: number;
    }[] = [];
    for (const row of this.groupRows ?? []) {
      if (row.type === 'header') groups.push({ header: row, options: [] });
      else if (row.type === 'option') groups.at(-1)?.options.push(row.option);
      else if (groups.length > 0) groups[groups.length - 1]!.more = row.hidden;
    }
    return groups.map(
      ({ header, options, more }, index) =>
        html`<div
          part="group"
          role="group"
          aria-labelledby="${this.uid}-group-${index}"
        >
          <div
            part="group-label"
            role="presentation"
            id="${this.uid}-group-${index}"
          >
            ${
              this.collapsibleGroups
                ? html`<button
                    part="group-toggle"
                    type="button"
                    tabindex="-1"
                    aria-expanded=${String(!header.collapsed)}
                    @mousedown=${(e: Event) => e.preventDefault()}
                    @click=${() => this.toggleGroup(header.key)}
                  >
                    ${this.renderGroupHeader(header)}
                  </button>`
                : this.renderGroupHeader(header)
            }
            ${
              this.multiple && this.groupSelectAll
                ? html`<button
                    part="group-select"
                    type="button"
                    role="checkbox"
                    tabindex="-1"
                    aria-label=${`Select all in ${header.label}`}
                    aria-checked=${String(this.groupSelectionState(header.key))}
                    @mousedown=${(e: Event) => e.preventDefault()}
                    @click=${() =>
                      this.groupSelectionState(header.key) === true
                        ? this.deselectGroup(header.key)
                        : this.selectGroup(header.key)}
                  ></button>`
                : nothing
            }
            ${
              this.showGroupCount
                ? html`<span part="group-count"
                    >${this.groupTotals?.[header.key] !== undefined ? `${header.count} / ${this.groupTotals[header.key]}` : header.count}</span
                  >`
                : nothing
            }
          </div>
          ${options.map((option) => this.renderOption(option, results, active))}
          ${
            more
              ? html`<div
                  part="group-more"
                  role="presentation"
                  @mousedown=${(e: Event) => e.preventDefault()}
                  @click=${() => this.showMoreInGroup(header.key)}
                >
                  ${this.showMoreText} (${more})
                </div>`
              : nothing
          }
        </div>`,
    );
  }

  override render() {
    const listId = `${this.uid}-list`;
    const active = this.tracker.active;
    const showClear = this.showClear;
    const results = this.listMounted ? this.results : [];
    const custom = results.length
      ? this.renderCustomRows(results, active)
      : undefined;
    return html`
      ${
        this.label && this.labelPosition !== 'none'
          ? html`<label part="label" for="${this.uid}-input"
              >${this.label}${this.required ? html`<span part="required-indicator" aria-hidden="true"> *</span>` : nothing}</label
            >`
          : nothing
      }
      <div
        part="base"
        class=${this.classNames?.root ?? ''}
        @focusout=${this.onFocusout}
        @pointerenter=${() => {
          if (this.prefetchOnHover) this.prefetch();
        }}
      >
        ${
          this.prefixTemplate
            ? this.prefixInteractive
              ? html`<button
                  part="prefix prefix-action"
                  type="button"
                  @mousedown=${(e: Event) => e.preventDefault()}
                  @click=${() => this.emit('prefix-action', {})}
                >
                  ${this.prefixTemplate(this.adornmentCtx())}
                </button>`
              : html`<span part="prefix"
                  >${this.prefixTemplate(this.adornmentCtx())}</span
                >`
            : this.prefixText
              ? html`<span part="prefix">${this.prefixText}</span>`
              : nothing
        }<slot name="prefix"></slot>${this.renderPrefix()}${this.renderTags()}
        <input
          part="input"
          data-testid=${ifDefined(this.testId ? `${this.testId}-input` : undefined)}
          class=${this.classNames?.input ?? ''}
          id="${this.uid}-input"
          type="text"
          role="combobox"
          autocomplete=${this.sensitive ? 'off' : this.nativeAutocomplete}
          inputmode=${ifDefined(this.keyboardMode)}
          enterkeyhint=${ifDefined(this.enterAction ?? (this.source ? 'search' : undefined))}
          autocapitalize=${ifDefined(this.autoCapitalize)}
          autocorrect=${ifDefined(this.autoCorrect)}
          spellcheck=${String(this.sensitive ? false : this.spellCheck)}
          maxlength=${ifDefined(this.maxQueryLength)}
          aria-autocomplete=${this.ariaAutocomplete}
          aria-haspopup=${this.popupRole}
          aria-expanded=${String(this.open)}
          aria-busy=${ifDefined(this.requestPending ? 'true' : undefined)}
          aria-controls=${listId}
          aria-activedescendant=${ifDefined(this.open && active ? this.activeDescendant(active) : undefined)}
          aria-label=${ifDefined(this.label || undefined)}
          aria-required=${ifDefined(this.required ? 'true' : undefined)}
          .value=${this.model.inputValue}
          placeholder=${this.placeholder}
          ?disabled=${this.disabled}
          ?readonly=${this.inputReadOnly}
          aria-invalid=${ifDefined(this.inputInvalid ? 'true' : undefined)}
          aria-describedby=${ifDefined(this.describedBy)}
          aria-errormessage=${ifDefined(this.shownError ? `${this.uid}-error` : undefined)}
          aria-description=${ifDefined(this.inputDescription || undefined)}
          @input=${this.onInput}
          @paste=${this.onPaste}
          @keydown=${this.onKeydown}
          @compositionstart=${() => this.model.compositionStart()}
          @compositionend=${(e: CompositionEvent) => {
            const text = (e.target as HTMLInputElement).value;
            this.model.compositionEnd(text);
            this.source?.input(text);
          }}
          @focus=${() => {
            if (this.scrollIntoViewOnFocus && !this.inSheetMode)
              this.scrollIntoView({ block: 'center', behavior: 'smooth' });
            if (this.expandOnInputFocus && this.sheetDetents?.length)
              this.setDetent(this.sheetDetents.length - 1);
            if (this.prefetchOnFocus) this.prefetch();
            if (this.openOnFocus && !this.open) this.setOpen(true);
          }}
          @click=${() =>
            this.setOpen(this.clickToggle && this.open ? false : true)}
        />
        ${this.adornmentOrder.map((item) => {
          switch (item) {
            case 'suffix':
              return html`${
                  this.suffixTemplate
                    ? html`<span part="suffix"
                        >${this.suffixTemplate(this.adornmentCtx())}</span
                      >`
                    : this.suffixText
                      ? html`<span part="suffix">${this.suffixText}</span>`
                      : nothing
                }<slot name="suffix"></slot>${this.renderSuffix()}`;
            case 'spinner':
              return this.showSpinner && this.requestPending
                ? html`<span
                    part="spinner"
                    role="presentation"
                    aria-hidden="true"
                  ></span>`
                : nothing;
            case 'clear':
              return showClear && this.clearVisibility !== 'never'
                ? html`<button
                    part="clear"
                    type="button"
                    aria-label=${this.clearLabel}
                    tabindex="-1"
                    @click=${() => {
                      this.clear();
                      this.input?.focus();
                    }}
                  >
                    ${this.clearTemplate ? this.clearTemplate(this.adornmentCtx()) : this.renderClearIcon()}
                  </button>`
                : nothing;
            case 'toggle':
              return this.showToggle
                ? html`<button
                    part="toggle"
                    type="button"
                    tabindex="-1"
                    aria-label=${this.toggleButtonLabel}
                    aria-expanded=${String(this.open)}
                    @mousedown=${(e: Event) => e.preventDefault()}
                    @click=${() => {
                      this.setOpen(!this.open);
                      this.input?.focus();
                    }}
                  >
                    ${this.toggleTemplate ? this.toggleTemplate(this.adornmentCtx()) : '▾'}
                  </button>`
                : nothing;
          }
        })}
        <div
          part="listbox"
          data-testid=${ifDefined(this.testId ? `${this.testId}-listbox` : undefined)}
          class=${this.classNames?.listbox ?? ''}
          role=${this.popupRole}
          id=${listId}
          aria-multiselectable=${ifDefined(this.listMultiselectable ? 'true' : undefined)}
          ?hidden=${!this.open}
          style=${styleMap(
            this.virtualActive || this.groupVirtual
              ? { blockSize: `${this.listHeight}px`, maxBlockSize: 'none' }
              : {},
          )}
          @scroll=${this.onScroll}
          @pointerdown=${this.onSheetPointerDown}
          @touchmove=${() => {
            if (
              this.hideKeyboardOnScroll &&
              this.inSheetMode &&
              this.input === this.shadowRoot?.activeElement
            ) {
              this.input?.blur();
              this.emit('keyboard-hidden', {});
            }
          }}
          aria-label=${ifDefined(this.label || undefined)}
        >
          ${this.headerText ? html`<div part="header" role="presentation">${this.headerText}</div>` : nothing}
          ${this.source?.offlineFallback ? html`<div part="offline" role="presentation">${this.offlineText}</div>` : nothing}
          ${this.renderSections()}
          ${this.createPosition === 'top' ? this.renderCreateRow() : nothing}
          ${this.renderSelectAll()} ${this.renderListStart()}
          ${
            results.length === 0
              ? this.source?.state === 'loading'
                ? this.source.showLoading
                  ? html`<div part="empty loading" role="presentation">
                      ${this.loadingTemplate?.() ?? this.loadingText}
                    </div>`
                  : nothing
                : this.source?.state === 'error'
                  ? this.errorTemplate
                    ? html`<div part="empty error" role="presentation">
                        ${this.errorTemplate(this.source.error, () =>
                          this.source?.retry(),
                        )}
                      </div>`
                    : html`<div part="empty error" role="presentation">
                        ${this.errorText}
                        <button
                          part="retry"
                          type="button"
                          tabindex="-1"
                          @mousedown=${(e: Event) => e.preventDefault()}
                          @click=${() => this.source?.retry()}
                        >
                          ${this.retryText}
                        </button>
                      </div>`
                  : this.source && this.source.state !== 'empty'
                    ? nothing
                    : html`<div part="empty" role="presentation">
                        ${
                          (this.emptyTemplate ?? this.noResultsTemplate)
                            ? (this.emptyTemplate ?? this.noResultsTemplate)?.(
                                this.model.inputValue,
                              )
                            : this.renderEmpty()
                        }
                      </div>`
              : custom !== undefined
                ? custom
                : this.virtualActive
                  ? this.renderVirtual(results, active)
                  : this.groupRows
                    ? this.groupVirtual
                      ? this.renderVirtualGroups(results, active)
                      : this.renderGroups(results, active)
                    : results.map((option) =>
                        this.renderOption(option, results, active),
                      )
          }
          ${this.createPosition === 'bottom' ? this.renderCreateRow() : nothing}
          ${this.renderListEnd()} ${this.renderPaging(results.length)}
          ${this.footerText ? html`<div part="footer-text" role="presentation">${this.footerText}</div>` : nothing}
        </div>
        ${
          this.pendingCompletion && this.effectiveAutofill === 'ghost'
            ? html`<span
                part="ghost"
                aria-hidden="true"
                dir=${this.isRtl ? 'rtl' : 'ltr'}
                @click=${() => {
                  if (this.ghostTapToAccept) this.acceptCompletion();
                }}
                ><span part="ghost-typed">${this.pendingCompletion.typed}</span
                >${this.pendingCompletion.suffix}</span
              >`
            : nothing
        }
        ${this.helperText && !this.shownError ? html`<span part="helper-text">${this.helperText}</span>` : nothing}
        ${this.hint ? html`<span part="hint" id="${this.uid}-hint">${this.hint}</span>` : nothing}
        ${this.shownError ? html`<span part="error-message" id="${this.uid}-error">${this.shownError}</span>` : nothing}
        <span
          part="status"
          data-testid=${ifDefined(this.testId ? `${this.testId}-status` : undefined)}
          role="status"
          aria-live="polite"
          >${this.announcement}</span
        >
      </div>
      ${this.renderAfter()}
    `;
  }
}

defineWarElement('autocomplete', WarAutocomplete);

/**
 * Registers an isolated copy of the field under another prefix or in another registry
 * (for several versions on one page, or a scoped registry). Returns the tag name.
 */
export function defineWarAutocomplete(
  options: { prefix?: string; registry?: CustomElementRegistry } = {},
): string {
  if (options.prefix === undefined && options.registry === undefined)
    return 'war-autocomplete';
  return defineWarElement(
    'autocomplete',
    class extends WarAutocomplete {},
    options,
  );
}
