import { msg } from '../search-box-api.js';
import type { SearchBoxHost } from '../search-box-host.js';
import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { datePresets, presetLabel, presetRange } from '../extras.js';
import type { WarSearchBoxDateRange } from '../extras.js';


/** Stores the picked range in order and reports it. */
export function setRange(host: SearchBoxHost, range: WarSearchBoxDateRange): void {
  if (!range.from || !range.to) return;
  host.pickedRange =
    range.from <= range.to ? range : { from: range.to, to: range.from };
  host.status = msg(host, 'searchBoxDateRange', { ...host.pickedRange });
  host.emit('date-range', { range: host.pickedRange });
}

/** The preset buttons and date fields of the range filter. */
export function render(host: SearchBoxHost) {
  if (!host.dateParsing) return nothing;
  const range = host.dateRange;
  const locale = host.localize.locale;
  const field = (key: 'from' | 'to') =>
    html`<input
      type="date"
      aria-label=${msg(host, key === 'from' ? 'searchBoxDateFrom' : 'searchBoxDateTo')}
      .value=${live(range?.[key] ?? '')}
      @change=${(event: Event) => {
        const value = (event.currentTarget as HTMLInputElement).value;
        setRange(host, {
          from: range?.from ?? value,
          to: range?.to ?? value,
          [key]: value,
        });
      }}
    />`;
  return html`<div class="meta" part="dates">
    ${datePresets.map(
      (preset) =>
        html`<button
          type="button"
          class="preset"
          @click=${() => setRange(host, presetRange(preset, host.clock.now()))}
        >
          ${presetLabel(preset, locale)}
        </button>`,
    )}
    ${field('from')} ${field('to')}
    ${range ? html`<output>${range.from} – ${range.to}</output>` : nothing}
  </div>`;
}
