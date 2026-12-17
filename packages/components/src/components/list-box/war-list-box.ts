import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { MessageValues } from '@warlockcode/warui-core';
import { colorScale, createTheme, exportTokens, type BrandInput, type BrandTheme } from '@warlockcode/warui-themes';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { buildThemeFallbackStyles } from '../../base/theme-scope.js';
import { readText, type WarListBoxAdapter, type WarListBoxEntry, type WarListBoxFilterMode, type WarListBoxInput, type WarListBoxItem, type WarListBoxMatchOptions } from './list-box-model.js';
import { listBoxStyles } from './list-box-styles.js';
import { en as listBoxEnglish } from '@warlockcode/warui-core/i18n/messages/list-box';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarListBoxSource, WarListBoxFacet, WarListBoxAction, WarListBoxPreset, WarListBoxPalette, WarListBoxNumberFormat, WarListBoxDateFormat, WarListBoxItemTemplate, WarListBoxFilter, WarListBoxRank, WarListBoxComparer, WarListBoxLoader, WarListBoxRule, WarListBoxState, Snapshot } from './list-box-types.js';
import { catalog, sizeTargets } from './list-box-constants.js';

import { getListBoxHost } from './list-box-host.js';
import { LIST_BOX_PROPERTIES } from './list-box-properties.js';
import { source, entries, entry, selectedItems, groupOf, shown, enabled, locked, navigable, valueOf, readOptions } from './list-box-entries.js';
import { matching, score, search, matchedValues, showMatch, nextMatch, toggleFacet, typeTo } from './list-box-search.js';
import { apply, descendants, toggle, selectRange, select, deselect, selectAll, clear, invert, choose, onClick } from './list-box-selection.js';
import { activeIndex, setActiveIndex, setActive, scrollTo_, scrollToValue, focus, activate, expand, toggleGroup, onFocus, onScroll } from './list-box-navigation.js';
import { setItems, add, removeItem, rename, patch, toggleChecked, progress, markRead, create, edit, endEdit } from './list-box-items.js';
import { snapshot, move, moveUp, moveDown, moveToTop, moveToBottom, undo, redo } from './list-box-reorder.js';
import { dirty, markPristine, errors, checkValidity, formResetCallback, formDisabledCallback, formStateRestoreCallback, form, showInvalid } from './list-box-validation.js';
import { language, text, format, digits, describe, describeChanges, speak } from './list-box-locale.js';
import { now, send, fail, retry, later, more, getState, setState, model, setModel, diagnostics, destroy, willUpdate, firstUpdated, updated, loadLazy } from './list-box-state.js';
import { renderText, renderBody } from './list-box-render-body.js';
import { renderOption } from './list-box-render-option.js';
import { button, renderTools, renderFooter } from './list-box-render-chrome.js';
import { render } from './list-box-render.js';

export type { WarListBoxSource, WarListBoxChangeDetail, WarListBoxFacet, WarListBoxAction, WarListBoxPreset, WarListBoxPalette, WarListBoxNumberFormat, WarListBoxDateFormat, WarListBoxItemTemplate, WarListBoxFilter, WarListBoxRank, WarListBoxComparer, WarListBoxLoader, WarListBoxRule, WarListBoxState } from './list-box-types.js';

registerMessages('list-box', 'en', listBoxEnglish);

let sizeObserver: ResizeObserver | undefined;

let clipboard = '';

/**
 * @tag war-list-box
 *
 * An always visible list of options with selection, search, reordering,
 * virtual scrolling and ready-made row patterns.
 *
 * @fires war-change - The selection changed.
 * @fires war-select - An option was selected or deselected.
 * @fires war-activate - An option was activated (Enter, click or double click).
 * @fires war-items-change - Items were added, removed, edited or moved.
 * @fires war-reorder - The order changed.
 * @fires war-transfer - Options moved or were copied to another list.
 * @fires war-search - The query changed.
 * @fires war-facet-change - A facet was toggled.
 * @fires war-action - A bulk action was chosen.
 * @fires war-run - A command was run.
 * @fires war-toggle - A settings or checklist row was toggled.
 * @fires war-open - A file or folder was opened.
 * @fires war-list-scroll - The list scrolled.
 * @fires war-invalid - Validation failed or a selection was blocked.
 * @fires war-announce - A screen reader message was queued.
 * @fires war-error - A loader or template threw.
 * @csspart base
 * @csspart label
 * @csspart search
 * @csspart list
 * @csspart option
 * @csspart group
 * @csspart summary
 * @slot empty - Content of the empty state.
 * @slot tooltip - Replaces the tooltip of the active option.
 */
export class WarListBox extends WarElement {
  static formAssociated = true;

  static override features = defineFeatures({
    size: {
      props: { size: 'md' },
      load: () => import('./features/size.js'),
    },
  });

  static override styles = [
    WarElement.styles as never,
    buildThemeFallbackStyles(),
    listBoxStyles,
  ];

  static override properties = LIST_BOX_PROPERTIES;

