import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { EMPTY_RANGE } from './range-selection.js';
import { handleTypeRangeEnd } from './date-time-picker-range-time.js';
import { formatDay } from './date-time-picker-formatting.js';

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

// Moved; kept public at this path.
export { renderRangeTime, renderRangeExtras } from './date-time-picker-range-panel.js';
