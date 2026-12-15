/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import { html } from 'lit';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Host = Record<string, any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

export function render(host: Host) {
  const slots = host.slotsFor().filter((slot: Row) => !slot.optional);
  const chars = Array.from(host.value);
  return html`<div class="boxes" part="boxes" aria-hidden="true">
    ${slots.map(
      (slot: Row, i: number) =>
        html`<span
          class="cell"
          data-group=${
            slots.slice(0, i).filter((s: Row) => s.literal !== undefined).length %
            4
          }
          ?data-literal=${slot.literal !== undefined}
          ?data-active=${i === chars.length}
          >${host.secret && chars[i] && slot.token ? '•' : (chars[i] ?? slot.literal ?? '')}</span
        >`,
    )}
  </div>`;
}
