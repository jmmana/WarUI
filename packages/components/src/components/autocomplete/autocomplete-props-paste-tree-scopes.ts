import type { PropertyDeclarations } from 'lit';
import { AutocompletePropsSheetPresentation } from './autocomplete-props-sheet-presentation.js';
import type { AutoCompleteScope } from './autocomplete-scope.js';
import type { AutoCompleteTreeRow } from './autocomplete-tree.js';

export class AutocompletePropsPasteTreeScopes extends AutocompletePropsSheetPresentation {
  static override properties: PropertyDeclarations = {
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
  };

  declare mobileBreakpoint: number;

  private presentation = 'dropdown';

  private isViewportBound = false;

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

  constructor() {
    super();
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
    this.collapseWhitespace = true;
  }
}
