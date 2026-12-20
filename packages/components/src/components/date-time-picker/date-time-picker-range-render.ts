import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { isoDay } from './day-rules.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { rangeSummaryText } from './range-extras.js';
import { EMPTY_RANGE } from './range-selection.js';
import { durationText } from './range-time.js';
import { emitRangeTime, getRangeTimeValues, handleFmtTime, handleNowRangeTime, handleRangeDurationMinutes, handleRangeTimeRules, handleTimeOf, handleTypeRangeEnd, setRangeTime } from './date-time-picker-range-time.js';
import { formatDay } from './date-time-picker-formatting.js';

/** Executes renderRangeTime for WarDateTimePicker. */
export function renderRangeTime(host: DateTimePickerHost) {
  if (host.selection !== 'range' || !host.showRangeTime) return nothing;
  const times = getRangeTimeValues(host);
  const rules = handleRangeTimeRules(host);
  const edges = (['start', 'end'] as const).filter((e) =>
    e === 'start'
      ? host.startTimeEnabled !== false
      : host.endTimeEnabled !== false,
  );
  const step =
    rules.precision === 'hour'
      ? 3600 * rules.steps.hour
      : rules.precision === 'minute'
        ? 60 * rules.steps.minute
        : rules.precision === 'second'
          ? rules.steps.second
          : 0.001;
  const label = (e: 'start' | 'end') =>
    `${e === 'start' ? (host.startLabel ?? 'Start') : (host.endLabel ?? 'End')} time`;
  const layout = host.rangeTimeLayout ?? 'inputs';
  const field = (e: 'start' | 'end') => {
    const [h = '09', m = '00'] = times[e].split(':');
    const pick = (hh: string, mm: string) =>
      host.setRangeTimeValue(e, `${hh}:${mm}`);
    if (layout === 'columns')
      return html`<span
        part="time-columns"
        role="group"
        aria-label=${label(e)}
      >
        <select
          aria-label="Hour"
          data-time=${e}
          data-unit="hour"
          @change=${(ev: Event) => pick((ev.target as HTMLSelectElement).value, m)}
        >
          ${Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map((v) => html`<option value=${v} ?selected=${v === h.padStart(2, '0')}>${v}</option>`)}
        </select>
        <select
          aria-label="Minute"
          data-time=${e}
          data-unit="minute"
          @change=${(ev: Event) => pick(h, (ev.target as HTMLSelectElement).value)}
        >
          ${Array.from({ length: Math.floor(60 / rules.steps.minute) }, (_, i) => String(i * rules.steps.minute).padStart(2, '0')).map((v) => html`<option value=${v} ?selected=${v === m}>${v}</option>`)}
        </select>
      </span>`;
    if (layout === 'dial')
      return html`<span part="time-dial" role="group" aria-label=${label(e)}>
        ${Array.from({ length: 12 }, (_, i) => i * 2).map((hr) => html`<button type="button" data-time=${e} data-hour=${hr} aria-pressed=${Number(h) === hr ? 'true' : 'false'} @click=${() => pick(String(hr).padStart(2, '0'), m)}>${hr}</button>`)}
      </span>`;
    return html`<input
      type="time"
      part="time-input"
      data-time=${e}
      aria-label=${label(e)}
      .value=${times[e].slice(0, rules.precision === 'hour' || rules.precision === 'minute' ? 5 : 12)}
      step=${step}
      ?required=${host.timeRequired}
      ?disabled=${host.allDay || host.locked}
      @change=${(ev: Event) => {
        const el = ev.target as HTMLInputElement;
        if (!host.setRangeTimeValue(e, el.value)) el.value = times[e];
      }}
    />`;
  };
  const minutes = handleRangeDurationMinutes(host);
  return html`<div
    part="range-time"
    data-layout=${layout}
    data-all-day=${ifDefined(host.allDay ? '' : undefined)}
  >
    ${
      host.showAllDayToggle
        ? html`<label part="all-day"
            ><input
              type="checkbox"
              .checked=${!!host.allDay}
              @change=${(ev: Event) => {
                host.allDay = (ev.target as HTMLInputElement).checked;
                host.emit('all-day-change', { allDay: host.allDay });
                emitRangeTime(host);
              }}
            />
            All day</label
          >`
        : nothing
    }
    ${edges.map((e) => html`<label part="time-field">${label(e)}${field(e)}</label>`)}
    ${
      host.timePresets?.length
        ? html`<span part="time-presets"
            >${host.timePresets.map(
              (pre) =>
                html`<button
                  type="button"
                  data-preset=${pre.id}
                  @click=${() => {
                    host.emit('time-preset-select', { id: pre.id });
                    host.setRangeTimeValue('start', pre.start);
                    host.setRangeTimeValue('end', pre.end);
                  }}
                >
                  ${pre.label}
                </button>`,
            )}</span
          >`
        : nothing
    }
    ${
      host.showNowButton
        ? html`<button
            type="button"
            part="now"
            @click=${() => {
              host.setRangeTimeValue(
                host.rangeValue?.end ? 'end' : 'start',
                handleNowRangeTime(host),
              );
            }}
          >
            Now
          </button>`
        : nothing
    }
    <span part="time-summary"
      >${handleFmtTime(host, times.start)} –
      ${handleFmtTime(host, times.end)}${host.timeProblem === 'time-order' && !host.allowOvernight ? ' (end is before start)' : ''}</span
    >
    ${host.showDuration && minutes !== undefined ? html`<span part="duration">${durationText(minutes)}</span>` : nothing}
    ${host.showTimeZoneLabel ? html`<span part="time-zone" dir="ltr">${host.timeZone ?? 'UTC'}</span>` : nothing}
    ${host.timeProblem && host.timeProblem !== 'time-order' ? html`<span part="time-error" role="alert">${host.timeProblem}</span>` : nothing}
  </div>`;
}

