import { html, nothing, type PropertyValues } from 'lit';

import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import '../modal/war-modal.js';

import { alertDialogCoreStyles } from './alert-dialog-core-styles.js';
import type * as Coordination from './features/coordination.js';

import type * as Timers from './features/timers.js';
import { defineFeatures } from '../../base/features.js';
import {
  type WarAlertDialogReason,
  type WarAlertDialogResult,
} from './alert-dialog-types.js';

import { defaults } from './alert-dialog-defaults.js';

import { getAlertDialogHost } from './alert-dialog-host.js';
import { decisions, loadDecisions } from './alert-dialog-decisions.js';
import { AlertDialogBaseContentProperties } from './alert-dialog-base-content-properties.js';

/**
 * Modal confirmation that interrupts the user until they confirm or cancel.
 * Built on `war-modal`, which provides the native top layer, focus trap,
 * focus restoration and scroll lock.
 * @tag war-alert-dialog
 * @attr {boolean} open - Shows the dialog. The element updates it when the user closes.
 * @attr {boolean} default-open - Initial open state for uncontrolled use.
 * @attr {string} intent - `neutral | info | success | warning | danger`.
 * @attr {string} heading - Title and accessible name.
 * @attr {boolean} close-on-backdrop - Lets a backdrop click cancel. Off by default.
 * @attr {boolean} close-on-escape - Set `close-on-escape="false"` to ignore Escape.
 * @slot - Extra body content. `data-war-alert-close` closes the dialog.
 * @slot title - Rich title.
 * @slot description - Rich description.
 * @slot icon - Replaces the status icon.
 * @slot hero - Media banner.
 * @slot footer - Replaces the built-in actions.
 * @slot footer-start - Auxiliary link at the start of the footer.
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
export class WarAlertDialog extends AlertDialogBaseContentProperties {
  static override styles = [WarElement.styles, alertDialogCoreStyles];

  /** Loaded when one of their properties is set; `alert-dialog/full` loads all. */
  static override features = defineFeatures({
    guards: {
      props: {
        confirmText: '',
        preventPaste: false,
        requireCheckbox: '',
        promptLabel: '',
        promptType: 'text',
        value: '',
        checklist: [],
        rememberLabel: '',
        rememberKey: '',
        storage: undefined,
      },
      load: () => import('./features/guards.js'),
    },
    details: {
      props: { callout: '', items: [], errorCode: '', details: '' },
      load: () => import('./features/details.js'),
    },
    timers: {
      props: {
        confirmDelay: 0,
        holdMs: 0,
        undoMs: 0,
        sessionSeconds: 0,
        cooldownMs: 0,
      },
      load: () => import('./features/timers.js'),
    },
    motion: {
      props: { animationDuration: 0, motionPreset: 'fade' },
      load: () => import('./features/motion.js'),
    },
    coordination: {
      props: { steps: [], step: 0, guardUnload: false, crossTabKey: '' },
      load: () => import('./features/coordination.js'),
    },
    surfaces: {
      props: {
        surface: 'outlined',
        density: 'comfortable',
        headerStyle: 'accent',
        elevated: false,
        buttonOrder: 'end',
      },
      load: () => import('./features/surfaces.js'),
    },
  });

  constructor() {
    super();
    Object.assign(this, defaults);
    this.addEventListener('click', getAlertDialogHost(this).handleContentClick);
  }

  /** A press that still waits for its code belongs to the opening it was made in. */
  override requestUpdate(
    ...args: Parameters<AlertDialogBaseContentProperties['requestUpdate']>
  ): void {
    if (args[0] === 'open')
      getAlertDialogHost(this).pendingDecision = undefined;
    super.requestUpdate(...args);
  }

  /** An open dialog is ready once its confirm flow is here. */
  protected override getUpdateComplete(): Promise<boolean> {
    const done = super.getUpdateComplete();
    return done.then((ok) =>
      decisions.load ? decisions.load.then(() => ok) : ok,
    );
  }

  override connectedCallback(): void {
    const host = getAlertDialogHost(this);
    super.connectedCallback();
    if (!this.hasUpdated && this.defaultOpen) this.open = true;
    else if (this.hasUpdated) this.requestUpdate();
    this.ownerDocument.addEventListener('click', host.handleTrigger);
    if (typeof MutationObserver === 'function') {
      // Language and direction may change while the dialog is open.
      host.observer = new MutationObserver(() => this.requestUpdate());
      for (const node of [this, this.ownerDocument.documentElement])
        host.observer.observe(node, { attributeFilter: ['lang', 'dir'] });
    }
  }

  override disconnectedCallback(): void {
    const host = getAlertDialogHost(this);
    this.ownerDocument.removeEventListener('click', host.handleTrigger);
    host.observer?.disconnect();
    host.isShown = false;
    host.pendingDecision = undefined;
    host.applyRelease();
    super.disconnectedCallback();
  }

  /**
   * Opens the dialog and resolves when it closes. A remembered choice resolves
   * as confirmed without opening.
   */
  show(): Promise<WarAlertDialogResult> {
    const host = getAlertDialogHost(this);
    const answered = new Promise<WarAlertDialogResult>((resolve) =>
      host.waiting.push(resolve),
    );
    if (this.rememberKey && host.applyValue()?.getItem(this.rememberKey))
      host.applySettle({ ...host.getResult('confirm'), remember: true });
    else if (!this.open) {
      if (host.isCooling || !this.emit('before-open', {}, { cancelable: true }))
        host.applySettle(host.getResult('api'));
      else this.open = true;
    }
    return answered;
  }

  /** Closes the dialog without a user decision. */
  close(reason: WarAlertDialogReason = 'api'): void {
    const host = getAlertDialogHost(this);
    host.handleValue(reason);
  }

  protected override willUpdate(changed: PropertyValues): void {
    const host = getAlertDialogHost(this);
    if (changed.has('open'))
      host.isLeaving = !this.open && host.isShown && host.motion > 0;
    if (changed.has('open') && this.open && !host.isShown) {
      host.typed = '';
      host.isTicked = false;
      host.isRemember = false;
      host.excluded.clear();
      host.failure = '';
      host.progressValue = -1;
      host.reason = 'api';
      if (this.promptLabel) this.value = '';
      if (this.steps.length) this.step = 0;
    }
    if (this.open) {
      host.isMounted = true;
      if (!decisions.module && !decisions.load) void loadDecisions();
    }
    if (!this.open && this.unmountOnClose && !host.isShown && !host.isLeaving)
      host.isMounted = false;
    this.setAttribute('data-war-state', host.state);
  }

  protected override updated(changed: PropertyValues): void {
    const host = getAlertDialogHost(this);
    if (this.open !== host.isShown) {
      host.isShown = this.open;
      if (this.open) void host.applyEntered();
      else host.applyLeft();
      return;
    }
    if (!this.open || !host.isShown) return;
    const timers = this.feature<typeof Timers>('timers');
    if (
      changed.has('confirmDelay') &&
      this.confirmDelay > 0 &&
      !host.timers.has('delay')
    )
      timers?.applyDelay(this);
    if (
      changed.has('sessionSeconds') &&
      this.sessionSeconds > 0 &&
      !host.timers.has('session')
    )
      timers?.applySession(this);
    if (
      (changed.has('guardUnload') || changed.has('crossTabKey')) &&
      (this.guardUnload || (this.crossTabKey && !host.channel))
    )
      this.feature<typeof Coordination>('coordination')?.applyAttach(this);
  }

  override render() {
    const host = getAlertDialogHost(this);
    return html`${host.isMounted ? host.renderModal() : nothing}${this.renderFeature(
      'timers',
      'undo',
    )}`;
  }
}

defineWarElement('alert-dialog', WarAlertDialog);

declare global {
  interface HTMLElementTagNameMap {
    'war-alert-dialog': WarAlertDialog;
  }
}

export {
  type WarAlertDialogReason,
  type WarAlertDialogResult,
  type WarAlertDialogStep,
  type WarAlertDialogContext,
  type WarAlertDialogStore,
} from './alert-dialog-types.js';
export { setWarAlertDialogDefaults } from './alert-dialog-defaults.js';
