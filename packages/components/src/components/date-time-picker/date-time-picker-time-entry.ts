/** Hour cycle, event detail and open-time behaviour of the time surfaces. */
import { localeHourCycle } from '@warlockcode/warui-core/datetime/plain-time';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { PropertyValues } from 'lit';
import { loadFeature } from '../../base/features.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import { getFormatLocale } from './date-time-picker-locale.js';
import { handleWarnOnce } from './date-time-picker-validation.js';
import { getStepMinutes } from './date-time-picker-time-limits.js';
import { handleSelectedWall } from './date-time-picker-formatting.js';
import { minutesOfText } from './time-rules.js';
import { pickerParts } from './plugins.js';
import { handleColumnDisarm, handleCenterLoop, closeColumnPicks, syncColumnLoop } from './time-column-loop.js';

/** The clock in use: `auto` follows the locale, unset stays on 24 hours. */
export function getShownHourCycle(host: DateTimePickerHost): 'h12' | 'h23' {
  if (host.hourCycle !== 'auto') return host.hourCycle === 'h12' ? 'h12' : 'h23';
  const locale = getFormatLocale(host) ?? new Intl.DateTimeFormat().resolvedOptions().locale;
  return localeHourCycle(locale) === 'h12' ? 'h12' : 'h23';
}

/** What `value-change` adds in time mode: the hours, the minutes and a rounding past midnight. */
export function getTimeDetail(host: DateTimePickerHost): {
  hours?: number;
  minutes?: number;
  stepOverflow?: boolean;
} {
  const wall = host.mode === 'time' ? handleSelectedWall(host) : undefined;
  if (wall === undefined) return {};
  const { hour, minute } = wallParts(wall);
  const typed = host.stepRounding === 'ceil' ? minutesOfText(host.editing ?? '') : undefined;
  const isOverflow = typed !== undefined && hour * 60 + minute < typed;
  return { hours: hour, minutes: minute, ...(isOverflow ? { stepOverflow: true } : {}) };
}

/** Warns about time settings that cannot be honoured as written. */
function handleTimeWarnings(host: DateTimePickerHost): void {
  if (host.showMilliseconds && !host.showSeconds)
    handleWarnOnce(host, 'ms-seconds', 'WarDateTimePicker: showMilliseconds needs seconds; showing them.');
  const step = getStepMinutes(host);
  if (step !== undefined && step > 0 && 60 % step !== 0)
    handleWarnOnce(host, 'minute-step', `WarDateTimePicker: minuteStep ${step} does not divide 60; steps start at 00.`);
}

/** The column sizes each picker was last scrolled for, since it opened. */
const placed = new WeakMap<DateTimePickerHost, string>();

/**
 * Scrolls each column so its selected cell shows, once the columns are drawn and have a size.
 * It scrolls again only when a size changes, as when the panel styles arrive after the cells.
 */
function syncColumnScroll(host: DateTimePickerHost, tries = 10): void {
  requestAnimationFrame(() => {
    const columns = [...host.renderRoot.querySelectorAll<HTMLElement>('[role=listbox].column')];
    // The panel code may still be on its way: the update that draws it comes back here.
    if (!columns.length) return;
    syncColumnLoop(host.renderRoot, {
      loop: !!host.loopColumns,
      snap: !!host.snapScroll,
      select: !!host.snapSelects,
      isLive: () => host.isConnected && (host.open || host.display !== 'popup'),
    });
    if (!columns[0]!.clientHeight) {
      if (tries > 0) syncColumnScroll(host, tries - 1);
      return;
    }
    const sizes = columns.map((column) => `${column.clientHeight}/${column.scrollHeight}`).join();
    if (placed.get(host) === sizes) return;
    for (const column of columns) {
      const cell = column.querySelector<HTMLElement>('[data-selected]');
      if (!cell) continue;
      handleColumnDisarm(column);
      const offset = cell.getBoundingClientRect().top - column.getBoundingClientRect().top;
      column.scrollTop += offset - (column.clientHeight - cell.offsetHeight) / 2;
      if (host.loopColumns) handleCenterLoop(column);
    }
    placed.set(host, sizes);
  });
}

/** True for a key the columns act on once their code is there. */
function isColumnKey(event: KeyboardEvent): boolean {
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  if (/^(Arrow(Up|Down|Left|Right)|Page(Up|Down)|Home|End)$/.test(event.key)) return true;
  return event.key.length === 1 && event.key !== ' ';
}

/** Keeps a column key pressed before the time panel code arrived and replays it then. */
export function handleEarlyColumnKey(host: DateTimePickerHost, event: KeyboardEvent): void {
  const target = event.composedPath()[0] as HTMLElement;
  if (!isColumnKey(event) || !target.closest('[role=listbox].column')) return;
  event.preventDefault();
  event.stopPropagation();
  const { key, code, shiftKey } = event;
  void loadFeature(host, 'timePanel').then(async () => {
    if (!pickerParts.timePanel) return;
    await host.updateComplete;
    // Replayed only while a column still has the focus: the person may have left or closed.
    const focused = host.shadowRoot?.activeElement;
    if (!focused?.closest('[role=listbox].column')) return;
    focused.dispatchEvent(
      new KeyboardEvent('keydown', { key, code, shiftKey, bubbles: true, composed: true, cancelable: true }),
    );
  });
}

/** Loads the column keys, clock and stepper for a shown time surface and places its columns. */
export function syncTimeEntry(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  if (host.mode !== 'time' && host.mode !== 'datetime') return;
  handleTimeWarnings(host);
  if (changed.has('open') || changed.has('loopColumns') || changed.has('snapScroll')) placed.delete(host);
  if (changed.has('open') && !host.open) closeColumnPicks(host.renderRoot);
  if (!host.open && host.display === 'popup') return;
  if (!pickerParts.timePanel) void loadFeature(host, 'timePanel');
  syncColumnScroll(host);
}
