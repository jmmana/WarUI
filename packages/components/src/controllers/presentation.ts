import { type Placement } from '@floating-ui/dom';
import { type ReactiveController } from 'lit';
import { FocusRestoreController } from './focus-restore.js';
import { FocusTrapController } from './focus-trap.js';
import { type ControllerHost } from './focus-utils.js';
import {
  OverlayController,
  type OverlayCloseReason,
} from './overlay/overlay-controller.js';
import {
  OpenState,
  anchorAttributes,
  presentationAttributes,
  resolveAnchor,
  writeAttributes,
  type AnchorSpec,
  type PaletteMode,
} from './presentation-model.js';

export interface PresentationOptions {
  mode: () => PaletteMode;
  onOpenChange: (open: boolean) => void;
  input: () => HTMLInputElement | undefined;
  /** Controlled open value; omit or return undefined for uncontrolled. */
  open?: () => boolean | undefined;
  defaultOpen?: boolean;
  closeOnSelect?: () => boolean;
  closeOnEscape?: () => boolean;
  ariaLabel?: () => string | undefined;
  /** Modal mode: the native dialog element. */
  dialog?: () => HTMLDialogElement | undefined;
  /** Inline mode: focus the input once on mount. */
  autoFocus?: () => boolean;
  /** Popover mode: the floating panel, the anchor and the listbox id. */
  panel?: () => HTMLElement | undefined;
  anchor?: () => AnchorSpec | undefined;
  listboxId?: () => string | undefined;
  placement?: () => Placement;
  offset?: () => number;
  matchAnchorWidth?: () => boolean;
  openOnFocus?: () => boolean;
  openOnType?: () => boolean;
  closeOnOutsideClick?: () => boolean;
}

const FOCUSABLE =
  'button, a[href], input, select, textarea, [tabindex], [contenteditable="true"]';

function isTextEntry(element: HTMLElement): boolean {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement
  );
}

/** Applies the modal, inline or popover presentation to a command palette host. */
export class PresentationController implements ReactiveController {
  private readonly state: OpenState;
  private readonly restore: FocusRestoreController;
  private readonly trap: FocusTrapController;
  private readonly overlay: OverlayController;
  private applied?: PaletteMode;
  private modalDialog?: HTMLDialogElement;
  private syncing = false;
  private autoFocused = false;
  private lastReason?: OverlayCloseReason;
  private bound?: HTMLElement;
  private activeDescendant?: string;
  private observer?: MutationObserver;
  private resizeObserver?: ResizeObserver;
  private fitted?: HTMLElement;

  constructor(
    private readonly host: ControllerHost,
    private readonly options: PresentationOptions,
  ) {
    this.state = new OpenState({
      mode: options.mode,
      controlled: () => options.open?.(),
      defaultOpen: options.defaultOpen,
      onChange: options.onOpenChange,
    });
    this.restore = new FocusRestoreController(host);
    this.trap = new FocusTrapController(host, () =>
      this.modalDialog
        ? Array.from(this.modalDialog.querySelectorAll<HTMLElement>(FOCUSABLE))
        : [],
    );
    this.overlay = new OverlayController(host, {
      mode: 'popover',
      panel: () => options.panel?.(),
      anchor: () => this.anchor(),
      get placement(): Placement {
        return options.placement?.() ?? 'bottom-start';
      },
      get offset(): number {
        return options.offset?.() ?? 4;
      },
      get dismissEscape(): boolean {
        return options.closeOnEscape?.() ?? true;
      },
      get dismissPointer(): boolean {
        return options.closeOnOutsideClick?.() ?? true;
      },
    });
    host.addController(this);
  }

  /** Effective open state. Always true in inline mode. */
  get open(): boolean {
    return this.state.isOpen;
  }

  /** Ignored in inline mode. */
  show(): void {
    this.request(true);
  }

  /** Ignored in inline mode. */
  hide(): void {
    this.request(false);
  }

  /** Ignored in inline mode. */
  toggle(): void {
    this.request(!this.state.isOpen);
  }

  /** Call when an item is chosen. Closes modal and popover when closeOnSelect is on. */
  handleSelect(): void {
    if (this.options.closeOnSelect?.() ?? true) this.request(false);
  }

  /** Mirrors the highlighted option onto the anchor input (popover mode). */
  setActiveDescendant(id: string | undefined): void {
    this.activeDescendant = id;
    this.refreshAnchor();
  }

  hostConnected(): void {
    this.host.addEventListener('war-before-close', this.onBeforeClose);
  }

  hostUpdated(): void {
    this.sync();
  }

  hostDisconnected(): void {
    this.host.removeEventListener('war-before-close', this.onBeforeClose);
    this.teardown();
    this.unbindAnchor();
  }

  private request(next: boolean): void {
    if (this.state.request(next)) this.host.requestUpdate();
  }

  private anchor(): HTMLElement | undefined {
    return resolveAnchor(this.options.anchor?.(), this.host.ownerDocument);
  }

  private sync(): void {
    const mode = this.options.mode();
    if (this.applied && this.applied !== mode) this.teardown();
    if (mode === 'popover') this.bindAnchor();
    else this.unbindAnchor();
    if (mode === 'inline') {
      this.focusInline();
      return;
    }
    const open = this.state.isOpen;
    if (open && !this.applied) {
      if (mode === 'modal') this.applyModal();
      else this.applyPopover();
    } else if (!open && this.applied) this.teardown();
  }

