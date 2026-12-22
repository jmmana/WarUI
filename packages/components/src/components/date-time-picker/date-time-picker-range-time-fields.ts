/** Renders the date-time-picker range time fields: columns, dial and native input. */
import { html } from 'lit';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { handleRangeTimeRules } from './date-time-picker-range-time.js';

type RangeEdge = 'start' | 'end';
type RangeTimeRules = ReturnType<typeof handleRangeTimeRules>;

/** Returns the time input step in seconds for a precision. */
function getTimeStep(rules: RangeTimeRules): number {
  return rules.precision === 'hour'
    ? 3600 * rules.steps.hour
    : rules.precision === 'minute'
      ? 60 * rules.steps.minute
      : rules.precision === 'second'
        ? rules.steps.second
        : 0.001;
}

/** Renders the hour and minute selects of one range edge. */
function renderTimeColumns(host: DateTimePickerHost, edge: RangeEdge, time: string, rules: RangeTimeRules, label: string) {
  const [h = '09', m = '00'] = time.split(':');
  const pick = (hh: string, mm: string) =>
    host.setRangeTimeValue(edge, `${hh}:${mm}`);
  return html`<span
    part="time-columns"
    role="group"
    aria-label=${label}
  >
    <select
      aria-label="Hour"
      data-time=${edge}
      data-unit="hour"
      @change=${(ev: Event) => pick((ev.target as HTMLSelectElement).value, m)}
    >
      ${Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map((v) => html`<option value=${v} ?selected=${v === h.padStart(2, '0')}>${v}</option>`)}
    </select>
    <select
      aria-label="Minute"
      data-time=${edge}
      data-unit="minute"
      @change=${(ev: Event) => pick(h, (ev.target as HTMLSelectElement).value)}
    >
      ${Array.from({ length: Math.floor(60 / rules.steps.minute) }, (_, i) => String(i * rules.steps.minute).padStart(2, '0')).map((v) => html`<option value=${v} ?selected=${v === m}>${v}</option>`)}
    </select>
  </span>`;
}

/** Renders the hour dial buttons of one range edge. */
function renderTimeDial(host: DateTimePickerHost, edge: RangeEdge, time: string, label: string) {
  const [h = '09', m = '00'] = time.split(':');
  return html`<span part="time-dial" role="group" aria-label=${label}>
    ${Array.from({ length: 12 }, (_, i) => i * 2).map((hr) => html`<button type="button" data-time=${edge} data-hour=${hr} aria-pressed=${Number(h) === hr ? 'true' : 'false'} @click=${() => host.setRangeTimeValue(edge, `${String(hr).padStart(2, '0')}:${m}`)}>${hr}</button>`)}
  </span>`;
}

/** Renders the native time input of one range edge. */
function renderTimeInput(host: DateTimePickerHost, edge: RangeEdge, time: string, rules: RangeTimeRules, label: string) {
  return html`<input
    type="time"
    part="time-input"
    data-time=${edge}
    aria-label=${label}
    .value=${time.slice(0, rules.precision === 'hour' || rules.precision === 'minute' ? 5 : 12)}
    step=${getTimeStep(rules)}
    ?required=${host.timeRequired}
    ?disabled=${host.allDay || host.locked}
    @change=${(ev: Event) => {
      const el = ev.target as HTMLInputElement;
      if (!host.setRangeTimeValue(edge, el.value)) el.value = time;
    }}
  />`;
}

/** Renders the time field of one range edge in the chosen layout. */
export function renderRangeTimeField(host: DateTimePickerHost, edge: RangeEdge, time: string, rules: RangeTimeRules, label: string) {
  const layout = host.rangeTimeLayout ?? 'inputs';
  if (layout === 'columns') return renderTimeColumns(host, edge, time, rules, label);
  if (layout === 'dial') return renderTimeDial(host, edge, time, label);
  return renderTimeInput(host, edge, time, rules, label);
}
