import { createTheme, themes } from '@warlockcode/warui-themes';
import { html, nothing, type PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  buildItems,
  criticalPath as criticalPathOf,
  DAY,
  findConflicts,
  packLanes,
  parseDate,
  parseTimelineFile,
  sortItems,
  fieldText,
  toCSV,
  toICS,
  type WarTimelineAction,
  type WarTimelineEvent,
  type WarTimelineIssue,
  type WarTimelineItem,
  type WarTimelineLink,
} from './timeline-core.js';
import {
  warTimelineLocales,
  type WarTimelineMessages,
} from './timeline-messages.js';
import { timelineStyles } from './timeline-styles.js';

export type WarTimelineOrientation = 'vertical' | 'horizontal';
export type WarTimelineCommand =
  | 'next'
  | 'previous'
  | 'first'
  | 'last'
  | 'select'
  | 'delete'
  | 'edit'
  | 'close'
  | 'menu'
  | 'zoom-in'
  | 'zoom-out';
export interface WarTimelineType {
  label?: string;
  color?: string;
}
export interface WarTimelineGroup {
  id: string;
  label?: string;
}
export interface WarTimelineBand {
  from: string;
  to: string;
  label?: string;
  color?: string;
}
export interface WarTimelinePreset {
  label: string;
  days: number;
}
export interface WarTimelineReminder {
  id: string;
  /** Minutes before the start. */
  before?: number;
}
export interface WarTimelineAdapter {
  toModel(row: unknown): WarTimelineEvent;
  fromModel?(event: WarTimelineEvent): unknown;
}
export interface WarTimelineChangeDetail {
  reason: string;
  id: string;
  events: WarTimelineEvent[];
}
export interface WarTimelineSelectDetail {
  id: string;
  selected: string[];
}

