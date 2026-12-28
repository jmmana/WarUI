/** Renders the date-time-picker range time fields: columns, dial and native input. */
import { html, nothing } from 'lit';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { handleRangeTimeRules, handleTimeOf } from './date-time-picker-range-time.js';
import { isEndTimeBlocked } from './date-time-picker-range-endpoints.js';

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

/** Moves the focus to the first control of the end time, once it is drawn. */
function handleFocusEnd(host: DateTimePickerHost): void {
  void host.updateComplete.then(() => {
    host.renderRoot.querySelector<HTMLElement>('[data-time=end]')?.focus();
  });
}

/** Renders the hour and minute selects of one range edge. */
function renderTimeColumns(host: DateTimePickerHost, edge: RangeEdge, time: string, rules: RangeTimeRules, label: string) {
  const [h = '09', m = '00'] = time.split(':');
  const pick = (hh: string, mm: string) =>
    host.setRangeTimeValue(edge, `${hh}:${mm}`);
  const minutes = Array.from({ length: Math.floor(60 / rules.steps.minute) }, (_, i) => String(i * rules.steps.minute).padStart(2, '0'));
  const blocked = (hh: string, mm: string) => edge === 'end' && isEndTimeBlocked(host, handleTimeOf(host, 'start'), `${hh}:${mm}`, rules);
  const hour = h.padStart(2, '0');
  return html`<span
    part="time-columns"
    role="group"
    aria-label=${label}
  >
    <select
      aria-label=${host.getUi('hour', 'Hour')}
      data-time=${edge}
      data-unit="hour"
      @change=${(ev: Event) => {
        const next = (ev.target as HTMLSelectElement).value;
        // The minute in use may not fit the new hour: take the first that does.
        pick(next, blocked(next, m) ? (minutes.find((value) => !blocked(next, value)) ?? m) : m);
      }}
    >
      ${time ? nothing : html`<option value="" selected>--</option>`}
      ${Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map((v) => html`<option value=${v} ?selected=${!!time && v === hour} ?disabled=${minutes.every((value) => blocked(v, value))}>${v}</option>`)}
    </select>
    <select
      aria-label=${host.getUi('minute', 'Minute')}
      data-time=${edge}
      data-unit="minute"
      @change=${(ev: Event) => {
        if (pick(h, (ev.target as HTMLSelectElement).value) && edge === 'start') handleFocusEnd(host);
      }}
    >
      ${minutes.map((v) => html`<option value=${v} ?selected=${v === m} ?disabled=${!!time && blocked(hour, v)}>${v}</option>`)}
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
    @keydown=${(ev: KeyboardEvent) => {
      // Enter says the start is done; a change event also fires while it is still typed.
      if (ev.key === 'Enter' && edge === 'start') handleFocusEnd(host);
    }}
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
