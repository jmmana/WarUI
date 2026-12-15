import '../autocomplete/autocomplete-feature-async.js';
import '../autocomplete/autocomplete-feature-groups.js';
import '../autocomplete/autocomplete-feature-history.js';
import '../autocomplete/autocomplete-feature-multi.js';
import '../autocomplete/autocomplete-feature-tags.js';
import '../autocomplete/autocomplete-feature-lists.js';
import '../autocomplete/autocomplete-feature-virtual.js';
import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import {
  MultiValueModel,
  type MultiChange,
  type MultiChangeReason,
} from '@warlockcode/warui-core/listbox/multi-value-model';
import { tokenize } from '@warlockcode/warui-core/listbox/tokenizer';
import { type AsyncSourceOptions } from '@warlockcode/warui-core/listbox/async-source';
import { type GroupHeaderRow } from '@warlockcode/warui-core/listbox/group-model';
import { type OptionItem, type OptionModelConfig } from '@warlockcode/warui-core/listbox/options';
import {
  type ValueChangeDetail,
  type ValueModelProps,
} from '@warlockcode/warui-core/listbox/value-model';
import { defineWarElement } from '../../base/registration.js';
import { WarAutocomplete } from '../autocomplete/war-autocomplete.js';
import { comboBoxStyles } from './combo-box-styles.js';
import { placePopup } from './combo-popup.js';
import {
  DebugLog,
  composeMiddleware,
  type MiddlewareContext,
  type MiddlewareOperation,
  type PluginContext,
  type StateChangeAction,
  type WarComboBoxMiddleware,
  type WarComboBoxPlugin,
  type WarComboBoxState,
  type WarComboBoxStateReducer,
} from './combo-extend.js';
import { supports } from './combo-platform.js';
import { SheetDrag, cleanSnaps, releaseSheet } from './combo-sheet.js';
import { ComboTree, type ComboTreeConfig } from './combo-tree.js';
import type { TreeRow } from '@warlockcode/warui-core/listbox/tree-model';
import { FastFilter, type FastConfig } from './combo-fast.js';
import { RowLayout, rowsOf, type VirtualRow } from './combo-virtual.js';
import {
  applyClassNames,
  layered,
  type WarComboBoxClassNames,
} from './combo-class-names.js';
import {
  formatMessage,
  pseudoLocalize,
  type WarComboBoxCatalog,
  type WarComboBoxMessages,
} from './combo-messages.js';

/** How the typed text is matched against option labels. */
export type WarComboBoxFilterMode =
  'contains' | 'startsWith' | 'wordStart' | 'fuzzy' | 'none';

/** Custom filter: return `true` to keep the option. */
export type WarComboBoxPredicate = (option: unknown, query: string) => boolean;

const STRATEGY = {
  contains: 'substring',
  startsWith: 'substring',
  wordStart: 'wordStart',
  fuzzy: 'fuzzy',
  none: 'substring',
} as const;

/** Options of the async source behind `dataSource`. */
export type WarComboBoxSourceOptions = Partial<AsyncSourceOptions<unknown>>;

/** What an option template knows about its row. */
export interface WarComboBoxRow {
  label: string;
  selected: boolean;
  active: boolean;
  query: string;
}

/** One column of a table-style list. */
export interface WarComboBoxColumn {
  field: string;
  header: string;
  width?: string;
  /** The cell is an action; Enter on it emits `war-cell-activate` instead of selecting. */
  action?: boolean;
}

const MORE = 'war-load-more';
const ACTIONS = ['war-create', 'war-select-all', MORE];

const text = (value: unknown): string => String(value);

const field = (item: unknown, name: string | undefined): unknown =>
  name && item && typeof item === 'object'
    ? (item as Record<string, unknown>)[name]
    : undefined;

const CREATE = 'war-create';
const ALL = 'war-select-all';

const action = (id: string, label: string): OptionItem<unknown> =>
  ({
    id,
    label,
    value: id,
    item: id,
    index: -1,
    disabled: false,
  }) as unknown as OptionItem<unknown>;

const fold = (text: string, caseSensitive: boolean, plain: boolean): string => {
  const base = plain ? text.normalize('NFD').replace(/\p{M}/gu, '') : text;
  return caseSensitive ? base : base.toLowerCase();
};

/**
 * Editable field with a drop-down button: type to filter the list, or open it and pick.
 * It shares the properties, events and form behaviour of `war-autocomplete`.
 * @tag war-combo-box
 * @attr {string} value - Committed value (the option value, as a string).
 * @attr {string} default-value - Initial value, restored by a form reset. Read once.
 * @attr {string} filter-mode - contains, startsWith, wordStart, fuzzy or none.
 * @attr {boolean} case-sensitive - Match upper and lower case exactly (contains and startsWith).
 * @attr {number} max-results - Show at most this many options; 0 shows all.
 * @attr {boolean} open-on-focus - Open the list when the field receives focus.
 * @attr {string} toggle-label - Accessible name of the drop-down button.
 * @attr {boolean} multiple - Select several values, shown as removable chips.
 * @attr {boolean} creatable - Offer to create a value from the typed text.
 * @attr {string} delimiters - Characters that split typed or pasted text into several values.
 * @attr {number} max-selected - Most values that can be selected; 0 means no limit.
 * @attr {number} min-selected - Fewest values for the field to be valid.
 * @attr {string} chip-layout - wrap, single-line or summary.
 * @attr {number} max-chips - Chips shown before the "+N more" button; 0 shows all.
 * @attr {boolean} collapse-on-blur - Show the summary while the field is not focused.
 * @attr {string} summary-text - Summary template; `{count}` is replaced.
 * @attr {boolean} reorderable - Reorder chips by dragging or with Alt and the arrow keys.
 * @attr {string} backspace - remove, highlight or none: Backspace on an empty input.
 * @attr {boolean} checkboxes - Show a check box on each option of a multiple selection.
 * @attr {boolean} select-all - Add a "Select all" row to a multiple selection.
 * @attr {string} close-on-select - "true" or "false"; single selection closes by default.
 * @attr {string} blur-behavior - revert, keep, commit or clear uncommitted text.
 * @attr {string} escape-behavior - close-only, revert or clear on a second Escape.
 * @attr {boolean} commit-on-tab - Tab selects the highlighted option.
 * @attr {boolean} no-wrap - Arrow keys stop at both ends of the list.
 * @attr {boolean} select-only - The text cannot be edited; typing jumps to a matching option.
 * @attr {boolean} inline-complete - Complete the text with the first option that starts with it.
 * @attr {boolean} show-label - Show the label above the field, with the required mark.
 * @attr {string} helper-text - Help shown below the field.
 * @attr {string} error-message - Error set by the application.
 * @attr {string} validate-on - change, blur or submit: when errors become visible.
 * @attr {string} serialize-mode - multiple, delimited or json: how several values are submitted.
 * @attr {boolean} strict - Typed text that matches no option makes the field invalid.
 * @attr {boolean} loading - Mark the options as loading.
 * @fires {CustomEvent<{value: unknown, reason: string}>} war-change - The committed value changed.
 * @fires {CustomEvent<{text: string, reason: string}>} war-input - The text changed.
 * @fires {CustomEvent<{query: string, count: number}>} war-filter-change - The typed text filtered the list.
 * @fires {CustomEvent<void>} war-open - The list opened.
 * @fires {CustomEvent<void>} war-close - The list closed.
 * @fires {CustomEvent<{kind: string, limit: number}>} war-limit - A selection limit blocked a change.
 * @fires {CustomEvent<{text: string, message: string}>} war-reject - A new value was refused.
 * @fires {CustomEvent<{dirty: boolean, touched: boolean}>} war-state-change - Dirty or touched changed.
 * @attr {string} placement - bottom or top side of the list.
 * @attr {string} align - start or end edge alignment.
 * @attr {number} offset - Gap between field and list, in pixels.
 * @attr {boolean} no-flip - Keep the side even without room.
 * @attr {boolean} no-shift - Do not slide the list back into the boundary.
 * @attr {boolean} close-when-hidden - Close when the field scrolls out of the boundary.
 * @attr {string} popup-width - anchor, auto or a CSS width.
 * @attr {number} popup-max-height - Tallest list, in pixels.
 * @attr {string} strategy - inline, fixed or top-layer.
 * @attr {boolean} animated - Fade and slide the list in and out.
 * @attr {string} mobile-mode - popup, fullscreen or sheet on narrow screens.
 * @attr {number} mobile-breakpoint - Viewport width under which mobile-mode applies.
 * @attr {string} icon-field - Option field with a leading icon.
 * @attr {string} avatar-field - Option field with initials or an emoji avatar.
 * @attr {string} badge-field - Option field with a status badge.
 * @attr {string} separator-field - Option field that draws a line above the row.
 * @attr {string} readonly-field - Option field that locks a row.
 * @attr {boolean} sticky-groups - Keep the group header visible while scrolling.
 * @attr {boolean} collapsible-groups - Let groups fold.
 * @attr {boolean} selectable-groups - Select a whole group at once.
 * @attr {boolean} infinite-scroll - Load the next page near the end of the list.
 * @attr {string} load-more-text - Text of the row that loads the next page.
 * @fires {CustomEvent<void>} war-before-open - Cancelable, before the list opens.
 * @fires {CustomEvent<void>} war-before-close - Cancelable, before the list closes.
 * @fires {CustomEvent<{open: boolean}>} war-open-request - A controlled field asks to open or close.
 * @fires {CustomEvent<{query: string}>} war-filtering - Cancelable, before local filtering.
 * @fires {CustomEvent<{value: unknown}>} war-selecting - Cancelable, before an option is selected.
 * @fires {CustomEvent<{value: unknown}>} war-created - A new value was created.
 * @fires {CustomEvent<{value: unknown}>} war-removed - A value was removed.
 * @attr {string} locale - Locale for messages, sorting, case folding and word breaks.
 * @attr {boolean} pseudo - Pseudo-localize built-in texts.
 * @attr {string} sort - asc, desc or relevance.
 * @attr {string} size - sm, md or lg.
 * @attr {string} variant - outlined, filled, underlined or borderless.
 * @attr {string} density - compact, default or comfortable.
 * @attr {string} status - success, warning or danger.
 * @attr {string} status-message - Text shown with the status.
 * @attr {boolean} floating-label - Label that rests inside the empty field.
 * @attr {boolean} unstyled - Drop the visual styling and keep the behaviour.
 * @attr {string} clear-icon - Mark of the clear button.
 * @attr {string} toggle-icon - Mark of the drop-down button.
 * @attr {string} check-icons - Checked and unchecked marks.
 * @attr {boolean} lazy - Render the options only while the list is open.
 * @attr {boolean} restore-scroll - Reopen at the same scroll position.
 * @attr {boolean} keep-filter - Reopen with the last typed filter.
 * @attr {string} test-id - Prefix of a data-testid on every part.
 * @attr {boolean} test-mode - No debounce and no animation.
 * @attr {boolean} dev-warnings - Report misconfiguration.
 * @attr {string} suppress-warnings - Warning codes to ignore.
 * @fires {CustomEvent<{code: string, message: string}>} war-warning - A development warning.
 * @slot toggle-icon - Content of the drop-down button.
 * @slot loading - Loading indicator.
 * @csspart status-message - Text of the status.
 * @slot header - Content at the top of the list.
 * @slot footer - Content at the bottom of the list.
 * @slot empty - Shown when nothing matches.
 * @slot prefix - Content before the input.
 * @slot suffix - Content after the input.
 * @csspart label - Visible label.
 * @csspart chips - List of selected values.
 * @csspart chip - One selected value.
 * @csspart chip-remove - Remove button of a chip.
 * @csspart more - The "+N more" button.
 * @csspart helper - Help text.
 * @csspart error - Error text.
 * @csspart base - Wrapper of the field.
 * @csspart input - Native input.
 * @csspart toggle - Drop-down button.
 * @csspart listbox - The popup list.
 * @csspart option - One option.
 */
