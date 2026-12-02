import { css, html, nothing, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { clamp, enumOr } from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import { forcedColors, reducedMotion } from '../../base/styles.js';

export type WarCollapseAnimation =
  'height' | 'fade' | 'slide' | 'scale' | 'none';
export type WarCollapseSource =
  | 'trigger'
  | 'method'
  | 'property'
  | 'hover'
  | 'focus'
  | 'hash'
  | 'outside'
  | 'reset';
export interface WarCollapseToggleDetail {
  open: boolean;
  previous: boolean;
  source: WarCollapseSource;
}

/**
 * Disclosure panel with a native trigger and optional animated content.
 * @tag war-collapse
 * @slot - Panel content.
 * @slot loading - Placeholder while the panel content is loading.
 * @csspart trigger - Native disclosure button.
 * @csspart panel - Controlled panel.
 * @csspart content - Inner content container.
 * @fires {CustomEvent<WarCollapseToggleDetail>} war-before-toggle - Cancelable user or method request.
 * @fires {CustomEvent<WarCollapseToggleDetail>} war-toggle-request - State request in controlled mode.
 * @fires {CustomEvent<WarCollapseToggleDetail>} war-toggle - Completed change following motion.
 */
export class WarCollapse extends WarElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    controlled: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
    duration: { type: Number },
    easing: { type: String },
    animation: { type: String },
    lazy: { type: Boolean },
    keepMounted: {
      attribute: 'keep-mounted',
      converter: (value: string | null) => value !== 'false',
    },
    loading: { type: Boolean },
    label: { type: String },
    trigger: { type: String },
    enterDelay: { type: Number, attribute: 'enter-delay' },
    leaveDelay: { type: Number, attribute: 'leave-delay' },
    openOnFocus: { type: Boolean, attribute: 'open-on-focus' },
    openOnHash: { type: Boolean, attribute: 'open-on-hash' },
    closeOnOutside: { type: Boolean, attribute: 'close-on-outside' },
    autoHeight: { type: Boolean, attribute: 'auto-height' },
    revealed: { state: true },
    mounted: { state: true },
  };

  static override styles = [
    WarElement.styles,
    forcedColors,
    reducedMotion,
    css`
      :host {
        display: block;
      }
      :host([hidden]),
      [hidden] {
        display: none;
      }
      button {
        inline-size: 100%;
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: inherit;
        font: inherit;
        text-align: start;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-sm, 0.5rem);
        min-block-size: 2.75rem;
        padding-inline: var(--war-space-md, 0.75rem);
      }
      button:disabled {
        cursor: default;
      }
      [part='content'] {
        display: flow-root;
        padding: var(--war-space-md, 0.75rem);
        overflow-wrap: anywhere;
      }
      @media (forced-colors: active) {
        button {
          border-color: ButtonText;
        }
      }
    `,
  ];

  /** Expanded state. Set it explicitly for host-owned state. */
  declare open: boolean | undefined;
  /** Starting state when open has no explicit value. */
  declare defaultOpen: boolean;
  /** Emit requests without mutating open until the host commits the change. */
  declare controlled: boolean;
  /** Disable activation by user or method. */
  declare disabled: boolean;
  /** Motion duration in milliseconds. */
  declare duration: number;
  /** A CSS timing function supported by the browser. */
  declare easing: string;
  /** Motion preset. */
  declare animation: WarCollapseAnimation;
  /** Wait until the first opening before composing content. */
  declare lazy: boolean;
  /** Keep content composed after closing. Defaults to true. */
  declare keepMounted: boolean;
  /** Present the loading placeholder while open. */
  declare loading: boolean;
  /** Accessible trigger label. */
  declare label: string;
  /** Activate additionally on mouse hover when set to hover. */
  declare trigger: 'click' | 'hover';
  declare enterDelay: number;
  declare leaveDelay: number;
  declare openOnFocus: boolean;
  declare openOnHash: boolean;
  declare closeOnOutside: boolean;
  /** Recalculate the endpoint if content changes during height animation. */
  declare autoHeight: boolean;
  declare private revealed: boolean;
  declare private mounted: boolean;
  private source: WarCollapseSource = 'property';
  private motion?: Animation;
  private hoverTimer?: ReturnType<typeof setTimeout>;
  private resizeObserver?: ResizeObserver;
  private transition?: Promise<boolean>;
  private beforeHeight = 0;
  private outsidePointer?: number;

  constructor() {
    super();
    this.defaultOpen = false;
    this.controlled = false;
    this.disabled = false;
    this.duration = 200;
    this.easing = 'ease';
    this.animation = 'height';
    this.lazy = false;
    this.keepMounted = true;
    this.loading = false;
    this.label = '';
    this.trigger = 'click';
    this.enterDelay = 100;
    this.leaveDelay = 150;
    this.openOnFocus = false;
    this.openOnHash = false;
    this.closeOnOutside = false;
    this.autoHeight = true;
    this.revealed = false;
    this.mounted = false;
  }

  /** Native trigger, useful to host keyboard and focus adapters. */
  get triggerButton(): HTMLButtonElement | null {
    return this.shadowRoot?.querySelector('button') ?? null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    this.addEventListener('pointerenter', this.onPointerEnter);
    this.addEventListener('pointerleave', this.onPointerLeave);
    this.addEventListener('focusin', this.onFocus);
    view?.addEventListener('hashchange', this.onHash);
    this.ownerDocument.addEventListener('pointerdown', this.onPointerDown);
    this.ownerDocument.addEventListener('pointerup', this.onPointerUp);
    this.disposables.add(() => {
      this.removeEventListener('pointerenter', this.onPointerEnter);
      this.removeEventListener('pointerleave', this.onPointerLeave);
      this.removeEventListener('focusin', this.onFocus);
      view?.removeEventListener('hashchange', this.onHash);
      this.ownerDocument.removeEventListener('pointerdown', this.onPointerDown);
      this.ownerDocument.removeEventListener('pointerup', this.onPointerUp);
      clearTimeout(this.hoverTimer);
      this.outsidePointer = undefined;
      this.resizeObserver?.disconnect();
      this.motion?.cancel();
      this.motion = undefined;
      this.revealed = this.open === true;
    });
    queueMicrotask(this.onHash);
  }

  /** Request a change. Resolve true once the committed change finishes. */
  toggle(open = this.open !== true): Promise<boolean> {
    return this.request(open, 'method');
  }

  /** Restore the starting state. */
  reset(): Promise<boolean> {
    return this.request(this.defaultOpen === true, 'reset');
  }

  private async request(
    open: boolean,
    source: WarCollapseSource,
  ): Promise<boolean> {
    const previous = this.open === true;
    if (
      this.disabled === true ||
      typeof open !== 'boolean' ||
      open === previous
    )
      return false;
    const detail: WarCollapseToggleDetail = { open, previous, source };
    if (!this.emit('before-toggle', detail, { cancelable: true })) return false;
    this.source = source;
    if (this.controlled === true) {
      this.emit('toggle-request', detail);
      if (this.open !== open) {
        this.source = 'property';
        return false;
      }
    } else {
      this.open = open;
    }
    if (!this.isConnected) return true;
    await this.updateComplete;
    return this.open === open && ((await this.transition) ?? true);
  }

  private readonly onTrigger = (): void => {
    void this.request(this.open !== true, 'trigger');
  };

  private readonly onPointerEnter = (event: PointerEvent): void => {
    clearTimeout(this.hoverTimer);
    if (this.trigger === 'hover' && event.pointerType === 'mouse') {
      this.hoverTimer = setTimeout(
        () => {
          void this.request(true, 'hover');
        },
        clamp(this.enterDelay, 0, 3000, 100),
      );
    }
  };

  private readonly onPointerLeave = (event: PointerEvent): void => {
    clearTimeout(this.hoverTimer);
    if (
      this.trigger === 'hover' &&
      event.pointerType === 'mouse' &&
      !this.matches(':focus-within')
    ) {
      this.hoverTimer = setTimeout(
        () => {
          void this.request(false, 'hover');
        },
        clamp(this.leaveDelay, 0, 3000, 150),
      );
    }
  };

  private readonly onFocus = (): void => {
    if (this.openOnFocus === true) void this.request(true, 'focus');
  };

  private readonly onHash = (): void => {
    if (!this.isConnected || this.openOnHash !== true) return;
    const hash = this.ownerDocument.defaultView?.location.hash.slice(1);
    if (!hash) return;
    let id: string;
    try {
      id = decodeURIComponent(hash);
    } catch {
      return;
    }
    const target = this.ownerDocument.getElementById(id);
    if (id === this.id || (target && this.contains(target)))
      void this.request(true, 'hash');
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    this.outsidePointer =
      this.closeOnOutside === true && !event.composedPath().includes(this)
        ? event.pointerId
        : undefined;
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    if (
      this.outsidePointer !== undefined &&
      this.outsidePointer === event.pointerId &&
      !event.composedPath().includes(this)
    ) {
      void this.request(false, 'outside');
    }
    this.outsidePointer = undefined;
  };

  private get animationDuration(): number {
    const reduce = this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    return reduce || this.animation === 'none'
      ? 0
      : clamp(this.duration, 0, 5000, 200);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!this.hasUpdated && this.open === undefined)
      this.open = this.defaultOpen === true;
    else if (typeof this.open !== 'boolean')
      this.open = changed.get('open') === true;
    this.animation = enumOr(
      this.animation,
      ['height', 'fade', 'slide', 'scale', 'none'] as const,
      'height',
    );
    this.trigger = enumOr(this.trigger, ['click', 'hover'] as const, 'click');
    if (!this.hasUpdated || changed.has('open')) {
      const panel = this.renderRoot.querySelector<HTMLElement>('[part=panel]');
      this.beforeHeight = panel?.getBoundingClientRect().height ?? 0;
      this.revealed =
        this.open ||
        !!(this.hasUpdated && this.animationDuration && panel?.animate);
      this.mounted =
        this.open || (this.keepMounted && (this.mounted || !this.lazy));
      const active = this.shadowRoot?.activeElement;
      const pageActive = this.ownerDocument.activeElement;
      if (
        !this.open &&
        (panel?.contains(active ?? null) ||
          (pageActive && this.contains(pageActive)))
      ) {
        this.triggerButton?.focus();
      }
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    const previous = changed.get('open');
    if (typeof previous !== 'boolean' || previous === this.open) return;
    const detail: WarCollapseToggleDetail = {
      open: this.open === true,
      previous,
      source: this.source,
    };
    this.source = 'property';
    this.transition = this.runMotion(detail);
  }

  private async runMotion(detail: WarCollapseToggleDetail): Promise<boolean> {
    this.resizeObserver?.disconnect();
    this.motion?.cancel();
    this.motion = undefined;
    const duration = this.animationDuration;
    const panel = this.renderRoot.querySelector<HTMLElement>('[part=panel]');
    const content =
      this.renderRoot.querySelector<HTMLElement>('[part=content]');
    if (panel && content && panel.animate && duration) {
      const from = this.beforeHeight;
      const to = detail.open ? content.getBoundingClientRect().height : 0;
      const keyframes = this.keyframes(from, to, detail.open);
      let effect: Animation;
      try {
        effect = panel.animate(keyframes, { duration, easing: this.easing });
      } catch {
        effect = panel.animate(keyframes, { duration, easing: 'ease' });
      }
      this.motion = effect;
      if (detail.open && this.autoHeight && this.animation === 'height') {
        const Observer = this.ownerDocument.defaultView?.ResizeObserver;
        if (Observer) {
          this.resizeObserver = new Observer(() => {
            if (
              this.motion === effect &&
              effect.effect instanceof KeyframeEffect
            ) {
              effect.effect.setKeyframes(
                this.keyframes(
                  from,
                  content.getBoundingClientRect().height,
                  true,
                ),
              );
            }
          });
          this.resizeObserver.observe(content);
        }
      }
      try {
        await effect.finished;
      } catch {
        return false;
      }
      if (this.motion !== effect) return false;
      this.resizeObserver?.disconnect();
      this.motion = undefined;
    }
    if (this.open !== detail.open) return false;
    this.revealed = detail.open;
    if (!detail.open && !this.keepMounted) this.mounted = false;
    await this.updateComplete;
    if (!this.isConnected || this.open !== detail.open) return false;
    this.emit('toggle', detail);
    return true;
  }

  private keyframes(from: number, to: number, open: boolean): Keyframe[] {
    const enter = open ? 0 : 1;
    const exit = open ? 1 : 0;
    const geometry = [
      { height: `${from}px`, overflow: 'clip' },
      { height: `${to}px`, overflow: 'clip' },
    ];
    if (this.animation === 'height') return geometry;
    const transform =
      this.animation === 'slide'
        ? 'translateY(-0.5rem)'
        : this.animation === 'scale'
          ? 'scale(0.97)'
          : 'none';
    return [
      { ...geometry[0], opacity: enter, transform: open ? transform : 'none' },
      { ...geometry[1], opacity: exit, transform: open ? 'none' : transform },
    ];
  }

  protected override render() {
    return html`
      <button
        id="trigger"
        type="button"
        part="trigger base"
        aria-expanded=${String(this.open === true)}
        aria-controls="panel"
        ?disabled=${this.disabled === true}
        @click=${this.onTrigger}
      >
        ${typeof this.label === 'string' && this.label.trim() ? this.label : 'Details'}
        <span aria-hidden="true">${this.open ? '−' : '+'}</span>
      </button>
      <div
        id="panel"
        part="panel"
        role="region"
        aria-labelledby="trigger"
        ?hidden=${!this.revealed}
        ?inert=${this.open !== true}
        aria-busy=${String(this.loading === true)}
      >
        ${
          this.mounted || this.revealed
            ? html`<div part="content">
                ${this.loading ? html`<div role="status"><slot name="loading">Loading…</slot></div>` : html`<slot></slot>`}
              </div>`
            : nothing
        }
      </div>
    `;
  }
}

defineWarElement('collapse', WarCollapse);
declare global {
  interface HTMLElementTagNameMap {
    'war-collapse': WarCollapse;
  }
  interface HTMLElementEventMap {
    'war-before-toggle': CustomEvent<WarCollapseToggleDetail>;
    'war-toggle-request': CustomEvent<WarCollapseToggleDetail>;
    'war-toggle': CustomEvent<WarCollapseToggleDetail>;
  }
}
