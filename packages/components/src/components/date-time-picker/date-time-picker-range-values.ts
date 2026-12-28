import { setLive } from './announcement.js';
import { getValuePattern } from './date-time-picker-value-format.js';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayWall, isoDay } from './day-rules.js';
import { periodLabel, periodsIn, snapRange } from './range-granularity.js';
import type { WarDateTimePickerPeriod } from './range-granularity.js';
import { toExclusiveEnd } from './range-more.js';
import { getDisabledDays } from './range-limits.js';
import { EMPTY_RANGE, rangeViolation } from './range-selection.js';
import type { WarDateTimePickerRange } from './range-selection.js';
import { rangeInput, rangeOutput, sameRange as sameRangeValue } from './range-shape.js';
import type { RangeShapeOptions } from './range-shape.js';
import { parseText } from './date-time-picker-text-parsing.js';
import { getFormatAdapter } from './range-format.js';
import { handleMarkDirty, syncForm, syncRefresh } from './date-time-picker-form-state.js';
import { handlePeriodOfDay } from './date-time-picker-periods.js';
import { handleRangeRules } from './date-time-picker-range-validation.js';
import { getFormatLocale } from './date-time-picker-locale.js';
import { handleApi } from './date-time-picker-api-events.js';
import { getMultiple, getSelectionMode } from './date-time-picker-multi-select.js';
import { handleWriteDates } from './date-time-picker-day-selection.js';
import { formatDay } from './date-time-picker-formatting.js';
import { handleFmtTime } from './date-time-picker-range-time.js';
import { handleBeginCombined } from './date-time-picker-combined-value.js';

/** Executes commitRangeText for WarDateTimePicker. */
export function handleCommitRangeText(host: DateTimePickerHost, text: string): void {
  host.editing = undefined;
  if (text.trim() === '') {
    host.applyRange(EMPTY_RANGE);
    return;
  }
  const token = host.keywordTokens?.[text.trim().toLowerCase()];
  if (token) {
    host.applyRange(typeof token === 'function' ? token() : { ...token });
    return;
  }
  const separator = (host.rangeSeparator ?? ' – ').trim();
  const parts = text.split(separator === '-' ? ' - ' : separator);
  const days = parts.map((part) => {
    const parsed = parseText(host, part);
    return typeof parsed === 'object' && 'wall' in parsed
      ? isoDay(parsed.wall)
      : null;
  });
  const [a, b] = days;
  const open = parts.length === 1 || parts[1]?.trim() === '';
  if (!a || parts.length > 2 || (!open && !b)) {
    host.typedRangeBad = true;
    host.editing = text;
    host.emit('range-invalid', { reason: 'bad-input', day: text });
    host.requestUpdate();
    syncForm(host);
    return;
  }
  const end = b ?? null;
  if (end && end < a && (host.reversePolicy ?? 'swap') !== 'swap') {
    host.typedRangeBad = true;
    host.editing = text;
    host.emit('range-invalid', { reason: 'order', day: text });
    host.requestUpdate();
    syncForm(host);
    return;
  }
  const typed = end && end < a ? { start: end, end: a } : { start: a, end };
  host.applyRange(
    host.rangeGranularity && host.rangeGranularity !== 'day'
      ? snapRange(typed, (d) => handlePeriodOfDay(host, d))
      : typed,
  );
}

/** Executes setRange for WarDateTimePicker. */
export function setRange(host: DateTimePickerHost, start: string, end: string | null = null): boolean {
  const range = { start, end };
  const violation = rangeViolation(range, handleRangeRules(host));
  if (violation && violation !== 'incomplete') {
    host.emit('range-invalid', { reason: violation, day: end ?? start });
    return false;
  }
  host.applyRange(range);
  return true;
}

/** Executes getRangePeriods for WarDateTimePicker. */
export function getRangePeriods(host: DateTimePickerHost): WarDateTimePickerPeriod[] {
  const g = host.rangeGranularity ?? 'day';
  return periodsIn(host.rangeValue ?? EMPTY_RANGE, (d) =>
    handlePeriodOfDay(host, d),
  ).map((p) => ({
    ...p,
    label: periodLabel(g, p, getFormatLocale(host) ?? 'en'),
  }));
}

/** Executes rangeShapeOptions for WarDateTimePicker. */
export function handleRangeShapeOptions(host: DateTimePickerHost): RangeShapeOptions {
  return {
    shape: host.valueShape,
    boundary: host.endBoundary,
    adapter:
      host.rangeAdapter ??
      (getValuePattern(host) && host.mode === 'date'
        ? getFormatAdapter(getValuePattern(host)!)
        : undefined),
    format: host.formatRangeValue,
    parse: host.parseRangeValue,
  };
}

/** Executes getRangeOutput for WarDateTimePicker. */
export function getRangeOutput(host: DateTimePickerHost): unknown {
  const range = host.rangeValue ?? EMPTY_RANGE;
  // A host that did not ask for partial ranges sees null until both ends exist.
  if (host.emitPartialRange === false && !(range.start && range.end)) return null;
  return rangeOutput(range, handleRangeShapeOptions(host));
}

/** Executes setRangeOutput for WarDateTimePicker. */
export function setRangeOutput(host: DateTimePickerHost, raw: unknown): boolean {
  const range = rangeInput(raw, handleRangeShapeOptions(host));
  if (!range) return false;
  host.rangeValue = range;
  host.lastEmitted = { ...range };
  return true;
}

