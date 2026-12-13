import {
  arrow,
  autoUpdate,
  computePosition,
  flip,
  limitShift,
  offset,
  shift,
  size,
  type Placement,
} from '@floating-ui/dom';
import { type ReactiveController } from 'lit';
import { FocusTrapController } from '../focus-trap.js';
import { type ControllerHost } from '../focus-utils.js';
import { stackFor } from './stack.js';
import { lockScroll } from './scroll-lock.js';

export type OverlayMode = 'popover' | 'modal' | 'hint';
export type OverlayCloseReason =
  | 'api'
  | 'escape'
  | 'outside-pointer'
  | 'focus-leave'
  | 'native'
  | 'accept'
  | 'cancel';
export interface OverlayOptions {
  mode: OverlayMode;
  panel: () => HTMLElement | undefined;
  anchor: () => HTMLElement | undefined;
  placement?: Placement;
  offset?: number;
  /** Shift along the anchor edge, in px. */
  crossOffset?: number;
  /** CSS positioning used for the panel; fixed by default. */
  strategy?: 'fixed' | 'absolute';
  /** Skips the resize and scroll watcher when false. */
  autoReposition?: boolean;
  /** False keeps the panel in normal flow layering instead of the top layer. */
  topLayer?: boolean;
  /** Stacking order applied to the panel. */
  zIndex?: number;
  /** `false` keeps the preferred side even when it overflows. */
  flip?: boolean | undefined;
  fallbackPlacements?: Placement[] | undefined;
  /** What to use when no placement fits: the roomiest (default) or the preferred one. */
  flipStrategy?: 'best-fit' | 'first-fit' | undefined;
  shift?: boolean | undefined;
  /** Stops shifting before the layer would detach from its anchor. */
  limitShift?: boolean | undefined;
  boundary?: Element | undefined;
  collisionPadding?:
    | number
    | Partial<Record<'top' | 'right' | 'bottom' | 'left', number>>
    | undefined;
  onPlacement?: ((placement: Placement) => void) | undefined;
  arrow?: () => HTMLElement | undefined;
  dismissEscape?: boolean;
  dismissPointer?: boolean;
  dismissFocus?: boolean;
  focusItems?: () => readonly HTMLElement[];
  /** CSS selector of outside elements that must not dismiss the overlay. */
  ignore?: string | undefined;
}

interface OpenLayer {
  panel: HTMLElement;
  anchor: HTMLElement;
  popover: string | null;
  inert: boolean;
  cleanup?: () => void;
  unlock?: () => void;
}

/** Controls a positioned floating layer. CSS rules supply the panel's visual design. */
export class OverlayController implements ReactiveController {
  private active?: OpenLayer;
  private closing = false;
  private positionRequest = 0;
  private readonly trap: FocusTrapController;

  constructor(
    private readonly host: ControllerHost,
    private readonly options: OverlayOptions,
  ) {
    this.trap = new FocusTrapController(host, () => {
      if (this.options.focusItems) return this.options.focusItems();
      const panel = this.active?.panel;
      return panel
        ? Array.from(
            panel.querySelectorAll<HTMLElement>(
              'button, a[href], input, select, textarea, [tabindex], [contenteditable="true"]',
            ),
          )
        : [];
    });
    host.addController(this);
  }

  get isOpen(): boolean {
    return this.active !== undefined;
  }

  get placement(): Placement {
    return this.options.placement ?? 'bottom-start';
  }

