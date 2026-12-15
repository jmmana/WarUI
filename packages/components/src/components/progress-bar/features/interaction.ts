/** Keyboard and pointer seeking, and the selected range: PROG-A02-F07, PROG-A06-F11, PROG-A07-F02. */
import type { WarProgressBar } from '../war-progress-bar.js';
import { finite } from '../progress-util.js';
import type { ProgressInternals } from './internals.js';

function seek(host: WarProgressBar, value: number, rangeStart = false): void {
  const h = host as unknown as ProgressInternals;
  if (host.disabled) return;
  const { min, max } = h.range;
  const next = Math.min(max, Math.max(min, value));
  if (host.rangeStart !== null && host.rangeEnd !== null) {
    if (rangeStart) host.rangeStart = Math.min(next, host.rangeEnd);
    else host.rangeEnd = Math.max(next, host.rangeStart);
    h.notify('war-range-change', {
      start: host.rangeStart,
      end: host.rangeEnd,
    });
    return;
  }
  host.value = next;
  h.notify('war-seek', { value: next });
}

export function keydown(host: WarProgressBar, event: KeyboardEvent): void {
  if (!host.interactive || host.disabled) return;
  const h = host as unknown as ProgressInternals;
  const { min, max } = h.range;
  const range = host.rangeStart !== null && host.rangeEnd !== null;
  const start = range && event.shiftKey;
  const from = range
    ? ((start ? host.rangeStart : host.rangeEnd) ?? min)
    : h.range.now;
  const forward = h.localize.direction === 'rtl' ? -1 : 1;
  const step = finite(host.step, 1) || 1;
  const page = Math.max(step, (max - min) / 10);
  const moves: Record<string, number> = {
    ArrowRight: from + step * forward,
    ArrowLeft: from - step * forward,
    ArrowUp: from + step,
    ArrowDown: from - step,
    PageUp: from + page,
    PageDown: from - page,
    Home: min,
    End: max,
  };
  const next = moves[event.key];
  if (next === undefined) return;
  event.preventDefault();
  seek(host, next, start);
}

export function pointer(host: WarProgressBar, event: PointerEvent): void {
  if (!host.interactive || host.disabled) return;
  const h = host as unknown as ProgressInternals;
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
  if (!box.width || !box.height) return;
  let ratio =
    host.orientation === 'vertical'
      ? (box.bottom - event.clientY) / box.height
      : (event.clientX - box.left) / box.width;
  if (h.localize.direction === 'rtl' && host.orientation !== 'vertical')
    ratio = 1 - ratio;
  const { min, max } = h.range;
  const step = finite(host.step, 1) || 1;
  const value = min + Math.round((ratio * (max - min)) / step) * step;
  const start =
    host.rangeStart !== null &&
    host.rangeEnd !== null &&
    Math.abs(value - host.rangeStart) < Math.abs(value - host.rangeEnd);
  seek(host, value, start);
}
