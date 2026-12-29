import { DEFAULT_BREAKPOINTS, normalizeBreakpoints } from './breakpoints.js';
import { parseLength } from './length.js';
import { parseAspectRatio } from './sizing.js';
import type { DayHeaderFormat, NowInput, WeekNumberRule } from './month.js';
import { isValidSlotMinutes, parseTime } from './time-grid.js';
import { EXTRA_CHECKS, EXTRA_DEFAULTS, type ExtraOptions } from './extra-options.js';
import type {
  DayCellContext,
  EventRenderContext,
  CollisionMode,
  OverflowMode,
} from './event-render.js';
import type { EventApi, EventInput, EventSourceInput } from './events.js';
import { parseDuration } from './events.js';

/** Option model, defaults and validation for WarCalendar. DOM-free. */

export type RegionName = 'header' | 'toolbar' | 'body' | 'footer';

/** Text (inserted as a text node, never parsed as HTML) or a DOM node. */
export type RegionContent = string | Node;

export interface RegionRenderContext {
  readonly region: RegionName;
  readonly calendar: unknown;
}

/**
 * Returns replacement content for a region, `undefined` for the default
 * content, or `null` to hide the region (ignored for the body).
 */
export type RegionRenderer = (
  context: RegionRenderContext,
) => RegionContent | null | undefined;

