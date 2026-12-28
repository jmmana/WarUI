/**
 * Time ranges with two ends: the time-only range of mode "time", what happens to
 * the end when the start moves past it, and the Start and End tabs.
 */
import { getSelectionMode } from './date-time-picker-multi-select.js';
import { html, nothing } from 'lit';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import type { WarDateTimePickerRange } from './range-selection.js';
import { EMPTY_RANGE } from './range-selection.js';
import { formatTimeMs, timeMs, timeViolation } from './range-time.js';
import type { RangeTimeRules, WarDateTimePickerRangeTimes } from './range-time.js';

type RangeEdge = 'start' | 'end';

/** True for a start and end time of day with no calendar. */
export function isTimeOnlyRange(host: DateTimePickerHost): boolean {
  return host.mode === 'time' && getSelectionMode(host) === 'range' && !!host.showRangeTime;
}

/** The days the time rules compare: a time-only range lives within one day. */
export function getRangeDays(host: DateTimePickerHost): WarDateTimePickerRange {
  const range = host.rangeValue ?? EMPTY_RANGE;
  if (range.start || !isTimeOnlyRange(host)) return range;
  return { start: '1970-01-01', end: '1970-01-01' };
}

/** True when an end time would break the duration rules, so it cannot be picked. */
export function isEndTimeBlocked(host: DateTimePickerHost, start: string, end: string, rules: RangeTimeRules): boolean {
  const limited = rules.minDuration !== undefined || rules.maxDuration !== undefined || !!host.rangeStartPolicy || !!host.endpointTabs;
  if (!limited) return false;
  return timeViolation(getRangeDays(host), { start, end }, rules, 'end') !== undefined;
}

/**
 * After the start moved: keeps an end that still fits, moves it to keep the
 * minimum duration, or empties it, as `rangeStartPolicy` asks.
 */
export function handleStartMoved(host: DateTimePickerHost, times: WarDateTimePickerRangeTimes, rules: RangeTimeRules, before?: WarDateTimePickerRangeTimes): void {
  host.timeProblem = undefined;
  const range = getRangeDays(host);
  // `keep-duration` moves a good end too: the length of the range is what it keeps.
  const keeps = host.rangeStartPolicy === 'keep-duration' && !!before?.end;
  if (!keeps && times.end && !timeViolation(range, times, rules, 'end')) return;
  if (host.rangeStartPolicy === 'shift' || host.rangeStartPolicy === 'keep-duration') {
    const kept = host.rangeStartPolicy === 'keep-duration' && before?.end ? (timeMs(before.end) - timeMs(before.start) + 86_400_000) % 86_400_000 : undefined;
    const at = timeMs(times.start) + (kept ?? (rules.minDuration ?? 0) * 60_000);
    if (at < 86_400_000 || rules.overnight) {
      const end = formatTimeMs(at % 86_400_000, rules.precision);
      if (!timeViolation(range, { start: times.start, end }, rules, 'end')) {
        host.rangeClock.end = end;
        return;
      }
    }
  }
  host.rangeClock.end = '';
}

/** Says why the end is empty: it was cleared because no end time fits the start. */
export function renderClearedEnd(host: DateTimePickerHost) {
  if (!host.rangeStartPolicy || host.rangeClock.end !== '') return nothing;
  return html`<span part="time-error" role="alert"
    >${host.getUi('rangeEndCleared', 'End time cleared: no end time fits after this start.')}</span
  >`;
}

/** True when a time inside the range is disabled, for `contiguousOnly`. */
export function isTimeSpanBlocked(host: DateTimePickerHost, times: WarDateTimePickerRangeTimes, rules: RangeTimeRules): boolean {
  const range = getRangeDays(host);
  if (!host.contiguousOnly || !rules.disabled || !range.start || !times.end) return false;
  const days = (Date.parse(range.end ?? range.start) - Date.parse(range.start)) / 86_400_000;
  const until = days * 86_400_000 + timeMs(times.end);
  const step = Math.max(1, rules.steps.minute) * 60_000;
  // A year of minutes at most: longer spans are checked that far.
  for (let at = timeMs(times.start), n = 0; at <= until && n < 525_600; at += step, n++)
    if (rules.disabled(formatTimeMs(at % 86_400_000, rules.precision), 'start')) return true;
  return false;
}

/** The endpoint each picker last showed, to report a switch once. */
const shownEdge = new WeakMap<DateTimePickerHost, RangeEdge>();

/** The end being edited; reports `war-range-endpoint-change` when it switches. */
export function getActiveEndpoint(host: DateTimePickerHost): RangeEdge {
  const edge = host.activeEnd ?? 'start';
  const before = shownEdge.get(host);
  shownEdge.set(host, edge);
  if (before && before !== edge)
    queueMicrotask(() => host.emit('range-endpoint-change', { endpoint: edge }));
  return edge;
}

/** Makes one end the edited one, moving focus to its tab. */
function handleChooseEndpoint(host: DateTimePickerHost, edge: RangeEdge) {
  host.activeEnd = edge;
  host.requestUpdate();
  void host.updateComplete.then(() =>
    host.renderRoot.querySelector<HTMLElement>(`#range-tab-${edge}`)?.focus(),
  );
}

/** Renders the Start and End tabs over the time panel. */
export function renderEndpointTabs(host: DateTimePickerHost, active: RangeEdge) {
  const names = { start: host.startLabel ?? 'Start', end: host.endLabel ?? 'End' };
  return html`<div part="endpoint-tabs" role="tablist" aria-label=${host.getUi('rangeEndpoint', 'Range end to edit')}>
    ${(['start', 'end'] as const).map(
      (edge) => html`<button
        type="button"
        role="tab"
        part="endpoint-tab"
        id="range-tab-${edge}"
        aria-controls="range-endpoint-panel"
        aria-selected=${active === edge ? 'true' : 'false'}
        tabindex=${active === edge ? '0' : '-1'}
        @click=${() => {
          host.activeEnd = edge;
          host.requestUpdate();
        }}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          handleChooseEndpoint(host, edge === 'start' ? 'end' : 'start');
        }}
      >
        ${names[edge]}
      </button>`,
    )}
  </div>`;
}
