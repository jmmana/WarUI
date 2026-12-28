import { loadFeature } from '../../base/features.js';
import { handlePanelCall } from './date-time-picker-panel-loader.js';
import { syncDraftChange } from './date-time-picker-draft.js';
import { syncTimeEntry } from './date-time-picker-time-entry.js';
import { startOfDay } from '@warlockcode/warui-core/datetime/period';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import type { PropertyValues } from 'lit';
import type { TimeParts, WarDateTimePickerTimeView } from './time-panel.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import { handleWarnOnce } from './date-time-picker-validation.js';
import { handleNowWall, handleSelectedWall } from './date-time-picker-formatting.js';
import { handleApi } from './date-time-picker-api-events.js';
import { syncRefresh } from './date-time-picker-form-state.js';

/** Executes activeSlot for WarDateTimePicker. */
export function handleActiveSlot(host: DateTimePickerHost): string | null | undefined {
  try {
    return host.shadowRoot?.activeElement?.getAttribute('data-slot');
  } catch {
    return undefined;
  }
}

/** Executes syncTimeSlots for WarDateTimePicker. */
export function syncTimeSlots(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  syncTimeEntry(host, changed);
  syncDraftChange(host);
  if (host.timeView !== 'list') return;
  if (changed.has('open') || changed.has('timeView') || !host.hasUpdated)
    host.renderRoot
      .querySelector<HTMLElement>('[data-slot][data-selected]')
      ?.scrollIntoView?.({ block: 'center' });
  else if (host.editing !== undefined)
    host.renderRoot.querySelector<HTMLElement>('[data-slot][data-highlight]')?.scrollIntoView?.({ block: 'nearest' });
  if (
    host.renderSlot &&
    host.renderRoot.querySelector(
      '[data-slot] :is(button, a, input, select, textarea, [tabindex])',
    )
  )
    handleWarnOnce(host, 'slot-interactive', 'WarDateTimePicker: renderSlot content must not contain interactive elements; the slot itself is the option.');
}

/** Executes effectiveTimeViews for WarDateTimePicker. */
export function handleEffectiveTimeViews(host: DateTimePickerHost): WarDateTimePickerTimeView[] {
  const known = ['columns', 'list', 'clock', 'stepper', 'spin'];
  const given = host.timeViews;
  if (given === undefined) return [];
  const valid = given.filter((v) => known.includes(v));
  if (valid.length === 0) {
    handleWarnOnce(host, 'time-views', 'WarDateTimePicker: timeViews is empty or has no known view; using ["columns"].');
    return ['columns'];
  }
  return valid;
}

/** Executes setTimeView for WarDateTimePicker. */
export function setTimeView(host: DateTimePickerHost, view: WarDateTimePickerTimeView): void {
  const views = handleEffectiveTimeViews(host);
  if (views.length > 0 && !views.includes(view)) return;
  const previousView = host.timeView;
  if (view === previousView) return;
  host.emit('time-view-change', { view, previousView });
  if (host.timeViewControlled) return;
  host.timeView = view;
  // The clock and the stepper are drawn by the time panel code: wait for it before focusing.
  const ready = view === 'list' ? Promise.resolve() : loadFeature(host, 'timePanel');
  void ready.then(async () => {
    await host.updateComplete;
    host.renderRoot
      .querySelector<HTMLElement>(
        '[part=time] [aria-selected=true], [part=clock-hour], [part=stepper-input]',
      )
      ?.focus();
  });
}

/** Executes getTime for WarDateTimePicker. */
export function getTime(host: DateTimePickerHost): string | null {
  const wall = handleSelectedWall(host);
  if (wall === undefined) return null;
  const p = wallParts(wall);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${two(p.hour)}:${two(p.minute)}:${two(p.second)}`;
}

/** Executes setTime for WarDateTimePicker. */
export function setTime(host: DateTimePickerHost, time: string): boolean {
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(time.trim());
  const [h, min, sec] = [Number(m?.[1]), Number(m?.[2]), Number(m?.[3] ?? 0)];
  if (!m || h > 23 || min > 59 || sec > 59) {
    host.emit('invalid', { reason: 'time', input: time });
    return false;
  }
  const changed = host.enterParts({ hour: h, minute: min, second: sec });
  if (changed) host.emit('time-change', { time: host.getTime() });
  return changed;
}

/** Executes focusColumn for WarDateTimePicker. */
export function focusColumn(host: DateTimePickerHost, name: 'hour' | 'minute' | 'second'): boolean {
  const label = {
    hour: host.getUi('hours', 'Hours'),
    minute: host.getUi('minutes', 'Minutes'),
    second: host.getUi('seconds', 'Seconds'),
  }[name];
  const option = host.renderRoot.querySelector<HTMLElement>(
    `[role=listbox][aria-label=${label}] [role=option][tabindex="0"], [role=listbox][aria-label=${label}] [role=option]`,
  );
  option?.focus();
  return !!option || handlePanelCall(host, () => focusColumn(host, name));
}

/** Executes pickTime for WarDateTimePicker. */
export function handlePickTime(host: DateTimePickerHost, part: 'hour' | 'minute' | 'second' | 'millisecond', value: number, all?: TimeParts,): void {
  if (host.locked) return;
  const model = handleApi(host, 'time');
  const base = host.draft ?? handleSelectedWall(host);
  const t = wallParts(base ?? handleNowWall(host));
  const next = {
    hour: base === undefined ? 0 : t.hour,
    minute: base === undefined ? 0 : t.minute,
    second: base === undefined ? 0 : t.second,
    millisecond:
      base === undefined || !host.showMilliseconds ? 0 : t.millisecond,
    [part]: value,
    ...(all ?? {}),
  };
  if (host.commitMode === 'confirm') {
    const day = startOfDay(base ?? handleNowWall(host));
    host.draft =
      day +
      ((next.hour * 60 + next.minute) * 60 + next.second) * 1000 +
      next.millisecond;
    return;
  }
  const ms = model.completeParts(next);
  if (ms !== undefined) model.input(ms, { source: 'selection' });
  host.editing = undefined;
  syncRefresh(host);
}

/** Executes scrollToTime for WarDateTimePicker. */
export function handleScrollToTime(host: DateTimePickerHost, time: string): boolean {
  const [h, m] = time.split(':').map(Number);
  if (h === undefined || m === undefined || Number.isNaN(h + m)) return false;
  const pad = (n: number): string => String(n).padStart(2, '0');
  const target =
    host.renderRoot.querySelector<HTMLElement>(
      `[data-slot="${pad(h)}:${pad(m)}"]`,
    ) ??
    [
      ...host.renderRoot.querySelectorAll<HTMLElement>(
        '[aria-label=Hours] [role=option]',
      ),
    ].find((o) => o.textContent.trim() === pad(h));
  target?.scrollIntoView?.({ block: 'center' });
  return (
    target !== undefined ||
    handlePanelCall(host, () => handleScrollToTime(host, time))
  );
}

// Moved; kept public at this path.
export { handleColumnText, renderTime, handleColumn } from './date-time-picker-time-render.js';
export { handleTimePanel } from './date-time-picker-panel-host.js';