  declare items: readonly WarListBoxInput[];

  declare valueField: string;

  declare textField: string;

  declare value: string[];

  declare multiple: boolean;

  declare allowDeselect: boolean;

  declare maxSelected: number | null;

  declare minSelected: number;

  declare selectionRule: WarListBoxRule | null;

  declare checkboxes: boolean;

  declare selectAllControl: boolean;

  declare rangeSelect: boolean;

  declare keymap: Record<string, string> | null;

  declare wrap: boolean;

  declare typeahead: boolean;

  declare typeaheadDelay: number;

  declare activateOn: 'click' | 'dblclick';

  declare hoverActivates: boolean;

  declare showSummary: boolean;

  declare summaryTemplate:
    ((items: readonly WarListBoxItem[]) => string) | null;

  declare groupField: string;

  declare groupTemplate: ((name: string, count: number) => string) | null;

  declare itemTemplate: WarListBoxItemTemplate | null;

  declare highlight: string;

  declare matchStyle: 'mark' | 'bold' | 'underline';

  declare readOnly: boolean;

  declare disabled: boolean;

  declare disabledReason: string;

  declare loading: boolean;

  declare error: string;

  declare emptyContent: string;

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare size: 'sm' | 'md' | 'lg';

  declare indicator: 'check' | 'checkbox' | 'highlight';

  declare previewTemplate: WarListBoxItemTemplate | null;

  declare searchable: boolean;

  declare placeholder: string;

  declare query: string;

  declare filterMode: WarListBoxFilterMode;

  declare searchFields: readonly string[] | null;

  declare filter: WarListBoxFilter | null;

  declare rank: WarListBoxRank | null;

  declare loadItems: WarListBoxLoader | null;

  declare debounce: number;

  declare sortBy: string;

  declare sortDirection: 'asc' | 'desc';

  declare comparer: WarListBoxComparer | null;

  declare showCount: boolean;

  declare noResults: string;

  declare facets: readonly WarListBoxFacet[] | null;

  declare pinned: readonly string[] | null;

  declare recent: boolean;

  declare recentLimit: number;

  declare searchGroups: boolean;

  declare ignoreAccents: boolean;

  declare caseSensitive: boolean;

  declare searchHistory: boolean;

  declare historyLimit: number;

  declare findMode: boolean;

  declare reorderable: boolean;

  declare dragHandle: boolean;

  declare dragGroup: string;

  declare dropRule: ((item: WarListBoxItem) => boolean) | null;

  declare copyOnDrop: boolean;

  declare transferTo: string;

  declare editable: boolean;

  declare editOnDoubleClick: boolean;

  declare expandedKeys: readonly string[] | null;

  declare cascade: boolean;

  declare pageSize: number;

  declare totalCount: number | null;

  declare loadMore:
    ((offset: number) => Promise<readonly WarListBoxInput[]>) | null;

  declare clipboard: boolean;

  declare pasteFormat: 'text' | 'value';

  declare actions: readonly WarListBoxAction[] | null;

  declare height: string;

  declare visibleRows: number | null;

  declare scrollToSelected: boolean;

  declare virtual: boolean;

  declare itemHeight: number;

  declare buffer: number;

  declare name: string;

  declare required: boolean;

  declare invalid: boolean;

  declare validate: WarListBoxRule | null;

  declare controlled: boolean;

  declare label: string;

  declare hint: string;

  declare mobile: 'auto' | 'native' | 'list';

  declare mode: 'select' | 'navigate' | 'menu';

  declare preset: WarListBoxPreset;

  declare avatarField: string;

  declare colorField: string;

  declare creatable: boolean;

  declare timeZone: string;

  declare locale: string;

  declare messages: Record<string, string> | null;

  declare numberFormat: WarListBoxNumberFormat | null;

  declare dateFormat: WarListBoxDateFormat | null;

  declare calendar: string;

  declare numberingSystem: string;

  declare currency: string;

  declare unit: string;

  declare unitSystem: 'metric' | 'imperial';

  declare abbreviate: boolean;

  declare pseudoLocale: boolean;

  declare bidi: 'auto' | 'isolate' | 'off';

  declare writingMode: 'horizontal-tb' | 'vertical-rl';

  declare lineHeight: number | null;

  declare announce: boolean;

  declare announceLevel: 'off' | 'minimal' | 'normal' | 'verbose';

  declare textAlternative: 'sr-only' | 'visible' | 'hidden';

  declare changeSummary: boolean;

  declare showKeymap: boolean;

  declare keyboardAlternatives: boolean;

  declare showOnFocus: boolean;

  declare forcedColors: 'auto' | 'active';

  declare motion: 'auto' | 'reduce' | 'full';

  declare touchTargets: 'auto' | 'comfortable' | 'large';

  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';

  declare brand: string;

  declare palette: WarListBoxPalette;

  declare fontScale: number | null;

  declare nonce: string;

  declare adapter: WarListBoxAdapter<never> | null;

  declare renderBudget: number;

  declare lazyParts: boolean;