export class WarComboBox extends WarAutocomplete {
  static override properties = {
    ...WarAutocomplete.properties,
    defaultValue: { attribute: 'default-value' },
    filterMode: { attribute: 'filter-mode', reflect: true },
    caseSensitive: { type: Boolean, attribute: 'case-sensitive' },
    filterPredicate: { attribute: false },
    maxResults: { type: Number, attribute: 'max-results' },
    openOnFocus: { type: Boolean, attribute: 'open-on-focus' },
    toggleLabel: { attribute: 'toggle-label' },
    multiple: { type: Boolean, reflect: true },
    values: { attribute: false },
    defaultValues: { attribute: false },
    textAccessor: { attribute: false },
    valueAccessor: { attribute: false },
    disabledAccessor: { attribute: false },
    descriptionAccessor: { attribute: false },
    compareWith: { attribute: false },
    inputText: { attribute: false },
    blurBehavior: { attribute: 'blur-behavior' },
    escapeBehavior: { attribute: 'escape-behavior' },
    creatable: { type: Boolean },
    createLabel: { attribute: 'create-label' },
    createValue: { attribute: false },
    validateTag: { attribute: false },
    delimiters: {},
    maxSelected: { type: Number, attribute: 'max-selected' },
    minSelected: { type: Number, attribute: 'min-selected' },
    lockedValues: { attribute: false },
    chipLayout: { attribute: 'chip-layout', reflect: true },
    maxChips: { type: Number, attribute: 'max-chips' },
    collapseOnBlur: { type: Boolean, attribute: 'collapse-on-blur' },
    summaryText: { attribute: 'summary-text' },
    chipTemplate: { attribute: false },
    chipColor: { attribute: false },
    reorderable: { type: Boolean },
    backspace: {},
    checkboxes: { type: Boolean },
    selectAll: { type: Boolean, attribute: 'select-all' },
    closeOnSelect: { attribute: 'close-on-select' },
    commitOnTab: { type: Boolean, attribute: 'commit-on-tab' },
    noWrap: { type: Boolean, attribute: 'no-wrap' },
    selectOnly: { type: Boolean, attribute: 'select-only' },
    inlineComplete: { type: Boolean, attribute: 'inline-complete' },
    showLabel: { type: Boolean, attribute: 'show-label' },
    helperText: { attribute: 'helper-text' },
    errorMessage: { attribute: 'error-message' },
    validateOn: { attribute: 'validate-on' },
    validator: { attribute: false },
    messages: { attribute: false },
    serializeMode: { attribute: 'serialize-mode' },
    strict: { type: Boolean },
    loading: { type: Boolean, reflect: true },
    popupOpen: { attribute: false },
    placement: {},
    align: {},
    offset: { type: Number },
    noFlip: { type: Boolean, attribute: 'no-flip' },
    noShift: { type: Boolean, attribute: 'no-shift' },
    boundary: { attribute: false },
    closeWhenHidden: { type: Boolean, attribute: 'close-when-hidden' },
    popupWidth: { attribute: 'popup-width' },
    popupMaxHeight: { type: Number, attribute: 'popup-max-height' },
    strategy: { reflect: true },
    animated: { type: Boolean, reflect: true },
    mobileMode: { attribute: 'mobile-mode' },
    mobileBreakpoint: { type: Number, attribute: 'mobile-breakpoint' },
    itemTemplate: { attribute: false },
    groupTemplate: { attribute: false },
    headerTemplate: { attribute: false },
    footerTemplate: { attribute: false },
    emptyTemplate: { attribute: false },
    valueTemplate: { attribute: false },
    columns: { attribute: false },
    iconField: { attribute: 'icon-field' },
    avatarField: { attribute: 'avatar-field' },
    badgeField: { attribute: 'badge-field' },
    separatorField: { attribute: 'separator-field' },
    readonlyField: { attribute: 'readonly-field' },
    stickyGroups: { type: Boolean, attribute: 'sticky-groups', reflect: true },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    selectableGroups: { type: Boolean, attribute: 'selectable-groups' },
    stateReducer: { attribute: false },
    middleware: { attribute: false },
    plugins: { attribute: false },
    devtools: { type: Boolean },
    debugLabel: { attribute: 'debug-label' },
    getOptionId: { attribute: false },
    styleInjection: { attribute: 'style-injection' },
    nonce: {},
    inputMode: { attribute: 'input-mode' },
    enterKeyHint: { attribute: 'enter-key-hint' },
    mobilePopupPlacement: { attribute: 'mobile-popup-placement' },
    touchSelectThreshold: { type: Number, attribute: 'touch-select-threshold' },
    keyboardInset: { type: Number, attribute: 'keyboard-inset' },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    ssrRenderPopup: { type: Boolean, attribute: 'ssr-render-popup' },
    preserveEarlyInput: { type: Boolean, attribute: 'preserve-early-input' },
    popupMode: { attribute: 'popup-mode', reflect: true },
    sheetSnapPoints: { attribute: false },
    sheetInitialSnap: { type: Number, attribute: 'sheet-initial-snap' },
    sheetDismissOnSwipe: { type: Boolean, attribute: 'sheet-dismiss-on-swipe' },
    sheetBackdrop: { type: Boolean, attribute: 'sheet-backdrop' },
    sheetFraction: { state: true },
    popupType: { attribute: 'popup-type', reflect: true },
    childrenField: { attribute: 'children-field' },
    parentIdField: { attribute: 'parent-id-field' },
    idField: { attribute: 'id-field' },
    expandedKeys: { attribute: false },
    expandOnFilter: { type: Boolean, attribute: 'expand-on-filter' },
    selectableNodes: { attribute: 'selectable-nodes' },
    indentSize: { type: Number, attribute: 'indent-size' },
    cascade: {},
    valueMode: { attribute: 'value-mode' },
    loadChildren: { attribute: false },
    renderCell: { attribute: false },
    pathSeparator: { attribute: 'path-separator' },
    memoizeFilter: { type: Boolean, attribute: 'memoize-filter' },
    filterCacheSize: { type: Number, attribute: 'filter-cache-size' },
    filterDebounceMs: { type: Number, attribute: 'filter-debounce-ms' },
    filterScheduling: { attribute: 'filter-scheduling' },
    renderCounter: { type: Boolean, attribute: 'render-counter' },
    incrementalRendering: { type: Boolean, attribute: 'incremental-rendering' },
    frameBudgetMs: { type: Number, attribute: 'frame-budget-ms' },
    chunkSize: { type: Number, attribute: 'chunk-size' },
    filterWorker: { type: Boolean, attribute: 'filter-worker' },
    workerFactory: { attribute: false },
    autoItemHeight: { type: Boolean, attribute: 'auto-item-height' },
    estimatedItemHeight: { type: Number, attribute: 'estimated-item-height' },
    estimateItemHeight: { attribute: false },
    groupHeaderHeight: { type: Number, attribute: 'group-header-height' },
    sourceOptions: { attribute: false },
    sourceParams: { attribute: false },
    prepareRequest: { attribute: false },
    infiniteScroll: { type: Boolean, attribute: 'infinite-scroll' },
    loadMoreText: { attribute: 'load-more-text' },
    resolveLabels: { attribute: false },
    keyBindings: { attribute: false },
    locale: {},
    catalog: { attribute: false },
    pseudo: { type: Boolean },
    sort: {},
    size: { reflect: true },
    variant: { reflect: true },
    density: { reflect: true },
    status: { reflect: true },
    statusMessage: { attribute: 'status-message' },
    floatingLabel: {
      type: Boolean,
      attribute: 'floating-label',
      reflect: true,
    },
    unstyled: { type: Boolean, reflect: true },
    classNames: { attribute: false },
    clearIcon: { attribute: 'clear-icon' },
    toggleIcon: { attribute: 'toggle-icon' },
    checkIcons: { attribute: 'check-icons' },
    lazy: { type: Boolean },
    restoreScroll: { type: Boolean, attribute: 'restore-scroll' },
    keepFilter: { type: Boolean, attribute: 'keep-filter' },
    testId: { attribute: 'test-id' },
    testMode: { type: Boolean, attribute: 'test-mode' },
    devWarnings: { type: Boolean, attribute: 'dev-warnings' },
    suppressWarnings: { attribute: 'suppress-warnings' },
    expanded: { state: true },
    focused: { state: true },
    validatorMessage: { state: true },
    pending: { state: true },
    showErrors: { state: true },
  };

  /** All default styles sit in the `war-components` layer, so utility CSS wins. */
  static override styles: CSSResultGroup = layered([
    WarAutocomplete.styles,
    comboBoxStyles,
  ]);

  declare defaultValue: string;
  declare filterMode: WarComboBoxFilterMode;
  declare caseSensitive: boolean;
  /** Replaces the built-in matching while the user types. */
  declare filterPredicate: WarComboBoxPredicate | undefined;
  declare maxResults: number;
  declare openOnFocus: boolean;
  declare toggleLabel: string;
  declare multiple: boolean;
  /** Selected values of a multiple selection. */
  declare values: readonly unknown[] | undefined;
  declare defaultValues: readonly unknown[] | undefined;
  declare textAccessor: ((item: unknown) => unknown) | undefined;
  declare valueAccessor: ((item: unknown) => unknown) | undefined;
  declare disabledAccessor: ((item: unknown) => boolean) | undefined;
  declare descriptionAccessor: ((item: unknown) => unknown) | undefined;
  declare compareWith: ((a: unknown, b: unknown) => boolean) | undefined;
  /** Controlled input text; `undefined` leaves the field in charge. */
  declare inputText: string | undefined;
  declare blurBehavior: 'revert' | 'keep' | 'commit' | 'clear';
  declare escapeBehavior: 'close-only' | 'revert' | 'clear';
  declare creatable: boolean;
  declare createLabel: string;
  declare createValue: ((text: string) => unknown) | undefined;
  /** Return a message to refuse a new value. */
  declare validateTag:
    ((text: string) => string | null | undefined) | undefined;
  declare delimiters: string;
  declare maxSelected: number;
  declare minSelected: number;
  declare lockedValues: readonly unknown[] | undefined;
  declare chipLayout: 'wrap' | 'single-line' | 'summary';
  declare maxChips: number;
  declare collapseOnBlur: boolean;
  declare summaryText: string;
  declare chipTemplate:
    ((value: unknown, label: string) => unknown) | undefined;
  /** `primary`, `success`, `warning` or `danger`. */
  declare chipColor: ((value: unknown) => string | undefined) | undefined;
  declare reorderable: boolean;
  declare backspace: 'remove' | 'highlight' | 'none';
  declare checkboxes: boolean;
  declare selectAll: boolean;
  declare closeOnSelect: string | undefined;
  declare commitOnTab: boolean;
  declare noWrap: boolean;
  declare selectOnly: boolean;
  declare inlineComplete: boolean;
  declare showLabel: boolean;
  declare helperText: string;
  declare errorMessage: string;
  declare validateOn: 'change' | 'blur' | 'submit';
  declare validator:
    ((value: unknown) => string | null | Promise<string | null>) | undefined;
  declare messages: Partial<WarComboBoxMessages> | undefined;
  declare serializeMode: 'multiple' | 'delimited' | 'json';
  declare strict: boolean;
  declare loading: boolean;
  /** Controlled open state; `undefined` leaves the field in charge. */
  declare popupOpen: boolean | undefined;
  declare placement: 'bottom' | 'top';
  declare align: 'start' | 'end';
  declare offset: number;
  declare noFlip: boolean;
  declare noShift: boolean;
  /** Element the list must stay inside; the viewport by default. */
  declare boundary: Element | undefined;
  declare closeWhenHidden: boolean;
  /** `anchor`, `auto` or any CSS width. */
  declare popupWidth: string;
  declare popupMaxHeight: number;
  /** `inline`, `fixed` or `top-layer`. */
  declare strategy: 'inline' | 'fixed' | 'top-layer';
  declare animated: boolean;
  declare mobileMode: 'popup' | 'fullscreen' | 'sheet';
  declare mobileBreakpoint: number;
  declare itemTemplate:
    ((item: unknown, row: WarComboBoxRow) => unknown) | undefined;
  declare groupTemplate:
    ((group: string, count: number) => unknown) | undefined;
  declare headerTemplate: ((count: number) => unknown) | undefined;
  declare footerTemplate: ((count: number) => unknown) | undefined;
  declare emptyTemplate: ((query: string) => unknown) | undefined;
  declare valueTemplate: ((item: unknown) => unknown) | undefined;
  declare columns: readonly WarComboBoxColumn[] | undefined;
  /** Intercepts every state transition and returns the changes to apply. */
  declare stateReducer: WarComboBoxStateReducer | undefined;
  /** `(ctx, next)` functions that wrap filter, select, open and create. */
  declare middleware: readonly WarComboBoxMiddleware[];
  declare plugins: readonly WarComboBoxPlugin[];
  /** Records events, reducer diffs and middleware traces locally for `inspect()`. */
  declare devtools: boolean;
  declare debugLabel: string;
  /** `adopted` (default), `nonce-style-element` or `none`: how the stylesheet reaches the shadow root. */
  declare styleInjection: 'adopted' | 'nonce-style-element' | 'none';
  /** CSP nonce for the style element when `styleInjection` is `nonce-style-element`. */
  declare nonce: string;
  /** Virtual keyboard type: `text`, `search`, `numeric`... */
  declare inputMode: string;
  declare enterKeyHint: string;
  /** Where the popup goes on small screens. */
  declare mobilePopupPlacement: 'auto' | 'above' | 'fullscreen-sheet';
  /** Finger travel in pixels above which a touch is a scroll, not a selection. */
  declare touchSelectThreshold: number;
  /** Height of the on-screen keyboard, when the browser does not report it. */
  declare keyboardInset: number;
  /** Opens the popup when the element first renders. */
  declare defaultOpen: boolean;
  /** Includes the open popup in server output when `defaultOpen` is set. */
  declare ssrRenderPopup: boolean;
  /** Keeps text typed into the server-rendered input before hydration. */
  declare preserveEarlyInput: boolean;
  /** Builds the DOM id of an option from its data, for stable ids across renders. */
  declare getOptionId: ((item: unknown, index: number) => string) | undefined;
  /** `popover` (default) or `bottomSheet`: a draggable sheet for touch devices. */
  declare popupMode: 'popover' | 'bottomSheet';
  /** Heights the sheet snaps to, as fractions of the viewport. */
  declare sheetSnapPoints: readonly number[];
  declare sheetInitialSnap: number;
  declare sheetDismissOnSwipe: boolean;
  declare sheetBackdrop: boolean;
  declare sheetFraction: number;
  /** `listbox` (default), `grid` (multi-column rows) or `tree` (hierarchy). */
  declare popupType: 'listbox' | 'grid' | 'tree';
  declare childrenField: string;
  /** Builds the tree from a flat list: the field holding the parent's id. */
  declare parentIdField: string;
  declare idField: string;
  /** Values of the expanded nodes. */
  declare expandedKeys: readonly unknown[];
  /** Filtering opens the ancestors of matches. */
  declare expandOnFilter: boolean;
  declare selectableNodes: 'leaf' | 'all';
  declare indentSize: number;
  /** In a multiple tree, picking a parent picks its descendants (`down`) and shows mixed parents (`both`). */
  declare cascade: 'none' | 'down' | 'both';
  declare valueMode: 'leaves' | 'parents' | 'all';
  declare loadChildren:
    | ((item: unknown, signal: AbortSignal) => Promise<readonly unknown[]>)
    | undefined;
  declare renderCell:
    ((item: unknown, column: WarComboBoxColumn) => unknown) | undefined;
  declare pathSeparator: string;
  /** Remembers results per query and narrows from the previous one. */
  declare memoizeFilter: boolean;
  declare filterCacheSize: number;
  /** Waits this long after the last keystroke before filtering. */
  declare filterDebounceMs: number;
  /** `sync` filters at once; `transition` and `idle` run after the input has painted. */
  declare filterScheduling: 'sync' | 'transition' | 'idle';
  /** Shows how many times each row was re-rendered. */
  declare renderCounter: boolean;
  /** Builds the search index in slices that fit a frame. */
  declare incrementalRendering: boolean;
  declare frameBudgetMs: number;
  declare chunkSize: number;
  /** Filters in a Web Worker. Needs `workerFactory`. */
  declare filterWorker: boolean;
  declare workerFactory: (() => Worker) | undefined;
  /** Virtual rows take their natural height and are measured after rendering. */
  declare autoItemHeight: boolean;
  /** Height used for rows that are not measured yet. Defaults to `itemHeight`. */
  declare estimatedItemHeight: number;
  /** Predicts the height of a row from its data, before it is measured. */
  declare estimateItemHeight:
    ((item: unknown, index: number) => number) | undefined;
  declare groupHeaderHeight: number;
  declare iconField: string | undefined;
  declare avatarField: string | undefined;
  declare badgeField: string | undefined;
  declare separatorField: string | undefined;
  declare readonlyField: string | undefined;
  declare stickyGroups: boolean;
  declare collapsibleGroups: boolean;
  declare selectableGroups: boolean;
  declare sourceOptions: WarComboBoxSourceOptions | undefined;
  /** Extra request parameters; changing them fetches again. */
  declare sourceParams: unknown;
  /** Rewrites each request before the data source sees it. */
  declare prepareRequest: ((context: { query: string }) => object) | undefined;
  declare infiniteScroll: boolean;
  declare loadMoreText: string;
  /** Loads the items behind values that are not in `options`. */
  declare resolveLabels:
    ((values: readonly unknown[]) => Promise<readonly unknown[]>) | undefined;
  /** Extra shortcuts, such as `ctrl+k`: an action name or a function. */
  declare keyBindings:
    Record<string, 'open' | 'close' | 'clear' | (() => void)> | undefined;
  /** Locale tag for messages, sorting, case folding and word breaking. */
  declare locale: string;
  declare catalog: WarComboBoxCatalog | undefined;
  declare pseudo: boolean;
  declare sort: '' | 'asc' | 'desc' | 'relevance';
  declare size: 'sm' | 'md' | 'lg';
  declare variant: 'outlined' | 'filled' | 'underlined' | 'borderless';
  declare density: 'compact' | 'default' | 'comfortable';
  declare status: '' | 'success' | 'warning' | 'danger';
  declare statusMessage: string;
  declare floatingLabel: boolean;
  declare unstyled: boolean;
  /** Extra classes per part name; a function receives the part state. */
  declare classNames: WarComboBoxClassNames | undefined;
  private readonly warnedClassNames = new Set<string>();
  declare clearIcon: string;
  declare toggleIcon: string;
  /** Checked and unchecked marks, separated by a space. */
  declare checkIcons: string;
  declare lazy: boolean;
  declare restoreScroll: boolean;
  declare keepFilter: boolean;
  declare testId: string;
  declare testMode: boolean;
  declare devWarnings: boolean;
  /** Warning codes to ignore, separated by spaces. */
  declare suppressWarnings: string;
  declare private expanded: boolean;
  declare private focused: boolean;
  declare private validatorMessage: string;
  declare private pending: boolean;
  declare private showErrors: boolean;

