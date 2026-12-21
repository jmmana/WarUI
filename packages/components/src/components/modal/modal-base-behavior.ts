import { ModalBaseLifecycle } from './modal-base-lifecycle.js';
import 'lit';
import type { WarModalReason } from './modal-types.js';
import { getModalHost } from './modal-host.js';
import { passive, dialog } from './modal-dialog.js';
import { onHistory, onViewport, onMessage, onFocusIn, onInput, onCancel, onNativeClose, onPointer, onPointerDown, onBackdropClick, onSubmit, onAction } from './modal-events.js';
import { store, startTimer, stopTimer, hold, attention, refresh, pause, resume, destroy, suppressed, remember, forget } from './modal-timer.js';
import { announce, say, focus, keymap, describe, describeChanges, note, now, eventLog, diagnostics, getStats, resetStats, getState, onKeyDown, rove, onInvalid } from './modal-accessibility.js';
import { next, back, showMedia, printableContent, print, retry, fail, moveBy, resizeBy, text, showTip, surfaceStyle } from './modal-media.js';
import './modal-render-shell.js';
import type { WarModal } from './war-modal.js';

/** Conexión al DOM, eventos, temporizador, accesibilidad, teclado, medios y estado de `WarModal`. */
export class ModalBaseBehavior extends ModalBaseLifecycle {
  private store(name: string, value?: string | null): string | null { return store(getModalHost(this), name, value); }

  private announce(open: boolean, reason: WarModalReason, returnValue: string,): void { announce(getModalHost(this), open, reason, returnValue); }

  /** Returns whether the modal is passive, delegating to the dialog module. @exception default-path */
  private get passive(): boolean { return passive(getModalHost(this)); }

  private get dialog(): HTMLDialogElement | null { return dialog(getModalHost(this)); }