  private focusInline(): void {
    if (this.autoFocused || !this.options.autoFocus?.()) return;
    const input = this.options.input();
    if (!input?.isConnected) return;
    this.autoFocused = true;
    input.focus();
  }

  private applyModal(): void {
    const dialog = this.options.dialog?.();
    if (!dialog?.isConnected) return;
    this.restore.capture();
    writeAttributes(
      dialog,
      presentationAttributes('modal', this.options.ariaLabel?.()),
    );
    if (!dialog.open) dialog.showModal();
    dialog.addEventListener('cancel', this.onCancel);
    dialog.addEventListener('close', this.onClose);
    this.modalDialog = dialog;
    this.applied = 'modal';
    this.options.input()?.focus();
    this.trap.activate();
  }

  private applyPopover(): void {
    const panel = this.options.panel?.();
    const anchor = this.anchor();
    if (!panel || !anchor) return;
    this.fitWidth(panel, anchor);
    this.lastReason = undefined;
    if (!this.overlay.open()) {
      this.releaseWidth();
      return;
    }
    this.applied = 'popover';
    this.watchAnchor(anchor);
    this.refreshAnchor();
    // A button anchor has no text entry, so the palette's own input takes focus.
    if (!isTextEntry(anchor)) this.options.input()?.focus();
  }

  private teardown(): void {
    const applied = this.applied;
    if (!applied) return;
    this.applied = undefined;
    if (applied === 'modal') {
      const dialog = this.modalDialog;
      this.modalDialog = undefined;
      this.trap.deactivate();
      if (dialog) {
        dialog.removeEventListener('cancel', this.onCancel);
        dialog.removeEventListener('close', this.onClose);
        if (dialog.open) dialog.close();
      }
      // Falls back to the body when the opener was removed from the DOM.
      this.restore.restore();
      return;
    }
    // Focus events caused by restoring focus must not reopen the popover.
    this.syncing = true;
    try {
      this.overlay.close(this.lastReason ?? 'api');
    } finally {
      this.syncing = false;
    }
    this.observer?.disconnect();
    this.observer = undefined;
    this.releaseWidth();
    this.refreshAnchor();
  }

  private readonly onCancel = (event: Event): void => {
    event.preventDefault();
    if (this.options.closeOnEscape?.() ?? true) this.request(false);
  };

  private readonly onClose = (): void => {
    // The dialog was closed natively, for example by a form with method=dialog.
    if (this.applied !== 'modal') return;
    this.teardown();
    this.request(false);
  };

  /** Routes every popover dismissal through the open state so controlled mode is honoured. */
  private readonly onBeforeClose = (event: Event): void => {
    if (
      this.syncing ||
      event.target !== this.host ||
      this.applied !== 'popover'
    )
      return;
    event.preventDefault();
    this.lastReason = (
      event as CustomEvent<{ reason: OverlayCloseReason }>
    ).detail.reason;
    this.request(false);
  };

  private readonly onAnchorFocus = (): void => {
    if (!this.syncing && this.options.openOnFocus?.()) this.show();
  };

  private readonly onAnchorInput = (): void => {
    if (this.options.openOnType?.() ?? true) this.show();
  };

  private bindAnchor(): void {
    const anchor = this.anchor();
    if (anchor === this.bound) return;
    this.unbindAnchor();
    if (!anchor) return;
    this.bound = anchor;
    anchor.addEventListener('focusin', this.onAnchorFocus);
    anchor.addEventListener('input', this.onAnchorInput);
    this.refreshAnchor();
  }

  private unbindAnchor(): void {
    const anchor = this.bound;
    if (!anchor) return;
    this.bound = undefined;
    anchor.removeEventListener('focusin', this.onAnchorFocus);
    anchor.removeEventListener('input', this.onAnchorInput);
    if (isTextEntry(anchor)) anchor.removeAttribute('role');
    for (const name of [
      'aria-haspopup',
      'aria-expanded',
      'aria-controls',
      'aria-activedescendant',
    ])
      anchor.removeAttribute(name);
  }

  private refreshAnchor(): void {
    const anchor = this.bound;
    if (!anchor) return;
    writeAttributes(
      anchor,
      anchorAttributes({
        combobox: isTextEntry(anchor),
        open: this.applied === 'popover',
        controls: this.options.listboxId?.(),
        activeDescendant: this.activeDescendant,
      }),
    );
  }

  /** Closes the popover when its anchor leaves the DOM. */
  private watchAnchor(anchor: HTMLElement): void {
    if (typeof MutationObserver !== 'function') return;
    this.observer = new MutationObserver(() => {
      if (anchor.isConnected) return;
      this.teardown();
      this.request(false);
    });
    this.observer.observe(this.host.ownerDocument, {
      childList: true,
      subtree: true,
    });
  }

  private fitWidth(panel: HTMLElement, anchor: HTMLElement): void {
    if (!(this.options.matchAnchorWidth?.() ?? false)) return;
    const apply = (): void => {
      panel.style.width = `${anchor.getBoundingClientRect().width}px`;
    };
    apply();
    this.fitted = panel;
    if (typeof ResizeObserver === 'function') {
      this.resizeObserver = new ResizeObserver(apply);
      this.resizeObserver.observe(anchor);
    }
  }

  private releaseWidth(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    this.fitted?.style.removeProperty('width');
    this.fitted = undefined;
  }
}