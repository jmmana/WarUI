/** `progress`: the reading progress bar. */
import { html, nothing } from 'lit';
import type { AnchorHost } from '../anchor-host.js';

export function render(host: AnchorHost): unknown {
  return host.progress
    ? html`<div
        part="progress"
        role="progressbar"
        aria-label=${host.getText('contents')}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${Math.round(host.ratio * 100)}
      >
        <span style=${`inline-size:${host.ratio * 100}%`}></span>
      </div>`
    : nothing;
}
