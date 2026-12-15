/**
 * Window sandboxed iframe host with load/error states.
 * Roadmap IDs: WIND-A05-F08.
 */
import { css, html, nothing } from 'lit';
import type { WarWindow, WarWindowLifecycleDetail } from '../war-window.js';
import type { WindowInternals } from './internals.js';

const internal = (host: WarWindow) => host as unknown as WindowInternals;

export const styles = css`
  iframe {
    inline-size: 100%;
    block-size: 100%;
    border: 0;
  }
`;

export function render(host: WarWindow) {
  const self = internal(host);
  if (!host.src || !self.shown) return nothing;
  const src = self.safeSrc;
  if (!src || self.frameError)
    return html`<div class="status" role="alert">
      ${self.text('windowFrameError')}
    </div>`;
  return html`${
      self.frameLoading
        ? html`<div class="status" role="status">
            ${self.text('windowLoading')}
          </div>`
        : nothing
    }
    <iframe
      part="iframe"
      title=${host.heading || self.text('windowLabel')}
      sandbox=${host.sandbox}
      src=${src}
      @load=${() => {
        self.frameLoading = false;
        self.requestUpdate();
        self.emit<WarWindowLifecycleDetail>('frame-load', { cause: 'load' });
      }}
      @error=${() => {
        self.frameError = true;
        self.requestUpdate();
      }}
    ></iframe>`;
}
