import { parseTime } from './time-grid.js';

/**
 * Option model for the WarCalendar grid, selection, drag, editing and
 * theming features (CALE-A02, A03, A12, A13, A17, A19). DOM-free.
 */

export interface BusinessRange {
  /** Weekdays, 0 = Sunday. Defaults to Monday to Friday. */
  daysOfWeek?: number[];
  startTime: string;
  endTime: string;
}

export interface BusinessOverride {
  /** `YYYY-MM-DD`. */
  date: string;
  /** Replacement ranges, or `'closed'` for a fully shaded day. */
  ranges: { startTime: string; endTime: string }[] | 'closed';
}

export type SlotLabelFormat = 'short' | '24h' | 'hour' | ((minutes: number) => string);

export interface SlotContext {
  readonly date: string;
  readonly time: string;
  readonly minutes: number;
  readonly businessHours: boolean;
}

export interface SelectionRange {
  readonly start: Date;
  readonly end: Date;
  readonly allDay: boolean;
}

export interface DateRange {
  start?: string | Date;
  end?: string | Date;
}

export interface EditChange {
  readonly id: string;
  readonly start: Date;
  readonly end: Date | null;
  readonly previousStart: Date;
  readonly previousEnd: Date | null;
  readonly kind: 'move' | 'resize-start' | 'resize-end';
  readonly copy: boolean;
}

export interface EditorField {
  /** Key inside `extendedProps`. */
  name: string;
  label: string;
  type?: 'text' | 'number' | 'select' | 'checkbox';
  required?: boolean;
  options?: string[];
}

export interface EditorContext {
  readonly event: import('./events.js').EventApi | null;
  readonly start: Date;
  readonly end: Date;
  readonly allDay: boolean;
  /** Saves with the given fields; returns `false` when it was refused. */
  save(values: { title: string; start: Date; end: Date; allDay: boolean; extendedProps?: Record<string, unknown> }): boolean;
  close(): void;
}

export interface ExtraOptions {
  /** Columns of the week view: `null` is a calendar week, any other count starts at the focused date. */
  dayCount: number | null;
  /** Days a navigation step moves: `'view'` moves by the visible span. */
  dateIncrement: 'view' | number;
  /** Weekdays (0 = Sunday) removed from the week view. */
  hiddenDays: number[];
  weekends: boolean;
  slotMinTime: string;
  slotMaxTime: string;
  /** Minutes between time labels; `null` labels every full hour. */
  slotLabelInterval: number | null;
  slotLabelFormat: SlotLabelFormat;
  hour12: boolean | null;
  businessHours: boolean | BusinessRange | BusinessRange[];
  businessHoursOverrides: BusinessOverride[];
  nonBusinessClassName: string;
  dayHeaderFormat: Intl.DateTimeFormatOptions | ((date: Date) => string) | null;
  navLinks: boolean;
  /** Minimum column width in px; the grid scrolls sideways below it. 0 disables. */
  dayMinWidth: number;
  slotLabelContent: ((context: SlotContext) => string | Node | null | undefined) | null;
  slotLabelClassNames: ((context: SlotContext) => string | string[] | null | undefined) | null;
  slotLaneContent: ((context: SlotContext) => string | Node | null | undefined) | null;
  slotLaneClassNames: ((context: SlotContext) => string | string[] | null | undefined) | null;
  slotLaneDidMount: ((context: SlotContext, element: HTMLElement) => void) | null;
  slotLaneWillUnmount: ((context: SlotContext, element: HTMLElement) => void) | null;
  nowIndicatorContent: ((now: Date) => string | Node | null | undefined) | null;
  /** Dates outside the range cannot be navigated to or selected. */
  validRange: DateRange | null;
  /** Return `true` to disable a date for selection. */
  dateDisabled: ((date: Date) => boolean) | null;
  /** Month cells collapse their event bars to a count; `'auto'` follows the `xs` breakpoint. */
  compact: boolean | 'auto';
  /** Clicking a date or slot, or dragging across them, selects it. */
  selectable: boolean;
  selectMirror: boolean;
  selectMinDistance: number;
  selectAllow: ((range: SelectionRange) => boolean) | null;
  /** Lets users drag events to a new day or time. */
  editable: boolean;
  eventStartEditable: boolean;
  eventDurationEditable: boolean;
  /** Minutes the drag and resize snap to; `null` uses the slot size. */
  snapMinutes: number | null;
  eventMinDuration: number | null;
  eventMaxDuration: number | null;
  /** Events may only be moved or resized inside business hours. */
  eventConstrainToBusinessHours: boolean;
  /** Moving or resizing is rejected when it overlaps another event. */
  eventOverlap: boolean;
  /** Return `false` (or a promise of `false`) to reject a change. */
  eventAllow: ((change: EditChange) => boolean | Promise<boolean>) | null;
  /** Modifier key that turns a drag into a copy. */
  copyModifier: 'ctrl' | 'alt' | 'meta' | 'shift' | null;
  /** Read-only mode: nothing can be selected, moved or resized. */
  readOnly: boolean;
  /** Built-in details view and editor dialog; clicking a date, slot or event opens it. */
  editor: boolean;
  /** Values for new events, or a function of the selected range. */
  newEventDefaults: Partial<import('./events.js').EventInput> | ((range: SelectionRange) => Partial<import('./events.js').EventInput>) | null;
  editorFields: EditorField[];
  /** Replaces the built-in form; return the content of the dialog. */
  editorRender: ((context: EditorContext) => Node) | null;
  /** Persists a change; a rejected promise rolls the optimistic update back. */
  eventCommit: ((change: { type: 'create' | 'update' | 'delete'; event: import('./events.js').EventApi }) => Promise<unknown>) | null;
  /** Ask before discarding a changed form. */
  confirmDiscard: boolean;
  /** Placeholder shown at the drop target while dragging. */
  dragGhost: boolean;
  /** Keeps a keyboard-focusable cursor on the day or slot cells. */
  keyboardNavigation: boolean;
  /** Week numbers column on the month view. */
  weekNumbers: boolean;
  /** Shows an accessible shortcut list when `?` is pressed. */
  shortcutHelp: boolean;
  /** Extra CSS classes added to the root per view (`{ month: 'x' }`). */
  viewClassNames: Record<string, string>;
  /** Per-event style hook. */
  eventClassNames: ((event: import('./events.js').EventApi) => string | string[] | null | undefined) | null;
  eventStyle: ((event: import('./events.js').EventApi) => Record<string, string> | null | undefined) | null;
  /** Skips the built-in styling, leaving only structure and `data-` hooks. */
  unstyled: boolean;
  theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  /** Tokens set as `--war-cal-*` custom properties on the root. */
  tokens: Record<string, string>;
}

