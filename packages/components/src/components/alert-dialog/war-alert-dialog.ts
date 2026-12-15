import { html, nothing, type PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import '../modal/war-modal.js';
import type { WarModal, WarModalReason } from '../modal/war-modal.js';
import {
  warAlertDialogLabels,
  type WarAlertDialogLabels,
} from './alert-dialog-i18n.js';
import { alertDialogCoreStyles } from './alert-dialog-core-styles.js';
import type * as Coordination from './features/coordination.js';
import type * as Motion from './features/motion.js';
import type * as Timers from './features/timers.js';

export type WarAlertDialogReason =
  | 'confirm'
  | 'cancel'
  | 'secondary'
  | 'close-button'
  | 'escape'
  | 'backdrop'
  | 'timeout'
  | 'remote'
  | 'preempted'
  | 'api';

export interface WarAlertDialogResult {
  confirmed: boolean;
  reason: WarAlertDialogReason;
  /** Text of the prompt field. */
  value: string;
  /** Selected checklist entries. */
  selected: string[];
  /** The "do not ask again" box was ticked. */
  remember: boolean;
}

export interface WarAlertDialogStep {
  heading: string;
  description?: string;
}

export interface WarAlertDialogContext {
  /** Shows a progress bar and a step label while `confirmAction` runs. */
  progress: (value: number, label?: string) => void;
  value: string;
  selected: string[];
}

export type WarAlertDialogStore = Pick<Storage, 'getItem' | 'setItem'>;

const icons = {
  neutral: '●',
  info: 'ℹ',
  success: '✓',
  warning: '⚠',
  danger: '✖',
};

const emptyStrings: string[] = [];
const emptySteps: WarAlertDialogStep[] = [];

let defaults: Partial<WarAlertDialog> = {};

/** Defaults applied to every alert dialog created afterwards. */
export function setWarAlertDialogDefaults(
  next: Partial<WarAlertDialog> = {},
): void {
  defaults = next;
}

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
export class WarAlertDialog extends WarElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    intent: { type: String, reflect: true },
    heading: { type: String },
    subtitle: { type: String },
    description: { type: String },
    confirmLabel: { type: String, attribute: 'confirm-label' },
    cancelLabel: { type: String, attribute: 'cancel-label' },
    secondaryLabel: { type: String, attribute: 'secondary-label' },
    confirmVariant: { type: String, attribute: 'confirm-variant' },
    cancelVariant: { type: String, attribute: 'cancel-variant' },
    closeOnBackdrop: { type: Boolean, attribute: 'close-on-backdrop' },
    closeOnEscape: {
      attribute: 'close-on-escape',
      converter: (value: string | null) => value !== 'false',
    },
    initialFocus: { type: String, attribute: 'initial-focus' },
    fallbackFocus: { type: String, attribute: 'fallback-focus' },
    loading: { type: Boolean, reflect: true },
    elevated: { type: Boolean, reflect: true },
    confirmAction: { attribute: false },
    secondaryAction: { attribute: false },
    afterConfirmAction: { attribute: false },
    trigger: { type: String },
    scrollable: { type: Boolean, attribute: 'no-scroll-lock' },
    backdropVariant: { type: String, attribute: 'backdrop-variant' },
    backdropOpacity: { type: Number, attribute: 'backdrop-opacity' },
    motionPreset: { type: String, attribute: 'motion-preset' },
    autoCloseMs: { type: Number, attribute: 'auto-close-ms' },
    autoCloseAction: { type: String, attribute: 'auto-close-action' },
    hideIcon: { type: Boolean, attribute: 'hide-icon' },
    showCloseButton: { type: Boolean, attribute: 'show-close-button' },
    size: { type: String, reflect: true },
    dividers: { type: Boolean },
    callout: { type: String },
    items: { attribute: false },
    placement: { type: String },
    errorCode: { type: String, attribute: 'error-code' },
    details: { type: String },
    draggableHeader: { type: Boolean, attribute: 'draggable-header' },
    buttonOrder: { type: String, attribute: 'button-order', reflect: true },
    confirmDelay: { type: Number, attribute: 'confirm-delay' },
    shortcut: { type: String },
    confirmDisabled: { type: Boolean, attribute: 'confirm-disabled' },
    cancelDisabled: { type: Boolean, attribute: 'cancel-disabled' },
    hideCancel: { type: Boolean, attribute: 'hide-cancel' },
    confirmText: { type: String, attribute: 'confirm-text' },
    preventPaste: { type: Boolean, attribute: 'prevent-paste' },
    requireCheckbox: { type: String, attribute: 'require-checkbox' },
    promptLabel: { type: String, attribute: 'prompt-label' },
    promptType: { type: String, attribute: 'prompt-type' },
    value: { type: String },
    checklist: { attribute: false },
    rememberLabel: { type: String, attribute: 'remember-label' },
    rememberKey: { type: String, attribute: 'remember-key' },
    storage: { attribute: false },
    holdMs: { type: Number, attribute: 'hold-ms' },
    undoMs: { type: Number, attribute: 'undo-ms' },
    preventEnterConfirm: { type: Boolean, attribute: 'prevent-enter-confirm' },
    sessionSeconds: { type: Number, attribute: 'session-seconds' },
    labelledBy: { type: String, attribute: 'labelled-by' },
    describedBy: { type: String, attribute: 'described-by' },
    locale: { type: String },
    messages: { attribute: false },
    subject: { type: String },
    surface: { type: String, reflect: true },
    density: { type: String, reflect: true },
    headerStyle: { type: String, attribute: 'header-style', reflect: true },
    form: { type: String },
    unmountOnClose: { type: Boolean, attribute: 'unmount-on-close' },
    errorMessage: { type: String, attribute: 'error-message' },
    testMode: { type: Boolean, attribute: 'test-mode' },
    guardUnload: { type: Boolean, attribute: 'guard-unload' },
    cooldownMs: { type: Number, attribute: 'cooldown-ms' },
    animationDuration: { type: Number, attribute: 'animation-duration' },
    steps: { attribute: false },
    step: { type: Number },
    crossTabKey: { type: String, attribute: 'cross-tab-key' },
  };
  static override styles = [WarElement.styles, alertDialogCoreStyles];

  /** Loaded when one of their properties is set; `alert-dialog/full` loads all. */
  static override features = {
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
  };

  declare open: boolean;
  declare defaultOpen: boolean;
  declare intent: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
  declare heading: string;
  declare subtitle: string;
  declare description: string;
  /** Empty uses the localised default. */
  declare confirmLabel: string;
  /** Empty uses the localised default. */
  declare cancelLabel: string;
  /** Adds a third action. */
  declare secondaryLabel: string;
  declare confirmVariant: 'solid' | 'outlined' | 'ghost';
  declare cancelVariant: 'solid' | 'outlined' | 'ghost';
  declare closeOnBackdrop: boolean;
  declare closeOnEscape: boolean;
  declare initialFocus:
    'auto' | 'cancel' | 'confirm' | 'content' | 'input' | 'close';
  declare fallbackFocus: string;
  declare loading: boolean;
  declare elevated: boolean;
  /** Runs on Confirm. While its promise is pending the dialog is locked. */
  declare confirmAction:
    ((context: WarAlertDialogContext) => unknown) | undefined;
  /** Runs on the third button. */
  declare secondaryAction: (() => unknown) | undefined;
  /** Runs after a successful confirmation has closed the dialog. */
  declare afterConfirmAction:
    ((result: WarAlertDialogResult) => unknown) | undefined;
  /** CSS selector of elements that open the dialog when clicked. */
  declare trigger: string;
  /** Keeps the page scrollable while open. */
  declare scrollable: boolean;
  declare backdropVariant: 'dim' | 'blur' | 'solid' | 'none';
  declare backdropOpacity: number;
  declare motionPreset: 'scale' | 'fade' | 'slide-up' | 'none';
  declare autoCloseMs: number;
  /** Outcome applied when the countdown ends. */
  declare autoCloseAction: 'cancel' | 'confirm';
  declare hideIcon: boolean;
  declare showCloseButton: boolean;
  declare size: 'sm' | 'md' | 'lg' | 'auto';
  declare dividers: boolean;
  declare callout: string;
  /** Names of the affected items. */
  declare items: string[];
  declare placement: 'center' | 'top' | 'bottom-sheet';
  declare errorCode: string;
  declare details: string;
  declare draggableHeader: boolean;
  declare buttonOrder: 'end' | 'start' | 'split' | 'stacked';
  /** Milliseconds before Confirm can be used. */
  declare confirmDelay: number;
  declare shortcut: '' | 'enter' | 'mod-enter';
  declare confirmDisabled: boolean;
  declare cancelDisabled: boolean;
  /** Acknowledge-only dialog. */
  declare hideCancel: boolean;
  /** Phrase the user must type before confirming. */
  declare confirmText: string;
  declare preventPaste: boolean;
  /** Label of a box that must be ticked before confirming. */
  declare requireCheckbox: string;
  /** Shows a single input. */
  declare promptLabel: string;
  declare promptType: 'text' | 'password' | 'pin';
  /** Value of the prompt input. */
  declare value: string;
  /** Entries the user can include or leave out. */
  declare checklist: string[];
  declare rememberLabel: string;
  /** Storage key; a remembered choice makes `show()` confirm at once. */
  declare rememberKey: string;
  declare storage: WarAlertDialogStore | undefined;
  /** Milliseconds Confirm must be held. */
  declare holdMs: number;
  declare undoMs: number;
  declare preventEnterConfirm: boolean;
  /** Session expiry countdown; Confirm extends the session. */
  declare sessionSeconds: number;
  /** Id of an outside element that names the dialog. */
  declare labelledBy: string;
  /** Id of an outside element that describes the dialog. */
  declare describedBy: string;
  declare locale: string;
  declare messages: Partial<WarAlertDialogLabels> | undefined;
  /** Dynamic value shown in a `bdi` where the description says `{subject}`. */
  declare subject: string;
  declare surface: 'elevated' | 'outlined' | 'glass' | 'flat';
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare headerStyle: 'none' | 'accent' | 'tint';
  /** Id of a form submitted by Confirm after it validates. */
  declare form: string;
  declare unmountOnClose: boolean;
  /** Shown when `confirmAction` fails. Defaults to the error text. */
  declare errorMessage: string;
  /** Removes animation and delays. */
  declare testMode: boolean;
  declare guardUnload: boolean;
  declare cooldownMs: number;
  /**
   * Milliseconds of the Web Animations entrance and exit of `motionPreset`.
   * 0 keeps the CSS entrance. Reduced motion and test mode make it instant.
   */
  declare animationDuration: number;
  private leaving = false;
  private animation?: Animation;
  declare steps: WarAlertDialogStep[];
  declare step: number;
  /** Closing in one tab closes the same key in the others. */
  declare crossTabKey: string;

  private shown = false;
  private mounted = false;
  private typed = '';
  private ticked = false;
  private remember = false;
  private excluded = new Set<string>();
  private waitingDelay = 0;
  private sessionLeft = 0;
  private holding = false;
  private failure = '';
  private progressValue = -1;
  private progressLabel = '';
  private undoPending = false;
  private cooling = false;
  private running = false;
  private reason: WarAlertDialogReason = 'api';
  private waiting: ((result: WarAlertDialogResult) => void)[] = [];
  private timers = new Map<string, ReturnType<typeof setTimeout>>();
  private channel?: BroadcastChannel;
  private observer?: MutationObserver;

  constructor() {
    super();
    Object.assign(this, {
      open: false,
      defaultOpen: false,
      intent: 'neutral',
      heading: '',
      subtitle: '',
      description: '',
      confirmLabel: '',
      cancelLabel: '',
      secondaryLabel: '',
      confirmVariant: 'solid',
      cancelVariant: 'outlined',
      closeOnBackdrop: false,
      closeOnEscape: true,
      initialFocus: 'auto',
      fallbackFocus: '',
      loading: false,
      elevated: false,
      trigger: '',
      scrollable: false,
      backdropVariant: 'dim',
      backdropOpacity: 0.5,
      motionPreset: 'fade',
      autoCloseMs: 0,
      autoCloseAction: 'cancel',
      hideIcon: false,
      showCloseButton: false,
      size: 'sm',
      dividers: false,
      callout: '',
      items: emptyStrings,
      placement: 'center',
      errorCode: '',
      details: '',
      draggableHeader: false,
      buttonOrder: 'end',
      confirmDelay: 0,
      shortcut: '',
      confirmDisabled: false,
      cancelDisabled: false,
      hideCancel: false,
      confirmText: '',
      preventPaste: false,
      requireCheckbox: '',
      promptLabel: '',
      promptType: 'text',
      value: '',
      checklist: emptyStrings,
      rememberLabel: '',
      rememberKey: '',
      holdMs: 0,
      undoMs: 0,
      preventEnterConfirm: false,
      sessionSeconds: 0,
      labelledBy: '',
      describedBy: '',
      locale: '',
      subject: '',
      surface: 'outlined',
      density: 'comfortable',
      headerStyle: 'accent',
      form: '',
      unmountOnClose: false,
      errorMessage: '',
      testMode: false,
      guardUnload: false,
      cooldownMs: 0,
      animationDuration: 0,
      steps: emptySteps,
      step: 0,
      crossTabKey: '',
      ...defaults,
    });
    this.addEventListener('click', this.onContentClick);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasUpdated && this.defaultOpen) this.open = true;
    else if (this.hasUpdated) this.requestUpdate();
    this.ownerDocument.addEventListener('click', this.onTrigger);
    if (typeof MutationObserver === 'function') {
      // Language and direction may change while the dialog is open.
      this.observer = new MutationObserver(() => this.requestUpdate());
      for (const node of [this, this.ownerDocument.documentElement])
        this.observer.observe(node, { attributeFilter: ['lang', 'dir'] });
    }
  }

  override disconnectedCallback(): void {
    this.ownerDocument.removeEventListener('click', this.onTrigger);
    this.observer?.disconnect();
    this.shown = false;
    this.release();
    super.disconnectedCallback();
  }

  /**
   * Opens the dialog and resolves when it closes. A remembered choice resolves
   * as confirmed without opening.
   */
  show(): Promise<WarAlertDialogResult> {
    const answered = new Promise<WarAlertDialogResult>((resolve) =>
      this.waiting.push(resolve),
    );
    if (this.rememberKey && this.store()?.getItem(this.rememberKey))
      this.settle({ ...this.result('confirm'), remember: true });
    else if (!this.open) {
      if (this.cooling || !this.emit('before-open', {}, { cancelable: true }))
        this.settle(this.result('api'));
      else this.open = true;
    }
    return answered;
  }

  /** Closes the dialog without a user decision. */
  close(reason: WarAlertDialogReason = 'api'): void {
    this.request(reason);
  }

  private result(reason: WarAlertDialogReason): WarAlertDialogResult {
    return {
      confirmed: reason === 'confirm',
      reason,
      value: this.value,
      selected: this.checklist.filter((entry) => !this.excluded.has(entry)),
      remember: this.remember,
    };
  }

  private settle(result: WarAlertDialogResult): void {
    for (const resolve of this.waiting.splice(0)) resolve(result);
  }

  private store(): WarAlertDialogStore | undefined {
    try {
      return this.storage ?? this.ownerDocument.defaultView?.localStorage;
    } catch {
      return undefined;
    }
  }

  private get language(): string {
    return (
      this.locale ||
      this.closest('[lang]')?.getAttribute('lang') ||
      this.ownerDocument.documentElement.lang ||
      'en'
    );
  }

  private text(): WarAlertDialogLabels {
    return { ...warAlertDialogLabels(this.language), ...this.messages };
  }

  private later(name: string, run: () => void, ms: number): void {
    clearTimeout(this.timers.get(name));
    this.timers.set(name, setTimeout(run, ms));
  }

  private release(): void {
    for (const [name, timer] of this.timers)
      if (name !== 'cooldown' && name !== 'undo') clearTimeout(timer);
    this.ownerDocument.defaultView?.removeEventListener(
      'beforeunload',
      this.onUnload,
    );
    this.channel?.close();
    this.channel = undefined;
  }

  private readonly onUnload = (event: Event): void => {
    event.preventDefault();
  };

  private readonly onTrigger = (event: Event): void => {
    if (!this.trigger || this.open) return;
    const hit = event
      .composedPath()
      .some((node) => node instanceof Element && node.matches(this.trigger));
    if (hit) void this.show();
  };

  private readonly onContentClick = (event: Event): void => {
    for (const node of event.composedPath()) {
      if (node === this) return;
      if (
        node instanceof Element &&
        node.hasAttribute('data-war-alert-close')
      ) {
        this.request('cancel');
        return;
      }
    }
  };

  /** Duration of the scripted animation, or 0 when none applies. */
  private get motion(): number {
    const still =
      this.testMode ||
      this.motionPreset === 'none' ||
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches;
    return still ? 0 : Math.max(0, this.animationDuration || 0);
  }

  /** Animates only opacity and transform, from the current state. */
  private async animateDialog(entering: boolean): Promise<void> {
    await this.feature<typeof Motion>('motion')?.animateDialog(this, entering);
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('open'))
      this.leaving = !this.open && this.shown && this.motion > 0;
    if (changed.has('open') && this.open && !this.shown) {
      this.typed = '';
      this.ticked = false;
      this.remember = false;
      this.excluded.clear();
      this.failure = '';
      this.progressValue = -1;
      this.reason = 'api';
      if (this.promptLabel) this.value = '';
      if (this.steps.length) this.step = 0;
    }
    if (this.open) this.mounted = true;
    else if (this.unmountOnClose && !this.shown && !this.leaving)
      this.mounted = false;
    this.setAttribute('data-war-state', this.state);
  }

  private get state(): string {
    if (!this.open) return 'closed';
    if (this.loading) return 'loading';
    return this.failure ? 'error' : 'open';
  }

  private get modal(): WarModal | null {
    return this.renderRoot.querySelector<WarModal>('war-modal');
  }

  protected override updated(changed: PropertyValues): void {
    if (this.open !== this.shown) {
      this.shown = this.open;
      if (this.open) void this.entered();
      else this.left();
      return;
    }
    if (!this.open || !this.shown) return;
    const timers = this.feature<typeof Timers>('timers');
    if (
      changed.has('confirmDelay') &&
      this.confirmDelay > 0 &&
      !this.timers.has('delay')
    )
      timers?.startDelay(this);
    if (
      changed.has('sessionSeconds') &&
      this.sessionSeconds > 0 &&
      !this.timers.has('session')
    )
      timers?.startSession(this);
    if (
      (changed.has('guardUnload') || changed.has('crossTabKey')) &&
      (this.guardUnload || (this.crossTabKey && !this.channel))
    )
      this.feature<typeof Coordination>('coordination')?.attach(this);
  }

  /** Development warnings; silent unless `setDevMode(true)` was called. */
  private diagnose(): void {
    const warn = (message: string) => devWarn('war-alert-dialog', message);
    const named = this.heading || this.querySelector('[slot="title"]');
    if (!named) warn('set heading so the dialog has an accessible name.');
    if (/^(ok|yes)$/i.test(this.confirmLabel?.trim() ?? ''))
      warn('name the action in confirm-label, for example "Delete project".');
    if (this.intent === 'danger' && this.closeOnBackdrop)
      warn('a danger dialog should not close on a backdrop click.');
  }

  private async entered(): Promise<void> {
    this.diagnose();
    const timers = this.feature<typeof Timers>('timers');
    timers?.startDelay(this);
    timers?.startSession(this);
    this.feature<typeof Coordination>('coordination')?.attach(this);
    await this.modal?.updateComplete;
    if (!this.open) return;
    void this.animateDialog(true);
    this.requestUpdate();
    await this.updateComplete;
    this.initialTarget()?.focus();
    this.emit('after-open', {});
  }

  private left(): void {
    const result = this.result(this.reason);
    this.release();
    this.loading = false;
    this.feature<typeof Timers>('timers')?.startCooldown(this);
    const waiting = this.waiting.splice(0);
    const closed = () => {
      this.emit('after-close', {});
      for (const resolve of waiting) resolve(result);
      if (this.unmountOnClose) this.requestUpdate();
    };
    if (!this.leaving) {
      void this.modal?.updateComplete.then(closed);
      return;
    }
    void this.animateDialog(false).then(async () => {
      if (!this.open) {
        this.leaving = false;
        this.requestUpdate();
        await this.updateComplete;
        await this.modal?.updateComplete;
        this.animation?.cancel();
      }
      closed();
    });
  }

  /** Selector, among the nodes given to war-modal, of the preferred target. */
  private initialSelector(): string {
    const target = this.initialFocus;
    if (
      (target === 'input' || target === 'auto') &&
      (this.confirmText || this.promptLabel)
    )
      return '.field';
    if (target === 'confirm' || target === 'cancel') return `[part=${target}]`;
    return this.intent === 'danger' || this.intent === 'warning'
      ? '[part=cancel]'
      : '[part=confirm]';
  }

  private initialTarget(): HTMLElement | null | undefined {
    if (this.initialFocus === 'close')
      return this.modal?.shadowRoot?.querySelector<HTMLElement>('[part=close]');
    const content =
      this.initialFocus === 'content'
        ? this.querySelector<HTMLElement>(
            'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])',
          )
        : null;
    return (
      content ??
      this.renderRoot.querySelector<HTMLElement>(this.initialSelector())
    );
  }

  private request(reason: WarAlertDialogReason): void {
    if (!this.open) return;
    if (
      !this.emit('open-change', { open: false, reason }, { cancelable: true })
    )
      return;
    this.reason = reason;
    if (this.channel && reason !== 'remote') this.channel.postMessage(reason);
    this.open = false;
    if (['cancel', 'escape', 'backdrop', 'close-button'].includes(reason))
      this.emit('cancel', { reason });
  }

  private cancel(reason: WarAlertDialogReason): void {
    if (this.loading || (reason === 'cancel' && this.cancelDisabled)) return;
    this.request(reason);
  }

  private get blocked(): boolean {
    return (
      this.confirmDisabled ||
      this.waitingDelay > 0 ||
      (!!this.confirmText && this.typed !== this.confirmText) ||
      (!!this.requireCheckbox && !this.ticked) ||
      (this.checklist.length > 0 &&
        this.excluded.size === this.checklist.length)
    );
  }

  private valid(): boolean {
    const forms = [
      ...this.querySelectorAll('form'),
      ...(this.form
        ? [this.ownerDocument.getElementById(this.form) as HTMLFormElement]
        : []),
    ];
    return forms.every((form) => !form || form.reportValidity());
  }

  /** Runs the confirm flow, as the Confirm button does. */
  async confirm(): Promise<void> {
    if (this.running || this.loading || this.blocked || !this.valid()) return;
    if (this.step < this.steps.length - 1) {
      this.step++;
      return;
    }
    if (!this.emit('confirm', this.result('confirm'), { cancelable: true }))
      return;
    this.running = true;
    this.failure = '';
    try {
      if (this.confirmAction) {
        this.loading = true;
        await this.confirmAction({
          progress: (value, label = '') => {
            this.progressValue = value;
            this.progressLabel = label;
            this.requestUpdate();
          },
          value: this.value,
          selected: this.result('confirm').selected,
        });
      }
    } catch (error) {
      this.loading = false;
      this.progressValue = -1;
      this.failure =
        this.errorMessage ||
        (error instanceof Error ? error.message : this.text().failed);
      this.requestUpdate();
      this.emit('confirm-error', { error });
      return;
    } finally {
      this.running = false;
    }
    this.loading = false;
    this.progressValue = -1;
    if (this.remember && this.rememberKey)
      this.store()?.setItem(this.rememberKey, '1');
    if (this.sessionSeconds) this.emit('extend', {});
    const result = this.result('confirm');
    this.request('confirm');
    if (this.open) return;
    if (this.form)
      (
        this.ownerDocument.getElementById(this.form) as HTMLFormElement | null
      )?.requestSubmit();
    this.emit('after-confirm', result);
    await this.afterConfirmAction?.(result);
    this.feature<typeof Timers>('timers')?.startUndo(this, result);
  }

  private async secondary(): Promise<void> {
    if (this.loading || !this.emit('secondary', null, { cancelable: true }))
      return;
    await this.secondaryAction?.();
    this.request('secondary');
  }

  private startHold(): void {
    this.feature<typeof Timers>('timers')?.startHold(this);
  }

  private endHold(): void {
    this.feature<typeof Timers>('timers')?.endHold(this);
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter') return;
    const origin = event.composedPath()[0] as HTMLElement;
    const mod = event.metaKey || event.ctrlKey;
    const onConfirm = origin.getAttribute('part') === 'confirm';
    if (this.preventEnterConfirm && (onConfirm || origin.matches('input'))) {
      event.preventDefault();
      return;
    }
    if (
      (this.shortcut === 'mod-enter' && mod) ||
      (this.shortcut === 'enter' && !origin.matches('button,a,textarea')) ||
      (this.promptLabel && origin.matches('.field'))
    ) {
      event.preventDefault();
      void this.confirm();
    }
  };

  private readonly onRequest = (event: Event): void => {
    if (event.target !== event.currentTarget) return;
    event.stopPropagation();
    // war-modal asks; this element decides.
    event.preventDefault();
    const { reason } = (event as CustomEvent<{ reason: WarModalReason }>)
      .detail;
    if (reason === 'escape' && this.closeOnEscape) this.cancel('escape');
    else if (reason === 'backdrop' && this.closeOnBackdrop)
      this.cancel('backdrop');
    else if (reason === 'close-button') this.cancel('close-button');
    else if (reason === 'timeout') {
      if (this.autoCloseAction === 'confirm') void this.confirm();
      else this.request('timeout');
    }
  };

  private readonly swallow = (event: Event): void => {
    if (event.target === event.currentTarget) event.stopPropagation();
  };

  private slotted(name: string): boolean {
    return this.querySelector(`:scope > [slot="${name}"]`) !== null;
  }

  private outside(id: string): string {
    const root = this.getRootNode() as Document | ShadowRoot;
    return id
      ? id
          .split(' ')
          .map((one) => root.getElementById?.(one)?.textContent?.trim() ?? '')
          .join(' ')
          .trim()
      : '';
  }

  private renderDescription(text: string) {
    if (!this.subject || !text.includes('{subject}')) return text;
    const [before, ...after] = text.split('{subject}');
    return html`${before}<bdi>${this.subject}</bdi>${after.join('{subject}')}`;
  }

  private renderActions(text: WarAlertDialogLabels) {
    const last = this.step >= this.steps.length - 1;
    return html`<div
      class="actions"
      part="actions"
      slot="footer"
      data-war-group
    >
      <slot name="footer-start"></slot>
      ${
        this.slotted('footer')
          ? html`<slot name="footer"></slot>`
          : html`${this.renderFeature('coordination', text)}
              <button
                type="button"
                part="cancel"
                ?hidden=${this.hideCancel}
                data-variant=${this.cancelVariant}
                aria-disabled=${this.loading || this.cancelDisabled}
                @click=${() => this.cancel('cancel')}
              >
                ${this.cancelLabel || text.cancel}
              </button>
              ${
                this.secondaryLabel
                  ? html`<button
                      type="button"
                      part="secondary"
                      data-variant="outlined"
                      aria-disabled=${this.loading}
                      @click=${() => void this.secondary()}
                    >
                      ${this.secondaryLabel}
                    </button>`
                  : nothing
              }
              <button
                type="button"
                part="confirm"
                data-variant=${this.confirmVariant}
                aria-disabled=${this.loading || this.blocked}
                aria-keyshortcuts=${
                  this.shortcut === 'enter'
                    ? 'Enter'
                    : this.shortcut === 'mod-enter'
                      ? 'Control+Enter Meta+Enter'
                      : nothing
                }
                ?data-holding=${this.holding}
                @click=${() => {
                  if (!this.holdMs) void this.confirm();
                }}
                @pointerdown=${() => this.startHold()}
                @pointerup=${() => this.endHold()}
                @pointerleave=${() => this.endHold()}
                @keydown=${(event: KeyboardEvent) => {
                  if (this.holdMs && [' ', 'Enter'].includes(event.key)) {
                    event.preventDefault();
                    if (!event.repeat) this.startHold();
                  }
                }}
                @keyup=${() => this.endHold()}
              >
                ${
                  this.loading
                    ? html`<span class="spinner" aria-hidden="true"></span>`
                    : nothing
                }
                ${last ? this.confirmLabel || text.confirm : text.next}${
                  this.shortcut
                    ? html`<kbd aria-hidden="true"
                        >${this.shortcut === 'enter' ? '↵' : '⌘/Ctrl ↵'}</kbd
                      >`
                    : nothing
                }
              </button>`
      }
    </div>`;
  }

  private renderModal() {
    const text = this.text();
    const step = this.steps[this.step];
    const heading =
      this.outside(this.labelledBy) || step?.heading || this.heading;
    const description =
      this.outside(this.describedBy) || step?.description || this.description;
    const richTitle = this.slotted('title');
    const sheet = this.placement === 'bottom-sheet';
    const transition = (
      {
        scale: 'zoom',
        fade: 'fade',
        'slide-up': 'slide',
        none: 'none',
      } as const
    )[this.motionPreset];
    return html`<war-modal
      part="modal"
      exportparts="dialog, header, title, body, footer, close"
      kind="alertdialog"
      controlled
      .open=${this.open || this.leaving}
      ?data-leaving=${this.leaving}
      .busy=${this.loading}
      .heading=${richTitle ? '' : heading}
      .label=${heading}
      .description=${[
        this.subtitle,
        description.replace('{subject}', this.subject),
      ]
        .filter(Boolean)
        .join(' ')}
      .hideClose=${!this.showCloseButton}
      .closeLabel=${text.close}
      .noScrollLock=${this.scrollable}
      .backdropVariant=${this.backdropVariant}
      .backdropOpacity=${this.backdropOpacity}
      .transition=${
        this.testMode || this.animationDuration > 0 ? 'none' : transition
      }
      .motion=${this.testMode ? 'reduce' : 'auto'}
      .autoClose=${this.autoCloseMs}
      .size=${this.size === 'auto' ? 'md' : this.size}
      .width=${this.size === 'auto' ? 'fit-content' : ''}
      .dividers=${this.dividers}
      .placement=${this.placement === 'top' ? 'top' : 'center'}
      .variant=${sheet ? 'sheet' : 'dialog'}
      .edge=${sheet ? 'bottom' : 'end'}
      .movable=${this.draggableHeader}
      .returnTo=${this.fallbackFocus}
      .initialFocus=${this.initialSelector()}
      dir=${this.closest('[dir]')?.getAttribute('dir') ?? nothing}
      lang=${this.language}
      @war-close-request=${this.onRequest}
      @war-open-change=${this.swallow}
      @war-after-open=${this.swallow}
      @war-after-close=${this.swallow}
      @war-before-open=${this.swallow}
      @war-diagnostic=${this.swallow}
      @war-locale-change=${this.swallow}
      @keydown=${this.onKey}
    >
      ${
        richTitle
          ? html`<h2 slot="header"><slot name="title"></slot></h2>`
          : nothing
      }
      ${
        this.slotted('hero')
          ? html`<div slot="hero"><slot name="hero"></slot></div>`
          : nothing
      }
      ${
        this.hideIcon
          ? nothing
          : html`<span class="icon" part="icon" aria-hidden="true"
              ><slot name="icon">${icons[this.intent]}</slot></span
            >`
      }
      ${this.subtitle ? html`<p class="subtitle">${this.subtitle}</p>` : nothing}
      <div class="description" part="description">
        <slot name="description">${this.renderDescription(description)}</slot>
      </div>
      ${this.renderFeature('details', 'top', text)}
      <slot></slot>
      ${this.renderFeature('guards', text)}
      ${this.renderFeature('details', 'technical', text)}
      ${this.renderFeature('timers', 'session', text)}
      ${
        this.progressValue >= 0
          ? html`<progress
              max="1"
              .value=${this.progressValue}
              aria-label=${this.progressLabel || text.working}
            ></progress>`
          : nothing
      }
      <p class="status" role="status">
        ${this.loading ? this.progressLabel || text.working : ''}
      </p>
      <p class="error" part="error" role="alert">${this.failure}</p>
      ${this.renderActions(text)}
    </war-modal>`;
  }

  override render() {
    return html`${this.mounted ? this.renderModal() : nothing}${this.renderFeature(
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
