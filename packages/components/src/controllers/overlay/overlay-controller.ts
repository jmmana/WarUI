import type { Placement } from '@floating-ui/dom';
import { type ReactiveController } from 'lit';
import { FocusTrapController } from '../focus-trap.js';
import { type ControllerHost } from '../focus-utils.js';
import { stackFor } from './stack.js';
import { lockScroll } from './scroll-lock.js';
import { updateOverlayPosition } from './overlay-position.js';
import {
  syncWithAnchor,
  applyPanelHold,
  applyPanelRelease,
  loadFloatingOnUse,
} from './floating-loader.js';
import type {
  OpenLayer,
  OverlayCloseReason,
  OverlayOptions,
} from './overlay-types.js';

export type {
  OverlayCloseReason,
  OverlayMode,
  OverlayOptions,
} from './overlay-types.js';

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
    // A plain controller host (in tests) may not be an event target.
    if (options.position !== false && host instanceof EventTarget)
      loadFloatingOnUse(host);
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
    this.openLayer(layer, panel, wasHidden);
    // Only a panel that will be positioned waits hidden for the library.
    if (this.options.position === false) applyPanelRelease(panel);
    else applyPanelHold(panel);

    const document = panel.ownerDocument;
    stackFor(document).push(this);
    document.addEventListener('keydown', this.onKey, true);
    document.addEventListener('pointerdown', this.onPointer, true);
    document.addEventListener('focusin', this.onFocus, true);
    if (this.options.zIndex !== undefined)
      panel.style.zIndex = String(this.options.zIndex);
    if (this.options.position === false) this.active.cleanup = () => undefined;
    else if (this.options.autoReposition === false) {
      this.updatePosition();
      this.active.cleanup = () => applyPanelRelease(panel);
    } else
      this.active.cleanup = syncWithAnchor(anchor, panel, this.updatePosition);
    this.host.requestUpdate();
    this.emit('open', { anchor });
    return true;
  }

  /** Shows the panel in the modal, popover or plain layer, undoing everything when that fails. */
  private openLayer(
    layer: OpenLayer,
    panel: HTMLElement,
    wasHidden: boolean | 'until-found',
  ): void {
    try {
      if (this.options.mode === 'modal' && panel instanceof HTMLDialogElement) {
        panel.showModal();
        layer.unlock = lockScroll(panel.ownerDocument);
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
  }

  /** Pass `asked` when the host has already announced `before-close` itself. */
  close(reason: OverlayCloseReason = 'api', asked = false): boolean {
    const layer = this.active;
    if (
      !layer ||
      this.closing ||
      stackFor(layer.panel.ownerDocument).top !== this
    )
      return false;
    this.closing = true;
    try {
      if (!asked && !this.emit('before-close', { reason }, true)) return false;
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
    if (!layer || this.options.position === false) return;
    const request = ++this.positionRequest;
    updateOverlayPosition({
      layer,
      options: this.options,
      placement: this.placement,
      tip: this.options.arrow?.(),
      isStale: () => this.positionRequest !== request,
      isActive: () => layer === this.active,
    });
  };
}