export interface WarCalendarOptions extends Partial<ExtraOptions> {
  label?: string;
  toolbarLabel?: string;
  /** Built-in toolbar layout (tokens: prev, next, today, title, views, or a custom button id); `null` keeps the toolbar empty. */
  toolbarLayout?: import('./toolbar.js').CalendarToolbarLayout | null;
  /** Layouts by minimum container width; the largest match wins over `toolbarLayout`. */
  toolbarLayouts?: readonly { minWidth: number; layout: import('./toolbar.js').CalendarToolbarLayout }[];
  /** Custom toolbar buttons referenced by id from the layout. */
  toolbarButtons?: readonly import('./toolbar.js').CalendarToolbarButton[];
  /** Views offered by the view switcher. */
  toolbarViews?: readonly ('month' | 'week' | 'day')[];
  /** View switcher presentation. */
  viewSwitcher?: 'buttons' | 'select';
  /** Custom title: a function of the visible range, or Intl options for the title date. */
  /** Intl options for the time inside events. */
  eventTimeFormat?: Intl.DateTimeFormatOptions | null;
  eventIcon?: ((event: import('./events.js').EventApi) => string | Node | null | undefined) | null;
  eventBadges?: ((event: import('./events.js').EventApi) => readonly string[] | null | undefined) | null;
  eventAriaLabel?: ((event: import('./events.js').EventApi, defaultLabel: string) => string) | null;
  eventDidMount?: ((info: { event: import('./events.js').EventApi; element: HTMLElement }) => void) | null;
  /** Generic label for events with `extendedProps.private`. */
  privateEventLabel?: string | null;
  cancelledEvents?: 'strike' | 'hide' | 'show';
  /** Orders events inside a cell or group. */
  eventOrder?: ((a: import('./events.js').EventApi, b: import('./events.js').EventApi) => number) | null;
  titleFormat?: ((range: { start: Date; end: Date; view: string }) => string) | null;
  /** Days moved by previous/next; `null` moves by the view length. */
  navigationStep?: number | null;
  /** Guard called before navigating; return false (or a promise of false) to block. */
  beforeNavigate?: ((nav: { source: string; from: Date; to: Date }) => boolean | Promise<boolean>) | null;
  /** Keyboard shortcuts on the body: PageUp/PageDown, T for today. */
  navShortcuts?: boolean;
  /** `datePicker` turns the toolbar title into a button that opens a jump popover. */
  titleAction?: 'none' | 'datePicker';
  /** What the jump popover picks. */
  pickerGranularity?: 'day' | 'month' | 'year';
  /** Closes the jump popover after a pick. */
  closeOnSelect?: boolean;
  /** Controlled date: navigation only emits `datechange`; the host sets this option to move. */
  date?: Date | string | null;
  /** Initial date when `date` is not controlled. */
  defaultDate?: Date | string | null;
  /** Controlled view: view buttons only emit `viewchange`. */
  controlledView?: boolean;
  /** Toolbar layout rendered in the footer region as a second toolbar. */
  footerToolbar?: import('./toolbar.js').CalendarToolbarLayout | null;
  footerToolbarLabel?: string;
  /** Shortcut that pins the toolbar region while scrolling (adds `toolbar` to `stickyRegions`). */
  stickyToolbar?: boolean;
  /** Replaces toolbar regions or the title, previous and next buttons; each receives the live toolbar context. */
  toolbarSlots?: import('./toolbar.js').CalendarToolbarSlots;
  /** Swipe left/right (reversed in RTL) on touch to move to the next or previous period. */
  swipeNavigation?: boolean;
  /** Pixels, or a percentage such as `'25%'` of the calendar width. */
  swipeThreshold?: number | string;
  /** Mouse wheel / trackpad navigation. */
  wheelNavigation?: boolean;
  wheelModifier?: 'none' | 'ctrl' | 'shift' | 'alt';
  /** Accumulated delta that triggers a navigation. */
  wheelThreshold?: number;
  /** Milliseconds during which further wheel navigation is ignored. */
  wheelCooldown?: number;
  navigationTransition?: 'none' | 'slide' | 'fade';
  /** Milliseconds. */
  transitionDuration?: number;
  respectReducedMotion?: boolean;
  /** Month dropdown labels. */
  monthSelectFormat?: 'long' | 'short' | 'numeric';
  /** Years offered: values under 1000 are offsets from today, larger ones absolute. */
  yearRange?: { from: number; to: number } | null;
  /** `decadeGrid` pages the jump popover year grid by 12 years. */
  yearPickerMode?: 'select' | 'decadeGrid';
  /** Latest and earliest navigable dates (`YYYY-MM-DD`), a shorthand over `validRange`. */
  minDate?: string | null;
  maxDate?: string | null;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  showHeader?: boolean;
  showToolbar?: boolean;
  /** The body cannot be hidden; `false` is ignored and logs a warning. */
  showBody?: boolean;
  showFooter?: boolean;
  headerContent?: RegionContent | null;
  toolbarContent?: RegionContent | null;
  footerContent?: RegionContent | null;
  renderRegion?: RegionRenderer | null;
  view?: 'month' | 'week' | 'day';
  /** Replaces the grid with a year, quarter or agenda view (or `null` for the `view` grid). */
  periodView?: 'year' | 'quarter' | 'agenda' | 'multimonth' | 'resources' | 'picker' | 'heatmap' | 'multiweek' | null;
  /** Mini months: custom day content. */
  miniDayContent?: ((ctx: { date: string; count: number }) => string | Node | null) | null;
  /** Mini months: custom month header content. */
  miniHeaderContent?: ((ctx: { month: number; year: number; title: string }) => string | Node | null) | null;
  /** Multi-month layout: grid, or a horizontal strip that snaps to months. */
  multiMonthLayout?: 'grid' | 'strip';
  /** Agenda: loads detail text on first expansion. */
  agendaDetailLoader?: ((event: import('./events.js').EventApi) => string | Promise<string>) | null;
  /** Agenda: show a loading or error state. */
  agendaState?: 'ready' | 'loading' | 'error';
  /** Agenda: render only this many rows at first (virtualised in steps). */
  agendaRowLimit?: number | null;
  /** Agenda: mirrors the layout for right-to-left languages and stacks time above title when compact. */
  agendaDirection?: 'auto' | 'ltr' | 'rtl';
  /** Picker: selection mode. */
  pickerMode?: 'single' | 'multiple' | 'range' | 'week';
  /** Picker: months shown side by side. */
  pickerMonths?: number;
  /** Picker: earliest and latest pickable `YYYY-MM-DD`. */
  pickerMin?: string | null;
  pickerMax?: string | null;
  pickerDisabled?: ((date: Date) => boolean) | null;
  /** Picker: allow clearing with Escape or `clearPicker()`. */
  pickerClearable?: boolean;
  /** Picker: `instant` commits each pick, `apply` waits for `applyPicker()`. */
  pickerCommit?: 'instant' | 'apply';
  /** Picker: link month panels so they move together. */
  pickerLinked?: boolean;
  pickerMinDays?: number | null;
  pickerMaxDays?: number | null;
  /** Resource view: the resources (rows) of the timeline. */
  resources?: readonly import('./resources.js').CalendarResource[];
  /** Resource view: title filter. */
  resourceFilter?: string;
  /** Resource view: group rows by the `group` field. */
  resourceGroupBy?: boolean;
  /** Resource view: sort rows by order then title. */
  resourceSort?: boolean;
  /** Resource view: width in px of the label pane (clamped 120-480). */
  resourcePaneWidth?: number;
  /** Resource view: custom label content. */
  resourceLabelContent?: ((resource: import('./resources.js').CalendarResource) => string | Node) | null;
  /** Resource view: extra columns, each showing `extendedProps[key]`. */
  resourceColumns?: readonly { key: string; title: string }[];
  /** Resource view: zoom of the header tiers. */
  resourceZoom?: 'day' | 'week' | 'month';
  /** Resource view: refuse moves that overlap events on the target resource. */
  resourceAllowOverlap?: boolean;
  /** Resource view: events shown as blocked-time backgrounds when `display` is `background`. */
  resourceBackgroundEvents?: boolean;
  /** Resource view: loads resources, sync or async; used when `resources` is empty. */
  resourcesSource?: (() => readonly import('./resources.js').CalendarResource[] | Promise<readonly import('./resources.js').CalendarResource[]>) | null;
  /** Resource view with several days: group columns by date or by resource. */
  resourceColumnMode?: 'date-first' | 'resource-first';
  /** Resource view: render only the rows near the viewport (`rowHeight` px each). */
  resourceVirtual?: { scrollTop: number; height: number; rowHeight: number; overscan?: number } | null;
  /** Resource view: layout, rows (`timeline`) or one column per resource (`columns`). */
  resourceLayout?: 'timeline' | 'columns';
  /** Mini-month columns of year, quarter and multi-month views; `null` fits to the width. */
  yearColumns?: number | null;
  /** Months shown by the multi-month view. */
  multiMonthCount?: number;
  /** Week rows of the `multiweek` period view. */
  multiWeekCount?: number;
  /** Mini months: show ISO week numbers. */
  miniWeekNumbers?: boolean;
  /** Mini months: show days of neighbouring months. */
  miniAdjacentDays?: boolean;
  /** Mini months: always six rows. */
  miniFixedRows?: boolean;
  /** Agenda: text shown when the range has no events. */
  agendaEmptyContent?: string | null;
  /** Agenda: custom event row content. */
  agendaEventContent?: ((event: import('./events.js').EventApi) => string | Node) | null;
  /** Agenda: custom group header content. */
  agendaGroupContent?: ((group: { start: Date; count: number }) => string | Node) | null;
  /** Agenda: rows expand in place (one or many at once). */
  agendaExpandable?: 'none' | 'single' | 'multiple';
  /** Agenda: dim past events, mark today and the now divider. */
  agendaMarkToday?: boolean;
  /** Agenda: keep each group header pinned while its events scroll. */
  agendaStickyHeaders?: boolean;
  /** Agenda: force 12-hour (`true`) or 24-hour (`false`) times; `null` follows the locale. */
  agendaHour12?: boolean | null;
  /** Month (1-12) the fiscal year starts in; drives quarter titles. */
  fiscalYearStartMonth?: number;
  /** Agenda view: how events are grouped. */
  agendaGroupBy?: 'day' | 'week' | 'month';
  /** Agenda view: days covered from the view date. */
  agendaDays?: number;
  /** Year and quarter views: shade days by event count. */
  heatmap?: boolean;
  /** Time-grid views: extra IANA zones shown next to the hour labels. */
  secondaryTimeZones?: readonly { timeZone: string; label?: string }[] | null;
  /** Month view only: always render six week rows. */
  fixedWeeks?: boolean;
  /** Month view: `'fixed'` always renders six weeks, `'dynamic'` only as many as the month needs. Overrides `fixedWeeks`. */
  weeksMode?: 'fixed' | 'dynamic' | null;
  /** First weekday (0 = Sunday); `null` uses the locale default. Clamped to 0-6. */
  firstDay?: number | null;
  /** BCP 47 tag; `null` uses the runtime locale. Unknown tags fall back to `en-US`. */
  locale?: string | null;
  /** Month: a width. Week and day: Intl options or a formatter. */
  dayHeaderFormat?: DayHeaderFormat | Intl.DateTimeFormatOptions | ((date: Date) => string);
  /** Month view: render days of the previous and next month. */
  showAdjacentDays?: boolean;
  adjacentDaysStyle?: 'normal' | 'dimmed';
  /** What activating a leading/trailing day does besides `dateclick`. */
  adjacentDayClickAction?: 'navigate' | 'select' | 'none';
  /** What activating a week number does: nothing, select the row, or open the week view. */
  weekNumberAction?: 'none' | 'select' | 'navigate';
  /** Weekdays (0 = Sunday) that get the weekend class. */
  weekendDays?: number[];
  /** Mark days before today with the past class. */
  highlightPast?: boolean;
  /** Overrides the current time; may be a function. */
  now?: NowInput;
  weekNumbers?: boolean;
  weekNumberRule?: WeekNumberRule;
  /** Used when `weekNumberRule` is `'custom'`; receives the row start date. */
  weekNumberCalculation?: ((start: Date) => string | number) | null;
  /** Text placed before each week number, e.g. `'KW '`. */
  weekNumberFormat?: string;
  /** Weekdays (0 = Sunday) that are not rendered. Hiding all seven is rejected. */
  hiddenDays?: number[];
  weekendsVisible?: boolean;
  keyboardNavigation?: boolean;
  /** Shift+PageUp / Shift+PageDown move by a year. */
  yearJumpKeys?: boolean;
  sizing?: 'fixed' | 'auto' | 'fill' | 'aspect';
  /** Number (px) or CSS length; used by the fixed mode. */
  width?: number | string | null;
  height?: number | string | null;
  /** Number or `'w/h'` string; used by the aspect mode. */
  aspectRatio?: number | string;
  aspectTarget?: 'root' | 'body';
  minWidth?: number | string | null;
  maxWidth?: number | string | null;
  minHeight?: number | string | null;
  maxHeight?: number | string | null;
  /** Name to min width (px), or an ordered list of `{ name, min }`. */
  breakpoints?: Record<string, number> | { name: string; min: number }[];
  breakpointSource?: 'container' | 'viewport';
  /** Breakpoint used when no measurement is possible (no window). */
  initialBreakpoint?: string | null;
  /** Per-breakpoint option overrides, keyed by breakpoint name. */
  responsive?: Record<string, Record<string, unknown>>;
  stickyHeader?: boolean;
  stickyHeaderShadow?: boolean;
  stickyTarget?: 'body' | 'page' | HTMLElement;
  stickyOffset?: number | string | (() => number);
  stickyRegions?: ('header' | 'toolbar' | 'columns')[];
  /** Time (`'HH:MM'`) the week and day views scroll to on mount. */
  initialScrollTime?: string | null;
  scrollPreservation?: 'time' | 'pixel' | 'reset';
  /** Minutes per slot of the week and day views; must divide 1440. */
  slotMinutes?: number;
  /** Height of one slot in px. */
  slotHeight?: number;
  /** On destroy, restore the host's original children and attributes. */
  restoreHost?: boolean;
  /** 'measure-then-show' measures before the first paint; 'immediate' measures on the first frame. */
  visibilityStrategy?: 'measure-then-show' | 'immediate';
  /** Size used when the host reports no size at mount. */
  initialWidth?: number | null;
  initialHeight?: number | null;
  /** Show a skeleton while `whenReady` is pending (after placeholderMinDuration). */
  placeholder?: boolean | ((size: { width: number; height: number }) => Node);
  /** Milliseconds to wait before the skeleton may appear. */
  placeholderMinDuration?: number;
  /** Resolves when asynchronous body content is ready. */
  whenReady?: (() => Promise<unknown>) | null;
  /** Follow container and window size changes automatically. */
  autoResize?: boolean;
  /** Milliseconds the size must stay stable before a layout pass (0 = once per frame). */
  resizeDebounce?: number;
  density?: 'compact' | 'normal' | 'standard' | 'comfortable';
  /** Extra class added to the root for theme hooks. */
  themeClass?: string | null;
  direction?: 'ltr' | 'rtl' | 'auto';
  /** Skip layout while the host has no size and run it once it becomes visible. */
  deferLayoutWhenHidden?: boolean;
  /** Prefix of the generated instance id. */
  idPrefix?: string;
  printMode?: 'auto' | 'manual';
  printHideToolbar?: boolean;
  /** Inline events (CALE-A09-F01). */
  events?: EventInput[];
  /** Event sources: arrays, functions, JSON feeds, ICS text or adapters. */
  eventSources?: EventSourceInput[];
  defaultAllDay?: boolean | null;
  /** Milliseconds or `'HH:MM'`. */
  defaultTimedEventDuration?: number | string;
  /** Days. */
  defaultAllDayEventDuration?: number;
  forceEventDuration?: boolean;
  /** `'local'`, `'UTC'` or an IANA zone such as `'Asia/Tokyo'`; the grid shows that zone's wall clock. */
  timeZone?: string;
  eventDataTransform?: ((raw: EventInput) => EventInput | null | undefined) | null;
  dateParser?: ((value: string) => Date | number | null | undefined) | null;
  autoContrastText?: boolean;
  /** Drop events that share an id and start across sources. */
  dedupeEvents?: boolean;
  cacheFetches?: boolean;
  /** Month: lanes per day before "+n more"; `'auto'` fits the cell height. */
  maxEventsPerDay?: number | 'auto' | null;
  overflowMode?: OverflowMode;
  dayCellContent?: ((context: DayCellContext) => string | Node | null | undefined) | null;
  dayCellClassNames?: ((context: DayCellContext) => string | string[] | null | undefined) | null;
  dayCellStyle?: ((context: DayCellContext) => Record<string, string> | null | undefined) | null;
  eventContent?: ((context: EventRenderContext) => string | Node | null | undefined) | null;
  eventClick?: ((event: EventApi, element: HTMLElement) => void) | null;
  eventCollision?: CollisionMode;
  maxEventColumns?: number | null;
  eventMinHeight?: number;
  allDaySlot?: boolean;
  allDayMaxRows?: number | null;
  nowIndicator?: boolean;
  /** Show the layout overlay (requires `enableLayoutDebug()` from layout-debug). */
  debugLayout?: boolean;
}

