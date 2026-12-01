import {
  arrow,
  autoUpdate,
  computePosition,
  flip,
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
import { portalPanel, type PortalTarget } from './portal.js';
import { claimLayer, type ZIndexStrategy } from './layer-manager.js';

export {
  portalPanel,
  resolvePortalTarget,
  type PortalContainer,
  type PortalTarget,
} from './portal.js';
export {
  LayerManager,
  claimLayer,
  clampZIndex,
  layersFor,
  resolveZIndex,
  type LayerOptions,
  type ZIndexStrategy,
} from './layer-manager.js';
export {
  applyDensity,
  densityTokens,
  paletteDensities,
  visibleRows,
  type DensityTokens,
  type PaletteDensity,
} from './density.js';

export type OverlayMode = 'popover' | 'modal' | 'hint';
export type OverlayCloseReason =
  'api' | 'escape' | 'outside-pointer' | 'focus-leave' | 'native';
export interface OverlayOptions {
  mode: OverlayMode;
  panel: () => HTMLElement | undefined;
  anchor: () => HTMLElement | undefined;
  placement?: Placement;
  offset?: number;
  arrow?: () => HTMLElement | undefined;
  dismissEscape?: boolean;
  dismissPointer?: boolean;
  dismissFocus?: boolean;
  focusItems?: () => readonly HTMLElement[];
  /** Moves the panel into this target while open. Without it the panel stays in place. */
  portalTarget?: PortalTarget;
  /** Keeps the panel in place even when `portalTarget` is set. */
  disablePortal?: boolean;
  /** Stacking strategy; without it the controller does not touch z-index. */
  zIndexStrategy?: ZIndexStrategy;
  zIndex?: number;
  layerGroup?: string;
}

interface OpenLayer {
  panel: HTMLElement;
  anchor: HTMLElement;
  popover: string | null;
  inert: boolean;
  cleanup?: () => void;
  unlock?: () => void;
  unportal?: () => void;
  releaseLayer?: () => void;
  observer?: MutationObserver;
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

    const layer: OpenLayer = {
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
      if (this.options.portalTarget !== undefined && !this.options.disablePortal)
        layer.unportal = portalPanel(
          panel,
          this.options.portalTarget,
          anchor.getRootNode(),
        );
      if (this.options.zIndexStrategy)
        layer.releaseLayer = claimLayer(panel, this, this.options);
      if (this.options.mode === 'modal' && panel instanceof HTMLDialogElement) {
        panel.showModal();
        layer.unlock = lockScroll(panel.ownerDocument);
        panel.addEventListener('cancel', this.onNativeCancel);
        panel.addEventListener('close', this.onNativeClose);
      } else if (typeof panel.showPopover === 'function') {
        panel.setAttribute('popover', 'manual');
        panel.showPopover();
      }
    } catch (error) {
      this.active = undefined;
      layer.unlock?.();
      panel.removeEventListener('cancel', this.onNativeCancel);
      panel.removeEventListener('close', this.onNativeClose);
      panel.hidden = wasHidden;
      panel.inert = layer.inert;
      if (layer.popover === null) panel.removeAttribute('popover');
      else panel.setAttribute('popover', layer.popover);
      layer.releaseLayer?.();
      layer.unportal?.();
      throw error;
    }

    const document = panel.ownerDocument;
    stackFor(document).push(this);
    document.addEventListener('keydown', this.onKey, true);
    document.addEventListener('pointerdown', this.onPointer, true);
    document.addEventListener('focusin', this.onFocus, true);
    if (layer.unportal) {
      // Close cleanly if the portal target is removed while the panel is open.
      layer.observer = new MutationObserver(() => {
        if (this.active === layer && !panel.isConnected)
          this.finish('api', false);
      });
      layer.observer.observe(document, { childList: true, subtree: true });
    }
    layer.cleanup = autoUpdate(anchor, panel, this.updatePosition);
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
    layer.observer?.disconnect();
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
    layer.releaseLayer?.();
    // Moving the node back only after it left the top layer.
    layer.unportal?.();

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
      !path.includes(layer.anchor)
    );
  }

  private readonly updatePosition = (): void => {
    const layer = this.active;
    if (!layer) return;
    const request = ++this.positionRequest;
    const tip = this.options.arrow?.();
    void computePosition(layer.anchor, layer.panel, {
      placement: this.placement,
      strategy: 'fixed',
      middleware: [
        offset(this.options.offset ?? 4),
        flip(),
        shift({ padding: 4 }),
        size({
          padding: 4,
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
        layer.panel.dataset.placement = placement;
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