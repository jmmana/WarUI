import { type ReactiveController } from 'lit';
import { type ControllerHost } from './focus-utils.js';

export type CloseReason =
  'escape' | 'backdrop' | 'blur' | 'select' | 'button' | 'api' | 'hotkey';

export interface CloseBehaviorSettings {
  closeOnEscape: boolean;
  closeOnBackdropClick: boolean;
  closeOnBlur: boolean;
  closeOnSelect: boolean;
  showCloseButton: boolean;
  escapeClearsQuery: boolean;
}

export interface CloseBehaviorOptions {
  isOpen: () => boolean;
  /** Performs the close. Hosts should include the reason in their close events. */
  close: (reason: CloseReason) => void;
  /** The backdrop element. Only events whose original target is this element count. */
  backdrop: () => HTMLElement | undefined;
  settings?: () => Partial<CloseBehaviorSettings>;
  query?: () => string;
  clearQuery?: () => void;
}

const DEFAULTS: CloseBehaviorSettings = {
  closeOnEscape: true,
  closeOnBackdropClick: true,
  closeOnBlur: false,
  closeOnSelect: true,
  showCloseButton: false,
  escapeClearsQuery: false,
};

/** Decides which interactions dismiss the palette and reports why. */
export class CloseBehaviorController implements ReactiveController {
  private pressedOnBackdrop = false;
  private win?: Window;

  constructor(
    private readonly host: ControllerHost,
    private readonly options: CloseBehaviorOptions,
  ) {
    host.addController(this);
  }

  get settings(): CloseBehaviorSettings {
    return { ...DEFAULTS, ...this.options.settings?.() };
  }

  /** A visible close button is required whenever Escape is disabled. */
  get closeButtonVisible(): boolean {
    const { showCloseButton, closeOnEscape } = this.settings;
    return showCloseButton || !closeOnEscape;
  }

  /** Closes with the given reason when open. Returns false if already closed. */
  requestClose(reason: CloseReason): boolean {
    if (!this.options.isOpen()) return false;
    this.options.close(reason);
    return true;
  }

  /** Call after a command executes. Closes only when closeOnSelect is set. */
  selectCommand(): boolean {
    return this.settings.closeOnSelect && this.requestClose('select');
  }

  /** Call from the close button. The button always closes. */
  pressCloseButton(): boolean {
    return this.requestClose('button');
  }

  hostConnected(): void {
    this.host.addEventListener('keydown', this.onKey);
    this.host.addEventListener('pointerdown', this.onPointerDown);
    this.host.addEventListener('pointerup', this.onPointerUp);
    this.win = this.host.ownerDocument.defaultView ?? undefined;
    this.win?.addEventListener('blur', this.onBlur);
  }

  hostDisconnected(): void {
    this.host.removeEventListener('keydown', this.onKey);
    this.host.removeEventListener('pointerdown', this.onPointerDown);
    this.host.removeEventListener('pointerup', this.onPointerUp);
    this.win?.removeEventListener('blur', this.onBlur);
    this.win = undefined;
    this.pressedOnBackdrop = false;
  }

  private isBackdrop(event: Event): boolean {
    const backdrop = this.options.backdrop();
    return backdrop !== undefined && event.composedPath()[0] === backdrop;
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    // A defaultPrevented Escape was already consumed, for example by an inner popup.
    if (
      event.key !== 'Escape' ||
      event.defaultPrevented ||
      event.isComposing ||
      !this.options.isOpen()
    )
      return;
    const settings = this.settings;
    if (!settings.closeOnEscape) return;
    event.preventDefault();
    if (settings.escapeClearsQuery && this.options.query?.()) {
      this.options.clearQuery?.();
      return;
    }
    this.options.close('escape');
  };

  private readonly onPointerDown = (event: Event): void => {
    this.pressedOnBackdrop = this.isBackdrop(event);
  };

  private readonly onPointerUp = (event: Event): void => {
    const pressed = this.pressedOnBackdrop;
    this.pressedOnBackdrop = false;
    if (
      pressed &&
      this.isBackdrop(event) &&
      this.options.isOpen() &&
      this.settings.closeOnBackdropClick
    )
      this.options.close('backdrop');
  };

  private readonly onBlur = (): void => {
    if (this.options.isOpen() && this.settings.closeOnBlur)
      this.options.close('blur');
  };
}