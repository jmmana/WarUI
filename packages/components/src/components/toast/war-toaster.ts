import { css, html, nothing, type CSSResultGroup } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  createToaster,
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
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end';

export type WarToasterDurationByType = Partial<Record<WarToastType, number>>;
export type WarToasterQueueOverflow = WarToastOverflow;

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
 * @csspart region - The list landmark.
 * @csspart toast - One toast; carries `data-type`, `data-state` and `data-toast-id`.
 * @csspart title - The message.
 * @csspart description - The secondary text.
 * @csspart action - The action button.
 * @csspart close - The close button.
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
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        position: fixed;
        z-index: var(--war-toaster-z-index, 1100);
        inset-block-end: var(--war-toaster-offset, var(--war-space-md));
        inset-inline-end: var(--war-toaster-offset, var(--war-space-md));
        inline-size: min(24rem, calc(100vw - 2 * var(--war-space-md)));
        pointer-events: none;
      }
      :host([position^='top']) {
        inset-block: var(--war-toaster-offset, var(--war-space-md)) auto;
      }
      :host([position$='start']) {
        inset-inline: var(--war-toaster-offset, var(--war-space-md)) auto;
      }
      :host([position$='center']) {
        inset-inline: 0;
        margin-inline: auto;
      }
      [part='region'] {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-sm);
      }
      [part='toast'] {
        --tone: var(--war-color-on-surface);
        pointer-events: auto;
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
    this.disposables.add(() => {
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

  private onFocusIn(event: FocusEvent, id: string): void {
    const from = event.relatedTarget;
    if (from instanceof HTMLElement && from !== this) this.origin = from;
    if (!this.noPauseOnFocus) this.bound?.pause(id, 'focus');
  }

  private close(id: string, reason: string, data?: unknown): void {
    const focused = this.shadowRoot?.activeElement;
    this.bound?.dismiss(id, { reason, data });
    if (focused) this.origin?.focus();
  }

  private act(toast: WarToastSnapshot): void {
    const action = toast.action!;
    const result = action.onClick?.(toast);
    if (result !== false)
      this.close(toast.id, result || 'action', { action: action.id });
  }

  private renderToast(toast: WarToastSnapshot) {
    const icon = toast.icon === null ? null : (toast.icon ?? icons[toast.type]);
    return html`<div
      part="toast"
      role=${toast.type === 'error' ? 'alert' : 'status'}
      aria-atomic="true"
      data-type=${toast.type}
      data-state=${toast.state}
      data-toast-id=${toast.id}
      @pointerenter=${() => {
        if (!this.noPauseOnHover) this.bound?.pause(toast.id, 'hover');
      }}
      @pointerleave=${() => this.bound?.resume(toast.id, 'hover')}
      @focusin=${(event: FocusEvent) => this.onFocusIn(event, toast.id)}
      @focusout=${() => this.bound?.resume(toast.id, 'focus')}
    >
      ${icon ? html`<span part="icon" aria-hidden="true">${icon}</span>` : nothing}
      <div class="body">
        <div part="title">${toast.message}</div>
        ${
          toast.description
            ? html`<div part="description">${toast.description}</div>`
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
      ${
        toast.action
          ? html`<button
              part="action"
              type="button"
              @click=${() => this.act(toast)}
            >
              ${toast.action.label}
            </button>`
          : nothing
      }
      <button
        part="close"
        type="button"
        aria-label=${this.localize.message('toastClose')}
        @click=${() => this.close(toast.id, 'user')}
      >
        ×
      </button>
    </div>`;
  }

  override render() {
    const all = this.bound?.getSnapshot() ?? [];
    const shown = all.filter((toast) => toast.state !== 'queued');
    const waiting = all.length - shown.length;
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
        (toast) => this.renderToast(toast),
      )}
      ${
        waiting
          ? html`<span part="queued"
              >${this.localize.message('toastQueued', { count: waiting })}</span
            >`
          : nothing
      }
    </div>`;
  }
}

defineWarElement('toaster', WarToaster);
