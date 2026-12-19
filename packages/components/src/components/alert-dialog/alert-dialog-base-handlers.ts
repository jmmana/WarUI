import type { WarAlertDialog } from './war-alert-dialog.js';
import type * as Timers from './features/timers.js';
import type { WarModalReason } from '../modal/war-modal.js';
import { getAlertDialogHost } from './alert-dialog-host.js';
import { AlertDialogBaseActions } from './alert-dialog-base-actions.js';

/** Bound event handlers of the alert dialog.
 *
 * @csspart modal - The underlying war-modal.
 * @csspart dialog - Native dialog surface.
 * @csspart header - Header region.
 * @csspart title - Title.
 * @csspart body - Body region.
 * @csspart footer - Footer region.
 * @csspart close - Close button.
 * @csspart icon - Status icon.
 * @csspart description - Description.
 * @csspart callout - Callout box.
 * @csspart actions - Action row.
 * @csspart confirm - Confirm button.
 * @csspart cancel - Cancel button.
 * @csspart secondary - Third button.
 * @csspart error - Error banner.
 * @csspart undo - Undo banner.
 * @fires war-before-open - Cancelable, from `show()` and triggers.
 * @fires war-after-open - The dialog is shown.
 * @fires war-open-change - Cancelable, before the dialog closes. Detail `{ open, reason }`.
 * @fires war-after-close - The dialog is hidden.
 * @fires war-confirm - Cancelable, when Confirm is activated.
 * @fires war-after-confirm - The confirmation succeeded.
 * @fires war-cancel - The user dismissed the dialog. Detail `{ reason }`.
 * @fires war-confirm-error - `confirmAction` threw or rejected; the dialog stays open.
 * @fires war-secondary - Cancelable, when the third button is activated.
 * @fires war-extend - The session was extended.
 * @fires war-undo - Undo was chosen during the grace period.
 * @fires war-commit - The undo grace period ended.
 */
export abstract class AlertDialogBaseHandlers extends AlertDialogBaseActions {
  private readonly handleUnload = (event: Event): void => {
    event.preventDefault();
  };

  private readonly handleTrigger = (event: Event): void => {
    const host = getAlertDialogHost(this);
    if (!host.trigger || host.open) return;
    const hit = event
      .composedPath()
      .some((node) => node instanceof Element && node.matches(host.trigger));
    if (hit) void host.show();
  };

  private readonly handleContentClick = (event: Event): void => {
    const host = getAlertDialogHost(this);
    for (const node of event.composedPath()) {
      if (node === this) return;
      if (
        node instanceof Element &&
        node.hasAttribute('data-war-alert-close')
      ) {
        host.handleValue('cancel');
        return;
      }
    }
  };

  private applyHold(): void {
    this.feature<typeof Timers>('timers')?.updateHold(this as unknown as WarAlertDialog);
  }

  private handleHold(): void {
    this.feature<typeof Timers>('timers')?.handleHoldEnd(this as unknown as WarAlertDialog);
  }

  private readonly handleKey = (event: KeyboardEvent): void => {
    const host = getAlertDialogHost(this);
    if (event.key !== 'Enter') return;
    const origin = event.composedPath()[0] as HTMLElement;
    const mod = event.metaKey || event.ctrlKey;
    const onConfirm = origin.getAttribute('part') === 'confirm';
    if (host.preventEnterConfirm && (onConfirm || origin.matches('input'))) {
      event.preventDefault();
      return;
    }
    if (
      (host.shortcut === 'mod-enter' && mod) ||
      (host.shortcut === 'enter' && !origin.matches('button,a,textarea')) ||
      (host.promptLabel && origin.matches('.field'))
    ) {
      event.preventDefault();
      void this.confirm();
    }
  };

  private readonly handleRequest = (event: Event): void => {
    const host = getAlertDialogHost(this);
    if (event.target !== event.currentTarget) return;
    event.stopPropagation();
    // war-modal asks; this element decides.
    event.preventDefault();
    const { reason } = (event as CustomEvent<{ reason: WarModalReason }>)
      .detail;
    if (reason === 'escape' && host.closeOnEscape) host.handleCancel('escape');
    else if (reason === 'backdrop' && host.closeOnBackdrop)
      host.handleCancel('backdrop');
    else if (reason === 'close-button') host.handleCancel('close-button');
    else if (reason === 'timeout') {
      if (host.autoCloseAction === 'confirm') void this.confirm();
      else host.handleValue('timeout');
    }
  };

  private readonly applySwallow = (event: Event): void => {
    if (event.target === event.currentTarget) event.stopPropagation();
  };

  private isSlotted(name: string): boolean {
    return this.querySelector(`:scope > [slot="${name}"]`) !== null;
  }

  private getOutside(id: string): string {
    const root = this.getRootNode() as Document | ShadowRoot;
    return id
      ? id
          .split(' ')
          .map((one) => root.getElementById?.(one)?.textContent?.trim() ?? '')
          .join(' ')
          .trim()
      : '';
  }
}