  declare loadFeature: (() => Promise<WarListBoxItemTemplate>) | null;

  declare resizeMode: 'auto' | 'none';

  declare minSize: number;

  declare testid: string | null;

  declare clock: (() => number) | null;

  /** Last 50 events of this element, for tests and debugging. */
  readonly eventLog: { type: string; at: number; detail: unknown }[] = [];

  private readonly internals =
    typeof this.attachInternals === 'function' ? this.attachInternals() : null;

  private readonly localize = new LocalizeController(this, catalog);

  private readonly live = new LiveRegionController(this);

  private readonly uid = `lb${Math.random().toString(36).slice(2, 8)}`;

  private activeValue: string | null = null;

  private anchor: string | null = null;

  private initial: string[] | null = null;

  private touched = false;

  private disabledByForm = false;

  private collapsed = new Set<string>();

  private facetsOn = new Set<string>();

  private recentValues: string[] = [];

  private searches: string[] = [];

  private undoStack: Snapshot[] = [];

  private redoStack: Snapshot[] = [];

  private editing: string | null = null;

  private menuOpen = false;

  private tooltipFor: string | null = null;

  private dismissedTooltip = false;

  private remote: readonly WarListBoxInput[] | null = null;

  private busy = false;

  private thrown = '';

  private blocked = '';

  private typed = '';

  private matchIndex = 0;

  private pages = 1;

  private scrollTopValue = 0;

  private timers = new Map<string, ReturnType<typeof setTimeout>>();

  private request = 0;

  private renders = 0;

  private lastRenderMs = 0;

  private renderStart = 0;

  private visible = true;

  private narrow = false;

  private lazyRequested = false;

  private lazyTemplate: WarListBoxItemTemplate | null = null;

  private entriesCache: {
    items: readonly WarListBoxInput[];
    key: string;
    entries: WarListBoxEntry[];
  } | null = null;

  constructor() {
    super();
    this.items = [];
    this.valueField = 'value';
    this.textField = 'text';
    this.value = [];
    this.multiple = this.allowDeselect = false;
    this.maxSelected = null;
    this.minSelected = 0;
    this.selectionRule = null;
    this.checkboxes = this.selectAllControl = false;
    this.rangeSelect = true;
    this.keymap = null;
    this.wrap = false;
    this.typeahead = true;
    this.typeaheadDelay = 500;
    this.activateOn = 'dblclick';
    this.hoverActivates = this.showSummary = false;
    this.summaryTemplate = this.groupTemplate = null;
    this.groupField = this.highlight = '';
    this.itemTemplate = this.previewTemplate = null;
    this.matchStyle = 'mark';
    this.readOnly = this.disabled = this.loading = false;
    this.disabledReason = this.error = this.emptyContent = '';
    this.density = 'comfortable';
    this.size = 'md';
    this.indicator = 'check';
    this.searchable = false;
    this.placeholder = this.query = '';
    this.filterMode = 'contains';
    this.searchFields = null;
    this.filter = this.rank = null;
    this.loadItems = null;
    this.debounce = 150;
    this.sortBy = '';
    this.sortDirection = 'asc';
    this.comparer = null;
    this.showCount = false;
    this.noResults = '';
    this.facets = this.pinned = null;
    this.recent = false;
    this.recentLimit = 3;
    this.searchGroups = this.caseSensitive = this.searchHistory = false;
    this.ignoreAccents = true;
    this.historyLimit = 5;
    this.findMode = this.reorderable = this.dragHandle = false;
    this.dragGroup = this.transferTo = '';
    this.dropRule = null;
    this.copyOnDrop = this.editable = this.editOnDoubleClick = false;
    this.expandedKeys = null;
    this.cascade = false;
    this.pageSize = 0;
    this.totalCount = null;
    this.loadMore = null;
    this.clipboard = false;
    this.pasteFormat = 'text';
    this.actions = null;
    this.height = '';
    this.visibleRows = null;
    this.scrollToSelected = this.virtual = false;
    this.itemHeight = 36;
    this.buffer = 5;
    this.name = this.label = this.hint = '';
    this.required = this.invalid = this.controlled = false;
    this.validate = null;
    this.mobile = 'list';
    this.mode = 'select';
    this.preset = '';
    this.avatarField = 'avatar';
    this.colorField = 'color';
    this.creatable = false;
    this.timeZone = this.locale = this.calendar = '';
    this.messages = this.numberFormat = this.dateFormat = null;
    this.numberingSystem = this.currency = this.unit = '';
    this.unitSystem = 'metric';
    this.abbreviate = this.pseudoLocale = false;
    this.bidi = 'auto';
    this.writingMode = 'horizontal-tb';
    this.lineHeight = null;
    this.announce = true;
    this.announceLevel = 'normal';
    this.textAlternative = 'sr-only';
    this.changeSummary = this.showKeymap = false;
    this.keyboardAlternatives = this.showOnFocus = false;
    this.forcedColors = 'auto';
    this.motion = 'auto';
    this.touchTargets = 'auto';
    this.theme = 'auto';
    this.brand = this.nonce = '';
    this.palette = '';
    this.fontScale = null;
    this.adapter = null;
    this.renderBudget = 16;
    this.lazyParts = false;
    this.loadFeature = null;
    this.resizeMode = 'auto';
    this.minSize = 220;
    this.testid = null;
    this.clock = null;
  }

