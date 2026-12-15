/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { datePresets, presetLabel, presetRange } from '../extras.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Host = Record<string, any>;

export function render(host: Host) {
  if (!host.dateParsing) return nothing;
  const range = host.dateRange;
  const locale = host.localize.locale;
  const field = (key: 'from' | 'to') =>
    html`<input
      type="date"
      aria-label=${host.msg(key === 'from' ? 'searchBoxDateFrom' : 'searchBoxDateTo')}
      .value=${live(range?.[key] ?? '')}
      @change=${(event: Event) => {
        const value = (event.currentTarget as HTMLInputElement).value;
        host.setRange({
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
          @click=${() => host.setRange(presetRange(preset, host.clock.now()))}
        >
          ${presetLabel(preset, locale)}
        </button>`,
    )}
    ${field('from')} ${field('to')}
    ${range ? html`<output>${range.from} – ${range.to}</output>` : nothing}
  </div>`;
}
