import { startOfDay } from '@warlockcode/warui-core/datetime/period';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { WarDateTimePickerTimeUnit } from './constraints.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html, nothing } from 'lit';
import type { PropertyValues } from 'lit';
import { adoptPartStyles, pickerParts } from './plugins.js';
import type { WarDateTimePickerTimePanel } from './plugins.js';
import type { TimeParts, WarDateTimePickerTimeView } from './time-panel.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import { handlePanelHost } from './date-time-picker-popup.js';
import { handleWarnOnce } from './date-time-picker-validation.js';
import { getFormatLocale } from './date-time-picker-locale.js';
import { renderTimeView } from './date-time-picker-time-slots.js';
import { handleBlockedReason, handleTimeBlocked } from './date-time-picker-time-limits.js';
import { handleNowWall, handleSelectedWall } from './date-time-picker-formatting.js';
import { handleApi } from './date-time-picker-api-events.js';
import { syncRefresh } from './date-time-picker-form-state.js';

/** Executes timePanel for WarDateTimePicker. */
export function handleTimePanel(host: DateTimePickerHost): WarDateTimePickerTimePanel | undefined {
  if (!host.timePanelPart && pickerParts.timePanel) {
    host.timePanelPart = pickerParts.timePanel(handlePanelHost(host) as never);
    if (host.clockView) host.timePanelPart.setUnit(host.clockView);
  }
  if (host.timePanelPart && host.renderRoot instanceof ShadowRoot)
    adoptPartStyles(host.renderRoot, pickerParts.timePanelStyles);
  return host.timePanelPart;
}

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
  if (host.timeView !== 'list') return;
  if (changed.has('open') || changed.has('timeView') || !host.hasUpdated)
    host.renderRoot
      .querySelector<HTMLElement>('[data-slot][data-selected]')
      ?.scrollIntoView?.({ block: 'center' });
  if (
    host.renderSlot &&
    host.renderRoot.querySelector(
      '[data-slot] :is(button, a, input, select, textarea, [tabindex])',
    )
  )
    handleWarnOnce(host, 'slot-interactive', 'WarDateTimePicker: renderSlot content must not contain interactive elements; the slot itself is the option.');
}

/** Executes columnText for WarDateTimePicker. */
export function handleColumnText(host: DateTimePickerHost, unit: 'hour' | 'minute', value: number, fallback: string,): string {
  const h12 = host.hourCycle === 'h12' && unit === 'hour';
  const at =
    unit === 'hour'
      ? Date.UTC(1970, 0, 1, h12 && value === 12 ? 0 : value)
      : Date.UTC(1970, 0, 1, 0, value);
  return (
    host.formatter?.(new Date(at), {
      locale: getFormatLocale(host),
      format: host.effectiveFormat,
      target: 'column',
      defaultFormat: () => fallback,
    }) ?? fallback
  );
}

/** Executes effectiveTimeViews for WarDateTimePicker. */
export function handleEffectiveTimeViews(host: DateTimePickerHost): WarDateTimePickerTimeView[] {
  const known = ['columns', 'list', 'clock', 'stepper'];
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
  void host.updateComplete.then(() => {
    host.renderRoot
      .querySelector<HTMLElement>(
        '[part=time] [aria-selected=true], [part=clock-hour], [part=stepper-input]',
      )
      ?.focus();
  });
}

/** Executes renderTime for WarDateTimePicker. */
export function renderTime(host: DateTimePickerHost) {
  const views = handleEffectiveTimeViews(host);
  const shown =
    views.length > 0 && !views.includes(host.timeView)
      ? (views[0] as WarDateTimePickerTimeView)
      : host.timeView;
  const toggle =
    views.length > 1 && host.showViewToggle
      ? html`<div
          class="view-toggle"
          part="view-toggle"
          role="group"
          aria-label=${host.getUi('timeView', 'Time view')}
        >
          ${views.map(
            (v) =>
              html`<button
                type="button"
                part="view-button"
                data-view=${v}
                aria-pressed=${v === shown ? 'true' : 'false'}
                @click=${() => {
                  host.setTimeView(v);
                }}
              >
                ${v}
              </button>`,
          )}
        </div>`
      : nothing;
  return html`${toggle}${renderTimeView(host, shown)}`;
}

/** Executes column for WarDateTimePicker. */
export function handleColumn(host: DateTimePickerHost, label: string, items: { label: string; value: number; selected: boolean }[], pick: (value: number) => void, unit?: WarDateTimePickerTimeUnit,) {
  const mode = host.disabledOptionMode ?? 'disable';
  const blocked = (value: number): boolean =>
    host.locked || handleTimeBlocked(host, unit, value);
  const shown =
    mode === 'hide'
      ? items.filter((item) => !handleTimeBlocked(host, unit, item.value))
      : items;
  if (mode === 'hide' && shown.length === 0)
    return html`<div
      role="listbox"
      class="column"
      aria-label=${label}
      data-empty
    >
      <span part="empty" role="status"
        >${host.emptyListMessage ?? host.getUi('noOptions', 'No times available')}</span
      >
    </div>`;
  return html`<div role="listbox" class="column" aria-label=${label}>
    ${shown.map(
      (item) =>
        html`<button
          type="button"
          role="option"
          aria-selected=${item.selected ? 'true' : 'false'}
          ?data-selected=${item.selected}
          ?disabled=${blocked(item.value)}
          @click=${() => {
            pick(item.value);
          }}
        >
          ${item.label}${
            mode === 'disable-with-reason' &&
            handleTimeBlocked(host, unit, item.value)
              ? html` <small part="option-reason"
                  >${handleBlockedReason(host, unit, item.value)}</small
                >`
              : nothing
          }
        </button>`,
    )}
  </div>`;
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
  return !!option;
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
  return target !== undefined;
}