  static setMessages(
    locale: string,
    messages: Record<string, string>,
  ): Record<string, string[]> {
    return catalog.register(locale, messages);
  }

  static createTheme(brand: BrandInput): BrandTheme {
    const theme = createTheme(brand);
    theme.tokens['--war-list-box-accent'] =
      theme.tokens['--war-color-primary'] ?? '';
    return theme;
  }

  static exportTokens(
    theme: 'light' | 'dark' | 'high-contrast' = 'light',
  ): string {
    const own = [
      'width',
      'height',
      'row-height',
      'accent',
      'selected-bg',
      'radius',
      'font-scale',
      'line-height',
    ]
      .map((name) => `  /* --war-list-box-${name} */`)
      .join('\n');
    return `${exportTokens(theme, ':root', { components: false })}\n:root {\n${own}\n}\n`;
  }

  /** Registers the element again under another tag, for micro-frontends. */
  static registerAs(prefix: string, registry?: CustomElementRegistry): string {
    return defineWarElement('list-box', class extends WarListBox {}, {
      prefix,
      registry,
    });
  }

  static readonly referenceStates: readonly Record<string, string>[] = [
    {},
    { value: 'b' },
    { disabled: '' },
    { readonly: '' },
    { invalid: '' },
    { loading: '' },
  ];

  static getSharedObserverStats(): { observers: number; targets: number } {
    return { observers: sizeObserver ? 1 : 0, targets: sizeTargets.size };
  }

  private get source(): readonly WarListBoxInput[] { return source(getListBoxHost(this)); }

  /** Every item, flattened, in source order. */
  get entries(): WarListBoxEntry[] { return entries(getListBoxHost(this)); }

  private entry(value: string | null): WarListBoxEntry | undefined { return entry(getListBoxHost(this), value); }

  get selectedItems(): WarListBoxItem[] { return selectedItems(getListBoxHost(this)); }

  private get matching(): WarListBoxMatchOptions { return matching(getListBoxHost(this)); }

  private score(entry: WarListBoxEntry, query: string): number { return score(getListBoxHost(this), entry, query); }

  private groupOf(entry: WarListBoxEntry): string { return groupOf(getListBoxHost(this), entry); }

  /** Entries that pass search, facets, nesting and paging, in display order. */
  get shown(): WarListBoxEntry[] { return shown(getListBoxHost(this)); }

  private enabled(entry: WarListBoxEntry | undefined): boolean { return enabled(getListBoxHost(this), entry); }

  private get locked(): boolean { return locked(getListBoxHost(this)); }

  private get navigable(): WarListBoxEntry[] { return navigable(getListBoxHost(this)); }

  private get language(): string { return language(getListBoxHost(this)); }

  private text(key: string, values: MessageValues = {}): string { return text(getListBoxHost(this), key, values); }

  /** Formats numbers, `Date`s and `{ date }` values with the list's locale. */
  format(value: unknown): string { return format(getListBoxHost(this), value); }

  private digits(count: number): string { return digits(getListBoxHost(this), count); }

  /** The list and its selection as text. */
  describe(): string { return describe(getListBoxHost(this)); }

  /** What changed in the selection since `markPristine()`. */
  describeChanges(): string { return describeChanges(getListBoxHost(this)); }

  get dirty(): boolean { return dirty(getListBoxHost(this)); }

  markPristine(): void { markPristine(getListBoxHost(this)); }

  get errors(): string[] { return errors(getListBoxHost(this)); }

  checkValidity(): boolean { return checkValidity(getListBoxHost(this)); }

  private now(): number { return now(getListBoxHost(this)); }

  private send(name: string, detail: unknown, cancelable = false): boolean { return send(getListBoxHost(this), name, detail, cancelable); }

  private fail(error: unknown): void { fail(getListBoxHost(this), error); }

  /** Clears an error state and loads again. */
  retry(): void { retry(getListBoxHost(this)); }

  private speak(message: string, level: 'minimal' | 'normal' | 'verbose' = 'normal',): void { speak(getListBoxHost(this), message, level); }

  private later(key: string, run: () => void, ms: number): void { later(getListBoxHost(this), key, run, ms); }

  private apply(next: string[], source: WarListBoxSource): boolean { return apply(getListBoxHost(this), next, source); }

  private descendants(value: string): string[] { return descendants(getListBoxHost(this), value); }

  private toggle(value: string, source: WarListBoxSource): void { toggle(getListBoxHost(this), value, source); }

  private selectRange(to: string, source: WarListBoxSource): void { selectRange(getListBoxHost(this), to, source); }

  select(value: string): void { select(getListBoxHost(this), value); }

  deselect(value: string): void { deselect(getListBoxHost(this), value); }

