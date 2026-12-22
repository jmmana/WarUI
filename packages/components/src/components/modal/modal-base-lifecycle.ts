import { type PropertyValues } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { FocusRestoreController } from '../../controllers/focus-restore.js';
import { FocusTrapController } from '../../controllers/focus-trap.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import type { WarModalReason } from './modal-types.js';
import { WarModalDismissed } from './modal-constants.js';
import { getModalHost } from './modal-host.js';
import { show, close, hide, result, extend, resetPosition, settle, dismiss, finishDismiss, showDialog, lockPage, hideDialog, measure, makeInert, confirmDismiss, activate, confirmed } from './modal-dialog.js';
import { stops } from './modal-accessibility.js';
import { applySurfaceStyle } from './modal-media.js';
import { willUpdate, updated } from './modal-lifecycle.js';
import { renderHeader, renderBody, renderFooter, renderPanel } from './modal-render.js';
import { render } from './modal-render-shell.js';

/** Campos privados, delegadores de diálogo, foco y renderizado de `WarModal`. */
export class ModalBaseLifecycle extends WarElement {
  private readonly restorer = new FocusRestoreController(this);

  private readonly trap = new FocusTrapController(this, () => this.stops());

  private unlock?: () => void;

  private pressedBackdrop = false;

  private shownModal = true;

  private home?: Comment;

  private routed = false;

  private left = 0;

  private ticking?: ReturnType<typeof setInterval>;

  private held = false;

  private shift = { x: 0, y: 0 };

  private box?: { width: number; height: number };

  private narrow = false;

  private readonly handled = new WeakSet<Event>();

  private opened = false;

  private paused = false;

  private renders = 0;

  private renderTime = 0;

  private observer?: ResizeObserver;

  private log: { type: string; at: number }[] = [];

  private discarding = false;

  private typed = '';

  private zoom = 1;

  private loaded: { value: unknown } | undefined;

  private failure: unknown;

  private framed = false;

  private never = false;

  private stats: { opens: number; closes: Record<string, number> } = {
    opens: 0,
    closes: {},
  };

  private errors: { field: HTMLElement; message: string }[] = [];

  private cue = false;

  private tip = '';

  private changes: string[] = [];

  private inerted: Element[] = [];

  private readonly live = new LiveRegionController(this, { debounce: 100 });

  private readonly alerts = new LiveRegionController(this, {
    politeness: 'assertive',
    debounce: 100,
  });

  private waiting: {
    resolve: (value: string) => void;
    reject: (error: WarModalDismissed) => void;
  }[] = [];

  private surfaceNames: string[] = [];

  private stops(): HTMLElement[] { return stops(getModalHost(this)); }

  /** Runs the modal willUpdate logic with the changed properties. @exception default-path */
  protected override willUpdate(changed: PropertyValues): void { willUpdate(getModalHost(this), changed); }

  /** Runs the modal updated logic with the changed properties. @exception default-path */
  protected override updated(changed: PropertyValues): void { updated(getModalHost(this), changed); }

  override render() { return render(getModalHost(this)); }

  /** Opens the dialog. */
  show(): void { show(getModalHost(this)); }

  /** Closes the dialog without asking for confirmation. */
  close(returnValue = ''): void { close(getModalHost(this), returnValue); }

  /** Alias of `close()`. */
  hide(returnValue = ''): void { hide(getModalHost(this), returnValue); }

  /**
   * Opens the dialog and resolves with the value of the action or submit that
   * closed it. Dismissals and API closes without a value reject.
   */
  result(): Promise<string> { return result(getModalHost(this)); }

  /** Adds time to a running auto-close countdown. */
  extend(milliseconds = getModalHost(this).autoClose): void { extend(getModalHost(this), milliseconds); }

  /** Restores the original position and size. */
  resetPosition(): void { resetPosition(getModalHost(this)); }

  private settle(reason: WarModalReason, returnValue: string): void { settle(getModalHost(this), reason, returnValue); }

  private dismiss(reason: WarModalReason, returnValue = ''): void { dismiss(getModalHost(this), reason, returnValue); }

  private finishDismiss(reason: WarModalReason, returnValue: string): void { finishDismiss(getModalHost(this), reason, returnValue); }

  private showDialog(): void { showDialog(getModalHost(this)); }

  private lockPage(): () => void { return lockPage(getModalHost(this)); }

  /** Hides the dialog, delegating to the dialog module. @exception default-path */
  private hideDialog(): void { hideDialog(getModalHost(this)); }

  /** Applies the compact layout for a measured width. */
  measure(width: number): void { measure(getModalHost(this), width); }

  /** Fallback for engines without `showModal`: make siblings inert. */
  private makeInert(): void { makeInert(getModalHost(this)); }

  private async confirmDismiss(reason: WarModalReason, returnValue: string,): Promise<void> { return confirmDismiss(getModalHost(this), reason, returnValue); }

  /** Runs the action of a button value, as a click would. */
  activate(value: string): void { activate(getModalHost(this), value); }

  private confirmed(): boolean { return confirmed(getModalHost(this)); }

  /**
   * Set through the CSSOM: a `style` attribute is blocked by a strict
   * Content Security Policy.
   * @exception default-path
   */
  private applySurfaceStyle(): void { applySurfaceStyle(getModalHost(this)); }

  /** Renders the header, delegating to the render module. @exception default-path */
  private renderHeader() { return renderHeader(getModalHost(this)); }

  /** Renders the body, delegating to the render module. @exception default-path */
  private renderBody(): unknown { return renderBody(getModalHost(this)); }

  /** Renders the footer, delegating to the render module. @exception default-path */
  private renderFooter() { return renderFooter(getModalHost(this)); }

  /** Renders the panel, delegating to the render module. @exception default-path */
  private renderPanel(full: boolean | undefined) { return renderPanel(getModalHost(this), full); }
}