  /** Adds the window listeners for messages, history and viewport changes. @exception default-path */
  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    view?.addEventListener('message', this.onMessage);
    view?.addEventListener('popstate', this.onHistory);
    view?.addEventListener('hashchange', this.onHistory);
    view?.addEventListener('resize', this.onViewport);
    view?.visualViewport?.addEventListener('resize', this.onViewport);
    view?.visualViewport?.addEventListener('scroll', this.onViewport);
    if (this.hasUpdated) this.requestUpdate();
    else this.onHistory();
  }

  /** Removes the window listeners and hides the dialog. @exception default-path */
  override disconnectedCallback(): void {
    const view = this.ownerDocument.defaultView;
    view?.removeEventListener('message', this.onMessage);
    view?.removeEventListener('popstate', this.onHistory);
    view?.removeEventListener('hashchange', this.onHistory);
    view?.removeEventListener('resize', this.onViewport);
    view?.visualViewport?.removeEventListener('resize', this.onViewport);
    view?.visualViewport?.removeEventListener('scroll', this.onViewport);
    getModalHost(this).hideDialog();
    super.disconnectedCallback();
  }

  /** Reacts to history changes by delegating to the events module. @exception default-path */
  private readonly onHistory = (): void => onHistory(getModalHost(this));

  /** Reacts to viewport changes by delegating to the events module. @exception default-path */
  private readonly onViewport = (update: boolean | Event = true): void => onViewport(getModalHost(this), update);

  private startTimer(): void { startTimer(getModalHost(this)); }

  private stopTimer(): void { stopTimer(getModalHost(this)); }

  private hold(value: boolean): void { hold(getModalHost(this), value); }

  /** Draws attention to the open dialog with motion and a text cue. */
  attention(): void { attention(getModalHost(this)); }

  /** Announces a message to screen readers, honouring `announcements`. */
  say(message: string): void { say(getModalHost(this), message); }

  /** Moves focus to the preferred element inside the dialog. */
  override focus(options?: FocusOptions): void { focus(getModalHost(this), options); }

  /** Keys handled by the dialog and what they do. */
  keymap(): Record<string, string> { return keymap(getModalHost(this)); }

  /** Plain-text summary matching what is visible. */
  describe(): string { return describe(getModalHost(this)); }

  /** Recent open, close and content changes, oldest first. */
  describeChanges(): string[] { return describeChanges(getModalHost(this)); }

  private note(change: string): void { note(getModalHost(this), change); }

  private now(): number { return now(getModalHost(this)); }

  /** Recent lifecycle events with their time, oldest first. */
  eventLog(): { type: string; at: number }[] { return eventLog(getModalHost(this)); }

  /** Local rendering diagnostics; nothing is sent. */
  diagnostics() { return diagnostics(getModalHost(this)); }

  /** Applies several properties in one render. */
  refresh(patch: Partial<WarModal>): Promise<boolean> { return refresh(getModalHost(this), patch); }

  /** Stops the countdown and animations until `resume()`. */
  pause(): void { pause(getModalHost(this)); }

  /** Continues after `pause()`. */
  resume(): void { resume(getModalHost(this)); }

  /** Closes, releases every listener and removes the element. */
  destroy(): void { destroy(getModalHost(this)); }

  /** True while a saved "do not show again" is still valid. */
  suppressed(): boolean { return suppressed(getModalHost(this)); }

  /** Saves the dismissal so `show()` does nothing until it expires. */
  remember(): void { remember(getModalHost(this)); }

  /** Clears a saved dismissal. */
  forget(): void { forget(getModalHost(this)); }

  /** Local counters of opens and closes by reason. Nothing is sent anywhere. */
  getStats(): { opens: number; closes: Record<string, number> } { return getStats(getModalHost(this)); }

  /** Clears the counters. */
  resetStats(): void { resetStats(getModalHost(this)); }

  /** Snapshot of the visible state, for tests and debugging. */
  getState() { return getState(getModalHost(this)); }

  /** Validates the current wizard step and advances; false when blocked. */
  next(): boolean { return next(getModalHost(this)); }

  /** Goes to the previous wizard step. */
  back(): void { back(getModalHost(this)); }

  /** Shows another media item, wrapping around. */
  showMedia(index: number): void { showMedia(getModalHost(this), index); }

  /** Builds the printable copy: content without any controls. */
  printableContent(): HTMLElement { return printableContent(getModalHost(this)); }

  /** Prints the dialog content in an isolated frame. */
  print(): void { print(getModalHost(this)); }

  /** Runs the `loader` again after a failure. */
  async retry(): Promise<void> { return retry(getModalHost(this)); }

  private fail(error: unknown): void { fail(getModalHost(this), error); }

  private readonly onMessage = (event: MessageEvent): void => onMessage(getModalHost(this), event);

  /** Moves the dialog by a number of pixels, kept within the viewport. */
  moveBy(x: number, y: number): void { moveBy(getModalHost(this), x, y); }

  /** Changes the size by a number of pixels, respecting the minimum size. */
  resizeBy(width: number, height: number): void { resizeBy(getModalHost(this), width, height); }

  private readonly onKeyDown = (event: KeyboardEvent): void => onKeyDown(getModalHost(this), event);

  /** Arrow keys move inside a `data-war-group` container. */
  private rove(event: KeyboardEvent): boolean { return rove(getModalHost(this), event); }

  private readonly onInvalid = (event: Event): void => onInvalid(getModalHost(this), event);

  private readonly onFocusIn = (event: Event): void => onFocusIn(getModalHost(this), event);

  private readonly onInput = (event: Event): void => onInput(getModalHost(this), event);

  private readonly onCancel = (event: Event): void => onCancel(getModalHost(this), event);

  private readonly onNativeClose = (): void => onNativeClose(getModalHost(this));

  /** The backdrop belongs to the dialog box; hovering it must not pause. */
  private readonly onPointer = (event: Event): void => onPointer(getModalHost(this), event);

  private readonly onPointerDown = (event: Event): void => onPointerDown(getModalHost(this), event);

  private readonly onBackdropClick = (event: Event): void => onBackdropClick(getModalHost(this), event);

  private readonly onSubmit = (event: Event): void => onSubmit(getModalHost(this), event);

  private readonly onAction = (event: Event): void => onAction(getModalHost(this), event);

  /** Returns the localized message for a key, delegating to the media module. @exception default-path */
  private text(key: string, values: Record<string, string | number> = {}) { return text(getModalHost(this), key, values); }

  private showTip(value: string): void { showTip(getModalHost(this), value); }

  /** Returns the surface style map, delegating to the media module. @exception default-path */
  private surfaceStyle(): Record<string, string> { return surfaceStyle(getModalHost(this)); }
}
