/**
 * AlertDialog scripted Web Animations entrance and exit transitions.
 * Roadmap IDs: ALERT-A01-F10.
 */
import { css } from 'lit';
import type { WarAlertDialog } from '../war-alert-dialog.js';
import type { AlertDialogInternals } from './internals.js';

const internal = (host: WarAlertDialog) =>
  host as unknown as AlertDialogInternals;

export const styles = css`
  war-modal[data-leaving]::part(dialog) {
    pointer-events: none;
  }
`;

export async function animateDialog(
  host: WarAlertDialog,
  entering: boolean,
): Promise<void> {
  const self = internal(host);
  const dialog = self.modal?.shadowRoot?.querySelector('dialog');
  const duration = self.motion;
  if (!dialog || !duration || typeof dialog.animate !== 'function') return;
  const hidden = {
    opacity: '0',
    transform: {
      scale: 'scale(0.9)',
      fade: 'none',
      'slide-up': 'translateY(2rem)',
      none: 'none',
    }[host.motionPreset],
  };
  const shown = { opacity: '1', transform: 'none' };
  let from = entering ? hidden : shown;
  if (self.animation?.playState === 'running') {
    const now = getComputedStyle(dialog);
    from = { opacity: now.opacity, transform: now.transform };
  }
  self.animation?.cancel();
  const animation = dialog.animate([from, entering ? shown : hidden], {
    duration,
    easing: 'ease-out',
    fill: entering ? 'none' : 'forwards',
  });
  self.animation = animation;
  // A paused or throttled timeline must never keep the dialog open.
  await Promise.race([
    animation.finished.catch(() => undefined),
    new Promise((resolve) => setTimeout(resolve, duration + 100)),
  ]);
}
