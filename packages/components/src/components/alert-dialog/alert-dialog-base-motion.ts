import type { WarAlertDialog } from './war-alert-dialog.js';
import type * as Motion from './features/motion.js';
import type { WarModal } from '../modal/war-modal.js';
import { getAlertDialogHost } from './alert-dialog-host.js';
import { AlertDialogBaseResult } from './alert-dialog-base-result.js';

/** Entrance and exit animation and the modal accessors of the alert dialog. */
export abstract class AlertDialogBaseMotion extends AlertDialogBaseResult {
  /** Duration of the scripted animation, or 0 when none applies. */
  private get motion(): number {
    const host = getAlertDialogHost(this);
    const still =
      host.testMode ||
      host.motionPreset === 'none' ||
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches;
    return still ? 0 : Math.max(0, host.animationDuration || 0);
  }

  /** Animates only opacity and transform, from the current state. */
  private async applyAnimateDialog(entering: boolean): Promise<void> {
    await this.feature<typeof Motion>('motion')?.animateDialog(this as unknown as WarAlertDialog, entering);
  }

  private get state(): string {
    const host = getAlertDialogHost(this);
    if (!host.open) return 'closed';
    if (host.loading) return 'loading';
    return host.failure ? 'error' : 'open';
  }

  private get modal(): WarModal | null {
    return this.renderRoot.querySelector<WarModal>('war-modal');
  }
}
