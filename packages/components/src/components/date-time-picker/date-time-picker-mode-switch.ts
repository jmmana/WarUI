import { setLive } from './announcement.js';
import type { PropertyValues } from 'lit';
import {
  periodBounds,
  representative,
} from '@warlockcode/warui-core/datetime/period';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import { dayWall, isoDay } from './day-rules.js';
import { cleanDays, daySpan } from './multi-selection.js';
import type { WarDateTimePickerSelection } from './multi-selection.js';
import { EMPTY_RANGE } from './range-selection.js';
import { handleDayAllowed } from './date-time-picker-day-selection.js';
import { syncForm, syncRefresh } from './date-time-picker-form-state.js';
import {
  getMultiplePeriods,
  getPeriodOptions,
  handlePeriodKey,
} from './date-time-picker-periods.js';
import {
  getHeldDay,
  isRangeAllowed,
} from './date-time-picker-selection-api.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import type { PickerMode } from '@warlockcode/warui-core/datetime/period';

/**
 * What becomes of the value when the kind of selection changes. `clear` leaves
 * the new kind empty and `keep-first` gives it the first day held. `convert`
 * follows this table, where a period holds its first to its last day:
 *
 * | from \ to           | single, week, month, quarter, year | range         | multiple |
 * | ------------------- | ---------------------------------- | ------------- | -------- |
 * | single              | what holds the day                 | day to day    | the day  |
 * | week to year        | what holds its first day           | first to last | each day |
 * | range               | what holds the start               | (no change)   | each day |
 * | multiple            | what holds the earliest            | first to last | (same)   |
 *
 * Several days leave out disabled ones and stop at `maxSelections`; with
 * `periodMultiple` they become the periods that hold them. A single day, period
 * or range that the rules refuse (disabled, range limits, `noSameDay`) leaves
 * the new kind empty.
 */
export type WarDateTimePickerModeSwitchPolicy =
  'clear' | 'convert' | 'keep-first';

/** The seven kinds of selection: three of days and four periods. */
export type WarDateTimePickerSelectionKind =
  WarDateTimePickerSelection | 'week' | 'month' | 'quarter' | 'year';

export interface PendingSwitch {
  previous: WarDateTimePickerSelectionKind;
  kind: WarDateTimePickerSelectionKind;
  value: unknown;
  /** The first and the last day held, or every one of several. */
  days: string[];
  /** A cell of the grid had the focus. */
  isFocused: boolean;
}

const PERIODS = ['week', 'month', 'quarter', 'year'];

/** A period grid wins over `selection`, unless several periods are picked. */
function getKind(
  mode: PickerMode,
  selection: WarDateTimePickerSelection | undefined,
  periodMultiple: boolean,
): WarDateTimePickerSelectionKind {
  if (!PERIODS.includes(mode)) return selection ?? 'single';
  if (periodMultiple || selection === 'multiple') return 'multiple';
  return mode as WarDateTimePickerSelectionKind;
}

/** What the picker holds under the kind it is leaving. */
function getHeld(
  host: DateTimePickerHost,
  previous: WarDateTimePickerSelectionKind,
  mode: PickerMode,
): { value: unknown; days: string[] } {
  if (previous === 'multiple') {
    const days = cleanDays(host.selectedDates);
    return { value: days, days: [...days].sort() };
  }
  if (previous === 'range') {
    const { start, end } = host.rangeValue ?? EMPTY_RANGE;
    const days = start ? [start, end ?? start] : [];
    return { value: { start, end }, days };
  }
  const value = host.model?.getValue() ?? null;
  const day = getHeldDay(host);
  if (!day || previous === 'single') return { value, days: day ? [day] : [] };
  const options = getPeriodOptions(host);
  const { start, end } = periodBounds(mode, dayWall(day)!, options);
  return { value, days: [isoDay(start), isoDay(end)] };
}

/** Before an update: what a change of `selection` or `mode` will leave. */
export function getPendingSwitch(
  host: DateTimePickerHost,
  changed: PropertyValues<WarDateTimePicker>,
): PendingSwitch | undefined {
  if (!host.modeSwitchPolicy || !host.model) return undefined;
  if (!changed.has('selection') && !changed.has('mode')) return undefined;
  const mode = changed.has('mode') ? changed.get('mode')! : host.mode;
  const selection = changed.has('selection')
    ? changed.get('selection')
    : host.selection;
  const previous = getKind(mode, selection, !!host.periodMultiple);
  const kind = getKind(host.mode, host.selection, !!host.periodMultiple);
  // Ctrl-click makes its own list out of the single date.
  const upgraded =
    previous === 'single' && kind === 'multiple' && host.selectedDates?.length;
  if (previous === kind || upgraded) return undefined;
  const isFocused = !!host.shadowRoot?.activeElement?.matches('[data-cell]');
  return { previous, kind, isFocused, ...getHeld(host, previous, mode) };
}