export type ResolvedWarCalendarOptions = Readonly<Required<WarCalendarOptions>> & {
  readonly showBody: true;
};

const defaults: ResolvedWarCalendarOptions = {
  label: 'Calendar',
  toolbarLabel: 'Calendar toolbar',
  toolbarLayout: null,
  toolbarLayouts: [],
  toolbarButtons: [],
  toolbarViews: ['month', 'week', 'day'],
  viewSwitcher: 'buttons',
  titleFormat: null,
  eventTimeFormat: null,
  eventIcon: null,
  eventBadges: null,
  eventAriaLabel: null,
  eventDidMount: null,
  privateEventLabel: null,
  cancelledEvents: 'strike',
  eventOrder: null,
  navigationStep: null,
  beforeNavigate: null,
  navShortcuts: false,
  titleAction: 'none',
  pickerGranularity: 'day',
  closeOnSelect: true,
  date: null,
  defaultDate: null,
  controlledView: false,
  footerToolbar: null,
  footerToolbarLabel: 'Calendar actions',
  stickyToolbar: false,
  toolbarSlots: {},
  swipeNavigation: false,
  swipeThreshold: 50,
  wheelNavigation: false,
  wheelModifier: 'alt',
  wheelThreshold: 60,
  wheelCooldown: 400,
  navigationTransition: 'none',
  transitionDuration: 250,
  respectReducedMotion: true,
  monthSelectFormat: 'long',
  yearRange: null,
  yearPickerMode: 'select',
  minDate: null,
  maxDate: null,
  headingLevel: 2,
  showHeader: true,
  showToolbar: true,
  showBody: true,
  showFooter: true,
  headerContent: null,
  toolbarContent: null,
  footerContent: null,
  renderRegion: null,
  view: 'month',
  periodView: null,
  miniDayContent: null,
  miniHeaderContent: null,
  multiMonthLayout: 'grid',
  agendaDetailLoader: null,
  agendaState: 'ready',
  agendaRowLimit: null,
  agendaDirection: 'auto',
  pickerMode: 'single',
  pickerMonths: 1,
  pickerMin: null,
  pickerMax: null,
  pickerDisabled: null,
  pickerClearable: true,
  pickerCommit: 'instant',
  pickerLinked: true,
  pickerMinDays: null,
  pickerMaxDays: null,
  resources: [],
  resourceFilter: '',
  resourceGroupBy: false,
  resourceSort: false,
  resourcePaneWidth: 240,
  resourceLabelContent: null,
  resourceColumns: [],
  resourceZoom: 'day',
  resourceAllowOverlap: true,
  resourceBackgroundEvents: true,
  resourcesSource: null,
  resourceColumnMode: 'date-first',
  resourceVirtual: null,
  resourceLayout: 'timeline',
  yearColumns: null,
  multiMonthCount: 3,
  multiWeekCount: 2,
  miniWeekNumbers: false,
  miniAdjacentDays: false,
  miniFixedRows: false,
  agendaEmptyContent: null,
  agendaEventContent: null,
  agendaGroupContent: null,
  agendaExpandable: 'none',
  agendaMarkToday: false,
  agendaStickyHeaders: true,
  agendaHour12: null,
  fiscalYearStartMonth: 1,
  agendaGroupBy: 'day',
  agendaDays: 30,
  heatmap: false,
  secondaryTimeZones: null,
  fixedWeeks: false,
  weeksMode: null,
  firstDay: null,
  locale: null,
  dayHeaderFormat: 'short',
  showAdjacentDays: true,
  adjacentDaysStyle: 'dimmed',
  adjacentDayClickAction: 'none',
  weekNumberAction: 'none',
  weekendDays: [0, 6],
  highlightPast: false,
  now: null,
  weekNumbers: false,
  weekNumberRule: 'iso',
  weekNumberCalculation: null,
  weekNumberFormat: '',
  hiddenDays: [],
  weekendsVisible: true,
  keyboardNavigation: true,
  yearJumpKeys: true,
  sizing: 'fill',
  width: 600,
  height: 400,
  aspectRatio: 1.35,
  aspectTarget: 'root',
  minWidth: null,
  maxWidth: null,
  minHeight: null,
  maxHeight: null,
  breakpoints: DEFAULT_BREAKPOINTS,
  breakpointSource: 'container',
  initialBreakpoint: null,
  responsive: {},
  stickyHeader: true,
  stickyHeaderShadow: true,
  stickyTarget: 'body',
  stickyOffset: 0,
  stickyRegions: ['columns'],
  initialScrollTime: null,
  scrollPreservation: 'time',
  slotMinutes: 30,
  slotHeight: 24,
  restoreHost: false,
  visibilityStrategy: 'measure-then-show',
  initialWidth: null,
  initialHeight: null,
  placeholder: false,
  placeholderMinDuration: 100,
  whenReady: null,
  autoResize: true,
  resizeDebounce: 0,
  density: 'normal',
  themeClass: null,
  direction: 'auto',
  deferLayoutWhenHidden: false,
  idPrefix: 'war-cal',
  printMode: 'manual',
  printHideToolbar: true,
  debugLayout: false,
  events: [],
  eventSources: [],
  defaultAllDay: null,
  defaultTimedEventDuration: 3_600_000,
  defaultAllDayEventDuration: 1,
  forceEventDuration: false,
  timeZone: 'local',
  eventDataTransform: null,
  dateParser: null,
  autoContrastText: true,
  dedupeEvents: false,
  cacheFetches: true,
  maxEventsPerDay: null,
  overflowMode: 'popover',
  dayCellContent: null,
  dayCellClassNames: null,
  dayCellStyle: null,
  eventContent: null,
  eventClick: null,
  eventCollision: 'side-by-side',
  maxEventColumns: null,
  eventMinHeight: 16,
  allDaySlot: true,
  allDayMaxRows: null,
  nowIndicator: false,
  ...EXTRA_DEFAULTS,
};