/** Executes writeRange for WarDateTimePicker. */
export function handleWriteRange(host: DateTimePickerHost, range: { start: string; end: string }): void {
  const wall = dayWall(range.start) ?? 0;
  host.cursor = dayWall(range.end) ?? wall;
  if (getSelectionMode(host) === 'range')
    host.applyRange(
      host.rangeGranularity && host.rangeGranularity !== 'day'
        ? snapRange(range, (d) => handlePeriodOfDay(host, d))
        : range,
    );
  else {
    const p = wallParts(wall);
    handleApi(host, 'applyPreset').selectDate(p, 'selection');
    host.editing = undefined;
    handleMarkDirty(host);
    syncRefresh(host);
  }
}

/** Executes clearFromPanel for WarDateTimePicker. */
export function handleClearFromPanel(host: DateTimePickerHost): void {
  if (host.locked) return;
  handleMarkDirty(host);
  if (getMultiple(host)) handleWriteDates(host, [], 'api');
  else if (getSelectionMode(host) === 'range') host.applyRange(EMPTY_RANGE);
  else host.onClear();
}

/** Executes getRange for WarDateTimePicker. */
export function getRange(host: DateTimePickerHost): WarDateTimePickerRange | null {
  return host.getState().value;
}

/** Executes getBookingRange for WarDateTimePicker. */
export function getBookingRange(host: DateTimePickerHost): WarDateTimePickerRange | null {
  const r = host.getRange();
  if (!r || !host.exclusiveEnd || !r.end) return r;
  return { ...r, end: toExclusiveEnd(r.end) };
}

/** Executes setActiveEdge for WarDateTimePicker. */
export function setActiveEdge(host: DateTimePickerHost, edge: 'start' | 'end' | undefined): void {
  host.activeEnd = edge;
}

/** Executes clearRange for WarDateTimePicker. */
export function handleClearRange(host: DateTimePickerHost): void {
  host.activeEnd = undefined;
  host.hoverWall = undefined;
  host.applyRange(EMPTY_RANGE);
}

/** The text of a time-only range, such as 09:00 – 17:30; empty until a time is set. */
function handleTimeRangeText(host: DateTimePickerHost): string {
  const start = host.rangeClock.start ?? host.defaultStartTime;
  const end = host.rangeClock.end ?? host.defaultEndTime;
  if (!start && !end) return '';
  const text = (time: string | undefined) => (time ? handleFmtTime(host, time) : '—');
  return `${text(start)}${host.rangeSeparator ?? ' – '}${text(end)}`;
}

/** Executes formatRangeText for WarDateTimePicker. */
export function handleRangeText(host: DateTimePickerHost): string {
  // A time-only range shows its two times: it has no days.
  if (host.mode === 'time' && host.showRangeTime) return handleTimeRangeText(host);
  const { start, end } = host.rangeValue ?? EMPTY_RANGE;
  if (!start) return '';
  const g = host.rangeGranularity;
  if (g && g !== 'day' && end) {
    const periods = host.getRangePeriods();
    const first = periods[0]?.label;
    const last = periods.at(-1)?.label;
    if (first && last)
      return first === last
        ? first
        : `${first}${host.rangeSeparator ?? ' – '}${last}`;
  }
  return `${formatDay(host, start)}${host.rangeSeparator ?? ' – '}${formatDay(host, end)}`;
}

/** Executes applyRange for WarDateTimePicker. */
export function applyRange(host: DateTimePickerHost, range: WarDateTimePickerRange, history = true): void {
  if (
    history &&
    range.start &&
    range.end &&
    !host.emit('before-commit', { value: { ...range } }, { cancelable: true })
  )
    return;
  if (history) handleBeginCombined(host);
  if (history) {
    host.past.push({ ...(host.rangeValue ?? EMPTY_RANGE) });
    host.past = host.past.slice(-(host.historyLimit ?? 50));
    host.future = [];
  }
  if (host.haptics && range.start && range.end) navigator.vibrate?.(10);
  host.internalRange = true;
  host.rangeValue = range;
  host.rangeProblem = undefined;
  host.typedRangeBad = false;
  handleMarkDirty(host);
  if (sameRangeValue(range, host.lastEmitted)) {
    syncForm(host);
    return;
  }
  host.lastEmitted = { ...range };
  const complete = !!(range.start && range.end);
  // A host that did not ask for partial ranges hears no change, only the prompt.
  if (!(host.emitPartialRange === false && range.start && !range.end)) {
    const output = host.getRangeOutput();
    const disabledDates =
      host.rangeDisabledPolicy === 'allow' && range.start && range.end
        ? { disabledDates: getDisabledDays(host, range.start, range.end) }
        : {};
    const detail = { value: { ...range }, complete, output, ...disabledDates };
    host.emit('range-change', detail);
    if (complete) host.emit('range-commit', { value: { ...range }, output });
  }
  if (host.announce || host.rangeAnnouncements) {
    const text = getRangeText(host, range, complete);
    setLive(host, 'range', host.formatAnnouncement?.(range, text) ?? text);
    host.emit('announce', { kind: 'range', message: host.live });
  }
  syncForm(host);
}

/** What the live region says about a range: cleared, complete or half picked. */
function getRangeText(host: DateTimePickerHost, range: WarDateTimePickerRange, complete: boolean): string {
  if (!range.start) return host.getUi('rangeCleared', 'Range cleared');
  const start = formatDay(host, range.start);
  if (!complete)
    return host.getUi('rangeStarted', `Start date ${start}, choose an end date`, { start });
  const end = formatDay(host, range.end ?? range.start);
  return host.getUi('rangeSelected', `Range selected from ${start} to ${end}`, { start, end });
}
