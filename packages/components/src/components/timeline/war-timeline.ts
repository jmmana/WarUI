import type { PropertyValues } from 'lit';
import { watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { WarTimelineAction, WarTimelineEvent, WarTimelineIssue, WarTimelineItem, WarTimelineLink } from './timeline-core.js';
import type { WarTimelineMessages } from './timeline-messages.js';
import { timelineStyles } from './timeline-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { WarTimelineOrientation, WarTimelineCommand, WarTimelineType, WarTimelineGroup, WarTimelineBand, WarTimelinePreset, WarTimelineReminder, WarTimelineAdapter, WarTimelineChangeDetail, WarTimelineSelectDetail } from './timeline-types.js';
import { defaultTrue } from './timeline-constants.js';

import { getTimelineHost } from './timeline-host.js';
import { issues, items, eventLog, destroy, time, list, rebuild, visible, indexOf, retry, importFile, exportData, exportImage, loadMore, remind } from './timeline-data.js';
import { canUndo, canRedo, commit, apply, record, addEvent, updateEvent, removeEvent, move, resize, applyChanges, undo, redo } from './timeline-editing.js';
import { getState, diagnostics, getStats, selectedIds, select, focus, eventNode, scroller, scrollToEvent, scrollToDate, goToToday, next, previous, zoomTo, fit, showDays, getViewState, setViewState, exportTokens } from './timeline-navigation.js';
import { describe, describeChanges, announce, resolvedLocale, text, setMessages, tag, number, plural, formatDate, when, amount, iso } from './timeline-locale.js';
import { extent, pxPerDay, scaled, snapMs, onKey, open, time_, onPointerDown, onPointerMove, onPointerUp, onScroll, contextActions } from './timeline-interaction.js';
import { willUpdate, updated, applyStyles } from './timeline-lifecycle.js';
import { drawLinks, card, typeIndex, flags, actions } from './timeline-render-card.js';
import { row, evenList, scaledList, axisRow, canvas, details } from './timeline-render-layout.js';
import { render } from './timeline-render.js';

export type { WarTimelineOrientation, WarTimelineCommand, WarTimelineType, WarTimelineGroup, WarTimelineBand, WarTimelinePreset, WarTimelineReminder, WarTimelineAdapter, WarTimelineChangeDetail, WarTimelineSelectDetail } from './timeline-types.js';

let ids = 0;

/**
 * Event timeline with even or time-proportional layouts, grouping, navigation,
 * editing, analysis, export and localisation.
 * @tag war-timeline
 *
 * @slot empty - Empty state content.
 * @slot loading - Loading state content.
 * @slot tooltip - Extra content in the detail box.
 * @csspart base - Outer box.
 * @csspart scroller - Scrolling area.
 * @csspart item - One event row.
 * @csspart event - Event card.
 * @csspart marker - Rail marker.
 * @csspart connector - Rail line.
 * @csspart opposite - Content across from the card.
 * @csspart title - Event title.
 * @csspart time - Event time.
 * @csspart axis - Time axis.
 * @csspart tick - Axis tick.
 * @csspart band - Era band.
 * @csspart now - Now line.
 * @csspart overview - Minimap.
 * @csspart toolbar - Toolbar.
 * @csspart panel - Detail panel.
 *
 * @fires {CustomEvent<WarTimelineSelectDetail>} war-select - An event was selected.
 * @fires {CustomEvent<string>} war-value-change - The selected id changed; the detail is the id.
 * @fires {CustomEvent<WarTimelineChangeDetail>} war-change - Events were added, edited, moved or removed.
 * @fires {CustomEvent<{id: string}>} war-open - Details were opened.
 * @fires {CustomEvent<{id: string, action: string}>} war-action - An event action ran.
 * @fires {CustomEvent<{id: string}>} war-comment - A comment was added.
 * @fires {CustomEvent<{start: string, end: string}>} war-range-select - A time range was dragged.
 * @fires {CustomEvent<{zoom: number}>} war-zoom-change - Zoom changed.
 * @fires {CustomEvent<{count: number}>} war-load-window - More events arrived.
 * @fires {CustomEvent<{id: string, title: string}>} war-reminder - A reminder is due.
 * @fires {CustomEvent<{type: string}>} war-interaction - Any interaction, for your own analytics.
 * @fires {CustomEvent<{message: string}>} war-error - The data could not be read.
 * @fires {CustomEvent<null>} war-retry - Retry was requested.
 * @fires {CustomEvent<{locale: string}>} war-locale-change - Locale or direction changed.
 * @fires {CustomEvent<{ms: number}>} war-over-budget - A render exceeded `renderBudget`.
 */
export class WarTimeline extends WarElement {
  /** Loaded when `overview` or `data-table` is set; `timeline/full` loads all. */
  static override features = defineFeatures({
    overview: {
      props: { overview: false },
      load: () => import('./features/overview.js'),
    },
    table: {
      props: { dataTable: false },
      load: () => import('./features/table.js'),
    },
  });

  static override styles = [WarElement.styles, timelineStyles];

  static override properties = {
    events: { type: Array },
    dateField: { type: String, attribute: 'date-field' },
    titleField: { type: String, attribute: 'title-field' },
    types: { type: Array },
    typeStyles: { type: Object, attribute: 'type-styles' },
    showTypes: { type: Boolean, attribute: 'show-types' },
    groups: { type: Array },
    groupBy: { type: String, attribute: 'group-by' },
    dateFormat: { type: Object, attribute: 'date-format' },
    timeZone: { type: String, attribute: 'time-zone' },
    loading: { type: Boolean, reflect: true },
    error: { type: String },
    sortBy: { type: String, attribute: 'sort-by' },
    orientation: { type: String, reflect: true },
    reverse: { type: Boolean },
    align: { type: String, reflect: true },
    spacing: { type: String, reflect: true },
    axis: { converter: defaultTrue },
    tickFormat: { attribute: false },
    marker: { type: String },
    connector: { type: String, reflect: true },
    variant: { type: String },
    responsive: { converter: defaultTrue },
    breakpoint: { type: Number },
    groupHeadings: { type: String, attribute: 'group-headings' },
    showNow: { type: Boolean, attribute: 'show-now' },
    relative: { type: Boolean },
    now: { type: String },
    clock: { attribute: false },
    collapsible: { type: Boolean },
    renderOpposite: { attribute: false },
    template: { attribute: false },
    height: { type: String },
    pan: { type: Boolean },
    zoom: { type: Number },
    minZoom: { type: Number, attribute: 'min-zoom' },
    maxZoom: { type: Number, attribute: 'max-zoom' },
    dayWidth: { type: Number, attribute: 'day-width' },
    minEventSize: { type: Number, attribute: 'min-event-size' },
    overview: { type: Boolean },
    presets: { type: Array },
    toolbar: { type: Boolean },
    rangeSelect: { type: Boolean, attribute: 'range-select' },
    range: { type: Object },
    keymap: { type: Object },
    loadWindow: { attribute: false },
    animation: { type: Boolean },
    motion: { type: String, reflect: true },
    value: { type: String },
    selection: { type: Array },
    selectable: { converter: defaultTrue },
    multiSelect: { type: Boolean, attribute: 'multi-select' },
    tooltip: { type: Boolean },
    detail: { type: String },
    detailsPanel: { type: Boolean, attribute: 'details-panel' },
    draggable: { type: Boolean },
    snap: { type: String },
    resizable: { type: Boolean },
    minDuration: { type: Number, attribute: 'min-duration' },
    creatable: { type: Boolean },
    editable: { type: Boolean },
    deletable: { type: Boolean },
    historyLimit: { type: Number, attribute: 'history-limit' },
    contextMenu: { type: Boolean, attribute: 'context-menu' },
    menuActions: { type: Array, attribute: 'menu-actions' },
    commentable: { type: Boolean },
    author: { type: String },
    links: { type: Array },
    criticalPath: { type: Boolean, attribute: 'critical-path' },
    conflicts: { type: Boolean },
    filter: { attribute: false },
    highlight: { attribute: false },
    search: { type: String },
    cluster: { type: Number },
    showStats: { type: Boolean, attribute: 'show-stats' },
    compare: { type: Array },
    compareLabel: { type: String, attribute: 'compare-label' },
    bands: { type: Array },
    pattern: { type: String, reflect: true },
    dataTable: { type: Boolean, attribute: 'data-table' },
    textAlternative: { type: Boolean, attribute: 'text-alternative' },
    printPreview: { type: Boolean, attribute: 'print-preview', reflect: true },
    embedded: { type: Boolean, reflect: true },
    reminders: { type: Array },
    adapter: { attribute: false },
    label: { type: String },
    announceChanges: { type: Boolean, attribute: 'announce-changes' },
    announceLevel: { type: String, attribute: 'announce-level' },
    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets' },
    size: { type: String, reflect: true },
    density: { type: String },
    theme: { type: String, reflect: true },
    brand: { type: String },
    palette: { type: Array },
    colorScale: { attribute: false },
    locale: { type: String },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    calendar: { type: String },
    currency: { type: String },
    unit: { type: String },
    messages: { type: Object },
    isolate: { converter: defaultTrue },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    maxItems: { type: Number, attribute: 'max-items' },
    sampling: { type: String },
    windowing: { type: Boolean },
    itemSize: { type: Number, attribute: 'item-size' },
    renderBudget: { type: Number, attribute: 'render-budget' },
    announcement: { state: true },
    active: { state: true },
    opened: { state: true },
    hovered: { state: true },
    editing: { state: true },
    menu: { state: true },
    preview: { state: true },
    offset: { state: true },
    failure: { state: true },
  };

  declare events: WarTimelineEvent[] | undefined;

  declare dateField: string;

  declare titleField: string;

  declare types: string[] | undefined;

  declare typeStyles: Record<string, WarTimelineType> | undefined;

  declare showTypes: boolean;

  declare groups: WarTimelineGroup[] | undefined;

  declare groupBy: string;

  declare dateFormat: 'iso' | 'dmy' | Intl.DateTimeFormatOptions;

  declare timeZone: string;

  declare loading: boolean;

  declare error: string;

  declare sortBy: 'date' | 'title' | 'type';

  declare orientation: WarTimelineOrientation;

  declare reverse: boolean;

  declare align: 'start' | 'end' | 'alternate';

  declare spacing: 'even' | 'proportional';

  declare axis: boolean;

  declare tickFormat: ((time: number) => string) | undefined;

  declare marker: 'dot' | 'square' | 'diamond' | 'ring';

  declare connector: 'solid' | 'dashed' | 'none';

  declare variant: 'cards' | 'compact' | 'minimal';

  declare responsive: boolean;

  declare breakpoint: number;

  declare groupHeadings: 'month' | 'year' | '';

  declare showNow: boolean;

  declare relative: boolean;

  declare now: string | number | undefined;

  declare clock: (() => Date) | undefined;

  declare collapsible: boolean;

  declare renderOpposite: ((event: WarTimelineEvent) => unknown) | undefined;

  declare template:
    ((event: WarTimelineEvent, item: WarTimelineItem) => unknown) | undefined;

  declare height: string | number | undefined;

  declare pan: boolean;

  declare zoom: number;

  declare minZoom: number;

  declare maxZoom: number;

  declare dayWidth: number;

  declare minEventSize: number;

  declare overview: boolean;

  declare presets: WarTimelinePreset[] | undefined;

  declare toolbar: boolean;

  declare rangeSelect: boolean;

  declare range: { start: string; end: string } | undefined;

  declare keymap: Record<string, WarTimelineCommand> | undefined;

  declare loadWindow:
    ((window: { after: string }) => Promise<WarTimelineEvent[]>) | undefined;

  declare animation: boolean;

  declare motion: 'auto' | 'reduce' | 'full';

  declare value: string;

  declare selection: string[] | undefined;

  declare selectable: boolean;

  declare multiSelect: boolean;

  declare tooltip: boolean;

  declare detail: 'none' | 'tooltip' | 'popover';

  declare detailsPanel: boolean;

  declare draggable: boolean;

  declare snap: 'hour' | 'day' | 'week';

  declare resizable: boolean;

  declare minDuration: number;

  declare creatable: boolean;

  declare editable: boolean;

  declare deletable: boolean;

  declare historyLimit: number;

  declare contextMenu: boolean;

  declare menuActions: WarTimelineAction[] | undefined;

  declare commentable: boolean;

  declare author: string;

  declare links: WarTimelineLink[] | undefined;

  declare criticalPath: boolean;

  declare conflicts: boolean;

  declare filter: ((event: WarTimelineEvent) => boolean) | undefined;

  declare highlight: ((event: WarTimelineEvent) => boolean) | undefined;

  declare search: string;

  declare cluster: number;

  declare showStats: boolean;

  declare compare: WarTimelineEvent[] | undefined;

  declare compareLabel: string;

  declare bands: WarTimelineBand[] | undefined;

  declare pattern: 'timeline' | 'feed';

  declare dataTable: boolean;

  declare textAlternative: boolean;

  declare printPreview: boolean;

  declare embedded: boolean;

  declare reminders: WarTimelineReminder[] | undefined;

  declare adapter: WarTimelineAdapter | undefined;

  declare label: string;

  declare announceChanges: boolean;

  declare announceLevel: 'polite' | 'assertive';

  declare forcedColors: boolean;

  declare touchTargets: boolean;

  declare size: 'sm' | 'md' | 'lg';

  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;

  declare theme: 'auto' | 'system' | 'light' | 'dark' | 'high-contrast';

  declare brand: string;

  declare palette: string[] | undefined;

  declare colorScale:
    ((event: WarTimelineEvent) => string | undefined) | undefined;

  declare locale: string;

  declare numberingSystem: string;

  declare calendar: string;

  declare currency: string;

  declare unit: string;

  declare messages: Partial<WarTimelineMessages> | undefined;

  declare isolate: boolean;

  declare pseudoLocale: boolean;

  declare maxItems: number;

  declare sampling: 'head' | 'even';

  declare windowing: boolean;

  declare itemSize: number;

  declare renderBudget: number;

  declare private announcement: string;

  declare private active: string;

  declare private opened: string;

  declare private hovered: string;

  declare private editing: string;

  declare private menu: string;

  declare private preview:
    { id: string; mode: string; from: number; delta: number } | undefined;

  declare private offset: number;

  declare private failure: string;

  private themed: string[] = [];

  constructor() {
    super();
    this.dateField = 'start';
    this.titleField = 'title';
    this.showTypes = false;
    this.groupBy = '';
    this.dateFormat = 'iso';
    this.timeZone = '';
    this.loading = false;
    this.error = '';
    this.sortBy = 'date';
    this.orientation = 'vertical';
    this.reverse = false;
    this.align = 'start';
    this.spacing = 'even';
    this.axis = true;
    this.marker = 'dot';
    this.connector = 'solid';
    this.variant = 'cards';
    this.responsive = true;
    this.breakpoint = 420;
    this.groupHeadings = '';
    this.showNow = false;
    this.relative = false;
    this.collapsible = false;
    this.pan = false;
    this.zoom = 1;
    this.minZoom = 0.02;
    this.maxZoom = 40;
    this.dayWidth = 8;
    this.minEventSize = 110;
    this.overview = false;
    this.toolbar = false;
    this.rangeSelect = false;
    this.animation = false;
    this.motion = 'auto';
    this.value = '';
    this.selectable = true;
    this.multiSelect = false;
    this.tooltip = false;
    this.detail = 'none';
    this.detailsPanel = false;
    this.draggable = false;
    this.snap = 'day';
    this.resizable = false;
    this.minDuration = 1;
    this.creatable = false;
    this.editable = false;
    this.deletable = false;
    this.historyLimit = 50;
    this.contextMenu = false;
    this.commentable = false;
    this.author = 'You';
    this.criticalPath = false;
    this.conflicts = false;
    this.search = '';
    this.cluster = 0;
    this.showStats = false;
    this.compareLabel = '';
    this.pattern = 'timeline';
    this.dataTable = false;
    this.textAlternative = false;
    this.printPreview = false;
    this.embedded = false;
    this.label = '';
    this.announceChanges = false;
    this.announceLevel = 'polite';
    this.forcedColors = false;
    this.touchTargets = false;
    this.size = 'md';
    this.theme = 'auto';
    this.brand = '';
    this.locale = '';
    this.numberingSystem = '';
    this.calendar = '';
    this.currency = '';
    this.unit = '';
    this.isolate = true;
    this.pseudoLocale = false;
    this.maxItems = 0;
    this.sampling = 'head';
    this.windowing = false;
    this.itemSize = 90;
    this.renderBudget = 0;
    this.announcement = '';
    this.active = '';
    this.opened = '';
    this.hovered = '';
    this.editing = '';
    this.menu = '';
    this.preview = undefined;
    this.offset = 0;
    this.failure = '';
  }

  private readonly uid = `war-timeline-${++ids}`;

  private items_: WarTimelineItem[] = [];

  private issues_: WarTimelineIssue[] = [];

  private log_: { type: string; detail: unknown }[] = [];

  private past: WarTimelineEvent[][] = [];

  private future: WarTimelineEvent[][] = [];

  private cache = new Map<string, WarTimelineEvent[]>();

  private fired = new Set<string>();

  private reminderTimer: ReturnType<typeof setInterval> | undefined;

  private renders = 0;

  private renderTime = 0;

  private drag:
    | {
        id: string;
        mode: 'move' | 'resize' | 'create' | 'range' | 'pan';
        x: number;
        y: number;
        from: number;
        delta: number;
        pointer: number;
      }
    | undefined;

  private lastLocale = '';

  private lastWindow = '';

  /** Events rejected or flagged while reading the data. */
  get issues(): readonly WarTimelineIssue[] { return issues(getTimelineHost(this)); }

  /** Normalised, filtered and ordered events. */
  get items(): readonly WarTimelineItem[] { return items(getTimelineHost(this)); }

  /** Interactions recorded since creation (kept in memory only). */
  get eventLog(): readonly { type: string; detail: unknown }[] { return eventLog(getTimelineHost(this)); }

  get canUndo(): boolean { return canUndo(getTimelineHost(this)); }

  get canRedo(): boolean { return canRedo(getTimelineHost(this)); }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    const view = this.ownerDocument.defaultView;
    if (view?.ResizeObserver) {
      const observer = new view.ResizeObserver((entries) => {
        const width = entries.at(-1)!.contentRect.width;
        const narrow = width > 0 && width < this.breakpoint;
        if (this.responsive) this.toggleAttribute('data-narrow', narrow);
        this.requestUpdate();
      });
      observer.observe(this);
      this.disposables.add(() => observer.disconnect());
    }
    this.disposables.add(() => {
      clearInterval(this.reminderTimer);
      this.reminderTimer = undefined;
      this.drag = undefined;
    });
  }

  destroy(): void { destroy(getTimelineHost(this)); }

  private get time(): number { return time(getTimelineHost(this)); }

  private get list(): WarTimelineEvent[] { return list(getTimelineHost(this)); }

  private rebuild(): void { rebuild(getTimelineHost(this)); }

  private visible(): WarTimelineItem[] { return visible(getTimelineHost(this)); }

  private commit(events: WarTimelineEvent[], reason: string, id: string) { return commit(getTimelineHost(this), events, reason, id); }

  private apply(events: WarTimelineEvent[], reason: string, id: string) { return apply(getTimelineHost(this), events, reason, id); }

  private record(type: string, detail: unknown): boolean { return record(getTimelineHost(this), type, detail); }

  private indexOf(id: string): number { return indexOf(getTimelineHost(this), id); }

  addEvent(event: WarTimelineEvent): string { return addEvent(getTimelineHost(this), event); }

  updateEvent(id: string, patch: Partial<WarTimelineEvent>): boolean { return updateEvent(getTimelineHost(this), id, patch); }

  removeEvent(id: string): boolean { return removeEvent(getTimelineHost(this), id); }

  /** Moves an event, keeping its duration. */
  move(id: string, delta: number): boolean { return move(getTimelineHost(this), id, delta); }

  resize(id: string, delta: number): boolean { return resize(getTimelineHost(this), id, delta); }

  /** Applies server changes in one step. */
  applyChanges(changes: { add?: WarTimelineEvent[]; update?: WarTimelineEvent[]; remove?: string[]; }): void { applyChanges(getTimelineHost(this), changes); }

  undo(): boolean { return undo(getTimelineHost(this)); }

  redo(): boolean { return redo(getTimelineHost(this)); }

  retry(): void { retry(getTimelineHost(this)); }

  importFile(text: string): number { return importFile(getTimelineHost(this), text); }

  exportData(format: 'csv' | 'ics' | 'json' = 'csv'): string { return exportData(getTimelineHost(this), format); }

  /** A standalone SVG picture of the events on a time axis. */
  exportImage(width = 640): string { return exportImage(getTimelineHost(this), width); }

  getState() { return getState(getTimelineHost(this)); }

  diagnostics() { return diagnostics(getTimelineHost(this)); }

  getStats() { return getStats(getTimelineHost(this)); }

  describe(): string { return describe(getTimelineHost(this)); }

  /** What changed between the previous data and the current one. */
  describeChanges(): string { return describeChanges(getTimelineHost(this)); }

  announce(message: string): void { announce(getTimelineHost(this), message); }

  private get selectedIds(): Set<string> { return selectedIds(getTimelineHost(this)); }

  select(id: string, options: { toggle?: boolean } = {}): void { select(getTimelineHost(this), id, options); }

  bulk(action: 'remove' | 'update', patch: Partial<WarTimelineEvent> = {}) {
    const ids = new Set([...this.selectedIds].map((id) => this.indexOf(id)));
    const next =
      action === 'remove'
        ? this.events!.filter((_, i) => !ids.has(i))
        : this.events!.map((e, i) => (ids.has(i) ? { ...e, ...patch } : e));
    this.commit(next, action, '');
    if (action === 'remove') {
      this.selection = [];
      this.value = '';
    }
  }

  override focus(options?: FocusOptions): void { focus(getTimelineHost(this), options); }

  private eventNode(id = ''): HTMLElement | undefined { return eventNode(getTimelineHost(this), id); }

  private get scroller(): HTMLElement | null { return scroller(getTimelineHost(this)); }

  scrollToEvent(id: string): boolean { return scrollToEvent(getTimelineHost(this), id); }

  scrollToDate(date: string | number | Date): boolean { return scrollToDate(getTimelineHost(this), date); }

  goToToday(): boolean { return goToToday(getTimelineHost(this)); }

  /** Selects and reveals the following (or previous) event. */
  next(step = 1): void { next(getTimelineHost(this), step); }

  previous(): void { previous(getTimelineHost(this)); }

  zoomTo(zoom: number): void { zoomTo(getTimelineHost(this), zoom); }

  /** Zooms so that all events fit the width (or height). */
  fit(): void { fit(getTimelineHost(this)); }

  /** Shows `days` days. */
  showDays(days: number): void { showDays(getTimelineHost(this), days); }

  getViewState(): string { return getViewState(getTimelineHost(this)); }

  setViewState(state: string): boolean { return setViewState(getTimelineHost(this), state); }

  /** The current colour and spacing tokens. */
  exportTokens(): Record<string, string> { return exportTokens(getTimelineHost(this)); }

  private get resolvedLocale(): string { return resolvedLocale(getTimelineHost(this)); }

  private get text(): WarTimelineMessages { return text(getTimelineHost(this)); }

  setMessages(messages: Partial<WarTimelineMessages>): void { setMessages(getTimelineHost(this), messages); }

  private get tag(): string { return tag(getTimelineHost(this)); }

  private number(value: number, options?: Intl.NumberFormatOptions) { return number(getTimelineHost(this), value, options); }

  private plural(count: number): string { return plural(getTimelineHost(this), count); }

  formatDate(time: number, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },): string { return formatDate(getTimelineHost(this), time, options); }

  private when(item: WarTimelineItem): string { return when(getTimelineHost(this), item); }

  private amount(value: number): string { return amount(getTimelineHost(this), value); }

  private iso(value: string) { return iso(getTimelineHost(this), value); }

  private extent(items: readonly WarTimelineItem[]): [number, number] { return extent(getTimelineHost(this), items); }

  private get pxPerDay(): number { return pxPerDay(getTimelineHost(this)); }

  private get scaled(): boolean { return scaled(getTimelineHost(this)); }

  private snapMs(delta: number): number { return snapMs(getTimelineHost(this), delta); }

  private readonly onKey = (event: KeyboardEvent) => onKey(getTimelineHost(this), event);

  private open(id: string): void { open(getTimelineHost(this), id); }

  private time_(event: PointerEvent, canvas: Element): number { return time_(getTimelineHost(this), event, canvas); }

  private readonly onPointerDown = (event: PointerEvent) => onPointerDown(getTimelineHost(this), event);

  private readonly onPointerMove = (event: PointerEvent) => onPointerMove(getTimelineHost(this), event);

  private readonly onPointerUp = () => onPointerUp(getTimelineHost(this));

  private readonly onScroll = () => onScroll(getTimelineHost(this));

  /** Asks `loadWindow` for the events after the last one; results are cached. */
  async loadMore(): Promise<number> { return loadMore(getTimelineHost(this)); }

  private remind(): void { remind(getTimelineHost(this)); }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getTimelineHost(this), changed); }

  private renderStart = 0;

  protected override updated(changed: PropertyValues): void { updated(getTimelineHost(this), changed); }

  private applyStyles(): void { applyStyles(getTimelineHost(this)); }

  private drawLinks(): void { drawLinks(getTimelineHost(this)); }

  private card(item: WarTimelineItem, flags: string[]) { return card(getTimelineHost(this), item, flags); }

  private typeList: string[] = [];

  private typeIndex(type: string): number { return typeIndex(getTimelineHost(this), type); }

  private flags(items: WarTimelineItem[]) { return flags(getTimelineHost(this), items); }

  private actions(item: WarTimelineItem) { return actions(getTimelineHost(this), item); }

  private row(item: WarTimelineItem, flags: string[]) { return row(getTimelineHost(this), item, flags); }

  private evenList(items: WarTimelineItem[], flag: (i: WarTimelineItem) => string[],) { return evenList(getTimelineHost(this), items, flag); }

  private scaledList(items: WarTimelineItem[], [from, to]: [number, number], flag: (i: WarTimelineItem) => string[],) { return scaledList(getTimelineHost(this), items, [from, to], flag); }

  private axisRow([from, to]: [number, number]) { return axisRow(getTimelineHost(this), [from, to]); }

  private canvas(items: WarTimelineItem[]) { return canvas(getTimelineHost(this), items); }

  private details(id: string, part: string) { return details(getTimelineHost(this), id, part); }

  protected override render() { return render(getTimelineHost(this)); }

  private contextActions(): WarTimelineAction[] { return contextActions(getTimelineHost(this)); }
}

defineWarElement('timeline', WarTimeline);

declare global {
  interface HTMLElementTagNameMap {
    'war-timeline': WarTimeline;
  }
}

/** Registers a scoped copy of the element under another tag name. */
export function defineWarTimeline(
  tagName: string,
  registry: CustomElementRegistry = customElements,
): string {
  if (!registry.get(tagName))
    registry.define(tagName, class extends WarTimeline {});
  return tagName;
}