const defaultTrue = {
  fromAttribute: (value: string | null) => value !== 'false',
};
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
  get issues(): readonly WarTimelineIssue[] {
    return this.issues_;
  }
  /** Normalised, filtered and ordered events. */
  get items(): readonly WarTimelineItem[] {
    return this.visible();
  }
  /** Interactions recorded since creation (kept in memory only). */
  get eventLog(): readonly { type: string; detail: unknown }[] {
    return this.log_;
  }
  get canUndo(): boolean {
    return this.past.length > 0;
  }
  get canRedo(): boolean {
    return this.future.length > 0;
  }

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

  destroy(): void {
    this.remove();
  }

  /* ---------- data ---------- */

  private get time(): number {
    return this.clock
      ? this.clock().getTime()
      : this.now !== undefined
        ? parseDate(this.now)
        : Date.now();
  }

  private get list(): WarTimelineEvent[] {
    let events = this.events ?? [];
    if (this.adapter)
      events = (events as unknown[]).map((row) => this.adapter!.toModel(row));
    if (this.cache.size)
      events = events.concat([...this.cache.values()].flat());
    return events;
  }

  private rebuild(): void {
    try {
      const parse =
        this.dateFormat === 'dmy'
          ? (v: string) => parseDate(v.split(/[/.-]/).reverse().join('-'))
          : undefined;
      const { items, issues } = buildItems(this.list, {
        dateField: this.dateField,
        titleField: this.titleField,
        now: this.time,
        parse,
      });
      this.items_ = items;
      this.issues_ = issues;
      this.failure = '';
    } catch (error) {
      this.items_ = [];
      this.issues_ = [];
      this.failure = String((error as Error).message ?? error);
      this.emit('error', { message: this.failure });
    }
  }

  private visible(): WarTimelineItem[] {
    const query = this.search.trim().toLocaleLowerCase(this.resolvedLocale);
    let items = this.items_.filter((item) => {
      if (this.types && !this.types.includes(item.source.type ?? ''))
        return false;
      if (this.filter && !this.filter(item.source)) return false;
      return (
        !query ||
        `${item.title} ${item.source.description ?? ''}`
          .toLocaleLowerCase(this.resolvedLocale)
          .includes(query)
      );
    });
    items = sortItems(
      items,
      this.sortBy,
      new Intl.Collator(this.resolvedLocale, {
        numeric: true,
        sensitivity: 'base',
      }),
    );
    if (this.reverse || this.pattern === 'feed') items.reverse();
    if (this.maxItems > 0 && items.length > this.maxItems) {
      const every = items.length / this.maxItems;
      items =
        this.sampling === 'even'
          ? Array.from(
              { length: this.maxItems },
              (_, i) => items[Math.floor(i * every)]!,
            )
          : items.slice(0, this.maxItems);
    }
    return items;
  }

  private commit(events: WarTimelineEvent[], reason: string, id: string) {
    this.past.push(this.events ?? []);
    if (this.past.length > this.historyLimit) this.past.shift();
    this.future = [];
    this.apply(events, reason, id);
  }

  private apply(events: WarTimelineEvent[], reason: string, id: string) {
    this.events = events;
    this.rebuild();
    this.record('change', { reason, id, events });
    if (this.announceChanges) {
      const verb = (this.text as unknown as Record<string, string>)[
        reason === 'move'
          ? 'moved'
          : reason === 'add'
            ? 'added'
            : reason === 'remove'
              ? 'removed'
              : 'updated'
      ];
      this.announce(
        `${this.items_.find((i) => i.id === id)?.title ?? id} ${verb}`,
      );
    }
  }

  private record(type: string, detail: unknown): boolean {
    this.log_.push({ type, detail });
    if (this.log_.length > 200) this.log_.shift();
    this.emit('interaction', { type });
    return this.emit(type, detail, { cancelable: true });
  }

  private indexOf(id: string): number {
    const base = id.split('~')[0];
    return (this.events ?? []).findIndex(
      (e, i) => String(e.id ?? `event-${i + 1}`) === base,
    );
  }

  addEvent(event: WarTimelineEvent): string {
    const id = event.id ?? `new-${Date.now()}-${(this.events ?? []).length}`;
    this.commit([...(this.events ?? []), { ...event, id }], 'add', id);
    return id;
  }

  updateEvent(id: string, patch: Partial<WarTimelineEvent>): boolean {
    const index = this.indexOf(id);
    if (index < 0) return false;
    const next = [...this.events!];
    next[index] = { ...next[index], ...patch, id: id.split('~')[0] };
    this.commit(next, 'update', id);
    return true;
  }

  removeEvent(id: string): boolean {
    const index = this.indexOf(id);
    if (index < 0) return false;
    this.commit(
      this.events!.filter((_, i) => i !== index),
      'remove',
      id,
    );
    if (this.value === id) this.value = '';
    return true;
  }

  /** Moves an event, keeping its duration. */
  move(id: string, delta: number): boolean {
    const item = this.items_.find((i) => i.id === id);
    const index = this.indexOf(id);
    if (!item || index < 0) return false;
    const next = [...this.events!];
    const stamp = (t: number) => new Date(t).toISOString();
    next[index] = {
      ...next[index],
      id: id.split('~')[0],
      [this.dateField]: stamp(item.start + delta),
      ...(item.end !== undefined && !item.source.ongoing
        ? { end: stamp(item.end + delta) }
        : {}),
    };
    this.commit(next, 'move', id);
    return true;
  }

  resize(id: string, delta: number): boolean {
    const item = this.items_.find((i) => i.id === id);
    if (!item || item.end === undefined) return false;
    const end = Math.max(item.start + this.minDuration * DAY, item.end + delta);
    return this.updateEvent(id, { end: new Date(end).toISOString() });
  }

  /** Applies server changes in one step. */
  applyChanges(changes: {
    add?: WarTimelineEvent[];
    update?: WarTimelineEvent[];
    remove?: string[];
  }): void {
    const updates = new Map((changes.update ?? []).map((e) => [e.id, e]));
    const removed = new Set(changes.remove ?? []);
    const next = (this.events ?? [])
      .filter((e) => !removed.has(String(e.id)))
      .map((e) => ({ ...e, ...updates.get(e.id) }))
      .concat(changes.add ?? []);
    this.apply(next, 'update', '');
  }

  undo(): boolean {
    const previous = this.past.pop();
    if (!previous) return false;
    this.future.push(this.events ?? []);
    this.apply(previous, 'update', '');
    return true;
  }

  redo(): boolean {
    const next = this.future.pop();
    if (!next) return false;
    this.past.push(this.events ?? []);
    this.apply(next, 'update', '');
    return true;
  }

  retry(): void {
    this.error = '';
    this.rebuild();
    this.record('retry', null);
    this.requestUpdate();
  }

  importFile(text: string): number {
    const events = parseTimelineFile(text);
    this.commit([...(this.events ?? []), ...events], 'add', '');
    return events.length;
  }

  exportData(format: 'csv' | 'ics' | 'json' = 'csv'): string {
    const items = this.visible();
    if (format === 'ics') return toICS(items);
    if (format === 'json')
      return JSON.stringify(
        items.map((i) =>
          this.adapter?.fromModel ? this.adapter.fromModel(i.source) : i.source,
        ),
      );
    return toCSV(items);
  }

  /** A standalone SVG picture of the events on a time axis. */
  exportImage(width = 640): string {
    const items = this.visible();
    const [from, to] = this.extent(items);
    const escape = (v: string) =>
      v.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    const x = (t: number) => 10 + ((t - from) / (to - from)) * (width - 220);
    const rows = items.map((item, i) => {
      const y = 12 + i * 22;
      const w = Math.max(4, x(item.end ?? item.start) - x(item.start));
      return `<rect x="${x(item.start)}" y="${y}" width="${w}" height="12" rx="3"/><text x="${x(item.start) + w + 6}" y="${y + 10}">${escape(item.title)} (${escape(this.formatDate(item.start))})</text>`;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${items.length * 22 + 20}" font-size="11" font-family="sans-serif">${rows.join('')}</svg>`;
  }

  getState() {
    return {
      count: this.items_.length,
      visible: this.visible().length,
      selected: [...this.selectedIds],
      zoom: this.zoom,
      issues: this.issues_.length,
      canUndo: this.canUndo,
      canRedo: this.canRedo,
    };
  }

  diagnostics() {
    return {
      renders: this.renders,
      lastRenderMs: Math.round(this.renderTime * 10) / 10,
      domItems: this.renderRoot.querySelectorAll('[part~="item"]').length,
      issues: this.issues_,
      locale: this.resolvedLocale,
    };
  }

  getStats() {
    const items = this.visible();
    const byType: Record<string, number> = {};
    for (const i of items) {
      const key = i.source.type ?? 'other';
      byType[key] = (byType[key] ?? 0) + 1;
    }
    const [from, to] = this.extent(items);
    return {
      count: items.length,
      ranges: items.filter((i) => i.end !== undefined).length,
      days: items.length ? Math.round((to - from) / DAY) : 0,
      conflicts: findConflicts(items).size,
      byType,
    };
  }

  describe(): string {
    const items = this.visible();
    if (!items.length) return this.text.empty;
    const [from, to] = this.extent(items);
    return this.text.summary
      .replace('{events}', this.plural(items.length))
      .replace('{from}', this.formatDate(from))
      .replace('{to}', this.formatDate(to));
  }

  /** What changed between the previous data and the current one. */
  describeChanges(): string {
    const before = new Map(
      (this.past.at(-1) ?? this.events ?? []).map((e) => [e.id, e]),
    );
    const after = new Map((this.events ?? []).map((e) => [e.id, e]));
    const t = this.text;
    const out: string[] = [];
    for (const [id, e] of after) {
      const old = before.get(id);
      if (!old) out.push(`${e.title} ${t.added}`);
      else if (JSON.stringify(old) !== JSON.stringify(e))
        out.push(`${e.title} ${old.start !== e.start ? t.moved : t.updated}`);
    }
    for (const [id, e] of before)
      if (!after.has(id)) out.push(`${e.title} ${t.removed}`);
    return out.join(', ');
  }

  announce(message: string): void {
    this.announcement = message;
  }

  /* ---------- selection and view ---------- */

  private get selectedIds(): Set<string> {
    return new Set([...(this.selection ?? []), this.value].filter(Boolean));
  }

  select(id: string, options: { toggle?: boolean } = {}): void {
    if (!this.selectable) return;
    if (this.multiSelect && options.toggle) {
      const next = this.selectedIds;
      if (next.has(id)) next.delete(id);
      else next.add(id);
      this.selection = [...next];
      this.value = next.has(id) ? id : (this.selection[0] ?? '');
    } else {
      this.selection = [];
      this.value = id;
    }
    this.record('select', { id, selected: [...this.selectedIds] });
    this.emit('value-change', this.value);
    if (this.announceChanges)
      this.announce(
        `${this.items_.find((i) => i.id === id)?.title} ${this.text.selected}`,
      );
  }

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

  override focus(options?: FocusOptions): void {
    this.eventNode(this.value)?.focus(options);
  }

  private eventNode(id = ''): HTMLElement | undefined {
    const all = [...this.renderRoot.querySelectorAll<HTMLElement>('[data-id]')];
    return all.find((n) => n.dataset['id'] === id) ?? all[0];
  }

  private get scroller(): HTMLElement | null {
    return this.renderRoot.querySelector('[part~="scroller"]');
  }

  scrollToEvent(id: string): boolean {
    const node = this.eventNode(id);
    const box = this.scroller;
    if (!node || !box || node.dataset['id'] !== id) return false;
    const a = node.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    box.scrollTop += a.top - b.top - 8;
    box.scrollLeft += a.left - b.left - 8;
    return true;
  }

  scrollToDate(date: string | number | Date): boolean {
    const time = parseDate(date);
    const items = this.visible();
    if (!Number.isFinite(time) || !items.length) return false;
    const nearest = items.reduce((a, b) =>
      Math.abs(b.start - time) < Math.abs(a.start - time) ? b : a,
    );
    return this.scrollToEvent(nearest.id);
  }

  goToToday(): boolean {
    return this.scrollToDate(this.time);
  }

  /** Selects and reveals the following (or previous) event. */
  next(step = 1): void {
    const items = this.visible();
    const at = items.findIndex((i) => i.id === this.value);
    const item =
      items[Math.min(items.length - 1, Math.max(0, at + step))] ?? items[0];
    if (!item) return;
    this.select(item.id);
    void this.updateComplete.then(() => this.scrollToEvent(item.id));
  }

  previous(): void {
    this.next(-1);
  }

  zoomTo(zoom: number): void {
    const next = Math.min(this.maxZoom, Math.max(this.minZoom, zoom));
    if (next === this.zoom) return;
    this.zoom = next;
    this.record('zoom-change', { zoom: next });
  }

  /** Zooms so that all events fit the width (or height). */
  fit(): void {
    const box = this.scroller;
    const [from, to] = this.extent(this.visible());
    const size =
      this.orientation === 'horizontal' ? box?.clientWidth : box?.clientHeight;
    if (size) this.zoomTo((size - 24) / (((to - from) / DAY) * this.dayWidth));
  }

  /** Shows `days` days. */
  showDays(days: number): void {
    const size =
      (this.orientation === 'horizontal'
        ? this.scroller?.clientWidth
        : this.scroller?.clientHeight) || 600;
    this.zoomTo(size / (days * this.dayWidth));
  }

  getViewState(): string {
    const box = this.scroller;
    return btoa(
      encodeURIComponent(
        JSON.stringify({
          z: this.zoom,
          v: this.value,
          s: this.search,
          o: this.orientation,
          x: box?.scrollLeft ?? 0,
          y: box?.scrollTop ?? 0,
        }),
      ),
    );
  }

  setViewState(state: string): boolean {
    try {
      const view = JSON.parse(decodeURIComponent(atob(state))) as {
        z: number;
        v: string;
        s: string;
        o: WarTimelineOrientation;
        x: number;
        y: number;
      };
      this.zoom = view.z;
      this.value = view.v;
      this.search = view.s;
      this.orientation = view.o;
      void this.updateComplete.then(() => {
        const box = this.scroller;
        if (box) {
          box.scrollLeft = view.x;
          box.scrollTop = view.y;
        }
      });
      return true;
    } catch {
      return false;
    }
  }

  /** The current colour and spacing tokens. */
  exportTokens(): Record<string, string> {
    const style = this.ownerDocument.defaultView!.getComputedStyle(this);
    return Object.fromEntries(
      [
        '--war-color-primary',
        '--war-color-surface',
        '--war-color-on-surface',
        '--war-timeline-gap',
        '--war-timeline-marker-size',
        '--war-timeline-line-color',
      ].map((name) => [name, style.getPropertyValue(name).trim()]),
    );
  }

  /* ---------- locale ---------- */

  private get resolvedLocale(): string {
    return (
      this.locale ||
      WarUIConfig.get().locale ||
      closestAttribute(this, 'lang') ||
      'en'
    );
  }

  private get text(): WarTimelineMessages {
    const locale = this.resolvedLocale.toLowerCase();
    const text: WarTimelineMessages = {
      ...warTimelineLocales['en']!,
      ...(warTimelineLocales[locale] ??
        warTimelineLocales[locale.split('-')[0]!]),
      ...WarUIConfig.get().i18n,
      ...this.messages,
    };
    if (this.pseudoLocale)
      for (const key of Object.keys(text) as (keyof WarTimelineMessages)[])
        text[key] =
          `[!! ${text[key]!.replace(/[aeiou](?![^{]*\})/g, '$&$&')} !!]`;
    return text;
  }

  setMessages(messages: Partial<WarTimelineMessages>): void {
    this.messages = { ...this.messages, ...messages };
  }

  private get tag(): string {
    const extra = [
      this.calendar ? `ca-${this.calendar}` : '',
      this.numberingSystem ? `nu-${this.numberingSystem}` : '',
    ].filter(Boolean);
    return extra.length
      ? `${this.resolvedLocale}-u-${extra.join('-')}`
      : this.resolvedLocale;
  }

  private number(value: number, options?: Intl.NumberFormatOptions) {
    try {
      return new Intl.NumberFormat(this.tag, options).format(value);
    } catch {
      return String(value);
    }
  }

  private plural(count: number): string {
    const t = this.text as unknown as Record<string, string>;
    const form = new Intl.PluralRules(this.resolvedLocale).select(count);
    return (t[`events_${form}`] ?? t['events_other']!).replace(
      '{count}',
      this.number(count),
    );
  }

  formatDate(
    time: number,
    options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },
  ): string {
    const chosen =
      typeof this.dateFormat === 'object' ? this.dateFormat : options;
    try {
      return new Intl.DateTimeFormat(this.tag, {
        ...chosen,
        timeZone: this.timeZone || undefined,
      }).format(time);
    } catch {
      return new Date(time).toISOString().slice(0, 10);
    }
  }

  private when(item: WarTimelineItem): string {
    const t = this.text;
    const start = this.formatDate(item.start);
    const text =
      item.end === undefined
        ? start
        : `${start} – ${item.source.ongoing ? t.ongoing : this.formatDate(item.end)}`;
    if (this.relative) {
      const days = Math.round((item.start - this.time) / DAY);
      return new Intl.RelativeTimeFormat(this.tag, {
        numeric: 'auto',
      }).format(days, 'day');
    }
    return item.source.approximate ? `≈ ${text}` : text;
  }

  private amount(value: number): string {
    return this.number(
      value,
      this.currency
        ? { style: 'currency', currency: this.currency }
        : this.unit
          ? { style: 'unit', unit: this.unit }
          : undefined,
    );
  }

  private iso(value: string) {
    return this.isolate ? html`<bdi>${value}</bdi>` : value;
  }

  /* ---------- geometry ---------- */

  private extent(items: readonly WarTimelineItem[]): [number, number] {
    if (!items.length) return [this.time - 15 * DAY, this.time + 15 * DAY];
    const extra = items.flatMap((i) =>
      i.source.baseline
        ? [
            parseDate(i.source.baseline.start),
            parseDate(i.source.baseline.end ?? i.source.baseline.start),
          ]
        : [],
    );
    const times = items
      .flatMap((i) => [i.start, i.end ?? i.start])
      .concat(extra);
    const from = Math.min(...times);
    const to = Math.max(...times);
    return to - from < DAY ? [from - DAY, to + DAY] : [from, to];
  }

  private get pxPerDay(): number {
    return this.dayWidth * this.zoom;
  }

  private get scaled(): boolean {
    return this.spacing === 'proportional';
  }

  private snapMs(delta: number): number {
    const unit =
      this.snap === 'week' ? 7 * DAY : this.snap === 'hour' ? DAY / 24 : DAY;
    return Math.round(delta / unit) * unit;
  }

  /* ---------- interaction ---------- */

  private readonly onKey = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement;
    const id = target.dataset?.['id'];
    if (event.ctrlKey || event.metaKey) {
      if (event.key === 'z') {
        event.preventDefault();
        if (event.shiftKey) this.redo();
        else this.undo();
      }
      return;
    }
    if (!id) return;
    const command =
      this.keymap?.[event.key] ??
      (
        {
          ArrowDown: 'next',
          ArrowUp: 'previous',
          ArrowRight: this.direction === 'rtl' ? 'previous' : 'next',
          ArrowLeft: this.direction === 'rtl' ? 'next' : 'previous',
          Home: 'first',
          End: 'last',
          Enter: 'select',
          ' ': 'select',
          Delete: 'delete',
          F2: 'edit',
          Escape: 'close',
          ContextMenu: 'menu',
          '+': 'zoom-in',
          '-': 'zoom-out',
        } as Record<string, WarTimelineCommand>
      )[event.key];
    if (!command) return;
    event.preventDefault();
    if (event.altKey && this.draggable) {
      const sign = command === 'next' ? 1 : command === 'previous' ? -1 : 0;
      if (sign) {
        const delta =
          sign *
          this.snapMs(
            this.snap === 'week'
              ? 7 * DAY
              : this.snap === 'hour'
                ? DAY / 24
                : DAY,
          );
        if (event.shiftKey) this.resize(id, delta);
        else this.move(id, delta);
        void this.updateComplete.then(() => this.eventNode(id)?.focus());
      }
      return;
    }
    const nodes = [
      ...this.renderRoot.querySelectorAll<HTMLElement>('[data-id]'),
    ];
    const at = nodes.indexOf(target);
    const go = (index: number) => {
      const node = nodes[Math.min(nodes.length - 1, Math.max(0, index))]!;
      this.active = node.dataset['id']!;
      node.focus();
    };
    if (command === 'next') go(at + 1);
    else if (command === 'previous') go(at - 1);
    else if (command === 'first') go(0);
    else if (command === 'last') go(nodes.length - 1);
    else if (command === 'select') {
      this.select(id, { toggle: event.shiftKey });
      this.open(id);
    } else if (command === 'delete' && this.deletable) this.removeEvent(id);
    else if (command === 'edit' && this.editable) this.editing = id;
    else if (command === 'close') {
      this.opened = '';
      this.menu = '';
      this.drag = undefined;
    } else if (command === 'menu' && this.contextMenu) this.menu = id;
    else if (command === 'zoom-in') this.zoomTo(this.zoom * 1.5);
    else if (command === 'zoom-out') this.zoomTo(this.zoom / 1.5);
  };

  private open(id: string): void {
    if (this.detail !== 'popover' && !this.collapsible) return;
    this.opened = this.opened === id ? '' : id;
    if (this.opened) this.record('open', { id });
  }

  private time_(event: PointerEvent, canvas: Element): number {
    const box = canvas.getBoundingClientRect();
    const [from] = this.extent(this.visible());
    const offset =
      this.orientation === 'horizontal'
        ? this.direction === 'rtl'
          ? box.right - event.clientX
          : event.clientX - box.left
        : event.clientY - box.top;
    return from + (offset / this.pxPerDay) * DAY;
  }

  private readonly onPointerDown = (event: PointerEvent) => {
    if (event.button > 0) return;
    const path = event.composedPath() as HTMLElement[];
    const find = (name: string) =>
      path.find((n) => n.getAttribute?.('part')?.split(' ').includes(name));
    const node = path.find((n) => n.dataset?.['id']);
    const canvas = find('canvas');
    const id = node?.dataset['id'] ?? '';
    let mode: 'move' | 'resize' | 'create' | 'range' | 'pan' | undefined;
    if (this.scaled && node && find('handle') && this.resizable)
      mode = 'resize';
    else if (this.scaled && node && this.draggable) mode = 'move';
    else if (this.scaled && !node && canvas && this.creatable) mode = 'create';
    else if (this.scaled && !node && canvas && this.rangeSelect) mode = 'range';
    else if (!node && this.pan && event.pointerType !== 'touch') mode = 'pan';
    if (!mode) return;
    if (mode !== 'move') event.preventDefault();
    this.drag = {
      id,
      mode,
      x: event.clientX,
      y: event.clientY,
      from: canvas ? this.time_(event, canvas) : 0,
      delta: 0,
      pointer: event.pointerId,
    };
  };

  private readonly onPointerMove = (event: PointerEvent) => {
    const drag = this.drag;
    if (!drag || drag.pointer !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (drag.mode === 'pan') {
      const box = this.scroller!;
      box.scrollLeft -= dx;
      box.scrollTop -= dy;
      drag.x = event.clientX;
      drag.y = event.clientY;
      return;
    }
    const along =
      this.orientation === 'horizontal'
        ? dx * (this.direction === 'rtl' ? -1 : 1)
        : dy;
    drag.delta = (along / this.pxPerDay) * DAY;
    if (Math.abs(along) > 4) {
      try {
        this.scroller?.setPointerCapture?.(event.pointerId);
      } catch {
        // The pointer is already gone.
      }
      this.preview = {
        id: drag.id,
        mode: drag.mode,
        from: drag.from,
        delta: drag.delta,
      };
    }
  };

  private readonly onPointerUp = () => {
    const drag = this.drag;
    const moved = this.preview;
    this.drag = undefined;
    this.preview = undefined;
    if (!drag || !moved) return;
    const delta = this.snapMs(drag.delta);
    if (drag.mode === 'move' && delta) this.move(drag.id, delta);
    else if (drag.mode === 'resize' && delta) this.resize(drag.id, delta);
    else if (drag.mode === 'create' || drag.mode === 'range') {
      const a = drag.from;
      const b = a + drag.delta;
      const start = new Date(this.snapMs(Math.min(a, b))).toISOString();
      const end = new Date(this.snapMs(Math.max(a, b))).toISOString();
      if (drag.mode === 'create')
        this.addEvent({ title: this.text.newEvent, start, end });
      else {
        this.range = { start, end };
        this.record('range-select', this.range);
      }
    }
  };

  private readonly onScroll = () => {
    const box = this.scroller!;
    if (this.windowing && !this.scaled) this.offset = box.scrollTop;
    if (this.overview) this.requestUpdate();
    if (!this.loadWindow) return;
    const horizontal = this.orientation === 'horizontal';
    const remaining = horizontal
      ? box.scrollWidth - box.clientWidth - Math.abs(box.scrollLeft)
      : box.scrollHeight - box.clientHeight - box.scrollTop;
    if (remaining < 80) void this.loadMore();
  };

  /** Asks `loadWindow` for the events after the last one; results are cached. */
  async loadMore(): Promise<number> {
    if (!this.loadWindow || this.loading) return 0;
    const [, to] = this.extent(this.items_);
    const key = String(to);
    if (this.cache.has(key) || this.lastWindow === key) return 0;
    this.lastWindow = key;
    this.loading = true;
    try {
      const events = await this.loadWindow({
        after: new Date(to).toISOString(),
      });
      this.cache.set(key, events);
      this.rebuild();
      this.record('load-window', { count: events.length });
      return events.length;
    } catch (error) {
      this.error = String((error as Error).message ?? error);
      this.lastWindow = '';
      return 0;
    } finally {
      this.loading = false;
    }
  }

  private remind(): void {
    const now = this.time;
    for (const reminder of this.reminders ?? []) {
      const item = this.items_.find((i) => i.id === reminder.id);
      if (!item || this.fired.has(reminder.id)) continue;
      if (now >= item.start - (reminder.before ?? 0) * 60_000) {
        this.fired.add(reminder.id);
        this.record('reminder', { id: item.id, title: item.title });
        this.announce(`${item.title}: ${this.when(item)}`);
      }
    }
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (
      !this.hasUpdated ||
      [
        'events',
        'dateField',
        'titleField',
        'adapter',
        'now',
        'clock',
        'dateFormat',
      ].some((key) => changed.has(key))
    )
      this.rebuild();
    this.renders++;
    this.renderStart = performance.now();
  }

  private renderStart = 0;

  protected override updated(changed: PropertyValues): void {
    this.renderTime = performance.now() - this.renderStart;
    this.applyStyles();
    this.drawLinks();
    if (changed.has('reminders') && this.reminders?.length) {
      clearInterval(this.reminderTimer);
      this.remind();
      this.reminderTimer = setInterval(() => this.remind(), 1000);
    }
    this.dataset['state'] =
      this.failure || this.error
        ? 'error'
        : this.loading
          ? 'loading'
          : this.items_.length
            ? 'ready'
            : 'empty';
    const locale = `${this.resolvedLocale} ${this.direction}`;
    if (this.lastLocale && this.lastLocale !== locale)
      this.emit('locale-change', { locale: this.resolvedLocale });
    this.lastLocale = locale;
    if (this.renderBudget && this.renderTime > this.renderBudget)
      this.emit('over-budget', { ms: this.renderTime });
  }

  private applyStyles(): void {
    this.setAttribute('data-variant', this.variant);
    this.setAttribute(
      'data-density',
      this.density ?? WarUIConfig.get().density ?? 'comfortable',
    );
    this.toggleAttribute('data-pan', this.pan);
    this.toggleAttribute('data-touch', this.touchTargets);
    const set = (node: HTMLElement, name: string, value: string) => {
      if (value) node.style.setProperty(name, value);
      else node.style.removeProperty(name);
    };
    // Positions go through the CSSOM so a strict style policy is satisfied.
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-css]',
    )) {
      for (const rule of node.dataset['css']!.split(';')) {
        const [name, value] = rule.split(':');
        if (name) set(node, name, value ?? '');
      }
    }
    const scroller = this.scroller;
    if (scroller) {
      const size =
        this.height === undefined
          ? ''
          : /^[\d.]+$/.test(String(this.height))
            ? `${this.height}px`
            : String(this.height);
      set(scroller, 'block-size', size);
    }
    for (const name of this.themed) this.style.removeProperty(name);
    this.themed = [];
    const dark = this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-color-scheme: dark)',
    ).matches;
    const theme =
      this.theme === 'auto'
        ? undefined
        : this.theme === 'system'
          ? dark
            ? 'dark'
            : 'light'
          : this.theme;
    const tokens: Record<string, string> = {};
    if (theme) {
      const colors = (themes as Record<string, Record<string, string>>)[theme];
      for (const [key, value] of Object.entries(colors ?? {}))
        tokens[`--war-color-${key}`] = value;
      tokens['background'] = 'var(--war-color-surface)';
    }
    if (this.brand) {
      try {
        Object.assign(
          tokens,
          createTheme({
            color: this.brand,
            scheme: theme === 'dark' ? 'dark' : 'light',
          }).tokens,
        );
      } catch {
        devWarn('war-timeline', `invalid brand colour "${this.brand}".`);
      }
    }
    for (const [name, value] of Object.entries(tokens)) {
      this.style.setProperty(name, value);
      this.themed.push(name);
    }
  }

  private drawLinks(): void {
    const svgNode = this.renderRoot.querySelector('[part~="links"]');
    if (!svgNode) return;
    const base = svgNode.getBoundingClientRect();
    const critical = this.criticalPath
      ? criticalPathOf(this.visible(), this.links ?? [])
      : [];
    const paths: string[] = [];
    for (const link of this.links ?? []) {
      const a = this.eventNode(link.from);
      const b = this.eventNode(link.to);
      if (a?.dataset['id'] !== link.from || b?.dataset['id'] !== link.to)
        continue;
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      const x1 = (link.type === 'start-start' ? ra.left : ra.right) - base.left;
      const x2 =
        (link.type === 'finish-finish' ? rb.right : rb.left) - base.left;
      const y1 = ra.top + ra.height / 2 - base.top;
      const y2 = rb.top + rb.height / 2 - base.top;
      const hot = critical.includes(link.from) && critical.includes(link.to);
      paths.push(
        `<path ${hot ? 'data-critical' : ''} d="M ${x1} ${y1} H ${x1 + 10} V ${y2} H ${x2}" marker-end="url(#${this.uid}-arrow)"/>`,
      );
    }
    svgNode.querySelector('g')!.innerHTML = paths.join('');
  }

  /* ---------- rendering ---------- */

  private card(item: WarTimelineItem, flags: string[]) {
    const t = this.text;
    const e = item.source;
    const selected = this.selectedIds.has(item.id);
    const expanded = this.opened === item.id;
    const rich = !this.scaled;
    const color =
      e.color ??
      this.typeStyles?.[e.type ?? '']?.color ??
      (this.palette && e.type
        ? this.palette[this.typeIndex(e.type) % this.palette.length]
        : undefined) ??
      (this.colorScale ? this.colorScale(e) : undefined);
    const label = [
      item.title,
      this.when(item),
      e.type ?? '',
      e.approximate ? t.approximate : '',
      e.uncertain ? t.uncertain : '',
      e.milestone ? t.milestone : '',
      e.deadline ? t.deadline : '',
      flags.includes('overdue') ? t.overdue : '',
      flags.includes('conflict') ? t.conflict : '',
      e.progress !== undefined
        ? `${t.progress} ${this.number(e.progress / 100, { style: 'percent' })}`
        : '',
    ]
      .filter(Boolean)
      .join(', ');
    const body =
      this.template?.(e, item) ??
      html`<span part="title">${this.iso(item.title)}</span> ${
          rich
            ? html`<div part="time">${this.when(item)}</div>
                ${e.milestone ? html`<span part="badge">${t.milestone}</span>` : nothing}
                ${e.deadline ? html`<span part="badge">${t.deadline}</span>` : nothing}
                ${
                  e.type && this.showTypes
                    ? html`<span part="badge"
                        >${this.typeStyles?.[e.type]?.label ?? e.type}</span
                      >`
                    : nothing
                }
                ${
                  e.description && (!this.collapsible || expanded)
                    ? html`<div part="description">
                        ${this.iso(e.description)}
                      </div>`
                    : nothing
                }
                ${e.amount !== undefined ? html`<div part="amount">${this.amount(e.amount)}</div>` : nothing}
                ${
                  e.meta && (!this.collapsible || expanded)
                    ? html`<dl part="meta">
                        ${Object.entries(e.meta).map(
                          ([key, value]) =>
                            html`<div>
                              <dt>${key}</dt>
                              <dd>
                                ${typeof value === 'number' ? this.number(value) : value}
                              </dd>
                            </div>`,
                        )}
                      </dl>`
                    : nothing
                }
                ${
                  this.collapsible
                    ? html`<small>${expanded ? t.less : t.more}</small>`
                    : nothing
                }`
            : nothing
        }
        ${
          e.progress === undefined
            ? nothing
            : rich
              ? html`<progress
                  max="100"
                  value=${e.progress}
                  aria-label=${t.progress}
                ></progress>`
              : html`<span
                  part="bar"
                  data-css="inline-size:${e.progress}%"
                ></span>`
        }`;
    return {
      color,
      node: html`<div
        part="event"
        role="button"
        data-id=${item.id}
        data-testid="timeline-event"
        data-state=${flags.join(' ')}
        tabindex=${this.embedded ? nothing : this.active === item.id ? '0' : '-1'}
        aria-pressed=${selected ? 'true' : 'false'}
        aria-expanded=${this.collapsible ? String(expanded) : nothing}
        aria-label=${label}
        title=${this.tooltip ? label : nothing}
        data-css=${color ? `--_color:${color}` : ''}
        @click=${(event: MouseEvent) => {
          if (this.embedded) return;
          this.active = item.id;
          this.select(item.id, {
            toggle: event.shiftKey || event.ctrlKey || event.metaKey,
          });
          this.open(item.id);
        }}
        @dblclick=${() => {
          if (this.editable) this.editing = item.id;
        }}
        @contextmenu=${(event: Event) => {
          if (!this.contextMenu) return;
          event.preventDefault();
          this.menu = item.id;
        }}
        @pointerenter=${() => {
          if (this.detail === 'tooltip') this.hovered = item.id;
        }}
        @pointerleave=${() => (this.hovered = '')}
        @focus=${() => {
          this.active = item.id;
          if (this.detail === 'tooltip') this.hovered = item.id;
        }}
        @blur=${() => (this.hovered = '')}
      >
        ${body}
        ${
          this.resizable && this.scaled && item.end !== undefined
            ? html`<span part="handle" aria-hidden="true"></span>`
            : nothing
        }
      </div>`,
    };
  }

  private typeList: string[] = [];
  private typeIndex(type: string): number {
    if (!this.typeList.includes(type)) this.typeList.push(type);
    return this.typeList.indexOf(type);
  }

  private flags(items: WarTimelineItem[]) {
    const conflicts = this.conflicts ? findConflicts(items) : new Set<string>();
    const critical = this.criticalPath
      ? criticalPathOf(items, this.links ?? [])
      : [];
    return (item: WarTimelineItem): string[] => {
      const e = item.source;
      return [
        conflicts.has(item.id) ? 'conflict' : '',
        critical.includes(item.id) ? 'critical' : '',
        e.uncertain ? 'uncertain' : '',
        e.approximate ? 'approximate' : '',
        e.milestone ? 'milestone' : '',
        e.deadline && item.start < this.time && (e.progress ?? 0) < 100
          ? 'overdue'
          : '',
        this.highlight && !this.highlight(e) ? 'dimmed' : '',
        this.selectedIds.has(item.id) ? 'selected' : '',
      ].filter(Boolean);
    };
  }

  private actions(item: WarTimelineItem) {
    const e = item.source;
    return html`${
      e.actions?.length
        ? html`<div part="actions">
            ${e.actions.map((action) =>
              action.href && /^(https?:|mailto:|#|\/)/.test(action.href)
                ? html`<a href=${action.href} rel="noopener"
                    >${action.label}</a
                  >`
                : html`<button
                    type="button"
                    @click=${() => this.record('action', { id: item.id, action: action.id })}
                  >
                    ${action.label}
                  </button>`,
            )}
          </div>`
        : nothing
    }
    ${
      this.editing === item.id
        ? html`<form
            part="actions"
            @submit=${(event: Event) => {
              event.preventDefault();
              const input = (event.target as HTMLFormElement).querySelector(
                'input',
              )!;
              this.updateEvent(item.id, { [this.titleField]: input.value });
              this.editing = '';
            }}
          >
            <input
              aria-label=${this.text.title}
              .value=${item.title}
              @keydown=${(ev: KeyboardEvent) => ev.key === 'Escape' && (this.editing = '')}
            />
            <button type="submit">${this.text.edit}</button>
          </form>`
        : nothing
    }
    ${
      (this.editable || this.deletable) &&
      this.value === item.id &&
      !this.scaled
        ? html`<div part="actions">
            ${this.editable ? html`<button type="button" @click=${() => (this.editing = item.id)}>${this.text.edit}</button>` : nothing}
            ${this.deletable ? html`<button type="button" @click=${() => this.removeEvent(item.id)}>${this.text.remove}</button>` : nothing}
          </div>`
        : nothing
    }
    ${
      this.commentable && this.value === item.id
        ? html`<div part="comments">
            ${(e.comments ?? []).map((c) => html`<div><strong>${c.author}</strong> ${c.text}</div>`)}
            <form
              part="actions"
              @submit=${(event: Event) => {
                event.preventDefault();
                const input = (event.target as HTMLFormElement).querySelector(
                  'input',
                )!;
                if (!input.value.trim()) return;
                const comment = {
                  author: this.author,
                  text: input.value.trim(),
                };
                this.updateEvent(item.id, {
                  comments: [...(e.comments ?? []), comment],
                });
                this.record('comment', { id: item.id, comment });
                input.value = '';
              }}
            >
              <input aria-label=${this.text.comment} />
              <button type="submit">${this.text.addComment}</button>
            </form>
          </div>`
        : nothing
    }`;
  }

  private row(item: WarTimelineItem, flags: string[]) {
    const { color, node } = this.card(item, flags);
    const custom = this.renderOpposite?.(item.source);
    return html`<li
      part="item"
      aria-posinset=${this.items_.indexOf(item) + 1}
      aria-setsize=${this.items_.length}
    >
      <div part="opposite">${custom ?? this.when(item).split(' – ')[0]}</div>
      <div part="rail" aria-hidden="true">
        <span
          part="marker"
          data-shape=${item.source.milestone ? 'diamond' : this.marker}
          data-css=${color ? `--_color:${color}` : ''}
          >${item.source.icon ?? ''}</span
        >
        <span part="connector"></span>
      </div>
      <div part="body">${node}${this.actions(item)}</div>
    </li>`;
  }

  private evenList(
    items: WarTimelineItem[],
    flag: (i: WarTimelineItem) => string[],
  ) {
    let rows = items;
    let before = 0;
    let after = 0;
    if (this.windowing) {
      const size = this.itemSize;
      const view = this.scroller?.clientHeight || Number(this.height) || 400;
      const first = Math.max(0, Math.floor(this.offset / size) - 3);
      const count = Math.ceil(view / size) + 6;
      rows = items.slice(first, first + count);
      before = first * size;
      after = Math.max(0, items.length - first - rows.length) * size;
    }
    const out: unknown[] = [];
    let heading = '';
    let nowDone = !this.showNow;
    for (const item of rows) {
      if (this.groupHeadings) {
        const next = this.formatDate(
          item.start,
          this.groupHeadings === 'year'
            ? { year: 'numeric' }
            : { month: 'long', year: 'numeric' },
        );
        if (next !== heading) {
          heading = next;
          out.push(html`<li part="heading">${heading}</li>`);
        }
      }
      if (!nowDone && item.start > this.time) {
        nowDone = true;
        out.push(
          html`<li part="now-row">
            ${this.text.now} · ${this.formatDate(this.time)}
          </li>`,
        );
      }
      out.push(this.row(item, flag(item)));
    }
    return html`<ol class="even" aria-label=${this.plural(items.length)}>
      ${before ? html`<li aria-hidden="true" data-css="block-size:${before}px"></li>` : nothing}
      ${out}
      ${after ? html`<li aria-hidden="true" data-css="block-size:${after}px"></li>` : nothing}
    </ol>`;
  }

  private scaledList(
    items: WarTimelineItem[],
    [from, to]: [number, number],
    flag: (i: WarTimelineItem) => string[],
  ) {
    const horizontal = this.orientation === 'horizontal';
    const px = (t: number) => ((t - from) / DAY) * this.pxPerDay;
    const startSide = horizontal ? 'inset-inline-start' : 'inset-block-start';
    const lengthSide = horizontal ? 'inline-size' : 'block-size';
    const crossSide = horizontal ? 'inset-block-start' : 'inset-inline-start';
    const crossSize = horizontal ? 'block-size' : 'inline-size';
    const row = horizontal ? 36 : 150;
    const minimum = horizontal ? this.minEventSize : 28;
    // Clustering merges events that start closer than the threshold.
    const clusters: WarTimelineItem[][] = [];
    for (const item of items) {
      const last = clusters.at(-1);
      if (
        this.cluster > 0 &&
        last &&
        px(item.start) - px(last[0]!.start) < this.cluster
      )
        last.push(item);
      else clusters.push([item]);
    }
    const shown = clusters.map((c) => c[0]!);
    const size = (item: WarTimelineItem): [number, number] => {
      const preview = this.preview?.id === item.id ? this.preview : undefined;
      const shift = preview?.mode === 'move' ? preview.delta : 0;
      const grow = preview?.mode === 'resize' ? preview.delta : 0;
      const a = px(item.start + shift);
      const b = item.end === undefined ? a : px(item.end + shift + grow);
      return [a, Math.max(a + (item.source.milestone ? 28 : minimum), b)];
    };
    const lanes = packLanes(shown, size);
    const depth = (Math.max(0, ...lanes) + 1) * row;
    return html`<ol
      class="scaled"
      aria-label=${this.plural(items.length)}
      data-css="${crossSize}:${depth}px;${lengthSide}:${px(to) + minimum}px"
    >
      ${shown.map((item, i) => {
        const [a, b] = size(item);
        const more = clusters[i]!.length - 1;
        const { node } = this.card(item, flag(item));
        const base = item.source.baseline;
        const doubt = item.source.uncertain;
        return html`${
            doubt
              ? html`<li
                  part="window"
                  aria-hidden="true"
                  data-css="${startSide}:${px(parseDate(doubt.from))}px;${lengthSide}:${px(parseDate(doubt.to)) - px(parseDate(doubt.from))}px;${crossSide}:${lanes[i]! * row}px;${crossSize}:${row - 6}px"
                ></li>`
              : nothing
          }
          <li
            part="item"
            data-css="${startSide}:${a}px;${lengthSide}:${b - a}px;${crossSide}:${lanes[i]! * row}px;${crossSize}:${row - 6}px"
          >
            ${node}
            ${
              base
                ? html`<span
                    part="baseline"
                    title="baseline"
                    data-css="inset-inline-start:${px(parseDate(base.start)) - a}px;inline-size:${Math.max(4, px(parseDate(base.end ?? base.start)) - px(parseDate(base.start)))}px"
                  ></span>`
                : nothing
            }
            ${
              more
                ? html`<button
                    type="button"
                    part="badge cluster"
                    @click=${() => this.zoomTo(this.zoom * 2)}
                  >
                    +${this.number(more)}
                  </button>`
                : nothing
            }
          </li>`;
      })}
    </ol>`;
  }

  private axisRow([from, to]: [number, number]) {
    const px = (t: number) => ((t - from) / DAY) * this.pxPerDay;
    const stepDays =
      [1, 7, 30, 91, 365, 1826, 3652].find((d) => d * this.pxPerDay >= 70) ??
      36525;
    const ticks = [];
    for (let t = from, n = 0; t <= to && n < 400; t += stepDays * DAY, n++)
      ticks.push(
        html`<span part="tick" data-css="inset-inline-start:${px(t)}px"
          >${
            this.tickFormat
              ? this.tickFormat(t)
              : this.formatDate(
                  t,
                  stepDays >= 365
                    ? { year: 'numeric' }
                    : stepDays >= 30
                      ? { month: 'short', year: '2-digit' }
                      : { month: 'short', day: 'numeric' },
                )
          }</span
        >`,
      );
    return html`<div part="axis" aria-hidden="true">${ticks}</div>`;
  }

  private canvas(items: WarTimelineItem[]) {
    const extent = this.extent(items);
    const [from] = extent;
    const flag = this.flags(items);
    const horizontal = this.orientation === 'horizontal';
    const px = (t: number) => ((t - from) / DAY) * this.pxPerDay;
    const side = horizontal ? 'inset-inline-start' : 'inset-block-start';
    const length = horizontal ? 'inline-size' : 'block-size';
    const groups: [string, WarTimelineItem[]][] = [];
    const key = this.groupBy || (this.groups ? 'group' : '');
    if (key) {
      const names = this.groups?.map((g) => g.id) ?? [
        ...new Set(items.map((i) => fieldText(i.source[key]))),
      ];
      for (const name of names)
        groups.push([
          this.groups?.find((g) => g.id === name)?.label ?? name,
          items.filter((i) => fieldText(i.source[key]) === name),
        ]);
    } else groups.push(['', items]);
    return html`<div part="canvas">
      ${this.scaled && this.axis && horizontal ? this.axisRow(extent) : nothing}
      ${
        this.scaled
          ? (this.bands ?? []).map(
              (band) =>
                html`<div
                  part="band"
                  data-css="${side}:${px(parseDate(band.from))}px;${length}:${px(parseDate(band.to)) - px(parseDate(band.from))}px;--_color:${band.color ?? ''}"
                >
                  ${band.label}
                </div>`,
            )
          : (this.bands ?? []).map(
              (band) =>
                html`<div part="badge">
                  ${band.label}: ${this.formatDate(parseDate(band.from))} –
                  ${this.formatDate(parseDate(band.to))}
                </div>`,
            )
      }
      ${groups.map(
        ([name, rows]) =>
          html`<div part="lane">
            ${name ? html`<div part="lane-title">${name}</div>` : nothing}
            ${this.scaled ? this.scaledList(rows, extent, flag) : this.evenList(rows, flag)}
          </div>`,
      )}
      ${
        this.scaled && this.showNow
          ? html`<div
              part="now"
              title=${this.text.now}
              data-css="${side}:${px(this.time)}px${horizontal ? '' : ';inline-size:100%;block-size:2px'}"
            ></div>`
          : nothing
      }
      ${
        this.preview &&
        (this.preview.mode === 'create' || this.preview.mode === 'range')
          ? html`<div
              part="window"
              data-css="${side}:${px(Math.min(this.preview.from, this.preview.from + this.preview.delta))}px;${length}:${(Math.abs(this.preview.delta) / DAY) * this.pxPerDay}px"
            ></div>`
          : this.range && this.scaled
            ? html`<div
                part="window"
                data-css="${side}:${px(parseDate(this.range.start))}px;${length}:${px(parseDate(this.range.end)) - px(parseDate(this.range.start))}px"
              ></div>`
            : nothing
      }
      ${
        this.links?.length
          ? html`<svg part="links" aria-hidden="true">
              <defs>
                <marker
                  id="${this.uid}-arrow"
                  viewBox="0 0 8 8"
                  refX="7"
                  refY="4"
                  markerWidth="5"
                  markerHeight="5"
                  orient="auto"
                >
                  <path d="M0 0L8 4L0 8Z"></path>
                </marker>
              </defs>
              <g></g>
            </svg>`
          : nothing
      }
    </div>`;
  }

  private minimap(items: WarTimelineItem[]) {
    const [from, to] = this.extent(items);
    const share = (t: number) => ((t - from) / (to - from)) * 100;
    const box = this.scroller;
    const horizontal = this.orientation === 'horizontal';
    const total = (horizontal ? box?.scrollWidth : box?.scrollHeight) || 1;
    const start =
      (horizontal ? Math.abs(box?.scrollLeft ?? 0) : (box?.scrollTop ?? 0)) /
      total;
    const size =
      ((horizontal ? box?.clientWidth : box?.clientHeight) || total) / total;
    return html`<div
      part="overview"
      aria-hidden="true"
      @click=${(event: MouseEvent) => {
        const rect = (event.currentTarget as Element).getBoundingClientRect();
        this.scrollToDate(
          from + ((event.clientX - rect.left) / rect.width) * (to - from),
        );
      }}
    >
      ${items.slice(0, 500).map((i) => html`<span data-css="inset-inline-start:${share(i.start)}%;inline-size:${share(i.end ?? i.start) - share(i.start)}%"></span>`)}
      <div
        part="lens"
        data-css="inset-inline-start:${start * 100}%;inline-size:${Math.min(1, size) * 100}%"
      ></div>
    </div>`;
  }

  private table(items: WarTimelineItem[]) {
    const t = this.text;
    return html`<table part="table">
      <caption>
        ${this.describe()}
      </caption>
      <thead>
        <tr>
          <th>${t.title}</th>
          <th>${t.date}</th>
          <th>${t.end}</th>
          <th>${t.type}</th>
          <th>${t.group}</th>
        </tr>
      </thead>
      <tbody>
        ${items.map(
          (i) =>
            html`<tr>
              <td>${this.iso(i.title)}</td>
              <td>${this.formatDate(i.start)}</td>
              <td>${i.end === undefined ? '' : this.formatDate(i.end)}</td>
              <td>${i.source.type}</td>
              <td>${i.source.group}</td>
            </tr>`,
        )}
      </tbody>
    </table>`;
  }

  private details(id: string, part: string) {
    const item = this.items_.find((i) => i.id === id);
    if (!item) return nothing;
    const e = item.source;
    return html`<div
      part=${part}
      role=${part === 'popover' ? 'tooltip' : 'region'}
      aria-label=${item.title}
    >
      <strong>${this.iso(item.title)}</strong>
      <div>${this.when(item)}</div>
      <slot name="tooltip"></slot>
      <div>${e.description}</div>
      ${Object.entries(e.meta ?? {}).map(([k, v]) => html`<div>${k}: ${v}</div>`)}
      ${part === 'popover' ? nothing : html`<button type="button" @click=${() => (this.value = '')}>${this.text.close}</button>`}
    </div>`;
  }

  protected override render() {
    const t = this.text;
    const items = this.visible();
    if (!items.some((i) => i.id === this.active))
      this.active =
        items.find((i) => i.id === this.value)?.id ?? items[0]?.id ?? '';
    const failure = this.error || this.failure;
    const label = this.label || t.timeline;
    const labelledby = this.getAttribute('aria-labelledby');
    const external = (names: string | null) =>
      (names ?? '')
        .split(/\s+/)
        .map(
          (id) =>
            id &&
            (this.getRootNode() as Document)
              .getElementById?.(id)
              ?.textContent?.trim(),
        )
        .filter(Boolean)
        .join(' ');
    const state = failure
      ? html`<div part="state" role="alert">
          ${t.error}: ${failure}
          <button type="button" @click=${() => this.retry()}>${t.retry}</button>
        </div>`
      : this.loading && !items.length
        ? html`<div part="state" role="status">
            <slot name="loading">${t.loading}</slot>
          </div>`
        : !items.length
          ? html`<div part="state"><slot name="empty">${t.empty}</slot></div>`
          : nothing;
    const main =
      state !== nothing
        ? state
        : this.dataTable
          ? this.table(items)
          : html`<div
                part="scroller"
                class=${this.animation ? 'animate' : ''}
                @scroll=${this.onScroll}
                @pointerdown=${this.onPointerDown}
                @pointermove=${this.onPointerMove}
                @pointerup=${this.onPointerUp}
                @pointercancel=${this.onPointerUp}
                @wheel=${(event: WheelEvent) => {
                  if (!this.scaled || !(event.ctrlKey || event.metaKey)) return;
                  event.preventDefault();
                  this.zoomTo(this.zoom * (event.deltaY < 0 ? 1.2 : 1 / 1.2));
                }}
              >
                ${this.canvas(items)}
              </div>
              ${this.overview ? this.minimap(items) : nothing}`;
    const menuItem = this.items_.find((i) => i.id === this.menu);
    return html`<div
        part="base"
        role="group"
        aria-label=${external(labelledby) || this.getAttribute('aria-label') || label}
        aria-description=${external(this.getAttribute('aria-describedby')) || this.describe()}
        aria-busy=${this.loading ? 'true' : 'false'}
        @keydown=${this.onKey}
      >
        ${
          this.toolbar
            ? html`<div part="toolbar">
                <input
                  type="search"
                  aria-label=${t.search}
                  placeholder=${t.search}
                  .value=${this.search}
                  @input=${(e: Event) => (this.search = (e.target as HTMLInputElement).value)}
                />
                ${
                  this.scaled
                    ? html`<button
                          type="button"
                          @click=${() => this.zoomTo(this.zoom * 1.5)}
                        >
                          ${t.zoomIn}
                        </button>
                        <button
                          type="button"
                          @click=${() => this.zoomTo(this.zoom / 1.5)}
                        >
                          ${t.zoomOut}
                        </button>
                        <button type="button" @click=${() => this.fit()}>
                          ${t.fit}
                        </button>`
                    : nothing
                }
                <button type="button" @click=${() => this.goToToday()}>
                  ${t.today}
                </button>
                ${(this.presets ?? []).map((p) => html`<button type="button" @click=${() => this.showDays(p.days)}>${p.label}</button>`)}
              </div>`
            : nothing
        }
        ${this.loading && items.length ? html`<div role="status">${t.loading}</div>` : nothing}
        ${
          this.showStats
            ? html`<div part="stats">
                ${this.plural(items.length)} ·
                ${Object.entries(this.getStats().byType)
                  .map(([k, v]) => `${k}: ${this.number(v)}`)
                  .join(' · ')}
              </div>`
            : nothing
        }
        <div class=${this.detailsPanel && this.value ? 'with-panel' : ''}>
          <div>${main}</div>
          ${this.detailsPanel && this.value ? this.details(this.value, 'panel') : nothing}
        </div>
        ${
          this.compare
            ? html`<div part="compare">
                <div part="lane-title">${this.compareLabel}</div>
                <div part="canvas">
                  ${this.evenList(buildItems(this.compare).items, () => [])}
                </div>
              </div>`
            : nothing
        }
        ${this.hovered && this.detail === 'tooltip' ? this.details(this.hovered, 'popover') : nothing}
        ${this.opened && this.detail === 'popover' ? this.details(this.opened, 'panel') : nothing}
        ${
          menuItem
            ? html`<div
                part="panel menu"
                role="menu"
                aria-label=${menuItem.title}
              >
                ${this.contextActions().map(
                  (action) =>
                    html`<button
                      type="button"
                      role="menuitem"
                      @click=${() => {
                        this.menu = '';
                        if (action.id === 'remove')
                          this.removeEvent(menuItem.id);
                        else if (action.id === 'edit')
                          this.editing = menuItem.id;
                        this.record('action', {
                          id: menuItem.id,
                          action: action.id,
                        });
                      }}
                    >
                      ${action.label}
                    </button>`,
                )}
                <button
                  type="button"
                  role="menuitem"
                  @click=${() => (this.menu = '')}
                >
                  ${t.close}
                </button>
              </div>`
            : nothing
        }
        ${this.textAlternative ? html`<p part="summary">${this.describe()}</p>` : nothing}
      </div>
      <div class="sr" role="status" aria-live=${this.announceLevel}>
        ${this.announcement}
      </div>`;
  }

  private contextActions(): WarTimelineAction[] {
    return [
      ...(this.editable ? [{ id: 'edit', label: this.text.edit }] : []),
      ...(this.deletable ? [{ id: 'remove', label: this.text.remove }] : []),
      ...(this.menuActions ?? []),
    ];
  }
}

defineWarElement('timeline', WarTimeline);

/** Registers a scoped copy of the element under another tag name. */
export function defineWarTimeline(
  tagName: string,
  registry: CustomElementRegistry = customElements,
): string {
  if (!registry.get(tagName))
    registry.define(tagName, class extends WarTimeline {});
  return tagName;
}

declare global {
  interface HTMLElementTagNameMap {
    'war-timeline': WarTimeline;
  }
}
