import type { ReactiveController } from 'lit';
import { OverlayController } from '../controllers/overlay/overlay-controller.js';
import type { WarDateField } from './date-field.js';

/**
 * Shows the popup of a date or time field as a modal dialog next to it: focus
 * moves in when it opens and returns to the popup button when it closes.
 */
export class DatePopupController implements ReactiveController {
  private readonly overlay: OverlayController;
  private isShown = false;

  constructor(
    private readonly host: WarDateField,
    /** Prepares and focuses the content after the dialog shows. */
    private readonly content: { opened(): void; focus(root: ParentNode): void },
  ) {
    this.overlay = new OverlayController(host, {
      mode: 'modal',
      panel: () => this.dialog ?? undefined,
      anchor: () => host.renderRoot.querySelector<HTMLElement>('[part=toggle]') ?? undefined,
      placement: 'bottom-end',
    });
    host.addController(this);
    host.addEventListener('war-close', this.handleClose);
  }

  private get dialog(): HTMLDialogElement | null {
    return this.host.renderRoot.querySelector('dialog');
  }

  hostUpdated(): void {
    if (this.host.open && !this.isShown) void this.handleDialogOpen();
    else if (!this.host.open && this.isShown) {
      this.isShown = false;
      this.overlay.close('api');
    }
  }

  hostDisconnected(): void {
    this.isShown = false;
  }

  private async handleDialogOpen(): Promise<void> {
    this.isShown = true;
    this.content.opened();
    this.host.requestUpdate();
    await this.host.getRenderComplete();
    const dialog = this.dialog;
    if (!dialog || !this.host.open) {
      this.isShown = false;
      return;
    }
    this.overlay.open();
    this.content.focus(dialog);
  }

  /** Escape or a click outside closed the dialog: the user dismissed it. */
  private readonly handleClose = (event: Event): void => {
    if (event.target !== this.host || !this.isShown) return;
    this.isShown = false;
    if (!this.host.open) return;
    this.host.hide();
    this.host.dispatchEvent(
      new CustomEvent('war-open-change', { detail: { open: false }, bubbles: true, composed: true }),
    );
  };
}
