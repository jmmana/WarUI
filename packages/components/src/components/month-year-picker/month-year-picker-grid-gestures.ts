import type { MonthYearPickerHost } from './month-year-picker-host.js';
import { MYP_SWIPE_THRESHOLD_PX } from './month-year-picker-nav.js';
import { _resolvedDir } from './month-year-picker-nav-announce.js';

/** Pages the grid from a wheel turn. */
export function handleGridWheel(
  host: MonthYearPickerHost,
  event: WheelEvent,
): void {
  if (!host.wheelNavigation) return;
  const now = Date.now();
  if (now - host._wheelCooldown < 80) return;
  const delta =
    Math.abs(event.deltaY) >= Math.abs(event.deltaX)
      ? event.deltaY
      : event.deltaX;
  if (delta === 0) return;
  event.preventDefault();
  host._wheelCooldown = now;
  host.navigate(delta > 0 ? 'next' : 'prev', 'gesture');
}
/** Remembers where a swipe on the grid began. */
export function handleGridTouchStart(
  host: MonthYearPickerHost,
  event: TouchEvent,
): void {
  if (!host.swipeNavigation) return;
  const touch = event.touches[0];
  if (!touch) return;
  host._touchStartX = touch.clientX;
  host._touchStartY = touch.clientY;
}
/** Pages the grid when a swipe ends. */
export function handleGridTouchEnd(
  host: MonthYearPickerHost,
  event: TouchEvent,
): void {
  if (
    !host.swipeNavigation ||
    host._touchStartX === null ||
    host._touchStartY === null
  ) {
    return;
  }
  const touch = event.changedTouches[0];
  if (!touch) return;
  const dx = touch.clientX - host._touchStartX;
  const dy = touch.clientY - host._touchStartY;
  host._touchStartX = null;
  host._touchStartY = null;
  const dist = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
  if (Math.abs(dist) < MYP_SWIPE_THRESHOLD_PX) return;
  const isRtl = _resolvedDir(host) === 'rtl';
  const nextDir =
    Math.abs(dx) >= Math.abs(dy)
      ? dx < 0
        ? isRtl
          ? 'prev'
          : 'next'
        : isRtl
          ? 'next'
          : 'prev'
      : dy < 0
        ? 'next'
        : 'prev';
  host.navigate(nextDir, 'gesture');
}