/** Drops what the kind left behind still held. */
function handleLeave(host: DateTimePickerHost, pending: PendingSwitch): void {
  if (pending.previous === 'multiple') host.selectedDates = [];
  else if (pending.previous === 'range') host.applyRange(EMPTY_RANGE);
  else if (pending.kind === 'multiple' || pending.kind === 'range')
    host.model?.clear();
}

/** The days the policy asks of the new kind, before its rules. */
function getWanted(host: DateTimePickerHost, pending: PendingSwitch): string[] {
  const { days, previous, kind } = pending;
  if (host.modeSwitchPolicy === 'clear' || !days.length) return [];
  const first = days[0]!;
  if (host.modeSwitchPolicy === 'keep-first') return [first];
  const last = days.at(-1)!;
  if (kind === 'range') return [first, last];
  if (kind !== 'multiple') return [first];
  return previous === 'multiple' ? days : daySpan(first, last);
}

/** The day a single value or a period stores for a day it holds. */
function getStoredDay(host: DateTimePickerHost, day: string): string {
  const options = getPeriodOptions(host);
  return isoDay(
    representative(host.mode, dayWall(day)!, host.periodValue, options),
  );
}

/** The days the new kind takes: what it does not allow leaves it empty. */
function getTaken(host: DateTimePickerHost, pending: PendingSwitch): string[] {
  const wanted = getWanted(host, pending);
  if (!wanted.length) return [];
  if (pending.kind === 'range') {
    const [start, end = null] = wanted;
    return isRangeAllowed(host, { start: start!, end }) ? wanted : [];
  }
  if (pending.kind !== 'multiple') {
    const day = getStoredDay(host, wanted[0]!);
    return handleDayAllowed(host, day) ? [day] : [];
  }
  const keys = getMultiplePeriods(host)
    ? wanted.map((day) => handlePeriodKey(host, dayWall(day)!))
    : wanted;
  return [...new Set(keys)]
    .filter((day) => handleDayAllowed(host, day))
    .slice(0, host.maxSelections ?? keys.length);
}

/** Puts one day in the model, which keeps nothing older if it refuses. */
function handleTakeDay(
  host: DateTimePickerHost,
  day: string | undefined,
): void {
  const model = host.model!;
  if (day) {
    const { year, month, day: date } = wallParts(dayWall(day)!);
    model.selectDate({ year, month, day: date }, 'api');
  }
  if (!day || getHeldDay(host) !== day) model.clear();
}

/** Writes the days into the store of the new kind. */
function handleTake(
  host: DateTimePickerHost,
  kind: WarDateTimePickerSelectionKind,
  days: string[],
): void {
  if (kind === 'multiple') host.selectedDates = days;
  else if (kind === 'range')
    host.applyRange(
      days.length
        ? { start: days[0]!, end: days.length > 1 ? days[1]! : null }
        : EMPTY_RANGE,
    );
  else handleTakeDay(host, days[0]);
}

const KIND_KEYS = {
  single: 'dtpKindSingle',
  multiple: 'dtpKindMultiple',
  range: 'dtpKindRange',
  week: 'dtpKindWeek',
  month: 'dtpKindMonth',
  quarter: 'dtpKindQuarter',
  year: 'dtpKindYear',
} as const;

/** What a screen reader hears after a switch, in the picker's language. */
function getSwitchMessage(
  host: DateTimePickerHost,
  kind: WarDateTimePickerSelectionKind,
): string {
  const value = host.i18n.message(KIND_KEYS[kind]);
  return host.i18n.message('dtpSelectionMode', { value });
}

/** After the update: the value of the new kind, the event and the focus. */
export function handleModeSwitch(
  host: DateTimePickerHost,
  pending: PendingSwitch,
): void {
  handleLeave(host, pending);
  const days = getTaken(host, pending);
  handleTake(host, pending.kind, days);
  // The same day keeps the focus in the new view.
  const focus = days[0] ?? pending.days[0];
  if (focus) host.cursor = dayWall(focus)!;
  if (pending.isFocused) host.pendingFocus = true;
  const value =
    pending.kind === 'multiple'
      ? [...days]
      : pending.kind === 'range'
        ? { ...(host.rangeValue ?? EMPTY_RANGE) }
        : (host.model?.getValue() ?? null);
  host.emit('selection-mode-change', {
    selection: pending.kind,
    previousSelection: pending.previous,
    value,
    previousValue: pending.value,
    reason: 'switch',
  });
  if (host.announce) setLive(host, 'mode', getSwitchMessage(host, pending.kind));
  syncForm(host);
  syncRefresh(host);
}
