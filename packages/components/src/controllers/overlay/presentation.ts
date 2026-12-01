import { lockScroll } from './scroll-lock.js';

/**
 * Framework-free presentation helpers for command palette modes:
 * drawer (F04), fullscreen sheet (F05) and modal position (F06).
 * They return plain CSS property records so any host can apply them with
 * `style.setProperty`. Empty-string values remove a property.
 */
export type PresentationStyle = Readonly<Record<string, string>>;

export function applyPresentationStyle(
  element: HTMLElement,
  style: PresentationStyle,
): void {
  for (const [name, value] of Object.entries(style))
    element.style.setProperty(name, value);
}

/* ---------------------------------- Drawer --------------------------------- */

export type DrawerSide = 'left' | 'right' | 'top' | 'bottom' | 'start' | 'end';
export type PhysicalSide = 'left' | 'right' | 'top' | 'bottom';
export type TextDirection = 'ltr' | 'rtl';

export const DEFAULT_DRAWER_SIZE = '420px';

const hiddenTransform: Readonly<Record<PhysicalSide, string>> = {
  left: 'translateX(-100%)',
  right: 'translateX(100%)',
  top: 'translateY(-100%)',
  bottom: 'translateY(100%)',
};

/** Maps logical `start`/`end` to a physical edge for the document direction. */
export function resolveDrawerSide(
  side: DrawerSide,
  direction: TextDirection = 'ltr',
): PhysicalSide {
  if (side === 'start') return direction === 'rtl' ? 'right' : 'left';
  if (side === 'end') return direction === 'rtl' ? 'left' : 'right';
  return side;
}

export interface DrawerStyleOptions {
  side: DrawerSide;
  /** Any CSS length. Width for left/right drawers, height for top/bottom. */
  size?: string;
  open: boolean;
  direction?: TextDirection;
  /** Position inside a positioned ancestor instead of the viewport. */
  contained?: boolean;
}

/** The edge attachment, size (capped at the viewport) and slide transform. */
export function drawerStyle(options: DrawerStyleOptions): PresentationStyle {
  const side = resolveDrawerSide(options.side, options.direction);
  const size = options.size?.trim() || DEFAULT_DRAWER_SIZE;
  const horizontal = side === 'left' || side === 'right';
  const limit = options.contained ? '100%' : horizontal ? '100vw' : '100vh';
  const capped = `min(${size}, ${limit})`;
  return {
    position: options.contained ? 'absolute' : 'fixed',
    top: side === 'bottom' ? 'auto' : '0',
    right: side === 'left' ? 'auto' : '0',
    bottom: side === 'top' ? 'auto' : '0',
    left: side === 'right' ? 'auto' : '0',
    width: horizontal ? capped : '100%',
    height: horizontal ? '100%' : capped,
    transform: options.open ? 'none' : hiddenTransform[side],
    transition: 'transform 200ms ease',
  };
}

export interface DrawerBehavior {
  trapFocus: boolean;
  showBackdrop: boolean;
  inertBackground: boolean;
}

/** A non-modal drawer applies no focus trap and leaves the page interactive. */
export function drawerBehavior(options: {
  modal: boolean;
  backdrop?: boolean;
}): DrawerBehavior {
  return {
    trapFocus: options.modal,
    showBackdrop: options.modal && options.backdrop !== false,
    inertBackground: options.modal,
  };
}

export function drawerAttributes(modal: boolean): Record<string, string> {
  return { role: 'dialog', 'aria-modal': String(modal) };
}

/* ---------------------------------- Sheet ---------------------------------- */

/** Minimum touch target edge in CSS pixels. */
export const SHEET_MIN_TOUCH_TARGET = 44;
export const DEFAULT_SHEET_CLOSE_LABEL = 'Close';

export interface SheetStyleOptions {
  safeAreaInsets?: boolean;
  contained?: boolean;
}

export function sheetStyle(options: SheetStyleOptions = {}): PresentationStyle {
  const inset = (side: string): string =>
    options.safeAreaInsets ? `env(safe-area-inset-${side}, 0px)` : '0';
  return {
    position: options.contained ? 'absolute' : 'fixed',
    top: '0',
    right: '0',
    bottom: '0',
    left: '0',
    width: '100%',
    height: '100%',
    'box-sizing': 'border-box',
    'overflow-y': 'auto',
    'overscroll-behavior': 'contain',
    'padding-top': inset('top'),
    'padding-right': inset('right'),
    'padding-bottom': inset('bottom'),
    'padding-left': inset('left'),
  };
}

