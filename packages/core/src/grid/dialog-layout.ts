import { GridConfigError } from './create-grid.js';
import type { LayoutObserver, LayoutViewport } from './fill-layout.js';

export type PopupContainerOption = 'dialog' | 'body' | HTMLElement;

export interface DialogLayoutOptions {
  /** Where popups render. Defaults to 'dialog' (inside the top layer of the modal). */
  readonly popupContainer?: PopupContainerOption;
  /** Fallback wait for the open transition. Defaults to 300 ms. */
  readonly settleMs?: number;
  /** Called after the open transition settled and the layout was measured. */
  readonly onLayoutReady?: (viewport: LayoutViewport) => void;
  readonly onViewportChange?: (viewport: LayoutViewport) => void;
  readonly createObserver?: (callback: () => void) => LayoutObserver;
}

export interface DialogLayout {
  /** Call when the dialog opens. Calling it again while open does nothing. */
  open(): void;
  /** Call when the dialog closes. Releases the observer. */
  close(): void;
  isOpen(): boolean;
  isSettled(): boolean;
  /** Layout size (clientWidth and clientHeight), never the transformed size. */
  getViewport(): LayoutViewport;
  refreshLayout(): LayoutViewport;
  /** Number of live observers: 1 while open, 0 otherwise. */
  getObserverCount(): number;
  getPopupContainer(): HTMLElement;
  /** Registers an open popup so Escape closes it before the dialog. Returns a release function. */
  registerPopup(element: HTMLElement, close: () => void): () => void;
  getOpenPopupCount(): number;
  /**
   * Escape precedence. Closes the topmost popup and returns 'popup', or returns
   * 'dialog' when no popup is open so the caller lets the dialog close.
   */
  handleEscape(event?: { preventDefault(): void }): 'popup' | 'dialog';
  dispose(): void;
}

/** Width of a fit-content dialog: the intrinsic width, up to the viewport. */
export function fitContentWidth(
  contentWidth: number,
  viewportWidth: number,
): number {
  if (!Number.isFinite(contentWidth) || !Number.isFinite(viewportWidth))
    throw new GridConfigError('width', 'expected finite numbers');
  return Math.max(0, Math.min(Math.ceil(contentWidth), viewportWidth));
}

/**
 * Sizes a grid inside a modal. It measures layout size and finalizes after
 * the open transition (animationend, transitionend or a fallback timer).
 */
export function createDialogLayout(
  dialog: HTMLElement,
  gridElement: HTMLElement,
  options: DialogLayoutOptions = {},
): DialogLayout {
  if (!dialog || !gridElement)
    throw new GridConfigError('element', 'expected elements');
  const settleMs = options.settleMs ?? 300;
  let opened = false;
  let settled = false;
  let disposed = false;
  let observer: LayoutObserver | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let viewport: LayoutViewport = { width: 0, height: 0 };
  const popups: { element: HTMLElement; close: () => void }[] = [];

  const measure = (): LayoutViewport => {
    const width = gridElement.clientWidth;
    const height = gridElement.clientHeight;
    if (width !== viewport.width || height !== viewport.height) {
      viewport = { width, height };
      try {
        options.onViewportChange?.(viewport);
      } catch (error) {
        console.error(error);
      }
    }
    return viewport;
  };
  const onEnd = (event: Event) => {
    if (event.target === dialog) settle();
  };
  const unlisten = () => {
    dialog.removeEventListener('animationend', onEnd);
    dialog.removeEventListener('transitionend', onEnd);
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };
  function settle() {
    if (!opened || settled || disposed) return;
    settled = true;
    unlisten();
    measure();
    try {
      options.onLayoutReady?.(viewport);
    } catch (error) {
      console.error(error);
    }
    if (typeof CustomEvent === 'function')
      gridElement.dispatchEvent(
        new CustomEvent('layoutready', { detail: viewport }),
      );
  }
  const close = () => {
    if (!opened) return;
    opened = false;
    unlisten();
    observer?.disconnect();
    observer = undefined;
  };

  return {
    open() {
      if (opened || disposed) return;
      opened = true;
      settled = false;
      const make =
        options.createObserver ??
        (typeof ResizeObserver === 'function'
          ? (cb: () => void): LayoutObserver => new ResizeObserver(() => cb())
          : undefined);
      if (make) {
        observer = make(() => {
          if (settled) measure();
        });
        observer.observe(gridElement);
      }
      dialog.addEventListener('animationend', onEnd);
      dialog.addEventListener('transitionend', onEnd);
      timer = setTimeout(settle, settleMs);
    },
    close,
    isOpen: () => opened,
    isSettled: () => settled,
    getViewport: () => viewport,
    refreshLayout: measure,
    getObserverCount: () => (observer ? 1 : 0),
    getPopupContainer() {
      const choice = options.popupContainer ?? 'dialog';
      if (choice === 'dialog') return dialog;
      if (choice === 'body') return dialog.ownerDocument.body;
      return choice;
    },
    registerPopup(element, closePopup) {
      const entry = { element, close: closePopup };
      popups.push(entry);
      return () => {
        const at = popups.indexOf(entry);
        if (at >= 0) popups.splice(at, 1);
      };
    },
    getOpenPopupCount: () => popups.length,
    handleEscape(event) {
      const top = popups.pop();
      if (!top) return 'dialog';
      event?.preventDefault();
      top.close();
      return 'popup';
    },
    dispose() {
      close();
      popups.length = 0;
      disposed = true;
    },
  };
}