  open(): boolean {
    if (this.active) return false;
    const panel = this.options.panel();
    const anchor = this.options.anchor();
    if (!panel?.isConnected || !anchor?.isConnected) return false;
    if (
      this.options.mode === 'modal' &&
      !(panel instanceof HTMLDialogElement)
    ) {
      throw new TypeError('Modal overlays require a native dialog element');
    }

    const layer = {
      panel,
      anchor,
      popover: panel.getAttribute('popover'),
      inert: panel.inert,
    };
    const wasHidden = panel.hidden;
    this.active = layer;
    panel.hidden = false;
    if (this.options.mode === 'hint') panel.inert = true;
    try {
      if (this.options.mode === 'modal' && panel instanceof HTMLDialogElement) {
        panel.showModal();
        this.active.unlock = lockScroll(panel.ownerDocument);
        panel.addEventListener('cancel', this.onNativeCancel);
        panel.addEventListener('close', this.onNativeClose);
      } else if (
        this.options.topLayer !== false &&
        typeof panel.showPopover === 'function'
      ) {
        panel.setAttribute('popover', 'manual');
        panel.showPopover();
      }
    } catch (error) {
      this.active = undefined;
      panel.hidden = wasHidden;
      panel.inert = layer.inert;
      if (layer.popover === null) panel.removeAttribute('popover');
      else panel.setAttribute('popover', layer.popover);
      throw error;
    }

    const document = panel.ownerDocument;
    stackFor(document).push(this);
    document.addEventListener('keydown', this.onKey, true);
    document.addEventListener('pointerdown', this.onPointer, true);
    document.addEventListener('focusin', this.onFocus, true);
    if (this.options.zIndex !== undefined)
      panel.style.zIndex = String(this.options.zIndex);
    if (this.options.autoReposition === false) {
      this.updatePosition();
      this.active.cleanup = () => undefined;
    } else this.active.cleanup = autoUpdate(anchor, panel, this.updatePosition);
    this.host.requestUpdate();
    this.emit('open', { anchor });
    return true;
  }

  close(reason: OverlayCloseReason = 'api'): boolean {
    const layer = this.active;
    if (
      !layer ||
      this.closing ||
      stackFor(layer.panel.ownerDocument).top !== this
    )
      return false;
    this.closing = true;
    try {
      if (!this.emit('before-close', { reason }, true)) return false;
      this.finish(
        reason,
        reason !== 'outside-pointer' && reason !== 'focus-leave',
      );
      return true;
    } finally {
      this.closing = false;
    }
  }

  hostDisconnected(): void {
    this.finish(undefined, false);
  }

  suspendTrap(): void {
    this.trap.deactivate();
  }

  resumeTrap(): void {
    if (this.options.mode === 'modal') this.trap.activate();
  }

  private finish(
    reason: OverlayCloseReason | undefined,
    restoreFocus: boolean,
  ): void {
    const layer = this.active;
    if (!layer) return;
    this.active = undefined;
    this.positionRequest++;
    const { panel, anchor } = layer;
    const document = panel.ownerDocument;
    layer.cleanup?.();
    layer.unlock?.();
    document.removeEventListener('keydown', this.onKey, true);
    document.removeEventListener('pointerdown', this.onPointer, true);
    document.removeEventListener('focusin', this.onFocus, true);
    panel.removeEventListener('cancel', this.onNativeCancel);
    panel.removeEventListener('close', this.onNativeClose);

    if (this.options.mode === 'modal' && panel instanceof HTMLDialogElement) {
      if (panel.open) panel.close();
    } else if (
      typeof panel.hidePopover === 'function' &&
      panel.matches(':popover-open')
    ) {
      panel.hidePopover();
    }
    panel.hidden = true;
    panel.inert = layer.inert;
    if (layer.popover === null) panel.removeAttribute('popover');
    else panel.setAttribute('popover', layer.popover);

    stackFor(document).remove(this);
    if (restoreFocus && this.options.mode !== 'hint' && anchor.isConnected)
      anchor.focus();
    this.host.requestUpdate();
    if (reason) this.emit('close', { reason });
  }

  private emit(name: string, detail: object, cancelable = false): boolean {
    return this.host.dispatchEvent(
      new CustomEvent(`war-${name}`, {
        detail,
        bubbles: true,
        composed: true,
        cancelable,
      }),
    );
  }

  private readonly onNativeCancel = (event: Event): void => {
    event.preventDefault();
    if (this.options.dismissEscape !== false) this.close('escape');
  };