/** Style that gives an item or button at least a 44x44 CSS px touch target. */
export function sheetItemStyle(): PresentationStyle {
  return {
    'min-height': `${SHEET_MIN_TOUCH_TARGET}px`,
    'min-width': `${SHEET_MIN_TOUCH_TARGET}px`,
  };
}

export function createSheetCloseButton(
  document: Document,
  label: string | undefined,
  onClick: () => void,
): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute(
    'aria-label',
    label?.trim() || DEFAULT_SHEET_CLOSE_LABEL,
  );
  button.textContent = '\u00d7';
  applyPresentationStyle(button, sheetItemStyle());
  button.addEventListener('click', onClick);
  return button;
}

export interface SheetPresentationOptions extends SheetStyleOptions {
  showCloseButton?: boolean;
  closeButtonLabel?: string;
  onClose: () => void;
}

/**
 * Presents `panel` as a fullscreen sheet: applies layout, locks page scroll,
 * adds the close button and closes on Escape. Returns a function that undoes it.
 */
export function applySheetPresentation(
  panel: HTMLElement,
  options: SheetPresentationOptions,
): () => void {
  const document = panel.ownerDocument;
  applyPresentationStyle(panel, sheetStyle(options));
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  const button =
    options.showCloseButton === false
      ? undefined
      : createSheetCloseButton(
          document,
          options.closeButtonLabel,
          options.onClose,
        );
  if (button) panel.prepend(button);
  const unlock = lockScroll(document);
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') options.onClose();
  };
  document.addEventListener('keydown', onKey);
  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;
    document.removeEventListener('keydown', onKey);
    unlock();
    button?.remove();
    panel.removeAttribute('role');
    panel.removeAttribute('aria-modal');
  };
}

/* ------------------------------ Modal position ----------------------------- */

export type ModalPosition = 'center' | 'top' | 'custom';
export type ModalAlign = 'start' | 'center' | 'end';

export const DEFAULT_TOP_OFFSET = '12vh';
export const SHORT_VIEWPORT_HEIGHT = 400;
export const SHORT_VIEWPORT_MARGIN = '8px';
/** Space always kept visible below the top edge so the input is never lost. */
export const MIN_VISIBLE_INPUT = 64;

export interface ModalPositionOptions {
  position?: ModalPosition;
  /** Any CSS length. Used by `top` and `custom`. */
  topOffset?: string;
  align?: ModalAlign;
  viewportHeight: number;
  contained?: boolean;
}

/**
 * `top` and `custom` pin the dialog's top edge, so the input does not move as
 * the result count changes; `custom` simply takes the caller's offset as is.
 * The offset is clamped so the input stays on screen, and the dialog height is
 * capped to the remaining space. Below 400px of viewport height the dialog
 * falls back to top alignment with an 8px margin.
 */
export function modalPositionStyle(
  options: ModalPositionOptions,
): PresentationStyle {
  const height = options.contained ? '100%' : '100dvh';
  const width = options.contained ? '100%' : '100vw';
  const short = options.viewportHeight < SHORT_VIEWPORT_HEIGHT;
  const position: ModalPosition = short ? 'top' : (options.position ?? 'top');
  const align = options.align ?? 'center';
  const transforms: string[] = [];
  let top: string;
  let maxHeight: string;
  if (position === 'center') {
    top = '50%';
    transforms.push('translateY(-50%)');
    maxHeight = `calc(${height} - 16px)`;
  } else {
    top = short
      ? SHORT_VIEWPORT_MARGIN
      : `clamp(${SHORT_VIEWPORT_MARGIN}, ${
          options.topOffset?.trim() || DEFAULT_TOP_OFFSET
        }, calc(${height} - ${MIN_VISIBLE_INPUT}px))`;
    maxHeight = `calc(${height} - ${top} - ${SHORT_VIEWPORT_MARGIN})`;
  }
  if (align === 'center') transforms.push('translateX(-50%)');
  return {
    position: options.contained ? 'absolute' : 'fixed',
    margin: '0',
    top,
    left: align === 'center' ? '50%' : '',
    'inset-inline-start': align === 'start' ? '8px' : '',
    'inset-inline-end': align === 'end' ? '8px' : '',
    transform: transforms.join(' '),
    'max-height': maxHeight,
    'max-width': `calc(${width} - 16px)`,
  };
}