  selectAll(source: WarListBoxSource = 'api'): void { selectAll(getListBoxHost(this), source); }

  clear(): void { clear(getListBoxHost(this)); }

  invert(): void { invert(getListBoxHost(this)); }

  /** Index of the active option among the shown ones. */
  get activeIndex(): number { return activeIndex(getListBoxHost(this)); }

  set activeIndex(index: number) { setActiveIndex(getListBoxHost(this), index); }

  private setActive(value: string, scroll = true): void { setActive(getListBoxHost(this), value, scroll); }

  private scrollTo_(value: string): void { scrollTo_(getListBoxHost(this), value); }

  /** Scrolls an option into view and makes it active. */
  scrollToValue(value: string): void { scrollToValue(getListBoxHost(this), value); }

  override focus(options?: FocusOptions): void { focus(getListBoxHost(this), options); }

  private activate(value: string, source: WarListBoxSource): void { activate(getListBoxHost(this), value, source); }

  expand(value: string, open?: boolean): void { expand(getListBoxHost(this), value, open); }

  toggleGroup(name: string): void { toggleGroup(getListBoxHost(this), name); }

  private snapshot(): void { snapshot(getListBoxHost(this)); }

  private setItems(items: readonly WarListBoxInput[], reason: string): void { setItems(getListBoxHost(this), items, reason); }

  private valueOf(item: WarListBoxInput): string { return valueOf(getListBoxHost(this), item); }

  add(item: WarListBoxInput): void { add(getListBoxHost(this), item); }

  removeItem(value: string): void { removeItem(getListBoxHost(this), value); }

  /** Renames an option in place. */
  rename(value: string, text: string): void { rename(getListBoxHost(this), value, text); }

  private move(to: 'up' | 'down' | 'top' | 'bottom', value?: string): void { move(getListBoxHost(this), to, value); }

  moveUp(value?: string): void { moveUp(getListBoxHost(this), value); }

  moveDown(value?: string): void { moveDown(getListBoxHost(this), value); }

  moveToTop(value?: string): void { moveToTop(getListBoxHost(this), value); }

  moveToBottom(value?: string): void { moveToBottom(getListBoxHost(this), value); }

  private dropInto(
    from: WarListBox,
    values: readonly string[],
    before: string | null,
  ): void {
    if (this.locked) return;
    const moving = from.items.filter((i) => values.includes(from.valueOf(i)));
    const allowed = moving.filter(
      (i) =>
        !this.dropRule ||
        this.dropRule(typeof i === 'string' ? { text: i } : i),
    );
    if (!allowed.length) {
      this.speak(this.text('listBoxDropRefused'), 'minimal');
      this.send('invalid', { errors: [this.text('listBoxDropRefused')] });
      return;
    }
    const ids = new Set(allowed.map((i) => from.valueOf(i)));
    const rest = this.items.filter((i) => !ids.has(this.valueOf(i)));
    let at = rest.findIndex((i) => this.valueOf(i) === before);
    if (at < 0) at = rest.length;
    const next = [...rest.slice(0, at), ...allowed, ...rest.slice(at)];
    if (from === this) {
      this.setItems(next, 'reorder');
      this.send('reorder', { order: next.map((i) => this.valueOf(i)) });
      return;
    }
    this.setItems(next, 'transfer');
    const copy = from.copyOnDrop;
    if (!copy) {
      from.setItems(
        from.items.filter((i) => !ids.has(from.valueOf(i))),
        'transfer',
      );
      from.value = from.value.filter((v) => !ids.has(v));
    }
    this.send('transfer', { values: [...ids], copy });
  }

  /** Moves the selected options to another list (an element or an id). */
  transfer(target?: WarListBox | string, all = false): void {
    const id = target ?? this.transferTo;
    const other =
      typeof id === 'string'
        ? (this.getRootNode() as Document).querySelector<WarListBox>(
            `#${CSS.escape(id)}`,
          )
        : id;
    if (!other) return;
    const values = all
      ? this.entries.filter((e) => this.enabled(e)).map((e) => e.value)
      : this.value;
    other.dropInto(this, values, null);
  }

  undo(): boolean { return undo(getListBoxHost(this)); }

  redo(): boolean { return redo(getListBoxHost(this)); }

  /** Appends the next page from `loadMore`, or reveals the next local page. */
  async more(): Promise<void> { return more(getListBoxHost(this)); }

  /** Copies the selected options as text lines. */
  copySelection(): string {
    clipboard = this.selectedItems
      .map((i) =>
        this.pasteFormat === 'value'
          ? String(i.value ?? '')
          : readText(i, this.textField) || String(i.value ?? ''),
      )
      .join('\n');
    void this.ownerDocument.defaultView?.navigator.clipboard
      ?.writeText(clipboard)
      .catch(() => undefined);
    return clipboard;
  }

