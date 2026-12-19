import {
  getNormalizedResize,
  KEYBOARD_RESIZE_STEP_PX,
} from './text-area-helpers.js';
import type { WarTextAreaResizeDetail } from './text-area-event-types.js';
import { getMessage } from './text-area-i18n-messages.js';
import { focusTextarea } from './text-area-selection.js';
import { applyManualDimensions } from './text-area-layout-sizing.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Handle resize pointer down for the text area. */
export function handleResizePointerDown(
  host: WarTextAreaHost,
  event: PointerEvent,
): void {
  if (
    host.pointerDisabled ||
    host.disabled ||
    getNormalizedResize(host.resize) === 'none'
  ) {
    return;
  }
  const textarea = host.textareaElement;
  if (!textarea) return;
  const handle = event.currentTarget as HTMLElement;
  const rect = textarea.getBoundingClientRect();
  host.activePointerDrag = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    startWidth: host.manualWidth ?? (rect.width || 240),
    startHeight: host.manualHeight ?? (rect.height || 80),
  };
  if (typeof handle.setPointerCapture === 'function') {
    try {
      handle.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic PointerEvents in unit tests may not have an active pointer.
    }
  }
  event.preventDefault();
}

/** Handle resize pointer move for the text area. */
export function handleResizePointerMove(
  host: WarTextAreaHost,
  event: PointerEvent,
): void {
  const drag = host.activePointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  const mode = getNormalizedResize(host.resize);
  const rtlFactor = host.resolvedDirection === 'rtl' ? -1 : 1;
  const dx = (event.clientX - drag.startX) * rtlFactor;
  const dy = event.clientY - drag.startY;

  const nextWidth =
    mode === 'horizontal' || mode === 'both' ? drag.startWidth + dx : undefined;
  const nextHeight =
    mode === 'vertical' || mode === 'both' ? drag.startHeight + dy : undefined;

  applyManualDimensions(host, nextWidth, nextHeight);
}

/** Handle resize pointer up for the text area. */
export function handleResizePointerUp(
  host: WarTextAreaHost,
  event: PointerEvent,
): void {
  if (host.activePointerDrag?.pointerId === event.pointerId) {
    host.activePointerDrag = undefined;
  }
}

/** Resizes by one step for an arrow key that matches the resize mode, then announces the size. */
function handleResizeArrowKey(
  host: WarTextAreaHost,
  event: KeyboardEvent,
  mode: ReturnType<typeof getNormalizedResize>,
): void {
  const rect = host.textareaElement?.getBoundingClientRect();
  const currentWidth = host.manualWidth ?? (rect?.width || 240);
  const currentHeight = host.manualHeight ?? (rect?.height || 80);
  const rtlFactor = host.resolvedDirection === 'rtl' ? -1 : 1;
  const isVertical =
    (event.key === 'ArrowDown' || event.key === 'ArrowUp') &&
    (mode === 'vertical' || mode === 'both');
  const isHorizontal =
    (event.key === 'ArrowRight' || event.key === 'ArrowLeft') &&
    (mode === 'horizontal' || mode === 'both');
  if (!isVertical && !isHorizontal) return;
  event.preventDefault();
  if (isVertical) {
    const delta =
      event.key === 'ArrowDown'
        ? KEYBOARD_RESIZE_STEP_PX
        : -KEYBOARD_RESIZE_STEP_PX;
    applyManualDimensions(host, undefined, currentHeight + delta);
  } else {
    const delta =
      (event.key === 'ArrowRight'
        ? KEYBOARD_RESIZE_STEP_PX
        : -KEYBOARD_RESIZE_STEP_PX) * rtlFactor;
    applyManualDimensions(host, currentWidth + delta, undefined);
  }
  host.announce(
    getMessage(host, 'textAreaResizeDimensions', {
      width: Math.round(host.manualWidth ?? currentWidth),
      height: Math.round(host.manualHeight ?? currentHeight),
    }),
  );
}

/** Handle resize key down for the text area. */
export function handleResizeKeyDown( host: WarTextAreaHost, event: KeyboardEvent, ): void {
if (host.disabled) return;
const mode = getNormalizedResize(host.resize);
if (mode === 'none') return;

if (event.key === 'Escape') {
event.preventDefault(); host.announce(getMessage(host, 'textAreaResizeCancelled')); focusTextarea(host, undefined, false);
return;
}

if (event.key === 'Home') {
event.preventDefault(); host.manualWidth = undefined; host.manualHeight = undefined; host.emit<WarTextAreaResizeDetail>('text-area-resize', {
width: 0,
height: 0,
}); host.announce( getMessage(host, 'textAreaResizeDimensions', { width: 0, height: 0 }), );
return;
}

  handleResizeArrowKey(host, event, mode);
}
