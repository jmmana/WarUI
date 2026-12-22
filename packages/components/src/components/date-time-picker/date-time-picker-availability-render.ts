import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html, nothing } from 'lit';

/** Executes renderAvailability for WarDateTimePicker. */
export function renderAvailability(host: DateTimePickerHost) {
  if (!host.loadUnavailable) return nothing;
  const { year, month } = wallParts(host.cursor);
  const key = `${year}-${month}`;
  const status = host.availability.status(key);
  if (status === 'loading')
    return html`<div part="loading" role="status">
      Checking availability…
    </div>`;
  if (status !== 'error') return nothing;
  return html`<div part="load-error" role="alert">
    Availability could not be loaded.
    <button
      type="button"
      part="retry"
      @click=${() => {
        const load = host.loadUnavailable;
        if (load)
          host.availability.load(
            key,
            () => load({ year, month }),
            (error) =>
              host.emit('availability-error', { year, month, error }),
          );
      }}
    >
      Retry
    </button>
  </div>`;
}
