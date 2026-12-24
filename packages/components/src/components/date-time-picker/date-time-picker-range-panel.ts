import { getSelectionMode } from './date-time-picker-multi-select.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { isoDay } from './day-rules.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { rangeSummaryText } from './range-extras.js';
import { EMPTY_RANGE } from './range-selection.js';
import { durationText } from './range-time.js';
import { emitRangeTime, getRangeTimeValues, handleFmtTime, handleNowRangeTime, handleRangeDurationMinutes, handleRangeTimeRules, handleTimeOf, setRangeTime } from './date-time-picker-range-time.js';
import { getActiveEndpoint, renderClearedEnd, renderEndpointTabs } from './date-time-picker-range-endpoints.js';
import { renderRangeTimeField } from './date-time-picker-range-time-fields.js';

/** Renders the time presets and the Now button of the range time bar. */
function renderRangeTimeShortcuts(host: DateTimePickerHost) {
  return html`${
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
  }`;
}

/** Renders the all-day checkbox of the range time bar. */
function renderAllDayToggle(host: DateTimePickerHost) {
  return html`<label part="all-day"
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
  >`;
}

/** Executes renderRangeTime for WarDateTimePicker. */
export function renderRangeTime(host: DateTimePickerHost) {
  if (getSelectionMode(host) !== 'range' || !host.showRangeTime) return nothing;
  const times = getRangeTimeValues(host);
  const rules = handleRangeTimeRules(host);
  const edges = (['start', 'end'] as const).filter((e) =>
    e === 'start'
      ? host.startTimeEnabled !== false
      : host.endTimeEnabled !== false,
  );
  const label = (e: 'start' | 'end') => `${getRangeEndLabel(host, e)} time`;
  const active = host.endpointTabs ? getActiveEndpoint(host) : undefined;
  const fields = edges
    .filter((e) => !active || e === active)
    .map((e) => html`<label part="time-field">${label(e)}${renderRangeTimeField(host, e, times[e], rules, label(e))}</label>`);
  const minutes = handleRangeDurationMinutes(host);
  return html`<div
    part="range-time"
    data-layout=${host.rangeTimeLayout ?? 'inputs'}
    data-all-day=${ifDefined(host.allDay ? '' : undefined)}
  >
    ${host.showAllDayToggle ? renderAllDayToggle(host) : nothing}
    ${
      active
        ? html`${renderEndpointTabs(host, active)}
            <div part="endpoint-panel" id="range-endpoint-panel" role="tabpanel" aria-labelledby="range-tab-${active}">${fields}</div>`
        : fields
    }
    ${renderClearedEnd(host)} ${renderRangeTimeShortcuts(host)}
    <span part="time-summary"
      >${handleFmtTime(host, times.start)} –
      ${handleFmtTime(host, times.end)}${host.timeProblem === 'time-order' && !host.allowOvernight ? ' (end is before start)' : ''}</span
    >
    ${host.showDuration && minutes !== undefined ? html`<span part="duration" aria-live="polite">${durationText(minutes)}</span>` : nothing}
    ${host.showTimeZoneLabel ? html`<span part="time-zone" dir="ltr">${host.timeZone ?? 'UTC'}</span>` : nothing}
    ${host.timeProblem && host.timeProblem !== 'time-order' ? html`<span part="time-error" role="alert">${host.timeProblem}</span>` : nothing}
  </div>`;
}

/** Returns the start or end label of the range. */
function getRangeEndLabel(host: DateTimePickerHost, which: 'start' | 'end'): string {
  return which === 'start'
    ? (host.startLabel ?? 'Start')
    : (host.endLabel ?? 'End');
}

/** Renders the buttons that choose which range end is active. */
function renderRangeEnds(host: DateTimePickerHost, start: string | null | undefined, end: string | null | undefined) {
  return html`<div class="ends" part="range-ends">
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
          ${getRangeEndLabel(host, which)}: ${(which === 'start' ? start : end) ?? '—'}
        </button>`,
    )}
  </div>`;
}

/** Renders the time inputs of each range end. */
function renderRangeEndTimes(host: DateTimePickerHost) {
  return html`<div class="ends" part="range-times">
    ${(['start', 'end'] as const).map(
      (which) =>
        html`<label
          >${getRangeEndLabel(host, which)} time
          <input
            type="time"
            data-end=${which}
            .value=${handleTimeOf(host, which)}
            @change=${(e: Event) => {
              setRangeTime(host, which, (e.target as HTMLInputElement).value);
            }}
        /></label>`,
    )}
  </div>`;
}

/** Executes renderRangeExtras for WarDateTimePicker. */
export function renderRangeExtras(host: DateTimePickerHost) {
  if (getSelectionMode(host) !== 'range') return nothing;
  const { start, end } = host.rangeValue ?? EMPTY_RANGE;
  const pending =
    start && !end && host.hoverWall !== undefined
      ? isoDay(host.hoverWall)
      : end;
  return html`${host.showRangeEnds ? renderRangeEnds(host, start, end) : nothing}
  ${host.rangeTimes ? renderRangeEndTimes(host) : nothing}
  ${
    host.rangeSummary
      ? html`<div part="range-summary" role="status">
          ${start && pending && pending >= start ? rangeSummaryText(start, pending) : ''}
        </div>`
      : nothing
  }`;
}