export const DEFAULT_OPTIONS: ResolvedWarCalendarOptions = Object.freeze(defaults);

type Check = (value: unknown) => { value: unknown } | string;
const ok = (value: unknown) => ({ value });
const bool: Check = (v) => ok(Boolean(v));
const oneOf =
  (...allowed: unknown[]): Check =>
  (v) =>
    allowed.includes(v) ? ok(v) : `must be one of ${allowed.map(String).join(', ')}`;
const lengthOrNull: Check = (v) =>
  v === null || parseLength(v) ? ok(v) : 'must be a non-negative number or CSS length';
const content: Check = (v) => ok(v);
const fnOrNull: Check = (v) =>
  v === null || typeof v === 'function' ? ok(v) : 'must be a function or null';

const weekdays =
  (rejectAll: boolean): Check =>
  (v) => {
    if (
      !Array.isArray(v) ||
      !v.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)
    ) {
      return 'must be a list of weekdays from 0 to 6';
    }
    const unique = [...new Set(v as number[])];
    return rejectAll && unique.length >= 7
      ? 'cannot hide all seven weekdays'
      : ok(unique);
  };

const CHECKS: Readonly<Record<string, Check>> = {
  label: (v) => ok(String(v)),
  toolbarLabel: (v) => ok(String(v)),
  toolbarLayout: (v) => (v === null || (typeof v === 'object' && !Array.isArray(v)) ? ok(v) : 'must be null or { start, center, end }'),
  toolbarLayouts: (v) => (Array.isArray(v) ? ok(v) : 'must be a list'),
  toolbarButtons: (v) => (Array.isArray(v) && v.every((b) => b && typeof (b as { id?: unknown }).id === 'string') ? ok(v) : 'must be a list of buttons with an id'),
  toolbarViews: (v) => (Array.isArray(v) && v.every((x) => x === 'month' || x === 'week' || x === 'day') ? ok(v) : 'must list month, week or day'),
  viewSwitcher: oneOf('buttons', 'select'),
  titleFormat: fnOrNull,
  eventTimeFormat: (v) => (v === null || (typeof v === 'object' && !Array.isArray(v)) ? ok(v) : 'must be null or Intl options'),
  eventIcon: fnOrNull,
  eventBadges: fnOrNull,
  eventAriaLabel: fnOrNull,
  eventDidMount: fnOrNull,
  privateEventLabel: (v) => (v === null || typeof v === 'string' ? ok(v) : 'must be a string or null'),
  cancelledEvents: oneOf('strike', 'hide', 'show'),
  eventOrder: fnOrNull,
  navigationStep: (v) => (v === null || (typeof v === 'number' && Number.isInteger(v) && v >= 1) ? ok(v) : 'must be null or a whole number of days'),
  beforeNavigate: fnOrNull,
  navShortcuts: bool,
  titleAction: oneOf('none', 'datePicker'),
  pickerGranularity: oneOf('day', 'month', 'year'),
  closeOnSelect: bool,
  date: (v) => (v === null || v instanceof Date || typeof v === 'string' ? ok(v) : 'must be null, a Date or an ISO string'),
  defaultDate: (v) => (v === null || v instanceof Date || typeof v === 'string' ? ok(v) : 'must be null, a Date or an ISO string'),
  controlledView: bool,
  footerToolbar: (v) => (v === null || (typeof v === 'object' && !Array.isArray(v)) ? ok(v) : 'must be null or { start, center, end }'),
  footerToolbarLabel: (v) => ok(String(v)),
  stickyToolbar: bool,
  toolbarSlots: (v) => (v && typeof v === 'object' && !Array.isArray(v) ? ok(v) : 'must be an object of functions'),
  swipeNavigation: bool,
  swipeThreshold: (v) => ((typeof v === 'number' && v >= 0) || (typeof v === 'string' && /^\d+(\.\d+)?%$/.test(v)) ? ok(v) : 'must be pixels or a percentage string'),
  wheelNavigation: bool,
  wheelModifier: oneOf('none', 'ctrl', 'shift', 'alt'),
  wheelThreshold: (v) => (typeof v === 'number' && v > 0 ? ok(v) : 'must be a positive number'),
  wheelCooldown: (v) => (typeof v === 'number' && v >= 0 ? ok(v) : 'must be a number of milliseconds'),
  navigationTransition: oneOf('none', 'slide', 'fade'),
  transitionDuration: (v) => (typeof v === 'number' && v >= 0 ? ok(v) : 'must be a number of milliseconds'),
  respectReducedMotion: bool,
  monthSelectFormat: oneOf('long', 'short', 'numeric'),
  yearRange: (v) => (v === null || (typeof v === 'object' && Number.isFinite((v as { from?: number }).from) && Number.isFinite((v as { to?: number }).to)) ? ok(v) : 'must be null or { from, to }'),
  yearPickerMode: oneOf('select', 'decadeGrid'),
  minDate: (v) => (v === null || (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) ? ok(v) : 'must be null or YYYY-MM-DD'),
  maxDate: (v) => (v === null || (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) ? ok(v) : 'must be null or YYYY-MM-DD'),
  headingLevel: (v) =>
    [1, 2, 3, 4, 5, 6].includes(v as number)
      ? ok(v)
      : (() => {
          throw new RangeError('WarCalendar: headingLevel must be an integer from 1 to 6.');
        })(),
  showHeader: bool,
  showToolbar: bool,
  showFooter: bool,
  headerContent: content,
  toolbarContent: content,
  footerContent: content,
  renderRegion: content,
  view: oneOf('month', 'week', 'day'),
  periodView: oneOf('year', 'quarter', 'agenda', 'multimonth', 'resources', 'picker', 'heatmap', 'multiweek', null),
  miniDayContent: fnOrNull,
  miniHeaderContent: fnOrNull,
  multiMonthLayout: oneOf('grid', 'strip'),
  agendaDetailLoader: fnOrNull,
  agendaState: oneOf('ready', 'loading', 'error'),
  agendaRowLimit: (v) => (v === null || (typeof v === 'number' && Number.isInteger(v) && v >= 1) ? ok(v) : 'must be null or a whole number, 1 or more'),
  agendaDirection: oneOf('auto', 'ltr', 'rtl'),
  pickerMode: oneOf('single', 'multiple', 'range', 'week'),
  pickerMonths: (v) => (typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 12 ? ok(v) : 'must be a whole number from 1 to 12'),
  pickerMin: (v) => (v === null || (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) ? ok(v) : 'must be null or YYYY-MM-DD'),
  pickerMax: (v) => (v === null || (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) ? ok(v) : 'must be null or YYYY-MM-DD'),
  pickerDisabled: fnOrNull,
  pickerClearable: bool,
  pickerCommit: oneOf('instant', 'apply'),
  pickerLinked: bool,
  pickerMinDays: (v) => (v === null || (typeof v === 'number' && v >= 1) ? ok(v) : 'must be null or 1 or more'),
  pickerMaxDays: (v) => (v === null || (typeof v === 'number' && v >= 1) ? ok(v) : 'must be null or 1 or more'),
  resources: (v) =>
    Array.isArray(v) && v.every((r) => r && typeof (r as { id?: unknown }).id === 'string') ? ok(v) : 'must be a list of { id, title } objects',
  resourceFilter: (v) => (typeof v === 'string' ? ok(v) : 'must be a string'),
  resourceGroupBy: bool,
  resourceSort: bool,
  resourcePaneWidth: (v) => (typeof v === 'number' && Number.isFinite(v) ? ok(Math.min(480, Math.max(120, v))) : 'must be a number'),
  resourceLabelContent: fnOrNull,
  resourceColumns: (v) => (Array.isArray(v) && v.every((c) => c && typeof (c as { key?: unknown }).key === 'string') ? ok(v) : 'must be a list of { key, title }'),
  resourceZoom: oneOf('day', 'week', 'month'),
  resourceAllowOverlap: bool,
  resourceBackgroundEvents: bool,
  resourcesSource: fnOrNull,
  resourceColumnMode: oneOf('date-first', 'resource-first'),
  resourceVirtual: (v) =>
    v === null ||
    (typeof v === 'object' && v !== null && [(v as { rowHeight?: unknown }).rowHeight, (v as { height?: unknown }).height].every((n) => typeof n === 'number' && n > 0))
      ? ok(v)
      : 'must be null or { scrollTop, height, rowHeight }',
  resourceLayout: oneOf('timeline', 'columns'),
  yearColumns: (v) =>
    v === null || (typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 12) ? ok(v) : 'must be null or a whole number from 1 to 12',
  multiWeekCount: (v) => (typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 52 ? ok(v) : 'must be a whole number of weeks from 1 to 52'),
  multiMonthCount: (v) =>
    typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 36 ? ok(v) : 'must be a whole number from 1 to 36',
  miniWeekNumbers: bool,
  miniAdjacentDays: bool,
  miniFixedRows: bool,
  agendaEmptyContent: (v) => (v === null || typeof v === 'string' ? ok(v) : 'must be a string or null'),
  agendaEventContent: fnOrNull,
  agendaGroupContent: fnOrNull,
  agendaExpandable: oneOf('none', 'single', 'multiple'),
  agendaMarkToday: bool,
  agendaStickyHeaders: bool,
  agendaHour12: (v) => (v === null || typeof v === 'boolean' ? ok(v) : 'must be a boolean or null'),
  fiscalYearStartMonth: (v) =>
    typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 12 ? ok(v) : 'must be a whole month from 1 to 12',
  agendaGroupBy: oneOf('day', 'week', 'month'),
  agendaDays: (v) =>
    typeof v === 'number' && Number.isInteger(v) && v >= 1 ? ok(v) : 'must be a whole number of days, 1 or more',
  heatmap: bool,
  secondaryTimeZones: (v) =>
    v === null ||
    (Array.isArray(v) && v.every((z) => z && typeof (z as { timeZone?: unknown }).timeZone === 'string'))
      ? ok(v)
      : 'must be null or a list of { timeZone } objects',
  fixedWeeks: bool,
  weeksMode: oneOf('fixed', 'dynamic', null),
  firstDay: (v) =>
    v === null
      ? ok(v)
      : typeof v === 'number' && Number.isFinite(v)
        ? ok(Math.min(6, Math.max(0, Math.trunc(v))))
        : 'must be a number from 0 to 6 or null',
  locale: (v) =>
    v === null || typeof v === 'string' ? ok(v) : 'must be a string or null',
  dayHeaderFormat: (v) =>
    v === 'narrow' || v === 'short' || v === 'long' || typeof v === 'function' || (typeof v === 'object' && v !== null)
      ? ok(v)
      : 'must be "narrow", "short", "long", Intl options or a function',
  showAdjacentDays: bool,
  adjacentDaysStyle: oneOf('normal', 'dimmed'),
  adjacentDayClickAction: oneOf('navigate', 'select', 'none'),
  weekNumberAction: oneOf('none', 'select', 'navigate'),
  weekendDays: weekdays(false),
  highlightPast: bool,
  now: (v) =>
    v === null ||
    typeof v === 'function' ||
    !Number.isNaN(new Date(v as Date).getTime())
      ? ok(v)
      : 'must be a date, timestamp, function or null',
  weekNumbers: bool,
  weekNumberRule: oneOf('iso', 'locale', 'custom'),
  weekNumberCalculation: (v) =>
    v === null || typeof v === 'function'
      ? ok(v)
      : 'must be a function or null',
  weekNumberFormat: (v) => ok(String(v)),
  hiddenDays: weekdays(true),
  weekendsVisible: bool,
  keyboardNavigation: bool,
  yearJumpKeys: bool,
  sizing: oneOf('fixed', 'auto', 'fill', 'aspect'),
  width: lengthOrNull,
  height: lengthOrNull,
  aspectRatio: (v) =>
    parseAspectRatio(v) === null ? 'must be a positive number or a "w/h" string' : ok(v),
  aspectTarget: oneOf('root', 'body'),
  minWidth: lengthOrNull,
  maxWidth: lengthOrNull,
  minHeight: lengthOrNull,
  maxHeight: lengthOrNull,
  breakpoints: (v) => {
    normalizeBreakpoints(v as Record<string, number>);
    return ok(v);
  },
  breakpointSource: oneOf('container', 'viewport'),
  initialBreakpoint: (v) => (v === null || typeof v === 'string' ? ok(v) : 'must be a string or null'),
  responsive: (v) =>
    typeof v === 'object' && v !== null ? ok(v) : 'must be an object',
  stickyHeader: bool,
  stickyHeaderShadow: bool,
  stickyTarget: (v) =>
    v === 'body' || v === 'page' || (typeof v === 'object' && v !== null && (v as Node).nodeType === 1)
      ? ok(v)
      : 'must be "body", "page" or an element',
  stickyOffset: (v) =>
    typeof v === 'function' || parseLength(v) ? ok(v) : 'must be a number, CSS length or function',
  stickyRegions: (v) =>
    Array.isArray(v) && v.every((r) => r === 'header' || r === 'toolbar' || r === 'columns')
      ? ok([...(v as string[])])
      : 'must list header, toolbar or columns',
  initialScrollTime: (v) =>
    v === null || parseTime(v) !== null ? ok(v) : 'must be "HH:MM" or null',
  scrollPreservation: oneOf('time', 'pixel', 'reset'),
  slotMinutes: (v) => (isValidSlotMinutes(v) ? ok(v) : 'must be a whole number of minutes that divides 1440'),
  restoreHost: bool,
  visibilityStrategy: oneOf('measure-then-show', 'immediate'),
  initialWidth: (v) => (v === null || (typeof v === 'number' && v >= 0) ? ok(v) : 'must be a non-negative number or null'),
  initialHeight: (v) => (v === null || (typeof v === 'number' && v >= 0) ? ok(v) : 'must be a non-negative number or null'),
  placeholder: (v) => (typeof v === 'boolean' || typeof v === 'function' ? ok(v) : 'must be a boolean or a function'),
  placeholderMinDuration: (v) => (typeof v === 'number' && v >= 0 ? ok(v) : 'must be a non-negative number'),
  whenReady: (v) => (v === null || typeof v === 'function' ? ok(v) : 'must be a function or null'),
  autoResize: bool,
  resizeDebounce: (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? ok(v) : 'must be a non-negative number'),
  density: oneOf('compact', 'normal', 'standard', 'comfortable'),
  themeClass: (v) => (v === null || typeof v === 'string' ? ok(v) : 'must be a string or null'),
  direction: oneOf('ltr', 'rtl', 'auto'),
  deferLayoutWhenHidden: bool,
  idPrefix: (v) => (typeof v === 'string' && v !== '' ? ok(v) : 'must be a non-empty string'),
  printMode: oneOf('auto', 'manual'),
  printHideToolbar: bool,
  debugLayout: bool,
  events: (v) => (Array.isArray(v) ? ok((v as unknown[]).slice()) : 'must be an array'),
  eventSources: (v) => (Array.isArray(v) ? ok((v as unknown[]).slice()) : 'must be an array'),
  defaultAllDay: (v) => (v === null || typeof v === 'boolean' ? ok(v) : 'must be a boolean or null'),
  defaultTimedEventDuration: (v) => {
    const ms = parseDuration(v);
    return ms !== null && ms >= 0 ? ok(ms) : 'must be a non-negative duration (ms or "HH:MM")';
  },
  defaultAllDayEventDuration: (v) =>
    typeof v === 'number' && v >= 1 ? ok(Math.floor(v)) : 'must be a whole number of days, 1 or more',
  forceEventDuration: bool,
  timeZone: (v) => {
    if (v === 'local' || v === 'UTC') return ok(v);
    if (typeof v !== 'string') return 'must be local, UTC or an IANA zone';
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: v });
      return ok(v);
    } catch {
      return 'must be local, UTC or a valid IANA zone';
    }
  },
  eventDataTransform: fnOrNull,
  dateParser: fnOrNull,
  autoContrastText: bool,
  dedupeEvents: bool,
  cacheFetches: bool,
  maxEventsPerDay: (v) =>
    v === null || v === 'auto' || (typeof v === 'number' && Number.isInteger(v) && v >= 0)
      ? ok(v)
      : 'must be null, "auto" or a non-negative integer',
  overflowMode: oneOf('popover', 'expand', 'scroll'),
  dayCellContent: fnOrNull,
  dayCellClassNames: fnOrNull,
  dayCellStyle: fnOrNull,
  eventContent: fnOrNull,
  eventClick: fnOrNull,
  eventCollision: oneOf('side-by-side', 'cascade', 'stack'),
  maxEventColumns: (v) =>
    v === null || (typeof v === 'number' && Number.isInteger(v) && v >= 1) ? ok(v) : 'must be null or an integer of 1 or more',
  eventMinHeight: (v) => (typeof v === 'number' && v >= 0 ? ok(v) : 'must be a non-negative number'),
  allDaySlot: bool,
  allDayMaxRows: (v) =>
    v === null || (typeof v === 'number' && Number.isInteger(v) && v >= 0) ? ok(v) : 'must be null or a non-negative integer',
  nowIndicator: bool,
  slotHeight: (v) =>
    typeof v === 'number' && Number.isFinite(v) && v > 0 ? ok(v) : 'must be a positive number',
  ...EXTRA_CHECKS,
};

