import { html, nothing, type PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { enumOr } from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { drawerStyles } from './drawer-styles.js';

export type WarDrawerPlacement =
  'left' | 'right' | 'top' | 'bottom' | 'start' | 'end';
export type WarDrawerMode = 'temporary' | 'persistent' | 'permanent';
export type WarDrawerBackdrop = 'dimmed' | 'transparent' | 'none';
export type WarDrawerState = 'closed' | 'opening' | 'open' | 'closing';
/**
 * Why the drawer opened or closed. Built-in values are `escape`, `backdrop`,
 * `button`, `programmatic` and `initial`; custom strings are preserved.
 */
export type WarDrawerReason = string;

export interface WarDrawerOutcome {
  completed: boolean;
  cancelled: boolean;
  interrupted: boolean;
  reason: WarDrawerReason;
}
export interface WarDrawerResult {
  reason: WarDrawerReason;
  result: unknown;
}
export interface WarDrawerLifecycleDetail {
  reason: WarDrawerReason;
  result?: unknown;
  /** Before-events only: delay the action; resolving `false` or rejecting cancels it. */
  waitUntil?: (promise: Promise<unknown>) => void;
}
export interface WarDrawerOpenChangeDetail {
  open: boolean;
  reason: WarDrawerReason;
}
export interface WarDrawerStateDetail {
  previous: WarDrawerState;
  current: WarDrawerState;
}
export interface WarDrawerBackdropDetail {
  originalEvent: MouseEvent;
}
export interface WarDrawerSizeDetail {
  size: number;
}

const PLACEMENTS = ['left', 'right', 'top', 'bottom', 'start', 'end'] as const;
const MODES = ['temporary', 'persistent', 'permanent'] as const;
const BACKDROPS = ['dimmed', 'transparent', 'none'] as const;

type Source = 'method' | 'user' | 'prop';

const outcome = (
  reason: WarDrawerReason,
  part: Partial<WarDrawerOutcome> = {},
): WarDrawerOutcome => ({
  completed: false,
  cancelled: false,
  interrupted: false,
  reason,
  ...part,
});

/**
 * Panel that slides in from an edge of the viewport or of its container.
 * @tag war-drawer
 * @slot - Body content.
 * @slot header - Title area, next to the close button.
 * @slot footer - Actions pinned to the bottom.
 *
 * A direct child `<template>` is lazy content: it is mounted on the first open.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-content-ready - Template content was mounted.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-content-destroyed - Template content was removed after closing.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-before-open - Cancelable; fires before the drawer leaves `closed`.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-before-close - Cancelable; fires for every close reason.
 * @fires {CustomEvent<WarDrawerOpenChangeDetail>} war-open-change - The open state changed, or should change in controlled mode.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-after-open - The enter transition completed.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-after-close - The exit transition completed and focus was restored.
 * @fires {CustomEvent<WarDrawerStateDetail>} war-state-change - `state` changed.
 * @fires {CustomEvent<WarDrawerBackdropDetail>} war-backdrop-click - The backdrop was clicked.
 * @fires {CustomEvent<WarDrawerSizeDetail>} war-size-change - The resolved size in pixels changed.
 */
export class WarDrawer extends WarElement {
  static override styles = [WarElement.styles, drawerStyles];

  static override properties = {
    open: { type: Boolean, reflect: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    controlled: { type: Boolean, reflect: true },
    placement: { reflect: true },
    mode: { reflect: true },
    backdrop: { reflect: true },
    contained: { type: Boolean, reflect: true },
    size: {},
    minSize: { attribute: 'min-size' },
    maxSize: { attribute: 'max-size' },
    viewportGutter: { attribute: 'viewport-gutter' },
    label: {},
    closeLabel: { attribute: 'close-label' },
    noCloseButton: { type: Boolean, attribute: 'no-close-button' },
    noEscapeClose: { type: Boolean, attribute: 'no-escape-close' },
    noBackdropClose: { type: Boolean, attribute: 'no-backdrop-close' },
    animation: { reflect: true },
    animateOnMount: { type: Boolean, attribute: 'animate-on-mount' },
    keepMounted: { type: Boolean, attribute: 'keep-mounted' },
    destroyOnClose: { type: Boolean, attribute: 'destroy-on-close' },
    hookTimeout: { type: Number, attribute: 'hook-timeout' },
  };

  declare open: boolean;
  declare defaultOpen: boolean;
  declare controlled: boolean;
  declare placement: WarDrawerPlacement;
  declare mode: WarDrawerMode;
  declare backdrop: WarDrawerBackdrop;
  declare contained: boolean;
  declare size: string;
  declare minSize: string;
  declare maxSize: string;
  declare viewportGutter: string;
  declare label: string;
  declare closeLabel: string;
  declare noCloseButton: boolean;
  declare noEscapeClose: boolean;
  declare noBackdropClose: boolean;
  declare animation: string;
  declare animateOnMount: boolean;
  /** Keep template content after closing. This is the default. */
  declare keepMounted: boolean;
  /** Remove template content after closing; wins over `keepMounted`. */
  declare destroyOnClose: boolean;
  declare hookTimeout: number;

  private readonly i18n = new LocalizeController(this);
  /** Committed open state; `open` is the requested one. */
  private target = false;
  private phase: WarDrawerState = 'closed';
  private mounted = false;
  private token = 0;
  private settleCurrent: ((part: Partial<WarDrawerOutcome>) => void) | null =
    null;
  private current: Promise<WarDrawerOutcome> | null = null;
  private pending: {
    next: boolean;
    promise: Promise<WarDrawerOutcome>;
    abort: () => void;
  } | null = null;
  private last: WarDrawerResult = { reason: 'programmatic', result: undefined };
  private waiters: ((value: WarDrawerResult) => void)[] = [];
  private returnFocus: HTMLElement | null = null;
  private pressedScrim = false;
  /** Controlled mode: the change the owner was asked to make. */
  private asked: {
    next: boolean;
    reason: WarDrawerReason;
    result: unknown;
  } | null = null;
  private lastSize = -1;
  private footerFilled = false;

  constructor() {
    super();
    this.open = false;
    this.defaultOpen = false;
    this.controlled = false;
    this.placement = 'end';
    this.mode = 'temporary';
    this.backdrop = 'dimmed';
    this.contained = false;
    this.size = '';
    this.minSize = '';
    this.maxSize = '';
    this.viewportGutter = '';
    this.label = '';
    this.closeLabel = '';
    this.noCloseButton = false;
    this.noEscapeClose = false;
    this.noBackdropClose = false;
    this.animation = 'slide';
    this.animateOnMount = false;
    this.keepMounted = false;
    this.destroyOnClose = false;
    this.hookTimeout = 0;
  }

  private content: Node[] = [];

  private mountContent(reason: WarDrawerReason): void {
    const template =
      this.querySelector<HTMLTemplateElement>(':scope > template');
    if (!template || this.content.length > 0) return;
    const fragment = document.importNode(template.content, true);
    this.content = [...fragment.childNodes];
    this.append(fragment);
    this.emit<WarDrawerLifecycleDetail>('content-ready', { reason });
  }

  private destroyContent(reason: WarDrawerReason): void {
    if (!this.destroyOnClose || this.content.length === 0) return;
    if (this.keepMounted)
      devWarn('war-drawer', 'destroy-on-close overrides keep-mounted.');
    for (const node of this.content.splice(0))
      node.parentNode?.removeChild(node);
    this.emit<WarDrawerLifecycleDetail>('content-destroyed', { reason });
  }

  /** Lifecycle state; mirrored on the `data-state` attribute. */
  get state(): WarDrawerState {
    return this.phase;
  }

  /** The physical edge the drawer is anchored to. */
  get resolvedPlacement(): 'left' | 'right' | 'top' | 'bottom' {
    const placement = enumOr(this.placement, PLACEMENTS, 'end');
    if (placement !== 'start' && placement !== 'end') return placement;
    const scoped = this.closest('[dir]')?.getAttribute('dir');
    const rtl =
      (scoped === 'rtl' || scoped === 'ltr' ? scoped : this.i18n.direction) ===
      'rtl';
    return (placement === 'start') !== rtl ? 'left' : 'right';
  }

  show(reason: WarDrawerReason = 'programmatic'): Promise<WarDrawerOutcome> {
    return this.request(true, reason, 'method');
  }

  hide(
    reason: WarDrawerReason = 'programmatic',
    result?: unknown,
  ): Promise<WarDrawerOutcome> {
    return this.request(false, reason, 'method', result);
  }

  toggle(reason: WarDrawerReason = 'programmatic'): Promise<WarDrawerOutcome> {
    const next = !(this.pending ? this.pending.next : this.target);
    return this.request(next, reason, 'method');
  }

  /** Resolves with the reason and result of the next (or last) completed close. */
  closed(): Promise<WarDrawerResult> {
    if (this.phase === 'closed') return Promise.resolve(this.last);
    return new Promise((resolve) => this.waiters.push(resolve));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const observer = new MutationObserver(() => this.requestUpdate());
    for (let node = this.parentElement; node; node = node.parentElement)
      observer.observe(node, { attributeFilter: ['dir'] });
    this.disposables.add(() => observer.disconnect());
    if (this.mounted) this.requestUpdate();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    // Settle everything quietly: no events fire after removal.
    this.token += 1;
    this.pending?.abort();
    this.pending = null;
    this.settleCurrent?.({ interrupted: true });
    const dialog = this.renderRoot.querySelector('dialog');
    if (dialog?.open) dialog.close();
    this.phase = this.target ? 'open' : 'closed';
    for (const resolve of this.waiters.splice(0)) resolve(this.last);
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('controlled') && this.mounted && this.controlled)
      devWarn(
        'war-drawer',
        'switching from uncontrolled to controlled at runtime is not supported.',
      );
  }

  protected override firstUpdated(): void {
    this.mounted = true;
    if ((this.defaultOpen || this.open) && this.mode !== 'permanent')
      void this.request(true, 'initial', 'prop');
  }

  protected override updated(changed: PropertyValues): void {
    if (
      changed.has('open') &&
      changed.get('open') !== undefined &&
      this.open !== this.target
    ) {
      const asked = this.asked;
      // An answer to our own request already ran the before event.
      if (asked?.next === this.open)
        void this.commit(asked.next, asked.reason, 'prop', asked.result);
      else void this.request(this.open, 'programmatic', 'prop');
    }
    this.syncDialog();
    const panel = this.renderRoot.querySelector<HTMLElement>('.panel');
    if (panel && typeof ResizeObserver === 'function' && !this.sizeObserver) {
      this.sizeObserver = new ResizeObserver(() => this.reportSize());
      this.sizeObserver.observe(panel);
      this.disposables.add(() => {
        this.sizeObserver?.disconnect();
        this.sizeObserver = null;
      });
    }
  }

  private sizeObserver: ResizeObserver | null = null;

  private reportSize(): void {
    const panel = this.renderRoot.querySelector<HTMLElement>('.panel');
    if (!panel) return;
    const vertical = ['top', 'bottom'].includes(this.resolvedPlacement);
    const size = vertical ? panel.offsetHeight : panel.offsetWidth;
    if (size === 0 || size === this.lastSize) return;
    this.lastSize = size;
    this.emit<WarDrawerSizeDetail>('size-change', { size });
  }

  /** Puts a modal root in the top layer, which traps focus and makes the page inert. */
  private syncDialog(): void {
    const dialog = this.renderRoot.querySelector('dialog');
    if (!dialog || !this.isConnected) return;
    const wanted = this.phase !== 'closed';
    if (wanted && !dialog.open) {
      // A contained drawer must not make the rest of the page inert.
      if (this.contained) dialog.show();
      else dialog.showModal();
    } else if (!wanted && dialog.open) dialog.close();
  }

  private setPhase(current: WarDrawerState): void {
    const previous = this.phase;
    if (previous === current) return;
    this.phase = current;
    this.setAttribute('data-state', current);
    this.requestUpdate();
    this.emit<WarDrawerStateDetail>('state-change', { previous, current });
  }

  private request(
    next: boolean,
    reason: WarDrawerReason,
    source: Source,
    result?: unknown,
  ): Promise<WarDrawerOutcome> {
    if (this.mode === 'permanent') return Promise.resolve(outcome(reason));
    if (this.pending?.next === next) return this.pending.promise;
    if (this.pending) {
      this.pending.abort();
      this.pending = null;
      this.removeAttribute('data-pending');
    }
    if (next === this.target)
      return this.current ?? Promise.resolve(outcome(reason));

    const waits: Promise<unknown>[] = [];
    const allowed = this.emit<WarDrawerLifecycleDetail>(
      next ? 'before-open' : 'before-close',
      {
        reason,
        result,
        waitUntil: (promise) => void waits.push(promise),
      },
      { cancelable: true },
    );
    const cancel = (): WarDrawerOutcome => {
      if (source === 'prop') {
        this.open = this.target;
        if (this.controlled)
          this.emit<WarDrawerOpenChangeDetail>('open-change', {
            open: this.target,
            reason,
          });
      }
      return outcome(reason, { cancelled: true });
    };
    if (!allowed) return Promise.resolve(cancel());
    if (waits.length === 0) return this.commit(next, reason, source, result);

    let abort = (): void => {};
    const aborted = new Promise<'aborted'>((resolve) => {
      abort = () => resolve('aborted');
    });
    let timer: ReturnType<typeof setTimeout> | undefined;
    const settled = Promise.all(waits).then(
      (values) => !values.includes(false),
      () => false,
    );
    const limit = new Promise<boolean>((resolve) => {
      if (this.hookTimeout > 0)
        timer = setTimeout(() => resolve(false), this.hookTimeout);
    });
    this.setAttribute('data-pending', '');
    const promise = Promise.race([settled, limit, aborted]).then((value) => {
      clearTimeout(timer);
      if (value === 'aborted') return outcome(reason, { interrupted: true });
      this.pending = null;
      this.removeAttribute('data-pending');
      return value ? this.commit(next, reason, source, result) : cancel();
    });
    this.pending = { next, promise, abort };
    return promise;
  }

  private commit(
    next: boolean,
    reason: WarDrawerReason,
    source: Source,
    result: unknown,
  ): Promise<WarDrawerOutcome> {
    // The initial open and external property changes are not reported back.
    if (source !== 'prop') {
      this.emit<WarDrawerOpenChangeDetail>('open-change', {
        open: next,
        reason,
      });
      // Controlled: only the owner's `open` value moves the drawer.
      if (this.controlled && this.open !== next) {
        this.asked = { next, reason, result };
        return new Promise((resolve) =>
          setTimeout(() => {
            if (this.target !== next) resolve(outcome(reason));
            else resolve(this.current ?? outcome(reason, { completed: true }));
          }),
        );
      }
    }
    this.asked = null;
    this.settleCurrent?.({ interrupted: true });
    this.target = next;
    this.open = next;
    if (next && this.phase === 'closed')
      this.returnFocus = document.activeElement as HTMLElement | null;
    if (!next) this.last = { reason, result };
    const token = ++this.token;
    const promise = new Promise<WarDrawerOutcome>((resolve) => {
      this.settleCurrent = (part) => {
        this.settleCurrent = null;
        this.current = null;
        resolve(outcome(reason, part));
      };
    });
    this.current = promise;
    void this.transition(next, reason, result, token);
    return promise;
  }

  private async transition(
    next: boolean,
    reason: WarDrawerReason,
    result: unknown,
    token: number,
  ): Promise<void> {
    const instant = reason === 'initial' && !this.animateOnMount;
    this.toggleAttribute('data-instant', instant);
    this.setPhase(next ? 'opening' : 'closing');
    if (next) this.mountContent(reason);
    await this.updateComplete;
    if (token !== this.token) return;
    this.syncDialog();
    const root = this.renderRoot.querySelector<HTMLElement>('.root');
    const panel = this.renderRoot.querySelector<HTMLElement>('.panel');
    // Force a style flush so the transition starts from the off-screen position.
    void panel?.offsetWidth;
    root?.toggleAttribute('data-visible', next);
    const duration =
      instant || !panel
        ? 0
        : parseFloat(getComputedStyle(panel).transitionDuration) * 1000 || 0;
    if (duration > 0 && panel) {
      await new Promise<void>((resolve) => {
        const done = (event?: Event): void => {
          if (event && event.target !== panel) return;
          clearTimeout(fallback);
          panel.removeEventListener('transitionend', done);
          resolve();
        };
        const fallback = setTimeout(done, duration + 100);
        panel.addEventListener('transitionend', done);
      });
    } else await Promise.resolve();
    if (token !== this.token) return;
    this.setPhase(next ? 'open' : 'closed');
    await this.updateComplete;
    if (token !== this.token) return;
    this.syncDialog();
    if (!next) {
      const active = document.activeElement;
      if (!active || active === document.body || this.contains(active))
        this.returnFocus?.focus();
    }
    this.emit<WarDrawerLifecycleDetail>(next ? 'after-open' : 'after-close', {
      reason,
      result,
    });
    // A listener may have reopened the drawer from `war-after-close`.
    if (!next && token === this.token) this.destroyContent(reason);
    if (!next) for (const resolve of this.waiters.splice(0)) resolve(this.last);
    this.settleCurrent?.({ completed: true });
  }

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || this.mode === 'permanent') return;
    if (event.defaultPrevented) return;
    event.preventDefault();
    event.stopPropagation();
    if (!this.noEscapeClose) void this.request(false, 'escape', 'user');
  };

  private readonly onCancel = (event: Event): void => {
    event.preventDefault();
    if (!this.noEscapeClose) void this.request(false, 'escape', 'user');
  };

  private readonly onScrimClick = (event: MouseEvent): void => {
    if (!this.pressedScrim) return;
    this.pressedScrim = false;
    this.emit<WarDrawerBackdropDetail>('backdrop-click', {
      originalEvent: event,
    });
    if (!this.noBackdropClose) void this.request(false, 'backdrop', 'user');
  };

  private readonly onFooterSlot = (event: Event): void => {
    const filled = (event.target as HTMLSlotElement).assignedNodes().length > 0;
    if (filled === this.footerFilled) return;
    this.footerFilled = filled;
    this.requestUpdate();
  };

  private panelStyle(): string {
    const vertical = ['top', 'bottom'].includes(this.resolvedPlacement);
    const fallback = vertical ? '16rem' : '20rem';
    const size = this.size || fallback;
    const clamped = `clamp(${this.minSize || '0px'}, ${size}, ${this.maxSize || '100%'})`;
    if (this.mode === 'permanent')
      return `${vertical ? 'block-size' : 'inline-size'}:${clamped}`;
    const capped = `min(${clamped}, calc(100% - ${this.viewportGutter || '0px'}))`;
    return `${vertical ? 'height' : 'width'}:${capped}`;
  }

  override render() {
    const mode = enumOr(this.mode, MODES, 'temporary');
    const modal = mode === 'temporary';
    const permanent = mode === 'permanent';
    const instant = this.hasAttribute('data-instant');
    const classes = `root ${mode}${instant ? ' instant' : ''}`;
    // A `role` on the host replaces the default landmark.
    const role = this.hasAttribute('role')
      ? nothing
      : permanent
        ? 'navigation'
        : 'complementary';
    const label = this.label || this.i18n.message('drawerLabel');
    const panel = html`<div
      class="panel ${this.resolvedPlacement}"
      part="panel"
      style=${this.panelStyle()}
      role=${modal ? nothing : role}
      aria-label=${modal ? nothing : label}
      data-placement=${this.resolvedPlacement}
    >
      <header part="header">
        <slot name="header"></slot>
        ${
          this.noCloseButton || permanent
            ? nothing
            : html`<button
                type="button"
                class="close"
                part="close-button"
                aria-label=${
                  this.closeLabel || this.i18n.message('drawerClose')
                }
                @click=${() => void this.request(false, 'button', 'user')}
              >
                <span aria-hidden="true">&#x2715;</span>
              </button>`
        }
      </header>
      <div class="body" part="body"><slot></slot></div>
      <footer part="footer" class=${this.footerFilled ? 'filled' : ''}>
        <slot name="footer" @slotchange=${this.onFooterSlot}></slot>
      </footer>
    </div>`;
    const scrim =
      modal && this.backdrop !== 'none'
        ? html`<div
            class="scrim ${enumOr(this.backdrop, BACKDROPS, 'dimmed')}"
            part="backdrop"
            @pointerdown=${() => (this.pressedScrim = true)}
            @click=${this.onScrimClick}
          ></div>`
        : nothing;
    if (modal)
      return html`<dialog
        class=${classes}
        aria-label=${label}
        aria-modal=${this.contained ? nothing : 'true'}
        @keydown=${this.onKeydown}
        @cancel=${this.onCancel}
      >
        ${scrim}${panel}
      </dialog>`;
    return html`<div
      class=${classes}
      ?hidden=${!permanent && this.phase === 'closed'}
      @keydown=${this.onKeydown}
    >
      ${panel}
    </div>`;
  }
}

defineWarElement('drawer', WarDrawer);

declare global {
  interface HTMLElementTagNameMap {
    'war-drawer': WarDrawer;
  }
}
