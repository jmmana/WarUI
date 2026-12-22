/** Spin buttons for hours, minutes, seconds and AM/PM. */
import { html, nothing, type TemplateResult } from 'lit';
import { isTimeInRange, parseIsoTime, toIsoTime } from '@warlockcode/warui-core/datetime/plain-time';
import type { WarTimePicker } from './war-time-picker.js';

type Unit = 'hour' | 'minute' | 'second' | 'period';

const SIZE: Record<Unit, number> = { hour: 3600, minute: 60, second: 1, period: 43_200 };
const LABEL: Record<Unit, string> = {
  hour: 'Hours',
  minute: 'Minutes',
  second: 'Seconds',
  period: 'DayPeriod',
};

/** Where the spin buttons start when the value is empty: now, on the step. */
export function getStartSeconds(host: WarTimePicker, now = new Date()): number {
  const step = (host.minuteStep || 1) * 60;
  const base = parseIsoTime(host.min) ?? 0;
  const current = now.getHours() * 3600 + now.getMinutes() * 60;
  const seconds = base + Math.round((current - base) / step) * step;
  return isTimeInRange(seconds, parseIsoTime(host.min), parseIsoTime(host.max)) ? seconds : base;
}

/** Commits the time one press away, kept inside the limits. */
function handleSpin(host: WarTimePicker, unit: Unit, amount: number): void {
  const current = parseIsoTime(host.value);
  const size = unit === 'minute' ? 60 * (host.minuteStep || 1) : SIZE[unit];
  let next = current === undefined ? getStartSeconds(host) : current + amount * size;
  next = ((next % 86_400) + 86_400) % 86_400;
  const min = parseIsoTime(host.min);
  const max = parseIsoTime(host.max);
  if (!isTimeInRange(next, min, max)) next = (amount > 0 ? (min ?? max) : (max ?? min))!;
  host.commit(toIsoTime(next, host.showSeconds));
}

/** The number a spin button shows and announces. */
function getSpinValue(host: WarTimePicker, unit: Unit): { now: number; max: number; text: string } {
  const seconds = parseIsoTime(host.value);
  const at = seconds ?? 0;
  const twelve = host.resolvedHourCycle === 'h12';
  const values: Record<Unit, [number, number]> = {
    hour: twelve ? [Math.floor(at / 3600) % 12 || 12, 12] : [Math.floor(at / 3600), 23],
    minute: [Math.floor(at / 60) % 60, 59],
    second: [at % 60, 59],
    period: [at < 43_200 ? 0 : 1, 1],
  };
  const [now, max] = values[unit];
  let text = String(now).padStart(2, '0');
  if (unit === 'period')
    text =
      new Intl.DateTimeFormat(host.locale, { hour: 'numeric', hour12: true, timeZone: 'UTC' })
        .formatToParts(now * 43_200_000)
        .find((part) => part.type === 'dayPeriod')?.value ?? (now ? 'PM' : 'AM');
  return { now, max, text: seconds === undefined ? '--' : text };
}

function handleKey(host: WarTimePicker, unit: Unit, event: KeyboardEvent): void {
  const amounts: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 5, PageDown: -5 };
  const amount = amounts[event.key];
  if (amount === undefined) return;
  event.preventDefault();
  handleSpin(host, unit, unit === 'period' ? Math.sign(amount) : amount);
}

function renderSpinner(host: WarTimePicker, unit: Unit): TemplateResult {
  const { now, max, text } = getSpinValue(host, unit);
  const name = host.text(LABEL[unit]);
  const arrow = (amount: 1 | -1): TemplateResult =>
    html`<button
      type="button"
      tabindex="-1"
      aria-label=${host.text(amount > 0 ? 'Increase' : 'Decrease', { unit: name })}
      @click=${() => handleSpin(host, unit, amount)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d=${amount > 0 ? 'm5 15 7-7 7 7' : 'm5 9 7 7 7-7'}></path>
      </svg>
    </button>`;
  return html`<div class="spinner">
    ${arrow(1)}
    <div
      part="spinbutton"
      role="spinbutton"
      tabindex="0"
      aria-label=${name}
      aria-valuenow=${now}
      aria-valuemin=${unit === 'hour' && host.resolvedHourCycle === 'h12' ? 1 : 0}
      aria-valuemax=${max}
      aria-valuetext=${text}
      @keydown=${(event: KeyboardEvent) => handleKey(host, unit, event)}
    >
      ${text}
    </div>
    ${arrow(-1)}
  </div>`;
}

/** Renders the spin buttons of the clock in use. */
export function renderSpinners(host: WarTimePicker): TemplateResult {
  const separator = html`<span aria-hidden="true">:</span>`;
  return html`<div class="spinners" dir="ltr">
    ${renderSpinner(host, 'hour')}${separator}${renderSpinner(host, 'minute')}
    ${host.showSeconds ? html`${separator}${renderSpinner(host, 'second')}` : nothing}
    ${host.resolvedHourCycle === 'h12' ? renderSpinner(host, 'period') : nothing}
  </div>`;
}
