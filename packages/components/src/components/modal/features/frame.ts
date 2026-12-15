/**
 * Modal sandboxed iframe and origin-checked postMessage bridge.
 * Roadmap IDs: MODA-A05-F08.
 */
import { css, html, nothing } from 'lit';
import type { WarModal } from '../war-modal.js';
import type { ModalInternals } from './internals.js';

const internal = (host: WarModal) => host as unknown as ModalInternals;

export const styles = css`
  iframe {
    width: 100%;
    height: var(--war-modal-frame-height, 20rem);
    border: 0;
  }
`;

export function onMessage(host: WarModal, event: MessageEvent): void {
  const self = internal(host);
  const frame = host.renderRoot.querySelector('iframe');
  if (!frame || event.source !== frame.contentWindow) return;
  if (!host.frameOrigin || event.origin !== host.frameOrigin) return;
  self.emit('message', { data: event.data as unknown });
  const data = event.data as { type?: string; value?: unknown } | null;
  if (data?.type === 'war-modal-close')
    self.dismiss('action', typeof data.value === 'string' ? data.value : '');
}

export function render(host: WarModal) {
  const self = internal(host);
  if (!host.frameSrc || !host.open) return nothing;
  return html`${
      self.framed ? nothing : html`<p role="status">${self.text('loading')}</p>`
    }<iframe
      part="frame"
      title=${host.heading || host.label}
      sandbox=${host.frameSandbox}
      src=${host.frameSrc}
      @load=${() => {
        self.framed = true;
        self.requestUpdate();
      }}
    ></iframe>`;
}