  private reportedQuery: string | undefined;
  private multi: MultiValueModel<unknown> | undefined;
  private baseline: string | undefined;
  private reportedState = '';
  private touchedFlag = false;
  private validation = 0;
  private validated: string | undefined;
  private typeahead = '';
  private typeaheadAt = 0;
  private completion: string | undefined;
  private dragged = -1;
  private readonly collapsed = new Set<string>();
  private readonly resolved = new Map<unknown, unknown>();
  private readonly asked = new Set<unknown>();
  private cleanupPopup: (() => void) | undefined;
  private readonly warned = new Set<string>();
  private lastScroll = 0;
  private keptQuery = '';
  private wasOpen = false;
  private matchCount = 0;
  private lastQuery: string | undefined;
  private spoken = '';
  private spokenTimer: ReturnType<typeof setTimeout> | undefined;
  private syncingValues = false;
  private silent = false;

  constructor() {
    super();
    this.defaultValue = '';
    this.filterMode = 'contains';
    this.caseSensitive = false;
    this.filterPredicate = undefined;
    this.maxResults = 0;
    this.openOnFocus = false;
    this.toggleLabel = '';
    this.multiple = false;
    this.values = undefined;
    this.defaultValues = undefined;
    this.textAccessor = undefined;
    this.valueAccessor = undefined;
    this.disabledAccessor = undefined;
    this.descriptionAccessor = undefined;
    this.compareWith = undefined;
    this.inputText = undefined;
    this.blurBehavior = 'revert';
    this.escapeBehavior = 'revert';
    this.creatable = false;
    this.createLabel = '';
    this.createValue = undefined;
    this.validateTag = undefined;
    this.delimiters = '';
    this.maxSelected = 0;
    this.minSelected = 0;
    this.lockedValues = undefined;
    this.chipLayout = 'wrap';
    this.maxChips = 0;
    this.collapseOnBlur = false;
    this.summaryText = '';
    this.chipTemplate = undefined;
    this.chipColor = undefined;
    this.reorderable = false;
    this.backspace = 'remove';
    this.checkboxes = false;
    this.selectAll = false;
    this.closeOnSelect = undefined;
    this.commitOnTab = false;
    this.noWrap = false;
    this.selectOnly = false;
    this.inlineComplete = false;
    this.showLabel = false;
    this.helperText = '';
    this.errorMessage = '';
    this.validateOn = 'blur';
    this.validator = undefined;
    this.messages = undefined;
    this.serializeMode = 'multiple';
    this.strict = false;
    this.loading = false;
    this.expanded = false;
    this.focused = false;
    this.validatorMessage = '';
    this.pending = false;
    this.showErrors = false;
    this.popupOpen = undefined;
    this.placement = 'bottom';
    this.align = 'start';
    this.offset = 4;
    this.noFlip = false;
    this.noShift = false;
    this.boundary = undefined;
    this.closeWhenHidden = false;
    this.popupWidth = 'anchor';
    this.popupMaxHeight = 0;
    this.strategy = 'inline';
    this.animated = false;
    this.mobileMode = 'popup';
    this.mobileBreakpoint = 600;
    this.itemTemplate = undefined;
    this.groupTemplate = undefined;
    this.headerTemplate = undefined;
    this.footerTemplate = undefined;
    this.emptyTemplate = undefined;
    this.valueTemplate = undefined;
    this.columns = undefined;
    this.stateReducer = undefined;
    this.middleware = [];
    this.plugins = [];
    this.devtools = false;
    this.debugLabel = '';
    this.getOptionId = undefined;
    this.styleInjection = 'adopted';
    this.nonce = '';
    this.inputMode = '';
    this.enterKeyHint = '';
    this.mobilePopupPlacement = 'auto';
    this.touchSelectThreshold = 10;
    this.keyboardInset = 0;
    this.defaultOpen = false;
    this.ssrRenderPopup = false;
    this.preserveEarlyInput = true;
    this.popupMode = 'popover';
    this.sheetSnapPoints = [0.5, 0.95];
    this.sheetInitialSnap = 0.5;
    this.sheetDismissOnSwipe = true;
    this.sheetBackdrop = true;
    this.sheetFraction = 0;
    this.popupType = 'listbox';
    this.childrenField = 'children';
    this.parentIdField = '';
    this.idField = 'id';
    this.expandedKeys = [];
    this.expandOnFilter = true;
    this.selectableNodes = 'leaf';
    this.indentSize = 16;
    this.cascade = 'none';
    this.valueMode = 'leaves';
    this.loadChildren = undefined;
    this.renderCell = undefined;
    this.pathSeparator = ' / ';
    this.memoizeFilter = false;
    this.filterCacheSize = 50;
    this.filterDebounceMs = 0;
    this.filterScheduling = 'sync';
    this.renderCounter = false;
    this.incrementalRendering = false;
    this.frameBudgetMs = 8;
    this.chunkSize = 5000;
    this.filterWorker = false;
    this.workerFactory = undefined;
    this.autoItemHeight = false;
    this.estimatedItemHeight = 0;
    this.estimateItemHeight = undefined;
    this.groupHeaderHeight = 28;
    this.iconField = undefined;
    this.avatarField = undefined;
    this.badgeField = undefined;
    this.separatorField = undefined;
    this.readonlyField = undefined;
    this.stickyGroups = false;
    this.collapsibleGroups = false;
    this.selectableGroups = false;
    this.sourceOptions = undefined;
    this.sourceParams = undefined;
    this.prepareRequest = undefined;
    this.infiniteScroll = false;
    this.loadMoreText = '';
    this.resolveLabels = undefined;
    this.keyBindings = undefined;
    this.locale = '';
    this.catalog = undefined;
    this.pseudo = false;
    this.sort = '';
    this.size = 'md';
    this.variant = 'outlined';
    this.density = 'default';
    this.status = '';
    this.statusMessage = '';
    this.floatingLabel = false;
    this.unstyled = false;
    this.clearIcon = '×';
    this.toggleIcon = '▾';
    this.checkIcons = '☑ ☐';
    this.lazy = false;
    this.restoreScroll = false;
    this.keepFilter = false;
    this.testId = '';
    this.testMode = false;
    this.devWarnings = false;
    this.suppressWarnings = '';
    this.addEventListener('focusin', () => this.source?.focus());
    const baseKeydown = this.onKeydown;
    this.onKeydown = (event) => {
      if (!this.handleKey(event)) baseKeydown(event);
    };
    const baseFocusout = this.onFocusout;
    this.onFocusout = (event) => {
      if (this.renderRoot.contains(event.relatedTarget as Node | null)) return;
      this.focused = false;
      this.expanded = false;
      this.touchedFlag = true;
      if (this.multiple && this.blurBehavior === 'commit' && this.creatable)
        this.createFrom(this.model.inputValue);
      baseFocusout(event);
      if (this.validateOn === 'blur') this.showErrors = true;
      this.requestUpdate();
    };
    this.addEventListener('invalid', () => {
      this.showErrors = true;
    });
    this.addEventListener('paste', (event) => this.handlePaste(event));
    this.addEventListener('focusin', () => {
      this.focused = true;
      if (this.openOnFocus) this.setOpen(true);
    });
    this.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowUp' && event.altKey) this.setOpen(false);
    });
  }

  /** A built-in text in the current locale. */
  t(
    key: keyof WarComboBoxMessages,
    params: Record<string, unknown> = {},
  ): string {
    const { text: message, found } = formatMessage(
      key,
      params,
      this.locale,
      this.messages,
      this.catalog,
    );
    if (this.locale && this.catalog && !found && !this.locale.startsWith('en'))
      this.warnOnce('missing-message', `No "${key}" for ${this.locale}.`);
    return this.pseudo ? pseudoLocalize(message) : message;
  }

  private warnOnce(code: string, message: string): void {
    const id = `${code}:${message}`;
    if (
      !this.devWarnings ||
      this.warned.has(id) ||
      this.suppressWarnings.split(' ').includes(code)
    )
      return;
    this.warned.add(id);
    console.warn(`[war-combo-box] ${code}: ${message}`);
    queueMicrotask(() => this.emit('warning', { code, message }));
  }

  private checkConfig(): void {
    if (!this.devWarnings) return;
    if (!this.label && !this.getAttribute('aria-label'))
      this.warnOnce('no-label', 'The field has no accessible name.');
    if (!this.multiple && (this.maxSelected || this.checkboxes))
      this.warnOnce(
        'multiple-only',
        'max-selected and checkboxes need multiple.',
      );
    if (this.value && this.defaultValue && !this.hasUpdated)
      this.warnOnce('two-values', 'value wins over default-value.');
    for (const combo of Object.keys(this.keyBindings ?? {}))
      if (['enter', 'escape', 'arrowdown', 'arrowup', 'tab'].includes(combo))
        this.warnOnce('key-conflict', `${combo} replaces a built-in key.`);
  }

  protected override get clearLabel(): string {
    return this.t('clear');
  }

  protected override renderClearIcon(): unknown {
    return this.clearIcon;
  }

  /** True while rendering on a server: there is no window to read. */
  private get serving(): boolean {
    return !this.ownerDocument?.defaultView;
  }

  protected override get listMounted(): boolean {
    if (this.serving && !this.ssrRenderPopup) return false;
    return !this.lazy || this.open;
  }

  /** `true` when no validation rule fails. */
  checkValidity(): boolean {
    const valid = this.validationMessage === '';
    if (!valid) this.dispatchEvent(new Event('invalid', { cancelable: true }));
    return valid;
  }

  /** The message of the first failing rule, or an empty string. */
  get validationMessage(): string {
    if (this.disabled || this.readonly) return '';
    const count = this.multiple
      ? this.selectedValues.length
      : this.selectedValue == null
        ? 0
        : 1;
    if (this.errorMessage) return this.errorMessage;
    if (this.required && count === 0) return this.t('required');
    if (this.multiple && this.minSelected > count && (count || this.required))
      return this.t('min', { count: this.minSelected });
    if (this.multiple && this.maxSelected > 0 && count > this.maxSelected)
      return this.t('max', { count: this.maxSelected });
    if (this.strict && this.strayText) return this.t('strict');
    return this.validatorMessage;
  }

  /** Values of a multiple selection. */
  get selectedValues(): readonly unknown[] {
    return this.multi?.values ?? [];
  }

  /** `true` once the value differs from the initial one. */
  get dirty(): boolean {
    return this.baseline !== undefined && this.snapshot() !== this.baseline;
  }

  /** `true` once focus has left the field. */
  get touched(): boolean {
    return this.touchedFlag;
  }

  get pristine(): boolean {
    return !this.dirty;
  }

  /** Makes the current value the new initial one and hides errors. */
  markAsPristine(): void {
    this.baseline = this.snapshot();
    this.touchedFlag = false;
    this.showErrors = false;
    this.requestUpdate();
  }

  override clear(): void {
    if (!this.multiple) {
      super.clear();
      return;
    }
    this.multi?.clear();
    this.resetText();
  }

  /** Adds a value to a multiple selection. */
  addValue(value: unknown): boolean {
    return this.multi?.select(value, 'api') ?? false;
  }

  /** Removes a value from a multiple selection. */
  removeValue(value: unknown): boolean {
    return this.multi?.deselect(value, 'api') ?? false;
  }

  override formResetCallback(): void {
    super.formResetCallback();
    this.touchedFlag = false;
    this.showErrors = false;
    if (this.multiple) {
      this.multi?.reset();
      this.resetText();
      return;
    }
    this.value = this.defaultValue;
    const option = this.optionModel.options.find(
      (o) => String(o.value) === this.defaultValue,
    );
    this.model.setValue(
      option ? this.optionModel.committedOf(option) : this.defaultValue || null,
      { emitEvent: false },
    );
  }

  override formStateRestoreCallback(
    state: string | File | FormData | null,
  ): void {
    if (this.multiple && typeof state === 'string')
      this.multi?.setValue(JSON.parse(state) as unknown[]);
    else super.formStateRestoreCallback(state);
  }

  protected override optionConfig(): OptionModelConfig<unknown> {
    return {
      ...super.optionConfig(),
      ...(this.textAccessor ? { textAccessor: this.textAccessor } : {}),
      ...(this.valueAccessor ? { valueAccessor: this.valueAccessor } : {}),
      ...(this.disabledAccessor
        ? { disabledAccessor: this.disabledAccessor }
        : {}),
      ...(this.descriptionAccessor
        ? { descriptionAccessor: this.descriptionAccessor }
        : {}),
      ...(this.compareWith ? { compareWith: this.compareWith } : {}),
    };
  }

  // Also called by the base constructor, before the fields here exist.
  protected override modelProps(): ValueModelProps<unknown> {
    return {
      ...super.modelProps(),
      blurBehavior: this.blurBehavior ?? 'revert',
      escapeBehavior: this.escapeBehavior ?? 'revert',
      ...(this.compareWith ? { compareWith: this.compareWith } : {}),
      ...(this.inputText === undefined ? {} : { inputValue: this.inputText }),
      ...(this.creatable ? { allowCustomValue: !this.multiple } : {}),
      ...(this.createValue ? { createCustomValue: this.createValue } : {}),
    };
  }

  protected override handleValueChange(
    value: unknown,
    detail: ValueChangeDetail<unknown>,
  ): void {
    super.handleValueChange(value, detail);
    this.say(
      value == null
        ? this.t('cleared')
        : this.t('selected', { label: this.labelOf(value) }),
    );
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('plugins')) this.installPlugins();
    if (
      !this.hasUpdated &&
      this.defaultOpen &&
      (!this.serving || this.ssrRenderPopup)
    )
      this.open = true;
    if (this.treeMode) {
      if (this.treeDirty) {
        this.treeDirty = false;
        (changed as Map<string, unknown>).set('options', this.options);
      }
      if (changed.has('expandedKeys') && this.expandedKeys.length) {
        const tree = this.syncTree();
        for (const key of this.expandedKeys) tree.expand(key);
      }
    }
    if (!this.hasUpdated && this.value === '' && this.defaultValue !== '') {
      this.value = this.defaultValue;
      (changed as Map<string, unknown>).set('value', '');
    }
    this.match = STRATEGY[this.filterMode] ?? 'substring';
    if (this.popupOpen !== undefined && changed.has('popupOpen'))
      super.setOpen(this.popupOpen);
    if (
      changed.has('sourceOptions') ||
      changed.has('sourceParams') ||
      changed.has('prepareRequest')
    ) {
      const refetch = this.hasUpdated && changed.has('sourceParams');
      if (this.dataSource) {
        (changed as Map<string, unknown>).set('dataSource', undefined);
        if (refetch) void this.updateComplete.then(() => this.source?.focus());
      }
    }
    this.syncMulti(changed);
    if (this.testMode) {
      this.debounce = 0;
      this.animated = false;
    }
    if (this.locale || this.messages || this.pseudo) {
      this.noResultsText = this.t('noResults');
      this.loadingText = this.t('loading');
      this.errorText = this.t('error');
    }
    if (!this.hasUpdated && !this.options.length) this.readMarkup();
    this.checkConfig();
    const rebuilt = [
      'textAccessor',
      'valueAccessor',
      'disabledAccessor',
      'descriptionAccessor',
      'compareWith',
    ].some((key) => changed.has(key as keyof WarComboBox));
    if (rebuilt) (changed as Map<string, unknown>).set('options', []);
    super.willUpdate(changed);
    if (
      (this.locale || this.messages || this.pseudo) &&
      this.open &&
      this.matchCount &&
      !this.source
    )
      this.announcement = this.t('results', { count: this.matchCount });
    this.baseline ??= this.snapshot();
    if (this.spoken) this.announcement = this.spoken;
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const query = this.typed ? this.inputValue : undefined;
    if (query !== undefined && query !== this.reportedQuery)
      this.emit('filter-change', { query, count: this.matchCount });
    this.reportedQuery = query;
    applyClassNames(this.renderRoot, this.classNames, this.warnedClassNames);
    this.runValidator();
    if (this.renderCounter)
      this.emit('render-commit', {
        changed: this.commitChanged,
        rows: this.renderRoot.querySelectorAll('[role=option]').length,
      });
    this.commitChanged = 0;
    this.applyMobileAttributes();
    this.resolveMissing();
    this.measureRows();
    this.watchPopup();
    this.markState();
    this.keepScroll();
    const state = { dirty: this.dirty, touched: this.touched };
    const key = `${state.dirty}:${state.touched}`;
    if (this.reportedState && key !== this.reportedState)
      this.emit('state-change', state);
    this.reportedState = key;
    this.toggleAttribute('data-invalid', this.inputInvalid);
    this.toggleAttribute('data-dirty', state.dirty);
    this.toggleAttribute('data-touched', state.touched);
    this.syncForm();
    if (this.completion !== undefined && this.input) {
      const typed = this.inputValue.length;
      this.input.value = this.completion;
      this.input.setSelectionRange(typed, this.completion.length);
      this.completion = undefined;
    }
  }

  protected override computeResults(): readonly OptionItem<unknown>[] {
    const found = super.computeResults();
    this.matchCount = found.length;
    const extra: OptionItem<unknown>[] = [];
    const text = this.typed ? this.inputValue.trim() : '';
    if (
      this.creatable &&
      text &&
      !this.optionModel.options.some(
        (o) => o.label.toLowerCase() === text.toLowerCase(),
      )
    )
      extra.push(
        action(
          CREATE,
          this.createLabel
            ? this.createLabel.replace('{text}', text)
            : this.t('create', { text }),
        ),
      );
    if (this.source?.hasMore && !this.infiniteScroll)
      extra.push(action(MORE, this.loadMoreText || this.t('loadMore')));
    if (this.multiple && this.selectAll && !this.groupBy && found.length)
      return [
        action(
          ALL,
          found.every((o) => o.disabled || this.isSelected(o))
            ? this.t('deselectAll')
            : this.t('selectAll'),
        ),
        ...found,
        ...extra,
      ];
    return extra.length ? [...found, ...extra] : found;
  }

  protected override setOpen(open: boolean): void {
    if (open === this.open) return;
    const asked = this.reduce(this.action ?? (open ? 'open' : 'close'), {
      open,
    });
    if (asked.open !== undefined && asked.open === this.open) return;
    if (this.pipeline.length) {
      const ctx = this.through('open', open, undefined, () => undefined);
      if (ctx.stopped) return;
    }
    if (
      !this.emit(
        open ? 'before-open' : 'before-close',
        {},
        { cancelable: true },
      )
    )
      return;
    if (this.popupOpen !== undefined && open !== this.popupOpen) {
      this.emit('open-request', { open });
      return;
    }
    if (!open && this.keepFilter && this.typed)
      this.keptQuery = this.inputValue;
    super.setOpen(open);
    if (open && this.keepFilter && this.keptQuery) {
      this.typed = true;
      this.model.setInputValue(this.keptQuery, { emitEvent: false });
      this.requestUpdate();
    }
  }

  /** Scrolls the list so the option with this value is visible and active. */
  scrollToItem(value: unknown): boolean {
    const at = this.results.findIndex((o) => o.value === value);
    if (at < 0) return false;
    this.setOpen(true);
    this.tracker.setActiveIndex(at);
    this.requestUpdate();
    void this.updateComplete.then(() => this.showActive());
    return true;
  }

  /** Fetches the current query again, or recomputes a local list. */
  refresh(): void {
    this.source?.refresh();
    this.requestUpdate();
  }

  protected override sourceOptionsOverride(): Partial<
    AsyncSourceOptions<unknown>
  > {
    const load = this.dataSource;
    const prepare = this.prepareRequest;
    return {
      ...this.sourceOptions,
      ...(this.sourceParams === undefined ? {} : { params: this.sourceParams }),
      ...(prepare && load
        ? {
            dataSource: (context) => load({ ...context, ...prepare(context) }),
          }
        : {}),
    };
  }

  private showActive(): void {
    this.revealActive();
    this.renderRoot
      .querySelector('[part~=option-active]')
      ?.scrollIntoView?.({ block: 'nearest' });
  }

  protected override move(direction: 1 | -1): void {
    const before = this.currentState();
    super.move(direction);
    if (this.stateReducer || this.devtools) {
      const proposed = this.tracker.index;
      const final = this.reduce(
        'highlight',
        { highlightedIndex: proposed },
        before,
      );
      if (
        final.highlightedIndex !== undefined &&
        final.highlightedIndex !== proposed
      )
        this.tracker.setActiveIndex(final.highlightedIndex);
    }
    void this.updateComplete.then(() => this.showActive());
  }

  private onListScroll(list: HTMLElement): void {
    if (
      this.infiniteScroll &&
      list.getAttribute?.('part') === 'listbox' &&
      list.scrollTop + list.clientHeight >= list.scrollHeight - 40 &&
      this.source?.hasMore &&
      !this.source.loadingMoreItems
    )
      this.source.loadMore();
  }

  private resolveMissing(): void {
    if (!this.resolveLabels) return;
    const values = this.multiple
      ? this.selectedValues
      : this.selectedValue == null
        ? []
        : [this.selectedValue];
    const missing = values.filter(
      (v) => !this.optionModel.find(v) && !this.asked.has(v),
    );
    if (!missing.length) return;
    for (const value of missing) this.asked.add(value);
    void this.resolveLabels(missing).then((items) => {
      items.forEach((item, i) =>
        this.resolved.set(missing[i], field(item, this.textField) ?? item),
      );
      if (!this.multiple && this.resolved.has(this.selectedValue))
        this.model.setInputValue(
          String(this.resolved.get(this.selectedValue)),
          { emitEvent: false },
        );
      this.requestUpdate();
    });
  }

  private positionSheet(list: HTMLElement): void {
    const height = this.viewportHeight();
    this.toggleAttribute('data-sheet', true);
    Object.assign(list.style, {
      position: 'fixed',
      left: '0',
      right: '0',
      bottom: '0',
      top: 'auto',
      width: 'auto',
      margin: '0',
      maxHeight: `${Math.round(height * this.sheetSnap)}px`,
      blockSize: `${Math.round(height * this.sheetSnap)}px`,
    });
  }

  private positionPopup(): void {
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    const base = this.renderRoot.querySelector<HTMLElement>('[part=base]');
    const view = this.ownerDocument.defaultView;
    if (!list || !base || !view || !this.open) return;
    if (this.sheetMode) {
      this.positionSheet(list);
      return;
    }
    const mode =
      this.mobilePopupPlacement === 'fullscreen-sheet'
        ? 'fullscreen'
        : this.mobileMode;
    const small = mode !== 'popup' && view.innerWidth < this.mobileBreakpoint;
    const viewport = Math.max(
      0,
      (view.visualViewport?.height ?? view.innerHeight) - this.keyboardInset,
    );
    const popover = list as HTMLElement & {
      showPopover?: () => void;
    };
    if (
      this.strategy === 'top-layer' &&
      popover.showPopover &&
      supports('popover', view)
    ) {
      list.setAttribute('popover', 'manual');
      if (!list.matches(':popover-open')) popover.showPopover();
    }
    const style = list.style;
    this.toggleAttribute('data-mobile', small);
    if (small) {
      Object.assign(style, {
        position: 'fixed',
        left: '0',
        right: '0',
        top: mode === 'fullscreen' ? '0' : 'auto',
        width: 'auto',
        bottom: `${this.keyboardInset}px`,
        maxHeight:
          mode === 'fullscreen' ? 'none' : `${Math.round(viewport * 0.6)}px`,
        margin: '0',
      });
      return;
    }
    style.width =
      this.popupWidth === 'anchor'
        ? `${base.offsetWidth}px`
        : this.popupWidth === 'auto'
          ? 'max-content'
          : this.popupWidth;
    style.maxHeight = this.popupMaxHeight ? `${this.popupMaxHeight}px` : '';
    const anchor = base.getBoundingClientRect();
    const bounds = this.boundary?.getBoundingClientRect() ?? {
      top: 0,
      left: 0,
      width: view.innerWidth,
      height: viewport,
    };
    if (
      this.closeWhenHidden &&
      (anchor.bottom < bounds.top || anchor.top > bounds.top + bounds.height)
    ) {
      this.setOpen(false);
      return;
    }
    const natural = list.offsetHeight;
    const spot = placePopup(
      anchor,
      { width: list.offsetWidth, height: natural },
      bounds,
      {
        side:
          this.mobilePopupPlacement === 'above' &&
          view.innerWidth < this.mobileBreakpoint
            ? 'top'
            : this.placement,
        align: this.align,
        offset: this.offset,
        flip: !this.noFlip,
        shift: !this.noShift,
        rtl: this.direction === 'rtl',
      },
    );
    const host = this.getBoundingClientRect();
    const fixed = this.strategy !== 'inline';
    if (natural > spot.maxHeight && spot.maxHeight > 80)
      style.maxHeight = `${spot.maxHeight}px`;
    list.dataset.side = spot.side;
    Object.assign(style, {
      position: fixed ? 'fixed' : 'absolute',
      margin: '0',
      right: 'auto',
      bottom: 'auto',
      left: `${spot.left - (fixed ? 0 : host.left)}px`,
      top: `${spot.top - (fixed ? 0 : host.top)}px`,
    });
  }

  private watchPopup(): void {
    const view = this.ownerDocument.defaultView;
    if (!this.open || !view) {
      this.cleanupPopup?.();
      return;
    }
    this.positionPopup();
    if (this.cleanupPopup) return;
    const again = () => this.positionPopup();
    view.addEventListener('scroll', again, true);
    view.addEventListener('resize', again);
    view.visualViewport?.addEventListener('resize', again);
    const watcher =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(again)
        : undefined;
    watcher?.observe(this);
    const stop = () => {
      view.removeEventListener('scroll', again, true);
      view.removeEventListener('resize', again);
      view.visualViewport?.removeEventListener('resize', again);
      watcher?.disconnect();
      this.disposables.delete(stop);
      this.cleanupPopup = undefined;
    };
    this.cleanupPopup = stop;
    this.disposables.add(stop);
  }

  private tree: ComboTree | undefined;
  private treeRows: TreeRow<unknown>[] = [];
  private readonly treeByOption = new Map<string, TreeRow<unknown>>();
  private treeDirty = false;
  private activeCell = 0;

  private get treeMode(): boolean {
    return this.popupType === 'tree';
  }

  private get gridMode(): boolean {
    return this.popupType === 'grid' && !!this.columns;
  }

  protected override get popupRole(): string {
    return this.treeMode ? 'tree' : this.gridMode ? 'grid' : 'listbox';
  }

  private treeConfig(): ComboTreeConfig {
    const textKey = this.textField || 'name';
    const valueKey = this.valueField || textKey;
    return {
      childrenField: this.childrenField,
      parentIdField: this.parentIdField,
      idField: this.idField,
      label: (item) => text(field(item, textKey) ?? item),
      value: (item) => field(item, valueKey) ?? item,
      selectable: this.selectableNodes,
      cascade: this.cascade,
      valueMode: this.valueMode,
      expandOnFilter: this.expandOnFilter,
      lazyField: 'lazy',
      loadChildren: this.loadChildren,
      isDisabled: (item) => !!field(item, this.disabledField || 'disabled'),
    };
  }

  private syncTree(): ComboTree {
    this.tree ??= new ComboTree(
      () => {
        this.treeDirty = true;
        this.requestUpdate();
      },
      (values) => {
        if (this.multiple) this.values = [...values];
      },
    );
    this.tree.update(this.options, this.treeConfig());
    return this.tree;
  }

  /** Expands the node with this value. */
  expandNode(key: unknown): boolean {
    const done = this.syncTree().expand(key);
    if (done) this.emit('expand', { key });
    return done;
  }

  /** Collapses the node with this value. */
  collapseNode(key: unknown): boolean {
    const done = this.syncTree().collapse(key);
    if (done) this.emit('collapse', { key });
    return done;
  }

  expandAll(): void {
    this.syncTree().expandAll();
  }

  collapseAll(): void {
    this.syncTree().collapseAll();
  }

  /** Values of the nodes that are currently expanded. */
  get expandedNodes(): unknown[] {
    return this.tree?.expandedKeys ?? [];
  }

  /** The tree's own selection: checked parents are reported by `valueMode`. */
  get treeValues(): unknown[] {
    return this.tree?.values() ?? [];
  }

  protected override optionItems(): readonly unknown[] {
    return this.treeMode ? this.syncTree().flatItems() : super.optionItems();
  }

  private treeResults(query: string): readonly OptionItem<unknown>[] {
    const tree = this.syncTree();
    const byItem = new Map<unknown, OptionItem<unknown>>();
    for (const option of this.optionModel.options)
      byItem.set(option.item, option);
    this.treeRows = tree.rows(query).filter((r) => byItem.has(r.node.item));
    this.treeByOption.clear();
    const out: OptionItem<unknown>[] = [];
    for (const row of this.treeRows) {
      const option = byItem.get(row.node.item)!;
      this.treeByOption.set(option.id, row);
      out.push(
        tree.selectable(row) || row.hasChildren || !option.disabled
          ? option
          : { ...option, disabled: true },
      );
    }
    return out;
  }

  private checkState(row: TreeRow<unknown>): 'all' | 'some' | 'none' {
    return this.tree?.stateOf(row.node) ?? 'none';
  }

  private pathOf(row: TreeRow<unknown>): string {
    return row.node.path.join(this.pathSeparator);
  }

  private treeChoose(option: OptionItem<unknown>): boolean {
    const row = this.treeByOption.get(option.id);
    const tree = this.tree;
    if (!row || !tree) return false;
    if (!tree.selectable(row) && !(this.multiple && this.cascade !== 'none')) {
      this.toggleNode(row);
      return true;
    }
    if (this.multiple) {
      tree.toggle(row.node);
      this.treeDirty = true;
      this.requestUpdate();
      return true;
    }
    super.choose(option);
    const path = this.pathOf(row);
    void this.updateComplete.then(() => {
      this.model.setInputValue(path, { emitEvent: false });
      this.requestUpdate();
    });
    return true;
  }

  private toggleNode(row: TreeRow<unknown>): void {
    const tree = this.syncTree();
    const key = this.treeConfig().value(row.node.item);
    if (tree.isExpanded(row.node)) this.collapseNode(key);
    else this.expandNode(key);
  }

  private renderTree(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    const query = this.typed ? this.inputValue.trim().toLowerCase() : '';
    return results.map((option) => {
      const row = this.treeByOption.get(option.id);
      if (!row) return nothing;
      const siblings = row.node.parent?.children ?? this.tree?.nodes ?? [];
      const isActive = active?.id === option.id;
      const state = this.multiple ? this.checkState(row) : 'none';
      const label = row.node.label;
      const at = query ? label.toLowerCase().indexOf(query) : -1;
      return html`<div
        part=${`option${isActive ? ' option-active' : ''}${row.matched ? ' option-matched' : ''}`}
        role="treeitem"
        id=${this.optionDomId(option)}
        aria-level=${row.depth + 1}
        aria-setsize=${siblings.length}
        aria-posinset=${siblings.indexOf(row.node) + 1}
        aria-expanded=${row.hasChildren ? String(row.expanded) : nothing}
        aria-selected=${this.multiple ? nothing : String(this.isSelected(option))}
        aria-checked=${this.multiple && this.checkboxes ? (state === 'some' ? 'mixed' : String(state === 'all')) : nothing}
        aria-disabled=${option.disabled ? 'true' : nothing}
        style=${styleMap({
          paddingInlineStart: `${row.depth * this.indentSize}px`,
        })}
        @mousedown=${(e: Event) => e.preventDefault()}
        @click=${() => this.choose(option)}
        @mousemove=${() => {
          if (!isActive && !option.disabled) {
            this.tracker.setActiveIndex(results.indexOf(option));
            this.requestUpdate();
          }
        }}
      >
        <span
          part="tree-toggle"
          aria-hidden="true"
          @click=${(e: Event) => {
            e.stopPropagation();
            if (row.hasChildren) this.toggleNode(row);
          }}
          >${row.hasChildren ? (row.loading ? '…' : row.expanded ? '▾' : '▸') : ''}</span
        >${
          this.multiple && this.checkboxes
            ? html`<span part="checkbox" aria-hidden="true"
                >${state === 'all' ? '☑' : state === 'some' ? '▣' : '☐'}</span
              >`
            : nothing
        }${
          at >= 0
            ? html`${label.slice(0, at)}<mark part="match"
                  >${label.slice(at, at + query.length)}</mark
                >${label.slice(at + query.length)}`
            : label
        }
      </div>`;
    });
  }

  private cellCount(): number {
    return this.columns?.length ?? 0;
  }

  protected override optionDomId(option: OptionItem<unknown>): string {
    if (!this.getOptionId) return super.optionDomId(option);
    const at = this.optionModel.options.indexOf(option);
    return `${this.uid}-opt-${this.getOptionId(option.item, at).replace(/[^\w-]+/g, '_')}`;
  }

  protected override activeDescendant(active: OptionItem<unknown>): string {
    const base = super.activeDescendant(active);
    return this.gridMode ? `${base}-c${this.activeCell}` : base;
  }

  private renderGrid(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    const columns = this.columns ?? [];
    return results.map((option) => {
      const isActive = active?.id === option.id;
      const rowId = this.optionDomId(option);
      return html`<div
        part=${isActive ? 'option option-active' : 'option'}
        role="row"
        id=${rowId}
        aria-selected=${String(this.isSelected(option))}
        aria-disabled=${option.disabled ? 'true' : nothing}
        @mousedown=${(e: Event) => e.preventDefault()}
        @mousemove=${() => {
          if (!isActive && !option.disabled) {
            this.tracker.setActiveIndex(results.indexOf(option));
            this.requestUpdate();
          }
        }}
      >
        ${columns.map(
          (c, i) =>
            html`<span
              part=${isActive && i === this.activeCell ? 'cell cell-active' : 'cell'}
              role="gridcell"
              id="${rowId}-c${i}"
              @click=${() => {
                this.activeCell = i;
                if (c.action) this.activateCell(option, c);
                else this.choose(option);
              }}
              >${
                this.renderCell?.(option.item, c) ??
                (c.action ? c.header : text(field(option.item, c.field) ?? ''))
              }</span
            >`,
        )}
      </div>`;
    });
  }

  private activateCell(
    option: OptionItem<unknown>,
    column: WarComboBoxColumn,
  ): void {
    this.emit('cell-activate', {
      value: this.optionModel.committedOf(option),
      field: column.field,
      column: this.columns?.indexOf(column) ?? -1,
    });
  }

  protected override renderCustomRows(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ): unknown {
    if (this.treeMode) return this.renderTree(results, active);
    if (this.gridMode) return this.renderGrid(results, active);
    return undefined;
  }

  /** Keys that only exist in the tree and grid popups. Returns `true` when handled. */
  private popupKey(event: KeyboardEvent): boolean {
    const key = event.key;
    const active = this.tracker.active;
    if (this.gridMode) {
      const rtl = this.direction === 'rtl';
      const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
      const back = rtl ? 'ArrowRight' : 'ArrowLeft';
      if (key === forward || key === back) {
        event.preventDefault();
        const next = this.activeCell + (key === forward ? 1 : -1);
        this.activeCell = Math.max(0, Math.min(this.cellCount() - 1, next));
        this.requestUpdate();
        return true;
      }
      const column = this.columns?.[this.activeCell];
      if (key === 'Enter' && active && column?.action) {
        event.preventDefault();
        this.activateCell(active, column);
        return true;
      }
      return false;
    }
    if (!this.treeMode || !active) return false;
    const row = this.treeByOption.get(active.id);
    if (!row) return false;
    const at = this.results.indexOf(active);
    const rtl = this.direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (key === forward) {
      event.preventDefault();
      if (row.hasChildren && !row.expanded) this.toggleNode(row);
      else if (row.expanded) this.tracker.setActiveIndex(at + 1);
      this.requestUpdate();
      void this.updateComplete.then(() => this.showActive());
      return true;
    }
    if (key === back) {
      event.preventDefault();
      if (row.expanded) this.toggleNode(row);
      else {
        const parent = row.node.parent;
        const to = parent
          ? this.results.findIndex(
              (o) => this.treeByOption.get(o.id)?.node === parent,
            )
          : -1;
        if (to >= 0) this.tracker.setActiveIndex(to);
      }
      this.requestUpdate();
      void this.updateComplete.then(() => this.showActive());
      return true;
    }
    if (key === '*') {
      event.preventDefault();
      const tree = this.syncTree();
      for (const sibling of row.node.parent?.children ?? tree.nodes)
        if (sibling.children.length || sibling.lazy) tree.expandNode(sibling);
      return true;
    }
    return false;
  }

  private sheetDrag: SheetDrag | undefined;

  private get sheetMode(): boolean {
    return this.popupMode === 'bottomSheet';
  }

  /** The snap point the sheet is at now (a fraction of the viewport height). */
  get sheetSnap(): number {
    return this.sheetFraction || this.sheetInitialSnap;
  }

  /** Moves the sheet to a snap point. */
  snapSheetTo(fraction: number): void {
    const next = cleanSnaps(this.sheetSnapPoints).includes(fraction)
      ? fraction
      : cleanSnaps(this.sheetSnapPoints)[0]!;
    if (next === this.sheetFraction) return;
    this.sheetFraction = next;
    this.emit('sheet-snap-change', { snap: next });
  }

  private viewportHeight(): number {
    const view = this.ownerDocument.defaultView;
    return view?.visualViewport?.height ?? view?.innerHeight ?? 800;
  }

  private onHandleDown = (event: PointerEvent): void => {
    const handle = event.currentTarget as HTMLElement;
    this.sheetDrag ??= new SheetDrag(() => this.viewportHeight());
    this.sheetDrag.start(event.clientY, this.sheetSnap, event.timeStamp);
    handle.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  };

  private onHandleMove = (event: PointerEvent): void => {
    if (!this.sheetDrag || event.buttons === 0) return;
    this.sheetFraction = this.sheetDrag.move(event.clientY, event.timeStamp);
  };

  private onHandleUp = (): void => {
    const drag = this.sheetDrag;
    if (!drag) return;
    const result = releaseSheet(
      this.sheetSnapPoints,
      drag.fraction,
      drag.velocity,
      this.sheetDismissOnSwipe,
    );
    this.sheetDrag = undefined;
    if ('dismiss' in result) {
      this.sheetFraction = this.sheetInitialSnap;
      this.setOpen(false);
      this.emit('sheet-snap-change', { snap: 0 });
      return;
    }
    this.sheetFraction = 0;
    this.snapSheetTo(result.snap);
  };

  protected override renderListStart(): unknown {
    const rest = this.renderListStartBase();
    if (!this.sheetMode) return rest;
    return html`<div
        part="sheet-handle"
        role="separator"
        aria-orientation="horizontal"
        aria-valuenow=${Math.round(this.sheetSnap * 100)}
        @pointerdown=${this.onHandleDown}
        @pointermove=${this.onHandleMove}
        @pointerup=${this.onHandleUp}
        @pointercancel=${this.onHandleUp}
      ></div>
      ${rest}`;
  }

  private layout: RowLayout | undefined;
  private layoutRows: readonly VirtualRow<OptionItem<unknown>>[] = [];
  private layoutKey = '';
  private readonly heightById = new Map<string, number>();
  private watchWidth: ResizeObserver | undefined;
  private lastWidth = 0;

  protected override get virtualActive(): boolean {
    return this.virtualScroll && !this.collapsibleGroups;
  }

  /** Rows with a measured height (variable-height lists). */
  get measuredRows(): number {
    return this.layout?.measuredCount ?? 0;
  }

  /** Rows currently in the DOM window. */
  get renderedRows(): number {
    return this.renderRoot.querySelectorAll('[data-vrow]').length;
  }

  /** Total height the layout currently assumes for the whole list. */
  get virtualHeight(): number {
    return this.layout?.total ?? 0;
  }

  /** Scrolls the virtual list so the option at this position is at the top. */
  scrollToIndex(index: number): boolean {
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (!this.virtualActive || !this.layout || index < 0) return false;
    const rows = this.layoutRows;
    const at = rows.findIndex((r) => r.kind === 'option' && r.option === index);
    if (at < 0) return false;
    const top = this.layout.offset(at);
    this.listScroll = top;
    if (list) list.scrollTop = top;
    return true;
  }

  private rowHeight(row: VirtualRow<OptionItem<unknown>> | undefined): number {
    if (!row) return this.itemHeight;
    if (row.kind === 'header') return this.groupHeaderHeight || 28;
    const known = row.item ? this.heightById.get(row.item.id) : undefined;
    if (known !== undefined) return known;
    if (this.estimateItemHeight && row.item)
      return this.estimateItemHeight(row.item.item, row.option);
    if (this.estimatedItemHeight > 0) return this.estimatedItemHeight;
    return this.itemHeight || 32;
  }

  private virtualLayout(results: readonly OptionItem<unknown>[]): RowLayout {
    const rows: VirtualRow<OptionItem<unknown>>[] = this.groupRows
      ? rowsOf<OptionItem<unknown>>(this.groupRows)
      : results.map((item, option) => ({
          kind: 'option' as const,
          option,
          group: '',
          item,
        }));
    const key = `${this.autoItemHeight}:${this.itemHeight}:${this.estimatedItemHeight}:${this.groupHeaderHeight}`;
    if (this.layout && this.layoutKey === key && this.sameRows(rows))
      return this.layout;
    this.layoutKey = key;
    this.layoutRows = rows;
    this.layout = new RowLayout(rows.length, (i) => this.rowHeight(rows[i]));
    return this.layout;
  }

  private sameRows(rows: readonly VirtualRow<OptionItem<unknown>>[]): boolean {
    const old = this.layoutRows;
    return (
      old.length === rows.length &&
      old.every((r, i) => r.item === rows[i]?.item && r.kind === rows[i]?.kind)
    );
  }

  protected override renderVirtual(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    const layout = this.virtualLayout(results);
    const rows = this.layoutRows;
    const overscan = Math.max(0, Math.floor(this.overscan) || 0);
    const { start, end } = layout.window(
      this.listScroll,
      this.listHeight,
      overscan,
    );
    const sticky = this.stickyGroups && this.groupRows;
    const first = rows[layout.indexAt(this.listScroll)];
    const fixed = !this.autoItemHeight;
    return html`${
        sticky && first?.group
          ? html`<div
              part="sticky-wrap"
              role="presentation"
              style=${styleMap({
                position: 'sticky',
                insetBlockStart: '0',
                blockSize: '0',
                zIndex: '1',
              })}
            >
              <div part="sticky-header" role="presentation">
                ${this.groupTemplate?.(first.group, 0) ?? first.group}
              </div>
            </div>`
          : nothing
      }
      <div
        part="spacer"
        role="presentation"
        style=${styleMap({
          position: 'relative',
          blockSize: `${layout.total}px`,
        })}
      >
        <div
          part="window"
          role="presentation"
          style=${styleMap({
            position: 'absolute',
            insetInline: '0',
            insetBlockStart: `${layout.offset(start)}px`,
          })}
        >
          ${rows.slice(start, end).map((row, i) =>
            row.kind === 'header'
              ? html`<div
                  part="group-label"
                  role="presentation"
                  data-vrow=${start + i}
                  style=${styleMap({
                    blockSize: `${this.groupHeaderHeight || 28}px`,
                    boxSizing: 'border-box',
                  })}
                >
                  ${this.groupTemplate?.(row.group, 0) ?? row.group}
                </div>`
              : html`<div
                  part="virtual-row"
                  role="presentation"
                  data-vrow=${start + i}
                >
                  ${this.renderOption(row.item!, results, active, {
                    index: row.option,
                    total: results.length,
                    height: fixed ? this.rowHeight(row) : undefined,
                  })}
                </div>`,
          )}
        </div>
      </div>`;
  }

  protected override revealActive(): void {
    if (!this.virtualActive || this.tracker.index < 0 || !this.layout) return;
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    const at = this.layoutRows.findIndex(
      (r) => r.kind === 'option' && r.option === this.tracker.index,
    );
    if (!list || at < 0) return;
    const top = this.layout.reveal(at, list.scrollTop, this.listHeight);
    if (top !== list.scrollTop) list.scrollTop = top;
    this.listScroll = top;
  }

  /** Measures the rendered rows once per render and corrects offsets. */
  private measureRows(): void {
    const layout = this.layout;
    if (!layout || !this.autoItemHeight || !this.virtualActive || !this.open)
      return;
    let changed = false;
    for (const el of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-vrow]',
    )) {
      const index = Number(el.dataset.vrow);
      const height = el.offsetHeight;
      const row = this.layoutRows[index];
      if (!row || !(height > 0)) continue;
      if (layout.measure(index, height)) {
        changed = true;
        if (row.item) this.heightById.set(row.item.id, height);
        this.emit('item-measured', { index: row.option, height });
      }
    }
    if (changed) this.requestUpdate();
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (list && !this.watchWidth && typeof ResizeObserver === 'function') {
      this.watchWidth = new ResizeObserver(() => {
        const width = list.clientWidth;
        if (width === this.lastWidth) return;
        this.lastWidth = width;
        this.heightById.clear();
        layout.forget();
        this.requestUpdate();
      });
      this.watchWidth.observe(list);
      this.disposables.add(() => this.watchWidth?.disconnect());
    }
  }

  private readonly fast = new FastFilter({
    changed: () => this.requestUpdate(),
    progress: (done, total) => this.emit('index-progress', { done, total }),
    ready: () => this.emit('index-ready', { count: this.fast.indexedCount }),
    workerError: (reason) => {
      this.emit('worker-error', {
        message: reason instanceof Error ? reason.message : String(reason),
      });
    },
  });
  private fastReport: { query: string; key: string } | undefined;
  private appliedQuery = '';
  private filterTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly rowSignature = new Map<string, string>();
  private readonly rowRenders = new Map<string, number>();
  private commitChanged = 0;
  /** What the last fast filter did, for panels and tests. */
  lastFilter:
    | { query: string; ms: number; cached: boolean; narrowedFrom?: string }
    | undefined;

  private get fastActive(): boolean {
    return (
      (this.memoizeFilter || this.incrementalRendering || this.filterWorker) &&
      this.filterMode !== 'none' &&
      !this.dataSource &&
      !this.filterPredicate &&
      !this.locale
    );
  }

  private fastConfig(): FastConfig {
    return {
      mode: this.filterMode as FastConfig['mode'],
      caseSensitive: this.caseSensitive,
      ignoreDiacritics: this.ignoreDiacritics,
      memoize: this.memoizeFilter,
      cacheSize: this.filterCacheSize,
      incremental: this.incrementalRendering,
      chunkSize: this.chunkSize,
      frameBudgetMs: this.frameBudgetMs,
      worker: this.filterWorker,
      createWorker: this.workerFactory,
    };
  }

  /** Milliseconds the main thread spent filtering and indexing. */
  get filterBusyMs(): number {
    return this.fast.mainBusyMs;
  }

  /** Indexing progress, 0 to 1. */
  get indexProgress(): number {
    const total = this.optionModel.options.length;
    return total === 0 ? 1 : this.fast.indexedCount / total;
  }

  /** Statistics of the fast filter, for panels and benchmarks. */
  get filterStats(): {
    cacheSize: number;
    indexing: boolean;
    longestSliceMs: number;
    slices: number;
    workerOn: boolean;
    workerRoundTripMs: number;
    droppedReplies: number;
    busyMs: number;
  } {
    return {
      cacheSize: this.fast.cache.size,
      indexing: this.fast.indexing,
      longestSliceMs: this.fast.longestSliceMs,
      slices: this.fast.slices,
      workerOn: this.fast.workerOn,
      workerRoundTripMs: this.fast.workerRoundTripMs,
      droppedReplies: this.fast.droppedReplies,
      busyMs: this.fast.mainBusyMs,
    };
  }

  /** Stops the worker. Filtering continues on the main thread. */
  terminateWorker(): void {
    this.fast.terminateWorker();
  }

  /** Simulates a worker that failed, to show the fallback. */
  failWorker(): void {
    this.fast.failWorker();
  }

  /** Empties the filter and measurement caches. */
  clearCaches(): void {
    this.fast.clearCaches();
    this.heightById.clear();
    this.layout?.forget();
    this.rowSignature.clear();
    this.rowRenders.clear();
    this.requestUpdate();
  }

  /** Releases workers, observers, timers, caches and listeners. */
  destroy(): void {
    this.removePlugins();
    this.debug.clear();
    this.fast.destroy();
    clearTimeout(this.filterTimer);
    this.filterTimer = undefined;
    this.watchWidth?.disconnect();
    this.watchWidth = undefined;
    this.heightById.clear();
    this.layout = undefined;
    this.layoutRows = [];
    this.rowSignature.clear();
    this.rowRenders.clear();
    this.cleanupPopup?.();
    this.emit('destroy', {});
  }

  /** The query the filter should use now: later than the typing when it is scheduled. */
  private scheduledQuery(query: string): string {
    const wait = Math.max(0, this.filterDebounceMs || 0);
    if (!wait && this.filterScheduling === 'sync') {
      this.appliedQuery = query;
      return query;
    }
    if (query === this.appliedQuery || query === '') {
      this.appliedQuery = query;
      return query;
    }
    clearTimeout(this.filterTimer);
    const apply = () => {
      this.appliedQuery = query;
      this.filterTimer = undefined;
      this.requestUpdate();
    };
    const view = this.ownerDocument.defaultView as
      (Window & { requestIdleCallback?: (f: () => void) => number }) | null;
    this.filterTimer = setTimeout(() => {
      if (this.filterScheduling === 'idle' && view?.requestIdleCallback)
        view.requestIdleCallback(apply);
      else apply();
    }, wait);
    return this.appliedQuery;
  }

  private fastMatch(query: string): readonly OptionItem<unknown>[] {
    const all = this.optionModel.options;
    const config = this.fastConfig();
    this.fast.update(all, () => all.map((o) => o.label), config);
    const answer = this.fast.search(query, config);
    if (
      answer.outcome &&
      !(answer.outcome.cached && this.lastFilter?.query === query)
    )
      this.lastFilter = {
        query,
        ms: answer.outcome.ms,
        cached: answer.outcome.cached,
        ...(answer.outcome.narrowedFrom === undefined
          ? {}
          : { narrowedFrom: answer.outcome.narrowedFrom }),
      };
    if (!answer.indices) return all;
    return answer.indices.map((i) => all[i]!);
  }

  private readonly debug = new DebugLog();
  private installed: {
    plugin: WarComboBoxPlugin;
    ctx: PluginContext;
    off: (() => void) | undefined;
  }[] = [];
  private action: StateChangeAction | undefined;
  private chooseDepth = 0;

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (this.devtools && name !== 'debug') {
      const entry = this.debug.record('event', name, detail);
      if (entry) super.emit('debug', entry);
    }
    return super.emit(name, detail, options);
  }

  private currentState(): WarComboBoxState {
    return {
      open: this.open,
      inputValue: this.inputValue,
      highlightedIndex: this.tracker.index,
      value: this.multiple ? this.selectedValues : this.selectedValue,
    };
  }

  /** Lets `stateReducer` adjust a transition. Returns the changes to apply. */
  private reduce(
    type: StateChangeAction,
    changes: Partial<WarComboBoxState>,
    state: WarComboBoxState = this.currentState(),
  ): Partial<WarComboBoxState> {
    if (!this.stateReducer && !this.devtools) return changes;
    const final = this.stateReducer
      ? { ...changes, ...this.stateReducer(state, { type, changes }) }
      : changes;
    if (this.devtools) {
      const entry = this.debug.record('reducer', type, {
        proposed: changes,
        final,
      });
      if (entry) super.emit('debug', entry);
      this.debug.snapshot(state);
    }
    return final;
  }

  private get pipeline(): WarComboBoxMiddleware[] {
    return [
      ...this.installed.flatMap((i) => i.plugin.middleware ?? []),
      ...this.middleware,
    ];
  }

  /** Runs `last` inside the middleware chain. Returns the context. */
  private through<T>(
    operation: MiddlewareOperation,
    input: T,
    result: unknown,
    last: (ctx: MiddlewareContext<T>) => void,
  ): MiddlewareContext<T> {
    const ctx: MiddlewareContext<T> = {
      operation,
      input,
      result,
      stopped: false,
    };
    const list = this.pipeline;
    if (!list.length) {
      last(ctx);
      return ctx;
    }
    composeMiddleware(list)(ctx, () => last(ctx));
    if (this.devtools) {
      const entry = this.debug.record('middleware', operation, {
        layers: list.map((l) => l.name || 'anonymous'),
        stopped: ctx.stopped,
      });
      if (entry) super.emit('debug', entry);
    }
    return ctx;
  }

  /** What the devtools recorded: state, events, reducer diffs, middleware traces and plugins. */
  inspect(): {
    label: string;
    state: WarComboBoxState;
    events: unknown[];
    reducer: unknown[];
    middleware: unknown[];
    plugins: { name: string; version: string }[];
    snapshots: number;
  } {
    const of = (kind: string) =>
      this.debug.entries.filter((e) => e.kind === kind);
    return {
      label: this.debugLabel,
      state: this.currentState(),
      events: of('event'),
      reducer: of('reducer'),
      middleware: of('middleware'),
      plugins: this.installed.map((i) => ({
        name: i.plugin.name,
        version: i.plugin.version,
      })),
      snapshots: this.debug.snapshots.length,
    };
  }

  /** Pauses or resumes recording. */
  recordDebug(on: boolean): void {
    this.debug.paused = !on;
  }

  /** The recorded trace as JSON text. Nothing is sent anywhere. */
  exportTrace(): string {
    return this.debug.export();
  }

  /** Goes back to a recorded state (time travel). */
  restoreSnapshot(index: number): boolean {
    const snap = this.debug.snapshots[index];
    if (!snap) return false;
    this.model.setInputValue(snap.inputValue, { emitEvent: false });
    this.setOpen(snap.open);
    this.requestUpdate();
    return true;
  }

  private installPlugins(): void {
    this.removePlugins();
    for (const plugin of this.plugins) {
      const ctx: PluginContext = {
        host: this as unknown as PluginContext['host'],
        options: { ...plugin.options },
      };
      const off = plugin.setup?.(ctx);
      this.installed.push({
        plugin,
        ctx,
        off: typeof off === 'function' ? off : undefined,
      });
      if (this.devtools) this.debug.record('plugin', plugin.name, 'setup');
    }
  }

  private removePlugins(): void {
    for (const { plugin, ctx, off } of this.installed.splice(0)) {
      off?.();
      plugin.teardown?.(ctx);
    }
  }

  protected override optionParts(option: OptionItem<unknown>): string {
    let parts = '';
    if (option.id === CREATE || option.id === ALL || option.id === MORE)
      parts += ' option-action';
    if (field(option.item, this.separatorField)) parts += ' option-separated';
    if (field(option.item, this.readonlyField)) parts += ' option-readonly';
    return parts;
  }

  private renderListStartBase(): unknown {
    const count = this.matchCount;
    return html`<slot name="header"></slot>${
        this.headerTemplate
          ? html`<div part="list-header" role="presentation">
              ${this.headerTemplate(count)}
            </div>`
          : nothing
      }${
        this.columns
          ? html`<div part="columns" role="presentation">
              ${this.columns.map(
                (c) =>
                  html`<span
                    style=${styleMap({ flex: c.width ? `0 0 ${c.width}` : '1' })}
                    >${c.header}</span
                  >`,
              )}
            </div>`
          : nothing
      }`;
  }

  protected override renderListEnd(): unknown {
    return html`${
        this.footerTemplate
          ? html`<div part="list-footer" role="presentation">
              ${this.footerTemplate(this.matchCount)}
            </div>`
          : nothing
      }<slot name="footer"></slot>`;
  }

  protected override renderEmpty(): unknown {
    return (
      this.emptyTemplate?.(this.inputValue) ??
      html`<slot name="empty">${this.noResultsText}</slot>`
    );
  }

  protected override renderGroupHeader(header: GroupHeaderRow): unknown {
    const label = String(header.label);
    const members = this.groupMembers(label);
    const content = this.groupTemplate?.(label, members.length) ?? header.label;
    if (!this.collapsibleGroups && !this.selectableGroups) return content;
    const closed = this.collapsed.has(label);
    return html`${
      this.collapsibleGroups
        ? html`<button
            part="group-toggle"
            type="button"
            tabindex="-1"
            aria-expanded=${String(!closed)}
            @mousedown=${(e: Event) => e.preventDefault()}
            @click=${() => {
              if (closed) this.collapsed.delete(label);
              else this.collapsed.add(label);
              this.requestUpdate();
            }}
          >
            ${closed ? '▸' : '▾'}
          </button>`
        : nothing
    }<span>${content}</span>${
      this.selectableGroups && this.multiple
        ? html`<button
            part="group-select"
            type="button"
            tabindex="-1"
            @mousedown=${(e: Event) => e.preventDefault()}
            @click=${() => {
              const values = members
                .filter((o) => !o.disabled)
                .map((o) => this.optionModel.committedOf(o));
              if (values.every((v) => this.multi?.has(v)))
                this.multi?.setValue(
                  this.selectedValues.filter((v) => !values.includes(v)),
                );
              else this.multi?.selectMany(values);
            }}
          >
            ${this.t('toggleGroup')}
          </button>`
        : nothing
    }`;
  }

  private groupMembers(group: string): OptionItem<unknown>[] {
    const by = this.groupBy;
    return this.optionModel.options.filter(
      (o) =>
        text(
          (typeof by === 'function'
            ? by(o.item)
            : Array.isArray(by)
              ? by.map((f: string) => text(field(o.item, f))).join(' › ')
              : field(o.item, by as string | undefined)) ?? 'Other',
        ) === group,
    );
  }

  protected override renderGroups(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    const groups = super.renderGroups(results, active);
    if (!this.collapsed.size) return groups;
    void this.updateComplete.then(() => {
      for (const group of this.renderRoot.querySelectorAll('[part=group]')) {
        const closed = !!group.querySelector(
          '[part=group-toggle][aria-expanded=false]',
        );
        for (const row of group.querySelectorAll<HTMLElement>('[role=option]'))
          row.hidden = closed;
      }
    });
    return groups;
  }

  protected override filterOptions(
    query: string,
  ): readonly OptionItem<unknown>[] {
    if (!this.pipeline.length) return this.filterCore(query);
    const ctx = this.through('filter', query, undefined, (c) => {
      c.result = this.filterCore(query);
    });
    return (
      (ctx.result as readonly OptionItem<unknown>[] | undefined) ??
      this.optionModel.options
    );
  }

  private filterCore(query: string): readonly OptionItem<unknown>[] {
    if (this.treeMode) return this.treeResults(query);
    if (query && !this.emit('filtering', { query }, { cancelable: true }))
      return this.optionModel.options;
    if (this.inlineComplete) this.complete(query);
    const found = this.order(this.matching(query), query);
    const max = Math.floor(this.maxResults);
    return max > 0 ? found.slice(0, max) : found;
  }

  private complete(query: string): void {
    if (!query || query.length <= (this.lastQuery?.length ?? 0)) {
      this.lastQuery = query;
      return;
    }
    this.lastQuery = query;
    const hit = this.optionModel.options.find((o) =>
      o.label.toLowerCase().startsWith(query.toLowerCase()),
    );
    if (hit) this.completion = query + hit.label.slice(query.length);
  }

  /** The locale for Intl APIs; an invalid tag falls back to the default locale instead of throwing. */
  private intlLocale(): string | undefined {
    if (!this.locale) return undefined;
    try {
      return Intl.getCanonicalLocales(this.locale)[0];
    } catch {
      return undefined;
    }
  }

  private order(
    found: readonly OptionItem<unknown>[],
    query: string,
  ): readonly OptionItem<unknown>[] {
    if (!this.sort) return found;
    const locale = this.intlLocale();
    const collator = new Intl.Collator(locale, {
      numeric: true,
    });
    const needle = query.trim().toLocaleLowerCase(locale);
    const rank = (o: OptionItem<unknown>) => {
      const label = o.label.toLocaleLowerCase(locale);
      if (!needle) return 0;
      if (label === needle) return 0;
      if (label.startsWith(needle)) return 1;
      return label.includes(` ${needle}`) ? 2 : 3;
    };
    return [...found].sort((a, b) =>
      this.sort === 'relevance'
        ? rank(a) - rank(b) || collator.compare(a.label, b.label)
        : (this.sort === 'desc' ? -1 : 1) * collator.compare(a.label, b.label),
    );
  }

  /** Matching that follows the locale: case folding, NFKC and word breaks. */
  private localMatch(query: string): readonly OptionItem<unknown>[] {
    const locale = this.intlLocale();
    const clean = (value: string) => {
      const folded = value.normalize('NFKC');
      const base = this.ignoreDiacritics
        ? folded.normalize('NFD').replace(/\p{M}/gu, '')
        : folded;
      return this.caseSensitive ? base : base.toLocaleLowerCase(locale);
    };
    const needle = clean(query);
    const mode = this.filterMode;
    const words =
      mode === 'wordStart' && typeof Intl.Segmenter === 'function'
        ? new Intl.Segmenter(locale, { granularity: 'word' })
        : undefined;
    return this.optionModel.options.filter((option) => {
      const label = clean(option.label);
      if (words)
        return [...words.segment(label)].some(
          (s) => s.isWordLike && label.slice(s.index).startsWith(needle),
        );
      const at = label.indexOf(needle);
      const hit = mode === 'startsWith' ? at === 0 : at >= 0;
      if (hit && label.length === option.label.length)
        this.matchRanges.set(option.id, [[at, at + needle.length]]);
      return hit;
    });
  }

  private matching(query: string): readonly OptionItem<unknown>[] {
    const all = this.optionModel.options;
    if (this.dataSource || this.filterMode === 'none') return all;
    const text = this.scheduledQuery(query).trim();
    if (this.fastActive) return this.fastMatch(text);
    if (this.filterPredicate) {
      const keep = this.filterPredicate;
      return text ? all.filter((o) => keep(this.rawOf(o), text)) : all;
    }
    if (this.locale && text && this.filterMode !== 'fuzzy')
      return this.localMatch(text);
    const own = this.filterMode === 'startsWith' || this.caseSensitive;
    if (!own || !text) return super.filterOptions(text);
    const plain = this.ignoreDiacritics;
    const needle = fold(text, this.caseSensitive, plain);
    return all.filter((option) => {
      const label = fold(option.label, this.caseSensitive, plain);
      const at =
        this.filterMode === 'startsWith'
          ? label.startsWith(needle)
            ? 0
            : -1
          : label.indexOf(needle);
      if (at >= 0 && label.length === option.label.length)
        this.matchRanges.set(option.id, [[at, at + needle.length]]);
      return at >= 0;
    });
  }

  private rawOf(option: OptionItem<unknown>): unknown {
    return this.options[this.optionModel.options.indexOf(option)];
  }

  protected override isSelected(option: OptionItem<unknown>): boolean {
    if (!this.multiple) return super.isSelected(option);
    return this.multi?.has(this.optionModel.committedOf(option)) ?? false;
  }

  protected override get showClear(): boolean {
    if (!this.multiple) return super.showClear;
    return (
      this.clearable &&
      !this.disabled &&
      !this.readonly &&
      this.selectedValues.some((v) => !this.multi?.isLocked(v))
    );
  }

  protected override get listMultiselectable(): boolean {
    return this.multiple;
  }

  protected override get inputReadOnly(): boolean {
    return this.readonly || this.selectOnly;
  }

  protected override get inputInvalid(): boolean {
    return (
      (this.showErrors ||
        this.validateOn === 'change' ||
        !!this.errorMessage) &&
      this.validationMessage !== ''
    );
  }

  protected override get inputDescription(): string {
    return [this.helperText, this.inputInvalid ? this.validationMessage : '']
      .filter(Boolean)
      .join(' ');
  }

  protected override get ariaAutocomplete(): string {
    if (this.selectOnly || this.filterMode === 'none') return 'none';
    return this.inlineComplete ? 'both' : 'list';
  }

  protected override choose(option: OptionItem<unknown>): void {
    if (
      this.chooseDepth === 0 &&
      (this.pipeline.length || this.stateReducer || this.devtools)
    ) {
      this.chooseDepth = 1;
      this.action = 'select';
      try {
        const ctx = this.through('select', option, undefined, () =>
          this.choose(option),
        );
        if (!ctx.stopped && this.stateReducer) {
          const final = this.reduce('select', {
            inputValue: this.inputValue,
          });
          if (
            final.inputValue !== undefined &&
            final.inputValue !== this.inputValue
          ) {
            this.model.setInputValue(final.inputValue, { emitEvent: false });
            this.requestUpdate();
          }
        }
      } finally {
        this.chooseDepth = 0;
        this.action = undefined;
      }
      return;
    }
    if (this.treeMode && this.treeChoose(option)) return;
    if (option.id === MORE) {
      this.source?.loadMore();
      return;
    }
    if (field(option.item, this.readonlyField)) return;
    if (
      !ACTIONS.includes(option.id) &&
      !this.emit(
        'selecting',
        { value: this.optionModel.committedOf(option) },
        { cancelable: true },
      )
    )
      return;
    if (option.id === CREATE) {
      this.createFrom(this.inputValue);
    } else if (option.id === ALL) {
      const rows = this.results.filter(
        (o) => ![ALL, CREATE, MORE].includes(o.id) && !o.disabled,
      );
      const values = rows.map((o) => this.optionModel.committedOf(o));
      if (rows.every((o) => this.isSelected(o)))
        this.multi?.setValue(
          this.selectedValues.filter(
            (v) => this.multi?.isLocked(v) || !values.includes(v),
          ),
          { reason: 'clear' },
        );
      else this.multi?.selectMany(values, 'selectAll');
    } else if (!this.multiple) {
      super.choose(option);
      if (this.closeOnSelect === 'false') this.setOpen(true);
      return;
    } else if (!option.disabled) {
      this.multi?.toggle(this.optionModel.committedOf(option));
      this.resetText();
    }
    if (
      this.closeOnSelect === 'true' ||
      (!this.multiple && option.id === CREATE)
    )
      this.setOpen(false);
    this.input?.focus();
    this.requestUpdate();
  }

  protected override syncForm(): void {
    const internals = (this as unknown as { internals?: ElementInternals })
      .internals;
    if (!internals) return;
    if (!this.multiple) super.syncForm();
    else {
      const entries =
        this.disabled || !this.name
          ? []
          : (this.multi?.formEntries(this.name) ?? []);
      if (!entries.length) internals.setFormValue(null);
      else {
        const data = new FormData();
        for (const [key, value] of entries) data.append(key, value);
        internals.setFormValue(data, JSON.stringify(this.selectedValues));
      }
    }
    // The base constructor syncs before these fields exist.
    if (this.validateOn === undefined) return;
    const message = this.validationMessage;
    if (message)
      internals.setValidity(
        { customError: true },
        message,
        this.input ?? undefined,
      );
    else internals.setValidity({});
  }

  private readMarkup(): void {
    const nodes = [...this.querySelectorAll('option')];
    if (!nodes.length) return;
    this.textField = 'label';
    this.valueField = 'value';
    this.disabledField = 'disabled';
    this.options = nodes.map((o) => ({
      label: o.textContent.trim(),
      value: o.value,
      disabled: o.disabled,
    }));
    const chosen = nodes.find((o) => o.hasAttribute('selected'));
    if (chosen && !this.value) this.value = chosen.value;
  }

  private markState(): void {
    this.toggleAttribute('data-open', this.open);
    this.toggleAttribute(
      'data-has-value',
      this.multiple
        ? this.selectedValues.length > 0
        : this.selectedValue != null,
    );
    this.toggleAttribute('data-has-text', this.inputValue !== '');
    if (!this.testId) return;
    for (const node of this.renderRoot.querySelectorAll('[part]'))
      node.setAttribute(
        'data-testid',
        `${this.testId}-${node.getAttribute('part')!.split(' ')[0]}`,
      );
  }

  private keepScroll(): void {
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (!list || this.open === this.wasOpen) return;
    this.wasOpen = this.open;
    if (this.open && this.restoreScroll) list.scrollTop = this.lastScroll;
  }

  private early: { text: string; focused: boolean } | undefined;

  override connectedCallback(): void {
    if (!this.serving && this.preserveEarlyInput && !this.hasUpdated) {
      const input =
        this.shadowRoot?.querySelector<HTMLInputElement>('[part=input]');
      if (input)
        this.early = {
          text: input.value,
          focused: this.shadowRoot?.activeElement === input,
        };
    }
    super.connectedCallback();
  }

  private foldEarlyInput(): void {
    const early = this.early;
    if (!early) return;
    this.early = undefined;
    const typed = early.text !== this.inputValue && early.text !== '';
    if (typed) {
      this.typed = true;
      this.model.setInputValue(early.text, { emitEvent: false });
      this.setOpen(true);
      this.requestUpdate();
    }
    if (early.focused) this.input?.focus();
    this.emit('hydrated', { preserved: typed ? early.text : '' });
  }

  private applyMobileAttributes(): void {
    const input = this.input;
    if (!input) return;
    for (const [name, value] of [
      ['inputmode', this.inputMode],
      ['enterkeyhint', this.enterKeyHint],
    ] as const)
      if (value) input.setAttribute(name, value);
      else input.removeAttribute(name);
  }

  private touch: { x: number; y: number; moved: number } | undefined;

  private watchTouch(): void {
    const root = this.renderRoot;
    root.addEventListener(
      'pointerdown',
      (e) => {
        const p = e as PointerEvent;
        this.touch =
          p.pointerType === 'touch'
            ? { x: p.clientX, y: p.clientY, moved: 0 }
            : undefined;
      },
      true,
    );
    root.addEventListener(
      'pointermove',
      (e) => {
        const p = e as PointerEvent;
        if (this.touch)
          this.touch.moved = Math.max(
            this.touch.moved,
            Math.hypot(p.clientX - this.touch.x, p.clientY - this.touch.y),
          );
      },
      true,
    );
    root.addEventListener(
      'click',
      (e) => {
        if (this.touch && this.touch.moved > this.touchSelectThreshold) {
          e.stopPropagation();
          e.preventDefault();
        }
        this.touch = undefined;
      },
      true,
    );
  }

  private injectStyles(): void {
    const root = this.renderRoot as ShadowRoot;
    if (this.styleInjection === 'adopted' || !root.adoptedStyleSheets) return;
    const sheets = [...root.adoptedStyleSheets];
    root.adoptedStyleSheets = [];
    if (this.styleInjection === 'nonce-style-element') {
      const style = this.ownerDocument.createElement('style');
      if (this.nonce) style.nonce = this.nonce;
      style.textContent = sheets
        .flatMap((s) => [...s.cssRules].map((r) => r.cssText))
        .join('\n');
      root.prepend(style);
    }
  }

  /** What a strict Content Security Policy cares about, for the docs panel and tests. */
  cspReport(): {
    adoptedSheets: number;
    styleElements: number;
    nonceStyleElements: number;
  } {
    const root = this.renderRoot as ShadowRoot | undefined;
    if (!root)
      return { adoptedSheets: 0, styleElements: 0, nonceStyleElements: 0 };
    const styles = [...root.querySelectorAll('style')];
    return {
      adoptedSheets: root.adoptedStyleSheets?.length ?? 0,
      styleElements: styles.length,
      nonceStyleElements: styles.filter(
        (s) => s.nonce || s.hasAttribute('nonce'),
      ).length,
    };
  }

  protected override firstUpdated(): void {
    this.watchTouch();
    this.injectStyles();
    this.foldEarlyInput();
    this.renderRoot.addEventListener(
      'scroll',
      (event) => {
        const list = event.target as HTMLElement;
        if (this.open) this.lastScroll = list.scrollTop;
        this.onListScroll(list);
      },
      true,
    );
  }

  protected override renderPrefix(): unknown {
    return html`${
        this.showLabel && this.label
          ? html`<span part="label" @click=${() => this.focus()}
              >${this.label}${
                this.required
                  ? html`<span part="required" aria-hidden="true"> *</span>`
                  : nothing
              }</span
            >`
          : nothing
      }<slot name="prefix"></slot>${
        this.valueTemplate && !this.multiple && this.selectedOption
          ? html`<span part="value"
              >${this.valueTemplate(this.selectedOption)}</span
            >`
          : nothing
      }${this.multiple ? this.renderChips() : nothing}`;
  }

  protected override renderSuffix(): unknown {
    return html`${
        this.loading || this.pending
          ? html`<span part="busy" role="status"
              ><slot name="loading"
                >${this.pending ? this.t('checking') : this.t('loading')}</slot
              ></span
            >`
          : nothing
      }<slot name="suffix"></slot
      ><button
        part="toggle"
        type="button"
        tabindex="-1"
        aria-label=${this.toggleLabel || this.t('toggle')}
        aria-expanded=${String(this.open)}
        ?disabled=${this.disabled || this.readonly}
        @mousedown=${(e: Event) => e.preventDefault()}
        @click=${() => {
          this.setOpen(!this.open);
          this.input?.focus();
        }}
      >
        <slot name="toggle-icon">${this.toggleIcon}</slot>
      </button>`;
  }

  protected override renderAfter(): unknown {
    return html`${
      this.sheetMode && this.sheetBackdrop && this.open
        ? html`<div
            part="sheet-backdrop"
            role="presentation"
            @click=${() => this.setOpen(false)}
          ></div>`
        : nothing
    }${
      this.statusMessage
        ? html`<span part="status-message">${this.statusMessage}</span>`
        : nothing
    }${
      this.helperText
        ? html`<span part="helper">${this.helperText}</span>`
        : nothing
    }${
      this.inputInvalid
        ? html`<span part="error" role="alert">${this.validationMessage}</span>`
        : nothing
    }`;
  }

  protected override renderLabel(option: OptionItem<unknown>): unknown {
    return html`<bdi>${super.renderLabel(option)}</bdi>`;
  }

  protected override renderOptionContent(option: OptionItem<unknown>): unknown {
    const content = this.renderContent(option);
    const signature = `${option.label}|${this.isSelected(option)}|${this.tracker.active?.id === option.id}`;
    if (this.rowSignature.get(option.id) !== signature) {
      this.rowSignature.set(option.id, signature);
      this.rowRenders.set(option.id, (this.rowRenders.get(option.id) ?? 0) + 1);
      this.commitChanged += 1;
    }
    if (!this.renderCounter) return content;
    return html`${content}<span part="render-count" aria-hidden="true"
        >${this.rowRenders.get(option.id)}</span
      >`;
  }

  /** How many times each row's content changed (rows that stayed the same do not count). */
  get rowRenderCounts(): ReadonlyMap<string, number> {
    return this.rowRenders;
  }

  private renderContent(option: OptionItem<unknown>): unknown {
    const box =
      this.multiple && this.checkboxes && option.id !== CREATE
        ? html`<span part="checkbox" aria-hidden="true"
            >${
              (
                option.id === ALL
                  ? option.label === this.t('deselectAll')
                  : this.isSelected(option)
              )
                ? this.checkIcons.split(' ')[0]
                : this.checkIcons.split(' ')[1]
            }</span
          >`
        : nothing;
    const item = option.item;
    if (ACTIONS.includes(option.id))
      return html`${box}${super.renderOptionContent(option)}`;
    if (this.itemTemplate)
      return html`${box}${this.itemTemplate(item, {
        label: option.label,
        selected: this.isSelected(option),
        active: this.tracker.active?.id === option.id,
        query: this.typed ? this.inputValue : '',
      })}`;
    if (this.columns)
      return html`<span part="row"
        >${box}${this.columns.map(
          (c) =>
            html`<span
              style=${styleMap({ flex: c.width ? `0 0 ${c.width}` : '1' })}
              >${text(field(item, c.field) ?? '')}</span
            >`,
        )}</span
      >`;
    const icon = field(item, this.iconField);
    const avatar = field(item, this.avatarField);
    const badge = field(item, this.badgeField);
    return html`${box}${
      icon
        ? html`<span part="icon" aria-hidden="true">${text(icon)}</span>`
        : nothing
    }${
      avatar
        ? html`<span part="avatar" aria-hidden="true">${text(avatar)}</span>`
        : nothing
    }${super.renderOptionContent(option)}${
      badge ? html`<span part="badge">${text(badge)}</span>` : nothing
    }`;
  }

  /** Label of a selected value; unknown values show themselves. */
  labelOf(value: unknown): string {
    return (
      this.optionModel?.find(value)?.label ??
      String(this.resolved?.get(value) ?? value)
    );
  }

  private renderChip(value: unknown, index: number): unknown {
    const label = this.labelOf(value);
    const locked =
      this.disabled || this.readonly || !!this.multi?.isLocked(value);
    return html`<span
      part="chip"
      role="listitem"
      tabindex="-1"
      title=${label}
      data-index=${index}
      data-color=${this.chipColor?.(value) ?? nothing}
      ?data-locked=${locked}
      ?data-unresolved=${!this.optionModel.find(value)}
      draggable=${this.reorderable && !locked ? 'true' : 'false'}
      @keydown=${(e: KeyboardEvent) => this.chipKey(e, index)}
      @dragstart=${(e: DragEvent) => {
        this.dragged = index;
        e.dataTransfer?.setData('text/plain', label);
      }}
      @dragover=${(e: Event) => this.reorderable && e.preventDefault()}
      @drop=${(e: Event) => {
        e.preventDefault();
        if (this.reorderable && this.dragged >= 0)
          this.multi?.reorder(this.dragged, index);
        this.dragged = -1;
      }}
    >
      <span part="chip-label"
        >${this.chipTemplate?.(value, label) ?? label}</span
      >
      ${
        locked
          ? html`<span aria-label="locked">🔒</span>`
          : html`<button
              part="chip-remove"
              type="button"
              tabindex="-1"
              aria-label=${this.t('remove', { label })}
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => {
                this.multi?.deselect(value);
                this.input?.focus();
              }}
            >
              ×
            </button>`
      }
    </span>`;
  }

  private renderChips(): unknown {
    const values = this.selectedValues;
    if (!values.length) return nothing;
    const summary =
      this.chipLayout === 'summary' || (this.collapseOnBlur && !this.focused);
    if (summary)
      return html`<span part="summary"
        >${
          this.summaryText
            ? this.summaryText.replace('{count}', String(values.length))
            : this.t('summary', { count: values.length })
        }</span
      >`;
    const max =
      this.maxChips > 0
        ? this.maxChips
        : this.chipLayout === 'single-line'
          ? 2
          : values.length;
    const hidden = values.length - max;
    return html`<span
        part="chips"
        role="list"
        aria-label=${this.t('selectedList')}
        >${values.slice(0, max).map((v, i) => this.renderChip(v, i))}</span
      >${
        hidden > 0
          ? html`<button
              part="more"
              type="button"
              aria-expanded=${String(this.expanded)}
              @click=${() => (this.expanded = !this.expanded)}
            >
              ${this.t('more', { count: hidden })}
            </button>`
          : nothing
      }${
        hidden > 0 && this.expanded
          ? html`<span part="overflow" role="list"
              >${values.slice(max).map((v, i) => this.renderChip(v, max + i))}</span
            >`
          : nothing
      }`;
  }

  private chips(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('[part~=chip]')];
  }

  private chipKey(event: KeyboardEvent, index: number): void {
    const forward = this.direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const back = this.direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    const step = event.key === forward ? 1 : event.key === back ? -1 : 0;
    let next: number | undefined;
    if (step && event.altKey && this.reorderable) {
      if (this.multi?.reorder(index, index + step)) next = index + step;
    } else if (step) next = index + step;
    else if (event.key === 'Delete' || event.key === 'Backspace') {
      const value = this.selectedValues[index];
      if (this.multi?.deselect(value, 'backspace'))
        next = Math.max(0, index - (event.key === 'Backspace' ? 1 : 0));
    } else if (event.key === 'Escape') next = Infinity;
    else return;
    event.preventDefault();
    if (next === undefined) return;
    void this.updateComplete.then(() => {
      const chip = this.chips()[Math.max(0, next)];
      if (chip) chip.focus();
      else this.input?.focus();
    });
  }

  /** Keys handled here; `false` leaves them to the base field. */
  private handleKey(event: KeyboardEvent): boolean {
    if (this.disabled || this.readonly || event.isComposing) return false;
    const combo = [
      event.ctrlKey || event.metaKey ? 'ctrl+' : '',
      event.altKey ? 'alt+' : '',
      event.shiftKey ? 'shift+' : '',
      event.key.toLowerCase(),
    ].join('');
    const bound = this.keyBindings?.[combo];
    if (bound) {
      event.preventDefault();
      if (typeof bound === 'function') bound();
      else if (bound === 'clear') this.clear();
      else this.setOpen(bound === 'open');
      return true;
    }
    if (this.popupType !== 'listbox' && this.open && this.popupKey(event))
      return true;
    const input = this.input;
    const empty = !input?.value;
    const last = this.results.length - 1;
    const key = event.key;
    if (this.multiple && this.selectedValues.length) {
      const atStart = (input?.selectionStart ?? 0) === 0;
      const back = this.direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
      if (key === back && atStart) {
        event.preventDefault();
        this.chips().at(-1)?.focus();
        return true;
      }
      if (key === 'Backspace' && empty && this.backspace !== 'none') {
        event.preventDefault();
        if (this.backspace === 'highlight') this.chips().at(-1)?.focus();
        else {
          const value = [...this.selectedValues]
            .reverse()
            .find((v) => !this.multi?.isLocked(v));
          if (value !== undefined) this.multi?.deselect(value, 'backspace');
        }
        return true;
      }
    }
    if (this.noWrap && this.open) {
      const at = this.tracker.index;
      if (
        (key === 'ArrowDown' && at === last) ||
        (key === 'ArrowUp' && at <= 0)
      ) {
        event.preventDefault();
        return true;
      }
    }
    if (this.open && (key === 'PageDown' || key === 'PageUp')) {
      event.preventDefault();
      const to = this.tracker.index + (key === 'PageDown' ? 10 : -10);
      this.tracker.setActiveIndex(Math.min(last, Math.max(0, to)));
      this.revealActive();
      this.requestUpdate();
      return true;
    }
    if (key === 'Tab' && this.commitOnTab && this.open && this.tracker.active)
      this.choose(this.tracker.active);
    if (
      key === 'Enter' &&
      this.multiple &&
      this.creatable &&
      !this.tracker.active &&
      !empty
    ) {
      event.preventDefault();
      this.createFrom(this.inputValue);
      return true;
    }
    if (
      this.multiple &&
      this.creatable &&
      this.delimiters.includes(key) &&
      !empty
    ) {
      event.preventDefault();
      this.createFrom(this.inputValue);
      return true;
    }
    if (
      this.selectOnly &&
      key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      this.jump(key);
      return true;
    }
    return false;
  }

  private jump(key: string): void {
    const now = Date.now();
    this.typeahead =
      (now - this.typeaheadAt > 700 ? '' : this.typeahead) + key.toLowerCase();
    this.typeaheadAt = now;
    const at = this.results.findIndex(
      (o) => !o.disabled && o.label.toLowerCase().startsWith(this.typeahead),
    );
    if (at < 0) return;
    this.setOpen(true);
    this.tracker.setActiveIndex(at);
    this.revealActive();
    this.requestUpdate();
  }

  private createFrom(text: string): boolean {
    if (this.pipeline.length) {
      let done = false;
      const ctx = this.through('create', text, undefined, () => {
        done = this.createCore(text);
      });
      return ctx.stopped ? false : done;
    }
    return this.createCore(text);
  }

  private createCore(text: string): boolean {
    const value = text.trim();
    if (!value) return false;
    const refused = this.validateTag?.(value);
    if (refused) {
      this.say(refused);
      this.emit('reject', { text: value, message: refused });
      return false;
    }
    const existing = this.optionModel.options.find(
      (o) => o.label.toLowerCase() === value.toLowerCase(),
    );
    const next = existing
      ? this.optionModel.committedOf(existing)
      : (this.createValue?.(value) ?? value);
    if (!this.multiple) {
      this.model.select(next);
      return true;
    }
    if (this.multi?.has(next)) {
      this.say(this.t('duplicate', { label: value }));
      this.emit('reject', { text: value, message: 'duplicate' });
      this.resetText();
      return false;
    }
    const added = this.multi?.select(next, 'create') ?? false;
    if (added) this.resetText();
    return added;
  }

  private handlePaste(event: ClipboardEvent): void {
    if (!this.multiple || !this.delimiters) return;
    const text = event.clipboardData?.getData('text') ?? '';
    const separators = [...this.delimiters, '\n', '\t'];
    if (!separators.some((d) => text.includes(d))) return;
    event.preventDefault();
    for (const token of tokenize(text, { delimiters: separators }, true)
      .tokens) {
      const known = this.optionModel.options.find(
        (o) => o.label.toLowerCase() === token.trim().toLowerCase(),
      );
      if (known) this.multi?.select(this.optionModel.committedOf(known));
      else if (this.creatable) this.createFrom(token);
      else this.emit('reject', { text: token, message: 'unknown' });
    }
    this.resetText();
  }

  private resetText(): void {
    this.typed = false;
    this.model.setInputValue('', { emitEvent: false });
    if (this.input) this.input.value = '';
    this.requestUpdate();
  }

  private get strayText(): boolean {
    const text = this.inputValue.trim().toLowerCase();
    return (
      !!text &&
      !this.optionModel.options.some((o) => o.label.toLowerCase() === text)
    );
  }

  private snapshot(): string {
    return JSON.stringify(
      this.multiple ? this.selectedValues : (this.selectedValue ?? null),
    );
  }

  private say(text: string): void {
    this.spoken = text;
    this.announcement = text;
    this.requestUpdate();
    clearTimeout(this.spokenTimer);
    this.spokenTimer = setTimeout(() => (this.spoken = ''), 1000);
  }

  private syncMulti(changed: PropertyValues<this>): void {
    if (!this.multiple) return;
    this.multi ??= new MultiValueModel<unknown>({
      defaultValue: this.values ?? this.defaultValues ?? [],
      onChange: (change) => this.multiChanged(change),
      onLimitReached: (detail) => {
        this.say(this.t('max', { count: detail.limit }));
        this.emit('limit', { kind: detail.kind, limit: detail.limit });
      },
      onWarn: (message) => console.warn(message),
    });
    this.multi.update({
      ...(this.maxSelected > 0 ? { maxSelected: this.maxSelected } : {}),
      ...(this.lockedValues ? { locked: this.lockedValues } : {}),
      ...(this.compareWith ? { compareWith: this.compareWith } : {}),
      reorderable: this.reorderable,
      serializeMode: this.serializeMode,
    });
    if (changed.has('values') && this.values && !this.syncingValues) {
      this.silent = true;
      this.multi.setValue(this.values);
      this.silent = false;
    }
  }

  private multiChanged(change: MultiChange<unknown>): void {
    const reason: MultiChangeReason = change.reason;
    this.syncingValues = true;
    this.values = [...change.value];
    this.syncingValues = false;
    if (this.silent) return;
    if (reason !== 'api')
      this.say(
        change.added.length
          ? this.t('selected', {
              label: change.added.map((v) => this.labelOf(v)).join(', '),
            })
          : change.removed.length
            ? this.t('removed', {
                label: change.removed.map((v) => this.labelOf(v)).join(', '),
              })
            : this.t('reordered'),
      );
    for (const value of change.added)
      if (reason === 'create') this.emit('created', { value });
    for (const value of change.removed) this.emit('removed', { value });
    this.emit('change', {
      value: [...change.value],
      added: [...change.added],
      removed: [...change.removed],
      reason,
    });
    this.syncForm();
    this.requestUpdate();
  }

  private runValidator(): void {
    if (!this.validator) return;
    const key = this.snapshot();
    if (key === this.validated) return;
    this.validated = key;
    const run = ++this.validation;
    const result = this.validator(
      this.multiple ? this.selectedValues : this.selectedValue,
    );
    const done = (message: string | null) => {
      if (run !== this.validation) return;
      this.pending = false;
      this.validatorMessage = message ?? '';
    };
    if (result instanceof Promise) {
      this.pending = true;
      void result.then(done, () => done('Validation failed'));
    } else done(result);
  }
}

defineWarElement('combo-box', WarComboBox);
