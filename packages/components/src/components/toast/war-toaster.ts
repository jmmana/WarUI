import { css, html, nothing, type CSSResultGroup } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  createToaster,
  type WarToastAction,
  type WarToastActionDismiss,
  type WarToastActionDuration,
  type WarToastCloseButton,
  type WarToasterStore,
  type WarToasterConfig,
  type WarToastOverflow,
  type WarToastSnapshot,
  type WarToastType,
} from './toast-store.js';

export type WarToasterPosition =
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'middle-start'
  | 'middle-center'
  | 'middle-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end';

export type WarToasterDurationByType = Partial<Record<WarToastType, number>>;
export type WarToasterQueueOverflow = WarToastOverflow;
export type WarToasterActionDismiss = WarToastActionDismiss;
export type WarToasterActionDuration = WarToastActionDuration;
export type WarToasterCloseButton = WarToastCloseButton;
export type WarToasterActionLayout = 'inline' | 'stacked';
export type WarToasterProgress = 'none' | 'bar' | 'ring' | 'text';
export type WarToasterStackOrder = 'auto' | 'newest-top' | 'newest-bottom';
export type WarToasterPauseScope = 'toast' | 'region';
export type WarToasterTimerStart = 'visible' | 'enqueued';

interface ActionState {
  confirm?: string;
  busy?: string;
  failed?: string;
}

const icons: Record<WarToastType, string> = {
  neutral: '',
  info: 'ℹ',
  success: '✓',
  warning: '⚠',
  error: '✕',
  loading: '◌',
};

/**
 * Region that renders the toasts created with `toast()`.
 *
 * @tag war-toaster
 *
 * @fires {CustomEvent<{id:string,reason:string}>} war-toast-removed - A toast left the region.
 * @fires {CustomEvent<{id:string,action:string,data:unknown}>} war-toast-action - An action is about to run; `preventDefault()` blocks it.
 * @csspart region - The list landmark.
 * @csspart toast - One toast; carries `data-type`, `data-state` and `data-toast-id`.
 * @csspart title - The message.
 * @csspart description - The secondary text.
 * @csspart action - The action button.
 * @csspart close - The close button.
 * @csspart progress - The countdown indicator.
 * @csspart input - The reply field.
 * @csspart error - Why an action or reply failed.
 * @csspart queued - How many toasts are waiting.
 * @cssprop --war-toaster-offset - Distance from the viewport edges.
 * @cssprop --war-toaster-offset-block - Distance from the top or bottom edge.
 * @cssprop --war-toaster-offset-inline - Distance from the side edges.
 * @cssprop --war-toaster-gap - Space between toasts.
 * @cssprop --war-toaster-safe-area-block - Overrides the device safe area, top or bottom.
 * @cssprop --war-toaster-z-index - Stacking level.
 */