export const EXTRA_DEFAULTS: ExtraOptions = {
  dayCount: null,
  dateIncrement: 'view',
  hiddenDays: [],
  weekends: true,
  slotMinTime: '00:00',
  slotMaxTime: '24:00',
  slotLabelInterval: null,
  slotLabelFormat: 'short',
  hour12: null,
  businessHours: false,
  businessHoursOverrides: [],
  nonBusinessClassName: 'war-calendar__nonbusiness',
  dayHeaderFormat: null,
  navLinks: false,
  dayMinWidth: 0,
  slotLabelContent: null,
  slotLabelClassNames: null,
  slotLaneContent: null,
  slotLaneClassNames: null,
  slotLaneDidMount: null,
  slotLaneWillUnmount: null,
  nowIndicatorContent: null,
  validRange: null,
  dateDisabled: null,
  compact: false,
  selectable: false,
  selectMirror: true,
  selectMinDistance: 0,
  selectAllow: null,
  editable: false,
  eventStartEditable: true,
  eventDurationEditable: true,
  snapMinutes: null,
  eventMinDuration: null,
  eventMaxDuration: null,
  eventConstrainToBusinessHours: false,
  eventOverlap: true,
  eventAllow: null,
  copyModifier: null,
  readOnly: false,
  dragGhost: true,
  editor: false,
  newEventDefaults: null,
  editorFields: [],
  editorRender: null,
  eventCommit: null,
  confirmDiscard: true,
  keyboardNavigation: true,
  weekNumbers: false,
  shortcutHelp: false,
  viewClassNames: {},
  eventClassNames: null,
  eventStyle: null,
  unstyled: false,
  theme: 'auto',
  tokens: {},
};

type Check = (value: unknown) => { value: unknown } | string;
const ok = (value: unknown) => ({ value });
const bool: Check = (v) => ok(Boolean(v));
const fnOrNull: Check = (v) =>
  v === null || typeof v === 'function' ? ok(v) : 'must be a function or null';
const time: Check = (v) =>
  parseTime(v) !== null ? ok(v) : 'must be "HH:MM" between 00:00 and 24:00';
const minutesOrNull: Check = (v) =>
  v === null || (typeof v === 'number' && Number.isFinite(v) && v > 0)
    ? ok(v)
    : 'must be a positive number of minutes or null';
