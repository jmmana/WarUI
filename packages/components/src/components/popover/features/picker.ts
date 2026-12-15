/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment */
import { html, nothing } from 'lit';

type Host = Record<string, any>;
export function render(host: Host) {
  if (host.picker === 'none') return nothing;
  return html`<input
    part="picker"
    type=${host.picker}
    aria-label=${host.text('popoverValue')}
    .value=${host.value}
    @change=${(event: Event) => {
      event.stopPropagation();
      host.value = (event.target as HTMLInputElement).value;
      host.fire('change', { value: host.value });
    }}
  />`;
}
