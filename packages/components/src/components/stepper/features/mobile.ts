/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment */
import { html } from 'lit';

type Host = Record<string, any>;
export function render(host: Host, variant: any) {
  const count = host.items.length;
  const percent = count ? ((host.activeStep + 1) / count) * 100 : 0;
  const text = host.text('stepperAnnounce', {
    index: host.format(host.activeStep + 1),
    count: host.format(count),
    name: host.name(host.activeStep),
  });
  return html`<div class="mobile" part="list">
    ${
      variant === 'mobile-dots'
        ? html`<div class="dots" role="img" aria-label=${text}>
            ${host.items.map(
              (_: unknown, i: number) => html`<i ?data-on=${i === host.activeStep}></i>`,
            )}
          </div>`
        : variant === 'mobile-text'
          ? html`<strong>${text}</strong>`
          : html`<div
              class="bar"
              role="progressbar"
              aria-label=${text}
              aria-valuemin="0"
              aria-valuemax=${count}
              aria-valuenow=${host.activeStep + 1}
            >
              <span style="inline-size:${percent}%"></span>
            </div>`
    }
  </div>`;
}