  /** Selects the options named in pasted text. */
  pasteSelection(text: string = clipboard): number {
    const wanted = text
      .split(/[\n,;\t]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const found = this.entries
      .filter((e) =>
        wanted.includes(this.pasteFormat === 'value' ? e.value : e.text),
      )
      .map((e) => e.value);
    this.apply(this.multiple ? found : found.slice(0, 1), 'paste');
    return found.length;
  }

  private patch(value: string, changes: WarListBoxItem): void { patch(getListBoxHost(this), value, changes); }

  /** Settings and checklist rows: flips `checked`. */
  toggleChecked(value: string): void { toggleChecked(getListBoxHost(this), value); }

  /** Share of checked rows, 0 to 1. */
  get progress(): number { return progress(getListBoxHost(this)); }

  markRead(value?: string): void { markRead(getListBoxHost(this), value); }

  private create(): void { create(getListBoxHost(this)); }

  /** Sets the query; with `loadItems` the results come from the service. */
  async search(query: string): Promise<void> { return search(getListBoxHost(this), query); }

  /** Options whose text matches the query. */
  get matchedValues(): string[] { return matchedValues(getListBoxHost(this)); }

  private showMatch(): void { showMatch(getListBoxHost(this)); }

  /** Jumps to the next match in find mode (negative goes back). */
  nextMatch(step = 1): void { nextMatch(getListBoxHost(this), step); }

  toggleFacet(field: string, value: string): void { toggleFacet(getListBoxHost(this), field, value); }

  getState(): WarListBoxState { return getState(getListBoxHost(this)); }

  setState(state: Partial<WarListBoxState>): void { setState(getListBoxHost(this), state); }

  /** The items through `adapter.fromModel`, or the plain array. */
  get model(): unknown { return model(getListBoxHost(this)); }

  set model(source: unknown) { setModel(getListBoxHost(this), source); }

  diagnostics(): { renders: number; lastRenderMs: number; items: number; nodes: number; timers: number; } { return diagnostics(getListBoxHost(this)); }

  formResetCallback(): void { formResetCallback(getListBoxHost(this)); }

  formDisabledCallback(disabled: boolean): void { formDisabledCallback(getListBoxHost(this), disabled); }

  formStateRestoreCallback(state: string): void { formStateRestoreCallback(getListBoxHost(this), state); }

  get form(): HTMLFormElement | null { return form(getListBoxHost(this)); }

  private readOptions(): void { readOptions(getListBoxHost(this)); }

  override connectedCallback(): void {
    super.connectedCallback();
    this.readOptions();
    const view = this.ownerDocument.defaultView;
    if (view?.ResizeObserver) {
      sizeObserver ??= new view.ResizeObserver((entries) => {
        for (const entry of entries) sizeTargets.get(entry.target)?.();
      });
      sizeTargets.set(this, () => {
        const width = this.getBoundingClientRect().width;
        const narrow =
          this.resizeMode === 'auto' && width > 0 && width < this.minSize;
        if (narrow !== this.narrow) {
          this.narrow = narrow;
          requestAnimationFrame(() => this.requestUpdate());
        }
      });
      sizeObserver.observe(this);
      this.disposables.add(() => {
        sizeObserver?.unobserve(this);
        sizeTargets.delete(this);
        if (!sizeTargets.size) {
          sizeObserver?.disconnect();
          sizeObserver = undefined;
        }
      });
    }
    if (this.lazyParts && view?.IntersectionObserver) {
      this.visible = false;
      const observer = new view.IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          this.visible = true;
          observer.disconnect();
          this.requestUpdate();
        }
      });
      observer.observe(this);
      this.disposables.add(() => observer.disconnect());
    }
    this.disposables.add(() => {
      for (const timer of this.timers.values()) clearTimeout(timer);
      this.timers.clear();
      this.request += 1;
    });
  }

  /** Releases timers, observers and history, and removes the element. */
  destroy(): void { destroy(getListBoxHost(this)); }

  protected override willUpdate(changed: PropertyValues<this>): void { willUpdate(getListBoxHost(this), changed); }

  protected override firstUpdated(): void { firstUpdated(getListBoxHost(this)); }

  protected override updated(changed: PropertyValues<this>): void { updated(getListBoxHost(this), changed); }

  private get showInvalid(): boolean { return showInvalid(getListBoxHost(this)); }

  private onFocus(): void { onFocus(getListBoxHost(this)); }

  private loadLazy(): void { loadLazy(getListBoxHost(this)); }

  private typeTo(char: string): void { typeTo(getListBoxHost(this), char); }

  private onKeyDown(event: KeyboardEvent): void {
    const list = this.navigable;
    const index = list.findIndex((e) => e.value === this.activeValue);
    const current = list[index];
    const page = this.visibleRows ?? 8;
    const go = (next: number) => {
      const size = list.length;
      const at = this.wrap
        ? (next + size) % size
        : Math.max(0, Math.min(size - 1, next));
      const entry = list[at];
      if (!entry) return;
      this.setActive(entry.value);
      if (event.shiftKey && this.multiple && this.rangeSelect)
        this.selectRange(entry.value, 'keyboard');
    };
    const mapped = this.keymap?.[event.key];
    const mod = event.ctrlKey || event.metaKey;
    let action = mapped ?? '';
    if (!action) {
      if (event.altKey && this.reorderable && event.key === 'ArrowUp')
        action = 'move-up';
      else if (event.altKey && this.reorderable && event.key === 'ArrowDown')
        action = 'move-down';
      else if (event.key === 'ArrowDown') action = 'next';
      else if (event.key === 'ArrowUp') action = 'previous';
      else if (event.key === 'Home') action = 'first';
      else if (event.key === 'End') action = 'last';
      else if (event.key === 'PageDown') action = 'page-down';
      else if (event.key === 'PageUp') action = 'page-up';
      else if (event.key === ' ') action = 'toggle';
      else if (event.key === 'Enter') action = 'activate';
      else if (event.key === 'ArrowRight') action = 'open';
      else if (event.key === 'ArrowLeft') action = 'close';
      else if (event.key === 'Escape') action = 'dismiss';
      else if (event.key === 'Delete' && this.editable) action = 'remove';
      else if (event.key === 'F2' && this.editOnDoubleClick) action = 'edit';
      else if (mod && event.key.toLowerCase() === 'a') action = 'select-all';
      else if (mod && event.key.toLowerCase() === 'c' && this.clipboard)
        action = 'copy';
      else if (mod && event.key.toLowerCase() === 'z') action = 'undo';
      else if (
        (event.key === 'ContextMenu' ||
          (event.shiftKey && event.key === 'F10')) &&
        this.actions
      )
        action = 'menu';
    }
    if (!action) {
      if (this.typeahead && event.key.length === 1 && !mod && !event.altKey) {
        event.preventDefault();
        this.typeTo(event.key);
      }
      return;
    }
    event.preventDefault();
    this.send('keymap', { key: event.key, action });
    if (action === 'next') go(index + 1);
    else if (action === 'previous') go(index - 1);
    else if (action === 'first') go(0);
    else if (action === 'last') go(list.length - 1);
    else if (action === 'page-down')
      go(Math.min(list.length - 1, index + page));
    else if (action === 'page-up') go(Math.max(0, index - page));
    else if (action === 'move-up') this.moveUp(current?.value);
    else if (action === 'move-down') this.moveDown(current?.value);
    else if (action === 'dismiss') {
      this.dismissedTooltip = true;
      this.menuOpen = false;
      this.requestUpdate();
    } else if (action === 'select-all') this.selectAll('keyboard');
    else if (action === 'copy') this.copySelection();
    else if (action === 'undo') this.undo();
    else if (action === 'menu') {
      this.menuOpen = true;
      this.requestUpdate();
    } else if (!current) return;
    else if (action === 'toggle') this.choose(current, 'keyboard');
    else if (action === 'activate') {
      if (this.mode === 'select') this.choose(current, 'keyboard');
      if (this.mode === 'navigate')
        this.renderRoot
          .querySelector<HTMLElement>(
            `a[data-value="${CSS.escape(current.value)}"]`,
          )
          ?.click();
      this.activate(current.value, 'keyboard');
    } else if (action === 'open' && current.childValues.length)
      this.expand(current.value, true);
    else if (action === 'close')
      if (this.expandedKeys?.includes(current.value))
        this.expand(current.value, false);
      else {
        if (current.parent !== null) this.setActive(current.parent);
      }
    else if (action === 'remove') this.removeItem(current.value);
    else if (action === 'edit') this.edit(current.value);
  }

  private choose(entry: WarListBoxEntry, source: WarListBoxSource): void { choose(getListBoxHost(this), entry, source); }

  private onClick(event: MouseEvent, entry: WarListBoxEntry): void { onClick(getListBoxHost(this), event, entry); }

  private edit(value: string): void { edit(getListBoxHost(this), value); }

  private endEdit(text: string | null): void { endEdit(getListBoxHost(this), text); }

  private onScroll(event: Event): void { onScroll(getListBoxHost(this), event); }

  private onDragStart(event: DragEvent, value: string): void {
    const values = this.value.includes(value) ? this.value : [value];
    event.dataTransfer?.setData(
      'application/x-war-list-box',
      JSON.stringify({ id: this.uid, group: this.dragGroup, values }),
    );
    WarListBox.dragSource = this;
  }

  private static dragSource: WarListBox | null = null;

  private onDrop(event: DragEvent, before: string | null): void {
    const raw = event.dataTransfer?.getData('application/x-war-list-box');
    const from = WarListBox.dragSource;
    if (!raw || !from) return;
    event.preventDefault();
    event.stopPropagation();
    const data = JSON.parse(raw) as { group: string; values: string[] };
    if (from !== this && (!this.dragGroup || data.group !== this.dragGroup))
      return;
    this.dropInto(from, data.values, before);
    WarListBox.dragSource = null;
  }

  private renderText(entry: WarListBoxEntry) { return renderText(getListBoxHost(this), entry); }

  private renderBody(entry: WarListBoxEntry, selected: boolean) { return renderBody(getListBoxHost(this), entry, selected); }

  private renderOption(entry: WarListBoxEntry, position: number, total: number, colors: readonly string[],): TemplateResult { return renderOption(getListBoxHost(this), entry, position, total, colors); }

  private renderList(): TemplateResult {
    const shown = this.shown;
    const options = shown.filter((e) => !e.separator);
    const total = this.totalCount ?? options.length;
    const colors = this.palette ? colorScale(this.palette, 5) : [];
    const positions = new Map(options.map((e, i) => [e.value, i + 1]));
    const height = this.visibleRows
      ? `--war-list-box-height:calc(${this.visibleRows} * var(--_row) + 0.6rem)`
      : this.height
        ? `--war-list-box-height:${this.height}`
        : '';
    let body: unknown;
    const row = (entry: WarListBoxEntry) =>
      this.renderOption(entry, positions.get(entry.value) ?? 0, total, colors);
    if (this.virtual) {
      const view =
        this.renderRoot?.querySelector<HTMLElement>('.list')?.clientHeight ||
        288;
      const start = Math.max(
        0,
        Math.floor(this.scrollTopValue / this.itemHeight) - this.buffer,
      );
      const end = Math.min(
        shown.length,
        start + Math.ceil(view / this.itemHeight) + this.buffer * 2,
      );
      body = html`<li
          role="presentation"
          style=${`block-size:${start * this.itemHeight}px`}
        ></li>
        ${repeat(shown.slice(start, end), (e) => e.value, row)}
        <li
          role="presentation"
          style=${`block-size:${(shown.length - end) * this.itemHeight}px`}
        ></li>`;
    } else if (this.groupField || this.pinned?.length || this.recent) {
      const groups = new Map<string, WarListBoxEntry[]>();
      for (const entry of shown) {
        const name = this.groupOf(entry);
        groups.set(name, [...(groups.get(name) ?? []), entry]);
      }
      body = repeat(
        [...groups],
        ([name]) => name,
        ([name, entries], index) =>
          html`<li role="presentation">
            ${
              name
                ? html`<div
                    class="group"
                    part="group"
                    id=${`${this.uid}-g${index}`}
                    aria-hidden="true"
                    @click=${() => this.toggleGroup(name)}
                  >
                    ${this.collapsed.has(name) ? '▸' : '▾'}
                    ${
                      this.groupTemplate
                        ? this.groupTemplate(name, entries.length)
                        : name
                    }
                  </div>`
                : nothing
            }
            <ul
              role="group"
              aria-label=${name || nothing}
              style="list-style:none;margin:0;padding:0"
            >
              ${
                this.collapsed.has(name)
                  ? nothing
                  : repeat(entries, (e) => e.value, row)
              }
            </ul>
          </li>`,
      );
    } else body = repeat(shown, (e) => e.value, row);
    const active = this.entry(this.activeValue);
    const role =
      this.mode === 'menu'
        ? 'menu'
        : this.mode === 'navigate'
          ? nothing
          : 'listbox';
    return html`<ul
      class=${this.virtual ? 'list virtual' : 'list'}
      part="list"
      role=${role}
      tabindex=${this.disabled || this.disabledByForm ? -1 : 0}
      style=${`${height};--item-height:${this.itemHeight}px`}
      aria-labelledby=${this.getAttribute('aria-label') ? nothing : 'label'}
      aria-label=${this.getAttribute('aria-label') ?? nothing}
      aria-describedby="description"
      aria-multiselectable=${
        this.mode === 'select' && this.multiple ? 'true' : nothing
      }
      aria-readonly=${this.readOnly ? 'true' : nothing}
      aria-disabled=${this.disabled ? 'true' : nothing}
      aria-required=${this.required ? 'true' : nothing}
      aria-invalid=${this.showInvalid ? 'true' : nothing}
      aria-busy=${String(this.busy)}
      aria-activedescendant=${
        active ? `${this.uid}-${CSS.escape(active.value)}` : nothing
      }
      @focus=${() => this.onFocus()}
      @keydown=${(e: KeyboardEvent) => this.onKeyDown(e)}
      @scroll=${(e: Event) => this.onScroll(e)}
      @paste=${(e: ClipboardEvent) => {
        if (!this.clipboard) return;
        e.preventDefault();
        this.pasteSelection(e.clipboardData?.getData('text') ?? '');
      }}
      @dragover=${(e: DragEvent) => {
        if (this.dragGroup || this.reorderable) e.preventDefault();
      }}
      @drop=${(e: DragEvent) => this.onDrop(e, null)}
    >
      ${body}
    </ul>`;
  }

  private button(label: string, run: () => unknown, pressed?: boolean,): TemplateResult { return button(getListBoxHost(this), label, run, pressed); }

  private renderTools(): TemplateResult { return renderTools(getListBoxHost(this)); }

  private renderFooter(): TemplateResult { return renderFooter(getListBoxHost(this)); }

  override render(): TemplateResult { return render(getListBoxHost(this)); }
}

defineWarElement('list-box', WarListBox);