/** Executes renderRangeExtras for WarDateTimePicker. */
export function renderRangeExtras(host: DateTimePickerHost) {
  if (host.selection !== 'range') return nothing;
  const { start, end } = host.rangeValue ?? EMPTY_RANGE;
  const label = (which: 'start' | 'end') =>
    which === 'start'
      ? (host.startLabel ?? 'Start')
      : (host.endLabel ?? 'End');
  const pending =
    start && !end && host.hoverWall !== undefined
      ? isoDay(host.hoverWall)
      : end;
  return html`${
    host.showRangeEnds
      ? html`<div class="ends" part="range-ends">
          ${(['start', 'end'] as const).map(
            (which) =>
              html`<button
                type="button"
                data-end=${which}
                aria-pressed=${host.activeEnd === which ? 'true' : 'false'}
                @click=${() => {
                  host.activeEnd = which;
                }}
              >
                ${label(which)}: ${(which === 'start' ? start : end) ?? '—'}
              </button>`,
          )}
        </div>`
      : nothing
  }
  ${
    host.rangeTimes
      ? html`<div class="ends" part="range-times">
          ${(['start', 'end'] as const).map(
            (which) =>
              html`<label
                >${label(which)} time
                <input
                  type="time"
                  data-end=${which}
                  .value=${handleTimeOf(host, which)}
                  @change=${(e: Event) => {
                    setRangeTime(host, which, (e.target as HTMLInputElement).value);
                  }}
              /></label>`,
          )}
        </div>`
      : nothing
  }
  ${
    host.rangeSummary
      ? html`<div part="range-summary" role="status">
          ${start && pending && pending >= start ? rangeSummaryText(start, pending) : ''}
        </div>`
      : nothing
  }`;
}

/** Executes renderRangeInputs for WarDateTimePicker. */
export function renderRangeInputs(host: DateTimePickerHost) {
  const range = host.rangeValue ?? EMPTY_RANGE;
  return html`${(['start', 'end'] as const).map(
    (which) =>
      html`<input
        part="input"
        dir=${ifDefined(host.inputDir)}
        data-end=${which}
        type="text"
        aria-label=${which === 'start' ? (host.startLabel ?? 'Start date') : (host.endLabel ?? 'End date')}
        .value=${formatDay(host, range[which])}
        ?disabled=${host.off}
        ?readonly=${host.readonly}
        @change=${(e: Event) => {
          handleTypeRangeEnd(host, which, (e.target as HTMLInputElement).value);
        }}
      />`,
  )}`;
}

/** Executes previewLengthText for WarDateTimePicker. */
export function handlePreviewLengthText(host: DateTimePickerHost, iso: string): string {
  const start = host.rangeValue?.start;
  if (host.selection !== 'range' || !start || host.rangeValue?.end) return '';
  const days = Math.abs(Date.parse(iso) - Date.parse(start)) / 86400000;
  return (host.previewDescriptionTemplate ?? '').replace('{n}', String(days));
}

/** Executes previewRange for WarDateTimePicker. */
export function handlePreviewRange(host: DateTimePickerHost, view: ViewName, wall: number): void {
  const range = host.rangeValue;
  if (view !== 'day' || host.selection !== 'range') return;
  if (!range?.start || range.end) return;
  host.hoverWall = wall;
  host.requestUpdate();
}
