import { dayPeriods } from '@warlockcode/warui-core/datetime/format';
import { startOfDay } from '@warlockcode/warui-core/datetime/period';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import { timeOptionBlocked } from './constraints.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html, nothing } from 'lit';
import type { WarDateTimePickerTimeView } from './time-panel.js';
import { minutesOfText } from './time-rules.js';
import { formatTodayWall, handleNowWall, handleSelectedWall } from './date-time-picker-formatting.js';
import { getStepMinutes } from './date-time-picker-time-limits.js';
import { handleColumnText } from './date-time-picker-time-panel.js';
import { getFormatLocale, handleMeridiemLabelsValid } from './date-time-picker-locale.js';
import { renderSlots } from './date-time-picker-render-slots.js';

/** Executes renderTimeView for WarDateTimePicker. */
export function renderTimeView(host: DateTimePickerHost, view: WarDateTimePickerTimeView) {
  const sel = host.draft ?? handleSelectedWall(host);
  const t = sel === undefined ? undefined : wallParts(sel);
  const h12 = host.hourCycle === 'h12';
  const step = Math.max(1, getStepMinutes(host) ?? 1);
  const pad = (n: number): string => String(n).padStart(2, '0');
  const hours = h12
    ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((h) => ({
        label: pad(h),
        value: h,
        selected:
          t !== undefined && (t.hour % 12 === 0 ? 12 : t.hour % 12) === h,
      }))
    : Array.from(
        { length: Math.ceil(24 / Math.max(1, host.hourStep)) },
        (_, i) => ({
          label: pad(i * Math.max(1, host.hourStep)),
          value: i * Math.max(1, host.hourStep),
          selected: t?.hour === i * Math.max(1, host.hourStep),
        }),
      );
  const rules = host.getConstraints();
  if (
    !h12 &&
    rules.allowOvernight &&
    host.overnightListOrder === 'from-min' &&
    rules.minTime &&
    rules.maxTime &&
    rules.minTime > rules.maxTime
  ) {
    const from = hours.findIndex(
      (h) => h.value >= Math.floor((minutesOfText(rules.minTime) ?? 0) / 60),
    );
    if (from > 0) hours.push(...hours.splice(0, from));
  }
  const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => ({
    label: pad(i * step),
    value: i * step,
    selected: t?.minute === i * step,
  }));
  if (host.formatter) {
    for (const item of hours)
      item.label = handleColumnText(host, 'hour', item.value, item.label);
    for (const item of minutes)
      item.label = handleColumnText(host, 'minute', item.value, item.label);
  }
  const sstep = Math.max(1, host.secondStep);
  const seconds = Array.from({ length: Math.ceil(60 / sstep) }, (_, i) => ({
    label: pad(i * sstep),
    value: i * sstep,
    selected: t?.second === i * sstep,
  }));
  const mstep = Math.max(1, host.millisecondStep);
  const millis = Array.from({ length: Math.ceil(1000 / mstep) }, (_, i) => ({
    label: String(i * mstep).padStart(3, '0'),
    value: i * mstep,
    selected: t?.millisecond === i * mstep,
  }));
  const pm = t !== undefined && t.hour >= 12;
  const periods = dayPeriods(
    getFormatLocale(host),
    handleMeridiemLabelsValid(host)
      ? (host.dayPeriodLabels ?? host.meridiemLabels)
      : undefined,
  );
  if (view === 'list') return renderSlots(host, t);
  const panel = host.timePanel();
  if (view === 'clock' && panel) return panel.clock();
  if (view === 'stepper' && panel) return panel.stepper();
  return html`<div
    class="time"
    part="time"
    role="group"
    aria-label=${host.getUi('time', 'Time')}
    @keydown=${panel?.onColumnKey}
  >
    ${host.column(
      host.getUi('hours', 'Hours'),
      hours,
      (v) => {
        const hour = h12 ? (v % 12) + (pm ? 12 : 0) : v;
        host.pickTime('hour', hour);
      },
      'hour',
    )}
    ${host.column(
      host.getUi('minutes', 'Minutes'),
      minutes,
      (v) => {
        host.pickTime('minute', v);
      },
      'minute',
    )}
    ${
      host.withSeconds
        ? host.column(
            host.getUi('seconds', 'Seconds'),
            seconds,
            (v) => {
              host.pickTime('second', v);
            },
            'second',
          )
        : nothing
    }
    ${
      host.showMilliseconds
        ? host.column('Milliseconds', millis, (v) => {
            host.pickTime('millisecond', v);
          })
        : nothing
    }
    ${
      h12
        ? host.column(
            host.getUi('period', 'Period'),
            [
              {
                label: periods.am,
                value: 0,
                selected: t !== undefined && !pm,
              },
              { label: periods.pm, value: 1, selected: pm },
            ],
            (v) => {
              const hour = (t?.hour ?? 0) % 12;
              host.pickTime('hour', hour + (v === 1 ? 12 : 0));
            },
          )
        : nothing
    }
  </div>`;
}

/** Executes isCurrentSlot for WarDateTimePicker. */
export function isCurrentSlot(host: DateTimePickerHost, text: string): boolean {
  const now = wallParts(handleNowWall(host));
  const step = Math.max(1, host.listInterval);
  const minutes = Number(text.slice(0, 2)) * 60 + Number(text.slice(3, 5));
  const current = now.hour * 60 + now.minute;
  return Math.floor(current / step) * step === minutes;
}

/** Executes slotBlocked for WarDateTimePicker. */
export function handleSlotBlocked(host: DateTimePickerHost, hour: number, minute: number): boolean {
  const base = host.draft ?? handleSelectedWall(host) ?? formatTodayWall(host);
  const at = startOfDay(base) + (hour * 60 + minute) * 60_000;
  const rules = host.getConstraints();
  return (
    timeOptionBlocked(at, 'hour', rules) ||
    timeOptionBlocked(at, 'minute', rules)
  );
}

/** Executes pickSlot for WarDateTimePicker. */
export function handlePickSlot(host: DateTimePickerHost, hour: number, minute: number): void {
  host.pickTime('hour', hour);
  host.pickTime('minute', minute);
}
