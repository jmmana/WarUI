import { html, nothing, type TemplateResult } from 'lit';
import { durationText } from '../date-time-picker/range-time.js';
import { getDuration, getRangeEnds } from './time-range-rules.js';
import type { RangeTimeController } from './time-range-controller.js';

const ENDS = ['start', 'end'] as const;

/** Left and right move between the two tabs. */
function handleTabKey(range: RangeTimeController, event: KeyboardEvent): void {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const next = range.endpoint === 'start' ? 'end' : 'start';
  range.handleEndpoint(next);
  const tabs = (event.currentTarget as HTMLElement).parentElement!;
  tabs.querySelector<HTMLElement>(`#endpoint-${next}`)!.focus();
}

function renderTab(
  range: RangeTimeController,
  end: (typeof ENDS)[number],
  value: string,
): TemplateResult {
  const { host } = range;
  const selected = range.endpoint === end;
  return html`<button
    type="button"
    role="tab"
    part="endpoint"
    id="endpoint-${end}"
    aria-selected=${selected ? 'true' : 'false'}
    aria-controls="endpoint-panel"
    tabindex=${selected ? 0 : -1}
    @click=${() => range.handleEndpoint(end)}
    @keydown=${(event: KeyboardEvent) => handleTabKey(range, event)}
  >
    ${host.text(end === 'start' ? 'StartTime' : 'EndTime')}
    <span>${value ? range.formatValue(value) : '—'}</span>
  </button>`;
}

/** The tabs of the two ends, the time panel of one and the length. */
export function renderRange(
  range: RangeTimeController,
  panel: TemplateResult,
): TemplateResult {
  const { host } = range;
  const ends = getRangeEnds(range.draft.value ?? host.value);
  const minutes = ends[1] ? getDuration(host, ends[0], ends[1]) : undefined;
  return html`<div part="endpoints" role="tablist">
      ${ENDS.map((end, at) => renderTab(range, end, ends[at]!))}
    </div>
    <div
      id="endpoint-panel"
      role="tabpanel"
      aria-labelledby="endpoint-${range.endpoint}"
    >
      ${panel}
    </div>
    <p part="duration" aria-live="polite">
      ${
        minutes === undefined || minutes < 0
          ? nothing
          : host.text('Duration', { duration: durationText(minutes) })
      }
    </p>`;
}
