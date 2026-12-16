import { clamp } from '../../../base/variants.js';
import { keyboardValue } from '../divider-contexts.js';

interface Drag {
  pointer: number;
  start: number;
  origin: number;
  size: number;
}

/** The members of the divider the resize handlers read and write. */
interface Host extends HTMLElement {
  drag: Drag | undefined;
  limits: { min: number; max: number };
  resolvedValue: number;
  resolvedOrientation: string;
  resolvedDirection: 'ltr' | 'rtl';
  resizable: boolean;
  setValue(value: number): void;
  emit(name: string, detail: unknown): void;
}

/** Arrows, Page keys, Home and End change the value. */
export function onKey(host: Host, event: KeyboardEvent): void {
  if (!host.resizable || event.target !== host) return;
  const next = keyboardValue(
    event.key,
    host.resolvedValue,
    host.limits as never,
    host.resolvedOrientation === 'vertical',
    host.resolvedDirection === 'rtl',
  );
  if (next === undefined) return;
  event.preventDefault();
  host.setValue(next);
}

/** A drag starts on the primary button. */
export function onDown(host: Host, event: PointerEvent): void {
  if (!host.resizable || (event.button ?? 0) !== 0) return;
  const vertical = host.resolvedOrientation === 'vertical';
  const rect = host.parentElement?.getBoundingClientRect();
  const size = (vertical ? rect?.width : rect?.height) ?? 0;
  if (!(size > 0)) return;
  event.preventDefault();
  host.setPointerCapture?.(event.pointerId);
  host.drag = {
    pointer: event.pointerId,
    start: vertical ? event.clientX : event.clientY,
    origin: host.resolvedValue,
    size,
  };
  host.emit('resize-start', { value: host.resolvedValue });
}

/** The pointer moved during a drag. */
export function onMove(host: Host, event: PointerEvent): void {
  const drag = host.drag;
  if (!drag || event.pointerId !== drag.pointer) return;
  const vertical = host.resolvedOrientation === 'vertical';
  const { min, max } = host.limits;
  let delta = (vertical ? event.clientX : event.clientY) - drag.start;
  if (vertical && host.resolvedDirection === 'rtl') delta = -delta;
  host.setValue(
    clamp(drag.origin + (delta / drag.size) * (max - min), min, max),
  );
}

/** The drag ended or was cancelled. */
export function onEnd(host: Host, event: PointerEvent): void {
  const drag = host.drag;
  if (!drag || event.pointerId !== drag.pointer) return;
  host.drag = undefined;
  host.releasePointerCapture?.(event.pointerId);
  host.emit('resize-end', { value: host.resolvedValue });
}