/**
 * Validates a partial option set. Invalid values and unknown keys are dropped
 * (and warned about) so the previously resolved value is kept.
 */
export function sanitizeOptions(
  input: Readonly<Record<string, unknown>>,
  warn: (message: string) => void,
  context = 'WarCalendar',
): WarCalendarOptions {
  const clean: Record<string, unknown> = {};
  for (const [key, raw] of Object.entries(input)) {
    if (raw === undefined) continue;
    if (key === 'showBody') {
      if (raw === false) warn('WarCalendar: the body region cannot be hidden; showBody is ignored.');
      continue;
    }
    const check = CHECKS[key];
    if (!check) {
      warn(`${context}: unknown option "${key}" ignored.`);
      continue;
    }
    const result = check(raw);
    if (typeof result === 'string') {
      warn(`${context}: ${key} ${result}; the previous value is kept.`);
      continue;
    }
    clean[key] = result.value;
  }
  return clean;
}

const NOT_OVERRIDABLE = ['breakpoints', 'breakpointSource', 'responsive'] as const;

/** Options replaced wholesale instead of deep-merged. */
const REPLACED = new Set<string>(NOT_OVERRIDABLE);

/** Sanitizes the `responsive` map: each entry is validated like top-level options. */
export function sanitizeResponsive(
  responsive: Readonly<Record<string, Record<string, unknown>>>,
  warn: (message: string) => void,
): Record<string, WarCalendarOptions> {
  const out: Record<string, WarCalendarOptions> = {};
  for (const [name, overrides] of Object.entries(responsive)) {
    const clean: Record<string, unknown> = { ...sanitizeOptions(overrides, warn, `WarCalendar responsive.${name}`) };
    for (const key of NOT_OVERRIDABLE) {
      if (key in clean) {
        warn(`WarCalendar responsive.${name}: ${key} cannot be overridden per breakpoint; ignored.`);
        delete clean[key];
      }
    }
    out[name] = clean;
  }
  return out;
}

function isPlain(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false;
  const proto = Object.getPrototypeOf(value) as unknown;
  return proto === Object.prototype || proto === null;
}

/** Deep-merges plain objects; arrays, nodes and functions are replaced. */
export function mergeOptions<T extends object>(base: T, extra: object): T {
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(extra)) {
    const previous = out[key];
    out[key] =
      !REPLACED.has(key) && isPlain(previous) && isPlain(value)
        ? mergeOptions(previous, value)
        : value;
  }
  return out as T;
}

export interface OptionChange {
  readonly previous: unknown;
  readonly next: unknown;
}

/** Keys whose value differs by identity (functions are compared by reference). */
export function diffOptions(
  previous: object,
  next: object,
): Record<string, OptionChange> {
  const a = previous as Record<string, unknown>;
  const b = next as Record<string, unknown>;
  const changes: Record<string, OptionChange> = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[key];
    const y = b[key];
    if (Object.is(x, y)) continue;
    if (Array.isArray(x) && Array.isArray(y) && x.length === y.length && x.every((v, i) => Object.is(v, y[i]))) continue;
    changes[key] = { previous: x, next: y };
  }
  return changes;
}
