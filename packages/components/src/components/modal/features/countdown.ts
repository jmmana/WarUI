/**
 * Modal auto-close countdown timer with hover/focus pause and extend.
 * Roadmap IDs: MODA-A01-F11.
 */
import { css, html, nothing } from 'lit';
import type { WarModal } from '../war-modal.js';
import type { ModalInternals } from './internals.js';

const internal = (host: WarModal) => host as unknown as ModalInternals;

export const styles = css`
  progress {
    width: 100%;
  }
`;

export function stopTimer(host: WarModal): void {
  const self = internal(host);
  clearInterval(self.ticking);
  self.ticking = undefined;
  self.held = false;
}

export function startTimer(host: WarModal): void {
  const self = internal(host);
  stopTimer(host);
  if (host.autoClose <= 0) return;
  self.left = host.autoClose;
  self.ticking = setInterval(() => {
    if (
      self.held ||
      self.paused ||
      host.ownerDocument.visibilityState === 'hidden'
    )
      return;
    self.left -= 250;
    if (self.left <= 0) {
      stopTimer(host);
      self.dismiss('timeout');
    } else self.requestUpdate();
  }, 250);
  self.requestUpdate();
}

export function hold(host: WarModal, value: boolean): void {
  if (!host.noPauseOnHover) internal(host).held = value;
}

export function extend(host: WarModal, milliseconds: number): void {
  const self = internal(host);
  if (!self.ticking) return;
  self.left += milliseconds;
  self.requestUpdate();
}

export function render(host: WarModal) {
  const self = internal(host);
  if (host.autoClose <= 0 || !self.ticking) return nothing;
  const seconds = Math.ceil(self.left / 1000);
  return html`<div class="hint" part="countdown">
    <span>${self.text('remaining', { count: seconds })}</span>
    <progress
      aria-label=${self.text('remaining', { count: seconds })}
      max=${host.autoClose}
      value=${Math.min(self.left, host.autoClose)}
    ></progress>
    <button type="button" @click=${() => self.extend()}>
      ${self.text('extend')}
    </button>
  </div>`;
}