export class WarToaster extends WarElement {
  static override properties = {
    toasterId: { type: String, attribute: 'toaster-id' },
    position: { type: String, reflect: true },
    maxVisible: { type: Number, attribute: 'max-visible' },
    defaultDuration: { type: Number, attribute: 'default-duration' },
    durationByType: { attribute: false },
    queueOverflow: { type: String, attribute: 'queue-overflow' },
    dedupeWindow: { type: Number, attribute: 'dedupe-window' },
    hookTimeout: { type: Number, attribute: 'hook-timeout' },
    noPauseOnHover: { type: Boolean, attribute: 'no-pause-on-hover' },
    noPauseOnFocus: { type: Boolean, attribute: 'no-pause-on-focus' },
    noPauseOnPageHidden: {
      type: Boolean,
      attribute: 'no-pause-on-page-hidden',
    },
    closeButton: { type: String, attribute: 'close-button' },
    actionLayout: { type: String, attribute: 'action-layout', reflect: true },
    actionDismiss: { type: String, attribute: 'action-dismiss' },
    actionDuration: { type: String, attribute: 'action-duration' },
    dismissOnClick: { type: Boolean, attribute: 'dismiss-on-click' },
    clickThrough: { type: Boolean, attribute: 'click-through', reflect: true },
    progress: { type: String },
    pauseOnBlur: { type: Boolean, attribute: 'pause-on-blur' },
    pauseScope: { type: String, attribute: 'pause-scope' },
    hotkey: { type: String },
    stackOrder: { type: String, attribute: 'stack-order' },
    collapsed: { type: Boolean, reflect: true },
    contained: { type: Boolean, reflect: true },
    topLayer: { type: Boolean, attribute: 'top-layer', reflect: true },
    counterMax: { type: Number, attribute: 'counter-max' },
    minDuration: { type: Number, attribute: 'min-duration' },
    maxDuration: { type: Number, attribute: 'max-duration' },
    readingSpeed: { type: Number, attribute: 'reading-speed' },
    durationScale: { type: Number, attribute: 'duration-scale' },
    timerStart: { type: String, attribute: 'timer-start' },
    bypassPriority: { type: Number, attribute: 'bypass-priority' },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        --_block: calc(
          var(
              --war-toaster-offset-block,
              var(--war-toaster-offset, var(--war-space-md))
            ) +
            var(--war-toaster-safe-area-block, env(safe-area-inset-bottom, 0px))
        );
        --_inline: var(
          --war-toaster-offset-inline,
          var(--war-toaster-offset, var(--war-space-md))
        );
        position: fixed;
        z-index: var(--war-toaster-z-index, 1100);
        inset-block-end: var(--_block);
        inset-inline-end: var(--_inline);
        inline-size: min(24rem, calc(100vw - 2 * var(--war-space-md)));
        pointer-events: none;
      }
      :host([position^='top']) {
        --_block: calc(
          var(
              --war-toaster-offset-block,
              var(--war-toaster-offset, var(--war-space-md))
            ) +
            var(--war-toaster-safe-area-block, env(safe-area-inset-top, 0px))
        );
        inset-block: var(--_block) auto;
      }
      :host([position^='middle']) {
        inset-block: 50% auto;
        translate: 0 -50%;
      }
      :host([position$='start']) {
        inset-inline: var(--_inline) auto;
      }
      :host([position$='center']) {
        inset-inline: 0;
        margin-inline: auto;
      }
      :host([contained]) {
        position: absolute;
        inline-size: min(24rem, calc(100% - 2 * var(--war-space-md)));
      }
      :host(:popover-open) {
        position: fixed;
        inset: auto;
        inset-block-end: var(--_block);
        inset-inline-end: var(--_inline);
        margin: 0;
        padding: 0;
        border: 0;
        background: transparent;
        overflow: visible;
      }
      [part='region'] {
        display: flex;
        flex-direction: column;
        gap: var(--war-toaster-gap, var(--war-space-sm));
      }
      :host([collapsed]) [part='region']:not(:hover, :focus-within) {
        display: grid;
        gap: 0;
      }
      :host([collapsed])
        [part='region']:not(:hover, :focus-within)
        [part='toast'] {
        grid-area: 1 / 1;
        translate: 0 calc(var(--depth) * -0.6rem);
        scale: calc(1 - var(--depth) * 0.05) 1;
        z-index: calc(10 - var(--depth));
      }
      :host([click-through]) [part='toast'] {
        pointer-events: none;
      }
      :host([click-through]) :is(button, input) {
        pointer-events: auto;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-sm);
      }
      :host([action-layout='stacked']) .actions {
        flex-direction: column;
        align-items: stretch;
      }
      [data-variant='primary'] {
        background: var(--war-color-on-surface);
        color: var(--war-color-surface);
      }
      [data-variant='secondary'] {
        border-color: transparent;
        text-decoration: underline;
      }
      [data-variant='danger'] {
        color: var(--war-color-danger);
      }
      [part='error'] {
        color: var(--war-color-danger);
        font-size: var(--war-font-size-sm);
      }
      form {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-space-sm);
        margin-block-start: var(--war-space-sm);
      }
      [part='input'] {
        flex: 1;
        min-inline-size: 8rem;
        font: inherit;
        color: inherit;
        background: var(--war-color-surface);
        border: var(--war-border-width) solid currentColor;
        border-radius: var(--war-radius-md);
        padding-inline: var(--war-space-sm);
      }
      [data-close='hover']:not(:hover, :focus-within) [part='close'] {
        opacity: 0;
      }
      [part='progress'] {
        font-size: var(--war-font-size-sm);
      }
      [data-progress='bar'] {
        position: absolute;
        inset-inline-start: 0;
        inset-block-end: 0;
        block-size: 0.25rem;
        background: var(--tone);
      }
      [data-progress='ring'] {
        inline-size: 1rem;
        block-size: 1rem;
        border-radius: 50%;
        background: conic-gradient(
          var(--tone) calc(var(--left) * 1%),
          transparent 0
        );
        flex: none;
      }
      [data-paused][part='progress'] {
        opacity: 0.45;
      }
      [part='toast'] {
        --tone: var(--war-color-on-surface);
        pointer-events: auto;
        position: relative;
        display: flex;
        align-items: flex-start;
        gap: var(--war-space-sm);
        padding: var(--war-space-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        border: var(--war-border-width) solid var(--tone);
        border-inline-start-width: 0.3rem;
        border-radius: var(--war-radius-md);
        box-shadow: var(--war-elevation-md);
        transition:
          opacity 150ms ease,
          translate 150ms ease;
      }
      [data-type='info'] {
        --tone: var(--war-color-info);
      }
      [data-type='success'] {
        --tone: var(--war-color-success);
      }
      [data-type='warning'] {
        --tone: var(--war-color-warning);
      }
      [data-type='error'] {
        --tone: var(--war-color-danger);
      }
      [data-state='exiting'] {
        opacity: 0;
        translate: 0 0.5rem;
      }
      @starting-style {
        [part='toast'] {
          opacity: 0;
          translate: 0 0.5rem;
        }
      }
      [part='icon'] {
        color: var(--tone);
      }
      [data-type='loading'] [part='icon'] {
        display: inline-block;
        animation: spin 1s linear infinite;
      }
      @keyframes spin {
        to {
          rotate: 360deg;
        }
      }
      .body {
        flex: 1;
        min-inline-size: 0;
        overflow-wrap: anywhere;
      }
      [part='description'] {
        font-size: var(--war-font-size-sm);
      }
      button {
        font: inherit;
        color: inherit;
        background: transparent;
        border: var(--war-border-width) solid currentColor;
        border-radius: var(--war-radius-md);
        cursor: pointer;
        min-block-size: 1.75rem;
        min-inline-size: 1.75rem;
      }
      [part='close'] {
        border-color: transparent;
      }
      @media (prefers-reduced-motion: reduce) {
        [part='toast'],
        [data-type='loading'] [part='icon'] {
          transition: none;
          animation: none;
        }
      }
    `,
  ];

  declare toasterId: string;
  declare position: WarToasterPosition;
  declare maxVisible: number | undefined;
  declare defaultDuration: number | undefined;
  declare durationByType: WarToasterDurationByType | undefined;
  declare queueOverflow: WarToasterQueueOverflow | undefined;
  declare dedupeWindow: number | undefined;
  declare hookTimeout: number | undefined;
  declare noPauseOnHover: boolean;
  declare noPauseOnFocus: boolean;
  declare noPauseOnPageHidden: boolean;

  declare closeButton: WarToasterCloseButton;
  declare actionLayout: WarToasterActionLayout;
  declare actionDismiss: WarToasterActionDismiss;
  declare actionDuration: WarToasterActionDuration | undefined;
  declare dismissOnClick: boolean;
  declare clickThrough: boolean;
  declare progress: WarToasterProgress;
  declare pauseOnBlur: boolean;
  declare pauseScope: WarToasterPauseScope;
  declare hotkey: string | undefined;
  declare stackOrder: WarToasterStackOrder;
  declare collapsed: boolean;
  declare contained: boolean;
  declare topLayer: boolean;
  declare counterMax: number;
  declare minDuration: number | undefined;
  declare maxDuration: number | undefined;
  declare readingSpeed: number | undefined;
  declare durationScale: number | undefined;
  declare timerStart: WarToasterTimerStart | undefined;
  declare bypassPriority: number | undefined;

  private readonly actionState = new Map<string, ActionState>();
  private ticker?: ReturnType<typeof setInterval>;
  private readonly localize = new LocalizeController(this);
  private bound?: WarToasterStore;
  private release: (() => void)[] = [];
  /** Last focused element outside the region, to restore focus on dismissal. */
  private origin?: HTMLElement;

  constructor() {
    super();
    this.toasterId = 'default';
    this.position = 'bottom-end';
    this.noPauseOnHover = false;
    this.noPauseOnFocus = false;
    this.noPauseOnPageHidden = false;
    this.closeButton = 'always';
    this.actionLayout = 'inline';
    this.actionDismiss = 'always';
    this.dismissOnClick = false;
    this.clickThrough = false;
    this.progress = 'none';
    this.pauseOnBlur = false;
    this.pauseScope = 'toast';
    this.stackOrder = 'auto';
    this.collapsed = false;
    this.contained = false;
    this.topLayer = false;
    this.counterMax = 99;
  }

  /** The store behind this region. */
  get store(): WarToasterStore {
    return createToaster({ id: this.toasterId });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.bind();
    const doc = this.ownerDocument;
    const visibility = () => {
      if (this.noPauseOnPageHidden) return;
      if (doc.visibilityState === 'hidden')
        this.bound?.pause(undefined, 'page');
      else this.bound?.resume(undefined, 'page');
    };
    doc.addEventListener('visibilitychange', visibility);
    const view = doc.defaultView;
    const blur = () => {
      if (this.pauseOnBlur) this.bound?.pause(undefined, 'blur');
    };
    const focus = () => this.bound?.resume(undefined, 'blur');
    const key = (event: KeyboardEvent) => this.onHotkey(event);
    view?.addEventListener('blur', blur);
    view?.addEventListener('focus', focus);
    doc.addEventListener('keydown', key);
    this.disposables.add(() => {
      view?.removeEventListener('blur', blur);
      view?.removeEventListener('focus', focus);
      doc.removeEventListener('keydown', key);
      clearInterval(this.ticker);
      this.ticker = undefined;
      doc.removeEventListener('visibilitychange', visibility);
      this.unbind();
    });
  }

  protected override willUpdate(): void {
    if (this.bound && this.bound.id !== this.toasterId) this.bind();
    const config: Partial<WarToasterConfig> = {
      maxVisible: this.maxVisible,
      defaultDuration: this.defaultDuration,
      durationByType: this.durationByType,
      queueOverflow: this.queueOverflow,
      dedupeWindow: this.dedupeWindow,
      hookTimeout: this.hookTimeout,
      minDuration: this.minDuration,
      maxDuration: this.maxDuration,
      readingSpeed: this.readingSpeed,
      durationScale: this.durationScale,
      actionDuration: this.actionDuration,
      timerStart: this.timerStart,
      bypassPriority: this.bypassPriority,
    };
    for (const key of Object.keys(config) as (keyof WarToasterConfig)[])
      if (config[key] === undefined) delete config[key];
    this.bound?.configure(config);
  }

  private bind(): void {
    this.unbind();
    const store = this.store;
    this.bound = store;
    this.release = [
      store.subscribe(() => this.requestUpdate()),
      store.on('removed', (event) =>
        this.emit('toast-removed', {
          id: event.id,
          reason: event.reason ?? '',
        }),
      ),
    ];
    // Apply the element's settings before queued toasts are shown.
    this.willUpdate();
    this.release.push(store.mount());
    this.requestUpdate();
  }

  private unbind(): void {
    for (const release of this.release) release();
    this.release = [];
    this.bound = undefined;
  }

  protected override updated(): void {
    if (this.topLayer && this.showPopover && !this.matches(':popover-open')) {
      this.popover = 'manual';
      this.showPopover();
    }
    const ticking =
      this.progress !== 'none' &&
      (this.bound?.getSnapshot() ?? []).some(
        (toast) => toast.state !== 'queued' && Number.isFinite(toast.duration),
      );
    if (ticking && this.ticker === undefined)
      this.ticker = setInterval(() => this.requestUpdate(), 100);
    else if (!ticking && this.ticker !== undefined) {
      clearInterval(this.ticker);
      this.ticker = undefined;
    }
  }

  private onHotkey(event: KeyboardEvent): void {
    if (!this.hotkey) return;
    const parts = this.hotkey.toLowerCase().split('+');
    const key = parts.pop()!;
    const matches =
      (event.key.toLowerCase() === key ||
        event.code.toLowerCase() === `key${key}`) &&
      event.altKey === parts.includes('alt') &&
      event.ctrlKey === parts.includes('ctrl') &&
      event.shiftKey === parts.includes('shift') &&
      event.metaKey === parts.includes('meta');
    if (!matches) return;
    if (this.shadowRoot?.activeElement) {
      event.preventDefault();
      this.origin?.focus();
      return;
    }
    const toasts = this.shadowRoot?.querySelectorAll('[part="toast"]') ?? [];
    const target = [...toasts]
      .at(this.newestOnTop() ? 0 : -1)
      ?.querySelector<HTMLElement>('button, input');
    if (!target) return;
    event.preventDefault();
    this.origin = this.ownerDocument.activeElement as HTMLElement;
    target.focus();
  }

  private newestOnTop(): boolean {
    return this.stackOrder === 'auto'
      ? this.position.startsWith('top')
      : this.stackOrder === 'newest-top';
  }

  private pause(id: string, source: 'hover' | 'focus'): void {
    this.bound?.pause(this.pauseScope === 'region' ? undefined : id, source);
  }

  private resume(id: string, source: 'hover' | 'focus'): void {
    this.bound?.resume(this.pauseScope === 'region' ? undefined : id, source);
  }

  private onFocusIn(event: FocusEvent, id: string): void {
    const from = event.relatedTarget;
    if (from instanceof HTMLElement && from !== this) this.origin = from;
    if (!this.noPauseOnFocus) this.pause(id, 'focus');
  }

  private onFocusOut(event: FocusEvent, id: string): void {
    const toast = event.currentTarget as HTMLElement;
    // Moving between controls of one toast is not leaving it.
    if (toast.contains(event.relatedTarget as Node | null)) return;
    this.resume(id, 'focus');
  }

  private close(id: string, reason: string, data?: unknown): void {
    const focused = this.shadowRoot?.activeElement;
    this.actionState.delete(id);
    this.bound?.dismiss(id, { reason, data });
    if (focused) this.origin?.focus();
  }

  private setActionState(id: string, state?: ActionState): void {
    if (state) this.actionState.set(id, state);
    else this.actionState.delete(id);
    this.requestUpdate();
  }

  private act(toast: WarToastSnapshot, action: WarToastAction): void {
    const state = this.actionState.get(toast.id);
    if (state?.busy === action.id) return;
    if (action.confirm && state?.confirm !== action.id) {
      this.setActionState(toast.id, { confirm: action.id });
      void this.updateComplete.then(() =>
        this.shadowRoot
          ?.querySelector<HTMLElement>(
            `[data-toast-id="${CSS.escape(toast.id)}"] [data-cancel]`,
          )
          ?.focus(),
      );
      return;
    }
    const allowed = this.emit(
      'toast-action',
      { id: toast.id, action: action.id, data: toast.data },
      { cancelable: true },
    );
    if (!allowed) return;
    this.setActionState(toast.id);
    const policy = action.dismiss ?? this.actionDismiss;
    const done = (result?: unknown) => {
      if (result === false || policy === 'never') return;
      this.close(
        toast.id,
        typeof result === 'string' && result ? result : 'action',
        { action: action.id },
      );
    };
    const fail = () => this.setActionState(toast.id, { failed: action.id });
    let result: unknown;
    try {
      result = action.onClick?.(toast);
    } catch {
      fail();
      return;
    }
    if (!(result instanceof Promise)) return done(result);
    this.setActionState(toast.id, { busy: action.id });
    this.bound?.pause(toast.id, 'api');
    const settle = (run: () => void) => {
      this.bound?.resume(toast.id, 'api');
      this.setActionState(toast.id);
      run();
    };
    void result.then(
      (value) => settle(() => done(value)),
      () => settle(fail),
    );
    if (action.dismiss === 'always') this.close(toast.id, 'action');
  }

  private submit(toast: WarToastSnapshot, value: string): void {
    const input = toast.input!;
    const text = value.trim();
    const error = input.validate?.(text) || (text ? '' : input.label);
    if (error) {
      this.setActionState(toast.id, { failed: `input:${error}` });
      return;
    }
    input.onSubmit(text, toast);
    this.close(toast.id, 'action', { value: text });
  }

  private renderActions(toast: WarToastSnapshot) {
    const actions = [
      ...(toast.action ? [toast.action] : []),
      ...(toast.actions ?? []),
    ];
    if (!actions.length) return nothing;
    const state = this.actionState.get(toast.id);
    const confirming = actions.find((a) => a.id === state?.confirm);
    if (confirming)
      return html`<div class="actions">
        <button
          part="action"
          type="button"
          data-variant="danger"
          @click=${() => this.act(toast, confirming)}
        >
          ${
            typeof confirming.confirm === 'string'
              ? confirming.confirm
              : this.localize.message('toastConfirm')
          }
        </button>
        <button
          part="action"
          type="button"
          data-cancel
          @click=${() => this.setActionState(toast.id)}
        >
          ${this.localize.message('toastCancel')}
        </button>
      </div>`;
    return html`<div class="actions">
      ${actions.map((action) => {
        const busy = state?.busy === action.id;
        const failed = state?.failed === action.id;
        return html`<button
          part="action"
          type="button"
          data-action=${action.id}
          data-variant=${action.variant ?? nothing}
          aria-busy=${busy ? 'true' : nothing}
          aria-disabled=${busy ? 'true' : nothing}
          aria-keyshortcuts=${action.key ?? nothing}
          @click=${() => this.act(toast, action)}
        >
          ${
            busy
              ? (action.loadingLabel ?? `${action.label}…`)
              : failed
                ? this.localize.message('toastRetry')
                : action.label
          }
        </button>`;
      })}
    </div>`;
  }

  private renderInput(toast: WarToastSnapshot) {
    const input = toast.input;
    if (!input) return nothing;
    const field = (event: Event) =>
      (event.currentTarget as HTMLElement)
        .closest('form')!
        .querySelector('input')!;
    return html`<form
      @submit=${(event: SubmitEvent) => {
        event.preventDefault();
        this.submit(toast, field(event).value);
      }}
    >
      <input
        part="input"
        aria-label=${input.label}
        placeholder=${input.placeholder ?? input.label}
      />
      <button part="action" type="submit">
        ${input.submitLabel ?? this.localize.message('toastSend')}
      </button>
      ${input.suggestions?.map(
        (suggestion) =>
          html`<button
            part="action"
            type="button"
            data-suggestion
            @click=${(event: Event) => {
              if (input.suggestionMode !== 'prefill')
                return this.submit(toast, suggestion);
              const target = field(event);
              target.value = suggestion;
              target.focus();
            }}
          >
            ${suggestion}
          </button>`,
      )}
    </form>`;
  }

  private renderProgress(toast: WarToastSnapshot) {
    if (this.progress === 'none' || !Number.isFinite(toast.duration))
      return nothing;
    const remaining = this.bound?.getRemaining(toast.id) ?? 0;
    const left = Math.round((remaining / toast.duration) * 100);
    return html`<span
      part="progress"
      aria-hidden="true"
      data-progress=${this.progress}
      ?data-paused=${toast.state === 'paused'}
      style=${
        this.progress === 'bar'
          ? `inline-size:${left}%`
          : this.progress === 'ring'
            ? `--left:${left}`
            : ''
      }
      >${this.progress === 'text' ? `${Math.ceil(remaining / 1000)}s` : ''}</span
    >`;
  }

  private onToastKey(event: KeyboardEvent, toast: WarToastSnapshot): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (this.actionState.get(toast.id)?.confirm)
        this.setActionState(toast.id);
      else this.close(toast.id, 'escape');
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.composedPath()[0] instanceof HTMLInputElement) return;
    const action = [toast.action, ...(toast.actions ?? [])].find(
      (a) => a?.key?.toLowerCase() === event.key.toLowerCase(),
    );
    if (!action) return;
    event.preventDefault();
    this.act(toast, action);
  }

  private onBodyClick(event: MouseEvent, toast: WarToastSnapshot): void {
    if (!(toast.dismissOnClick ?? this.dismissOnClick)) return;
    const onControl = event
      .composedPath()
      .some(
        (node) =>
          node instanceof HTMLElement &&
          node.matches('a, button, input, select, textarea'),
      );
    const selection = this.ownerDocument.getSelection();
    if (!onControl && (selection?.isCollapsed ?? true))
      this.close(toast.id, 'click');
  }

  private renderToast(toast: WarToastSnapshot, depth: number) {
    const icon = toast.icon === null ? null : (toast.icon ?? icons[toast.type]);
    const closeMode = toast.closeButton ?? this.closeButton;
    const hasClose =
      closeMode !== 'never' &&
      (closeMode !== 'auto' ||
        !Number.isFinite(toast.duration) ||
        !(toast.action || toast.actions?.length));
    const failed = this.actionState.get(toast.id)?.failed;
    return html`<div
      part="toast"
      role=${toast.type === 'error' ? 'alert' : 'status'}
      aria-atomic="true"
      data-type=${toast.type}
      data-state=${toast.state}
      data-toast-id=${toast.id}
      data-close=${closeMode}
      style="--depth:${depth}"
      @pointerenter=${() => {
        if (!this.noPauseOnHover) this.pause(toast.id, 'hover');
      }}
      @pointerleave=${() => this.resume(toast.id, 'hover')}
      @focusin=${(event: FocusEvent) => this.onFocusIn(event, toast.id)}
      @focusout=${(event: FocusEvent) => this.onFocusOut(event, toast.id)}
      @keydown=${(event: KeyboardEvent) => this.onToastKey(event, toast)}
      @click=${(event: MouseEvent) => this.onBodyClick(event, toast)}
    >
      ${icon ? html`<span part="icon" aria-hidden="true">${icon}</span>` : nothing}
      <div class="body">
        <div part="title">${toast.message}</div>
        ${
          toast.description
            ? html`<div part="description">${toast.description}</div>`
            : nothing
        }
        ${this.renderInput(toast)}
        ${
          failed
            ? html`<div part="error">
                ${
                  failed.startsWith('input:')
                    ? failed.slice(6)
                    : this.localize.message('toastActionFailed')
                }
              </div>`
            : nothing
        }
      </div>
      ${
        toast.count > 1
          ? html`<span
              part="count"
              aria-label=${this.localize.message('toastRepeated', {
                count: toast.count,
              })}
              >×${toast.count}</span
            >`
          : nothing
      }
      ${this.renderActions(toast)}
      ${
        hasClose
          ? html`<button
              part="close"
              type="button"
              aria-label=${this.localize.message('toastClose')}
              @click=${() => this.close(toast.id, 'user')}
            >
              ×
            </button>`
          : nothing
      }
      ${this.renderProgress(toast)}
    </div>`;
  }

  override render() {
    const all = this.bound?.getSnapshot() ?? [];
    const shown = all.filter((toast) => toast.state !== 'queued');
    const waiting = all.length - shown.length;
    const newest = shown.length - 1;
    const depths = new Map(shown.map((toast, i) => [toast.id, newest - i]));
    if (this.newestOnTop()) shown.reverse();
    return html`<div
      part="region"
      role="region"
      aria-label=${
        this.getAttribute('aria-label') ?? this.localize.message('toastRegion')
      }
      lang=${this.localize.locale}
    >
      ${repeat(
        shown,
        (toast) => toast.id,
        (toast) => this.renderToast(toast, depths.get(toast.id)!),
      )}
      ${
        waiting
          ? html`<span part="queued"
              >${
                waiting > this.counterMax
                  ? `${this.counterMax}+`
                  : this.localize.message('toastQueued', { count: waiting })
              }</span
            >`
          : nothing
      }
    </div>`;
  }
}

defineWarElement('toaster', WarToaster);
