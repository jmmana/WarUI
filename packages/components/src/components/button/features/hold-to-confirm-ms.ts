/**
 * Hold to confirm (`hold-to-confirm-ms`, `onHoldProgress`, `onHoldConfirm`,
 * `onHoldCancel`, `war-hold-confirm`): the press must last before activating.
 */
import { css, html, nothing } from 'lit';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { emitButtonEvent, getButtonRuntime } from '../button-host.js';
import { emitIgnored } from '../button-press.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='hold'] {
      position: absolute;
      inset-block-end: 0;
      inset-inline-start: 0;
      block-size: 3px;
      inline-size: calc(var(--_btn-hold, 0) * 100%);
      background: currentcolor;
    }
  }
`;

interface Hold {
  progress: number;
  timer?: ReturnType<typeof setInterval>;
}

const HOLDS = new WeakMap<WarButton, Hold>();

/** Returns the hold record of a button. */
function getHold(host: WarButton): Hold {
  let hold = HOLDS.get(host);
  if (!hold) HOLDS.set(host, (hold = { progress: 0 }));
  return hold;
}

/** Starts filling the hold progress; a full hold runs the approved activation. */
export function handleHoldStart(host: WarButton): void {
  const duration = host.holdToConfirmMs;
  if (!(duration > 0)) return;
  const hold = getHold(host);
  const began = Date.now();
  hold.progress = 0;
  hold.timer = setInterval(() => {
    hold.progress = Math.min(1, (Date.now() - began) / duration);
    host.onHoldProgress?.(hold.progress);
    host.requestUpdate();
    if (hold.progress < 1) return;
    clearInterval(hold.timer);
    hold.timer = undefined;
    hold.progress = 0;
    host.onHoldConfirm?.();
    emitButtonEvent(host, 'hold-confirm', {});
    getButtonRuntime(host).approved?.();
  }, 16);
}

/** Stops an unfinished hold and reports how far it got. */
export function handleHoldEnd(host: WarButton): void {
  const hold = getHold(host);
  if (hold.timer === undefined) return;
  clearInterval(hold.timer);
  hold.timer = undefined;
  host.onHoldCancel?.(hold.progress);
  hold.progress = 0;
}

/** Keeps the activation until the hold completes; the click itself is ignored. */
export function setHoldApproval(host: WarButton, run: () => void): void {
  getButtonRuntime(host).approved = run;
  emitIgnored(host, 'hold');
}

/** Renders the hold progress bar while holding. */
export function render(host: WarButton): unknown {
  const progress = HOLDS.get(host)?.progress;
  if (!progress) return nothing;
  return html`<span
    part="hold"
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax="1"
    aria-valuenow=${progress.toFixed(2)}
  ></span>`;
}

/** Loads activation, sizes the progress bar and stops the hold on disconnect. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {
    updated() {
      host.renderRoot
        ?.querySelector<HTMLElement>('[part=hold]')
        ?.style.setProperty('--_btn-hold', String(HOLDS.get(host)?.progress));
    },
    hostDisconnected() {
      clearInterval(HOLDS.get(host)?.timer);
      HOLDS.delete(host);
    },
  };
}
