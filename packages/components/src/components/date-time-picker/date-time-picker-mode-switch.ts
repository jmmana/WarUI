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
import { getHeldDay } from './date-time-picker-selection-api.js';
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
 * `periodMultiple` they become the periods that hold them.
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
  return { previous, kind, ...getHeld(host, previous, mode) };
}

/** Drops what the kind left behind still held. */
function handleLeave(host: DateTimePickerHost, pending: PendingSwitch): void {
  if (pending.previous === 'multiple') host.selectedDates = [];
  else if (pending.previous === 'range') host.applyRange(EMPTY_RANGE);
  else if (pending.kind === 'multiple' || pending.kind === 'range')
    host.model?.clear();
}

/** The days the new kind takes, before they are written. */
function getTaken(host: DateTimePickerHost, pending: PendingSwitch): string[] {
  const { days, previous, kind } = pending;
  if (host.modeSwitchPolicy === 'clear' || !days.length) return [];
  const first = days[0]!;
  if (host.modeSwitchPolicy === 'keep-first') return [first];
  const last = days.at(-1)!;
  if (kind === 'range') return [first, last];
  if (kind !== 'multiple') return [first];
  const all = previous === 'multiple' ? days : daySpan(first, last);
  const keys = getMultiplePeriods(host)
    ? all.map((day) => handlePeriodKey(host, dayWall(day)!))
    : all;
  return [...new Set(keys)]
    .filter((day) => handleDayAllowed(host, day))
    .slice(0, host.maxSelections ?? all.length);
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
  else if (!days.length) host.model?.clear();
  else {
    const { periodValue } = host;
    const wall = representative(
      host.mode,
      dayWall(days[0]!)!,
      periodValue,
      getPeriodOptions(host),
    );
    const { year, month, day } = wallParts(wall);
    host.model?.selectDate({ year, month, day }, 'api');
  }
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
  if (host.announce) host.live = `Selection mode: ${pending.kind}`;
  syncForm(host);
  syncRefresh(host);
}