const oneOf =
  (...allowed: unknown[]): Check =>
  (v) =>
    allowed.includes(v) ? ok(v) : `must be one of ${allowed.map(String).join(', ')}`;

export const EXTRA_CHECKS: Readonly<Record<string, Check>> = {
  dayCount: (v) =>
    v === null || (typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 14)
      ? ok(v)
      : 'must be null or an integer from 1 to 14',
  dateIncrement: (v) =>
    v === 'view' || (typeof v === 'number' && Number.isInteger(v) && v >= 1)
      ? ok(v)
      : 'must be "view" or a whole number of days',
  hiddenDays: (v) =>
    Array.isArray(v) && v.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)
      ? ok([...(v as number[])])
      : 'must list weekdays from 0 to 6',
  weekends: bool,
  slotMinTime: time,
  slotMaxTime: time,
  slotLabelInterval: minutesOrNull,
  slotLabelFormat: (v) =>
    v === 'short' || v === '24h' || v === 'hour' || typeof v === 'function'
      ? ok(v)
      : 'must be "short", "24h", "hour" or a function',
  hour12: (v) => (v === null || typeof v === 'boolean' ? ok(v) : 'must be a boolean or null'),
  businessHours: (v) =>
    typeof v === 'boolean' || (typeof v === 'object' && v !== null)
      ? ok(v)
      : 'must be a boolean, a range or a list of ranges',
  businessHoursOverrides: (v) => (Array.isArray(v) ? ok([...(v as unknown[])]) : 'must be an array'),
  nonBusinessClassName: (v) => (typeof v === 'string' ? ok(v) : 'must be a string'),
  dayHeaderFormat: (v) =>
    v === null || typeof v === 'function' || (typeof v === 'object' && v !== null)
      ? ok(v)
      : 'must be Intl options, a function or null',
  navLinks: bool,
  dayMinWidth: (v) => (typeof v === 'number' && v >= 0 ? ok(v) : 'must be a non-negative number'),
  slotLabelContent: fnOrNull,
  slotLabelClassNames: fnOrNull,
  slotLaneContent: fnOrNull,
  slotLaneClassNames: fnOrNull,
  slotLaneDidMount: fnOrNull,
  slotLaneWillUnmount: fnOrNull,
  nowIndicatorContent: fnOrNull,
  validRange: (v) =>
    v === null || (typeof v === 'object' && v !== null) ? ok(v) : 'must be an object or null',
  dateDisabled: fnOrNull,
  compact: oneOf(true, false, 'auto'),
  selectable: bool,
  selectMirror: bool,
  selectMinDistance: (v) => (typeof v === 'number' && v >= 0 ? ok(v) : 'must be a non-negative number'),
  selectAllow: fnOrNull,
  editable: bool,
  eventStartEditable: bool,
  eventDurationEditable: bool,
  snapMinutes: minutesOrNull,
  eventMinDuration: minutesOrNull,
  eventMaxDuration: minutesOrNull,
  eventConstrainToBusinessHours: bool,
  eventOverlap: bool,
  eventAllow: fnOrNull,
  copyModifier: oneOf(null, 'ctrl', 'alt', 'meta', 'shift'),
  readOnly: bool,
  dragGhost: bool,
  editor: bool,
  newEventDefaults: (v) => (v === null || typeof v === 'function' || typeof v === 'object' ? ok(v) : 'must be an object, a function or null'),
  editorFields: (v) => (Array.isArray(v) ? ok([...(v as unknown[])]) : 'must be an array'),
  editorRender: fnOrNull,
  eventCommit: fnOrNull,
  confirmDiscard: bool,
  keyboardNavigation: bool,
  weekNumbers: bool,
  shortcutHelp: bool,
  viewClassNames: (v) => (typeof v === 'object' && v !== null ? ok({ ...v }) : 'must be an object'),
  eventClassNames: fnOrNull,
  eventStyle: fnOrNull,
  unstyled: bool,
  theme: oneOf('auto', 'light', 'dark', 'high-contrast'),
  tokens: (v) => (typeof v === 'object' && v !== null ? ok({ ...v }) : 'must be an object'),
};

/** Values that force a body rebuild when they change. */
export function extraInputs(o: ExtraOptions): unknown[] {
  return (Object.keys(EXTRA_DEFAULTS) as (keyof ExtraOptions)[])
    .filter((key) => key !== 'tokens' && key !== 'theme' && key !== 'unstyled')
    .map((key) => {
      const value = o[key];
      return typeof value === 'object' && value !== null ? JSON.stringify(value) : value;
    });
}
