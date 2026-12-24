/**
 * AlertDialog timed interactions: confirm delay, press-and-hold, undo grace
 * period, session countdown and reopen cooldown.
 * Roadmap IDs: ALERT-A03-F07, ALERT-A04-F08, ALERT-A04-F09, ALERT-A04-F12, ALERT-A08-F12.
 */
import { css, html, nothing } from 'lit';
import {
  warAlertDialogCount,
  type WarAlertDialogLabels,
} from '../alert-dialog-i18n.js';
import type {
  WarAlertDialog,
  WarAlertDialogResult,
} from '../war-alert-dialog.js';
import type { AlertDialogInternals } from './internals.js';

const internal = (host: WarAlertDialog) =>
  host as unknown as AlertDialogInternals;

export const styles = css`
  button[data-holding] {
    outline: 3px dashed var(--_accent);
  }
  .undo {
    position: fixed;
    inset-inline: 1rem;
    inset-block-end: 1rem;
    z-index: var(--war-z-modal, 1000);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    max-inline-size: 24rem;
    margin-inline: auto;
    padding: 0.5rem 1rem;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
`;

/** Applies delay. */
export function applyDelay(host: WarAlertDialog): void {
  const self = internal(host);
  self.waitingDelay = host.testMode ? 0 : host.confirmDelay;
  if (self.waitingDelay)
    self.applyLater(
      'delay',
      () => {
        self.waitingDelay = 0;
        self.requestUpdate();
      },
      self.waitingDelay,
    );
}

/** Applies session. */
export function applySession(host: WarAlertDialog): void {
  const self = internal(host);
  self.sessionLeft = host.sessionSeconds;
  if (self.sessionLeft) updateTick(host);
}

function updateTick(host: WarAlertDialog): void {
  const self = internal(host);
  self.applyLater(
    'session',
    () => {
      self.sessionLeft--;
      self.requestUpdate();
      if (self.sessionLeft > 0) updateTick(host);
      else self.handleValue('timeout');
    },
    1000,
  );
  self.requestUpdate();
}

/** Applies cooldown. */
export function applyCooldown(host: WarAlertDialog): void {
  const self = internal(host);
  if (!host.cooldownMs) return;
  self.isCooling = true;
  self.applyLater('cooldown', () => (self.isCooling = false), host.cooldownMs);
}

/** Applies undo. */
export function applyUndo(
  host: WarAlertDialog,
  result: WarAlertDialogResult,
): void {
  const self = internal(host);
  if (!host.undoMs) return;
  self.isUndoPending = true;
  self.requestUpdate();
  self.applyLater(
    'undo',
    () => {
      self.isUndoPending = false;
      self.requestUpdate();
      self.emit('commit', result);
    },
    host.undoMs,
  );
}

/** Reverts the last choice during the undo grace period. */
export function handleUndo(host: WarAlertDialog): void {
  const self = internal(host);
  clearTimeout(self.timers.get('undo'));
  self.isUndoPending = false;
  self.requestUpdate();
  self.emit('undo', {});
}

/** Updates hold. */
export function updateHold(host: WarAlertDialog): void {
  const self = internal(host);
  if (!host.holdMs || self.isHolding || self.blocked) return;
  self.isHolding = true;
  self.requestUpdate();
  self.applyLater(
    'hold',
    () => {
      handleHoldEnd(host);
      void self.confirm();
    },
    host.holdMs,
  );
}

/** Ends a press-and-hold without confirming. */
export function handleHoldEnd(host: WarAlertDialog): void {
  const self = internal(host);
  clearTimeout(self.timers.get('hold'));
  if (!self.isHolding) return;
  self.isHolding = false;
  self.requestUpdate();
}

/** Renders the value. */
export function render(
  host: WarAlertDialog,
  where: 'session' | 'undo',
  text?: WarAlertDialogLabels,
) {
  const self = internal(host);
  if (where === 'session') {
    if (!host.sessionSeconds || !text) return nothing;
    return html`<p class="session" role="timer">
      ${warAlertDialogCount(
        self.language,
        self.sessionLeft,
        text.seconds,
        text.seconds,
      )}
    </p>`;
  }
  if (!self.isUndoPending) return nothing;
  const labels = self.getText();
  return html`<div class="undo" part="undo" role="status">
    <span>${labels.done}</span>
    <button type="button" @click=${() => handleUndo(host)}>${labels.undo}</button>
  </div>`;
}

// public names kept (rule 4)
export {
  applyDelay as startDelay,
  applySession as startSession,
  applyCooldown as startCooldown,
  applyUndo as startUndo,
  updateHold as startHold,
};

// Names published in 2.0.0.
export { handleUndo as undo, handleHoldEnd as endHold };