  private readonly onNativeClose = (): void => {
    if (
      this.active?.panel instanceof HTMLDialogElement &&
      !this.active.panel.open
    ) {
      this.finish('native', true);
    }
  };

  private readonly onKey = (event: KeyboardEvent): void => {
    if (
      event.key !== 'Escape' ||
      event.defaultPrevented ||
      this.options.dismissEscape === false
    )
      return;
    if (this.close('escape')) event.preventDefault();
  };

  private readonly onPointer = (event: PointerEvent): void => {
    const dismiss =
      this.options.dismissPointer ?? this.options.mode === 'popover';
    if (dismiss && this.isOutside(event)) this.close('outside-pointer');
  };

  private readonly onFocus = (event: FocusEvent): void => {
    if (this.options.dismissFocus && this.isOutside(event))
      this.close('focus-leave');
  };

  private isOutside(event: Event): boolean {
    const layer = this.active;
    const path = event.composedPath();
    return (
      layer !== undefined &&
      !path.includes(layer.panel) &&
      !path.includes(layer.anchor) &&
      !this.ignored(path)
    );
  }

  private ignored(path: EventTarget[]): boolean {
    const selector = this.options.ignore;
    return (
      !!selector &&
      path.some((node) => node instanceof Element && node.matches(selector))
    );
  }

  /** Recomputes the position of an open overlay. */
  update(): void {
    this.updatePosition();
  }

  private readonly updatePosition = (): void => {
    const layer = this.active;
    if (!layer) return;
    const request = ++this.positionRequest;
    const tip = this.options.arrow?.();
    const options = this.options;
    const area = {
      padding: options.collisionPadding ?? 4,
      ...(options.boundary ? { boundary: options.boundary } : {}),
    };
    void computePosition(layer.anchor, layer.panel, {
      placement: this.placement,
      strategy: options.strategy ?? 'fixed',
      middleware: [
        offset({
          mainAxis: this.options.offset ?? 4,
          crossAxis: this.options.crossOffset ?? 0,
        }),
        ...(options.flip === false
          ? []
          : [
              flip({
                ...(options.boundary ? { boundary: options.boundary } : {}),
                ...(options.collisionPadding === undefined
                  ? {}
                  : { padding: options.collisionPadding }),
                ...(options.fallbackPlacements
                  ? { fallbackPlacements: options.fallbackPlacements }
                  : {}),
                ...(options.flipStrategy === 'first-fit'
                  ? { fallbackStrategy: 'initialPlacement' as const }
                  : {}),
              }),
            ]),
        ...(options.shift === false
          ? []
          : [
              shift({
                ...area,
                ...(options.limitShift ? { limiter: limitShift() } : {}),
              }),
            ]),
        size({
          ...area,
          apply: ({ availableWidth, availableHeight }) => {
            if (this.positionRequest !== request) return;
            layer.panel.style.setProperty(
              '--war-overlay-available-width',
              `${Math.max(0, availableWidth)}px`,
            );
            layer.panel.style.setProperty(
              '--war-overlay-available-height',
              `${Math.max(0, availableHeight)}px`,
            );
          },
        }),
        ...(tip ? [arrow({ element: tip })] : []),
      ],
    })
      .then(({ x, y, placement, strategy, middlewareData }) => {
        if (this.positionRequest !== request || layer !== this.active) return;
        Object.assign(layer.panel.style, {
          position: strategy,
          left: `${x}px`,
          top: `${y}px`,
          right: 'auto',
          bottom: 'auto',
          margin: '0',
        });
        if (layer.panel.dataset.placement !== placement) {
          layer.panel.dataset.placement = placement;
          options.onPlacement?.(placement);
        }
        if (tip) {
          tip.style.left =
            middlewareData.arrow?.x === undefined
              ? ''
              : `${middlewareData.arrow.x}px`;
          tip.style.top =
            middlewareData.arrow?.y === undefined
              ? ''
              : `${middlewareData.arrow.y}px`;
        }
      })
      .catch(() => {
        // A detached or unmeasurable anchor is handled by the next position update.
      });
  };
}
